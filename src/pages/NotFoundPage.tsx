import { Link } from 'react-router-dom';
import { usePageMeta } from '@/hooks';

export default function NotFoundPage() {
  usePageMeta('صفحه پیدا نشد');
  return (
    <div className="container-x grid min-h-[70vh] place-items-center text-center">
      <div>
        <p className="font-serif text-[8rem] leading-none text-brown/40">404</p>
        <h1 className="t-section mt-2">این صفحه پیدا نشد</h1>
        <p className="t-body mt-3 text-mute">شاید نشانی تغییر کرده یا قطعه‌ای که دنبالش بودید دیگر موجود نیست.</p>
        <div className="mt-8 flex justify-center gap-3"><Link to="/" className="btn btn-solid">صفحهٔ اصلی</Link><Link to="/shop" className="btn btn-line">فروشگاه</Link></div>
      </div>
    </div>
  );
}
