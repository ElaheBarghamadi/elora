import { Link, Navigate, useParams } from 'react-router-dom';
import { COLLECTIONS } from '@/data/meta';
import { CatalogView } from '@/features/catalog/CatalogView';
import { Img } from '@/components/ui/Img';
import { MaskLines, Reveal } from '@/components/ui/Reveal';
import { usePageMeta } from '@/hooks';

export default function CollectionPage() {
  const { slug } = useParams();
  const c = COLLECTIONS.find((x) => x.slug === slug);
  usePageMeta(c?.title, c?.description, c?.image);
  if (!c) return <Navigate to="/404" replace />;
  return (
    <>
      <header className="container-x grid items-end gap-8 pt-10 md:grid-cols-12">
        <div className="md:col-span-5 md:pb-6">
          <p className="t-micro text-mute">{c.kicker} Collection</p>
          <h1 className="t-campaign mt-3 !text-[clamp(2.4rem,5.5vw,4.8rem)]"><MaskLines immediate lines={[c.title]} /></h1>
          <Reveal delay={0.2}><p className="t-body mt-5 max-w-md text-mute">{c.description}</p></Reveal>
          <nav aria-label="کالکشن‌ها" className="mt-8 flex gap-5 text-sm">
            {COLLECTIONS.map((x) => <Link key={x.slug} to={`/collections/${x.slug}`} aria-current={x.slug === slug ? 'page' : undefined} className={x.slug === slug ? 'border-b border-ink' : 'text-mute hover:text-ink'}>{x.title}</Link>)}
          </nav>
        </div>
        <div className="aspect-[16/10] overflow-hidden bg-bone md:col-span-7"><Img src={c.image} alt={c.title} width={1000} height={1300} priority className="h-full w-full object-cover" /></div>
      </header>
      <CatalogView collection={c.slug} />
    </>
  );
}
