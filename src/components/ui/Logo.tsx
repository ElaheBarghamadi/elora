import { Link } from 'react-router-dom';
import { cx } from '@/utils/format';

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <Link to="/" aria-label="الورا — صفحهٔ اصلی" className={cx('inline-flex flex-col items-center leading-none', light ? 'text-ivory' : 'text-ink', className)}>
      <span className="wordmark text-[1.55rem] ps-[.34em]">ELORA</span>
      <span className="mt-1 flex w-full items-center gap-2" aria-hidden>
        <span className="h-px flex-1 bg-current opacity-40" />
        <span className="font-head text-[.7rem] font-medium">الورا</span>
        <span className="h-px flex-1 bg-current opacity-40" />
      </span>
    </Link>
  );
}
