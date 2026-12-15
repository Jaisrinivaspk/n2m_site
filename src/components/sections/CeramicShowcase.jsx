import Image from "next/image";
import { config, getService } from "@/lib/content";
import { price, serviceMsg, waLink } from "@/lib/format";
import { GLOSS_BASE, scatter } from "@/components/fx/paint";
import SectionTitle from "@/components/ui/SectionTitle";
import Reveal from "@/components/fx/Reveal";
import Btn from "@/components/ui/Btn";

/**
 * The two photographs, once they exist. Prompts and the rule for shooting
 * them as a matched pair are in docs-protection-prompts.txt — the comparison
 * only works if the frames differ in one thing, the water.
 *
 * Until then each panel draws the same comparison in CSS, so the section is
 * not waiting on anything. Set a path here and that side switches over.
 */
const PHOTO = {
  uncoated: "/assets/protection-uncoated.jpg",
  coated: "/assets/protection-coated.jpg",
};

/**
 * Paint protection — the same water on two surfaces.
 *
 * This follows the detailing bay, and deliberately does not repeat it. No
 * scroll scrub, no polisher, no wipe crossing a panel: it is a standing
 * comparison that runs on its own, because what a coating changes is not how
 * the paint looks the day you collect it but what happens to it every time
 * it rains afterwards. Different argument, so it needed a different clock.
 *
 * The water is pure CSS: this is a server component, the loops are
 * keyframes, and nothing about the demonstration needs a client bundle.
 * (Reveal and Btn are client components, as they are everywhere else — the
 * point is that the panel itself adds nothing on top of them.) Reduced
 * motion holds the frame rather than freezing one mid-fall, and that frame
 * still carries the whole argument: round and proud on one side, flat and
 * spread on the other.
 *
 * The surface comes from the shared paint module, so this panel is the same
 * car as the one being corrected in the section above.
 */

/* Beads on the coated half.
   Size drives nearly everything about how a drop reads. A small one is held
   almost spherical by its own surface tension, sits high and throws a hard
   specular dot; a big one slumps under its own weight, flattens, and goes
   dark through the middle. The same size drives the run: a heavy drop
   gathers enough to beat the surface and goes early and fast, a small one
   can sit there until it evaporates. */
const BEADS = scatter(715520, 48, (rnd) => {
  const d = Math.round(5 + rnd() * 19);
  return {
    x: +(3 + rnd() * 94).toFixed(2),
    y: +(rnd() * 86).toFixed(2),
    d,
    runs: rnd() < 0.34,
    delay: +(rnd() * 9).toFixed(2),
    // Bigger is faster: 24px runs in ~2.1s, 5px takes nearly twice that.
    dur: +(2.1 + (24 - d) * 0.1 + rnd() * 1.3).toFixed(2),
  };
});

/* Water on the uncoated half does not bead, it wets. These are the flat,
   wide, soft-edged puddles it breaks into instead — the giveaway is the
   aspect ratio, not the brightness. */
const PUDDLES = scatter(448120, 15, (rnd) => ({
  x: +(rnd() * 100).toFixed(2),
  y: +(rnd() * 92).toFixed(2),
  w: Math.round(34 + rnd() * 76),
  h: Math.round(7 + rnd() * 13),
  rot: Math.round(rnd() * 24 - 12),
  o: +(0.07 + rnd() * 0.09).toFixed(3),
}));

/* And then it dries where it sat, and leaves the ring behind. These fade up
   on a long cycle, so the uncoated half slowly accumulates the marks the
   coated half never gets. */
const DRIED = scatter(991033, 19, (rnd) => ({
  x: +(rnd() * 100).toFixed(2),
  y: +(rnd() * 92).toFixed(2),
  d: Math.round(5 + rnd() * 13),
  delay: +(rnd() * 11).toFixed(2),
}));

/* A bead, in one gradient. Reading outward: the specular dot where the strip
   light lands, the body going dark because you are looking at the paint
   through it, then the bright rim where light that entered the drop comes
   back out at the edge. That rim is the part that makes it read as water
   rather than as a grey circle. */
const BEAD_FILL =
  "radial-gradient(circle at 33% 27%,rgba(255,255,255,0.92) 0 5%,rgba(255,255,255,0.3) 10%,rgba(255,255,255,0.07) 24%,rgba(0,0,0,0.22) 56%,rgba(255,255,255,0.1) 80%,rgba(255,255,255,0.42) 93%,rgba(255,255,255,0.06) 100%)";

/* Sheeted water: one broad film with no edge of its own, which is exactly
   what makes an uncoated panel look wet rather than wet-in-places. */
const FILM_FILL =
  "linear-gradient(176deg,rgba(255,255,255,0.075) 0%,rgba(255,255,255,0.03) 34%,rgba(255,255,255,0.055) 62%,rgba(255,255,255,0.02) 100%)";

const SIDES = [
  {
    key: "uncoated",
    label: "Uncoated",
    lead: "Water wets the panel",
    line: "It spreads flat, clings, and dries where it sits. Every drop that dries leaves its minerals behind as a ring — and left long enough in the sun, those rings etch into the clear coat.",
    alt: "A graphite-black car panel without a coating: water lies across it as one flat clinging film, with dried water rings scattered over the drier areas.",
  },
  {
    key: "coated",
    label: "Coated",
    lead: "Water cannot get hold",
    line: "It pulls into beads and leaves, and what runs off takes the dust with it. The paint between the beads stays dry, so there is nothing left to dry into a mark.",
    alt: "The same panel coated: the water has pulled into tight round beads standing proud of the paint, with the surface between them completely dry.",
    lit: true,
  },
];

export default function CeramicShowcase() {
  const svc = getService("ceramic-coating");
  const priceText = svc.priceConfirmed ? price(svc) : "On quotation";

  return (
    <section
      id="protection"
      className="relative overflow-hidden border-b border-line bg-ink"
      aria-label="Ceramic coating and paint protection"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_22%_30%,rgba(227,27,27,0.1),transparent_72%)]" />

      {/* Narrower than the full 1500 the rest of the page runs at. Two 3:2
          photographs side by side at full width came out around 480px tall
          each, which pushed the captions under the fold — you could see the
          comparison or read what it meant, never both. At 1000 each frame is
          roughly 468 x 312 and the pair plus their captions clear a laptop
          screen together.

          Narrowing the column rather than cropping the frames keeps the
          photographs whole, and an inset block reads as a different kind of
          thing to the instrument slab above it. If this moves again, the
          `sizes` on the Image below has to move with it. */}
      <div className="relative mx-auto max-w-[1000px] px-5 py-20 sm:px-8 sm:py-28">
        <SectionTitle
          eyebrow="Ceramic coating and paint protection"
          sub="A coating does not add gloss — the correction above did that. What it adds is a surface water cannot get hold of, and that is what carries the gloss through a monsoon and makes every wash after it a shorter job."
        >
          Water is the test.
        </SectionTitle>

        {/* ---- The two surfaces ----
            Two separate cards with air between them rather than one slab
            split by a hairline: these are two different panels under two
            different conditions, and butting them together read as one
            photograph someone had drawn a line down.

            Captions sit under the frames rather than over them. Overlaid
            text needs a scrim, a scrim eats the bottom of the photograph,
            and the bottom of these photographs is where the water is. */}
        <Reveal variant="up" stagger={0.12} className="grid gap-6 sm:grid-cols-2 sm:gap-8">
          {SIDES.map((side) => (
            <figure key={side.key} className="flex flex-col border border-line bg-ink">
              <div
                className="relative aspect-[3/2] overflow-hidden"
                style={PHOTO[side.key] ? undefined : { backgroundImage: GLOSS_BASE }}
              >
                {PHOTO[side.key] ? (
                  /* Half of a 1000px column, less the gap between the two
                       cards — not half the viewport. A plain 50vw here has
                       Next fetch a needlessly large file on a wide screen. */
                  <Image
                    src={PHOTO[side.key]}
                    alt={side.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1000px) 44vw, 452px"
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0" role="img" aria-label={side.alt}>
                    {/* One strip light overhead, the same as the bay above
                          — it is what every bead and every ring is lit by. */}
                    <div className="absolute inset-0 overflow-hidden">
                      <div className="absolute -inset-[30%] rotate-[-12deg]">
                        <div className="absolute left-0 right-0 top-[26%] h-[7%] bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.08)_18%,rgba(255,255,255,0.6)_50%,rgba(255,255,255,0.07)_82%,transparent)]" />
                      </div>
                    </div>

                    {side.lit ? (
                      <div className="absolute inset-0">
                        {BEADS.map((b, i) => (
                          <span
                            key={i}
                            className={`absolute rounded-full ${b.runs ? "bead-run" : ""}`}
                            style={{
                              left: `${b.x}%`,
                              top: `${b.y}%`,
                              width: b.d,
                              height: b.d,
                              backgroundImage: BEAD_FILL,
                              boxShadow: `0 ${Math.max(1, Math.round(b.d / 7))}px ${Math.round(
                                b.d / 2,
                              )}px rgba(0,0,0,0.5)`,
                              "--run-delay": `${b.delay}s`,
                              "--run-dur": `${b.dur}s`,
                            }}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="absolute inset-0">
                        {/* The film, then the puddles it breaks into, then
                              the rings it leaves when it gives up and dries. */}
                        <div className="absolute inset-0" style={{ backgroundImage: FILM_FILL }} />

                        {PUDDLES.map((p, i) => (
                          <span
                            key={`p${i}`}
                            className="absolute rounded-[50%] blur-[3px]"
                            style={{
                              left: `${p.x}%`,
                              top: `${p.y}%`,
                              width: p.w,
                              height: p.h,
                              backgroundColor: `rgba(255,255,255,${p.o})`,
                              transform: `translate(-50%,-50%) rotate(${p.rot}deg)`,
                            }}
                          />
                        ))}

                        {DRIED.map((s, i) => (
                          <span
                            key={`d${i}`}
                            className="spot-dry absolute rounded-full border border-white/25"
                            style={{
                              left: `${s.x}%`,
                              top: `${s.y}%`,
                              width: s.d,
                              height: s.d,
                              transform: "translate(-50%,-50%)",
                              "--dry-delay": `${s.delay}s`,
                            }}
                          />
                        ))}
                      </div>
                    )}

                    {/* Edges sealed, as on the bay above. */}
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(118%_118%_at_50%_42%,transparent_52%,rgba(6,6,8,0.8))]" />
                  </div>
                )}

                <p
                  className={`spec absolute left-4 top-4 bg-void/70 px-2.5 py-1 backdrop-blur ${
                    side.lit ? "text-amber" : ""
                  }`}
                >
                  {side.label}
                </p>
              </div>

              <figcaption className="flex-1 border-t border-line p-5 sm:p-7">
                <h3 className="display text-xl">{side.lead}</h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-mist sm:text-base">
                  {side.line}
                </p>
              </figcaption>
            </figure>
          ))}
        </Reveal>

        {/* ---- The job ---- */}
        <Reveal
          variant="up"
          delay={0.1}
          className="mt-6 grid gap-px border border-line bg-line sm:mt-8 lg:grid-cols-[1.35fr_1fr]"
        >
          <div className="flex flex-col justify-center bg-ink p-5 sm:p-7">
            <p className="display text-sub max-w-md">{svc.tagline}</p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {svc.included.map((b) => (
                <li
                  key={b}
                  className="flex items-start gap-3 text-sm leading-relaxed text-mist sm:text-base"
                >
                  <span className="stripe mt-2.5 h-px w-5 shrink-0" />
                  {b}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-6 bg-ink p-5 sm:p-7">
            <div>
              <p className="spec">{svc.name}</p>
              <p className="display text-flare mt-2 text-2xl">{priceText}</p>
              <p className="mt-3 text-sm leading-relaxed text-dim">{svc.notes}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Btn href={waLink(config, serviceMsg(svc))} kind="wa">
                Enquire on WhatsApp
              </Btn>
              <Btn to={`/services/${svc.id}`} kind="ghost">
                Coating packages
              </Btn>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
