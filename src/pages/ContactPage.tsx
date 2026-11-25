import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Mail, Phone } from 'lucide-react';
import { Field, SelectField } from '@/components/ui/Field';
import { newsletterService } from '@/services/newsletterService';
import { usePageMeta } from '@/hooks';

export default function ContactPage() {
  usePageMeta('تماس با ما');
  const [f, setF] = useState({ name: '', email: '', subject: 'order', message: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'loading' | 'ok' | 'fail'>('idle');
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = 'نام خود را وارد کنید.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) er.email = 'ایمیل معتبر وارد کنید.';
    if (f.message.trim().length < 10) er.message = 'پیام باید دست‌کم ۱۰ نویسه باشد.';
    setErr(er);
    if (Object.keys(er).length) return;
    setState('loading');
    try { await newsletterService.sendContact(f); setState('ok'); } catch { setState('fail'); }
  };
  return (
    <div className="container-x grid gap-16 py-16 lg:grid-cols-12">
      <div className="lg:col-span-5"><p className="t-micro text-mute">Contact</p><h1 className="t-section mt-2">تماس با ما</h1>
        <p className="t-body mt-4 text-mute">سؤال دربارهٔ سایز، سفارش یا نگهداری از لباس دارید؟ معمولاً ظرف یک روز کاری پاسخ می‌دهیم.</p>
        <ul className="mt-8 space-y-3 text-[.95rem]"><li className="flex items-center gap-3"><Mail size={18} strokeWidth={1.3} /><bdi className="ltr">hello@elora.example</bdi></li><li className="flex items-center gap-3"><Phone size={18} strokeWidth={1.3} /><span>۰۲۱-۹۱۰۰۰۰۰۰ (شنبه تا چهارشنبه، ۹ تا ۱۸)</span></li></ul>
        <p className="t-caption mt-8">پاسخ بسیاری از سؤال‌ها در <Link to="/faq" className="underline">سؤالات متداول</Link>، <Link to="/shipping" className="underline">ارسال</Link> و <Link to="/returns" className="underline">مرجوعی</Link> آمده است.</p></div>
      <div className="lg:col-span-6 lg:col-start-7">
        {state === 'ok' ? <div role="status" className="bg-bone p-10"><h2 className="t-sub">پیام شما ارسال شد</h2><p className="t-body mt-2 text-mute">سپاس! به‌زودی با شما تماس می‌گیریم. <span className="t-caption">(در نسخهٔ نمایشی، پیام جایی ارسال نمی‌شود.)</span></p></div> : (
          <form onSubmit={submit} noValidate className="grid gap-6">
            <Field label="نام و نام خانوادگی" value={f.name} onChange={set('name')} error={err.name} autoComplete="name" />
            <Field label="ایمیل" type="email" ltr value={f.email} onChange={set('email')} error={err.email} autoComplete="email" />
            <SelectField label="موضوع" value={f.subject} onChange={set('subject')}><option value="order">سفارش و ارسال</option><option value="size">راهنمای سایز</option><option value="return">تعویض و مرجوعی</option><option value="other">سایر</option></SelectField>
            <div><label htmlFor="msg" className="t-caption !text-ink">پیام</label><textarea id="msg" rows={5} className="field" value={f.message} onChange={set('message')} aria-invalid={!!err.message} />{err.message && <p role="alert" className="t-caption !text-clay">{err.message}</p>}</div>
            {state === 'fail' && <p role="alert" className="t-caption !text-clay">ارسال انجام نشد. دوباره تلاش کنید.</p>}
            <button className="btn btn-solid justify-self-start" disabled={state === 'loading'}>{state === 'loading' ? <><Loader2 size={16} className="animate-spin" /> در حال ارسال…</> : 'ارسال پیام'}</button>
          </form>)}
      </div>
    </div>
  );
}
