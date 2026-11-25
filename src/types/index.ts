export type CategoryKey = 'mantou' | 'shirt' | 'dress' | 'trousers' | 'coat' | 'casual' | 'accessory';
export type ColorKey = 'bone' | 'charcoal' | 'taupe' | 'umber' | 'sand' | 'rust' | 'ivory';

export interface Variant { color: ColorKey; size: string; stock: number; sku: string }
export interface Product {
  id: string; slug: string; name: string; latinName: string; sku: string;
  category: CategoryKey; price: number; discountPrice?: number;
  colors: ColorKey[]; sizes: string[]; variants: Variant[]; images: string[];
  description: string; material: string; care: string[];
  featured: boolean; isNew: boolean; collections: string[];
}
export interface Collection { slug: string; title: string; kicker: string; description: string; image: string }
export interface ArticleBlock { type: 'p' | 'h' | 'quote'; text: string }
export interface Article {
  slug: string; title: string; category: string; excerpt: string; image: string;
  date: string; readingMinutes: number; body: ArticleBlock[];
}
export interface CartLine { key: string; productId: string; color: ColorKey; size: string; qty: number }
export interface User { id: string; name: string; email: string; phone: string }
export interface Address {
  id: string; title: string; receiver: string; phone: string; province: string;
  city: string; address: string; postalCode: string; isDefault: boolean;
}
export interface OrderItem { productId: string; name: string; color: ColorKey; size: string; qty: number; unitPrice: number; image: string }
export type OrderStatus = 'processing' | 'shipped' | 'delivered';
export interface Order {
  id: string; code: string; createdAt: string; status: OrderStatus; paymentNote: string;
  paymentRef?: string; cardLast4?: string; shippingMethod?: string; postalTracking?: string;
  items: OrderItem[]; subtotal: number; discount: number; shipping: number; total: number; addressText: string;
}
