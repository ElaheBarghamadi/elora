import { Link } from 'react-router-dom';
import { ARTICLES } from '@/data/content';
import { Img } from '@/components/ui/Img';
import { ImageReveal, Reveal } from '@/components/ui/Reveal';
import { formatDate, toFa } from '@/utils/format';

export function JournalPreview() {
  const [main, ...rest] = ARTICLES;
  return (
    <section className="container-x py-28 md:py-36" aria-labelledby="j-h">
      <div className="flex items-end justify-between gap-6"><Reveal><p className="t-micro text-mute">Journal</p><h2 id="j-h" className="t-section mt-2">مجلهٔ الورا</h2></Reveal><Link to="/journal" className="link-u font-head">همهٔ مقاله‌ها</Link></div>
      <div className="mt-14 grid gap-12 lg:grid-cols-12">
        <article className="lg:col-span-7">
          <Link to={`/journal/${main.slug}`} className="group block">
            <ImageReveal className="aspect-[3/2] overflow-hidden bg-bone"><Img src={main.image} alt="" width={1200} height={800} className="h-full w-full object-cover transition duration-[1200ms] ease-elora group-hover:scale-105" /></ImageReveal>
            <p className="t-caption mt-5">{main.category} · {toFa(main.readingMinutes)} دقیقه مطالعه · {formatDate(main.date)}</p>
            <h3 className="t-section mt-2 !text-[clamp(1.5rem,2.6vw,2.2rem)] link-u">{main.title}</h3>
          </Link>
        </article>
        <ul className="grid content-start gap-10 lg:col-span-4 lg:col-start-9">
          {rest.slice(0, 2).map((a, i) => (
            <Reveal as="li" key={a.slug} delay={i * 0.1}>
              <Link to={`/journal/${a.slug}`} className="group flex gap-5">
                <div className="aspect-[4/5] w-28 shrink-0 overflow-hidden bg-bone sm:w-36"><Img src={a.image} alt="" width={1200} height={800} className="h-full w-full object-cover transition duration-700 ease-elora group-hover:scale-105" /></div>
                <div><p className="t-caption">{a.category} · {toFa(a.readingMinutes)} دقیقه</p><h3 className="t-sub mt-1 link-u">{a.title}</h3><p className="t-caption mt-2">{formatDate(a.date)}</p></div>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
