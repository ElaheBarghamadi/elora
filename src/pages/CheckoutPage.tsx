import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Check, CreditCard, Loader2, Lock, ShieldCheck } from 'lucide-react';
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
import { formatDate, formatToman, normalizeDigits, sizeLabel, toFa } from '@/utils/format';
import type { Address, Order } from '@/types';

type Form = { name: string; phone: string; email: string; province: string; city: string; address: string; postalCode: string };
const EMPTY: Form = { name: '', phone: '', email: '', province: 'تهران', city: '', address: '', postalCode: '' };

function Stepper({ step }: { step: 1 | 2 | 3 }) {
  const steps = [
    { n: 1, label: 'نشانی و ارسال' },
    { n: 2, label: 'درگاه پرداخت' },
    { n: 3, label: 'رسید و کد پیگیری' },
  ] as const;
  return (
    <ol className="mt-6 flex items-center gap-3 text-sm" aria-label="مراحل خرید">
      {steps.map((s, idx) => {
        const active = step === s.n;
        const done = step > s.n;
        return (
          <li key={s.n} className="flex items-center gap-3">
            <span className={`flex items-center gap-2 ${active ? 'font-head text-ink' : done ? 'text-ink' : 'text-mute'}`}>
              <span className={`grid h-7 w-7 place-items-center rounded-full border text-xs ${done ? 'border-ink bg-ink text-ivory' : active ? 'border-ink text-ink' : 'border-line text-mute'}`}>
                {done ? <Check size={14} /> : toFa(s.n)}
              </span>
              <span>{s.label}</span>
            </span>
            {idx < steps.length - 1 && <span className="h-px w-8 bg-line sm:w-14" aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}

export default function CheckoutPage() {
  usePageMeta('تکمیل خرید');
  const priced = useCartPricing();
  const lines = useCartStore((s) => s.lines);
  const clear = useCartStore((s) => s.clear);
  const user = useAuthStore((s) => s.user);
  const [step, setStep] = useState<1 | 2 | 3>(1);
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

  // وضعیت درگاه پرداخت آزمایشی
  const [cardNumber, setCardNumber] = useState('6037-9975-0000-1234');
  const [cvv2, setCvv2] = useState('412');
  const [expMonth, setExpMonth] = useState('08');
  const [expYear, setExpYear] = useState('07');
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [payErr, setPayErr] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!user) return;
    setF((p) => ({ ...p, name: p.name || user.name, phone: p.phone || user.phone, email: p.email || user.email }));
    void authService.listAddresses(user.id).then(setSaved);
  }, [user]);

  if (order && step === 3) {
    return (
      <div className="container-x py-14">
        <Stepper step={3} />
        <div className="mx-auto mt-10 max-w-2xl border border-line bg-ivory p-8 sm:p-10">
          <div className="text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ink text-ivory"><Check size={26} /></span>
            <h1 className="t-section mt-5">پرداخت موفق و ثبت سفارش</h1>
            <p className="t-body mt-2 text-mute">سفارش شما با موفقیت ثبت شد و در حال آماده‌سازی است.</p>
          </div>

          <dl className="mt-8 grid gap-4 border-y border-line py-6 text-sm sm:grid-cols-2">
            <div><dt className="t-caption">کد سفارش</dt><dd className="ltr mt-1 font-head text-base">{order.code}</dd></div>
            <div><dt className="t-caption">کد پیگیری پرداخت</dt><dd className="ltr mt-1 font-head text-base">{order.paymentRef ?? '—'}</dd></div>
            <div><dt className="t-caption">تاریخ ثبت</dt><dd className="mt-1">{formatDate(order.createdAt)}</dd></div>
            <div><dt className="t-caption">مبلغ پرداخت‌شده</dt><dd className="mt-1 font-head">{formatToman(order.total)}</dd></div>
            {order.cardLast4 && <div><dt className="t-caption">شماره کارت</dt><dd className="ltr mt-1">****-****-****-{order.cardLast4}</dd></div>}
            <div><dt className="t-caption">روش ارسال</dt><dd className="mt-1">{order.shippingMethod ?? 'پست پیشتاز'}</dd></div>
            <div className="sm:col-span-2"><dt className="t-caption">نشانی تحویل</dt><dd className="mt-1">{order.addressText}</dd></div>
          </dl>

          <p className="t-caption mt-6 flex items-start gap-2 bg-bone p-4">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-clay" aria-hidden />
            {order.paymentNote}. برای پیگیری مراحل آماده‌سازی و ارسال می‌توانید به پنل کاربری مراجعه کنید.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={user ? '/account/orders' : '/login'} className="btn btn-solid">
              {user ? 'پیگیری سفارش در پنل کاربری' : 'ورود و پیگیری سفارش'}
            </Link>
            <Link to="/shop" className="btn btn-line">ادامه‌ی خرید</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!priced.length) {
    return (
      <div className="container-x grid min-h-[60vh] place-items-center text-center">
        <div>
          <h1 className="t-section">سبد خرید شما خالی است</h1>
          <Link to="/shop" className="btn btn-solid mt-8">رفتن به فروشگاه</Link>
        </div>
      </div>
    );
  }

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const applyCoupon = async () => {
    if (!code.trim()) return;
    const r = await orderService.validateCoupon(code, lines);
    if (r.ok) { setCoupon(r); setCouponMsg(''); } else { setCoupon(null); setCouponMsg(r.message); }
  };
  const t = computeTotals(priced, ship, coupon?.discount ?? 0);
  const outOfStock = priced.some((p) => p.stock < p.line.qty);

  const goToPayment = (e: React.FormEvent) => {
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
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const formatCardInput = (raw: string) => {
    const digits = normalizeDigits(raw).replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1-').replace(/-$/, '');
  };

  const requestFakeOtp = () => {
    const code6 = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code6);
    setOtp(code6);
    setPayErr((p) => ({ ...p, otp: '' }));
  };

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const digits = normalizeDigits(cardNumber).replace(/\D/g, '');
    const cvv = normalizeDigits(cvv2).replace(/\D/g, '');
    const m = normalizeDigits(expMonth).replace(/\D/g, '');
    const y = normalizeDigits(expYear).replace(/\D/g, '');
    const pin = normalizeDigits(otp).replace(/\D/g, '');
    const perr: Record<string, string> = {};
    if (digits.length !== 16) perr.cardNumber = 'شماره کارت باید ۱۶ رقم باشد.';
    if (cvv.length < 3 || cvv.length > 4) perr.cvv2 = 'کد CVV2 باید ۳ یا ۴ رقم باشد.';
    if (m.length !== 2 || Number(m) < 1 || Number(m) > 12) perr.exp = 'ماه انقضا معتبر نیست.';
    if (y.length !== 2) perr.exp = 'سال انقضا باید ۲ رقم باشد.';
    if (pin.length < 4) perr.otp = 'رمز دوم (پویا) را وارد کنید.';
    setPayErr(perr);
    if (Object.keys(perr).length) return;

    const postal = normalizeDigits(f.postalCode);
    setPlacing(true);
    setError('');
    try {
      const placed = await orderService.place({
        userId: user?.id ?? null,
        lines,
        shipping: ship,
        coupon: coupon?.code ?? null,
        addressText: `${f.province}، ${f.city}، ${f.address} (کد پستی ${postal})`,
        cardLast4: digits.slice(-4),
      });
      setOrder(placed);
      setStep(3);
      clear();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (x) {
      setError(x instanceof Error ? x.message : 'ثبت سفارش انجام نشد.');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="container-x py-14">
      <h1 className="t-section">تکمیل خرید</h1>
      <Stepper step={step} />
      <p className="t-caption mt-4 flex items-center gap-2 bg-bone p-3">
        <AlertTriangle size={16} className="text-clay" aria-hidden />
        نسخهٔ نمایشی: درگاه پرداخت شبیه‌سازی‌شده است و هیچ مبلغ واقعی از کارت شما کسر نمی‌شود.
      </p>

      {step === 2 ? (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]">
          <form onSubmit={submitPayment} noValidate className="border border-line bg-ivory p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center bg-ink text-ivory"><CreditCard size={20} /></span>
                <div>
                  <h2 className="t-sub">درگاه پرداخت اینترنتی آزمایشی</h2>
                  <p className="t-caption">پذیرنده: فروشگاه پوشاک الورا (ELORA)</p>
                </div>
              </div>
              <div className="text-left">
                <p className="t-caption">مبلغ قابل پرداخت</p>
                <p className="font-head text-lg text-ink">{formatToman(t.total)}</p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <Field
                label="شماره کارت (۱۶ رقم)"
                ltr
                inputMode="numeric"
                value={cardNumber}
                onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                error={payErr.cardNumber}
              />

              <div className="grid gap-5 sm:grid-cols-3">
                <Field
                  label="کد CVV2"
                  ltr
                  inputMode="numeric"
                  maxLength={4}
                  value={cvv2}
                  onChange={(e) => setCvv2(e.target.value)}
                  error={payErr.cvv2}
                />
                <Field
                  label="ماه انقضا"
                  ltr
                  inputMode="numeric"
                  maxLength={2}
                  value={expMonth}
                  onChange={(e) => setExpMonth(e.target.value)}
                  error={payErr.exp}
                />
                <Field
                  label="سال انقضا"
                  ltr
                  inputMode="numeric"
                  maxLength={2}
                  value={expYear}
                  onChange={(e) => setExpYear(e.target.value)}
                />
              </div>

              <div>
                <div className="flex items-end gap-3">
                  <div className="flex-1">
                    <Field
                      label="رمز دوم (پویا)"
                      ltr
                      inputMode="numeric"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      error={payErr.otp}
                      placeholder="******"
                    />
                  </div>
                  <button type="button" onClick={requestFakeOtp} className="btn btn-line !min-h-11 shrink-0">
                    دریافت رمز پویا
                  </button>
                </div>
                {generatedOtp && (
                  <p role="status" className="t-caption mt-2 !text-ink">
                    رمز پویای آزمایشی برای شماره <bdi className="ltr">{f.phone}</bdi>: <bdi className="ltr font-head">{generatedOtp}</bdi>
                  </p>
                )}
              </div>
            </div>

            {error && <p role="alert" className="t-caption mt-5 !text-clay">{error}</p>}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button type="submit" className="btn btn-solid flex-1" disabled={placing}>
                {placing ? <><Loader2 size={16} className="animate-spin" /> در حال تایید تراکنش…</> : <><Lock size={15} /> پرداخت و ثبت نهایی سفارش · {formatToman(t.total)}</>}
              </button>
              <button type="button" className="btn btn-line" onClick={() => setStep(1)} disabled={placing}>
                <ArrowRight size={15} /> بازگشت
              </button>
            </div>

            <p className="t-caption mt-5 flex items-center gap-2 text-mute">
              <ShieldCheck size={16} className="text-ink" aria-hidden />
              تراکنش آزمایشی است؛ پس از تایید، کد پیگیری و وضعیت سفارش در پنل کاربری قابل مشاهده خواهد بود.
            </p>
          </form>

          <aside className="h-fit bg-bone p-7">
            <h2 className="t-sub mb-4">جزئیات ارسال</h2>
            <p className="text-sm font-head">{f.name}</p>
            <p className="t-caption mt-1 ltr text-right">{f.phone}</p>
            <p className="t-caption mt-2">{f.province}، {f.city}، {f.address}</p>
            <div className="mt-6 border-t border-line pt-4">
              <CartSummary priced={priced} shipping={ship} coupon={coupon?.discount ?? 0} couponLabel={coupon?.label} />
            </div>
          </aside>
        </div>
      ) : (
        <form onSubmit={goToPayment} noValidate className="mt-10 grid gap-14 lg:grid-cols-[1fr_400px]">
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
          </div>
          <aside className="h-fit bg-bone p-7 lg:sticky lg:top-24" aria-label="خلاصهٔ سفارش">
            <h2 className="t-sub mb-4">خلاصهٔ سفارش</h2>
            <ul className="mb-6 divide-y divide-line/70">{priced.map((i) => <li key={i.line.key} className="flex gap-3 py-3"><Img src={i.product.images[0]} alt="" width={800} height={1000} className="h-16 w-12 object-cover" /><div className="min-w-0 flex-1"><p className="t-product line-clamp-1">{i.product.name}</p><p className="t-caption">{COLORS[i.line.color].name} · {sizeLabel(i.line.size)} · {toFa(i.line.qty)} عدد</p></div><Price value={i.total} /></li>)}</ul>
            <div className="mb-6"><label htmlFor="coupon" className="t-caption !text-ink">کد تخفیف</label>
              <div className="flex gap-2"><input id="coupon" dir="ltr" className="field flex-1 text-left" value={code} onChange={(e) => setCode(e.target.value)} placeholder="ELORA10" /><button type="button" className="btn btn-line !min-h-11 !px-4" onClick={applyCoupon}>اعمال</button></div>
              {coupon && <p role="status" className="t-caption mt-1 !text-ink">{coupon.label} اعمال شد.</p>}{couponMsg && <p role="alert" className="t-caption mt-1 !text-clay">{couponMsg}</p>}</div>
            <CartSummary priced={priced} shipping={ship} coupon={coupon?.discount ?? 0} couponLabel={coupon?.label} />
            {outOfStock && <p role="alert" className="t-caption mt-4 !text-clay">موجودی برخی کالاها کافی نیست؛ <Link to="/cart" className="underline">سبد را اصلاح کنید</Link>.</p>}
            <button className="btn btn-solid mt-6 w-full" disabled={outOfStock}>ادامه به درگاه پرداخت · {formatToman(t.total)}</button>
          </aside>
        </form>
      )}
    </div>
  );
}
