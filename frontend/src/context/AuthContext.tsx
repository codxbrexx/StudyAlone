/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import api from '../services/api';
import { toast } from 'sonner';
import { useSettingsStore } from '../store/useSettingsStore';
import { useTaskStore } from '../store/useTaskStore';
import { useHistoryStore } from '../store/useHistoryStore';

interface Subscription {
  plan: 'free' | 'plus' | 'pro' | 'lifetime';
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'expired';
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd?: boolean;
}

interface User {
  _id: string;
  name: string;
  email: string;
  picture?: string;
  bio?: string;
  country?: string;
  countryFlag?: string;
  isGuest?: boolean;
  role?: 'admin' | 'user';
  points?: number;
  badges?: string[];
  streak?: number;
  currentStreak?: number;
  longestStreak?: number;
  emailVerified?: boolean;
  subscription?: Subscription;
  equippedFrame?: string;
  xp?: {
    total: number;
    level: number;
  };
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  loginAsGuest: () => Promise<void>;
  googleLogin: (token: string) => Promise<void>;
  refreshUser: () => Promise<void>;
  updateUser: (updatedData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const updateUser = (updatedData: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return null;
      const newUser = { ...prev, ...updatedData };
      localStorage.setItem('local_user_data', JSON.stringify(newUser));
      return newUser;
    });
  };

  useEffect(() => {
    const checkAuth = async () => {
      const isGuest = localStorage.getItem('isGuest') === 'true';
      const hasToken = Boolean(localStorage.getItem('auth_token'));
      const wasAuthenticated = localStorage.getItem('isAuthenticated') === 'true';

      // If user has no credentials, no guest flag, and never logged in, finish initialization
      // without firing an unauthenticated network probe that triggers a 401 in DevTools.
      if (!isGuest && !hasToken && !wasAuthenticated) {
        setUser(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      try {
        const { data } = await api.get('/auth/profile');
        if (!isGuest) localStorage.setItem('isAuthenticated', 'true');

        const savedUserRaw = localStorage.getItem('local_user_data');
        let mergedUser = data;
        if (savedUserRaw) {
          try {
            const saved = JSON.parse(savedUserRaw);
            if (saved._id === data._id) {
              mergedUser = {
                ...data,
                name: saved.name || data.name,
                picture: saved.picture || data.picture,
              };
            }
          } catch {}
        }

        setUser(mergedUser);
        localStorage.setItem('local_user_data', JSON.stringify(mergedUser));
        setIsAuthenticated(true);

        await Promise.all([
          useSettingsStore.getState().fetchSettings().catch(() => {}),
          useTaskStore.getState().fetchTasks().catch(() => {}),
          useHistoryStore.getState().fetchHistory().catch(() => {}),
        ]);
      } catch (error: any) {
        const status = error?.response?.status;

        if (isGuest) {
          // Guest users: always restore from local storage if profile call fails
          const savedId = localStorage.getItem('guest_id') || 'guest-user';
          const savedUserRaw = localStorage.getItem('local_user_data');
          let fallbackUser: User = {
            _id: savedId,
            name: 'Guest Scholar',
            email: 'guest@StudyAlone.app',
            isGuest: true,
          };
          if (savedUserRaw) {
            try {
              fallbackUser = JSON.parse(savedUserRaw);
            } catch {}
          }
          setUser(fallbackUser);
          setIsAuthenticated(true);

          await Promise.all([
            useSettingsStore.getState().fetchSettings().catch(() => {}),
            useTaskStore.getState().fetchTasks().catch(() => {}),
            useHistoryStore.getState().fetchHistory().catch(() => {}),
          ]);
        } else if (status === 401) {
          // Explicit 401 = token is invalid or expired → force logout
          localStorage.removeItem('isAuthenticated');
          localStorage.removeItem('auth_token');
          localStorage.removeItem('local_user_data');
          setUser(null);
          setIsAuthenticated(false);
        } else {
          // Network error, timeout, server error (5xx), or Render cold-start →
          // Do NOT wipe the token. Restore from cached local data so the user
          // stays logged in and we retry on next navigation.
          const savedUserRaw = localStorage.getItem('local_user_data');
          const hasToken = Boolean(localStorage.getItem('auth_token'));
          if (savedUserRaw && hasToken) {
            try {
              const cachedUser: User = JSON.parse(savedUserRaw);
              setUser(cachedUser);
              setIsAuthenticated(true);
            } catch {
              setUser(null);
              setIsAuthenticated(false);
            }
          } else {
            setUser(null);
            setIsAuthenticated(false);
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.token) localStorage.setItem('auth_token', data.token);
    localStorage.removeItem('isGuest');
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('local_user_data', JSON.stringify(data));

    if (data.email === 'adminali@gmail.com') {
      data.role = 'admin';
    }

    setUser(data);
    setIsAuthenticated(true);

    await Promise.all([
      useSettingsStore.getState().fetchSettings().catch(() => {}),
      useTaskStore.getState().fetchTasks().catch(() => {}),
      useHistoryStore.getState().fetchHistory().catch(() => {}),
    ]);

    toast.success('Welcome back!');
  };

  const googleLogin = async (token: string) => {
    const { data } = await api.post('/auth/google', { token });
    if (data.token) localStorage.setItem('auth_token', data.token);
    localStorage.removeItem('isGuest');
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('local_user_data', JSON.stringify(data));
    setUser(data);
    setIsAuthenticated(true);

    await Promise.all([
      useSettingsStore.getState().fetchSettings().catch(() => {}),
      useTaskStore.getState().fetchTasks().catch(() => {}),
      useHistoryStore.getState().fetchHistory().catch(() => {}),
    ]);

    toast.success('Signed in with Google!');
  };

  const register = async (name: string, email: string, password: string) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    if (data.token) localStorage.setItem('auth_token', data.token);
    localStorage.removeItem('isGuest');
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('local_user_data', JSON.stringify(data));
    setUser(data);
    setIsAuthenticated(true);

    await Promise.all([
      useSettingsStore.getState().fetchSettings().catch(() => {}),
      useTaskStore.getState().fetchTasks().catch(() => {}),
      useHistoryStore.getState().fetchHistory().catch(() => {}),
    ]);

    toast.success('Account created!');
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error', error);
    }
    localStorage.removeItem('auth_token');
    localStorage.removeItem('isGuest');
    localStorage.removeItem('guest_id');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('local_user_data');
    setUser(null);
    setIsAuthenticated(false);
    toast.success('Logged out');
  };

  const loginAsGuest = async () => {
    try {
      const savedId = localStorage.getItem('guest_id');
      const { data } = await api.post('/auth/guest', { guestId: savedId || undefined });

      if (data.token) localStorage.setItem('auth_token', data.token);
      localStorage.setItem('guest_id', data._id);
      localStorage.setItem('isGuest', 'true');
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('local_user_data', JSON.stringify(data));

      setUser(data);
      setIsAuthenticated(true);

      await Promise.all([
        useSettingsStore.getState().fetchSettings().catch(() => {}),
        useTaskStore.getState().fetchTasks().catch(() => {}),
        useHistoryStore.getState().fetchHistory().catch(() => {}),
      ]);

      toast.success('Welcome! You are now using a guest account.');
      return data;
    } catch (error: any) {
      console.warn('Guest login backend call failed, using local guest fallback:', error);
      const guestId = localStorage.getItem('guest_id') || 'guest-' + Date.now();
      const guestUser: User = {
        _id: guestId,
        name: 'Guest Scholar',
        email: 'guest@StudyAlone.app',
        isGuest: true,
      };
      localStorage.setItem('guest_id', guestUser._id);
      localStorage.setItem('isGuest', 'true');
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('local_user_data', JSON.stringify(guestUser));

      setUser(guestUser);
      setIsAuthenticated(true);
      toast.success('Welcome! You are now using a guest account.');
      return guestUser;
    }
  };

  const refreshUser = async () => {
    try {
      const { data } = await api.get('/auth/profile');
      // DEV: Grant admin role to specific email for testing
      if (data.email === 'adminali@gmail.com') {
        data.role = 'admin';
      }
      setUser(data);
      localStorage.setItem('local_user_data', JSON.stringify(data));
    } catch (error) {
      console.error('Failed to refresh user:', error);
      const savedUserRaw = localStorage.getItem('local_user_data');
      if (savedUserRaw) {
        try {
          setUser(JSON.parse(savedUserRaw));
        } catch {}
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        register,
        logout,
        loginAsGuest,
        googleLogin,
        refreshUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
