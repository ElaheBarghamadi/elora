import raw from './products.json';
import type { ColorKey, Product, Variant } from '@/types';

export const products = raw as unknown as Product[];
export const productById = new Map(products.map((p) => [p.id, p]));
export const productBySlug = new Map(products.map((p) => [p.slug, p]));

export const unitPrice = (p: Product): number => p.discountPrice ?? p.price;
export const discountPercent = (p: Product): number => (p.discountPrice ? Math.round((1 - p.discountPrice / p.price) * 100) : 0);
export const variantOf = (p: Product, color: ColorKey, size: string): Variant | undefined =>
  p.variants.find((v) => v.color === color && v.size === size);
export const isSoldOut = (p: Product): boolean => p.variants.every((v) => v.stock === 0);
export const totalStock = (p: Product): number => p.variants.reduce((n, v) => n + v.stock, 0);
