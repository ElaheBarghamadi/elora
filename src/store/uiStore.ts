import { create } from 'zustand';

export interface Toast { id: number; message: string; tone: 'ok' | 'error' }
interface UiState {
  cartOpen: boolean; searchOpen: boolean; menuOpen: boolean; quickView: string | null; toasts: Toast[];
  setCart: (v: boolean) => void; setSearch: (v: boolean) => void; setMenu: (v: boolean) => void;
  openQuickView: (slug: string | null) => void; toast: (message: string, tone?: Toast['tone']) => void;
}
let seq = 0;
export const useUiStore = create<UiState>()((set) => ({
  cartOpen: false, searchOpen: false, menuOpen: false, quickView: null, toasts: [],
  setCart: (v) => set({ cartOpen: v }), setSearch: (v) => set({ searchOpen: v }), setMenu: (v) => set({ menuOpen: v }),
  openQuickView: (slug) => set({ quickView: slug }),
  toast: (message, tone = 'ok') => {
    const id = ++seq;
    set((s) => ({ toasts: [...s.toasts, { id, message, tone }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3400);
  },
}));
