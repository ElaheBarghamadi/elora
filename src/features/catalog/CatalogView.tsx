import { Fragment, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { ProductCard } from '@/components/product/ProductCard';
import { Dialog } from '@/components/ui/Dialog';
import { Reveal } from '@/components/ui/Reveal';
import { FilterPanel } from './FilterPanel';
import { activeFilterCount, PAGE_SIZE, parseQuery, serializeQuery, type CatalogQuery, type SortKey } from './filter';
import { productService } from '@/services/productService';
import { useCatalog, useDebounced } from '@/hooks';
import { SORTS, categoryLabel } from '@/data/meta';
import { toFa } from '@/utils/format';
import type { CategoryKey } from '@/types';

export function CatalogView({ collection = null }: { collection?: string | null }) {
  const [sp, setSp] = useSearchParams();
  const query = parseQuery(sp);
  const [text, setText] = useState(query.q);
  const debounced = useDebounced(text, 280);
  const [drawer, setDrawer] = useState(false);

  const update = (patch: Partial<CatalogQuery>, replace = false) => setSp(serializeQuery({ ...query, ...patch }), { replace });
  useEffect(() => { if (debounced !== query.q) update({ q: debounced, pages: 1 }, true); /* eslint-disable-next-line */ }, [debounced]);
  useEffect(() => { setText(query.q); /* همگام با ناوبری مرورگر */ /* eslint-disable-next-line */ }, [sp.get('q')]);

  const { items, total, loading } = useCatalog({ ...query, collection }, () => productService.list(query, collection));
  const shown = items.slice(0, query.pages * PAGE_SIZE);
  const active = activeFilterCount(query) + (query.q ? 1 : 0);
  const clear = () => { setText(''); setSp(new URLSearchParams(query.sort !== 'featured' ? { sort: query.sort } : {})); };

  const sortSelect = (
    <select aria-label="مرتب‌سازی" value={query.sort} onChange={(e) => update({ sort: e.target.value as SortKey, pages: 1 })} className="border-b border-ink bg-transparent py-2 pe-6 text-sm">
      {SORTS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
    </select>
  );

  return (
    <div className="container-x py-10 lg:grid lg:grid-cols-[250px_1fr] lg:gap-14">
      <aside className="hidden lg:block" aria-label="فیلترها"><div className="sticky top-24"><FilterPanel query={query} onChange={(p) => update(p)} /></div></aside>
      <div>
        <div className="flex flex-wrap items-center gap-4 border-b border-line pb-5">
          <div className="relative min-w-[200px] flex-1 lg:max-w-sm">
            <Search size={16} strokeWidth={1.4} className="pointer-events-none absolute start-0 top-1/2 -translate-y-1/2 text-mute" aria-hidden />
            <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="جستجو در محصولات" aria-label="جستجو در محصولات" className="field !min-h-11 ps-7" />
          </div>
          <p className="t-caption" role="status">{toFa(total)} محصول</p>
          <div className="ms-auto flex items-center gap-4">
            <button className="btn btn-line !min-h-11 !px-4 lg:hidden" onClick={() => setDrawer(true)}><SlidersHorizontal size={16} strokeWidth={1.4} />فیلترها{active > 0 && ` (${toFa(active)})`}</button>
            {sortSelect}
          </div>
        </div>
        {active > 0 && (
          <div className="flex flex-wrap items-center gap-2 py-4">
            {query.categories.map((c) => <button key={c} className="flex items-center gap-1 border border-line px-3 py-1 text-sm" onClick={() => update({ categories: query.categories.filter((x) => x !== c) })}>{categoryLabel(c as CategoryKey)}<X size={12} /></button>)}
            <button className="link-u text-sm text-mute" onClick={clear}>پاک کردن همهٔ فیلترها</button>
          </div>
        )}
        {loading ? (
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 xl:grid-cols-3">{Array.from({ length: 6 }, (_, i) => <div key={i}><div className="skeleton aspect-[4/5]" /><div className="skeleton mt-3 h-4 w-2/3" /></div>)}</div>
        ) : total === 0 ? (
          <div className="grid place-items-center py-28 text-center">
            <div><p className="t-section">محصولی پیدا نشد</p><p className="t-body mt-3 text-mute">فیلترها را کم کنید یا عبارت دیگری را جستجو کنید.</p>
              <button className="btn btn-solid mt-8" onClick={clear}>پاک کردن فیلترها</button></div>
          </div>
        ) : (
          <>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 md:gap-x-6 xl:grid-cols-3">
              {shown.map((p, i) => (
                <Fragment key={p.id}>
                  <Reveal as="li" y={20}><ProductCard product={p} priority={i < 3} /></Reveal>
                  {i === 5 && shown.length > 6 && (
                    <li key="quote" className="col-span-2 grid place-items-center bg-bone px-6 py-14 text-center xl:col-span-3">
                      <p className="t-section max-w-xl">هر قطعه، یک انتخاب است؛ <br className="hidden md:block" />نه یک روند.</p>
                    </li>
                  )}
                </Fragment>
              ))}
            </ul>
            <div className="mt-16 text-center">
              <p className="t-caption">{toFa(shown.length)} از {toFa(total)} محصول</p>
              {shown.length < total && <button className="btn btn-line mt-4" onClick={() => update({ pages: query.pages + 1 })}>نمایش بیشتر</button>}
            </div>
          </>
        )}
      </div>
      <AnimatePresence>
        {drawer && (
          <Dialog placement="right" label="فیلترها" onClose={() => setDrawer(false)}>
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between border-b border-line px-6 py-5"><h2 className="t-sub">فیلترها</h2><button onClick={() => setDrawer(false)} aria-label="بستن" className="-m-2 p-2"><X size={20} strokeWidth={1.4} /></button></div>
              <div className="flex-1 overflow-y-auto px-6 py-6"><FilterPanel query={query} onChange={(p) => update(p)} hideCategories={false} /></div>
              <div className="flex gap-3 border-t border-line p-4">
                <button className="btn btn-line flex-1" onClick={clear}>پاک کردن</button>
                <button className="btn btn-solid flex-1" onClick={() => setDrawer(false)}>نمایش {toFa(total)} محصول</button>
              </div>
            </div>
          </Dialog>
        )}
      </AnimatePresence>
    </div>
  );
}

