import { Link } from 'react-router-dom';
import { products } from '@/data/catalog';
import { ProductCard } from '@/components/product/ProductCard';
import { Reveal } from '@/components/ui/Reveal';

export function FeaturedProducts() {
  const items = products.filter((p) => p.featured).slice(0, 8);
  return (
    <section className="bg-bone py-24 md:py-32" aria-labelledby="fp-h">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal><h2 id="fp-h" className="t-section">انتخاب‌های الورا</h2><p className="t-body mt-3 text-mute">قطعاتی برای ساختن استایلی که شبیه خودت است.</p></Reveal>
          <Link to="/shop" className="link-u font-head">همهٔ محصولات</Link>
        </div>
        <ul className="mt-14 grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 lg:grid-cols-4 lg:[&>li:nth-child(even)]:mt-14">
          {items.map((p, i) => <Reveal as="li" key={p.id} delay={(i % 4) * 0.08}><ProductCard product={p} /></Reveal>)}
        </ul>
      </div>
    </section>
  );
}
