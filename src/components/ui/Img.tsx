import type { ImgHTMLAttributes } from 'react';

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src: string; alt: string; width: number; height: number; priority?: boolean;
}
/** تصویر با ابعاد ثابت (بدون CLS)، بارگذاری تنبل و اولویت‌دهی برای تصاویر بالای صفحه. */
export function Img({ src, alt, width, height, priority = false, className, ...rest }: Props) {
  return (
    <img src={src} alt={alt} width={width} height={height} className={className}
      loading={priority ? 'eager' : 'lazy'} decoding={priority ? 'sync' : 'async'} {...(priority ? ({ fetchpriority: 'high' } as object) : {})} {...rest} />
  );
}
