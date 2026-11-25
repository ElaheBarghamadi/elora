import { describe, expect, it } from 'vitest';
import { authService, AuthError } from './authService';

describe('authService (Mock)', () => {
  it('کاربر دمو با رمز درست وارد می‌شود', async () => {
    const u = await authService.login('demo@elora.example', 'Demo1234');
    expect(u.email).toBe('demo@elora.example');
    expect(u.id).toBe('u_demo');
    expect(u).not.toHaveProperty('passwordHash');
  });
  it('با رمز اشتباه خطا می‌دهد', async () => {
    await expect(authService.login('demo@elora.example', 'wrong')).rejects.toThrow(AuthError);
  });
  it('با ایمیل ناموجود خطا می‌دهد', async () => {
    await expect(authService.login('nobody@example.com', 'Demo1234')).rejects.toThrow(AuthError);
  });
  it('ثبت‌نام کاربر جدید و ورود خودکار', async () => {
    const u = await authService.register({ name: 'تست', email: 'test@example.com', phone: '09120000001', password: 'Pass1234' });
    expect(u.name).toBe('تست');
    const current = await authService.current();
    expect(current?.email).toBe('test@example.com');
  });
  it('ثبت‌نام با ایمیل تکراری خطا می‌دهد', async () => {
    await authService.register({ name: 'تست', email: 'dup@example.com', phone: '09120000002', password: 'Pass1234' });
    await expect(
      authService.register({ name: 'تست۲', email: 'DUP@example.com', phone: '09120000003', password: 'Pass1234' }),
    ).rejects.toThrow(AuthError);
  });
  it('پس از logout، current برابر null است', async () => {
    await authService.login('demo@elora.example', 'Demo1234');
    await authService.logout();
    expect(await authService.current()).toBeNull();
  });
  it('درخواست بازیابی رمز همیشه موفق است (حتی برای ایمیل ناموجود)', async () => {
    await expect(authService.requestPasswordReset('nobody@example.com')).resolves.toBeUndefined();
  });
  it('به‌روزرسانی پروفایل', async () => {
    const u = await authService.register({ name: 'قدیمی', email: 'upd@example.com', phone: '09120000004', password: 'Pass1234' });
    const updated = await authService.updateProfile(u.id, { name: 'جدید', phone: '09120000005', email: 'upd@example.com' });
    expect(updated.name).toBe('جدید');
    expect(updated.phone).toBe('09120000005');
  });
  it('لیست آدرس‌های کاربر دمو یک آدرس پیش‌فرض دارد', async () => {
    const addrs = await authService.listAddresses('u_demo');
    expect(addrs).toHaveLength(1);
    expect(addrs[0].isDefault).toBe(true);
  });
  it('ذخیره و خواندن آدرس‌ها', async () => {
    await authService.saveAddresses('u_x', [
      { id: 'a1', title: 'خانه', receiver: 'تست', phone: '0912', province: 'تهران', city: 'تهران', address: 'x', postalCode: '123', isDefault: true },
    ]);
    const addrs = await authService.listAddresses('u_x');
    expect(addrs).toHaveLength(1);
    expect(addrs[0].city).toBe('تهران');
  });
});
