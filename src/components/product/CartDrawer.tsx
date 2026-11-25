import { AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { ShoppingBag, X } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { CartLineRow } from './CartLineRow';
import { CartSummary } from './CartSummary';
import { useCartPricing } from '@/hooks';
import { useUiStore } from '@/store/uiStore';
import { toFa } from '@/utils/format';

function Body({ onClose }: { onClose: () => void }) {
  const priced = useCartPricing();
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-6 py-5">
        <h2 className="t-sub">سبد خرید {priced.length > 0 && <span className="text-mute">({toFa(priced.reduce((n, p) => n + p.line.qty, 0))})</span>}</h2>
        <button onClick={onClose} aria-label="بستن سبد خرید" className="-m-2 p-2"><X size={20} strokeWidth={1.4} /></button>
      </div>
      {priced.length === 0 ? (
        <div className="grid flex-1 place-items-center px-8 text-center">
          <div>
            <ShoppingBag size={34} strokeWidth={1} className="mx-auto text-brown" aria-hidden />
            <p className="t-sub mt-5">سبد خرید شما خالی است</p>
            <p className="t-caption mt-1">قطعه‌ای که دوست دارید را پیدا کنید.</p>
            <Link to="/shop" onClick={onClose} className="btn btn-solid mt-8">رفتن به فروشگاه</Link>
          </div>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">{priced.map((i) => <CartLineRow key={i.line.key} item={i} onNavigate={onClose} />)}</ul>
          <div className="border-t border-line p-6">
            <CartSummary priced={priced} />
            <Link to="/checkout" onClick={onClose} className="btn btn-solid mt-5 w-full">ادامه و پرداخت</Link>
            <Link to="/cart" onClick={onClose} className="btn btn-line mt-2 w-full">مشاهدهٔ سبد خرید</Link>
          </div>
        </>
      )}
    </div>
  );
}

export function CartDrawer() {
  const open = useUiStore((s) => s.cartOpen);
  const set = useUiStore((s) => s.setCart);
  return <AnimatePresence>{open && <Dialog placement="left" label="سبد خرید" onClose={() => set(false)}><Body onClose={() => set(false)} /></Dialog>}</AnimatePresence>;
}
