import { create } from 'zustand';
import axios from 'axios';

export interface Note {
  _id: string;
  title: string;
  content: string;
  tags: string[];
  isPinned: boolean;
  color: 'default' | 'yellow' | 'green' | 'blue' | 'pink';
  createdAt: string;
  updatedAt: string;
}

interface NoteStore {
  notes: Note[];
  activeNote: Note | null;
  isLoading: boolean;
  isSaving: boolean;

  fetchNotes: () => Promise<void>;
  loadNote: (id: string) => Promise<void>;
  createNote: () => Promise<Note | null>;
  updateNote: (id: string, data: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  setActiveNote: (note: Note | null) => void;
}

const api = () => {
  const token = localStorage.getItem('token');
  return axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
};

export const useNoteStore = create<NoteStore>((set, get) => ({
  notes: [],
  activeNote: null,
  isLoading: false,
  isSaving: false,

  fetchNotes: async () => {
    set({ isLoading: true });
    try {
      const { data } = await api().get('/notes');
      set({ notes: data });
    } finally {
      set({ isLoading: false });
    }
  },

  loadNote: async (id: string) => {
    // Check if it's already loaded as a stub
    const existing = get().notes.find((n) => n._id === id);
    if (existing?.content !== undefined) {
      set({ activeNote: existing });
    }
    const { data } = await api().get(`/notes/${id}`);
    set({ activeNote: data });
  },

  createNote: async () => {
    const { data } = await api().post('/notes', { title: 'Untitled', content: '' });
    set((s) => ({ notes: [data, ...s.notes], activeNote: data }));
    return data;
  },

  updateNote: async (id: string, payload: Partial<Note>) => {
    set({ isSaving: true });
    try {
      const { data } = await api().put(`/notes/${id}`, payload);
      set((s) => ({
        notes: s.notes.map((n) => (n._id === id ? { ...n, ...data } : n)),
        activeNote: s.activeNote?._id === id ? { ...s.activeNote, ...data } : s.activeNote,
      }));
    } finally {
      set({ isSaving: false });
    }
  },

  deleteNote: async (id: string) => {
    await api().delete(`/notes/${id}`);
    set((s) => {
      const notes = s.notes.filter((n) => n._id !== id);
      const activeNote = s.activeNote?._id === id ? (notes[0] ?? null) : s.activeNote;
      return { notes, activeNote };
    });
  },

  setActiveNote: (note) => set({ activeNote: note }),
}));
