import { useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { Dialog } from '@/components/ui/Dialog';
import { Img } from '@/components/ui/Img';
import { Price } from '@/components/ui/Price';
import { productService } from '@/services/productService';
import { products, unitPrice } from '@/data/catalog';
import { useDebounced } from '@/hooks';
import { useUiStore } from '@/store/uiStore';
import type { Product } from '@/types';

const SUGGESTIONS = ['مانتو', 'کتان', 'کت پشمی', 'شلوار', 'ابریشم', 'چرم'];

function Body({ onClose }: { onClose: () => void }) {
  const [text, setText] = useState('');
  const q = useDebounced(text, 220);
  const [results, setResults] = useState<Product[] | null>(null);
  const nav = useNavigate();
  useEffect(() => {
    let live = true;
    if (!q.trim()) { setResults(null); return; }
    productService.search(q, 6).then((r) => live && setResults(r));
    return () => { live = false; };
  }, [q]);
  const go = (term: string) => { onClose(); nav(`/shop?q=${encodeURIComponent(term)}`); };
  const popular = products.filter((p) => p.featured).slice(0, 4);
  const list = results ?? popular;
  return (
    <div className="container-x pb-10">
      <form role="search" className="flex items-center gap-3 border-b border-ink py-4" onSubmit={(e) => { e.preventDefault(); if (text.trim()) go(text.trim()); }}>
        <Search size={22} strokeWidth={1.3} aria-hidden />
        <input data-autofocus type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="جستجو در الورا…" aria-label="جستجو" className="flex-1 bg-transparent py-2 text-xl outline-none placeholder:text-mute" />
        <button type="button" onClick={onClose} aria-label="بستن جستجو" className="grid h-11 w-11 place-items-center"><X size={22} strokeWidth={1.3} /></button>
      </form>
      {!results && (
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="t-caption">پیشنهادها:</span>
          {SUGGESTIONS.map((s) => <button key={s} onClick={() => go(s)} className="border border-line px-4 py-1.5 text-sm transition hover:border-ink">{s}</button>)}
        </div>
      )}
      <p className="t-micro mt-8 text-mute">{results ? 'نتایج' : 'محبوب‌ترین‌ها'}</p>
      {results && results.length === 0 ? (
        <p className="t-body mt-6 text-mute">نتیجه‌ای برای «{q}» پیدا نشد. عبارت دیگری را امتحان کنید یا <Link to="/shop" onClick={onClose} className="underline">همهٔ محصولات</Link> را ببینید.</p>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-4 lg:grid-cols-6">
          {list.map((p) => (
            <li key={p.id}>
              <Link to={`/product/${p.slug}`} onClick={onClose} className="group block">
                <div className="aspect-[4/5] overflow-hidden bg-bone"><Img src={p.images[0]} alt="" width={800} height={1000} className="h-full w-full object-cover transition duration-700 ease-elora group-hover:scale-105" /></div>
                <p className="t-product mt-2 line-clamp-1">{p.name}</p><Price value={unitPrice(p)} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {results && results.length > 0 && <button onClick={() => go(q)} className="link-u mt-8 text-sm">مشاهدهٔ همهٔ نتایج «{q}»</button>}
    </div>
  );
}

export function SearchOverlay() {
  const open = useUiStore((s) => s.searchOpen);
  const set = useUiStore((s) => s.setSearch);
  return <AnimatePresence>{open && <Dialog placement="top" label="جستجو" onClose={() => set(false)} className="max-h-[90vh] overflow-y-auto"><Body onClose={() => set(false)} /></Dialog>}</AnimatePresence>;
}
