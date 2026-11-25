import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Heart, Truck, X } from 'lucide-react';
import { productService } from '@/services/productService';
import { productBySlug, unitPrice, isSoldOut } from '@/data/catalog';
import { SIZE_GUIDE, categoryLabel } from '@/data/meta';
import { Gallery } from '@/components/product/Gallery';
import { VariantPicker } from '@/components/product/VariantPicker';
import { Accordion } from '@/components/product/Accordion';
import { ProductCard } from '@/components/product/ProductCard';
import { Dialog } from '@/components/ui/Dialog';
import { Price } from '@/components/ui/Price';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { Reveal } from '@/components/ui/Reveal';
import { useVariantSelection } from '@/features/cart/useVariantSelection';
import { useWishlistStore } from '@/store/wishlistStore';
import { useUiStore } from '@/store/uiStore';
import { usePageMeta } from '@/hooks';
import { EASE } from '@/utils/motion';
import type { Product } from '@/types';
import NotFoundPage from './NotFoundPage';

function Detail({ product: p }: { product: Product }) {
  const sel = useVariantSelection(p);
  const [guide, setGuide] = useState(false);
  const [related, setRelated] = useState<Product[]>([]);
  const wished = useWishlistStore((s) => s.ids.includes(p.id));
  const toggle = useWishlistStore((s) => s.toggle);
  const toast = useUiStore((s) => s.toast);
  const sold = isSoldOut(p);
  usePageMeta(p.name, p.description, p.images[0]);
  useEffect(() => { void productService.related(p).then(setRelated); }, [p]);

  return (
    <>
      <div className="container-x py-8">
        <nav aria-label="مسیر صفحه" className="t-caption mb-6"><Link to="/shop" className="link-u">فروشگاه</Link> / <Link to={`/shop?category=${p.category}`} className="link-u">{categoryLabel(p.category)}</Link> / <span className="text-ink">{p.name}</span></nav>
        <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <Gallery images={p.images} name={p.name} />
          <div className="lg:sticky lg:top-24 lg:self-start">
            <Reveal>
              <h1 className="t-section !text-[clamp(1.8rem,3vw,2.6rem)]">{p.name}</h1>
              <p className="t-caption mt-1"><bdi className="ltr">{p.latinName}</bdi> · کد: <bdi className="ltr">{p.sku}</bdi></p>
              <Price className="mt-5" large value={unitPrice(p)} was={p.discountPrice ? p.price : undefined} />
              <p className="t-body mt-5 text-mute">{p.description}</p>
              <div className="mt-8"><VariantPicker product={p} sel={sel} onSizeGuide={() => setGuide(true)} /></div>
              <p className="t-caption mt-5" role="status">{sold ? 'این محصول در حال حاضر ناموجود است.' : sel.size ? (sel.stock > 0 ? 'موجود در انبار' : 'این ترکیب ناموجود است') : 'برای دیدن موجودی، سایز را انتخاب کنید.'}</p>
              <div className="mt-6 flex items-center gap-3">
                <QtyStepper value={sel.qty} max={Math.max(1, sel.stock)} onChange={sel.setQty} />
                <button className="btn btn-solid relative h-12 flex-1 overflow-hidden" disabled={sold} onClick={() => sel.submit()}>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span key={sel.added ? 'a' : 'i'} initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="flex items-center gap-2">
                      {sold ? 'ناموجود' : sel.added ? <><Check size={16} /> به سبد اضافه شد</> : 'افزودن به سبد خرید'}
                    </motion.span>
                  </AnimatePresence>
                </button>
                <motion.button whileTap={{ scale: 0.88 }} aria-pressed={wished} aria-label={wished ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'} onClick={() => toast(toggle(p.id) ? 'به علاقه‌مندی‌ها اضافه شد.' : 'از علاقه‌مندی‌ها حذف شد.')} className="grid h-12 w-12 place-items-center border border-line transition hover:border-ink">
                  <Heart size={20} strokeWidth={1.3} className={wished ? 'fill-clay text-clay' : ''} />
                </motion.button>
              </div>
              <p className="t-caption mt-4 flex items-center gap-2"><Truck size={16} strokeWidth={1.3} aria-hidden /> ارسال رایگان برای سفارش‌های بالای ۵ میلیون تومان</p>
              <div className="mt-8">
                <Accordion items={[
                  { title: 'توضیحات', body: p.description },
                  { title: 'جنس و پارچه', body: p.material },
                  { title: 'نحوهٔ نگهداری', body: <ul className="list-disc space-y-1 ps-5">{p.care.map((c) => <li key={c}>{c}</li>)}</ul> },
                  { title: 'ارسال و مرجوعی', body: 'ارسال به سراسر ایران با پست پیشتاز (۳ تا ۵ روز کاری) یا پیک تهران. تا ۷ روز پس از تحویل امکان تعویض یا مرجوعی وجود دارد.' },
                ]} />
              </div>
            </Reveal>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="container-x mt-24" aria-labelledby="rel-h">
          <h2 id="rel-h" className="t-section">شاید این‌ها را هم دوست داشته باشید</h2>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">{related.map((r) => <li key={r.id}><ProductCard product={r} /></li>)}</ul>
        </section>
      )}
      <AnimatePresence>
        {guide && (
          <Dialog placement="center" label="راهنمای سایز" onClose={() => setGuide(false)} className="max-w-xl">
            <div className="p-6 md:p-10">
              <div className="flex items-center justify-between"><h2 className="t-section !text-2xl">راهنمای سایز (سانتی‌متر)</h2><button onClick={() => setGuide(false)} aria-label="بستن"><X size={20} strokeWidth={1.4} /></button></div>
              <div className="mt-6 overflow-x-auto"><table className="w-full text-center text-sm"><thead><tr className="border-b border-ink">{SIZE_GUIDE.head.map((h) => <th key={h} scope="col" className="py-3 font-head font-medium">{h}</th>)}</tr></thead>
                <tbody>{SIZE_GUIDE.rows.map((r) => <tr key={r[0]} className="border-b border-line">{r.map((c, i) => <td key={i} className={`py-3 ${i === 0 ? 'ltr font-medium' : ''}`}>{c}</td>)}</tr>)}</tbody></table></div>
              <p className="t-caption mt-5">اندازه‌ها مربوط به بدن هستند، نه لباس. اگر بین دو سایز بودید، سایز بزرگ‌تر را برای افتادگی راحت‌تر انتخاب کنید.</p>
            </div>
          </Dialog>
        )}
      </AnimatePresence>
    </>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const p = slug ? productBySlug.get(slug) : undefined;
  if (!p) return <NotFoundPage />;
  return <Detail key={p.id} product={p} />;
}
