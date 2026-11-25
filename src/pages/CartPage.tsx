import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { CartLineRow } from '@/components/product/CartLineRow';
import { CartSummary } from '@/components/product/CartSummary';
import { useCartPricing, usePageMeta } from '@/hooks';
import { useCartStore } from '@/store/cartStore';

export default function CartPage() {
  usePageMeta('سبد خرید');
  const priced = useCartPricing();
  const clear = useCartStore((s) => s.clear);
  if (!priced.length) return (
    <div className="container-x grid min-h-[60vh] place-items-center text-center"><div>
      <ShoppingBag size={40} strokeWidth={1} className="mx-auto text-brown" aria-hidden /><h1 className="t-section mt-5">سبد خرید شما خالی است</h1>
      <p className="t-body mt-2 text-mute">هنوز قطعه‌ای انتخاب نکرده‌اید.</p><Link to="/shop" className="btn btn-solid mt-8">رفتن به فروشگاه</Link></div></div>
  );
  return (
    <div className="container-x py-14">
      <h1 className="t-section">سبد خرید</h1>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div><ul className="divide-y divide-line border-y border-line">{priced.map((i) => <CartLineRow key={i.line.key} item={i} editable />)}</ul>
          <button onClick={clear} className="link-u mt-5 text-sm text-mute">خالی کردن سبد</button></div>
        <aside className="h-fit bg-bone p-7 lg:sticky lg:top-24"><h2 className="t-sub mb-5">خلاصهٔ سفارش</h2><CartSummary priced={priced} />
          <Link to="/checkout" className="btn btn-solid mt-6 w-full">ادامه و پرداخت</Link>
          <Link to="/shop" className="mt-3 block text-center text-sm text-mute link-u">ادامهٔ خرید</Link></aside>
      </div>
    </div>
  );
}
