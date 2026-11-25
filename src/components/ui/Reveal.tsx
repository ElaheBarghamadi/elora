import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { EASE } from '@/utils/motion';

/** ظاهر شدن نرم هنگام اسکرول (opacity + transform فقط). */
export function Reveal({ children, delay = 0, y = 28, className, as = 'div' }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: 'div' | 'li' }) {
  const reduce = useReducedMotion();
  const props = {
    className, initial: reduce ? (false as const) : { opacity: 0, y }, whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '0px 0px -12% 0px' }, transition: { duration: 0.9, delay, ease: EASE },
  };
  return as === 'li' ? <motion.li {...props}>{children}</motion.li> : <motion.div {...props}>{children}</motion.div>;
}

/** نمایش تصویر با ماسک clip-path و زوم آرام. */
export function ImageReveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)' }} whileInView={{ clipPath: 'inset(0 0 0% 0)' }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }} transition={{ duration: 1.2, delay, ease: EASE }}>
      <motion.div className="h-full w-full" initial={reduce ? false : { scale: 1.15 }} whileInView={{ scale: 1 }}
        viewport={{ once: true }} transition={{ duration: 1.6, delay, ease: EASE }}>
        {children}
      </motion.div>
    </motion.div>
  );
}

/** تیتر با ماسک: هر خط از پایین بالا می‌آید. */
export function MaskLines({ lines, className, delay = 0, immediate = false }: { lines: string[]; className?: string; delay?: number; immediate?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <span className={className}>
      {lines.map((l, i) => (
        <span key={l} className="block overflow-hidden pb-[.2em] -mb-[.2em]">
          <motion.span className="block" initial={reduce ? false : { y: '115%' }}
            {...(immediate ? { animate: { y: 0 } } : { whileInView: { y: 0 }, viewport: { once: true } })}
            transition={{ duration: 1, delay: delay + i * 0.12, ease: EASE }}>{l}</motion.span>
        </span>
      ))}
    </span>
  );
}
