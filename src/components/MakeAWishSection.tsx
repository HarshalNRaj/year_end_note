import { useState } from 'react';
import { WISHES_FOR_2027 } from '../data/constants';

export function MakeAWishSection() {
  const [wishIndex, setWishIndex] = useState<number | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const handleRevealWish = () => {
    setWishIndex((prev) => {
      if (prev === null) return 0;
      return (prev + 1) % WISHES_FOR_2027.length;
    });
    setBurstKey((prev) => prev + 1);
  };

  const activeWish = wishIndex !== null ? WISHES_FOR_2027[wishIndex] : null;

  return (
    <section
      id="wishes"
      className="relative mx-auto max-w-4xl scroll-mt-20 border-t border-[#E8C98A]/12 px-6 py-20 text-center sm:px-10 sm:py-28"
    >
      <p className="text-xs font-medium tracking-[0.24em] text-[#E8C98A]/85 uppercase">
        Interactive Star
      </p>
      <h2 className="font-display text-balance mt-3 text-[clamp(2rem,4vw,3.2rem)] font-medium text-[#F8F5F0]">
        Make a Wish for 2027
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#F8F5F0]/68 sm:text-base">
        Click the glowing star to reveal a quiet wish waiting for your new year.
      </p>

      <div className="mt-12 flex flex-col items-center">
        <button
          type="button"
          onClick={handleRevealWish}
          aria-label="Click the star to reveal a New Year 2027 wish"
          className="group relative flex h-36 w-36 cursor-pointer items-center justify-center rounded-full transition-transform duration-300 hover:scale-105 active:scale-95"
        >
          <span
            aria-hidden="true"
            className="animate-gentle-glow absolute inset-0 rounded-full bg-[#E8C98A]/20 blur-2xl transition-opacity group-hover:opacity-100"
          />
          <span
            aria-hidden="true"
            className="absolute inset-4 rounded-full border border-[#E8C98A]/30 transition-transform duration-500 group-hover:rotate-45 group-hover:border-[#E8C98A]/60"
          />
          <svg
            viewBox="0 0 64 64"
            aria-hidden="true"
            className="relative h-16 w-16 drop-shadow-[0_0_22px_rgba(232,201,138,0.85)] transition-transform duration-300 group-hover:scale-110"
          >
            <path
              d="M32 4 L37.6 26.4 L60 32 L37.6 37.6 L32 60 L26.4 37.6 L4 32 L26.4 26.4 Z"
              fill="#FFF3D2"
            />
          </svg>
        </button>

        <div className="mt-8 min-h-[140px] w-full max-w-xl">
          {activeWish ? (
            <div
              key={burstKey}
              className="animate-fade-in-scale glass-midnight rounded-2xl px-7 py-8 sm:px-10"
            >
              <p className="text-xs font-medium tracking-[0.22em] text-[#E8C98A]/85 uppercase">
                Wish {wishIndex! + 1} of {WISHES_FOR_2027.length}
              </p>
              <h3 className="font-display mt-2 text-2xl font-medium text-[#F8F5F0] sm:text-3xl">
                {activeWish.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#F8F5F0]/80 sm:text-base">
                {activeWish.text}
              </p>
              <p className="mt-5 text-xs tracking-wide text-[#E8C98A]/65">
                Tap the star again for another wish
              </p>
            </div>
          ) : (
            <p className="font-handwritten pt-6 text-2xl text-[#E8C98A]/78">
              Go ahead — tap the star above ✨
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
