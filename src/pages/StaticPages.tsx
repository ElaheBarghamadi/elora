import { Link } from 'react-router-dom';
import { Accordion } from '@/components/product/Accordion';
import { FAQ, STATIC_PAGES } from '@/data/content';
import { usePageMeta } from '@/hooks';

function Shell({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  usePageMeta(title, intro);
  return <div className="container-x py-16"><div className="mx-auto max-w-3xl"><h1 className="t-section">{title}</h1><p className="t-sub mt-4 text-mute">{intro}</p><div className="mt-12">{children}</div>
    <p className="t-caption mt-16">سؤال دیگری دارید؟ <Link to="/contact" className="underline">با ما تماس بگیرید</Link>.</p></div></div>;
}
export function FAQPage() {
  return <Shell title="سؤالات متداول" intro="پاسخ کوتاه به پرسش‌هایی که بیشتر شنیده‌ایم."><Accordion items={FAQ.map((f) => ({ title: f.q, body: f.a }))} /></Shell>;
}
function Doc({ k }: { k: keyof typeof STATIC_PAGES }) {
  const p = STATIC_PAGES[k];
  return <Shell title={p.title} intro={p.intro}><div className="space-y-10">{p.sections.map((s) => <section key={s.h}><h2 className="t-sub">{s.h}</h2><p className="t-body mt-2 text-mute">{s.p}</p></section>)}</div></Shell>;
}
export const ShippingPage = () => <Doc k="shipping" />;
export const ReturnsPage = () => <Doc k="returns" />;
export const PrivacyPage = () => <Doc k="privacy" />;
export const TermsPage = () => <Doc k="terms" />;
