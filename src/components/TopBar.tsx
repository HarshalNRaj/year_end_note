import { ArrowLeft } from 'lucide-react';

interface TopBarProps {
  onShowCountdown: () => void;
}

export function TopBar({ onShowCountdown }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E8C98A]/15 bg-[#080B1A]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:gap-8 sm:px-10 sm:py-4">
        {/* Prominent Left Back Arrow + Brand */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onShowCountdown}
            aria-label="Go back"
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#E8C98A]/55 bg-[#E8C98A]/14 text-[#E8C98A] shadow-[0_0_16px_rgba(232,201,138,0.18)] transition-colors hover:bg-[#E8C98A] hover:text-[#141024]"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <a
            href="#constellation"
            className="font-display shrink-0 truncate whitespace-nowrap text-xl font-medium tracking-wide text-[#F8F5F0] sm:text-2xl"
          >
            The 12:00 Time Capsule
          </a>
        </div>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-7 text-sm font-medium text-[#F8F5F0]/72 md:flex"
        >
          <a
            href="#constellation"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#E8C98A]"
          >
            Your Star
          </a>
          <a
            href="#main-wish"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#E8C98A]"
          >
            Letter
          </a>
          <a
            href="#memories"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#E8C98A]"
          >
            Memory
          </a>
          <a
            href="#wishes"
            className="shrink-0 whitespace-nowrap transition-colors hover:text-[#E8C98A]"
          >
            Wishes
          </a>
        </nav>

        <button
          type="button"
          onClick={onShowCountdown}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E8C98A]/40 px-3.5 py-2 text-xs font-medium text-[#E8C98A] transition-colors hover:bg-[#E8C98A]/15"
        >
          <span>Countdown</span>
        </button>
      </div>
    </header>
  );
}
