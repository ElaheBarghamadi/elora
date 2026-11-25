import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '@/utils/format';

interface Props extends InputHTMLAttributes<HTMLInputElement> { label: string; error?: string; hint?: string; ltr?: boolean }
export function Field({ label, error, hint, ltr, className, ...rest }: Props) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="t-caption !text-ink">{label}</label>
      <input id={id} className={cx('field', ltr && 'text-left')} dir={ltr ? 'ltr' : undefined} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : hint ? `${id}-h` : undefined} {...rest} />
      {error ? <p id={`${id}-e`} role="alert" className="t-caption !text-clay">{error}</p> : hint ? <p id={`${id}-h`} className="t-caption">{hint}</p> : null}
    </div>
  );
}

export function SelectField({ label, error, children, className, ...rest }: { label: string; error?: string; children: ReactNode; className?: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="t-caption !text-ink">{label}</label>
      <select id={id} className="field" aria-invalid={!!error} {...rest}>{children}</select>
      {error ? <p role="alert" className="t-caption !text-clay">{error}</p> : null}
    </div>
  );
}
