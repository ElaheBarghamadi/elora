import type { Address, User } from '@/types';
import { delay } from './client';
import { load, remove, save } from '@/utils/storage';

/**
 * ⚠️ سرویس احراز هویت *شبیه‌سازی‌شده* است (localStorage). در تولید باید با Django جایگزین شود:
 * کوکی‌های httpOnly + CSRF، نه ذخیرهٔ توکن یا رمز در مرورگر.
 */
interface StoredUser extends User { passwordHash: string }
const USERS = 'elora.mock.users';
const SESSION = 'elora.mock.session';
const ADDRS = 'elora.mock.addresses';

export class AuthError extends Error {}

async function hash(p: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`elora-mock:${p}`));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function users(): Promise<StoredUser[]> {
  const all = load<StoredUser[]>(USERS, []);
  if (!all.some((u) => u.id === 'u_demo')) {
    all.push({ id: 'u_demo', name: 'نیلوفر کاظمی', email: 'demo@elora.example', phone: '09120000000', passwordHash: await hash('Demo1234') });
    save(USERS, all);
  }
  return all;
}
const strip = ({ passwordHash: _p, ...u }: StoredUser): User => u;

export const authService = {
  async current(): Promise<User | null> {
    const id = load<string | null>(SESSION, null);
    if (!id) return null;
    const u = (await users()).find((x) => x.id === id);
    return u ? strip(u) : null;
  },
  async login(email: string, password: string): Promise<User> {
    await delay();
    const u = (await users()).find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
    if (!u || u.passwordHash !== (await hash(password))) throw new AuthError('ایمیل یا رمز عبور درست نیست.');
    save(SESSION, u.id);
    return strip(u);
  },
  async register(input: { name: string; email: string; phone: string; password: string }): Promise<User> {
    await delay();
    const all = await users();
    if (all.some((x) => x.email.toLowerCase() === input.email.trim().toLowerCase())) throw new AuthError('با این ایمیل قبلاً ثبت‌نام شده است.');
    const u: StoredUser = { id: `u_${Date.now()}`, name: input.name.trim(), email: input.email.trim(), phone: input.phone, passwordHash: await hash(input.password) };
    save(USERS, [...all, u]);
    save(SESSION, u.id);
    return strip(u);
  },
  async logout(): Promise<void> { remove(SESSION); },
  async requestPasswordReset(_email: string): Promise<void> { await delay(700); /* همیشه موفق: افشا نکردن وجود حساب */ },
  async updateProfile(id: string, patch: Pick<User, 'name' | 'phone' | 'email'>): Promise<User> {
    await delay(400);
    const all = await users();
    const next = all.map((u) => (u.id === id ? { ...u, ...patch } : u));
    save(USERS, next);
    return strip(next.find((u) => u.id === id) as StoredUser);
  },
  async listAddresses(userId: string): Promise<Address[]> {
    const all = load<Record<string, Address[]>>(ADDRS, {});
    return all[userId] ?? (userId === 'u_demo' ? [{ id: 'a1', title: 'خانه', receiver: 'نیلوفر کاظمی', phone: '09120000000', province: 'تهران', city: 'تهران', address: 'خیابان ولیعصر، کوچهٔ نیلوفر، پلاک ۱۲، واحد ۴', postalCode: '1967713511', isDefault: true }] : []);
  },
  async saveAddresses(userId: string, list: Address[]): Promise<void> {
    save(ADDRS, { ...load<Record<string, Address[]>>(ADDRS, {}), [userId]: list });
  },
};
