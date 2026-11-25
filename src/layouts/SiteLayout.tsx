import { Suspense, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocation, useOutlet } from 'react-router-dom';
import { Header } from '@/components/navigation/Header';
import { MobileMenu } from '@/components/navigation/MobileMenu';
import { SearchOverlay } from '@/components/navigation/SearchOverlay';
import { CartDrawer } from '@/components/product/CartDrawer';
import { QuickView } from '@/components/product/QuickView';
import { Footer } from '@/components/layout/Footer';
import { Toaster } from '@/components/ui/Toaster';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useAuthStore } from '@/store/authStore';
import { EASE } from '@/utils/motion';

function PageLoader() {
  return <div className="fixed inset-x-0 top-0 z-[90] h-0.5 overflow-hidden bg-transparent"><div className="h-full w-full animate-pulse bg-clay" /></div>;
}

export function SiteLayout() {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const init = useAuthStore((s) => s.init);
  useEffect(() => { void init(); }, [init]);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [pathname]);
  const home = pathname === '/';
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-ivory">پرش به محتوا</a>
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main key={pathname} id="main" tabIndex={-1} className={home ? '' : 'pt-[var(--header-h)]'}
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}>
          <ErrorBoundary><Suspense fallback={<PageLoader />}>{outlet}</Suspense></ErrorBoundary>
        </motion.main>
      </AnimatePresence>
      <Footer />
      <MobileMenu /><SearchOverlay /><CartDrawer /><QuickView /><Toaster />
    </>
  );
}
