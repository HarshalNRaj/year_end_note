import { Lock } from 'lucide-react';
import type { Friend } from '../types';
import { PolaroidCard } from './PolaroidCard';

interface MemoryWallProps {
  friends: Friend[];
  surpriseOpened: boolean;
  onSelectFriend: (friend: Friend) => void;
}

export function MemoryWall({ friends, surpriseOpened, onSelectFriend }: MemoryWallProps) {
  const person = friends[0];
  if (!person || !person.photo_url) return null;

  return (
    <section
      id="memories"
      className="relative mx-auto max-w-6xl scroll-mt-20 border-t border-[#E8C98A]/12 px-6 py-20 sm:px-10 sm:py-28"
    >
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-medium tracking-[0.24em] text-[#E8C98A]/85 uppercase">
          {surpriseOpened ? 'One Photograph · Three Moods' : 'Sealed Memory'}
        </p>
        <h2 className="font-display text-balance mt-3 text-[clamp(2rem,4vw,3.2rem)] font-medium text-[#F8F5F0]">
          A Little Memory Wall
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#F8F5F0]/68 sm:text-base">
          {surpriseOpened
            ? 'One unforgettable frame, held in three different ways. Tap any print to open your letter.'
            : 'Open your surprise first to unlock the photographs kept inside.'}
        </p>
      </div>

      {!surpriseOpened ? (
        <div className="mt-12 flex justify-center">
          <button
            type="button"
            onClick={() => onSelectFriend(person)}
            className="glass-midnight group flex w-full max-w-lg cursor-pointer flex-col items-center justify-center rounded-2xl px-8 py-14 text-center transition-all duration-300 hover:border-[#E8C98A]/55"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#E8C98A]/40 bg-[#E8C98A]/10 text-[#E8C98A] transition-transform duration-300 group-hover:scale-110">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="font-display mt-5 text-2xl text-[#F8F5F0]">
              Memories unlock with your surprise
            </p>
            <p className="mt-2 text-xs tracking-[0.18em] text-[#E8C98A]/80 uppercase">
              Tap to open
            </p>
          </button>
        </div>
      ) : (
        <div className="animate-fade-in-scale mt-14 grid grid-cols-1 items-center gap-10 md:grid-cols-3 md:gap-8 lg:gap-10">
          <div>
            <PolaroidCard
              eyebrow="01 · The Moment"
              name="Right Here"
              photoUrl={person.photo_url}
              caption="A moment worth keeping."
              rotation={-2.5}
              aspectClass="aspect-[3/4]"
              objectPositionClass="object-[55%_39%]"
              imageClassName="group-hover:scale-[1.04]"
              onClick={() => onSelectFriend(person)}
            />
          </div>

          <div className="md:-translate-y-6">
            <PolaroidCard
              eyebrow="02 · The Smile"
              name="Golden Hour"
              photoUrl={person.photo_url}
              caption="The laughter that stayed with me."
              rotation={1.2}
              aspectClass="aspect-[3/4]"
              objectPositionClass="object-[56%_37%]"
              imageClassName="scale-[1.72] origin-[56%_37%] sepia-[0.18] saturate-[1.15] contrast-[1.04] brightness-[1.02] group-hover:scale-[1.8]"
              onClick={() => onSelectFriend(person)}
            />
          </div>

          <div>
            <PolaroidCard
              eyebrow="03 · Timeless"
              name="Still Frame"
              photoUrl={person.photo_url}
              caption="Some memories never fade."
              rotation={2.6}
              aspectClass="aspect-[3/4]"
              objectPositionClass="object-[55%_39%]"
              imageClassName="grayscale-[0.95] contrast-[1.08] brightness-[1.02] group-hover:grayscale-0 group-hover:scale-[1.04]"
              onClick={() => onSelectFriend(person)}
            />
          </div>
        </div>
      )}
    </section>
  );
}
