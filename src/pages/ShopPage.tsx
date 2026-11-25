import { usePageMeta } from '@/hooks';
import { CatalogView } from '@/features/catalog/CatalogView';
import { Reveal } from '@/components/ui/Reveal';

export default function ShopPage() {
  usePageMeta('فروشگاه', 'همهٔ قطعات الورا: مانتو، شومیز، پیراهن، شلوار، کت و اکسسوری.');
  return (
    <>
      <header className="container-x pb-2 pt-14"><Reveal><p className="t-micro text-mute">Shop</p><h1 className="t-section mt-2">فروشگاه</h1></Reveal></header>
      <CatalogView />
    </>
  );
}
