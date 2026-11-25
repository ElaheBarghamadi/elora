import { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Field } from '@/components/ui/Field';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/authService';
import { usePageMeta } from '@/hooks';
import { normalizeDigits } from '@/utils/format';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MOBILE = /^09\d{9}$/;

function Shell({ title, sub, children, foot }: { title: string; sub: string; children: React.ReactNode; foot: React.ReactNode }) {
  usePageMeta(title);
  return (
    <div className="container-x grid min-h-[78vh] place-items-center py-14"><div className="w-full max-w-md">
      <h1 className="t-section">{title}</h1><p className="t-body mt-2 text-mute">{sub}</p><div className="mt-10">{children}</div><div className="t-caption mt-8 !text-base">{foot}</div></div></div>
  );
}
const Submit = ({ loading, label }: { loading: boolean; label: string }) => (
  <button className="btn btn-solid w-full" disabled={loading}>{loading ? <><Loader2 size={16} className="animate-spin" /> لطفاً صبر کنید…</> : label}</button>
);

export function LoginPage() {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const { user, login } = useAuthStore();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const next = sp.get('next') ?? '/account';
  if (user) return <Navigate to={next} replace />;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!EMAIL.test(f.email)) er.email = 'ایمیل معتبر وارد کنید.';
    if (!f.password) er.password = 'رمز عبور را وارد کنید.';
    setErr(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    try { await login(f.email, f.password); nav(next, { replace: true }); } catch (x) { setErr({ form: x instanceof Error ? x.message : 'ورود انجام نشد.' }); } finally { setLoading(false); }
  };
  return (
    <Shell title="ورود" sub="به حساب الورا خوش آمدید." foot={<>حساب ندارید؟ <Link to="/register" className="underline">ثبت‌نام</Link></>}>
      <form onSubmit={submit} noValidate className="grid gap-6">
        <Field label="ایمیل" type="email" ltr autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={err.email} />
        <Field label="رمز عبور" type="password" ltr autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={err.password} />
        {err.form && <p role="alert" className="t-caption !text-clay">{err.form}</p>}
        <Link to="/forgot-password" className="t-caption link-u self-start">رمز عبور را فراموش کرده‌اید؟</Link>
        <Submit loading={loading} label="ورود" />
        <p className="t-caption bg-bone p-4">نسخهٔ نمایشی (Mock): <bdi className="ltr">demo@elora.example</bdi> / <bdi className="ltr">Demo1234</bdi></p>
      </form>
    </Shell>
  );
}

export function RegisterPage() {
  const nav = useNavigate();
  const { user, register } = useAuthStore();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  if (user) return <Navigate to="/account" replace />;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const phone = normalizeDigits(f.phone.trim());
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = 'نام خود را وارد کنید.';
    if (!EMAIL.test(f.email)) er.email = 'ایمیل معتبر وارد کنید.';
    if (!MOBILE.test(phone)) er.phone = 'شمارهٔ موبایل باید مثل ۰۹۱۲۳۴۵۶۷۸۹ باشد.';
    if (f.password.length < 8 || !/\d/.test(f.password) || !/[A-Za-z]/.test(f.password)) er.password = 'رمز عبور دست‌کم ۸ نویسه و شامل حرف و عدد باشد.';
    setErr(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    try { await register({ ...f, phone }); nav('/account', { replace: true }); } catch (x) { setErr({ form: x instanceof Error ? x.message : 'ثبت‌نام انجام نشد.' }); } finally { setLoading(false); }
  };
  return (
    <Shell title="ثبت‌نام" sub="با ساخت حساب، سفارش‌ها و علاقه‌مندی‌هایتان را نگه می‌داریم." foot={<>حساب دارید؟ <Link to="/login" className="underline">ورود</Link></>}>
      <form onSubmit={submit} noValidate className="grid gap-6">
        <Field label="نام و نام خانوادگی" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={err.name} />
        <Field label="ایمیل" type="email" ltr autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={err.email} />
        <Field label="شمارهٔ موبایل" inputMode="tel" ltr autoComplete="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} error={err.phone} />
        <Field label="رمز عبور" type="password" ltr autoComplete="new-password" hint="دست‌کم ۸ نویسه، شامل حرف و عدد" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={err.password} />
        {err.form && <p role="alert" className="t-caption !text-clay">{err.form}</p>}
        <Submit loading={loading} label="ساخت حساب" />
      </form>
    </Shell>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'ok'>('idle');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL.test(email)) { setErr('ایمیل معتبر وارد کنید.'); return; }
    setErr(''); setState('loading'); await authService.requestPasswordReset(email); setState('ok');
  };
  return (
    <Shell title="بازیابی رمز عبور" sub="ایمیل حساب‌تان را وارد کنید." foot={<Link to="/login" className="underline">بازگشت به ورود</Link>}>
      {state === 'ok' ? <p role="status" className="bg-bone p-6 t-body">اگر حسابی با این ایمیل وجود داشته باشد، پیوند بازیابی برای شما ارسال می‌شود. <span className="t-caption">(نسخهٔ نمایشی: ایمیلی ارسال نمی‌شود.)</span></p> : (
        <form onSubmit={submit} noValidate className="grid gap-6"><Field label="ایمیل" type="email" ltr value={email} onChange={(e) => setEmail(e.target.value)} error={err} /><Submit loading={state === 'loading'} label="ارسال پیوند بازیابی" /></form>)}
    </Shell>
  );
}
