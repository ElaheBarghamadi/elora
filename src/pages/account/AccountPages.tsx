import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { authService } from '@/services/authService';
import { orderService } from '@/services/orderService';
import { Field, SelectField } from '@/components/ui/Field';
import { Price } from '@/components/ui/Price';
import { Img } from '@/components/ui/Img';
import { useUiStore } from '@/store/uiStore';
import { usePageMeta } from '@/hooks';
import { PROVINCES, COLORS } from '@/data/meta';
import { formatDate, normalizeDigits, sizeLabel, toFa } from '@/utils/format';
import type { Address, Order, OrderStatus } from '@/types';

const TABS = [['/account', 'نمای کلی', true], ['/account/profile', 'مشخصات'], ['/account/orders', 'سفارش‌ها'], ['/account/addresses', 'آدرس‌ها']] as const;
const STATUS: Record<OrderStatus, string> = { processing: 'در حال آماده‌سازی', shipped: 'ارسال شده', delivered: 'تحویل داده شد' };

export function AccountLayout() {
  const { user, ready, logout } = useAuthStore();
  const loc = useLocation();
  const nav = useNavigate();
  usePageMeta('حساب کاربری');
  if (!ready) return <div className="container-x py-20"><div className="skeleton h-10 w-48" /></div>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />;
  return (
    <div className="container-x py-14">
      <h1 className="t-section">حساب کاربری</h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[220px_1fr]">
        <nav aria-label="حساب کاربری" className="flex gap-6 overflow-x-auto border-b border-line pb-3 lg:flex-col lg:gap-1 lg:border-0 lg:pb-0">
          {TABS.map(([to, label, end]) => <NavLink key={to} to={to} end={!!end} className={({ isActive }) => `whitespace-nowrap py-2 ${isActive ? 'border-b border-ink text-ink lg:border-0 lg:font-medium' : 'text-mute'}`}>{label}</NavLink>)}
          <Link to="/wishlist" className="whitespace-nowrap py-2 text-mute">علاقه‌مندی‌ها</Link>
          <button className="whitespace-nowrap py-2 text-start text-mute" onClick={async () => { await logout(); nav('/'); }}>خروج</button>
        </nav>
        <div><Outlet /></div>
      </div>
    </div>
  );
}

export function Overview() {
  const user = useAuthStore((s) => s.user);
  const wish = useWishlistStore((s) => s.ids.length);
  const [orders, setOrders] = useState<Order[]>([]);
  useEffect(() => { if (user) void orderService.list(user.id).then(setOrders); }, [user]);
  return (
    <div><h2 className="t-sub">سلام، {user?.name}</h2>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[['سفارش‌ها', orders.length, '/account/orders'], ['علاقه‌مندی‌ها', wish, '/wishlist'], ['آدرس‌ها', null, '/account/addresses']].map(([t, n, to]) => (
          <Link key={t as string} to={to as string} className="border border-line p-6 transition hover:border-ink"><p className="t-caption">{t}</p><p className="mt-2 font-head text-3xl">{n === null ? '←' : toFa(n as number)}</p></Link>))}
      </div>
    </div>
  );
}

export function Profile() {
  const { user, setUser } = useAuthStore();
  const toast = useUiStore((s) => s.toast);
  const [f, setF] = useState({ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const phone = normalizeDigits(f.phone);
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = 'نام را وارد کنید.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) er.email = 'ایمیل معتبر نیست.';
    if (!/^09\d{9}$/.test(phone)) er.phone = 'شمارهٔ موبایل معتبر نیست.';
    setErr(er);
    if (Object.keys(er).length || !user) return;
    setUser(await authService.updateProfile(user.id, { ...f, phone }));
    toast('مشخصات ذخیره شد.');
  };
  return (
    <form onSubmit={save} noValidate className="grid max-w-lg gap-6"><h2 className="t-sub">مشخصات</h2>
      <Field label="نام و نام خانوادگی" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={err.name} />
      <Field label="ایمیل" ltr value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={err.email} />
      <Field label="موبایل" ltr inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} error={err.phone} />
      <button className="btn btn-solid justify-self-start">ذخیره</button></form>
  );
}

const ORDER_STEPS: { key: Order['status']; label: string }[] = [
  { key: 'processing', label: 'ثبت و آماده‌سازی' },
  { key: 'shipped', label: 'تحویل به پست / ارسال' },
  { key: 'delivered', label: 'تحویل داده شده' },
];

export function Orders() {
  const user = useAuthStore((s) => s.user);
  const [orders, setOrders] = useState<Order[] | null>(null);
  useEffect(() => { if (user) void orderService.list(user.id).then(setOrders); }, [user]);
  if (!orders) return <div className="skeleton h-40" />;
  if (!orders.length) return <div><h2 className="t-sub">سفارش‌ها</h2><p className="t-body mt-3 text-mute">هنوز سفارشی ثبت نکرده‌اید.</p><Link to="/shop" className="btn btn-solid mt-6">رفتن به فروشگاه</Link></div>;
  return (
    <div><h2 className="t-sub">سفارش‌ها و پیگیری مرسوله</h2><ul className="mt-6 space-y-6">
      {orders.map((o) => {
        const activeIdx = ORDER_STEPS.findIndex((s) => s.key === o.status);
        return (
          <li key={o.id} className="border border-line p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-head">سفارش <bdi className="ltr">{o.code}</bdi></p>
                {o.paymentRef && <p className="t-caption mt-0.5">کد پیگیری پرداخت: <bdi className="ltr">{o.paymentRef}</bdi></p>}
              </div>
              <p className="t-caption">{formatDate(o.createdAt)} · <span className="font-medium text-ink">{STATUS[o.status]}</span></p>
            </div>

            <ol className="mt-5 grid grid-cols-3 gap-2 border-y border-line py-4 text-xs" aria-label="وضعیت ارسال">
              {ORDER_STEPS.map((st, idx) => {
                const done = idx <= activeIdx;
                return (
                  <li key={st.key} className={`flex items-center gap-2 ${done ? 'font-medium text-ink' : 'text-mute'}`}>
                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${done ? 'border-ink bg-ink text-ivory' : 'border-line'}`}>
                      {toFa(idx + 1)}
                    </span>
                    <span className="truncate">{st.label}</span>
                  </li>
                );
              })}
            </ol>

            <ul className="mt-4 divide-y divide-line">{o.items.map((i) => <li key={i.productId + i.color + i.size} className="flex items-center gap-4 py-3"><Img src={i.image} alt="" width={800} height={1000} className="h-20 w-16 object-cover" /><div className="flex-1"><p className="t-product">{i.name}</p><p className="t-caption">{COLORS[i.color].name} · {sizeLabel(i.size)} · {toFa(i.qty)} عدد</p></div><Price value={i.unitPrice * i.qty} /></li>)}</ul>
            <div className="mt-4 space-y-1 border-t border-line pt-4">
              <p className="flex justify-between"><span>مبلغ کل</span><Price value={o.total} /></p>
              <p className="t-caption">نشانی: {o.addressText}</p>
              <p className="t-caption">{o.paymentNote}</p>
            </div>
          </li>
        );
      })}</ul></div>
  );
}

const BLANK: Omit<Address, 'id' | 'isDefault'> = { title: '', receiver: '', phone: '', province: 'تهران', city: '', address: '', postalCode: '' };
export function Addresses() {
  const user = useAuthStore((s) => s.user);
  const toast = useUiStore((s) => s.toast);
  const [list, setList] = useState<Address[]>([]);
  const [form, setForm] = useState<typeof BLANK | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => { if (user) void authService.listAddresses(user.id).then(setList); }, [user]);
  const persist = async (next: Address[]) => { if (!user) return; setList(next); await authService.saveAddresses(user.id, next); };
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    const phone = normalizeDigits(form.phone), postal = normalizeDigits(form.postalCode);
    const er: Record<string, string> = {};
    if (!form.title.trim()) er.title = 'عنوان لازم است.';
    if (!form.receiver.trim()) er.receiver = 'نام گیرنده لازم است.';
    if (!/^09\d{9}$/.test(phone)) er.phone = 'موبایل معتبر نیست.';
    if (!form.city.trim()) er.city = 'شهر لازم است.';
    if (form.address.trim().length < 10) er.address = 'نشانی را کامل‌تر بنویسید.';
    if (!/^\d{10}$/.test(postal)) er.postalCode = 'کد پستی باید ۱۰ رقم باشد.';
    setErr(er);
    if (Object.keys(er).length) return;
    await persist([...list, { ...form, phone, postalCode: postal, id: `a${Date.now()}`, isDefault: list.length === 0 }]);
    setForm(null); toast('آدرس ذخیره شد.');
  };
  const set = (k: keyof typeof BLANK) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...(form as typeof BLANK), [k]: e.target.value });
  return (
    <div><div className="flex items-center justify-between"><h2 className="t-sub">آدرس‌ها</h2>{!form && <button className="btn btn-line !min-h-11" onClick={() => setForm(BLANK)}>افزودن آدرس</button>}</div>
      {list.length === 0 && !form && <p className="t-body mt-4 text-mute">هنوز آدرسی ذخیره نکرده‌اید.</p>}
      <ul className="mt-6 grid gap-4 md:grid-cols-2">{list.map((a) => (
        <li key={a.id} className="border border-line p-5"><p className="font-head">{a.title}{a.isDefault && <span className="t-caption ms-2 bg-bone px-2 py-0.5">پیش‌فرض</span>}</p>
          <p className="t-caption mt-2 !text-base !leading-8">{a.receiver} · {toFa(a.phone)}<br />{a.province}، {a.city}، {a.address}<br />کد پستی: {toFa(a.postalCode)}</p>
          <div className="mt-3 flex gap-4 text-sm">{!a.isDefault && <button className="underline" onClick={() => persist(list.map((x) => ({ ...x, isDefault: x.id === a.id })))}>پیش‌فرض کن</button>}
            <button className="text-clay underline" onClick={() => persist(list.filter((x) => x.id !== a.id).map((x, i) => ({ ...x, isDefault: a.isDefault ? i === 0 : x.isDefault })))}>حذف</button></div></li>))}</ul>
      {form && (
        <form onSubmit={add} noValidate className="mt-8 grid max-w-xl gap-5 sm:grid-cols-2">
          <Field label="عنوان (مثلاً خانه)" value={form.title} onChange={set('title')} error={err.title} /><Field label="نام گیرنده" value={form.receiver} onChange={set('receiver')} error={err.receiver} />
          <Field label="موبایل گیرنده" ltr inputMode="tel" value={form.phone} onChange={set('phone')} error={err.phone} />
          <SelectField label="استان" value={form.province} onChange={set('province')}>{PROVINCES.map((p) => <option key={p}>{p}</option>)}</SelectField>
          <Field label="شهر" value={form.city} onChange={set('city')} error={err.city} /><Field label="کد پستی" ltr inputMode="numeric" value={form.postalCode} onChange={set('postalCode')} error={err.postalCode} />
          <Field className="sm:col-span-2" label="نشانی کامل" value={form.address} onChange={set('address')} error={err.address} />
          <div className="flex gap-3 sm:col-span-2"><button className="btn btn-solid">ذخیره</button><button type="button" className="btn btn-line" onClick={() => setForm(null)}>انصراف</button></div>
        </form>)}
    </div>
  );
}
