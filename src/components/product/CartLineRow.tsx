import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { COLORS } from '@/data/meta';
import { Img } from '@/components/ui/Img';
import { Price } from '@/components/ui/Price';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { useCartStore } from '@/store/cartStore';
import { useUiStore } from '@/store/uiStore';
import { variantOf } from '@/data/catalog';
import { sizeLabel } from '@/utils/format';
import type { PricedLine } from '@/features/cart/pricing';
import type { ColorKey } from '@/types';

export function CartLineRow({ item, editable = false, onNavigate }: { item: PricedLine; editable?: boolean; onNavigate?: () => void }) {
  const { line, product: p } = item;
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);
  const change = useCartStore((s) => s.changeVariant);
  const toast = useUiStore((s) => s.toast);
  const tryChange = (c: ColorKey, s: string) => { const r = change(line.key, c, s); if (!r.ok) toast(r.message, 'error'); };
  return (
    <li className="flex gap-4 py-5">
      <Link to={`/product/${p.slug}`} onClick={onNavigate} className="block w-24 shrink-0 bg-bone sm:w-28"><Img src={p.images[0]} alt={p.name} width={800} height={1000} className="aspect-[4/5] w-full object-cover" /></Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/product/${p.slug}`} onClick={onNavigate} className="t-product link-u">{p.name}</Link>
          <button onClick={() => remove(line.key)} aria-label={`حذف ${p.name}`} className="-m-2 p-2 text-mute hover:text-ink"><X size={16} strokeWidth={1.4} /></button>
        </div>
        {editable ? (
          <div className="mt-2 flex flex-wrap gap-3 text-sm">
            <select aria-label="رنگ" className="border-b border-line bg-transparent py-1" value={line.color} onChange={(e) => tryChange(e.target.value as ColorKey, line.size)}>
              {p.colors.map((c) => <option key={c} value={c} disabled={!variantOf(p, c, line.size)?.stock && c !== line.color}>{COLORS[c].name}</option>)}
            </select>
            <select aria-label="سایز" className="border-b border-line bg-transparent py-1" value={line.size} onChange={(e) => tryChange(line.color, e.target.value)}>
              {p.sizes.map((s) => <option key={s} value={s} disabled={!variantOf(p, line.color, s)?.stock && s !== line.size}>{sizeLabel(s)}</option>)}
            </select>
          </div>
        ) : <p className="t-caption">{COLORS[line.color].name} · {sizeLabel(line.size)}</p>}
        {item.stock < line.qty && <p className="t-caption !text-clay">موجودی این سایز کمتر از تعداد انتخابی است.</p>}
        <div className="mt-auto flex items-center justify-between pt-3">
          <QtyStepper size="sm" value={line.qty} max={Math.max(1, item.stock)} onChange={(n) => setQty(line.key, n)} />
          <Price value={item.total} />
        </div>
      </div>
    </li>
  );
}
