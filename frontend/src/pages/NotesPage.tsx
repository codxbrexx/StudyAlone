import React, { useEffect, useRef, useCallback, useState } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { useNoteStore } from '@/store/useNoteStore';
import type { Note } from '@/store/useNoteStore';
import {
  Plus, Trash2, Pin, Search, StickyNote,
  Clock, Loader2,
  Check, Palette,
} from 'lucide-react';
import { toast } from 'sonner';

// ─── Color dot for note tinting ────────────────────────────────────────────────
const NOTE_COLORS: { key: Note['color']; hex: string; bg: string }[] = [
  { key: 'default', hex: '#6366f1', bg: 'bg-slate-800' },
  { key: 'yellow',  hex: '#f59e0b', bg: 'bg-yellow-900/40' },
  { key: 'green',   hex: '#10b981', bg: 'bg-emerald-900/40' },
  { key: 'blue',    hex: '#3b82f6', bg: 'bg-blue-900/40' },
  { key: 'pink',    hex: '#ec4899', bg: 'bg-pink-900/40' },
];

const COLOR_BORDER: Record<Note['color'], string> = {
  default: 'border-slate-700',
  yellow:  'border-yellow-500/50',
  green:   'border-emerald-500/50',
  blue:    'border-blue-500/50',
  pink:    'border-pink-500/50',
};

const COLOR_ACCENT: Record<Note['color'], string> = {
  default: 'text-indigo-400',
  yellow:  'text-yellow-400',
  green:   'text-emerald-400',
  blue:    'text-blue-400',
  pink:    'text-pink-400',
};

// ─── Quill toolbar config ──────────────────────────────────────────────────────
const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: [] }, { background: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }, { list: 'check' }],
    [{ indent: '-1' }, { indent: '+1' }],
    ['blockquote', 'code-block'],
    ['link'],
    ['clean'],
  ],
};

const QUILL_FORMATS = [
  'header', 'bold', 'italic', 'underline', 'strike',
  'color', 'background',
  'list', 'indent',
  'blockquote', 'code-block',
  'link',
];

// ─── Time formatter ────────────────────────────────────────────────────────────
const formatRelative = (iso: string) => {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// ─── Note Sidebar Item ─────────────────────────────────────────────────────────
const NoteItem: React.FC<{
  note: Note;
  isActive: boolean;
  onClick: () => void;
}> = ({ note, isActive, onClick }) => {
  const colorConf = NOTE_COLORS.find((c) => c.key === note.color) ?? NOTE_COLORS[0];
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-3.5 rounded-xl border transition-all group relative ${
        isActive
          ? `bg-white/10 ${COLOR_BORDER[note.color]} shadow-lg`
          : 'border-transparent hover:bg-white/5 hover:border-white/10'
      }`}
    >
      {/* Color pip */}
      <span
        className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-8 rounded-full opacity-80"
        style={{ background: colorConf.hex }}
      />
      <div className="pl-3">
        <p className={`font-semibold text-sm truncate ${isActive ? 'text-white' : 'text-white/80'}`}>
          {note.title || 'Untitled'}
        </p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <Clock className="w-3 h-3 text-white/30" />
          <span className="text-[11px] text-white/40">{formatRelative(note.updatedAt)}</span>
          {note.isPinned && <Pin className="w-2.5 h-2.5 text-amber-400 ml-auto" />}
        </div>
      </div>
    </button>
  );
};

// ─── Main Component ────────────────────────────────────────────────────────────
export const NotesPage: React.FC = () => {
  const {
    notes, activeNote, isLoading, isSaving,
    fetchNotes, loadNote, createNote, updateNote, deleteNote,
  } = useNoteStore();

  const [search, setSearch] = useState('');
  const [editorContent, setEditorContent] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const quillRef = useRef<ReactQuill>(null);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  // Sync editor when note changes
  useEffect(() => {
    if (activeNote) {
      setEditorContent(activeNote.content ?? '');
      setEditTitle(activeNote.title ?? '');
    }
  }, [activeNote?._id]);

  // Auto-save with debounce
  const scheduleAutoSave = useCallback(
    (id: string, data: Partial<Note>) => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        updateNote(id, data);
      }, 800);
    },
    [updateNote]
  );

  const handleContentChange = (html: string) => {
    setEditorContent(html);
    if (activeNote) scheduleAutoSave(activeNote._id, { content: html });
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditTitle(e.target.value);
    if (activeNote) scheduleAutoSave(activeNote._id, { title: e.target.value });
  };

  const handleCreate = async () => {
    const note = await createNote();
    if (note) {
      toast.success('New note created');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this note permanently?')) return;
    await deleteNote(id);
    toast.success('Note deleted');
  };

  const handleTogglePin = async () => {
    if (!activeNote) return;
    await updateNote(activeNote._id, { isPinned: !activeNote.isPinned });
  };

  const handleColorChange = async (color: Note['color']) => {
    if (!activeNote) return;
    await updateNote(activeNote._id, { color });
    setShowColorPicker(false);
  };

  const filteredNotes = notes.filter((n) =>
    (n.title || 'Untitled').toLowerCase().includes(search.toLowerCase())
  );

  const wordCount = editorContent
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean).length;

  return (
    <div className="flex h-[calc(100vh-80px)] rounded-2xl overflow-hidden bg-[#0f1117] border border-white/10 shadow-2xl font-sans">
      {/* ── LEFT SIDEBAR ──────────────────────────────────────────────── */}
      <aside className="w-64 shrink-0 flex flex-col bg-[#0b0d12] border-r border-white/8">
        {/* Header */}
        <div className="px-4 pt-5 pb-3 shrink-0">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <StickyNote className="w-4 h-4 text-indigo-400" />
              <h2 className="text-sm font-bold text-white tracking-wide">Notes</h2>
              <span className="text-[11px] font-semibold bg-white/10 text-white/60 px-2 py-0.5 rounded-full">
                {notes.length}
              </span>
            </div>
            <button
              onClick={handleCreate}
              className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow-lg"
              title="New Note"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-3 py-2 text-xs text-white/80 placeholder-white/30 focus:outline-none focus:border-indigo-500/50 transition-colors"
            />
          </div>
        </div>

        {/* Notes List */}
        <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
          {isLoading && (
            <div className="flex items-center justify-center pt-10 text-white/30">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
          )}
          {!isLoading && filteredNotes.length === 0 && (
            <div className="text-center pt-10">
              <StickyNote className="w-8 h-8 text-white/10 mx-auto mb-2" />
              <p className="text-xs text-white/30">No notes yet</p>
              <button onClick={handleCreate} className="mt-3 text-xs text-indigo-400 hover:text-indigo-300 font-semibold">
                + Create first note
              </button>
            </div>
          )}
          {filteredNotes.map((note) => (
            <NoteItem
              key={note._id}
              note={note}
              isActive={activeNote?._id === note._id}
              onClick={() => loadNote(note._id)}
            />
          ))}
        </div>
      </aside>

      {/* ── EDITOR AREA ───────────────────────────────────────────────── */}
      {activeNote ? (
        <div className="flex-1 flex flex-col min-w-0">
          {/* Note Toolbar */}
          <div className="flex items-center justify-between px-6 py-3 border-b border-white/8 bg-[#0f1117] shrink-0">
            <div className="flex items-center gap-3">
              {/* Color Picker */}
              <div className="relative">
                <button
                  onClick={() => setShowColorPicker(!showColorPicker)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors text-xs text-white/60"
                  title="Note color"
                >
                  <Palette className="w-3.5 h-3.5" />
                </button>
                {showColorPicker && (
                  <div className="absolute top-10 left-0 z-50 flex gap-2 bg-[#161a23] border border-white/10 rounded-xl p-2.5 shadow-2xl">
                    {NOTE_COLORS.map((c) => (
                      <button
                        key={c.key}
                        onClick={() => handleColorChange(c.key)}
                        className="w-5 h-5 rounded-full border-2 transition-transform hover:scale-110"
                        style={{
                          background: c.hex,
                          borderColor: activeNote.color === c.key ? 'white' : 'transparent',
                        }}
                        title={c.key}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Pin */}
              <button
                onClick={handleTogglePin}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                  activeNote.isPinned
                    ? 'bg-amber-500/20 border-amber-500/30 text-amber-300'
                    : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                }`}
              >
                <Pin className="w-3.5 h-3.5" />
                {activeNote.isPinned ? 'Pinned' : 'Pin'}
              </button>
            </div>

            <div className="flex items-center gap-3">
              {/* Save indicator */}
              <div className="flex items-center gap-1.5 text-xs text-white/30">
                {isSaving ? (
                  <><Loader2 className="w-3 h-3 animate-spin" /><span>Saving…</span></>
                ) : (
                  <><Check className="w-3 h-3 text-emerald-400" /><span>Saved</span></>
                )}
              </div>

              {/* Delete */}
              <button
                onClick={() => handleDelete(activeNote._id)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white/50 hover:bg-red-500/20 hover:border-red-500/30 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Title */}
          <div className="px-8 pt-6 pb-2 shrink-0">
            <input
              value={editTitle}
              onChange={handleTitleChange}
              placeholder="Untitled"
              className={`w-full bg-transparent text-3xl font-extrabold text-white placeholder-white/20 focus:outline-none tracking-tight ${COLOR_ACCENT[activeNote.color]}`}
            />
            <div className="flex items-center gap-3 mt-2 text-[11px] text-white/30">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatRelative(activeNote.updatedAt)}
              </span>
              <span className="w-px h-3 bg-white/10" />
              <span>{wordCount} words</span>
            </div>
          </div>

          {/* Quill Editor */}
          <div className="flex-1 overflow-hidden notes-editor-wrap px-2">
            <ReactQuill
              ref={quillRef}
              theme="snow"
              value={editorContent}
              onChange={handleContentChange}
              modules={QUILL_MODULES}
              formats={QUILL_FORMATS}
              placeholder="Start writing..."
              className="h-full notes-quill"
            />
          </div>
        </div>
      ) : (
        /* Empty state */
        <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center">
            <StickyNote className="w-8 h-8 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white mb-1">No Note Selected</h3>
            <p className="text-sm text-white/40">Pick a note from the sidebar or create a new one.</p>
          </div>
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl transition-all shadow-lg hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            New Note
          </button>
        </div>
      )}

      {/* ── Quill custom CSS ──────────────────────────────────────────── */}
      <style>{`
        .notes-quill { display:flex; flex-direction:column; height:100%; }
        .notes-quill .ql-container {
          flex:1; overflow-y:auto; border:none;
          font-family:inherit; font-size:15px; color:rgba(255,255,255,0.85);
          background:transparent; line-height:1.75;
        }
        .notes-quill .ql-toolbar {
          border-top:none; border-left:none; border-right:none;
          border-bottom:1px solid rgba(255,255,255,0.06);
          background:#0b0d12; padding:8px 12px;
        }
        .notes-quill .ql-toolbar button, .notes-quill .ql-toolbar .ql-picker-label {
          color:rgba(255,255,255,0.5) !important;
        }
        .notes-quill .ql-toolbar button:hover, .notes-quill .ql-toolbar button.ql-active {
          color:#fff !important;
        }
        .notes-quill .ql-toolbar .ql-stroke { stroke:rgba(255,255,255,0.5); }
        .notes-quill .ql-toolbar button:hover .ql-stroke,
        .notes-quill .ql-toolbar button.ql-active .ql-stroke { stroke:#fff; }
        .notes-quill .ql-toolbar .ql-fill { fill:rgba(255,255,255,0.5); }
        .notes-quill .ql-toolbar button:hover .ql-fill { fill:#fff; }
        .notes-quill .ql-editor::before { color:rgba(255,255,255,0.2); }
        .notes-quill .ql-editor { padding:20px 32px 40px; }
        .notes-quill .ql-editor h1 { color:#fff; font-size:1.75rem; font-weight:800; }
        .notes-quill .ql-editor h2 { color:#fff; font-size:1.4rem; font-weight:700; }
        .notes-quill .ql-editor h3 { color:rgba(255,255,255,0.85); font-size:1.1rem; font-weight:700; }
        .notes-quill .ql-editor blockquote {
          border-left:3px solid #6366f1; padding-left:16px; color:rgba(255,255,255,0.6);
          font-style:italic; margin:12px 0;
        }
        .notes-quill .ql-editor pre {
          background:rgba(255,255,255,0.05); border:1px solid rgba(255,255,255,0.08);
          border-radius:8px; padding:12px 16px; color:#a5f3fc; font-size:13px;
        }
        .notes-quill .ql-picker-options { background:#161a23; border-color:rgba(255,255,255,0.1); }
        .notes-quill .ql-picker-item { color:rgba(255,255,255,0.7); }
      `}</style>
    </div>
  );
};
