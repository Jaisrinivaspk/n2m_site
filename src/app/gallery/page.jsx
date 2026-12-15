import { config } from "@/lib/content";
import PageHeader from "@/components/ui/PageHeader";
import Section from "@/components/ui/Section";
import Reveal from "@/components/fx/Reveal";
import Media from "@/components/fx/Media";
import Cta from "@/components/sections/Cta";

export const metadata = {
  title: "Gallery",
  description:
    "Work from the N2M Automotive workshop in Chennai — detailing, ceramic coating, painting, modifications, interiors and mechanical repair.",
};

/**
 * Editorial masonry on a fixed row rhythm. Tiles span whole rows rather than
 * carrying their own aspect ratio — with `1fr` rows a single row-span-2 tile
 * stretches every row in the grid to match it.
 */
const SPAN = {
  wide: "col-span-2 row-span-2",
  tall: "row-span-3",
  normal: "row-span-2",
};

export default function GalleryPage() {
  const items = config.gallery;
  const awaitingPhotos = items.every((g) => !g.src);

  return (
    <>
      <PageHeader
        eyebrow="The work"
        title="Out of the workshop"
        sub={
          awaitingPhotos
            ? "Real photographs will fill this grid. The layout below is live — drop images in and they slot straight into these tiles."
            : "A look at what leaves the workshop."
        }
      />

      <Section>
        <Reveal
          stagger={0.07}
          className="grid grid-cols-2 gap-4 [grid-auto-rows:clamp(92px,11vw,150px)] sm:grid-cols-3"
        >
          {items.map((g) => (
            <figure
              key={g.id}
              className={`group relative overflow-hidden border border-line ${
                SPAN[g.span] ?? SPAN.normal
              }`}
            >
              <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.06]">
                <Media
                  src={g.src}
                  art={g.art}
                  alt={g.alt}
                  sizes="(max-width: 640px) 100vw, 33vw"
                />
              </div>

              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-void/90 via-transparent to-transparent" />

              <figcaption className="absolute inset-x-0 bottom-0 p-5">
                <p className="font-display text-xl font-bold uppercase text-white">
                  {g.caption}
                </p>
                <span className="stripe mt-2 block h-[2px] w-0 transition-all duration-500 ease-[var(--ease-out-expo)] group-hover:w-16" />
              </figcaption>
            </figure>
          ))}
        </Reveal>

        {awaitingPhotos && (
          <Reveal variant="up" className="mt-10 border border-dashed border-line-bright bg-panel p-6">
            <p className="spec mb-2 text-amber">Adding real photos</p>
            <p className="text-sm leading-relaxed text-mist">
              Put images in <code className="text-amber">public/assets/gallery/</code>, then add a{" "}
              <code className="text-amber">&quot;src&quot;</code> to each entry in{" "}
              <code className="text-amber">content/config.json</code> →{" "}
              <code className="text-amber">gallery</code>, for example{" "}
              <code className="text-amber">&quot;/assets/gallery/ceramic-01.jpg&quot;</code>. Tile
              sizes come from the <code className="text-amber">span</code> field:{" "}
              <code className="text-amber">wide</code>, <code className="text-amber">tall</code> or{" "}
              <code className="text-amber">normal</code>.
            </p>
          </Reveal>
        )}
      </Section>

      <Cta title="Want your car to look like that?" body="Tell us the car and the finish you are after, and we will quote the package." />
    </>
  );
}
