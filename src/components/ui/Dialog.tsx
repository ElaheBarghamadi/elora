import { useRef, type ReactNode } from 'react';
import { motion, type TargetAndTransition } from 'motion/react';
import { useDialogBehavior } from '@/hooks';
import { cx } from '@/utils/format';
import { EASE } from '@/utils/motion';

export type Placement = 'left' | 'right' | 'top' | 'center' | 'full';
const P: Record<Placement, { cls: string; from: TargetAndTransition; to: TargetAndTransition }> = {
  left: { cls: 'inset-y-0 left-0 w-full max-w-[460px]', from: { x: '-100%' }, to: { x: 0 } },
  right: { cls: 'inset-y-0 right-0 w-full max-w-[420px]', from: { x: '100%' }, to: { x: 0 } },
  top: { cls: 'inset-x-0 top-0', from: { y: '-100%' }, to: { y: 0 } },
  center: { cls: 'inset-0 m-auto h-fit max-h-[92vh] w-[min(1040px,calc(100%-1.5rem))] overflow-y-auto', from: { opacity: 0, y: 24 }, to: { opacity: 1, y: 0 } },
  full: { cls: 'inset-0', from: { opacity: 0, clipPath: 'inset(0 0 100% 0)' }, to: { opacity: 1, clipPath: 'inset(0 0 0% 0)' } },
};

/** باید داخل AnimatePresence و فقط هنگام «باز بودن» رندر شود. */
export function Dialog({ onClose, label, placement, children, className }: { onClose: () => void; label: string; placement: Placement; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useDialogBehavior(ref, onClose);
  const p = P[placement];
  return (
    <>
      <motion.div className="fixed inset-0 z-[60] bg-night/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} onClick={onClose} aria-hidden="true" />
      <motion.div ref={ref} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
        className={cx('fixed z-[61] bg-ivory shadow-[0_0_0_1px_rgb(var(--c-line))] focus:outline-none', p.cls, className)}
        initial={p.from} animate={p.to} exit={p.from} transition={{ duration: 0.55, ease: EASE }}>
        {children}
      </motion.div>
    </>
  );
}
