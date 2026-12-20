import { useState, type CSSProperties } from 'react';
import { media, smallest, srcset } from '../lib/media';

type Props = {
  name: string;
  alt: string;
  sizes: string;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
  /** Static view-transition-name (the case-study hero). */
  vt?: string;
  /** Marks this image as the source of an image-led transition; the name is assigned on click. */
  vtKey?: string;
};

/** AVIF with WebP fallback, explicit dimensions, and a visible text state if the file fails. */
export function Picture({ name, alt, sizes, eager, className, style, vt, vtKey }: Props) {
  const m = media(name);
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className={`pic-missing ${className ?? ''}`} style={{ aspectRatio: `${m.w} / ${m.h}`, ...style }} role="img" aria-label={alt}>
        <span>Image unavailable</span>
      </span>
    );
  }
  const fallback = smallest(m);
  return (
    <picture className={className} data-vt={vtKey} style={{ ...(vt ? { viewTransitionName: vt } : null), ...style }}>
      <source type="image/avif" srcSet={srcset(m, 'avif')} sizes={sizes} />
      <img
        src={'/' + fallback.src}
        srcSet={srcset(m, 'webp')}
        sizes={sizes}
        width={m.w}
        height={m.h}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : undefined}
        onError={() => setFailed(true)}
      />
    </picture>
  );
}
