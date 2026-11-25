import { create } from 'zustand';
import { authService } from '@/services/authService';
import type { User } from '@/types';

interface AuthState {
  user: User | null; ready: boolean;
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (input: { name: string; email: string; phone: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (u: User) => void;
}
export const useAuthStore = create<AuthState>()((set) => ({
  user: null, ready: false,
  init: async () => set({ user: await authService.current(), ready: true }),
  login: async (e, p) => set({ user: await authService.login(e, p) }),
  register: async (i) => set({ user: await authService.register(i) }),
  logout: async () => { await authService.logout(); set({ user: null }); },
  setUser: (user) => set({ user }),
}));
