import { create } from 'zustand';
import api from '../services/api';
import { toast } from 'sonner';

export interface Task {
  _id: string;
  title: string;
  description?: string;
  priority: 'low' | 'medium' | 'high';
  estimatedPomodoros: number;
  completedPomodoros: number;
  isCompleted: boolean;
  category?: string;
  deadline?: string;
  dueDate?: string;
  isAllDay?: boolean;
  createdAt: string;
}

interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  fetchTasks: (options?: { force?: boolean }) => Promise<void>;
  addTask: (
    task: Omit<Task, '_id' | 'createdAt' | 'completedPomodoros' | 'isCompleted'>
  ) => Promise<void>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
}

let tasksInFlight: Promise<void> | null = null;
let lastTasksFetchedAt = 0;
const TASKS_COOLDOWN_MS = 15_000;

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  isLoading: false,

  fetchTasks: async (options) => {
    const force = options?.force ?? false;
    if (!force && tasksInFlight) {
      return tasksInFlight;
    }
    if (!force && Date.now() - lastTasksFetchedAt < TASKS_COOLDOWN_MS && get().tasks.length > 0) {
      return;
    }

    set({ isLoading: true });
    const fetchPromise = (async () => {
      const start = performance.now();
      try {
        const isGuest = localStorage.getItem('isGuest') === 'true';
        if (isGuest) {
          const local = localStorage.getItem('guest-tasks');
          let parsed = [];
          try {
            parsed = local ? JSON.parse(local) : [];
          } catch {
            parsed = [];
          }
          set({ tasks: Array.isArray(parsed) ? parsed : [] });
        } else {
          const response = await api.get('/tasks');
          const data = response?.data;
          const safeTasks = Array.isArray(data)
            ? data
            : (data && Array.isArray(data.tasks) ? data.tasks : []);
          set({ tasks: safeTasks });
        }
        lastTasksFetchedAt = Date.now();
        console.log(`[PERF:frontend] fetchTasks took ${(performance.now() - start).toFixed(1)}ms`);
      } catch (error) {
        console.error('Failed to fetch tasks', error);
        set({ tasks: [] });
      } finally {
        set({ isLoading: false });
        tasksInFlight = null;
      }
    })();

    tasksInFlight = fetchPromise;
    return fetchPromise;
  },

  addTask: async (taskData) => {
    const isGuest = localStorage.getItem('isGuest') === 'true';
    const currentTasks = Array.isArray(get().tasks) ? get().tasks : [];
    if (isGuest) {
      const newTask: Task = {
        ...taskData,
        _id: crypto.randomUUID(),
        isCompleted: false,
        completedPomodoros: 0,
        createdAt: new Date().toISOString(),
      };
      const updated = [newTask, ...currentTasks];
      localStorage.setItem('guest-tasks', JSON.stringify(updated));
      set({ tasks: updated });
      toast.success('Task added (Guest)');
      return;
    }

    set({ isLoading: true });
    try {
      const { data } = await api.post('/tasks', taskData);
      if (data && data._id) {
        set({ tasks: [data, ...currentTasks] });
      } else {
        await get().fetchTasks();
      }
      toast.success('Task created');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create task');
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  updateTask: async (id, updates) => {
    const isGuest = localStorage.getItem('isGuest') === 'true';
    const currentTasks = Array.isArray(get().tasks) ? get().tasks : [];

    if (isGuest) {
      const updated = currentTasks.map((t) => (t._id === id ? { ...t, ...updates } : t));
      localStorage.setItem('guest-tasks', JSON.stringify(updated));
      set({ tasks: updated });
      toast.success('Task updated (Guest)');
      return;
    }

    const previousTasks = currentTasks;
    set({
      tasks: currentTasks.map((t) => (t._id === id ? { ...t, ...updates } : t)),
    });

    try {
      await api.put(`/tasks/${id}`, updates);
      toast.success('Task updated');
    } catch (error: any) {
      console.error('Failed to update task', error);
      toast.error(error.response?.data?.message || 'Failed to update task');
      set({ tasks: previousTasks });
    }
  },

  deleteTask: async (id) => {
    const isGuest = localStorage.getItem('isGuest') === 'true';
    const currentTasks = Array.isArray(get().tasks) ? get().tasks : [];

    if (isGuest) {
      const updated = currentTasks.filter((t) => t._id !== id);
      localStorage.setItem('guest-tasks', JSON.stringify(updated));
      set({ tasks: updated });
      toast.success('Task deleted (Guest)');
      return;
    }

    const previousTasks = currentTasks;
    set({
      tasks: currentTasks.filter((t) => t._id !== id),
    });

    try {
      await api.delete(`/tasks/${id}`);
      toast.success('Task deleted');
    } catch (error: any) {
      console.error('Failed to delete task', error);
      toast.error(error.response?.data?.message || 'Failed to delete task');
      set({ tasks: previousTasks });
    }
  },
}));
