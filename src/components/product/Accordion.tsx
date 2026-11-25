import { useState } from 'react';
import { Plus } from 'lucide-react';
import { cx } from '@/utils/format';

export function Accordion({ items }: { items: { title: string; body: React.ReactNode }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((it, i) => (
        <div key={it.title}>
          <h3><button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex min-h-14 w-full items-center justify-between text-start font-head">{it.title}<Plus size={18} strokeWidth={1.3} className={cx('transition-transform duration-500', open === i && 'rotate-45')} /></button></h3>
          <div className={cx('grid transition-[grid-template-rows] duration-500 ease-elora', open === i ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
            <div className="overflow-hidden"><div className="t-body pb-5 text-mute">{it.body}</div></div>
          </div>
        </div>
      ))}
    </div>
  );
}
