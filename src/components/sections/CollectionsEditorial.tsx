import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { COLLECTIONS } from '@/data/meta';
import { Img } from '@/components/ui/Img';
import { ImageReveal, Reveal } from '@/components/ui/Reveal';

const Cta = ({ slug, label }: { slug: string; label: string }) => (
  <Link to={`/collections/${slug}`} className="link-u mt-6 inline-flex items-center gap-2 font-head">{label}<ArrowLeft size={16} strokeWidth={1.4} aria-hidden /></Link>
);

export function CollectionsEditorial() {
  const [autumn, everyday, minimal] = COLLECTIONS;
  return (
    <section className="container-x py-28 md:py-40" aria-labelledby="col-h">
      <Reveal><p className="t-micro text-mute">Collections</p><h2 id="col-h" className="t-section mt-3 max-w-xl">سه روایت از یک سادگی</h2></Reveal>

      {/* ۱: تصویر بلند در راست، متن پایین‌چپ */}
      <div className="mt-16 grid gap-8 md:grid-cols-12 md:items-end">
        <Link to={`/collections/${autumn.slug}`} className="block md:col-span-7" aria-label={autumn.title}>
          <ImageReveal className="aspect-[4/5] overflow-hidden bg-bone"><Img src={autumn.image} alt="کت بلند عاجی روی دیوار خاکی، کالکشن پاییز" width={1000} height={1300} className="h-full w-full object-cover" /></ImageReveal>
        </Link>
        <Reveal className="md:col-span-4 md:col-start-9 md:pb-10">
          <span className="font-serif text-6xl text-brown/60" aria-hidden>01</span>
          <h3 className="t-section mt-2">{autumn.title}</h3><p className="t-body mt-3 text-mute">{autumn.description}</p><Cta slug={autumn.slug} label="مشاهدهٔ کالکشن" />
        </Reveal>
      </div>

      {/* ۲: تصویر افقی در چپ، متن در راست و کمی بالاتر */}
      <div className="mt-28 grid gap-8 md:mt-40 md:grid-cols-12 md:items-start">
        <Reveal className="md:col-span-4 md:pt-16">
          <span className="font-serif text-6xl text-brown/60" aria-hidden>02</span>
          <h3 className="t-section mt-2">{everyday.title}</h3><p className="t-body mt-3 text-mute">{everyday.description}</p><Cta slug={everyday.slug} label="مشاهدهٔ کالکشن" />
        </Reveal>
        <Link to={`/collections/${everyday.slug}`} className="block md:col-span-8" aria-label={everyday.title}>
          <ImageReveal className="aspect-[3/2] overflow-hidden bg-bone"><Img src={everyday.image} alt="هودی، شلوار و تی‌شرت از استایل روزمره" width={1500} height={1000} className="h-full w-full object-cover" /></ImageReveal>
        </Link>
      </div>

      {/* ۳: تصویر باریک و مرکزی با متن شناور */}
      <div className="mt-28 grid gap-8 md:mt-40 md:grid-cols-12 md:items-center">
        <Link to={`/collections/${minimal.slug}`} className="block md:col-span-4 md:col-start-5" aria-label={minimal.title}>
          <ImageReveal className="aspect-[3/4] overflow-hidden bg-bone"><Img src={minimal.image} alt="پیراهن ستونی زغالی از انتخاب‌های مینیمال" width={900} height={1200} className="h-full w-full object-cover" /></ImageReveal>
        </Link>
        <Reveal className="md:col-span-4 md:col-start-9 md:row-start-1 md:-translate-x-6">
          <span className="font-serif text-6xl text-brown/60" aria-hidden>03</span>
          <h3 className="t-section mt-2">{minimal.title}</h3><p className="t-body mt-3 text-mute">{minimal.description}</p><Cta slug={minimal.slug} label="مشاهدهٔ کالکشن" />
        </Reveal>
      </div>
    </section>
  );
}
