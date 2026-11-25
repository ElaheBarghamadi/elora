import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { MaskLines } from '@/components/ui/Reveal';
import { EASE } from '@/utils/motion';

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  return (
    <section ref={ref} className="relative h-[100svh] min-h-[620px] overflow-hidden bg-bone" aria-label="کمپین جدید">
      <motion.div className="absolute inset-0" initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} transition={{ duration: 1.3, ease: EASE }}>
        <motion.img src="/images/editorial/hero.jpg" alt="مانتو و پیراهن از کالکشن پاییز الورا، آویزان در نور طبیعی" width={1800} height={1100} decoding="sync" {...({ fetchpriority: 'high' } as object)}
          style={{ y }} initial={reduce ? false : { scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2, ease: EASE }}
          className="absolute inset-x-0 top-0 h-[112%] w-full object-cover object-[22%_center] md:object-center" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-ivory/70 via-transparent to-transparent md:from-transparent" aria-hidden />
      <div className="container-x relative flex h-full flex-col justify-end pb-20 pt-32 md:justify-center md:pb-0">
        <motion.p initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }} className="t-micro text-ink/70">
          Autumn · Winter — <span className="font-head normal-case tracking-normal">کالکشن ۱۴۰۵</span>
        </motion.p>
        <h1 className="t-hero mt-4 max-w-[10ch] text-ink md:max-w-none md:w-[46%]"><MaskLines immediate delay={0.7} lines={['سادگی،', 'با امضای تو']} /></h1>
        <motion.p initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3, duration: 0.9, ease: EASE }} className="t-body mt-6 max-w-sm text-ink/80 md:w-[34%]">
          برای لحظه‌هایی که استایل، بخشی از شخصیت توست.
        </motion.p>
        <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.5, duration: 0.9, ease: EASE }} className="mt-8">
          <Link to="/collections/autumn" className="btn btn-solid">کالکشن جدید</Link>
        </motion.div>
      </div>
      <div className="absolute bottom-6 start-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex" aria-hidden>
        <span className="t-micro text-ink/60">Scroll</span>
        <motion.span className="block h-10 w-px origin-top bg-ink/50" animate={reduce ? {} : { scaleY: [0, 1, 0] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} />
      </div>
    </section>
  );
}
