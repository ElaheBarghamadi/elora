import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WishlistState { ids: string[]; toggle: (id: string) => boolean; remove: (id: string) => void }

// آمادهٔ همگام‌سازی با بک‌اند: پس از ورود، ids با API ادغام می‌شود.
export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      toggle: (id) => {
        const has = get().ids.includes(id);
        set((s) => ({ ids: has ? s.ids.filter((x) => x !== id) : [...s.ids, id] }));
        return !has;
      },
      remove: (id) => set((s) => ({ ids: s.ids.filter((x) => x !== id) })),
    }),
    { name: 'elora.wishlist.v1', version: 1 },
  ),
);
