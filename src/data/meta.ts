import type { CategoryKey, Collection, ColorKey } from '@/types';

export const CATEGORIES: { key: CategoryKey; label: string }[] = [
  { key: 'mantou', label: 'مانتو' }, { key: 'shirt', label: 'شومیز' }, { key: 'dress', label: 'پیراهن' },
  { key: 'trousers', label: 'شلوار' }, { key: 'coat', label: 'کت' }, { key: 'casual', label: 'لباس‌های روزمره' },
  { key: 'accessory', label: 'اکسسوری' },
];
export const categoryLabel = (k: CategoryKey): string => CATEGORIES.find((c) => c.key === k)?.label ?? k;

export const COLORS: Record<ColorKey, { name: string; hex: string }> = {
  bone: { name: 'استخوانی', hex: '#E4DACA' }, charcoal: { name: 'زغالی', hex: '#2F2C28' },
  taupe: { name: 'قهوه‌ای روشن', hex: '#8B7865' }, umber: { name: 'قهوه‌ای تیره', hex: '#4A3426' },
  sand: { name: 'شنی', hex: '#CDBFA8' }, rust: { name: 'آجری', hex: '#A65F43' }, ivory: { name: 'عاجی', hex: '#F1EBDF' },
};
export const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL'];

export const PRICE_BUCKETS = [
  { key: 'u2', label: 'تا ۲ میلیون تومان', min: 0, max: 2_000_000 },
  { key: '2-5', label: '۲ تا ۵ میلیون تومان', min: 2_000_000, max: 5_000_000 },
  { key: '5-8', label: '۵ تا ۸ میلیون تومان', min: 5_000_000, max: 8_000_000 },
  { key: '8p', label: 'بالای ۸ میلیون تومان', min: 8_000_000, max: Infinity },
];

export const SORTS = [
  { key: 'featured', label: 'منتخب الورا' }, { key: 'new', label: 'جدیدترین' },
  { key: 'price-asc', label: 'ارزان‌ترین' }, { key: 'price-desc', label: 'گران‌ترین' }, { key: 'discount', label: 'بیشترین تخفیف' },
] as const;

export const COLLECTIONS: Collection[] = [
  { slug: 'autumn', title: 'کالکشن پاییز', kicker: 'Autumn', image: '/images/editorial/collection-autumn.svg',
    description: 'پشم، توید و رنگ‌های خاک. قطعاتی گرم و ساختارمند برای روزهایی که هوا کم‌کم سنگین می‌شود.' },
  { slug: 'everyday', title: 'استایل روزمره', kicker: 'Everyday', image: '/images/editorial/collection-everyday.svg',
    description: 'کتان، پنبه و ژرسه؛ لباس‌هایی که از صبح تا شب همراهت هستند و هیچ‌وقت خودنمایی نمی‌کنند.' },
  { slug: 'minimal', title: 'انتخاب‌های مینیمال', kicker: 'Minimal', image: '/images/editorial/collection-minimal.svg',
    description: 'خط‌های تمیز، رنگ‌های آرام و جزئیاتی که فقط از نزدیک دیده می‌شوند.' },
];

export const SHIPPING_METHODS = [
  { key: 'post', label: 'پست پیشتاز', note: '۳ تا ۵ روز کاری به سراسر ایران', price: 120_000 },
  { key: 'courier', label: 'پیک تهران', note: 'تحویل ظرف ۲۴ ساعت (فقط تهران)', price: 190_000 },
] as const;
export const FREE_SHIPPING_FROM = 5_000_000;

export const SIZE_GUIDE = {
  head: ['سایز', 'دور سینه', 'دور کمر', 'دور باسن'],
  rows: [['XS', '۸۰–۸۴', '۶۱–۶۵', '۸۶–۹۰'], ['S', '۸۴–۸۸', '۶۵–۶۹', '۹۰–۹۴'], ['M', '۸۸–۹۲', '۶۹–۷۳', '۹۴–۹۸'],
    ['L', '۹۲–۹۸', '۷۳–۷۹', '۹۸–۱۰۴'], ['XL', '۹۸–۱۰۴', '۷۹–۸۵', '۱۰۴–۱۱۰']],
};
export const PROVINCES = ['تهران', 'البرز', 'اصفهان', 'فارس', 'خراسان رضوی', 'آذربایجان شرقی', 'گیلان', 'مازندران', 'کرمان', 'یزد'];
