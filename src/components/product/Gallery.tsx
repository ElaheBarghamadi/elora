import { useRef, useState } from 'react';
import { Img } from '@/components/ui/Img';
import { toFa, cx } from '@/utils/format';

function ZoomImage({ src, alt, priority }: { src: string; alt: string; priority?: boolean }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  return (
    <div className="group relative aspect-[4/5] cursor-zoom-in overflow-hidden bg-bone"
      onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(); setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
      onPointerLeave={() => setPos(null)}>
      <Img src={src} alt={alt} width={800} height={1000} priority={priority} className="h-full w-full object-cover transition-transform duration-300 ease-out"
        style={pos ? { transform: 'scale(2)', transformOrigin: `${pos.x}% ${pos.y}%` } : undefined} />
    </div>
  );
}

/** دسکتاپ: چیدمان ادیتوریال (بزرگ + جزئیات)؛ موبایل: اسلایدر قابل کشیدن با scroll-snap. */
export function Gallery({ images, name }: { images: string[]; name: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const slides = [images[0], images[1], images[0]];
  return (
    <>
      <div className="hidden gap-3 md:grid md:grid-cols-2">
        <div className="col-span-2"><ZoomImage src={images[0]} alt={`${name} — نمای کامل`} priority /></div>
        <ZoomImage src={images[1]} alt={`${name} — جزئیات`} />
        <div className="aspect-[4/5] overflow-hidden bg-bone"><Img src={images[0]} alt={`${name} — نمای نزدیک`} width={800} height={1000} className="h-full w-full scale-[1.9] object-cover object-[50%_20%]" /></div>
      </div>
      <div className="md:hidden">
        <div ref={track} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto" onScroll={(e) => { const el = e.currentTarget; setIdx(Math.round(Math.abs(el.scrollLeft) / el.clientWidth)); }}>
          {slides.map((s, i) => (
            <div key={i} className="aspect-[4/5] w-full shrink-0 snap-center bg-bone"><Img src={s} alt={`${name} — تصویر ${toFa(i + 1)}`} width={800} height={1000} priority={i === 0} className={cx('h-full w-full object-cover', i === 2 && 'scale-[1.9] object-[50%_20%]')} /></div>
          ))}
        </div>
        <div className="mt-3 flex justify-center gap-2" aria-hidden>{slides.map((_, i) => <span key={i} className={cx('h-1 transition-all duration-500', i === idx ? 'w-8 bg-ink' : 'w-3 bg-line')} />)}</div>
      </div>
    </>
  );
}
