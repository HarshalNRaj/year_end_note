import { useState } from 'react';
import { ArrowLeft, MailOpen } from 'lucide-react';
import { DEFAULT_MAIN_WISH_FALLBACK } from '../data/constants';

interface MainWishSectionProps {
  mainWish?: string | null;
}

export function MainWishSection({ mainWish }: MainWishSectionProps) {
  const [opened, setOpened] = useState(false);

  const text = (mainWish && mainWish.trim()) || DEFAULT_MAIN_WISH_FALLBACK;
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <section
      id="main-wish"
      className="relative mx-auto max-w-4xl scroll-mt-20 px-6 py-20 sm:px-10 sm:py-28"
    >
      <div className="text-center">
        <p className="text-xs font-medium tracking-[0.24em] text-[#E8C98A]/85 uppercase">
          A Letter For You
        </p>
        <h2 className="font-display text-balance mt-3 text-[clamp(2rem,4vw,3.2rem)] font-medium text-[#F8F5F0]">
          Before 2027 begins
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#F8F5F0]/68">
          Open the sealed envelope below to read the New Year message waiting for you.
        </p>
      </div>

      {!opened ? (
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={() => setOpened(true)}
            className="group relative flex w-full max-w-lg cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-[#E8C98A]/40 bg-[linear-gradient(155deg,rgba(38,27,66,0.92)_0%,rgba(13,15,32,0.96)_100%)] px-8 py-16 text-center shadow-[0_28px_80px_rgba(0,0,0,0.62)] transition-all duration-300 hover:border-[#E8C98A]/75 hover:shadow-[0_28px_90px_rgba(232,201,138,0.18)]"
          >
            <svg
              viewBox="0 0 480 260"
              aria-hidden="true"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
            >
              <path
                d="M0 0 L240 138 L480 0"
                fill="rgba(232,201,138,0.06)"
                stroke="rgba(232,201,138,0.36)"
                strokeWidth="1"
              />
              <path d="M0 260 L170 132" stroke="rgba(232,201,138,0.16)" strokeWidth="0.9" />
              <path d="M480 260 L310 132" stroke="rgba(232,201,138,0.16)" strokeWidth="0.9" />
            </svg>

            <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-[#F5E0B4]/65 bg-[radial-gradient(circle_at_35%_30%,#F2D89D_0%,#C99F52_62%,#8D692C_100%)] text-[#1D1527] shadow-[0_10px_28px_rgba(0,0,0,0.5),0_0_24px_rgba(232,201,138,0.35)] transition-transform duration-300 group-hover:scale-110">
              <MailOpen className="h-6 w-6" aria-hidden="true" />
            </div>

            <span className="font-display relative z-10 mt-5 text-3xl text-[#F8F5F0]">
              Unseal the 2027 letter
            </span>
            <span className="font-handwritten relative z-10 mt-1 text-xl text-[#E8C98A]/85">
              Click to open
            </span>
          </button>
        </div>
      ) : (
        <article className="animate-letter-rise letter-paper mx-auto mt-12 max-w-2xl rounded-xl p-7 sm:p-12">
          <div className="space-y-5 font-handwritten text-[1.45rem] leading-[1.46] text-[#2A1F1B] sm:text-[1.68rem]">
            {paragraphs.map((para, index) => (
              <p
                key={index}
                className={
                  index === 0
                    ? 'text-[1.85rem] font-semibold text-[#1F1714] sm:text-[2.1rem]'
                    : para.includes('Happy New Year 2027!')
                      ? 'font-display pt-2 text-2xl font-semibold italic text-[#7A5622] sm:text-3xl'
                      : ''
                }
              >
                {para}
              </p>
            ))}
          </div>

          <div className="mt-10 border-t border-[#B99457]/30 pt-5 text-center">
            <button
              type="button"
              onClick={() => setOpened(false)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium tracking-[0.2em] text-[#6E522B] uppercase transition-colors hover:text-[#2A1F1B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>
          </div>
        </article>
      )}
    </section>
  );
}
