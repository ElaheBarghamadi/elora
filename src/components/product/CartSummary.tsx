import { computeTotals, type PricedLine, type ShippingKey } from '@/features/cart/pricing';
import { formatToman } from '@/utils/format';

export function CartSummary({ priced, shipping = null, coupon = 0, couponLabel }: { priced: PricedLine[]; shipping?: ShippingKey | null; coupon?: number; couponLabel?: string }) {
  const t = computeTotals(priced, shipping, coupon);
  const Row = ({ k, v, strong }: { k: string; v: string; strong?: boolean }) => (
    <div className={`flex items-baseline justify-between ${strong ? 't-sub border-t border-line pt-4' : 'text-sm text-mute'}`}><dt>{k}</dt><dd className={strong ? '' : 'text-ink'}>{v}</dd></div>
  );
  return (
    <dl className="space-y-2.5">
      <Row k="جمع کالاها" v={formatToman(t.subtotal)} />
      {t.productDiscount > 0 && <Row k="تخفیف محصولات" v={`− ${formatToman(t.productDiscount)}`} />}
      {t.couponDiscount > 0 && <Row k={couponLabel ?? 'کد تخفیف'} v={`− ${formatToman(t.couponDiscount)}`} />}
      <Row k="هزینهٔ ارسال" v={t.shipping === null ? 'در مرحلهٔ بعد' : t.shipping === 0 ? 'رایگان' : formatToman(t.shipping)} />
      <Row strong k="مبلغ قابل پرداخت" v={formatToman(t.total)} />
    </dl>
  );
}
