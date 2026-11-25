import { AnimatePresence, motion } from 'motion/react';
import { Check, AlertCircle } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';
import { EASE } from '@/utils/motion';

export function Toaster() {
  const toasts = useUiStore((s) => s.toasts);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-[80] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.4, ease: EASE }}
            className="pointer-events-auto flex items-center gap-3 bg-night px-5 py-3 text-sm text-ivory">
            {t.tone === 'ok' ? <Check size={16} aria-hidden /> : <AlertCircle size={16} aria-hidden />}
            <span>{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
