import { describe, expect, it } from 'vitest';
import { discountPercent, isSoldOut, productById, productBySlug, products, totalStock, unitPrice, variantOf } from './catalog';

describe('کاتالوگ', () => {
  it('۲۲ محصول دارد و شناسه‌ها یکتا هستند', () => {
    expect(products).toHaveLength(22);
    expect(new Set(products.map((p) => p.id)).size).toBe(22);
    expect(new Set(products.map((p) => p.slug)).size).toBe(22);
  });
  it('productById و productBySlug درست کار می‌کنند', () => {
    expect(productById.get('p01')?.slug).toBe('rez-linen-mantou');
    expect(productBySlug.get('arman-wool-coat')?.id).toBe('p13');
    expect(productById.get('ناموجود')).toBeUndefined();
  });
  it('هر محصول حداقل یک واریانت دارد و SKU واریانت‌ها یکتا هستند', () => {
    for (const p of products) {
      expect(p.variants.length).toBeGreaterThan(0);
      const skus = p.variants.map((v) => v.sku);
      expect(new Set(skus).size).toBe(skus.length);
    }
  });
  it('تصاویر هر محصول وجود دارند', () => {
    for (const p of products) {
      expect(p.images.length).toBeGreaterThan(0);
    }
  });
});

describe('unitPrice / discountPercent', () => {
  it('بدون تخفیف، قیمت اصلی را برمی‌گرداند', () => {
    const p = productById.get('p01')!;
    expect(unitPrice(p)).toBe(4890000);
    expect(discountPercent(p)).toBe(0);
  });
  it('با تخفیف، قیمت تخفیف‌خورده و درصد درست است', () => {
    const p = productById.get('p02')!;
    expect(unitPrice(p)).toBe(4790000);
    expect(discountPercent(p)).toBe(Math.round((1 - 4790000 / 5650000) * 100));
  });
});

describe('variantOf / isSoldOut / totalStock', () => {
  it('واریانت را با رنگ و سایز پیدا می‌کند', () => {
    const p = productById.get('p01')!;
    const v = variantOf(p, 'bone', 'M');
    expect(v?.stock).toBe(5);
    expect(v?.sku).toBe('EL-MA01-BO-M');
    expect(variantOf(p, 'rust', 'M')).toBeUndefined();
  });
  it('محصول کاملاً ناموجود را تشخیص می‌دهد', () => {
    expect(isSoldOut(productById.get('p09')!)).toBe(true);
    expect(isSoldOut(productById.get('p01')!)).toBe(false);
  });
  it('مجموع موجودی همه‌ی واریانت‌ها را حساب می‌کند', () => {
    const p = productById.get('p01')!;
    expect(totalStock(p)).toBe(p.variants.reduce((n, v) => n + v.stock, 0));
    expect(totalStock(productById.get('p09')!)).toBe(0);
  });
});
