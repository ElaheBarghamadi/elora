import { products, unitPrice, discountPercent, isSoldOut } from '@/data/catalog';
import { PRICE_BUCKETS, categoryLabel } from '@/data/meta';
import { normalizeText } from '@/utils/format';
import type { Product } from '@/types';

export type SortKey = 'featured' | 'new' | 'price-asc' | 'price-desc' | 'discount';
export interface CatalogQuery {
  q: string; categories: string[]; priceBucket: string | null; sizes: string[]; colors: string[];
  inStock: boolean; sort: SortKey; pages: number;
}
export const PAGE_SIZE = 12;
export const EMPTY_QUERY: CatalogQuery = { q: '', categories: [], priceBucket: null, sizes: [], colors: [], inStock: false, sort: 'featured', pages: 1 };

const list = (v: string | null): string[] => (v ? v.split(',').filter(Boolean) : []);

export function parseQuery(sp: URLSearchParams): CatalogQuery {
  const sort = sp.get('sort');
  return {
    q: sp.get('q') ?? '', categories: list(sp.get('category')), priceBucket: sp.get('price'),
    sizes: list(sp.get('size')), colors: list(sp.get('color')), inStock: sp.get('instock') === '1',
    sort: (['new', 'price-asc', 'price-desc', 'discount'].includes(sort ?? '') ? sort : 'featured') as SortKey,
    pages: Math.max(1, Number(sp.get('pages')) || 1),
  };
}

export function serializeQuery(q: CatalogQuery): URLSearchParams {
  const sp = new URLSearchParams();
  if (q.q) sp.set('q', q.q);
  if (q.categories.length) sp.set('category', q.categories.join(','));
  if (q.priceBucket) sp.set('price', q.priceBucket);
  if (q.sizes.length) sp.set('size', q.sizes.join(','));
  if (q.colors.length) sp.set('color', q.colors.join(','));
  if (q.inStock) sp.set('instock', '1');
  if (q.sort !== 'featured') sp.set('sort', q.sort);
  if (q.pages > 1) sp.set('pages', String(q.pages));
  return sp;
}

export const activeFilterCount = (q: CatalogQuery): number =>
  q.categories.length + (q.priceBucket ? 1 : 0) + q.sizes.length + q.colors.length + (q.inStock ? 1 : 0);

export function matchesText(p: Product, raw: string): boolean {
  const q = normalizeText(raw);
  if (!q) return true;
  const hay = normalizeText(`${p.name} ${p.latinName} ${p.sku} ${categoryLabel(p.category)} ${p.material}`);
  return q.split(' ').every((t) => hay.includes(t));
}

export function filterProducts(q: CatalogQuery, collection: string | null = null): { items: Product[]; total: number } {
  const bucket = PRICE_BUCKETS.find((b) => b.key === q.priceBucket);
  let items = products.filter((p) => {
    if (collection && !p.collections.includes(collection)) return false;
    if (!matchesText(p, q.q)) return false;
    if (q.categories.length && !q.categories.includes(p.category)) return false;
    if (bucket && (unitPrice(p) < bucket.min || unitPrice(p) >= bucket.max)) return false;
    if (q.sizes.length && !p.variants.some((v) => q.sizes.includes(v.size) && v.stock > 0)) return false;
    if (q.colors.length && !p.variants.some((v) => q.colors.includes(v.color) && v.stock > 0 || (!q.inStock && q.colors.includes(v.color)))) return false;
    if (q.inStock && isSoldOut(p)) return false;
    return true;
  });
  const by: Record<SortKey, (a: Product, b: Product) => number> = {
    featured: (a, b) => Number(b.featured) - Number(a.featured),
    new: (a, b) => Number(b.isNew) - Number(a.isNew),
    'price-asc': (a, b) => unitPrice(a) - unitPrice(b),
    'price-desc': (a, b) => unitPrice(b) - unitPrice(a),
    discount: (a, b) => discountPercent(b) - discountPercent(a),
  };
  items = [...items].sort(by[q.sort]);
  return { items, total: items.length };
}
