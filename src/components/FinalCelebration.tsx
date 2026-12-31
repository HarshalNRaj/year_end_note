import { RotateCcw } from 'lucide-react';
import { FireworksCanvas } from './FireworksCanvas';

interface FinalCelebrationProps {
  onReplayUnlock: () => void;
  onShowCountdown: () => void;
}

export function FinalCelebration({ onReplayUnlock, onShowCountdown }: FinalCelebrationProps) {
  return (
    <footer className="relative overflow-hidden border-t border-[#E8C98A]/14 bg-[#070916]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_75%,rgba(232,201,138,0.14)_0%,rgba(33,22,56,0.42)_48%,transparent_80%)]"
      />
      <FireworksCanvas active intensity="gentle" />

      <div className="relative z-10 mx-auto flex min-h-[420px] max-w-4xl flex-col items-center justify-center px-6 py-24 text-center sm:px-10">
        <p className="text-xs font-medium tracking-[0.26em] text-[#E8C98A]/85 uppercase">
          Welcome, 2027
        </p>

        <h2 className="font-display text-balance mt-5 text-[clamp(2.2rem,5vw,3.9rem)] font-medium leading-[1.1] text-[#F8F5F0]">
          New year. New memories. Same special people.
        </h2>

        <p className="font-handwritten mt-5 text-2xl text-[#E8C98A]/90 sm:text-3xl">
          Here’s to everything we get to share next.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
          <button
            type="button"
            onClick={onReplayUnlock}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E8C98A]/45 bg-[#E8C98A]/10 px-5 py-2.5 text-sm font-medium text-[#E8C98A] transition-colors hover:bg-[#E8C98A]/20"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Replay Reveal</span>
          </button>
          <button
            type="button"
            onClick={onShowCountdown}
            className="cursor-pointer text-sm font-medium text-[#F8F5F0]/65 underline-offset-4 transition-colors hover:text-[#E8C98A] hover:underline"
          >
            View Countdown
          </button>
        </div>

        <p className="mt-14 text-xs tracking-wide text-[#F8F5F0]/45">
          The 12:00 Time Capsule
          <span className="mx-2 text-[#E8C98A]/35" aria-hidden="true">
            ·
          </span>
          January 1, 2027 (IST)
        </p>
      </div>
    </footer>
  );
}
