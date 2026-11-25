import { ALL_SIZES, CATEGORIES, COLORS, PRICE_BUCKETS } from '@/data/meta';
import { cx } from '@/utils/format';
import type { ColorKey } from '@/types';
import type { CatalogQuery } from './filter';

const toggle = (arr: string[], v: string): string[] => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return <fieldset className="border-b border-line py-6 first:pt-0"><legend className="t-micro mb-4 text-mute">{title}</legend>{children}</fieldset>;
}

export function FilterPanel({ query, onChange, hideCategories }: { query: CatalogQuery; onChange: (p: Partial<CatalogQuery>) => void; hideCategories?: boolean }) {
  return (
    <div>
      {!hideCategories && (
        <Group title="دسته‌بندی">
          <div className="space-y-2">{CATEGORIES.map((c) => (
            <label key={c.key} className="flex min-h-9 cursor-pointer items-center gap-3 text-[.95rem]">
              <input type="checkbox" className="h-4 w-4 accent-ink" checked={query.categories.includes(c.key)} onChange={() => onChange({ categories: toggle(query.categories, c.key), pages: 1 })} />{c.label}
            </label>))}</div>
        </Group>
      )}
      <Group title="قیمت">
        <div className="space-y-2">{PRICE_BUCKETS.map((b) => (
          <label key={b.key} className="flex min-h-9 cursor-pointer items-center gap-3 text-[.95rem]">
            <input type="radio" name="price" className="h-4 w-4 accent-ink" checked={query.priceBucket === b.key} onChange={() => onChange({ priceBucket: b.key, pages: 1 })} />{b.label}
          </label>))}
          {query.priceBucket && <button className="t-caption underline" onClick={() => onChange({ priceBucket: null })}>همهٔ قیمت‌ها</button>}</div>
      </Group>
      <Group title="سایز">
        <div className="flex flex-wrap gap-2">{ALL_SIZES.map((s) => (
          <button key={s} type="button" aria-pressed={query.sizes.includes(s)} onClick={() => onChange({ sizes: toggle(query.sizes, s), pages: 1 })}
            className={cx('ltr min-w-11 border px-3 py-2 text-sm transition', query.sizes.includes(s) ? 'border-ink bg-ink text-ivory' : 'border-line hover:border-ink')}>{s}</button>))}</div>
      </Group>
      <Group title="رنگ">
        <div className="flex flex-wrap gap-3">{(Object.keys(COLORS) as ColorKey[]).map((c) => (
          <button key={c} type="button" aria-pressed={query.colors.includes(c)} aria-label={COLORS[c].name} title={COLORS[c].name} onClick={() => onChange({ colors: toggle(query.colors, c), pages: 1 })}
            className={cx('relative h-9 w-9 rounded-full border transition', query.colors.includes(c) ? 'border-ink ring-1 ring-ink ring-offset-2 ring-offset-ivory' : 'border-line')}>
            <span className="absolute inset-[3px] rounded-full" style={{ background: COLORS[c].hex }} /></button>))}</div>
      </Group>
      <Group title="موجودی">
        <label className="flex min-h-9 cursor-pointer items-center gap-3 text-[.95rem]">
          <input type="checkbox" className="h-4 w-4 accent-ink" checked={query.inStock} onChange={() => onChange({ inStock: !query.inStock, pages: 1 })} />فقط کالاهای موجود
        </label>
      </Group>
    </div>
  );
}
