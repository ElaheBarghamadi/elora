import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useCartStore } from '@/store/cartStore';
import { priceLines } from '@/features/cart/pricing';

export function useDebounced<T>(value: T, ms = 250): T {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}

export function useCartPricing() {
  const lines = useCartStore((s) => s.lines);
  return useMemo(() => priceLines(lines), [lines]);
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

/** رفتار دسترس‌پذیر دیالوگ: Esc، تله‌ی Tab، قفل اسکرول و بازگردانی فوکوس. */
export function useDialogBehavior(ref: RefObject<HTMLElement>, onClose: () => void): void {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const node = ref.current;
    const raf = requestAnimationFrame(() => (node?.querySelector<HTMLElement>('[data-autofocus]') ?? node?.querySelector<HTMLElement>(FOCUSABLE) ?? node)?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); closeRef.current(); return; }
      if (e.key !== 'Tab' || !node) return;
      const items = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); document.body.style.overflow = prevOverflow; prev?.focus?.(); };
  }, [ref]);
}

export function usePageMeta(title?: string, description?: string, image?: string): void {
  useEffect(() => {
    const t = title ? `${title} | الورا` : 'ELORA | الورا — سادگی، با امضای تو';
    const d = description ?? 'الورا؛ برند پوشاک معاصر با تمرکز بر سادگی، کیفیت پارچه و دوخت دقیق.';
    document.title = t;
    const set = (attr: 'name' | 'property', key: string, val: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
      el.setAttribute('content', val);
    };
    set('name', 'description', d); set('property', 'og:title', t); set('property', 'og:description', d);
    set('property', 'og:image', image ?? '/images/editorial/og.svg'); set('property', 'og:locale', 'fa_IR');
  }, [title, description, image]);
}

export function useScrolled(threshold = 40): boolean {
  const [s, setS] = useState(false);
  useEffect(() => {
    const on = () => setS(window.scrollY > threshold);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [threshold]);
  return s;
}

export function useCatalog(query: unknown, run: () => Promise<{ items: import('@/types').Product[]; total: number }>) {
  const [state, setState] = useState<{ items: import('@/types').Product[]; total: number; loading: boolean }>({ items: [], total: 0, loading: true });
  const key = JSON.stringify(query);
  useEffect(() => {
    let live = true;
    run().then((r) => { if (live) setState({ ...r, loading: false }); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state;
}
