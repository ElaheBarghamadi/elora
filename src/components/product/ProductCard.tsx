import { Link } from 'react-router-dom';
import { Eye, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { COLORS } from '@/data/meta';
import { discountPercent, isSoldOut, unitPrice } from '@/data/catalog';
import { useWishlistStore } from '@/store/wishlistStore';
import { useUiStore } from '@/store/uiStore';
import { Img } from '@/components/ui/Img';
import { Price } from '@/components/ui/Price';
import { toFa, cx } from '@/utils/format';
import type { Product } from '@/types';

export function ProductCard({ product: p, priority = false, className }: { product: Product; priority?: boolean; className?: string }) {
  const wished = useWishlistStore((s) => s.ids.includes(p.id));
  const toggle = useWishlistStore((s) => s.toggle);
  const toast = useUiStore((s) => s.toast);
  const openQuick = useUiStore((s) => s.openQuickView);
  const sold = isSoldOut(p);
  const off = discountPercent(p);
  const badge = sold ? 'ناموجود' : off ? `${toFa(off)}٪ تخفیف` : p.isNew ? 'جدید' : null;

  return (
    <article className={cx('group relative', className)}>
      <div className="relative aspect-[4/5] overflow-hidden bg-bone">
        <Link to={`/product/${p.slug}`} className="block h-full" aria-label={p.name} tabIndex={-1}>
          <Img src={p.images[0]} alt={p.name} width={800} height={1000} priority={priority} className="absolute inset-0 h-full w-full object-cover transition-[transform,opacity] duration-[900ms] ease-elora group-hover:scale-[1.04] group-hover:opacity-0" />
          <Img src={p.images[1]} alt="" width={800} height={1000} className="absolute inset-0 h-full w-full scale-[1.04] object-cover opacity-0 transition-[transform,opacity] duration-[900ms] ease-elora group-hover:scale-100 group-hover:opacity-100" />
        </Link>
        {badge && <span className={cx('absolute start-3 top-3 px-2.5 py-1 text-[.72rem]', sold ? 'bg-ink text-ivory' : off ? 'bg-clay text-ivory' : 'bg-ivory text-ink')}>{badge}</span>}
        <motion.button type="button" whileTap={{ scale: 0.82 }} aria-pressed={wished} aria-label={wished ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
          onClick={() => toast(toggle(p.id) ? 'به علاقه‌مندی‌ها اضافه شد.' : 'از علاقه‌مندی‌ها حذف شد.')}
          className="absolute end-3 top-3 grid h-10 w-10 place-items-center bg-ivory/80 backdrop-blur transition hover:bg-ivory">
          <Heart size={18} strokeWidth={1.4} className={cx('transition', wished && 'fill-clay text-clay')} />
        </motion.button>
        <button type="button" onClick={() => openQuick(p.slug)}
          className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center gap-2 bg-ivory/95 py-3 text-sm transition duration-500 ease-elora focus-visible:translate-y-0 group-hover:translate-y-0 max-md:hidden">
          <Eye size={16} strokeWidth={1.4} aria-hidden /> مشاهدهٔ سریع
        </button>
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="t-product"><Link to={`/product/${p.slug}`} className="link-u">{p.name}</Link></h3>
          <Price value={unitPrice(p)} was={p.discountPrice ? p.price : undefined} />
        </div>
        <ul className="mt-2 flex shrink-0 gap-1.5" aria-label="رنگ‌ها">
          {p.colors.map((c) => <li key={c} title={COLORS[c].name} className="h-3 w-3 rounded-full border border-ink/20" style={{ background: COLORS[c].hex }} />)}
        </ul>
      </div>
      <button type="button" onClick={() => openQuick(p.slug)} className="mt-2 text-sm text-mute underline underline-offset-4 md:hidden">مشاهدهٔ سریع</button>
    </article>
  );
}
