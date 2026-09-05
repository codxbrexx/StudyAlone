import React, { useEffect, useRef, useCallback, useState } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { useNoteStore } from '@/store/useNoteStore';
import type { Note } from '@/store/useNoteStore';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Search, Trash2, X, StickyNote, Loader2, Tag, PlusCircle, ArrowLeft
} from 'lucide-react';
import { toast } from 'sonner';

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline'],
    [{ list: 'ordered' }, { list: 'bullet' }, { list: 'check' }],
    ['link'],
    ['clean'],
  ],
};

const QUILL_FORMATS = [
  'header', 'bold', 'italic', 'underline',
  'list', 'link'
];

const formatNoteDate = (iso: string) => {
  if (!iso) return 'Just now';
  const d = new Date(iso);
  const now = new Date();
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();

  if (isToday) {
    return d.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  }

  const isYesterday =
    d.getDate() === now.getDate() - 1 &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();

  if (isYesterday) return 'Yesterday';

  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const extractSnippet = (html: string) => {
  if (!html) return 'Untitled';
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return 'Untitled';
  return text.length > 28 ? text.substring(0, 28) + '...' : text;
};

export const NotesModal: React.FC = () => {
  const {
    isNotesModalOpen, setIsNotesModalOpen,
    notes, activeNote, isLoading,
    fetchNotes, loadNote, createNote, updateNote, deleteNote,
    selectedFolder, setSelectedFolder
  } = useNoteStore();

  const [search, setSearch] = useState('');
  const [editorContent, setEditorContent] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [mobileView, setMobileView] = useState<'list' | 'editor'>('list');
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const tagInputRef = useRef<HTMLInputElement>(null);
  const quillRef = useRef<ReactQuill>(null);

  useEffect(() => {
    if (isNotesModalOpen) {
      fetchNotes();
      setMobileView('list');
    }
  }, [isNotesModalOpen, fetchNotes]);

  useEffect(() => {
    if (activeNote) {
      setEditorContent(activeNote.content ?? '');
    } else {
      setEditorContent('');
    }
  }, [activeNote?._id]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!isNotesModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsNotesModalOpen(false);
      } else if (e.key === 'k' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'n' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        handleCreate();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isNotesModalOpen]);

  const scheduleAutoSave = useCallback(
    (id: string, data: Partial<Note>) => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        updateNote(id, data);
      }, 500);
    },
    [updateNote]
  );

  const handleContentChange = (html: string) => {
    setEditorContent(html);
    if (activeNote) {
      const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const firstLine = text ? text.substring(0, 30) : 'Untitled';
      const newTitle = (!activeNote.title || activeNote.title === 'Untitled') ? firstLine : activeNote.title;
      scheduleAutoSave(activeNote._id, { content: html, title: newTitle });
    }
  };

  const handleCreate = async () => {
    const note = await createNote({
      title: 'Untitled',
      content: '',
    });
    if (note) {
      setEditorContent('');
      setMobileView('editor');
      toast.success('New note created');
    }
  };

  const handleSelectNote = (id: string) => {
    loadNote(id);
    setMobileView('editor');
  };

  const handleDelete = async () => {
    if (!activeNote) return;
    await deleteNote(activeNote._id);
    setMobileView('list');
    toast.success('Note deleted');
  };

  const handleAddTag = () => {
    if (!activeNote || !newTagInput.trim()) return;
    const tag = newTagInput.trim().replace(/^#/, '');
    const currentTags = activeNote.tags || [];
    if (!currentTags.includes(tag)) {
      const updatedTags = [...currentTags, tag];
      updateNote(activeNote._id, { tags: updatedTags });
      toast.success(`Tag #${tag} added`);
    }
    setNewTagInput('');
    setIsAddingTag(false);
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (!activeNote) return;
    const updatedTags = (activeNote.tags || []).filter((t) => t !== tagToRemove);
    updateNote(activeNote._id, { tags: updatedTags });
  };

  // Filter notes by search and folder
  const filteredNotes = notes.filter((n) => {
    // 1. Filter by folder
    if (selectedFolder !== 'All Notes' && n.folder !== selectedFolder) {
      return false;
    }

    // 2. Filter by search query
    const title = n.title || 'Untitled';
    const content = n.content || '';
    const tagsStr = (n.tags || []).join(' ');
    const query = search.toLowerCase();
    return (
      title.toLowerCase().includes(query) ||
      content.toLowerCase().includes(query) ||
      tagsStr.toLowerCase().includes(query)
    );
  });

  const charCount = editorContent.replace(/<[^>]+>/g, '').trim().length;

  if (!isNotesModalOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        {/* Backdrop (clean transparent, no dark shade) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsNotesModalOpen(false)}
          className="absolute inset-0 bg-black/65 backdrop-blur-md"
          className="absolute inset-0 bg-transparent"
        />

        {/* Center Popup Card Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ type: 'spring', stiffness: 350, damping: 28 }}
          className="relative w-full max-w-3xl h-[600px] max-h-[92vh] sm:max-h-[88vh] bg-[#0c0e14]/90 backdrop-blur-2xl rounded-2xl sm:rounded-[24px] border border-white/10 shadow-2xl overflow-hidden flex font-sans my-auto"
          className="relative w-full max-w-3xl h-[600px] max-h-[92vh] sm:max-h-[88vh] bg-[#0c0e14]/35 backdrop-blur-2xl rounded-2xl sm:rounded-[24px] border border-white/20 shadow-2xl overflow-hidden flex font-sans my-auto"
          style={{ maxWidth: '48rem' }}
        >
          {/* ── LEFT PANEL (NOTES LIST) ────────────────────────────────────── */}
          <aside className={`w-full sm:w-[260px] shrink-0 border-r border-white/10 bg-[#05060A]/70 flex flex-col p-4 ${mobileView === 'editor' ? 'hidden sm:flex' : 'flex'}`}>
          <aside className={`w-full sm:w-[260px] shrink-0 border-r border-white/10 bg-black/20 flex flex-col p-4 ${mobileView === 'editor' ? 'hidden sm:flex' : 'flex'}`}>
            {/* Header Title & Actions */}
            <div className="flex flex-col gap-3 mb-4 px-2">
              <div className="flex items-baseline justify-between">
                <div className="flex items-baseline gap-1.5">
                  <h2 className="text-xl font-bold tracking-tight text-white">Notes</h2>
                  <span className="text-sm font-medium text-[#7D8590]">({filteredNotes.length})</span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={handleCreate}
                    className="p-1 hover:bg-white/10 rounded-md transition-colors"
                    title="Create Note (Ctrl+N)"
                  >
                    <Plus className="w-5 h-5 text-white" />
                  </button>
                  <button
                    onClick={() => setIsNotesModalOpen(false)}
                    className="p-1 sm:hidden hover:bg-white/10 rounded-md transition-colors text-[#7D8590]"
                    title="Close Notes"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <select
                value={selectedFolder}
                onChange={(e) => setSelectedFolder(e.target.value)}
                className="bg-white/5 border border-white/10 text-white text-sm rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#6E36E4]"
              >
                <option value="All Notes" className="bg-[#0C0E14]">All Notes</option>
                <option value="General" className="bg-[#0C0E14]">General</option>
                <option value="Work" className="bg-[#0C0E14]">Work</option>
                <option value="Personal" className="bg-[#0C0E14]">Personal</option>
                <option value="Ideas" className="bg-[#0C0E14]">Ideas</option>
              </select>
            </div>

            {/* Notes List (Exact match to visual reference) */}
            <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
              {isLoading && (
                <div className="flex items-center justify-center pt-10 text-white/20">
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
              )}
              {!isLoading && filteredNotes.length === 0 && (
                <div className="text-center pt-12">
                  <StickyNote className="w-8 h-8 text-white/10 mx-auto mb-2" />
                  <p className="text-xs text-[#7D8590]">No notes found</p>
                </div>
              )}
              {filteredNotes.map((note, index) => {
                const isActive = activeNote?._id === note._id;
                return (
                  <button
                    key={note._id || `note-${index}`}
                    onClick={() => handleSelectNote(note._id)}
                    className={`w-full text-left p-3.5 rounded-xl transition-all ${
                      isActive
                        ? 'bg-[#D9D9D9] text-[#0A0C10] shadow-sm font-medium'
                        : 'bg-transparent text-white hover:bg-white/5'
                        ? 'bg-white/15 text-white border border-white/20 shadow-sm font-medium'
                        : 'bg-transparent text-white/70 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <h4 className={`text-[15px] font-bold truncate leading-tight mb-1 ${isActive ? 'text-[#0A0C10]' : 'text-white'}`}>
                    <h4 className="text-[15px] font-bold truncate leading-tight mb-1 text-white">
                      {note.title || extractSnippet(note.content) || 'Untitled'}
                    </h4>
                    <p className={`text-xs ${isActive ? 'text-neutral-600 font-semibold' : 'text-[#7D8590]'}`}>
                    <p className={`text-xs ${isActive ? 'text-white/80 font-medium' : 'text-white/50'}`}>
                      {formatNoteDate(note.updatedAt)}
                    </p>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* ── RIGHT PANEL (EDITOR) ───────────────────────────────────────── */}
          <main className={`flex-1 flex flex-col min-w-0 bg-transparent ${mobileView === 'list' ? 'hidden sm:flex' : 'flex'}`}>
            {/* Top Utility Bar (Plus, Search, Trash & Close) */}
            <div className="h-14 px-3 sm:px-6 flex items-center justify-between border-b border-white/5 gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMobileView('list')}
                  className="sm:hidden flex items-center gap-1 text-xs font-semibold text-white/80 hover:text-white bg-white/10 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Notes</span>
                </button>
                {/* Plus Button */}
                <button
                  onClick={handleCreate}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer shadow-xs shrink-0"
                  title="Create Note (Ctrl+N)"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Right tools: Search, Trash & Close */}
              <div className="flex items-center gap-1.5 sm:gap-3">
                {/* Search */}
                <div className="relative flex items-center">
                  <Search className="absolute left-2.5 w-3.5 h-3.5 text-[#626B76]" />
                  <input
                    ref={searchInputRef}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search..."
                    className="w-28 sm:w-48 h-8 bg-[#161820] border border-white/10 rounded-lg pl-7 sm:pl-8 pr-2 sm:pr-3 text-xs text-white placeholder-[#626B76] focus:outline-none focus:border-white/20 transition-all"
                    className="w-28 sm:w-48 h-8 bg-white/5 border border-white/10 rounded-lg pl-7 sm:pl-8 pr-2 sm:pr-3 text-xs text-white placeholder-white/40 focus:outline-none focus:border-white/20 transition-all"
                  />
                </div>

                {/* Trash */}
                <button
                  onClick={handleDelete}
                  disabled={!activeNote}
                  className="p-1.5 text-[#7D8590] hover:text-red-400 disabled:opacity-30 transition-colors cursor-pointer"
                  title="Delete Note"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                {/* Close Button */}
                <button
                  onClick={() => setIsNotesModalOpen(false)}
                  className="p-1.5 text-[#7D8590] hover:text-white transition-colors cursor-pointer"
                  title="Close Notes (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Custom Tagging Bar (In Toolbar Row) */}
            {activeNote && (
              <div className="px-6 py-2 border-b border-white/5 flex items-center gap-2 overflow-x-auto custom-scrollbar">
                <Tag className="w-3.5 h-3.5 text-[#7D8590] shrink-0" />
                {(activeNote.tags || []).map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-neutral-200 border border-white/10"
                  >
                    #{t}
                    <button
                      onClick={() => handleRemoveTag(t)}
                      className="hover:text-red-400 transition-colors ml-0.5 text-neutral-400"
                    >
                      ×
                    </button>
                  </span>
                ))}

                {isAddingTag ? (
                  <div className="flex items-center gap-1">
                    <input
                      ref={tagInputRef}
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddTag();
                        if (e.key === 'Escape') setIsAddingTag(false);
                      }}
                      placeholder="tag name..."
                      className="w-24 h-6 bg-[#161820] border border-white/20 rounded-md px-2 text-[11px] text-white focus:outline-none"
                      className="w-24 h-6 bg-white/5 border border-white/20 rounded-md px-2 text-[11px] text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      onClick={handleAddTag}
                      className="text-[11px] text-purple-400 hover:text-purple-300 px-1 font-semibold"
                    >
                      Add
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsAddingTag(true)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#7D8590] hover:text-white transition-colors cursor-pointer"
                  >
                    <PlusCircle className="w-3 h-3" />
                    <span>Tag</span>
                  </button>
                )}
              </div>
            )}

            {/* Editor Area */}
            {activeNote ? (
              <div className="flex-1 flex flex-col min-h-0 relative">
                {/* Note Editor Wrap */}
                <div className="flex-1 overflow-y-auto px-6 py-4 custom-scrollbar">
                  <ReactQuill
                    ref={quillRef}
                    theme="snow"
                    value={editorContent}
                    onChange={handleContentChange}
                    modules={QUILL_MODULES}
                    formats={QUILL_FORMATS}
                    placeholder="Start typing your note..."
                    className="h-full popup-card-quill"
                  />
                </div>

                {/* Footer Character Counter */}
                <div className="py-3 px-6 text-center border-t border-white/5 shrink-0">
                  <span className="text-xs font-medium text-[#626B76]">
                    {charCount}/5,000 characters
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
                <StickyNote className="w-10 h-10 text-white/10 mb-2" />
                <p className="text-xs text-[#7D8590]">Select a note or click + to create one</p>
              </div>
            )}
          </main>
        </motion.div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 10px; }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.18); }

        .popup-card-quill { display: flex; flex-direction: column; height: 100%; }
        .popup-card-quill .ql-container {
          flex: 1; border: none !important;
          font-family: 'Inter', sans-serif; font-size: 15px; color: #F5F7FA;
          line-height: 1.6; background: transparent;
        }
        .popup-card-quill .ql-toolbar {
          border: none !important; border-bottom: 1px solid rgba(255,255,255,0.08) !important;
          background: transparent; padding: 4px 0 10px 0; margin-bottom: 8px;
          display: flex; gap: 4px; align-items: center; overflow-x: auto; flex-wrap: nowrap;
          scrollbar-width: none; -webkit-overflow-scrolling: touch;
        }
        .popup-card-quill .ql-toolbar::-webkit-scrollbar { display: none; }
        .popup-card-quill .ql-formats { display: flex; align-items: center; gap: 2px; margin-right: 6px !important; shrink: 0; }
        .popup-card-quill .ql-toolbar button, .popup-card-quill .ql-toolbar .ql-picker-label {
          color: #7D8590 !important; border-radius: 6px; transition: all 0.2s; shrink: 0;
        }
        .popup-card-quill .ql-toolbar button:hover, .popup-card-quill .ql-toolbar button.ql-active {
          color: #F5F7FA !important; background: rgba(255,255,255,0.08);
        }
        .popup-card-quill .ql-toolbar .ql-stroke { stroke: #7D8590; transition: all 0.2s; }
        .popup-card-quill .ql-toolbar button:hover .ql-stroke,
        .popup-card-quill .ql-toolbar button.ql-active .ql-stroke { stroke: #F5F7FA; }
        .popup-card-quill .ql-toolbar .ql-fill { fill: #7D8590; transition: all 0.2s; }
        .popup-card-quill .ql-toolbar button:hover .ql-fill,
        .popup-card-quill .ql-toolbar button.ql-active .ql-fill { fill: #F5F7FA; }
        .popup-card-quill .ql-editor::before { color: rgba(255,255,255,0.2); font-style: normal; }
        .popup-card-quill .ql-editor { padding: 0 0 30px 0; }
        .popup-card-quill .ql-editor h1 { color: #F5F7FA; font-size: 1.6rem; font-weight: 700; }
      `}</style>
    </AnimatePresence>
  );
};
