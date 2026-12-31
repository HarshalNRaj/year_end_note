import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, MailOpen, Sparkles } from 'lucide-react';
import type { Friend } from '../types';
import { PolaroidCard } from './PolaroidCard';

interface FriendModalProps {
  friend: Friend | null;
  friends: Friend[];
  initiallyOpened?: boolean;
  onSurpriseOpened: () => void;
  onClose: () => void;
  onSelectFriend: (friend: Friend) => void;
}

export function FriendModal({
  friend,
  friends,
  initiallyOpened = false,
  onSurpriseOpened,
  onClose,
  onSelectFriend,
}: FriendModalProps) {
  const [envelopeOpened, setEnvelopeOpened] = useState(initiallyOpened);

  useEffect(() => {
    setEnvelopeOpened(initiallyOpened);
  }, [friend?.id, initiallyOpened]);

  useEffect(() => {
    if (!friend) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [friend, onClose]);

  if (!friend) return null;

  const currentIndex = friends.findIndex((f) => f.id === friend.id);
  const prevFriend = friends.length > 1 ? friends[(currentIndex - 1 + friends.length) % friends.length] : null;
  const nextFriend = friends.length > 1 ? friends[(currentIndex + 1) % friends.length] : null;

  const paragraphs = (friend.letter || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const handleOpenSurprise = () => {
    setEnvelopeOpened(true);
    onSurpriseOpened();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="friend-modal-title"
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#050712]/90 px-4 py-8 backdrop-blur-md sm:items-center sm:px-6 sm:py-10"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`animate-star-expand relative w-full overflow-hidden rounded-2xl border border-[#E8C98A]/25 bg-[radial-gradient(ellipse_at_18%_18%,rgba(128,36,44,0.32),rgba(33,22,56,0.72)_42%,rgba(10,12,28,0.98)_82%)] p-6 shadow-[0_32px_90px_rgba(0,0,0,0.72)] sm:p-10 ${
          envelopeOpened ? 'max-w-4xl' : 'max-w-lg'
        }`}
      >
        {/* Prominent Sticky Top Back Arrow Button */}
        <div className="sticky top-0 z-20 -mx-2 mb-6 flex items-center justify-between px-2 py-1">
          <button
            type="button"
            onClick={onClose}
            aria-label="Go back"
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E8C98A]/55 bg-[#121026]/92 px-4 py-2 text-sm font-medium text-[#E8C98A] shadow-[0_6px_24px_rgba(0,0,0,0.45)] backdrop-blur-md transition-colors hover:bg-[#E8C98A] hover:text-[#141024]"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span>Back</span>
          </button>
        </div>

        {!envelopeOpened ? (
          /* Stage 1: Photo is HIDDEN until the surprise envelope is opened */
          <div className="flex flex-col items-center pb-4 pt-2 text-center">
            <p className="flex items-center gap-2 text-xs font-medium tracking-[0.22em] text-[#E8C98A]/85 uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>A Special Surprise For You</span>
            </p>
            <h2
              id="friend-modal-title"
              className="font-display mt-3 text-4xl font-medium leading-tight text-[#F8F5F0]"
            >
              Ready to open it?
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#F8F5F0]/70">
              Tap the golden seal below to reveal your memory and New Year letter.
            </p>

            <button
              type="button"
              onClick={handleOpenSurprise}
              className="envelope-perspective group relative mt-8 flex w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-[#E8C98A]/45 bg-[linear-gradient(160deg,rgba(48,22,42,0.92)_0%,rgba(16,17,36,0.97)_100%)] px-6 py-14 text-center shadow-[0_24px_64px_rgba(0,0,0,0.6)] transition-all duration-300 hover:border-[#E8C98A] hover:shadow-[0_18px_55px_rgba(232,201,138,0.22)]"
            >
              <svg
                viewBox="0 0 400 200"
                aria-hidden="true"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
              >
                <path
                  d="M0 0 L200 112 L400 0"
                  fill="rgba(232,201,138,0.06)"
                  stroke="rgba(232,201,138,0.4)"
                  strokeWidth="1"
                />
                <path d="M0 200 L146 105" stroke="rgba(232,201,138,0.16)" strokeWidth="0.9" />
                <path d="M400 200 L254 105" stroke="rgba(232,201,138,0.16)" strokeWidth="0.9" />
              </svg>
              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border border-[#F5E0B4]/65 bg-[radial-gradient(circle_at_35%_30%,#F2D89D_0%,#C99F52_62%,#8D692C_100%)] text-[#1D1527] shadow-[0_10px_28px_rgba(0,0,0,0.55),0_0_26px_rgba(232,201,138,0.4)] transition-transform duration-300 group-hover:scale-110">
                <MailOpen className="h-6 w-6" aria-hidden="true" />
              </div>
              <span className="font-display relative z-10 mt-5 text-3xl text-[#F8F5F0]">
                Open Surprise
              </span>
              <span className="font-handwritten relative z-10 mt-1 text-xl text-[#E8C98A]/85">
                Tap the wax seal
              </span>
            </button>
          </div>
        ) : (
          /* Stage 2: Photo + Handwritten Letter revealed together */
          <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-10">
            <div className="animate-star-expand relative mx-auto w-full max-w-[290px] md:col-span-5 md:max-w-none">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(circle,rgba(202,94,74,0.22),rgba(232,201,138,0.12)_50%,transparent_75%)] blur-2xl"
              />
              <div className="relative">
                <PolaroidCard
                  name={friend.name === 'You' ? 'My Favourite Memory' : friend.name}
                  photoUrl={friend.photo_url}
                  caption={friend.polaroid_caption || 'A special person in my 2026.'}
                  rotation={-1.8}
                  objectPositionClass="object-[55%_39%]"
                />
              </div>
            </div>

            <div className="md:col-span-7">
              <p className="flex items-center gap-2 text-xs font-medium tracking-[0.22em] text-[#E8C98A]/85 uppercase">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>A Special Person in My 2026</span>
              </p>
              <h2
                id="friend-modal-title"
                className="font-display mt-2 text-4xl font-medium leading-tight text-[#F8F5F0] sm:text-5xl"
              >
                {friend.name === 'You' ? 'Just For You' : friend.name}
              </h2>

              {friend.quote && (
                <p className="font-display mt-3 text-lg italic leading-relaxed text-[#E8C98A]/90 sm:text-xl">
                  “{friend.quote}”
                </p>
              )}

              <div className="animate-letter-rise letter-paper mt-6 rounded-xl p-6 sm:p-8">
                <p className="font-handwritten text-3xl font-semibold text-[#2B201C]">
                  {friend.greeting || 'Dear You,'}
                </p>

                <div className="mt-4 space-y-4 font-handwritten text-[1.45rem] leading-[1.45] text-[#2F2420] sm:text-[1.58rem]">
                  {paragraphs.length > 0 ? (
                    paragraphs.map((para, index) => <p key={index}>{para}</p>)
                  ) : (
                    <p>
                      Thank you for being a part of my 2026. Wishing you a peaceful, joyful, and
                      unforgettable 2027.
                    </p>
                  )}
                </div>

                {friend.wish && (
                  <div className="mt-6 border-t border-[#B99457]/30 pt-4">
                    <p className="text-[11px] font-medium tracking-[0.2em] text-[#7D5E2C] uppercase">
                      My 2027 Wish for You
                    </p>
                    <p className="font-display mt-1.5 text-lg italic leading-snug text-[#2B201C]">
                      {friend.wish}
                    </p>
                  </div>
                )}

                <p className="font-handwritten mt-6 text-right text-2xl text-[#523F2D]">
                  With lots of love, your friend ❤️
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 flex justify-center border-t border-[#E8C98A]/14 pt-6">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E8C98A]/50 bg-[#E8C98A]/12 px-6 py-2.5 text-sm font-medium text-[#E8C98A] transition-colors hover:bg-[#E8C98A] hover:text-[#141024]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </div>

        {friends.length > 1 && prevFriend && nextFriend && (
          <div className="mt-8 flex items-center justify-between border-t border-[#E8C98A]/14 pt-5 text-sm">
            <button
              type="button"
              onClick={() => onSelectFriend(prevFriend)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[#F8F5F0]/75 transition-colors hover:text-[#E8C98A]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>{prevFriend.name}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectFriend(nextFriend)}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[#F8F5F0]/75 transition-colors hover:text-[#E8C98A]"
            >
              <span>{nextFriend.name}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
