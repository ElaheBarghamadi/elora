import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Check, Loader2 } from 'lucide-react';
import { CartSummary } from '@/components/product/CartSummary';
import { Field, SelectField } from '@/components/ui/Field';
import { Img } from '@/components/ui/Img';
import { Price } from '@/components/ui/Price';
import { useCartPricing, usePageMeta } from '@/hooks';
import { useCartStore } from '@/store/cartStore';
import { useAuthStore } from '@/store/authStore';
import { orderService } from '@/services/orderService';
import { authService } from '@/services/authService';
import { PROVINCES, SHIPPING_METHODS, COLORS } from '@/data/meta';
import { computeTotals, type ShippingKey } from '@/features/cart/pricing';
import { formatToman, normalizeDigits, sizeLabel, toFa } from '@/utils/format';
import type { Address, Order } from '@/types';

type Form = { name: string; phone: string; email: string; province: string; city: string; address: string; postalCode: string };
const EMPTY: Form = { name: '', phone: '', email: '', province: 'تهران', city: '', address: '', postalCode: '' };

export default function CheckoutPage() {
  usePageMeta('تکمیل خرید');
  const priced = useCartPricing();
  const lines = useCartStore((s) => s.lines);
  const clear = useCartStore((s) => s.clear);
  const user = useAuthStore((s) => s.user);
  const [f, setF] = useState<Form>(EMPTY);
  const [saved, setSaved] = useState<Address[]>([]);
  const [ship, setShip] = useState<ShippingKey>('post');
  const [code, setCode] = useState('');
  const [coupon, setCoupon] = useState<{ code: string; label: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [err, setErr] = useState<Record<string, string>>({});
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!user) return;
    setF((p) => ({ ...p, name: p.name || user.name, phone: p.phone || user.phone, email: p.email || user.email }));
    void authService.listAddresses(user.id).then(setSaved);
  }, [user]);

  if (order) return (
    <div className="container-x grid min-h-[70vh] place-items-center py-16"><div className="max-w-lg text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ink text-ivory"><Check size={26} /></span>
      <h1 className="t-section mt-6">سفارش ثبت شد</h1><p className="t-body mt-3">کد سفارش: <bdi className="ltr">{order.code}</bdi></p>
      <p className="t-caption mt-6 flex items-start gap-2 bg-bone p-4 text-start"><AlertTriangle size={18} className="mt-1 shrink-0 text-clay" aria-hidden />{order.paymentNote}. این نسخهٔ نمایشی است و هیچ سفارش یا پرداخت واقعی انجام نشده.</p>
      <p className="t-body mt-6 text-mute">مبلغ نهایی: {formatToman(order.total)}</p>
      <div className="mt-8 flex justify-center gap-3"><Link to={user ? '/account/orders' : '/shop'} className="btn btn-solid">{user ? 'سفارش‌های من' : 'ادامهٔ خرید'}</Link><Link to="/" className="btn btn-line">صفحهٔ اصلی</Link></div></div></div>
  );
  if (!priced.length) return <div className="container-x grid min-h-[60vh] place-items-center text-center"><div><h1 className="t-section">سبد خرید شما خالی است</h1><Link to="/shop" className="btn btn-solid mt-8">رفتن به فروشگاه</Link></div></div>;

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const applyCoupon = async () => {
    if (!code.trim()) return;
    const r = await orderService.validateCoupon(code, lines);
    if (r.ok) { setCoupon(r); setCouponMsg(''); } else { setCoupon(null); setCouponMsg(r.message); }
  };
  const t = computeTotals(priced, ship, coupon?.discount ?? 0);
  const outOfStock = priced.some((p) => p.stock < p.line.qty);

  const place = async (e: React.FormEvent) => {
    e.preventDefault();
    const phone = normalizeDigits(f.phone), postal = normalizeDigits(f.postalCode);
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = 'نام گیرنده را وارد کنید.';
    if (!/^09\d{9}$/.test(phone)) er.phone = 'شمارهٔ موبایل معتبر نیست.';
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) er.email = 'ایمیل معتبر نیست.';
    if (!f.city.trim()) er.city = 'شهر را وارد کنید.';
    if (f.address.trim().length < 10) er.address = 'نشانی را کامل‌تر بنویسید.';
    if (!/^\d{10}$/.test(postal)) er.postalCode = 'کد پستی باید ۱۰ رقم باشد.';
    if (ship === 'courier' && f.province !== 'تهران') er.province = 'پیک فقط برای تهران است.';
    setErr(er);
    if (Object.keys(er).length) { document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(); return; }
    setPlacing(true); setError('');
    try {
      setOrder(await orderService.place({ userId: user?.id ?? null, lines, shipping: ship, coupon: coupon?.code ?? null, addressText: `${f.province}، ${f.city}، ${f.address} (کد پستی ${postal})` }));
      clear();
    } catch (x) { setError(x instanceof Error ? x.message : 'ثبت سفارش انجام نشد.'); } finally { setPlacing(false); }
  };

  return (
    <div className="container-x py-14">
      <h1 className="t-section">تکمیل خرید</h1>
      <p className="t-caption mt-3 flex items-center gap-2 bg-bone p-3"><AlertTriangle size={16} className="text-clay" aria-hidden />نسخهٔ نمایشی: درگاه پرداخت شبیه‌سازی می‌شود و مبلغی دریافت نمی‌شود.</p>
      <form onSubmit={place} noValidate className="mt-10 grid gap-14 lg:grid-cols-[1fr_400px]">
        <div className="space-y-14">
          <section aria-labelledby="c1"><h2 id="c1" className="t-sub">۱. اطلاعات گیرنده</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2"><Field label="نام و نام خانوادگی" autoComplete="name" value={f.name} onChange={set('name')} error={err.name} />
              <Field label="موبایل" ltr inputMode="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} error={err.phone} />
              <Field className="sm:col-span-2" label="ایمیل (اختیاری)" ltr type="email" value={f.email} onChange={set('email')} error={err.email} /></div></section>
          <section aria-labelledby="c2"><h2 id="c2" className="t-sub">۲. نشانی</h2>
            {saved.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{saved.map((a) => <button type="button" key={a.id} className="border border-line px-4 py-2 text-sm hover:border-ink" onClick={() => setF({ ...f, province: a.province, city: a.city, address: a.address, postalCode: a.postalCode, name: a.receiver, phone: a.phone })}>{a.title}</button>)}</div>}
            <div className="mt-6 grid gap-6 sm:grid-cols-2"><SelectField label="استان" value={f.province} onChange={set('province')} error={err.province}>{PROVINCES.map((p) => <option key={p}>{p}</option>)}</SelectField>
              <Field label="شهر" value={f.city} onChange={set('city')} error={err.city} /><Field className="sm:col-span-2" label="نشانی کامل" autoComplete="street-address" value={f.address} onChange={set('address')} error={err.address} />
              <Field label="کد پستی" ltr inputMode="numeric" value={f.postalCode} onChange={set('postalCode')} error={err.postalCode} /></div></section>
          <section aria-labelledby="c3"><h2 id="c3" className="t-sub">۳. روش ارسال</h2>
            <div className="mt-6 space-y-3">{SHIPPING_METHODS.map((m) => (
              <label key={m.key} className={`flex cursor-pointer items-center gap-4 border p-4 transition ${ship === m.key ? 'border-ink' : 'border-line'}`}>
                <input type="radio" name="ship" className="h-4 w-4 accent-ink" checked={ship === m.key} onChange={() => setShip(m.key)} />
                <span className="flex-1"><span className="font-head">{m.label}</span><span className="t-caption block">{m.note}</span></span>
                <span className="text-sm">{m.key === 'post' && computeTotals(priced, 'post', coupon?.discount ?? 0).shipping === 0 ? 'رایگان' : formatToman(m.price)}</span></label>))}</div></section>
          <section aria-labelledby="c4"><h2 id="c4" className="t-sub">۴. پرداخت</h2>
            <label className="mt-6 flex items-center gap-4 border border-ink p-4"><input type="radio" checked readOnly className="h-4 w-4 accent-ink" /><span className="flex-1"><span className="font-head">درگاه آزمایشی (Mock)</span><span className="t-caption block">برای اتصال به درگاه ایرانی، سرویس پرداخت در بک‌اند جایگزین می‌شود.</span></span></label></section>
        </div>
        <aside className="h-fit bg-bone p-7 lg:sticky lg:top-24" aria-label="خلاصهٔ سفارش">
          <h2 className="t-sub mb-4">خلاصهٔ سفارش</h2>
          <ul className="mb-6 divide-y divide-line/70">{priced.map((i) => <li key={i.line.key} className="flex gap-3 py-3"><Img src={i.product.images[0]} alt="" width={800} height={1000} className="h-16 w-12 object-cover" /><div className="min-w-0 flex-1"><p className="t-product line-clamp-1">{i.product.name}</p><p className="t-caption">{COLORS[i.line.color].name} · {sizeLabel(i.line.size)} · {toFa(i.line.qty)} عدد</p></div><Price value={i.total} /></li>)}</ul>
          <div className="mb-6"><label htmlFor="coupon" className="t-caption !text-ink">کد تخفیف</label>
            <div className="flex gap-2"><input id="coupon" dir="ltr" className="field flex-1 text-left" value={code} onChange={(e) => setCode(e.target.value)} placeholder="ELORA10" /><button type="button" className="btn btn-line !min-h-11 !px-4" onClick={applyCoupon}>اعمال</button></div>
            {coupon && <p role="status" className="t-caption mt-1 !text-ink">{coupon.label} اعمال شد.</p>}{couponMsg && <p role="alert" className="t-caption mt-1 !text-clay">{couponMsg}</p>}</div>
          <CartSummary priced={priced} shipping={ship} coupon={coupon?.discount ?? 0} couponLabel={coupon?.label} />
          {outOfStock && <p role="alert" className="t-caption mt-4 !text-clay">موجودی برخی کالاها کافی نیست؛ <Link to="/cart" className="underline">سبد را اصلاح کنید</Link>.</p>}
          {error && <p role="alert" className="t-caption mt-4 !text-clay">{error}</p>}
          <button className="btn btn-solid mt-6 w-full" disabled={placing || outOfStock}>{placing ? <><Loader2 size={16} className="animate-spin" /> در حال ثبت…</> : `ثبت سفارش آزمایشی · ${formatToman(t.total)}`}</button>
        </aside>
      </form>
    </div>
  );
}
