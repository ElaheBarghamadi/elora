import { Link } from 'react-router-dom';
import { ARTICLES } from '@/data/content';
import { Img } from '@/components/ui/Img';
import { ImageReveal, Reveal } from '@/components/ui/Reveal';
import { usePageMeta } from '@/hooks';
import { formatDate, toFa } from '@/utils/format';

export default function JournalPage() {
  usePageMeta('مجله', 'مقاله‌هایی دربارهٔ استایل، پارچه و فلسفهٔ طراحی در مجلهٔ الورا.');
  const [lead, ...rest] = ARTICLES;
  return (
    <div className="container-x py-14">
      <Reveal><p className="t-micro text-mute">Journal</p><h1 className="t-campaign mt-2 !text-[clamp(2.5rem,6vw,5rem)]">مجلهٔ الورا</h1></Reveal>
      <Link to={`/journal/${lead.slug}`} className="group mt-14 grid gap-8 md:grid-cols-12 md:items-end">
        <ImageReveal className="aspect-[3/2] overflow-hidden bg-bone md:col-span-8"><Img src={lead.image} alt="" width={1200} height={800} priority className="h-full w-full object-cover transition duration-[1200ms] ease-elora group-hover:scale-105" /></ImageReveal>
        <div className="md:col-span-4"><p className="t-caption">{lead.category} · {toFa(lead.readingMinutes)} دقیقه · {formatDate(lead.date)}</p><h2 className="t-section mt-3 link-u">{lead.title}</h2><p className="t-body mt-4 text-mute">{lead.excerpt}</p></div>
      </Link>
      <ul className="mt-24 grid gap-x-8 gap-y-16 md:grid-cols-3">
        {rest.map((a, i) => (
          <Reveal as="li" key={a.slug} delay={i * 0.1} className={i === 1 ? 'md:mt-16' : ''}>
            <Link to={`/journal/${a.slug}`} className="group block">
              <div className="aspect-[4/5] overflow-hidden bg-bone"><Img src={a.image} alt="" width={1200} height={800} className="h-full w-full object-cover transition duration-[1000ms] ease-elora group-hover:scale-105" /></div>
              <p className="t-caption mt-4">{a.category} · {toFa(a.readingMinutes)} دقیقه</p><h3 className="t-sub mt-1 link-u">{a.title}</h3><p className="t-caption mt-2">{formatDate(a.date)}</p>
            </Link>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}
