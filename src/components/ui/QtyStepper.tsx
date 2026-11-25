import { Minus, Plus } from 'lucide-react';
import { toFa } from '@/utils/format';

export function QtyStepper({ value, max, onChange, size = 'md' }: { value: number; max: number; onChange: (n: number) => void; size?: 'sm' | 'md' }) {
  const h = size === 'sm' ? 'h-9 w-9' : 'h-12 w-12';
  return (
    <div className="inline-flex items-center border border-line" role="group" aria-label="تعداد">
      <button type="button" className={`${h} grid place-items-center disabled:opacity-30`} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="کم کردن"><Minus size={14} /></button>
      <span className="min-w-8 text-center text-sm" aria-live="polite">{toFa(value)}</span>
      <button type="button" className={`${h} grid place-items-center disabled:opacity-30`} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="افزودن"><Plus size={14} /></button>
    </div>
  );
}
