import { useState } from 'react';
import { getCategoryFallbackImage } from '../../utils/imageFallback';

export default function SafeImage({
  src,
  alt = '',
  department = '',
  subcategory = '',
  fallbackSrc = '',
  className = '',
  ...props
}) {
  const resolvedFallback =
    fallbackSrc || getCategoryFallbackImage(department, subcategory);
  const [failedSrc, setFailedSrc] = useState(null);

  const effectiveSrc = !src || failedSrc === src ? resolvedFallback : src;

  return (
    <img
      src={effectiveSrc}
      alt={alt}
      className={className}
      onError={(e) => {
        if (src && failedSrc !== src) {
          setFailedSrc(src);
        } else if (e.currentTarget.src && !e.currentTarget.src.endsWith(resolvedFallback)) {
          e.currentTarget.src = resolvedFallback;
        }
      }}
      {...props}
    />
  );
}
