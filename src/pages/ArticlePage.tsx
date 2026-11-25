import { Link, useParams } from 'react-router-dom';
import { ARTICLES } from '@/data/content';
import { Img } from '@/components/ui/Img';
import { MaskLines, Reveal } from '@/components/ui/Reveal';
import { usePageMeta } from '@/hooks';
import { formatDate, toFa } from '@/utils/format';
import NotFoundPage from './NotFoundPage';

export default function ArticlePage() {
  const { slug } = useParams();
  const a = ARTICLES.find((x) => x.slug === slug);
  usePageMeta(a?.title, a?.excerpt, a?.image);
  if (!a) return <NotFoundPage />;
  const related = ARTICLES.filter((x) => x.slug !== a.slug).slice(0, 2);
  return (
    <article>
      <header className="container-x grid gap-8 pt-14 md:grid-cols-12 md:items-end">
        <div className="md:col-span-6">
          <p className="t-caption"><Link to="/journal" className="link-u">مجله</Link> · {a.category}</p>
          <h1 className="t-section mt-4 !text-[clamp(2rem,4.4vw,3.6rem)]"><MaskLines immediate lines={[a.title]} /></h1>
          <p className="t-caption mt-5">{formatDate(a.date)} · {toFa(a.readingMinutes)} دقیقه مطالعه</p>
        </div>
        <div className="aspect-[3/2] overflow-hidden bg-bone md:col-span-6"><Img src={a.image} alt="" width={1200} height={800} priority className="h-full w-full object-cover" /></div>
      </header>
      <div className="container-x mt-16"><div className="mx-auto max-w-[44rem] space-y-6">
        <p className="t-sub text-mute pretty">{a.excerpt}</p>
        {a.body.map((b, i) => b.type === 'h' ? <h2 key={i} className="t-section !text-2xl pt-6">{b.text}</h2>
          : b.type === 'quote' ? <Reveal key={i}><blockquote className="my-8 border-s-2 border-clay ps-6 font-head text-2xl leading-[1.8]">{b.text}</blockquote></Reveal>
          : <p key={i} className="t-body pretty">{b.text}</p>)}
      </div></div>
      <section className="container-x mt-28" aria-labelledby="ra"><h2 id="ra" className="t-sub">مقاله‌های مرتبط</h2>
        <ul className="mt-6 grid gap-8 md:grid-cols-2">{related.map((r) => <li key={r.slug}><Link to={`/journal/${r.slug}`} className="group flex gap-5"><div className="aspect-[4/5] w-32 shrink-0 overflow-hidden bg-bone"><Img src={r.image} alt="" width={1200} height={800} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /></div><div><p className="t-caption">{r.category}</p><h3 className="t-sub link-u">{r.title}</h3></div></Link></li>)}</ul></section>
    </article>
  );
}
