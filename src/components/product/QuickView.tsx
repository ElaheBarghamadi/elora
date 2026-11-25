import { AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Img } from '@/components/ui/Img';
import { Price } from '@/components/ui/Price';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { VariantPicker } from './VariantPicker';
import { productBySlug, unitPrice } from '@/data/catalog';
import { useUiStore } from '@/store/uiStore';
import { useVariantSelection } from '@/features/cart/useVariantSelection';
import type { Product } from '@/types';

function Body({ product, onClose }: { product: Product; onClose: () => void }) {
  const sel = useVariantSelection(product);
  const sold = product.variants.every((v) => v.stock === 0);
  return (
    <div className="grid md:grid-cols-2">
      <div className="aspect-[4/5] max-md:aspect-[5/4] bg-bone"><Img src={product.images[0]} alt={product.name} width={800} height={1000} className="h-full w-full object-cover" /></div>
      <div className="flex flex-col p-6 md:p-10">
        <button onClick={onClose} aria-label="بستن" className="absolute end-3 top-3 grid h-11 w-11 place-items-center bg-ivory/80"><X size={20} strokeWidth={1.4} /></button>
        <h2 className="t-section !text-2xl">{product.name}</h2>
        <p className="t-caption"><bdi className="ltr">{product.latinName}</bdi></p>
        <Price className="mt-3" large value={unitPrice(product)} was={product.discountPrice ? product.price : undefined} />
        <p className="t-body mt-4 text-mute line-clamp-3">{product.description}</p>
        <div className="mt-6"><VariantPicker product={product} sel={sel} /></div>
        <div className="mt-8 flex items-center gap-3">
          <QtyStepper value={sel.qty} max={Math.max(1, sel.stock)} onChange={sel.setQty} />
          <button className="btn btn-solid flex-1" disabled={sold} onClick={() => { if (sel.submit(false)) onClose(); }}>
            {sold ? 'ناموجود' : sel.added ? <><Check size={16} /> اضافه شد</> : 'افزودن به سبد'}
          </button>
        </div>
        <Link to={`/product/${product.slug}`} onClick={onClose} className="link-u mt-6 self-start text-sm">مشاهدهٔ صفحهٔ کامل محصول</Link>
      </div>
    </div>
  );
}

export function QuickView() {
  const slug = useUiStore((s) => s.quickView);
  const open = useUiStore((s) => s.openQuickView);
  const product = slug ? productBySlug.get(slug) : undefined;
  return (
    <AnimatePresence>
      {product && <Dialog key={product.id} placement="center" label={`مشاهدهٔ سریع ${product.name}`} onClose={() => open(null)}><Body product={product} onClose={() => open(null)} /></Dialog>}
    </AnimatePresence>
  );
}
