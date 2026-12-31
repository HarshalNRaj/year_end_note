import { useState } from 'react';
import { Sparkles } from 'lucide-react';

interface PolaroidCardProps {
  name: string;
  photoUrl: string;
  caption?: string;
  rotation?: number;
  aspectClass?: string;
  objectPositionClass?: string;
  imageClassName?: string;
  onClick?: () => void;
  className?: string;
  eyebrow?: string;
}

export function PolaroidCard({
  name,
  photoUrl,
  caption = 'A special person in my 2026.',
  rotation = 0,
  aspectClass = 'aspect-[3/4]',
  objectPositionClass = 'object-[55%_39%]',
  imageClassName = '',
  onClick,
  className = '',
  eyebrow,
}: PolaroidCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showPhoto = Boolean(photoUrl) && !imgFailed;
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  const content = (
    <div
      style={{ transform: `rotate(${rotation}deg)` }}
      className={`polaroid-frame relative p-3 pb-7 transition-all duration-500 ease-out hover:rotate-0 hover:-translate-y-1.5 hover:shadow-[0_28px_60px_rgba(0,0,0,0.58),0_0_40px_rgba(232,201,138,0.22)] ${className}`}
    >
      <div className={`relative w-full ${aspectClass} overflow-hidden bg-[#17122B]`}>
        {showPhoto ? (
          <img
            src={photoUrl}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover ${objectPositionClass} transition-all duration-700 ease-out ${imageClassName}`}
          />
        ) : (
          <div className="relative flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_50%_30%,rgba(232,201,138,0.22),rgba(33,22,56,0.92)_68%,#0D1022_100%)] text-[#E8C98A]">
            <svg
              viewBox="0 0 120 120"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
            >
              <circle cx="60" cy="60" r="38" fill="none" stroke="currentColor" strokeWidth="0.6" />
              <circle cx="60" cy="60" r="49" fill="none" stroke="currentColor" strokeWidth="0.4" strokeDasharray="2 4" />
              <path d="M60 8 L60 112 M8 60 L112 60" stroke="currentColor" strokeWidth="0.3" opacity="0.5" />
            </svg>
            <span className="font-display relative text-5xl font-medium tracking-wider text-[#F4DFB4]">
              {initials || '★'}
            </span>
            <span className="relative mt-2 flex items-center gap-1.5 text-[11px] tracking-[0.22em] text-[#E8C98A]/75 uppercase">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Starlight Portrait
            </span>
          </div>
        )}
      </div>

      <div className="mt-3.5 text-center">
        {eyebrow && (
          <p className="mb-0.5 text-[10px] font-medium tracking-[0.2em] text-[#8E6A36] uppercase">
            {eyebrow}
          </p>
        )}
        <p className="font-display text-lg font-semibold leading-tight text-[#231B2D]">{name}</p>
        <p className="font-handwritten mt-0.5 text-lg leading-snug text-[#5B493D]">{caption}</p>
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="group block w-full cursor-pointer text-left focus-visible:outline-[#E8C98A]"
      >
        {content}
      </button>
    );
  }

  return <div className="group">{content}</div>;
}
