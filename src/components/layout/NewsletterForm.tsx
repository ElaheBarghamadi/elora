import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { newsletterService } from '@/services/newsletterService';
import { cx } from '@/utils/format';

type S = 'idle' | 'loading' | 'ok' | 'dup' | 'error';
export function NewsletterForm({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<S>('idle');
  const [invalid, setInvalid] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) { setInvalid(true); return; }
    setInvalid(false); setState('loading');
    try { setState((await newsletterService.subscribe(email.trim())) === 'ok' ? 'ok' : 'dup'); } catch { setState('error'); }
  };
  if (state === 'ok') return <p role="status" className="t-sub">سپاس! به فهرست الورا خوش آمدید.</p>;
  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="nl-email" className="sr-only">ایمیل</label>
      <div className={cx('flex items-center gap-3 border-b', dark ? 'border-ivory/40' : 'border-ink')}>
        <input id="nl-email" type="email" dir="ltr" inputMode="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); if (state !== 'loading') setState('idle'); }}
          placeholder="you@example.com" aria-invalid={invalid} aria-describedby="nl-msg" className="min-w-0 flex-1 bg-transparent py-4 text-start placeholder:text-current placeholder:opacity-40 focus:outline-none" />
        <button type="submit" disabled={state === 'loading'} className="flex min-h-11 items-center gap-2 px-1 font-head transition hover:text-clay disabled:opacity-50">
          {state === 'loading' ? <><Loader2 size={16} className="animate-spin" aria-hidden /> در حال ثبت…</> : 'عضویت'}
        </button>
      </div>
      <p id="nl-msg" role={invalid || state === 'error' ? 'alert' : undefined} className="t-caption mt-2 min-h-6 !text-current opacity-80">
        {invalid ? 'لطفاً یک ایمیل معتبر وارد کنید.' : state === 'error' ? 'متأسفانه ثبت انجام نشد. کمی بعد دوباره تلاش کنید.' : state === 'dup' ? 'این ایمیل قبلاً ثبت شده است.' : ''}
      </p>
    </form>
  );
}
