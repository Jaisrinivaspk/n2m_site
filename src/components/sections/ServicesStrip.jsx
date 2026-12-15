import Link from "next/link";
import Media from "@/components/fx/Media";
import MarqueeRow from "@/components/fx/MarqueeRow";

/**
 * All ten services, running past.
 *
 * The cluster above this shows one service at a time on a timer, which is
 * good for anyone who stops and plays with it and no use at all to someone
 * scrolling through — they see two of the ten and move on. This is the flat
 * answer to the same question: every discipline, at a glance, no interaction
 * required.
 *
 * The track holds the list twice and travels exactly half its own width, so
 * the loop closes on itself with no jump. The second copy is aria-hidden —
 * it exists for the eye, and a screen reader should be offered ten services
 * rather than twenty.
 *
 * Photo-ready: `Media` renders the generated artwork until a service gets an
 * `image` in content/services.json, then renders the photograph instead,
 * same box either way.
 */
export default function ServicesStrip({ services }) {
  const tiles = services.map((s) => (
    <Link
      key={s.id}
      href={`/services/${s.id}`}
      className="strip-tile group/tile relative block w-[16rem] shrink-0 overflow-hidden border border-line bg-ink sm:w-[19rem]"
    >
      <span className="relative block aspect-4/3 overflow-hidden">
        <span className="absolute inset-0 block transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover/tile:scale-[1.06]">
          {/* alt is empty on purpose: the tile carries the name and the
              tagline as text right underneath, so the photograph is
              decorative and announcing it twice helps nobody. */}
          <Media
            src={s.image}
            art={s.art}
            alt=""
            sizes="(max-width: 640px) 16rem, 19rem"
            dense
          />
        </span>
      </span>

      <span className="block p-5">
        <span className="display block text-lg leading-tight">{s.shortName}</span>
        <span className="mt-2 block text-sm leading-relaxed text-mist">{s.tagline}</span>
      </span>

      <span className="stripe absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/tile:scale-x-100" />
    </Link>
  ));

  return (
    <section
      className="relative overflow-hidden border-b border-line bg-void"
      aria-label="All services"
    >
      <div className="mx-auto max-w-[1500px] px-5 pb-6 pt-16 sm:px-8 sm:pt-20">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <p className="eyebrow flex items-center gap-3">
            <span className="stripe inline-block h-[2px] w-8" />
            The full range
          </p>
          <p className="spec">Ten disciplines · open any one for what it covers</p>
        </div>
      </div>

      <MarqueeRow duration="34s" className="pb-16 sm:pb-20">
        {tiles}
      </MarqueeRow>
    </section>
  );
}
