const nf = new Intl.NumberFormat('fa-IR');
const FA = '۰۱۲۳۴۵۶۷۸۹';

/** عدد یا رشته را به ارقام فارسی تبدیل می‌کند. */
export const toFa = (n: number | string): string =>
  typeof n === 'number' ? nf.format(n) : n.replace(/\d/g, (d) => FA[Number(d)] ?? d);

export const formatToman = (n: number): string => `${nf.format(n)} تومان`;

export const formatDate = (iso: string): string =>
  new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(iso));

/** ارقام فارسی و عربی را به لاتین برمی‌گرداند (برای اعتبارسنجی و جستجو). */
export const normalizeDigits = (s: string): string =>
  s.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

/** یکسان‌سازی حروف عربی/فارسی، حذف نیم‌فاصله و کوچک‌کردن حروف برای جستجو. */
export const normalizeText = (s: string): string =>
  normalizeDigits(s).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u200f\u200e]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

export const cx = (...a: Array<string | false | null | undefined>): string => a.filter(Boolean).join(' ');
export const sizeLabel = (s: string): string => (s === 'FREE' ? 'فری‌سایز' : s);
