import React, { useEffect, useState, useMemo } from 'react';
import { useNoteStore } from '@/store/useNoteStore';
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

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFolder, setSelectedFolder] = useState('All');
  const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit');
  const [localTitle, setLocalTitle] = useState('');
  const [localContent, setLocalContent] = useState('');

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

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
  }, [activeNote]);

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
    <div className="w-full h-[calc(100dvh-5rem)] bg-[#0b0b0d] text-white flex font-sans overflow-hidden border border-white/10 rounded-2xl shadow-2xl">
    <div className="w-full h-[calc(100dvh-5rem)] bg-[#0c0e14]/35 backdrop-blur-2xl text-white flex font-sans overflow-hidden border border-white/20 rounded-2xl shadow-2xl">
      {/* Left Pane — Folder & Notes Browser */}
      <div className="w-80 border-r border-white/10 bg-[#0e1013] flex flex-col shrink-0">
      <div className="w-80 border-r border-white/10 bg-black/20 flex flex-col shrink-0">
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
    <div className="max-w-7xl mx-auto space-y-6 pt-4 sm:pt-6 p-4 md:p-6 pb-24 font-sans text-white">
      {/* Hero Banner Header Card */}
      <div className="relative overflow-hidden rounded-2xl bg-[#0c0e14]/35 backdrop-blur-2xl border border-white/20 p-6 sm:p-8 shadow-2xl">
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
          <button
            onClick={handleCreateNew}
            className="bg-white hover:bg-neutral-200 text-black font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Note</span>
          </button>
        </div>
      </div>

          {/* Folder Chips */}
          <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
            {folders.map((f) => (
      {/* Main Notes Hub Card */}
      <div className="w-full h-[calc(100dvh-18rem)] min-h-[520px] bg-[#0c0e14]/35 backdrop-blur-2xl text-white flex font-sans overflow-hidden border border-white/20 rounded-2xl shadow-2xl">
        {/* Left Pane — Folder & Notes Browser */}
        <div className="w-80 border-r border-white/10 bg-black/20 flex flex-col shrink-0">
          {/* Header */}
          <div className="p-4 border-b border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-400" />
                Notes Hub
              </h2>
              <button
                key={f}
                onClick={() => setSelectedFolder(f)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedFolder === f
                    ? 'bg-white/15 text-white border border-white/20'
                    : 'text-white/40 hover:text-white hover:bg-white/5'
                }`}
                onClick={handleCreateNew}
                className="bg-purple-600 hover:bg-purple-500 text-white font-bold p-1.5 rounded-lg text-xs flex items-center gap-1 transition-all cursor-pointer shadow-md"
                title="New Note"
              >
                {f}
                <Plus className="w-4 h-4" />
                <span className="text-[11px] pr-1">New</span>
              </button>
            ))}
          </div>
        </div>
            </div>

        {/* Notes List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5 custom-scrollbar">
          {isLoading ? (
            <div className="p-8 text-center text-xs text-white/40 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-purple-400" />
              <span>Loading notes...</span>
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
                      : 'bg-white/[0.02] hover:bg-white/[0.06] border-white/5 text-white/70 hover:text-white'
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
                        : 'bg-white/[0.02] hover:bg-white/[0.06] border-white/5 text-white/70 hover:text-white'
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
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Right Pane — Note Canvas Editor */}
      {activeNote ? (
        <div className="flex-1 flex flex-col bg-[#0b0b0d]">
          {/* Top Bar */}
          <div className="px-6 py-3 border-b border-white/10 flex items-center justify-between bg-[#0e1013]/50">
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
        {/* Right Pane — Note Canvas Editor */}
        {activeNote ? (
          <div className="flex-1 flex flex-col bg-transparent">
            {/* Top Bar */}
            <div className="px-6 py-3 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-3 flex-1">
                <input
                  type="text"
                  value={localTitle}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Note title..."
                  className="text-lg font-extrabold text-white bg-transparent focus:outline-none border-b border-transparent focus:border-white/20 transition-all flex-1"
                />
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center bg-white/5 border border-white/10 rounded-lg p-0.5">
              <div className="flex items-center gap-3">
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
                  onClick={() => setViewMode('edit')}
                  className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                    viewMode === 'edit'
                      ? 'bg-white/15 text-white'
                      : 'text-white/40 hover:text-white'
                  }`}
                  onClick={handleExport}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer border border-white/10"
                  title="Export Markdown"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                  <Download className="w-4 h-4" />
                </button>

                {/* Delete Button */}
                <button
                  onClick={() => setViewMode('preview')}
                  className={`px-2 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                    viewMode === 'preview'
                      ? 'bg-white/15 text-white'
                      : 'text-white/40 hover:text-white'
                  }`}
                  onClick={() => handleDelete(activeNote._id)}
                  className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors cursor-pointer border border-red-500/20"
                  title="Delete Note"
                >
                  <Eye className="w-3 h-3" />
                  <span>Preview</span>
                  <Trash2 className="w-4 h-4" />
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
            <div className="px-6 py-2 border-b border-white/5 flex items-center gap-1 bg-white/[0.01] text-white/60 text-xs">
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
            {/* Quick Formatting Toolbar (Edit mode only) */}
            {viewMode === 'edit' && (
              <div className="px-6 py-2 border-b border-white/5 flex items-center gap-1 bg-white/[0.01] text-white/60 text-xs">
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
          </div>

          {/* Footer Info */}
          <div className="px-6 py-2 border-t border-white/10 text-[11px] text-white/40 flex items-center justify-between font-mono bg-[#0e1013]/30">
            <div>
              <span>Words: {wordCount}</span>
              <span className="mx-2">|</span>
              <span>Characters: {charCount}</span>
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
            <span>
              Folder: {activeNote.folder || 'General'}
            </span>

            {/* Footer Info */}
            <div className="px-6 py-2 border-t border-white/10 text-[11px] text-white/40 flex items-center justify-between font-mono bg-white/[0.02]">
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
    </div>
  );
};

