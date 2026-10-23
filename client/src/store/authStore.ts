import { create } from 'zustand';
import { UserProfile } from '../types';

const API_BASE = import.meta.env.VITE_API_URL;

export const DEFAULT_ADMIN_USER: UserProfile = {
  id: 'user-admin-avinash',
  name: 'Avinash Kurapati',
  email: 'avinashkurapati10@gmail.com',
  role: 'admin',
  avatarUrl:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  createdAt: '2026-09-04T05:50:30.896Z',
};

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  googleLogin: (
    email: string,
    name: string,
    avatarUrl?: string
  ) => Promise<void>;
  resetPassword: (
    email: string,
    newPassword: string
  ) => Promise<void>;
  logout: () => void;
  updateUserAvatar: (avatarUrl: string) => void;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  initAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem('folioverse_token'),
  isAuthenticated: false,
  isLoading: false,

  initAuth: async () => {
    const token = localStorage.getItem('folioverse_token');

    if (!token) {
      set({
        user: null,
        token: null,
        isAuthenticated: false,
      });
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        localStorage.removeItem('folioverse_token');
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
        return;
      }

      const user = await res.json();

      user.role =
        user.email?.toLowerCase() === 'avinashkurapati10@gmail.com'
          ? 'admin'
          : 'user';

      set({
        user,
        token,
        isAuthenticated: true,
      });
    } catch (err) {
      console.error(err);

      localStorage.removeItem('folioverse_token');

      set({
        user: null,
        token: null,
        isAuthenticated: false,
      });
    }
  },

  login: async (email, password) => {
    set({ isLoading: true });

    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      data.user.role =
        data.user.email?.toLowerCase() ===
        'avinashkurapati10@gmail.com'
          ? 'admin'
          : 'user';

      localStorage.setItem('folioverse_token', data.token);

      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  register: async (name, email, password) => {
    set({ isLoading: true });

    try {
      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      data.user.role =
        data.user.email?.toLowerCase() ===
        'avinashkurapati10@gmail.com'
          ? 'admin'
          : 'user';

      localStorage.setItem('folioverse_token', data.token);

      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  googleLogin: async (email, name, avatarUrl) => {
    set({ isLoading: true });

    try {
      const res = await fetch(`${API_BASE}/api/auth/google`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          name,
          avatarUrl,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Google login failed');
      }

      data.user.role =
        data.user.email?.toLowerCase() ===
        'avinashkurapati10@gmail.com'
          ? 'admin'
          : 'user';

      localStorage.setItem('folioverse_token', data.token);

      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  resetPassword: async (email, newPassword) => {
    set({ isLoading: true });

    try {
      const res = await fetch(`${API_BASE}/api/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Password reset failed');
      }

      data.user.role =
        data.user.email?.toLowerCase() ===
        'avinashkurapati10@gmail.com'
          ? 'admin'
          : 'user';

      localStorage.setItem('folioverse_token', data.token);

      set({
        user: data.user,
        token: data.token,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem('folioverse_token');

    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

  updateUserAvatar: (avatarUrl) => {
    const user = get().user;

    if (!user) return;

    set({
      user: {
        ...user,
        avatarUrl,
      },
    });
  },

  updateUserProfile: (profile) => {
    const user = get().user;

    if (!user) return;

    set({
      user: {
        ...user,
        ...profile,
      },
    });

    const token = localStorage.getItem('folioverse_token');

    if (!token) return;

    fetch(`${API_BASE}/api/auth/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(profile),
    }).catch(console.error);
  },
}));
