import { delay } from './client';
import { load, save } from '@/utils/storage';

const KEY = 'elora.mock.newsletter';
export const newsletterService = {
  /** Mock: ایمیل‌هایی که با «error@» شروع شوند خطای سرور را شبیه‌سازی می‌کنند. */
  async subscribe(email: string): Promise<'ok' | 'duplicate'> {
    await delay(800);
    if (email.toLowerCase().startsWith('error@')) throw new Error('server');
    const all = load<string[]>(KEY, []);
    if (all.includes(email.toLowerCase())) return 'duplicate';
    save(KEY, [...all, email.toLowerCase()]);
    return 'ok';
  },
  async sendContact(_m: { name: string; email: string; subject: string; message: string }): Promise<void> { await delay(900); },
};
