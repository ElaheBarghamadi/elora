import { describe, expect, it } from 'vitest';
import { cx, formatDate, formatToman, normalizeDigits, normalizeText, sizeLabel, toFa } from './format';

describe('toFa', () => {
  it('عدد را به ارقام فارسی تبدیل می‌کند', () => {
    expect(toFa(1234)).toBe('۱٬۲۳۴');
    expect(toFa(0)).toBe('۰');
  });
  it('رشته‌ی دارای رقم را تبدیل می‌کند و بقیه را دست نمی‌زند', () => {
    expect(toFa('EL-123')).toBe('EL-۱۲۳');
  });
});

describe('formatToman', () => {
  it('عدد را با واحد تومان فرمت می‌کند', () => {
    expect(formatToman(4890000)).toBe('۴٬۸۹۰٬۰۰۰ تومان');
  });
});

describe('formatDate', () => {
  it('تاریخ ISO را به تاریخ شمسی فارسی تبدیل می‌کند', () => {
    const out = formatDate('2026-10-04T09:30:00.000Z');
    expect(out).toContain('۱۴۰۵');
  });
});

describe('normalizeDigits', () => {
  it('ارقام فارسی و عربی را به لاتین برمی‌گرداند', () => {
    expect(normalizeDigits('۱۲۳۴۵۶۷۸۹۰')).toBe('1234567890');
    expect(normalizeDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
  });
  it('حروف غیرعددی را تغییر نمی‌دهد', () => {
    expect(normalizeDigits('EL-۱۲۳')).toBe('EL-123');
  });
});

describe('normalizeText', () => {
  it('ي و ك عربی را به ی و ک فارسی تبدیل می‌کند', () => {
    expect(normalizeText('ي ك')).toBe('ی ک');
  });
  it('نیم‌فاصله را به فاصله تبدیل می‌کند', () => {
    expect(normalizeText('می‌خواهم')).toBe('می خواهم');
  });
  it('فاصله‌های اضافه را حذف و حروف را کوچک می‌کند', () => {
    expect(normalizeText('  ELORA   Shop ')).toBe('elora shop');
  });
  it('ارقام فارسی را هم نرمال می‌کند', () => {
    expect(normalizeText('سایز ۴۲')).toBe('سایز 42');
  });
});

describe('cx', () => {
  it('مقادیر falsy را حذف می‌کند', () => {
    expect(cx('a', false, 'b', null, undefined, 'c')).toBe('a b c');
  });
});

describe('sizeLabel', () => {
  it('FREE را به فری‌سایز تبدیل می‌کند', () => {
    expect(sizeLabel('FREE')).toBe('فری‌سایز');
    expect(sizeLabel('M')).toBe('M');
  });
});
