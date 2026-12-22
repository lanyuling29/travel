import { useState } from 'react';
import { Mountain } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#235D4E]/15 via-[#E9F2EF] to-[#F1EFE9] text-[#235D4E] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Mountain className="h-7 w-7 opacity-70" strokeWidth={1.6} />
        {fallbackLabel && <span className="mt-2 text-xs font-medium opacity-80">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
