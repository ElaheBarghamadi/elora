import { describe, expect, it } from 'vitest';
import { newsletterService } from './newsletterService';

describe('newsletterService (Mock)', () => {
  it('اشتراک جدید ok برمی‌گرداند', async () => {
    await expect(newsletterService.subscribe('a@example.com')).resolves.toBe('ok');
  });
  it('اشتراک تکراری duplicate برمی‌گرداند', async () => {
    await newsletterService.subscribe('b@example.com');
    await expect(newsletterService.subscribe('b@example.com')).resolves.toBe('duplicate');
  });
  it('مقایسه‌ی ایمیل case-insensitive است', async () => {
    await newsletterService.subscribe('C@Example.com');
    await expect(newsletterService.subscribe('c@example.com')).resolves.toBe('duplicate');
  });
  it('ایمیل error@ خطای سرور شبیه‌سازی می‌کند', async () => {
    await expect(newsletterService.subscribe('error@example.com')).rejects.toThrow('server');
  });
  it('ارسال پیام تماس موفق است', async () => {
    await expect(
      newsletterService.sendContact({ name: 'تست', email: 'a@b.com', subject: 'س', message: 'م' }),
    ).resolves.toBeUndefined();
  });
});
