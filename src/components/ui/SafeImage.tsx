import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  /** Extra classes for the wrapper that holds the skeleton + image. */
  wrapperClassName?: string;
  /** Small decorative label shown inside the fallback tile. */
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

type Status = 'loading' | 'loaded' | 'error';

/**
 * An <img> that never leaves a broken icon on the page.
 *
 * Listing photos come from third-party URLs that expire, so the image
 * fades in over a shimmer placeholder and degrades to a branded tile
 * if it fails to load.
 */
export default function SafeImage({
  src,
  alt,
  className = '',
  wrapperClassName = '',
  fallbackLabel,
  loading = 'lazy',
}: SafeImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [status, setStatus] = useState<Status>(src ? 'loading' : 'error');

  useEffect(() => {
    setStatus(src ? 'loading' : 'error');
  }, [src]);

  // A cached image can finish decoding before React attaches onLoad, so the
  // event never fires and the image would stay faded out forever. Check the
  // element's own state once it is in the DOM.
  useLayoutEffect(() => {
    const node = imgRef.current;
    if (!node || !node.complete) return;
    setStatus(node.naturalWidth > 0 ? 'loaded' : 'error');
  }, [src, status]);

  return (
    <div className={`relative overflow-hidden bg-surface-container ${wrapperClassName}`}>
      {status === 'loading' && <div className="absolute inset-0 skeleton" aria-hidden="true" />}

      {status === 'error' ? (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-primary/12 via-surface-container to-secondary/12 text-on-surface-variant"
          aria-hidden="true"
        >
          <ImageOff className="w-6 h-6 opacity-60" />
          {fallbackLabel && (
            <span className="text-label-sm font-bold uppercase tracking-widest opacity-70 px-4 text-center line-clamp-2">
              {fallbackLabel}
            </span>
          )}
        </div>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={`${className} transition-opacity duration-500 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
