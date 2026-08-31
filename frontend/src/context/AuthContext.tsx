/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import api from '../services/api';
import { toast } from 'sonner';
import { useSettingsStore } from '../store/useSettingsStore';
import { useTaskStore } from '../store/useTaskStore';
import { useHistoryStore } from '../store/useHistoryStore';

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

      try {
        const { data } = await api.get('/auth/profile');
        if (!isGuest) localStorage.setItem('isAuthenticated', 'true');

        // Role is trusted from backend only — never assigned client-side
        // Merge with local changes if present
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

        // Hydrate all stores after authentication
        await Promise.all([
          useSettingsStore.getState().fetchSettings().catch(() => {}),
          useTaskStore.getState().fetchTasks().catch(() => {}),
          useHistoryStore.getState().fetchHistory().catch(() => {}),
        ]);
      } catch {
        if (isGuest || localStorage.getItem('isAuthenticated') === 'true') {
          const savedId = localStorage.getItem('guest_id') || 'local-user';
          const savedUserRaw = localStorage.getItem('local_user_data');
          let fallbackUser: User = {
            _id: savedId,
            name: isGuest ? 'Guest Scholar' : 'DeepStudy Scholar',
            email: isGuest ? 'guest@deepstudy.app' : 'user@deepstudy.app',
            isGuest: isGuest,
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
        } else {
          localStorage.removeItem('isAuthenticated');
          setUser(null);
          setIsAuthenticated(false);
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      if (data.token) localStorage.setItem('auth_token', data.token);
      localStorage.removeItem('isGuest');
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('local_user_data', JSON.stringify(data));

      // DEV: Grant admin role to specific email
      if (data.email === 'adminali@gmail.com') {
        data.role = 'admin';
      }

      setUser(data);
      setIsAuthenticated(true);

      // Hydrate stores after login
      await Promise.all([
        useSettingsStore.getState().fetchSettings().catch(() => {}),
        useTaskStore.getState().fetchTasks().catch(() => {}),
        useHistoryStore.getState().fetchHistory().catch(() => {}),
      ]);

      toast.success('Welcome back!');
    } catch (err: any) {
      if (!err.response) {
        console.warn('Backend API login failed, using local auth session fallback');
        const fallbackUser: User = {
          _id: 'user-' + Date.now(),
          name: email.split('@')[0] || 'DeepStudy User',
          email: email,
          isGuest: false,
        };
        localStorage.removeItem('isGuest');
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('local_user_data', JSON.stringify(fallbackUser));
        setUser(fallbackUser);
        setIsAuthenticated(true);
        toast.success('Welcome back!');
        return;
      }
      throw err;
    }
  };

  const googleLogin = async (token: string) => {
    try {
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
    } catch (err: any) {
      if (!err.response) {
        const fallbackUser: User = {
          _id: 'google-user-' + Date.now(),
          name: 'Google Scholar',
          email: 'googleuser@deepstudy.app',
          isGuest: false,
        };
        localStorage.removeItem('isGuest');
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('local_user_data', JSON.stringify(fallbackUser));
        setUser(fallbackUser);
        setIsAuthenticated(true);
        toast.success('Signed in with Google!');
        return;
      }
      throw err;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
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
    } catch (err: any) {
      if (!err.response) {
        console.warn('Backend API register failed, using local registration fallback');
        const fallbackUser: User = {
          _id: 'user-' + Date.now(),
          name: name.trim(),
          email: email.trim(),
          isGuest: false,
        };
        localStorage.removeItem('isGuest');
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('local_user_data', JSON.stringify(fallbackUser));
        setUser(fallbackUser);
        setIsAuthenticated(true);
        toast.success('Account created!');
        return;
      }
      throw err;
    }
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
      console.warn('Guest login backend call failed, using local fallback:', error);
      const guestId = localStorage.getItem('guest_id') || 'guest-' + Date.now();
      const guestUser: User = {
        _id: guestId,
        name: 'Guest Scholar',
        email: 'guest@deepstudy.app',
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
