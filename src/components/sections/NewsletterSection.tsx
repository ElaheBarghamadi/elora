import { NewsletterForm } from '@/components/layout/NewsletterForm';
import { Reveal } from '@/components/ui/Reveal';

export function NewsletterSection() {
  return (
    <section className="border-y border-line bg-paper py-24 md:py-32" aria-labelledby="nl-h">
      <div className="container-x grid gap-10 md:grid-cols-2 md:items-end">
        <Reveal><h2 id="nl-h" className="t-section">از دنیای الورا باخبر باش.</h2><p className="t-body mt-4 max-w-md text-mute">کالکشن‌های تازه، داستان‌ها و انتخاب‌های ویژه؛ فقط گاهی، و با دقت.</p></Reveal>
        <Reveal delay={0.15}><NewsletterForm /></Reveal>
      </div>
    </section>
  );
}
