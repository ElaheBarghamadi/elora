import { Link } from 'react-router-dom';
import { Img } from '@/components/ui/Img';
import { ImageReveal, MaskLines, Reveal } from '@/components/ui/Reveal';

export function EditorialStory() {
  return (
    <section className="container-x grid gap-12 py-28 md:grid-cols-12 md:py-44" aria-labelledby="story-h">
      <ImageReveal className="aspect-[7/9] overflow-hidden bg-bone md:col-span-6 md:col-start-1">
        <Img src="/images/editorial/story.svg" alt="مانتو استخوانی و بلیزر قهوه‌ای در نور صبحگاهی" width={1400} height={1800} className="h-full w-full object-cover" />
      </ImageReveal>
      <div className="flex flex-col justify-center md:col-span-5 md:col-start-8">
        <p className="t-micro text-mute">Our story</p>
        <h2 id="story-h" className="t-section mt-4 !text-[clamp(2rem,4.4vw,3.8rem)]"><MaskLines lines={['لباس، فقط چیزی', 'که می‌پوشی نیست.']} /></h2>
        <Reveal delay={0.2}>
          <p className="t-body mt-8 text-mute pretty">هر قطعهٔ الورا با یک پرسش شروع می‌شود: چه چیزی را می‌توان حذف کرد، بدون آنکه از کیفیت کم شود؟ پارچه را با دست انتخاب می‌کنیم، برش را بارها روی بدن می‌آزماییم و تنها چیزی که می‌ماند، سادگی‌ای است که با گذر سال‌ها خسته‌کننده نمی‌شود.</p>
          <Link to="/about" className="btn btn-line mt-10">داستان الورا</Link>
        </Reveal>
      </div>
    </section>
  );
}
