import { ArrowLeft, Lock } from 'lucide-react';
import { HERO_SKY_IMAGE } from '../data/constants';
import { StarfieldCanvas } from './StarfieldCanvas';

interface LockedLandingProps {
  remainingMs: number;
  onOpenNow: () => void;
}

function splitDuration(ms: number) {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return { days, hours, minutes, seconds };
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function LockedLanding({ remainingMs, onOpenNow }: LockedLandingProps) {
  const { days, hours, minutes, seconds } = splitDuration(remainingMs);
  const isFinalMinute = remainingMs > 0 && remainingMs <= 60_000;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#080B1A] text-[#F8F5F0]">
      <img
        src={HERO_SKY_IMAGE}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_20%,rgba(33,22,56,0.58)_0%,rgba(8,11,26,0.88)_65%,#080B1A_100%)]"
      />
      <StarfieldCanvas density={165} />

      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-10 sm:py-6">
        <button
          type="button"
          onClick={onOpenNow}
          aria-label="Go back to surprise"
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E8C98A]/55 bg-[#E8C98A]/14 text-[#E8C98A] shadow-[0_0_16px_rgba(232,201,138,0.18)] transition-colors hover:bg-[#E8C98A] hover:text-[#141024]"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="font-display whitespace-nowrap text-xl font-medium tracking-wide text-[#F8F5F0] sm:text-2xl">
          The 12:00 Time Capsule
        </span>
        <span className="w-10 shrink-0" aria-hidden="true" />
      </header>

      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-4xl flex-col items-center justify-center px-6 pb-16 pt-4 text-center sm:px-10">
        <p className="animate-fade-in-up text-xs font-medium tracking-[0.22em] text-[#E8C98A]/85 uppercase">
          New Year 2027
          <span className="mx-2.5 text-[#E8C98A]/45" aria-hidden="true">
            ·
          </span>
          January 1, 12:00 AM IST
        </p>

        <h1 className="font-display text-balance animate-fade-in-up mt-6 max-w-3xl text-[clamp(2.35rem,5.4vw,4.3rem)] font-medium leading-[1.08] tracking-[-0.015em] text-[#F8F5F0]">
          Before the year changes, there’s something I want you to know...
        </h1>

        <p className="animate-fade-in-up mt-5 max-w-xl text-base leading-relaxed text-[#F8F5F0]/75 sm:text-lg">
          To the people who made ordinary days feel extraordinary, this little surprise is for you.
        </p>

        <div className="relative my-10 flex items-center justify-center sm:my-12">
          <div
            aria-hidden="true"
            className={`animate-gentle-glow absolute h-56 w-80 rounded-full blur-3xl transition-opacity sm:h-64 sm:w-96 ${
              isFinalMinute ? 'bg-[#E8C98A]/35' : 'bg-[#E8C98A]/16'
            }`}
          />
          <button
            type="button"
            onClick={onOpenNow}
            aria-label="Open the time capsule"
            className="animate-envelope-float group relative flex h-44 w-72 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-sm border border-[#E8C98A]/35 shadow-[0_28px_72px_rgba(0,0,0,0.65)] transition-transform duration-300 hover:scale-[1.02] sm:h-52 sm:w-88"
            style={{
              background:
                'linear-gradient(155deg, rgba(35, 25, 60, 0.92) 0%, rgba(16, 17, 36, 0.96) 58%, rgba(28, 21, 48, 0.94) 100%)',
            }}
          >
            <svg
              viewBox="0 0 360 220"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              preserveAspectRatio="none"
            >
              <path
                d="M0 0 L180 116 L360 0"
                fill="rgba(232,201,138,0.06)"
                stroke="rgba(232,201,138,0.34)"
                strokeWidth="1"
              />
              <path d="M0 220 L132 108" stroke="rgba(232,201,138,0.18)" strokeWidth="0.9" />
              <path d="M360 220 L228 108" stroke="rgba(232,201,138,0.18)" strokeWidth="0.9" />
            </svg>

            <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-[#F5E0B4]/60 bg-[radial-gradient(circle_at_35%_30%,#F2D89D_0%,#C99F52_62%,#8D692C_100%)] text-[#1D1527] shadow-[0_8px_24px_rgba(0,0,0,0.5),0_0_26px_rgba(232,201,138,0.45)] transition-transform duration-300 group-hover:scale-110">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>

            <span className="font-handwritten relative z-10 mt-3 text-xl text-[#E8C98A]/90">
              Sealed until midnight IST
            </span>
          </button>
        </div>

        <div
          aria-live="polite"
          aria-label="Countdown to January 1, 2027, 12:00 AM IST"
          className="glass-midnight inline-flex items-center justify-center gap-3 rounded-xl px-5 py-4 sm:gap-7 sm:px-10 sm:py-6"
        >
          {[
            { label: 'Days', value: pad2(days) },
            { label: 'Hours', value: pad2(hours) },
            { label: 'Minutes', value: pad2(minutes) },
            { label: 'Seconds', value: pad2(seconds) },
          ].map((unit, idx) => (
            <div key={unit.label} className="flex items-center gap-3 sm:gap-7">
              <div className="flex min-w-[3.1rem] flex-col items-center sm:min-w-[4.5rem]">
                <span className="font-display tabular-nums text-[clamp(2rem,5vw,3.5rem)] font-medium leading-none text-[#F8F5F0]">
                  {unit.value}
                </span>
                <span className="mt-2 text-[11px] font-medium tracking-[0.2em] text-[#E8C98A]/80 uppercase">
                  {unit.label}
                </span>
              </div>
              {idx < 3 && (
                <span
                  aria-hidden="true"
                  className="font-display -mt-4 text-2xl text-[#E8C98A]/55 sm:text-4xl"
                >
                  :
                </span>
              )}
            </div>
          ))}
        </div>

        <p className="mt-8 max-w-md text-sm leading-relaxed text-[#F8F5F0]/72 sm:text-base">
          Your memories are waiting. Your little surprise is almost here.
        </p>

        <button
          type="button"
          onClick={onOpenNow}
          className="mt-7 cursor-pointer rounded-lg border border-[#E8C98A]/45 bg-[#E8C98A]/12 px-6 py-2.5 text-sm font-medium text-[#E8C98A] transition-colors hover:bg-[#E8C98A]/22"
        >
          Open Now
        </button>
      </main>
    </div>
  );
}
