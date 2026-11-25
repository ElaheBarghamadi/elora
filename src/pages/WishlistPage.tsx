import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { productById } from '@/data/catalog';
import { ProductCard } from '@/components/product/ProductCard';
import { useWishlistStore } from '@/store/wishlistStore';
import { usePageMeta } from '@/hooks';
import { toFa } from '@/utils/format';
import type { Product } from '@/types';

export default function WishlistPage() {
  usePageMeta('علاقه‌مندی‌ها');
  const ids = useWishlistStore((s) => s.ids);
  const items = ids.map((id) => productById.get(id)).filter((p): p is Product => !!p);
  if (!items.length) return (
    <div className="container-x grid min-h-[60vh] place-items-center text-center"><div>
      <Heart size={40} strokeWidth={1} className="mx-auto text-brown" aria-hidden /><h1 className="t-section mt-5">فهرست علاقه‌مندی‌ها خالی است</h1>
      <p className="t-body mt-2 text-mute">با زدن قلب روی هر محصول، آن را اینجا نگه می‌داریم.</p><Link to="/shop" className="btn btn-solid mt-8">دیدن محصولات</Link></div></div>
  );
  return (
    <div className="container-x py-14">
      <h1 className="t-section">علاقه‌مندی‌ها <span className="text-mute">({toFa(items.length)})</span></h1>
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 lg:grid-cols-4">{items.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}</ul>
      <p className="t-caption mt-10">برای افزودن به سبد، «مشاهدهٔ سریع» را بزنید و رنگ و سایز را انتخاب کنید.</p>
    </div>
  );
}
