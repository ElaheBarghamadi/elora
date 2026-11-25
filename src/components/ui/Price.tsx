import { toFa } from '@/utils/format';
import { cx } from '@/utils/format';

interface Props { value: number; was?: number; className?: string; large?: boolean }
export function Price({ value, was, className, large }: Props) {
  return (
    <span className={cx('inline-flex flex-wrap items-baseline gap-x-2', className)}>
      <span className={cx('t-price', large && '!text-xl')}>
        {toFa(value)} <span className="text-[.72em] text-mute">تومان</span>
      </span>
      {was ? <del className="t-caption" aria-label="قیمت قبل از تخفیف">{toFa(was)}</del> : null}
    </span>
  );
}
