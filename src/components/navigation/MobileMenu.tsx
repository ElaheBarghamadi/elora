import { AnimatePresence, motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Heart, Search, User, X } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Logo } from '@/components/ui/Logo';
import { COLLECTIONS } from '@/data/meta';
import { useUiStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';
import { EASE } from '@/utils/motion';

const LINKS = [
  { to: '/shop', label: 'فروشگاه' }, { to: '/shop?sort=new', label: 'جدیدترین‌ها' },
  { to: '/journal', label: 'مجله' }, { to: '/about', label: 'درباره الورا' }, { to: '/contact', label: 'تماس با ما' },
];

function Body({ onClose }: { onClose: () => void }) {
  const setSearch = useUiStore((s) => s.setSearch);
  const user = useAuthStore((s) => s.user);
  let n = 0;
  const item = (child: React.ReactNode, key: string) => (
    <motion.li key={key} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25 + 0.06 * n++, ease: EASE }}>{child}</motion.li>
  );
  return (
    <div className="flex h-full flex-col overflow-y-auto px-[var(--gutter)] pb-8">
      <div className="flex h-[var(--header-h)] items-center justify-between">
        <button onClick={onClose} aria-label="بستن منو" className="-ms-2 grid h-11 w-11 place-items-center"><X size={24} strokeWidth={1.3} /></button>
        <Logo />
        <span className="w-11" />
      </div>
      <nav aria-label="منوی موبایل" className="mt-8 flex-1">
        <ul className="space-y-1">
          {LINKS.map((l) => item(<Link to={l.to} onClick={onClose} className="t-section block py-2 !text-[2rem]">{l.label}</Link>, l.to))}
        </ul>
        <p className="t-micro mt-10 text-mute">Collections</p>
        <ul className="mt-3 space-y-1">
          {COLLECTIONS.map((c) => item(<Link to={`/collections/${c.slug}`} onClick={onClose} className="t-sub block py-1.5 text-ink/80">{c.title}</Link>, c.slug))}
        </ul>
      </nav>
      <div className="mt-8 flex items-center gap-6 border-t border-line pt-6 text-sm">
        <button className="flex items-center gap-2" onClick={() => { onClose(); setSearch(true); }}><Search size={18} strokeWidth={1.3} /> جستجو</button>
        <Link to="/wishlist" onClick={onClose} className="flex items-center gap-2"><Heart size={18} strokeWidth={1.3} /> علاقه‌مندی‌ها</Link>
        <Link to={user ? '/account' : '/login'} onClick={onClose} className="flex items-center gap-2"><User size={18} strokeWidth={1.3} /> {user ? 'حساب من' : 'ورود'}</Link>
      </div>
    </div>
  );
}

export function MobileMenu() {
  const open = useUiStore((s) => s.menuOpen);
  const set = useUiStore((s) => s.setMenu);
  return <AnimatePresence>{open && <Dialog placement="full" label="منوی اصلی" onClose={() => set(false)}><Body onClose={() => set(false)} /></Dialog>}</AnimatePresence>;
}
