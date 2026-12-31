import { Lock, MailOpen } from 'lucide-react';
import type { Friend } from '../types';
import { PolaroidCard } from './PolaroidCard';

interface FriendshipConstellationProps {
  friends: Friend[];
  surpriseOpened: boolean;
  onSelectFriend: (friend: Friend) => void;
}

export function FriendshipConstellation({
  friends,
  surpriseOpened,
  onSelectFriend,
}: FriendshipConstellationProps) {
  const person = friends[0] ?? null;

  if (!person) {
    return (
      <section
        id="constellation"
        className="mx-auto max-w-4xl px-6 py-24 text-center text-[#F8F5F0]/70"
      >
        <p className="font-display text-2xl">Your star is waiting to be added.</p>
      </section>
    );
  }

  return (
    <section
      id="constellation"
      className="relative mx-auto max-w-6xl scroll-mt-20 px-6 pb-20 pt-12 sm:px-10 sm:pt-18"
    >
      <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12">
        {/* Left: Single Radiant North Star & Heading */}
        <div className="order-2 flex flex-col items-center text-center lg:order-1 lg:col-span-6 lg:items-start lg:text-left">
          <p className="text-xs font-medium tracking-[0.24em] text-[#E8C98A]/85 uppercase">
            Happy New Year 2027
            <span className="mx-2.5 text-[#E8C98A]/45" aria-hidden="true">
              ·
            </span>
            For One Special Person
          </p>

          <h1 className="font-display text-balance mt-4 text-[clamp(2.6rem,5vw,4.35rem)] font-medium leading-[1.06] tracking-[-0.015em] text-[#F8F5F0]">
            One star, shining brighter than the rest
          </h1>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-[#F8F5F0]/74 sm:text-lg">
            {surpriseOpened
              ? 'Out of everything 2026 brought, the moments that stayed warmest were the ones shared with you. Tap the photograph or star to revisit your letter.'
              : 'Inside this sealed surprise is a memory and a letter written just for you. Tap the sealed card to reveal what is waiting inside.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-6 lg:justify-start">
            {surpriseOpened && (
              <button
                type="button"
                onClick={() => onSelectFriend(person)}
                className="group relative inline-flex cursor-pointer items-center gap-3 rounded-xl border border-[#E8C98A]/50 bg-[linear-gradient(145deg,rgba(116,32,42,0.52)_0%,rgba(33,22,56,0.82)_100%)] px-6 py-3.5 text-sm font-medium text-[#F8F5F0] shadow-[0_14px_40px_rgba(0,0,0,0.45),0_0_32px_rgba(232,201,138,0.16)] transition-all duration-300 hover:border-[#E8C98A] hover:shadow-[0_18px_46px_rgba(0,0,0,0.5),0_0_40px_rgba(232,201,138,0.3)]"
              >
                <MailOpen className="h-4 w-4 text-[#E8C98A]" aria-hidden="true" />
                <span>Read Your Letter</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onSelectFriend(person)}
              aria-label="Tap your glowing star to open your surprise"
              className="group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full"
            >
              <span
                aria-hidden="true"
                className="animate-gentle-glow absolute inset-0 rounded-full bg-[#E8C98A]/30 blur-lg"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border border-[#E8C98A]/35 transition-transform duration-500 group-hover:rotate-45"
              />
              <svg
                viewBox="0 0 40 40"
                aria-hidden="true"
                className="relative h-7 w-7 drop-shadow-[0_0_14px_rgba(232,201,138,0.95)] transition-transform duration-300 group-hover:scale-125"
              >
                <path
                  d="M20 2 L23.6 16.4 L38 20 L23.6 23.6 L20 38 L16.4 23.6 L2 20 L16.4 16.4 Z"
                  fill="#FFF6E0"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Right: Sealed Surprise Card BEFORE opening, Floating Polaroid AFTER opening */}
        <div className="order-1 relative flex items-center justify-center lg:order-2 lg:col-span-6">
          <div
            aria-hidden="true"
            className="animate-gentle-glow pointer-events-none absolute h-[340px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(186,44,54,0.30)_0%,rgba(232,201,138,0.16)_46%,transparent_74%)] blur-3xl sm:h-[430px] sm:w-[430px]"
          />

          <svg
            viewBox="0 0 460 460"
            aria-hidden="true"
            className="pointer-events-none absolute h-[340px] w-[340px] opacity-40 sm:h-[440px] sm:w-[440px]"
          >
            <circle
              cx="230"
              cy="230"
              r="204"
              fill="none"
              stroke="rgba(232,201,138,0.45)"
              strokeWidth="0.7"
              strokeDasharray="3 7"
            />
            <circle
              cx="230"
              cy="230"
              r="176"
              fill="none"
              stroke="rgba(232,201,138,0.22)"
              strokeWidth="0.6"
            />
            <circle cx="96" cy="76" r="3" fill="#FFF3D2" />
            <circle cx="388" cy="146" r="2.2" fill="#E8C98A" />
            <circle cx="80" cy="340" r="2.4" fill="#E8C98A" />
            <circle cx="372" cy="368" r="2.8" fill="#FFF3D2" />
          </svg>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[350px] w-[268px] rotate-[5deg] border border-[#E8C98A]/35 sm:h-[410px] sm:w-[310px]"
          />

          {surpriseOpened ? (
            <div className="animate-star-expand animate-float-slow relative w-[270px] sm:w-[315px]">
              <PolaroidCard
                name="2026 → 2027"
                eyebrow="Saved Forever"
                photoUrl={person.photo_url}
                caption={person.polaroid_caption || 'My favourite moment from 2026.'}
                rotation={-3}
                aspectClass="aspect-[3/4]"
                objectPositionClass="object-[55%_39%]"
                onClick={() => onSelectFriend(person)}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onSelectFriend(person)}
              aria-label="Open your hidden surprise photo and letter"
              className="animate-envelope-float group relative flex h-[340px] w-[265px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-sm border border-[#E8C98A]/45 bg-[linear-gradient(155deg,rgba(48,22,42,0.94)_0%,rgba(16,17,36,0.98)_65%)] px-6 text-center shadow-[0_28px_72px_rgba(0,0,0,0.68)] transition-all duration-300 hover:border-[#E8C98A] hover:shadow-[0_32px_80px_rgba(232,201,138,0.22)] sm:h-[395px] sm:w-[305px]"
            >
              <svg
                viewBox="0 0 300 400"
                aria-hidden="true"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
              >
                <path
                  d="M0 0 L150 175 L300 0"
                  fill="rgba(232,201,138,0.06)"
                  stroke="rgba(232,201,138,0.38)"
                  strokeWidth="1"
                />
                <path d="M0 400 L118 222" stroke="rgba(232,201,138,0.16)" strokeWidth="0.9" />
                <path d="M300 400 L182 222" stroke="rgba(232,201,138,0.16)" strokeWidth="0.9" />
              </svg>

              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-[#F5E0B4]/65 bg-[radial-gradient(circle_at_35%_30%,#F2D89D_0%,#C99F52_62%,#8D692C_100%)] text-[#1D1527] shadow-[0_10px_28px_rgba(0,0,0,0.55),0_0_28px_rgba(232,201,138,0.4)] transition-transform duration-300 group-hover:scale-110">
                <Lock className="h-6 w-6" aria-hidden="true" />
              </div>

              <p className="font-display relative z-10 mt-6 text-2xl font-medium text-[#F8F5F0]">
                A Surprise Inside
              </p>
              <p className="font-handwritten relative z-10 mt-2 text-2xl text-[#E8C98A]/90">
                Tap to reveal
              </p>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
