import { FRIENDSHIP_QUOTES } from '../data/constants';

export function WordsThatMatter() {
  return (
    <section className="relative mx-auto max-w-5xl border-t border-[#E8C98A]/12 px-6 py-20 sm:px-10 sm:py-28">
      <div className="text-center">
        <p className="text-xs font-medium tracking-[0.24em] text-[#E8C98A]/85 uppercase">
          Reflections
        </p>
        <h2 className="font-display mt-3 text-[clamp(2rem,4vw,3.2rem)] font-medium text-[#F8F5F0]">
          Words That Matter
        </h2>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-x-12 gap-y-12 md:grid-cols-2">
        {FRIENDSHIP_QUOTES.map((item, idx) => (
          <figure
            key={item.text}
            className="flex flex-col justify-between border-t border-[#E8C98A]/22 pt-7"
          >
            <blockquote className="font-display text-2xl italic leading-snug text-[#F8F5F0]/92 sm:text-[1.72rem]">
              “{item.text}”
            </blockquote>
            <figcaption className="mt-4 text-xs font-medium tracking-[0.2em] text-[#E8C98A]/75 uppercase">
              0{idx + 1}
              <span className="mx-2 text-[#E8C98A]/40" aria-hidden="true">
                ·
              </span>
              {item.note}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
