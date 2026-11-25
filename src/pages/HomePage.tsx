import { usePageMeta } from '@/hooks';
import { Hero } from '@/components/sections/Hero';
import { CollectionsEditorial } from '@/components/sections/CollectionsEditorial';
import { FeaturedProducts } from '@/components/sections/FeaturedProducts';
import { EditorialStory } from '@/components/sections/EditorialStory';
import { Campaign } from '@/components/sections/Campaign';
import { JournalPreview } from '@/components/sections/JournalPreview';
import { NewsletterSection } from '@/components/sections/NewsletterSection';

export default function HomePage() {
  usePageMeta();
  return (<><Hero /><CollectionsEditorial /><FeaturedProducts /><EditorialStory /><Campaign /><JournalPreview /><NewsletterSection /></>);
}
