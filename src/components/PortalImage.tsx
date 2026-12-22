import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface PortalImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function PortalImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: PortalImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-indigo-50 text-indigo-700 ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="h-7 w-7 opacity-70" />
        {fallbackTitle && (
          <span className="mt-2 px-3 text-center text-xs font-medium text-indigo-900">
            {fallbackTitle}
          </span>
        )}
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
    />
  );
}
