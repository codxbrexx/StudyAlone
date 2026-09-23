import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNoteStore } from '@/store/useNoteStore';
import { useEntitlement } from '@/hooks/useEntitlement';
import api from '@/services/api';
import {
  Plus,
  Search,
  Trash2,
  FileText,
  Download,
  Check,
  Loader2,
  Sparkles,
  Eye,
  Edit3,
  Bold,
  Italic,
  Code,
  List,
  Lock,
  Zap,
  ArrowRight,
  X as CloseIcon,
} from 'lucide-react';
import { toast } from 'sonner';

export const NotesPage: React.FC = () => {
  const {
    notes,
    activeNote,
    fetchNotes,
    createNote,
    updateNote,
    deleteNote,
    setActiveNote,
    isSaving,
    isLoading,
  } = useNoteStore();

  const navigate = useNavigate();
  const hasAiEntitlement = useEntitlement('ai.task_breakdown');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [aiSummaryResult, setAiSummaryResult] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState('All');
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [localTitle, setLocalTitle] = useState('');
  const [localContent, setLocalContent] = useState('');

  // Bug fix: this used to run in the render body as
  // `if (activeNote?._id !== prevNoteId) { setPrevNoteId(...); ... }`.
  // `activeNote?._id` is `undefined` (not `null`) when no note is selected,
  // so on an empty store (e.g. the initial fetch failing) that comparison was
  // `undefined !== null` — true on every single render — and each render kept
  // scheduling another setState, which React's re-render limit eventually
  // caught as "Too many re-renders" and crashed the whole page. A plain
  // useEffect keyed on the note's id runs once per actual selection change
  // instead of once per render.
  const activeNoteId = activeNote?._id ?? null;
  useEffect(() => {
    if (activeNote) {
      setLocalTitle(activeNote.title || '');
      // Strip html tags if legacy html content format exists
      const textContent = activeNote.content
        ? activeNote.content.replace(/<[^>]*>/g, '')
        : '';
      setLocalContent(textContent);
    } else {
      setLocalTitle('');
      setLocalContent('');
    }
    // Only re-sync when the SELECTED note changes, not on every keystroke
    // that updates activeNote's own content via updateNote().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeNoteId]);

  const handleAiSummary = async () => {
    if (!hasAiEntitlement) {
      setShowUpgradeModal(true);
      return;
    }

    if (!localContent.trim()) {
      toast.error('Please write some notes content before generating an AI summary.');
      return;
    }

    try {
      setIsGeneratingAi(true);
      const res = await api.post('/ai/chat', {
        message: `Provide a concise study summary and key examination takeaways for the following notes:\n\n${localContent}`,
      });
      const summaryText = res.data?.data?.answer || res.data?.answer || 'Summary generated successfully.';
      setAiSummaryResult(summaryText);
      toast.success('AI summary generated!');
    } catch (err: any) {
      if (err.response?.status === 403) {
        setShowUpgradeModal(true);
      } else {
        toast.error(err.response?.data?.message || 'Failed to generate AI summary.');
      }
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleInsertSummary = () => {
    if (!aiSummaryResult) return;
    const updated = localContent + `\n\n### AI Key Takeaways\n${aiSummaryResult}\n`;
    handleContentChange(updated);
    setAiSummaryResult(null);
    toast.success('Inserted AI summary into notes.');
  };

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const handleTitleChange = (val: string) => {
    setLocalTitle(val);
    if (activeNote) {
      updateNote(activeNote._id, { title: val });
    }
  };

  const handleContentChange = (val: string) => {
    setLocalContent(val);
    if (activeNote) {
      updateNote(activeNote._id, { content: val });
    }
  };

  const handleCreateNew = async () => {
    const note = await createNote({
      title: 'Untitled Note',
      content: '',
      folder: selectedFolder === 'All' ? 'General' : selectedFolder,
    });
    if (note) {
      toast.success('Created new note');
    }
  };

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    await deleteNote(id);
    toast.success('Note deleted');
  };

  const handleExport = () => {
    if (!activeNote) return;
    const blob = new Blob([`# ${localTitle}\n\n${localContent}`], {
      type: 'text/markdown',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${localTitle || 'note'}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported note to Markdown');
  };

  const folders = useMemo(() => {
    const set = new Set<string>(['All']);
    notes.forEach((n) => {
      if (n.folder) set.add(n.folder);
    });
    return Array.from(set);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      const matchesSearch =
        n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFolder =
        selectedFolder === 'All' || n.folder === selectedFolder;
      return matchesSearch && matchesFolder;
    });
  }, [notes, searchQuery, selectedFolder]);

  const wordCount = useMemo(() => {
    return localContent.trim() ? localContent.trim().split(/\s+/).length : 0;
  }, [localContent]);

  const charCount = localContent.length;

  return (
    <div className="max-w-7xl mx-auto space-y-6 pt-4 sm:pt-6 p-4 md:p-6 pb-24 font-sans text-white">
      {/* Hero Banner Header Card */}
      <div className="relative overflow-hidden rounded-2xl bg-[#1e1e1f] border border-[#343435] p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Personal Knowledge & Markdown Workspace</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Study Notes Hub
            </h1>
            <p className="text-xs text-neutral-300 font-medium max-w-xl">
              Capture revision summaries, lecture notes, and formula sheets in Markdown. Synced seamlessly across your study sessions.
            </p>
          </div>

          <button
            onClick={handleCreateNew}
            className="bg-white hover:bg-neutral-200 text-black font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Note</span>
          </button>
        </div>
      </div>

      {/* Main Notes Hub Card */}
      <div className="w-full h-[calc(100dvh-18rem)] min-h-130 bg-[#1e1e1f] text-white flex font-sans overflow-hidden border border-[#343435] rounded-2xl shadow-2xl">
        {/* Left Pane - Folder & Notes Browser */}
        <div className="w-80 border-r border-[#343435] bg-[#282829] flex flex-col shrink-0">
          {/* Header */}
          <div className="p-4 border-b border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Notes Hub
              </h2>
              <button
                onClick={handleCreateNew}
                className="bg-purple-600 hover:bg-purple-500 text-white font-bold p-1.5 rounded-lg text-xs flex items-center gap-1 transition-all cursor-pointer shadow-md"
                title="New Note"
              >
                <Plus className="w-4 h-4" />
                <span className="text-[11px] pr-1">New</span>
              </button>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes..."
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-purple-500/50"
              />
            </div>

            {/* Folder Chips */}
            <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
              {folders.map((f) => (
                <button
                  key={f}
                  onClick={() => setSelectedFolder(f)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedFolder === f
                      ? 'bg-white/15 text-white border border-white/20'
                      : 'text-white/40 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Notes List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1.5 custom-scrollbar">
            {isLoading ? (
              <div className="p-8 text-center text-xs text-white/40 flex items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
                <span>Loading notes...</span>
              </div>
            ) : filteredNotes.length === 0 ? (
              <div className="p-8 text-center text-xs text-white/40 space-y-2">
                <FileText className="w-8 h-8 mx-auto text-white/20" />
                <p>No notes found</p>
              </div>
            ) : (
              filteredNotes.map((note) => {
                const isActive = activeNote?._id === note._id;
                const dateStr = note.updatedAt
                  ? new Date(note.updatedAt).toLocaleDateString([], {
                      month: 'short',
                      day: 'numeric',
                    })
                  : 'Today';

                return (
                  <div
                    key={note._id}
                    onClick={() => setActiveNote(note)}
                    className={`p-3 rounded-xl cursor-pointer transition-all border group relative ${
                      isActive
                        ? 'bg-purple-600/15 border-purple-500/40 text-white shadow-sm'
                        : 'bg-white/2 hover:bg-white/6 border-white/5 text-white/70 hover:text-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-xs font-bold truncate flex-1">
                        {note.title || 'Untitled Note'}
                      </h3>
                      <button
                        onClick={(e) => handleDelete(note._id, e)}
                        className="opacity-0 group-hover:opacity-100 text-white/40 hover:text-red-400 p-0.5 rounded transition-all"
                        title="Delete note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[11px] text-white/40 truncate pt-1 font-normal">
                      {note.content?.replace(/<[^>]*>/g, '') || 'Empty note...'}
                    </p>
                    <div className="flex items-center justify-between pt-2 text-[10px] text-white/30 font-mono">
                      <span>{note.folder || 'General'}</span>
                      <span>{dateStr}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane - Note Canvas Editor */}
        {activeNote ? (
          <div className="flex-1 flex flex-col bg-transparent">
            {/* Top Bar */}
            <div className="px-6 py-3 border-b border-white/10 flex items-center justify-between bg-white/2">
              <div className="flex items-center gap-3 flex-1">
                <input
                  type="text"
                  value={localTitle}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Note title..."
                  className="text-lg font-extrabold text-white bg-transparent focus:outline-none border-b border-transparent focus:border-white/20 transition-all flex-1"
                />
              </div>

              <div className="flex items-center gap-3">
                {/* AI Summary Action Button */}
                <button
                  type="button"
                  onClick={handleAiSummary}
                  disabled={isGeneratingAi}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all border cursor-pointer ${
                    hasAiEntitlement
                      ? 'bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border-purple-500/40'
                      : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border-amber-500/30'
                  }`}
                  title={hasAiEntitlement ? 'Generate AI Key Takeaways' : 'AI Summary (Pro Plan Required)'}
                >
                  {isGeneratingAi ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-400" />
                      <span>Summarizing...</span>
                    </>
                  ) : (
                    <>
                      
                      <span>AI Summary</span>
                      {!hasAiEntitlement && (
                        <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[10px] font-extrabold border border-amber-400/30">
                          <Lock className="w-2.5 h-2.5" />
                          <span>Pro</span>
                        </span>
                      )}
                    </>
                  )}
                </button>

                {/* Save Indicator */}
                <div className="text-[11px] text-white/40 font-mono flex items-center gap-1.5">
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin text-purple-400" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span>Saved</span>
                    </>
                  )}
                </div>

                {/* View Mode Toggle */}
                <div className="flex items-center bg-white/5 border border-white/10 rounded-lg p-0.5">
                  <button
                    onClick={() => setViewMode('edit')}
                    className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                      viewMode === 'edit'
                        ? 'bg-white/15 text-white'
                        : 'text-white/40 hover:text-white'
                    }`}
                  >
                    <Edit3 className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    onClick={() => setViewMode('preview')}
                    className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                      viewMode === 'preview'
                        ? 'bg-white/15 text-white'
                        : 'text-white/40 hover:text-white'
                    }`}
                  >
                    <Eye className="w-3 h-3" />
                    <span>Preview</span>
                  </button>
                </div>

                {/* Export Button */}
                <button
                  onClick={handleExport}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer border border-white/10"
                  title="Export Markdown"
                >
                  <Download className="w-4 h-4" />
                </button>

                {/* Delete Button */}
                <button
                  onClick={() => handleDelete(activeNote._id)}
                  className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors cursor-pointer border border-red-500/20"
                  title="Delete Note"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Quick Formatting Toolbar (Edit mode only) */}
            {viewMode === 'edit' && (
              <div className="px-6 py-2 border-b border-white/5 flex items-center gap-1 bg-white/1 text-white/60 text-xs">
                <button
                  onClick={() => handleContentChange(localContent + ' **bold**')}
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                  title="Bold"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleContentChange(localContent + ' *italic*')}
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                  title="Italic"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() =>
                    handleContentChange(localContent + '\n```\ncode block\n```')
                  }
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                  title="Code Block"
                >
                  <Code className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleContentChange(localContent + '\n- Item')}
                  className="p-1 hover:bg-white/10 rounded transition-colors"
                  title="List"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Editor Body */}
            <div className="flex-1 p-6 overflow-y-auto">
              {viewMode === 'edit' ? (
                <textarea
                  value={localContent}
                  onChange={(e) => handleContentChange(e.target.value)}
                  placeholder="Start typing your note here in Markdown..."
                  className="w-full h-full bg-transparent text-sm text-white/90 placeholder-white/30 focus:outline-none resize-none font-mono leading-relaxed"
                />
              ) : (
                <div className="prose prose-invert max-w-none text-sm text-white/90 whitespace-pre-wrap font-sans leading-relaxed">
                  {localContent || (
                    <span className="italic text-white/40">
                      Nothing to preview yet.
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Footer Info */}
            <div className="px-6 py-2 border-t border-white/10 text-[11px] text-white/40 flex items-center justify-between font-mono bg-white/2">
              <div>
                <span>Words: {wordCount}</span>
                <span className="mx-2">|</span>
                <span>Characters: {charCount}</span>
              </div>
              <span>
                Folder: {activeNote.folder || 'General'}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-white/40 space-y-3">
            <FileText className="w-12 h-12 text-white/20" />
            <p className="text-sm font-semibold">Select a note to start editing</p>
            <button
              onClick={handleCreateNew}
              className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Note</span>
            </button>
          </div>
        )}
      </div>

      {/* Upgrade Required Modal for AI Features */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="relative w-full max-w-md bg-[#1e1e1f] border border-[#343435] rounded-2xl p-6 shadow-2xl text-white font-sans">
            <div className="flex items-center justify-between pb-4 border-b border-[#343435]">
              <div className="flex items-center gap-2 text-amber-400">
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-amber-400" />
                </div>
                <h3 className="text-base font-bold text-white">Upgrade to Pro AI</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowUpgradeModal(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#282829] transition-colors cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs text-neutral-300">
              <p className="leading-relaxed">
                AI Note Summarization, Exam Takeaways, and RAG document assistance require a{' '}
                <strong className="text-white">Pro AI</strong> or <strong className="text-white">Lifetime</strong> membership.
              </p>
              <div className="p-3 rounded-xl bg-[#282829] border border-[#343435] space-y-2">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Instant revision summaries &amp; key takeaways</span>
                </div>
                <div className="flex items-center gap-2 text-white font-semibold">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>AI exam timetable and schedule optimization</span>
                </div>
                <div className="flex items-center gap-2 text-white font-semibold">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Unlimited private focus rooms</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#343435]">
              <button
                type="button"
                onClick={() => setShowUpgradeModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#282829] border border-[#343435] hover:bg-[#343435] text-neutral-300 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUpgradeModal(false);
                  navigate('/plans');
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
              >
                <span>View Plans &amp; Upgrade</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Summary Results Modal */}
      {aiSummaryResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80">
          <div className="relative w-full max-w-xl bg-[#1e1e1f] border border-[#343435] rounded-2xl p-6 shadow-2xl text-white font-sans">
            <div className="flex items-center justify-between pb-3 border-b border-[#343435]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <h3 className="text-base font-bold text-white">AI Key Takeaways</h3>
              </div>
              <button
                type="button"
                onClick={() => setAiSummaryResult(null)}
                className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-[#282829] transition-colors cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 max-h-[50vh] overflow-y-auto text-xs text-neutral-200 whitespace-pre-wrap leading-relaxed">
              {aiSummaryResult}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#343435]">
              <button
                type="button"
                onClick={() => setAiSummaryResult(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#282829] border border-[#343435] hover:bg-[#343435] text-neutral-300 transition-colors cursor-pointer"
              >
                Dismiss
              </button>
              <button
                type="button"
                onClick={handleInsertSummary}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white flex items-center gap-1.5 shadow-md transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Insert into Notes</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

