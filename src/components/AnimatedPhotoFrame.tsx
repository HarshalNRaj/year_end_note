import { useEffect, useRef, useState } from 'react';
import { PolaroidCard } from './PolaroidCard';

interface AnimatedPhotoFrameProps {
  eyebrow?: string;
  name: string;
  photoUrl: string;
  caption: string;
  rotation?: number;
  objectPositionClass?: string;
  delayMs?: number;
  direction?: 'left' | 'right';
  floatClass?: string;
  immediate?: boolean;
}

export function AnimatedPhotoFrame({
  eyebrow,
  name,
  photoUrl,
  caption,
  rotation = 0,
  objectPositionClass = 'object-[50%_20%]',
  delayMs = 0,
  direction = 'left',
  floatClass = 'animate-float-slow',
  immediate = false,
}: AnimatedPhotoFrameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(immediate);

  useEffect(() => {
    if (immediate) {
      setVisible(true);
      return;
    }
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  return (
    <div ref={containerRef} className="relative">
      {/* Golden halo glow & expanding burst rings on reveal */}
      {visible && (
        <>
          <div
            aria-hidden="true"
            style={{ animationDelay: `${delayMs}ms` }}
            className="animate-photo-ring-burst pointer-events-none absolute -inset-3 rounded-xl border border-[#E8C98A]/65"
          />
          <div
            aria-hidden="true"
            style={{ animationDelay: `${delayMs + 180}ms` }}
            className="animate-photo-ring-burst pointer-events-none absolute -inset-6 rounded-xl border border-[#E8C98A]/35"
          />
          <div
            aria-hidden="true"
            className="animate-gentle-glow pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(186,44,54,0.26),rgba(232,201,138,0.16)_52%,transparent_76%)] blur-2xl"
          />

          {/* Twinkling corner star sparkles */}
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            style={{ animationDelay: `${delayMs + 260}ms` }}
            className="animate-twinkle-corner pointer-events-none absolute -left-3 -top-3 z-20 h-6 w-6 text-[#FFF4D1] drop-shadow-[0_0_10px_rgba(232,201,138,0.95)]"
          >
            <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            style={{ animationDelay: `${delayMs + 980}ms` }}
            className="animate-twinkle-corner pointer-events-none absolute -right-3 top-6 z-20 h-5 w-5 text-[#E8C98A] drop-shadow-[0_0_8px_rgba(232,201,138,0.9)]"
          >
            <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
          </svg>
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            style={{ animationDelay: `${delayMs + 1650}ms` }}
            className="animate-twinkle-corner pointer-events-none absolute -bottom-2 -right-2 z-20 h-6 w-6 text-[#FFF4D1] drop-shadow-[0_0_10px_rgba(232,201,138,0.95)]"
          >
            <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" fill="currentColor" />
          </svg>

          {/* Drifting golden dust motes rising off each print */}
          <span
            aria-hidden="true"
            style={{ animationDelay: `${delayMs + 400}ms` }}
            className="animate-sparkle-float-up pointer-events-none absolute left-[18%] top-[20%] z-20 h-1.5 w-1.5 rounded-full bg-[#FFF3D1] shadow-[0_0_8px_#E8C98A]"
          />
          <span
            aria-hidden="true"
            style={{ animationDelay: `${delayMs + 1150}ms` }}
            className="animate-sparkle-float-up pointer-events-none absolute right-[22%] top-[35%] z-20 h-2 w-2 rounded-full bg-[#E8C98A] shadow-[0_0_10px_#E8C98A]"
          />
        </>
      )}

      {/* Cinematic developing Polaroid entrance + continuous float */}
      <div
        style={{ animationDelay: `${delayMs}ms` }}
        className={
          visible
            ? direction === 'left'
              ? 'animate-polaroid-develop'
              : 'animate-polaroid-develop-right'
            : 'opacity-0'
        }
      >
        <div className={visible ? floatClass : ''}>
          <div className="photo-shimmer relative overflow-hidden">
            <PolaroidCard
              eyebrow={eyebrow}
              name={name}
              photoUrl={photoUrl}
              caption={caption}
              rotation={rotation}
              objectPositionClass={objectPositionClass}
              imageClassName="group-hover:scale-[1.06]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
