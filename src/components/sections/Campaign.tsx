import { Link } from 'react-router-dom';
import { Img } from '@/components/ui/Img';
import { MaskLines, Reveal } from '@/components/ui/Reveal';

export function Campaign() {
  return (
    <section className="relative isolate overflow-hidden bg-night text-ivory" aria-labelledby="camp-h">
      <Img src="/images/editorial/campaign.svg" alt="کت بلند استخوانی و شال آجری در پس‌زمینهٔ تیره" width={1800} height={1100} className="absolute inset-0 -z-10 h-full w-full object-cover object-[70%_center] opacity-90" />
      <div className="container-x flex min-h-[78svh] flex-col justify-end gap-8 py-20 md:min-h-[88svh] md:justify-center">
        <Reveal><p className="t-micro text-ivory/60">Campaign · ۱۴۰۵</p></Reveal>
        <h2 id="camp-h" className="t-campaign max-w-[11ch]"><MaskLines lines={['سکوتِ', 'خوش‌دوخت']} /></h2>
        <Reveal delay={0.2}><p className="t-body max-w-md text-ivory/70">مجموعهٔ پشمی با رنگ‌های خاک؛ برای روزهایی که هوا کم‌حرف‌تر می‌شود.</p>
          <Link to="/collections/autumn" className="btn btn-light mt-8">دیدن مجموعه</Link></Reveal>
      </div>
    </section>
  );
}
