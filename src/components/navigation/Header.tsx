import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Heart, Menu, Search, ShoppingBag, ChevronDown, User } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { COLLECTIONS } from '@/data/meta';
import { useScrolled } from '@/hooks';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useUiStore } from '@/store/uiStore';
import { cx, toFa } from '@/utils/format';
import { EASE } from '@/utils/motion';

const NAV = [
  { to: '/shop', label: 'فروشگاه' },
  { to: '/collections/autumn', label: 'کالکشن‌ها', menu: true },
  { to: '/shop?sort=new', label: 'جدیدترین‌ها' },
  { to: '/journal', label: 'مجله' },
  { to: '/about', label: 'درباره الورا' },
];

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return <span className="absolute -end-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-clay px-1 text-[.62rem] leading-none text-ivory">{toFa(n)}</span>;
}

export function Header() {
  const { pathname, search } = useLocation();
  const scrolled = useScrolled();
  const [menu, setMenu] = useState(false);
  const count = useCartStore((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const wish = useWishlistStore((s) => s.ids.length);
  const user = useAuthStore((s) => s.user);
  const { setCart, setSearch, setMenu: setMobile } = useUiStore();
  const overHero = pathname === '/' && !scrolled;

  const isActive = (to: string, isMenu?: boolean): boolean => {
    if (isMenu) return pathname.startsWith('/collections');
    if (to.includes('sort=new')) return pathname === '/shop' && search.includes('sort=new');
    if (to === '/shop') return pathname === '/shop' && !search.includes('sort=new');
    return pathname.startsWith(to);
  };

  return (
    <header className={cx('fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ease-elora border-b',
      overHero ? 'border-transparent bg-transparent' : 'border-line bg-ivory/90 backdrop-blur-md')}>
      <div className="container-x grid h-[var(--header-h)] grid-cols-[1fr_auto_1fr] items-center">
        {/* start (راست): ناوبری دسکتاپ / دکمهٔ منو موبایل */}
        <nav aria-label="ناوبری اصلی" className="hidden items-center gap-7 lg:flex">
          {NAV.map((item, i) => {
            const active = isActive(item.to, item.menu);
            const link = (
              <NavLink to={item.to} className={cx('relative py-2 text-[.92rem] transition-colors', active ? 'text-ink' : 'text-ink/70 hover:text-ink')}>
                {item.label}
                {active && <motion.span layoutId="nav-underline" className="absolute inset-x-0 -bottom-px h-px bg-ink" transition={{ duration: 0.5, ease: EASE }} />}
              </NavLink>
            );
            return (
              <div key={item.to} className="flex items-center gap-7">
                {item.menu ? (
                  <div className="relative" onMouseEnter={() => setMenu(true)} onMouseLeave={() => setMenu(false)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false); }}>
                    <div className="flex items-center gap-1">{link}
                      <button aria-label="نمایش کالکشن‌ها" aria-expanded={menu} onClick={() => setMenu((v) => !v)} className="p-1"><ChevronDown size={14} strokeWidth={1.4} className={cx('transition', menu && 'rotate-180')} /></button>
                    </div>
                    <AnimatePresence>
                      {menu && (
                        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.3, ease: EASE }}
                          className="absolute start-0 top-full w-[340px] border border-line bg-ivory p-2 shadow-sm">
                          {COLLECTIONS.map((c) => (
                            <Link key={c.slug} to={`/collections/${c.slug}`} onClick={() => setMenu(false)} className="block px-4 py-3 transition hover:bg-bone">
                              <span className="t-product block">{c.title}</span>
                              <span className="t-caption line-clamp-1">{c.description}</span>
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : link}
                {i < NAV.length - 1 && <span aria-hidden className="h-3 w-px bg-ink/20" />}
              </div>
            );
          })}
        </nav>
        <button className="-ms-2 grid h-11 w-11 place-items-center justify-self-start lg:hidden" aria-label="باز کردن منو" onClick={() => setMobile(true)}><Menu size={22} strokeWidth={1.3} /></button>

        <Logo className="justify-self-center" />

        {/* end (چپ): آیکن‌ها */}
        <div className="flex items-center justify-self-end gap-0.5 sm:gap-2">
          <button className="grid h-10 w-10 place-items-center sm:h-11 sm:w-11" aria-label="جستجو" onClick={() => setSearch(true)}><Search size={20} strokeWidth={1.3} /></button>
          <Link to="/wishlist" className="relative grid h-11 w-11 place-items-center max-sm:hidden" aria-label={`علاقه‌مندی‌ها${wish ? ` (${toFa(wish)})` : ''}`}><Heart size={20} strokeWidth={1.3} /><Badge n={wish} /></Link>
          {user ? (
            <Link to="/account" className="flex items-center gap-1.5 px-2 py-2 text-sm text-ink hover:opacity-75" aria-label="حساب کاربری">
              <User size={19} strokeWidth={1.3} />
              <span className="hidden xl:inline">{user.name}</span>
            </Link>
          ) : (
            <Link to="/login" className="hidden px-2 text-sm xl:block">ورود / ثبت‌نام</Link>
          )}
          <button className="relative grid h-10 w-10 place-items-center sm:h-11 sm:w-11" aria-label={`سبد خرید${count ? ` (${toFa(count)} کالا)` : ''}`} onClick={() => setCart(true)}><ShoppingBag size={20} strokeWidth={1.3} /><Badge n={count} /></button>
        </div>
      </div>
    </header>
  );
}
