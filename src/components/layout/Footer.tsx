import { Link } from 'react-router-dom';
import { Instagram, Send, Youtube } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { NewsletterForm } from './NewsletterForm';
import { toFa } from '@/utils/format';

const COLS = [
  { h: 'فروشگاه', l: [['همهٔ محصولات', '/shop'], ['جدیدترین‌ها', '/shop?sort=new'], ['کالکشن پاییز', '/collections/autumn'], ['استایل روزمره', '/collections/everyday']] },
  { h: 'الورا', l: [['درباره الورا', '/about'], ['مجله', '/journal'], ['تماس با ما', '/contact']] },
  { h: 'پشتیبانی', l: [['سؤالات متداول', '/faq'], ['ارسال و تحویل', '/shipping'], ['تعویض و مرجوعی', '/returns']] },
];

export function Footer() {
  return (
    <footer className="mt-28 bg-night text-ivory">
      <div className="container-x grid gap-14 py-20 lg:grid-cols-[1.3fr_2fr_1.4fr]">
        <div>
          <Logo light />
          <p className="t-body mt-6 max-w-sm text-ivory/70">پوشاکی ساده، با دوخت دقیق و پارچه‌ای که سال‌ها می‌ماند. سادگی، با امضای تو.</p>
          <div className="mt-6 flex gap-3">
            {[[Instagram, 'اینستاگرام', 'https://instagram.com'], [Send, 'تلگرام', 'https://telegram.org'], [Youtube, 'یوتیوب', 'https://youtube.com']].map(([Icon, label, href]) => {
              const I = Icon as typeof Instagram;
              return <a key={label as string} href={href as string} target="_blank" rel="noopener noreferrer" aria-label={label as string} className="grid h-11 w-11 place-items-center border border-ivory/20 transition hover:border-ivory"><I size={18} strokeWidth={1.3} /></a>;
            })}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
          {COLS.map((c) => (
            <nav key={c.h} aria-label={c.h}>
              <h2 className="t-micro text-ivory/50">{c.h}</h2>
              <ul className="mt-4 space-y-2.5 text-[.95rem]">{c.l.map(([t, to]) => <li key={to}><Link to={to} className="link-u text-ivory/85 hover:text-ivory">{t}</Link></li>)}</ul>
            </nav>
          ))}
        </div>
        <div>
          <h2 className="t-sub">از دنیای الورا باخبر باش</h2>
          <div className="mt-4"><NewsletterForm dark /></div>
          <p className="t-caption mt-4 !text-ivory/60">پشتیبانی: ۰۲۱-۹۱۰۰۰۰۰۰ ({toFa('۹')} تا {toFa(18)}) · hello@elora.example</p>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="container-x flex flex-wrap items-center justify-between gap-4 py-6 text-sm text-ivory/60">
          <p>© {toFa(1405)} الورا. همهٔ حقوق محفوظ است.</p>
          <div className="flex gap-6"><Link to="/privacy" className="link-u">حریم خصوصی</Link><Link to="/terms" className="link-u">قوانین و مقررات</Link></div>
        </div>
      </div>
    </footer>
  );
}
