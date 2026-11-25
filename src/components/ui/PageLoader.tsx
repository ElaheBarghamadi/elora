import { Logo } from '@/components/ui/Logo';

export function PageLoader() {
  return (
    <div className="container-x flex min-h-[65vh] flex-col items-center justify-center py-20" role="status" aria-live="polite" aria-label="در حال بارگذاری صفحه">
      <div className="flex flex-col items-center gap-5">
        <Logo />
        <div className="h-[2px] w-40 overflow-hidden bg-line">
          <div className="h-full w-1/2 animate-[loading-bar_1.4s_ease-in-out_infinite] bg-ink" />
        </div>
        <p className="t-caption text-mute">در حال آماده‌سازی…</p>
      </div>

      <div className="mt-14 grid w-full max-w-4xl grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`space-y-3 ${i === 2 ? 'hidden sm:block' : ''}`}>
            <div className="skeleton aspect-[4/5] w-full" />
            <div className="skeleton h-3.5 w-2/3" />
            <div className="skeleton h-3 w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}
