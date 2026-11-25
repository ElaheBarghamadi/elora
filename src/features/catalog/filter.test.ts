import { describe, expect, it } from 'vitest';
import { activeFilterCount, EMPTY_QUERY, filterProducts, matchesText, parseQuery, serializeQuery, type CatalogQuery } from './filter';
import { productById, products } from '@/data/catalog';

const q = (patch: Partial<CatalogQuery> = {}): CatalogQuery => ({ ...EMPTY_QUERY, ...patch });

describe('parseQuery / serializeQuery', () => {
  it('کوئری خالی را درست پارس می‌کند', () => {
    expect(parseQuery(new URLSearchParams())).toEqual(EMPTY_QUERY);
  });
  it('همه‌ی فیلدها را پارس می‌کند', () => {
    const sp = new URLSearchParams('q=مانتو&category=mantou,shirt&price=2-5&size=M,L&color=bone&instock=1&sort=price-asc&pages=3');
    expect(parseQuery(sp)).toEqual({
      q: 'مانتو', categories: ['mantou', 'shirt'], priceBucket: '2-5', sizes: ['M', 'L'], colors: ['bone'],
      inStock: true, sort: 'price-asc', pages: 3,
    });
  });
  it('sort نامعتبر را به featured برمی‌گرداند', () => {
    expect(parseQuery(new URLSearchParams('sort=نامعتبر')).sort).toBe('featured');
  });
  it('pages نامعتبر یا صفر را به ۱ برمی‌گرداند', () => {
    expect(parseQuery(new URLSearchParams('pages=abc')).pages).toBe(1);
    expect(parseQuery(new URLSearchParams('pages=0')).pages).toBe(1);
  });
  it('round-trip: serialize و parse به همان کوئری می‌رسد', () => {
    const original = q({ q: 'کت', categories: ['coat'], priceBucket: '5-8', sizes: ['M'], colors: ['taupe'], inStock: true, sort: 'new', pages: 2 });
    expect(parseQuery(serializeQuery(original))).toEqual(original);
  });
  it('مقادیر پیش‌فرض در URL نوشته نمی‌شوند', () => {
    expect(serializeQuery(EMPTY_QUERY).toString()).toBe('');
  });
});

describe('activeFilterCount', () => {
  it('فیلدهای فعال را می‌شمارد (بدون q و sort)', () => {
    expect(activeFilterCount(q({ q: 'کت', sort: 'new' }))).toBe(0);
    expect(activeFilterCount(q({ categories: ['coat', 'shirt'], priceBucket: '2-5', sizes: ['M'], colors: ['bone', 'ivory'], inStock: true }))).toBe(7);
  });
});

describe('matchesText', () => {
  it('کوئری خالی همه را قبول می‌کند', () => {
    expect(matchesText(productById.get('p01')!, '')).toBe(true);
    expect(matchesText(productById.get('p01')!, '   ')).toBe(true);
  });
  it('با نام فارسی جستجو می‌کند', () => {
    expect(matchesText(productById.get('p01')!, 'مانتو')).toBe(true);
    expect(matchesText(productById.get('p01')!, 'شلوار')).toBe(false);
  });
  it('با نام لاتین و SKU هم جستجو می‌کند', () => {
    expect(matchesText(productById.get('p01')!, 'rez')).toBe(true);
    expect(matchesText(productById.get('p01')!, 'EL-MA01')).toBe(true);
  });
  it('همه‌ی کلمات باید پیدا شوند (AND)', () => {
    expect(matchesText(productById.get('p01')!, 'مانتو کتان')).toBe(true);
    expect(matchesText(productById.get('p01')!, 'مانتو ابریشم')).toBe(false);
  });
  it('ي عربی و نیم‌فاصله را نرمال می‌کند', () => {
    expect(matchesText(productById.get('p01')!, 'مانتو كتان')).toBe(true);
  });
});

describe('filterProducts', () => {
  it('بدون فیلتر همه‌ی محصولات را برمی‌گرداند', () => {
    const r = filterProducts(q());
    expect(r.total).toBe(22);
    expect(r.items).toHaveLength(22);
  });
  it('فیلتر دسته‌بندی', () => {
    const r = filterProducts(q({ categories: ['coat'] }));
    expect(r.items.every((p) => p.category === 'coat')).toBe(true);
    expect(r.total).toBe(4);
  });
  it('فیلتر بازه‌ی قیمت بر اساس قیمت واحد (با تخفیف)', () => {
    const r = filterProducts(q({ priceBucket: 'u2' }));
    expect(r.items.every((p) => (p.discountPrice ?? p.price) < 2000000)).toBe(true);
    expect(r.items.map((p) => p.id)).toContain('p19'); // تی‌شرت ۹۸۰ هزار
  });
  it('فیلتر سایز فقط محصولات با موجودی در آن سایز را می‌دهد', () => {
    const r = filterProducts(q({ sizes: ['XL'] }));
    expect(r.items.every((p) => p.variants.some((v) => v.size === 'XL' && v.stock > 0))).toBe(true);
  });
  it('فیلتر رنگ', () => {
    const r = filterProducts(q({ colors: ['rust'] }));
    expect(r.items.length).toBeGreaterThan(0);
    expect(r.items.every((p) => p.variants.some((v) => v.color === 'rust' && v.stock > 0))).toBe(true);
  });
  it('فیلتر موجودی، محصول ناموجود را حذف می‌کند', () => {
    const r = filterProducts(q({ inStock: true }));
    expect(r.items.map((p) => p.id)).not.toContain('p09');
    expect(r.total).toBe(21);
  });
  it('فیلتر کالکشن', () => {
    const r = filterProducts(q(), 'autumn');
    expect(r.items.every((p) => p.collections.includes('autumn'))).toBe(true);
    expect(r.total).toBeGreaterThan(0);
  });
  it('مرتب‌سازی قیمت صعودی', () => {
    const r = filterProducts(q({ sort: 'price-asc' }));
    const prices = r.items.map((p) => p.discountPrice ?? p.price);
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });
  it('مرتب‌سازی قیمت نزولی', () => {
    const r = filterProducts(q({ sort: 'price-desc' }));
    const prices = r.items.map((p) => p.discountPrice ?? p.price);
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });
  it('مرتب‌سازی تخفیف: بیشترین درصد اول', () => {
    const r = filterProducts(q({ sort: 'discount' }));
    const pct = r.items.map((p) => (p.discountPrice ? Math.round((1 - p.discountPrice / p.price) * 100) : 0));
    expect(pct).toEqual([...pct].sort((a, b) => b - a));
  });
  it('مرتب‌سازی featured: منتخب‌ها اول', () => {
    const r = filterProducts(q({ sort: 'featured' }));
    const flags = r.items.map((p) => Number(p.featured));
    expect(flags).toEqual([...flags].sort((a, b) => b - a));
  });
  it('ترکیب جستجو و دسته‌بندی', () => {
    const r = filterProducts(q({ q: 'مانتو', categories: ['mantou'] }));
    expect(r.items.every((p) => p.category === 'mantou')).toBe(true);
    expect(r.total).toBe(3);
  });
  it('نتیجه‌ی خالی', () => {
    const r = filterProducts(q({ q: 'محصولی که وجود ندارد xyz' }));
    expect(r.total).toBe(0);
    expect(r.items).toHaveLength(0);
  });
  it('ترتیب اصلی products را تغییر نمی‌دهد', () => {
    const before = products.map((p) => p.id).join(',');
    filterProducts(q({ sort: 'price-asc' }));
    expect(products.map((p) => p.id).join(',')).toBe(before);
  });
});
