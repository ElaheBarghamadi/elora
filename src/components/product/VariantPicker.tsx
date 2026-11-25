import { COLORS } from '@/data/meta';
import { sizeLabel, toFa, cx } from '@/utils/format';
import type { Product } from '@/types';
import type { VariantSelection } from '@/features/cart/useVariantSelection';

export function VariantPicker({ product, sel, onSizeGuide }: { product: Product; sel: VariantSelection; onSizeGuide?: () => void }) {
  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="t-caption !text-ink">رنگ: <span className="text-mute">{COLORS[sel.color].name}</span></legend>
        <div className="mt-3 flex flex-wrap gap-3">
          {product.colors.map((c) => {
            const available = product.variants.some((v) => v.color === c && v.stock > 0);
            return (
              <button key={c} type="button" onClick={() => sel.setColor(c)} aria-pressed={sel.color === c} aria-label={`${COLORS[c].name}${available ? '' : ' (ناموجود)'}`}
                className={cx('relative h-9 w-9 rounded-full border transition', sel.color === c ? 'border-ink ring-1 ring-ink ring-offset-2 ring-offset-ivory' : 'border-line', !available && 'opacity-40')}>
                <span className="absolute inset-[3px] rounded-full" style={{ background: COLORS[c].hex }} />
              </button>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="flex w-full items-center justify-between t-caption !text-ink">
          <span>سایز</span>
          {onSizeGuide && product.sizes[0] !== 'FREE' && <button type="button" onClick={onSizeGuide} className="link-u text-mute hover:text-ink">راهنمای سایز</button>}
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {product.sizes.map((s) => {
            const ok = sel.stockOf(sel.color, s) > 0;
            return (
              <button key={s} type="button" disabled={!ok} onClick={() => sel.pickSize(s)} aria-pressed={sel.size === s}
                className={cx('ltr min-w-12 border px-4 py-2 text-sm transition disabled:cursor-not-allowed disabled:text-mute/50 disabled:line-through',
                  sel.size === s ? 'border-ink bg-ink text-ivory' : 'border-line hover:border-ink')}>
                {s === 'FREE' ? <span className="font-body">{sizeLabel(s)}</span> : s}
              </button>
            );
          })}
        </div>
        {sel.size && sel.stock > 0 && sel.stock <= 3 && <p className="t-caption mt-3 !text-clay">تنها {toFa(sel.stock)} عدد باقی مانده است.</p>}
      </fieldset>
    </div>
  );
}
