import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { FireworksCanvas } from './FireworksCanvas';

interface UnlockTransitionProps {
  onComplete: () => void;
}

type Stage = '3' | '2' | '1' | 'boom' | 'fadeout';

export function UnlockTransition({ onComplete }: UnlockTransitionProps) {
  const [stage, setStage] = useState<Stage>('3');

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setStage('2'), 900),
      window.setTimeout(() => setStage('1'), 1800),
      window.setTimeout(() => setStage('boom'), 2700),
      window.setTimeout(() => setStage('fadeout'), 4500),
      window.setTimeout(() => onComplete(), 5100),
    ];
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [onComplete]);

  const isCounting = stage === '3' || stage === '2' || stage === '1';

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#080B1A] px-6 text-center transition-opacity duration-700 ${
        stage === 'fadeout' ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <button
        type="button"
        onClick={onComplete}
        aria-label="Go back"
        className="absolute left-5 top-5 z-20 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E8C98A]/50 bg-[#121026]/80 px-4 py-2 text-sm font-medium text-[#E8C98A] backdrop-blur-md transition-colors hover:bg-[#E8C98A] hover:text-[#141024] sm:left-8 sm:top-8"
      >
        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        <span>Back</span>
      </button>

      {/* Rich crimson-plum-gold radial aura pulsing behind everything */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ${
          isCounting
            ? 'bg-[radial-gradient(circle_at_50%_50%,rgba(160,34,48,0.28),rgba(33,22,56,0.72)_45%,#080B1A_82%)]'
            : 'bg-[radial-gradient(circle_at_50%_50%,rgba(232,201,138,0.26),rgba(148,34,48,0.24)_34%,rgba(33,22,56,0.68)_60%,#080B1A_88%)]'
        }`}
      />

      {/* Full-screen champagne fireworks burst right after 3, 2, 1 (no awkward envelope!) */}
      <FireworksCanvas active={!isCounting} intensity="celebration" />

      <div className="relative z-10 flex flex-col items-center">
        {isCounting ? (
          <div className="flex flex-col items-center">
            <p className="animate-fade-in-up text-xs font-medium tracking-[0.28em] text-[#E8C98A]/90 uppercase">
              A little surprise in...
            </p>
            <div className="relative mt-8 flex h-52 w-52 items-center justify-center sm:h-60 sm:w-60">
              {/* Expanding golden shockwave ring on every beat */}
              <span
                key={`ring-${stage}`}
                aria-hidden="true"
                className="animate-ring-expand-once absolute inset-4 rounded-full border border-[#E8C98A]/75"
              />
              <span
                key={`ring2-${stage}`}
                aria-hidden="true"
                style={{ animationDelay: '0.16s' }}
                className="animate-ring-expand-once absolute inset-8 rounded-full border border-[#F5E0B4]/45"
              />
              {/* Orbiting celestial dashed ring */}
              <span
                aria-hidden="true"
                className="animate-orbit-slow absolute inset-0 rounded-full border border-dashed border-[#E8C98A]/30"
              />
              <span
                aria-hidden="true"
                className="animate-gentle-glow absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(232,201,138,0.28),transparent_70%)] blur-2xl"
              />
              <span
                key={stage}
                className="animate-countdown-pop font-display tabular-nums text-[7rem] font-medium leading-none text-[#F8F5F0] drop-shadow-[0_0_32px_rgba(232,201,138,0.75)] sm:text-[8.5rem]"
              >
                {stage}
              </span>
            </div>
          </div>
        ) : (
          <div className="animate-reveal-zoom flex flex-col items-center">
            {/* Soft radiating star burst behind greeting */}
            <div className="relative mb-6 flex h-16 w-16 items-center justify-center">
              <span
                aria-hidden="true"
                className="animate-ring-expand absolute inset-0 rounded-full border border-[#E8C98A]/60"
              />
              <svg
                viewBox="0 0 64 64"
                aria-hidden="true"
                className="h-14 w-14 drop-shadow-[0_0_24px_rgba(232,201,138,0.95)]"
              >
                <path
                  d="M32 2 L37.6 26.4 L62 32 L37.6 37.6 L32 62 L26.4 37.6 L2 32 L26.4 26.4 Z"
                  fill="#FFF5D9"
                />
              </svg>
            </div>

            <p className="text-xs font-medium tracking-[0.3em] text-[#E8C98A] uppercase">
              January 1, 2027
              <span className="mx-2.5 text-[#E8C98A]/50" aria-hidden="true">
                ·
              </span>
              12:00 AM IST
            </p>

            <h2 className="font-display text-balance mt-5 text-[clamp(2.8rem,7vw,5.4rem)] font-medium leading-[1.04] text-[#F8F5F0] drop-shadow-[0_0_40px_rgba(232,201,138,0.35)]">
              Happy New Year, 2027
            </h2>

            <p className="font-handwritten mt-4 text-3xl text-[#E8C98A] sm:text-4xl">
              Here is something made just for you
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
