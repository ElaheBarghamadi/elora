import { Link } from 'react-router-dom';
import { Img } from '@/components/ui/Img';
import { ImageReveal, MaskLines, Reveal } from '@/components/ui/Reveal';
import { usePageMeta } from '@/hooks';

const VALUES = [['سادگی', 'حذف هر چیزی که لازم نیست، تا چیزی که می‌ماند درست باشد.'], ['دوام', 'قطعه‌ای که سال‌ها بعد هم خوب بپوشی؛ نه فقط یک فصل.'], ['شفافیت', 'جنس، محل دوخت و دستورالعمل نگهداری هر قطعه را روشن می‌گوییم.'], ['مسئولیت', 'تولید در تیراژ کم، با ضایعات کمتر و بسته‌بندی قابل‌بازیافت.']];

export default function AboutPage() {
  usePageMeta('دربارهٔ الورا', 'داستان، فلسفهٔ طراحی و ارزش‌های الورا.');
  return (
    <>
      <header className="container-x pb-20 pt-16 md:pb-32"><p className="t-micro text-mute">About</p>
        <h1 className="t-hero mt-4 !text-[clamp(3rem,9vw,8rem)]"><MaskLines immediate lines={['درباره', 'الورا']} /></h1></header>
      <section className="container-x grid gap-12 md:grid-cols-12">
        <ImageReveal className="aspect-[7/5] overflow-hidden bg-bone md:col-span-8"><Img src="/images/editorial/about-1.svg" alt="پیراهن عاجی و شلوار قهوه‌ای روی چوب‌لباسی" width={1400} height={1000} priority className="h-full w-full object-cover" /></ImageReveal>
        <Reveal className="md:col-span-4 md:self-end"><h2 className="t-section">با یک پرسش شروع شد</h2>
          <p className="t-body mt-4 text-mute">الورا با این باور شروع شد که لباس خوب لازم نیست بلند حرف بزند. می‌خواستیم قطعاتی بسازیم که اول از همه راحت باشند، بعد خوش‌دوخت، و در نهایت آن‌قدر ساده که هر کس بتواند امضای خودش را رویشان بگذارد.</p></Reveal>
      </section>
      <section className="container-x mt-32 grid gap-12 md:grid-cols-12 md:items-center">
        <Reveal className="md:col-span-5 md:col-start-2"><h2 className="t-section">فلسفهٔ طراحی</h2>
          <p className="t-body mt-4 text-mute">قبل از هر طرحی، پارچه را انتخاب می‌کنیم. بعد برش را روی بدن واقعی می‌آزماییم؛ نه روی مانکن. هر جزئیات، از دکمه تا درز، باید دلیلی برای بودن داشته باشد.</p></Reveal>
        <ImageReveal className="aspect-[4/5] overflow-hidden bg-bone md:col-span-4 md:col-start-8"><Img src="/images/editorial/about-2.svg" alt="بلیزر شنی روی پس‌زمینهٔ تیره" width={1000} height={1250} className="h-full w-full object-cover" /></ImageReveal>
      </section>
      <section className="container-x mt-32" aria-labelledby="v-h"><h2 id="v-h" className="t-section">ارزش‌های ما</h2>
        <ul className="mt-10 grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">{VALUES.map(([t, d], i) => <Reveal as="li" key={t} delay={i * 0.08} className="bg-ivory p-8"><span className="font-serif text-3xl text-brown/60" aria-hidden>0{i + 1}</span><h3 className="t-sub mt-3">{t}</h3><p className="t-caption mt-2 !text-base !leading-8">{d}</p></Reveal>)}</ul></section>
      <section className="container-x mt-32 grid gap-12 md:grid-cols-12 md:items-center">
        <ImageReveal className="aspect-[4/5] overflow-hidden bg-bone md:col-span-4 md:col-start-2"><Img src="/images/editorial/about-3.svg" alt="شال ابریشمی آجری" width={1000} height={1250} className="h-full w-full object-cover" /></ImageReveal>
        <Reveal className="md:col-span-5 md:col-start-7"><h2 className="t-section">پارچه و دوخت</h2>
          <p className="t-body mt-4 text-mute">کتان شسته، پشم مرینوس، ابریشم توییل و چرم تمام‌دانه؛ مواد اولیه‌ای که با گذر زمان بهتر می‌شوند. هر قطعه در تیراژ کم و با کنترل کیفیت دستی تولید می‌شود.</p>
          <Link to="/shop" className="btn btn-line mt-8">دیدن قطعات</Link></Reveal>
      </section>
    </>
  );
}
