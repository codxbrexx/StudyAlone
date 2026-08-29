import { create } from 'zustand';
import axios from 'axios';

export interface Note {
  _id: string;
  title: string;
  content: string;
  folder?: string;
  tags: string[];
  isPinned: boolean;
  color: 'default' | 'yellow' | 'green' | 'blue' | 'pink';
  createdAt: string;
  updatedAt: string;
}

interface NoteStore {
  notes: Note[];
  activeNote: Note | null;
  selectedFolder: string;
  isLoading: boolean;
  isSaving: boolean;
  isNotesModalOpen: boolean;

  fetchNotes: () => Promise<void>;
  loadNote: (id: string) => Promise<void>;
  createNote: (payload?: { title?: string; content?: string; folder?: string }) => Promise<Note | null>;
  updateNote: (id: string, data: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  setActiveNote: (note: Note | null) => void;
  setSelectedFolder: (folder: string) => void;
  setIsNotesModalOpen: (val: boolean) => void;
}

import api from '../services/api';

export const useNoteStore = create<NoteStore>((set, get) => ({
  notes: [],
  activeNote: null,
  selectedFolder: 'All Notes',
  isLoading: false,
  isSaving: false,
  isNotesModalOpen: false,

  fetchNotes: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api.get('/notes');
      
      // If no notes exist, create a default one
      if (data.length === 0) {
        const body = { title: 'Welcome to DeepStudy', content: '<p>Start typing your thoughts...</p>', folder: 'General' };
        const res = await api.post('/notes', body);
        set({ notes: [res.data], activeNote: res.data });
      } else {
        set((state) => {
          const currentActive = state.activeNote;
          const exists = currentActive && data.some((n: Note) => n._id === currentActive._id);
          const activeNote = exists ? currentActive : (data[0] ?? null);
          return { notes: data, activeNote };
        });
      }
    } catch (err) {
      console.error('Failed to fetch notes:', err);
    } finally {
      set({ isLoading: false });
    }
  },

  loadNote: async (id: string) => {
    const existing = get().notes.find((n) => n._id === id);
    if (existing?.content !== undefined) {
      set({ activeNote: existing });
    }
    try {
      const { data } = await api.get(`/notes/${id}`);
      set({ activeNote: data });
    } catch {
      // Fallback to existing
    }
  },

  createNote: async (payload) => {
    try {
      const body = {
        title: payload?.title || 'Untitled',
        content: payload?.content || '',
        folder: payload?.folder || 'General',
      };
      const { data } = await api.post('/notes', body);
      set((s) => ({ notes: [data, ...s.notes], activeNote: data }));
      return data;
    } catch (err) {
      console.error('Failed to create note:', err);
      return null;
    }
  },

  updateNote: async (id: string, payload: Partial<Note>) => {
    set({ isSaving: true });
    try {
      const { data } = await api.put(`/notes/${id}`, payload);
      set((s) => ({
        notes: s.notes.map((n) => (n._id === id ? { ...n, ...data } : n)),
        activeNote: s.activeNote?._id === id ? { ...s.activeNote, ...data } : s.activeNote,
      }));
    } finally {
      set({ isSaving: false });
    }
  },

  deleteNote: async (id: string) => {
    await api.delete(`/notes/${id}`);
    set((s) => {
      const notes = s.notes.filter((n) => n._id !== id);
      const activeNote = s.activeNote?._id === id ? (notes[0] ?? null) : s.activeNote;
      return { notes, activeNote };
    });
  },

  setActiveNote: (note) => set({ activeNote: note }),
  setSelectedFolder: (folder) => set({ selectedFolder: folder }),
  setIsNotesModalOpen: (val) => set({ isNotesModalOpen: val }),
}));
