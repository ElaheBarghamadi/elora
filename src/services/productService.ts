import { products, productBySlug } from '@/data/catalog';
import { filterProducts, matchesText, type CatalogQuery } from '@/features/catalog/filter';
import type { Product } from '@/types';

// آیندهٔ Django: GET /products/?search=&category=&min_price=&ordering=&page=
export const productService = {
  async list(query: CatalogQuery, collection: string | null = null): Promise<{ items: Product[]; total: number }> {
    return filterProducts(query, collection);
  },
  async getBySlug(slug: string): Promise<Product | null> {
    return productBySlug.get(slug) ?? null;
  },
  async search(text: string, limit = 6): Promise<Product[]> {
    return products.filter((p) => matchesText(p, text)).slice(0, limit);
  },
  async related(product: Product, limit = 4): Promise<Product[]> {
    return products.filter((p) => p.id !== product.id && p.category === product.category)
      .concat(products.filter((p) => p.id !== product.id && p.category !== product.category && p.featured)).slice(0, limit);
  },
};
