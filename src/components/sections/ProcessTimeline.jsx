"use client";

import { useEffect, useRef } from "react";
import { loadGsap } from "@/lib/gsap";
import { useMotionTier, TIERS } from "@/components/fx/MotionProvider";
import SectionTitle from "@/components/ui/SectionTitle";

/**
 * How a job runs, as a line through the shop.
 *
 * The two sections above this one are already animated, and both are driven
 * by something the visitor does or something that never stops: the detailing
 * bay is scrubbed by the scroll, the protection panels loop on their own. A
 * third of either would have made the page feel like one trick repeated, so
 * this runs on a third clock — a single choreographed assembly that plays
 * once when the section is reached and then rests.
 *
 * The sequence is one timeline. A rail draws across the section, and as its
 * leading edge reaches each station that station ignites, drops a line to
 * its card, and the card assembles under it: numeral, then title swinging up
 * out of its mask, then body, then the detail note. Five of those overlap
 * into about two and a half seconds, which is long enough to read as a line
 * being walked and short enough that nobody is waiting on it.
 *
 * Start states live in globals.css gated on `html.js`, for the same reason
 * the scroll reveals do: GSAP arrives a dynamic import late, and without the
 * gate a no-JS visitor would get a section of invisible text.
 */

export const STEPS = [
  {
    n: "01",
    title: "Enquire",
    body: "Message us on WhatsApp with your car, the symptom or the job you want. Photos help.",
    detail: "Reply with your car model and the work needed",
  },
  {
    n: "02",
    title: "Inspect",
    body: "We put the car on a lift or a scan tool and find out what is actually going on.",
    detail: "Scan, physical check, and a look at wear items",
  },
  {
    n: "03",
    title: "Quote",
    body: "You get the price, the parts list and the timeline. Nothing starts until you approve it.",
    detail: "Written estimate, itemised and staged if you want",
  },
  {
    n: "04",
    title: "Work",
    body: "The job is carried out and then checked by someone other than the person who did it.",
    detail: "Progress updates on the same WhatsApp thread",
  },
  {
    n: "05",
    title: "Handover",
    body: "We walk you through what was done, what was replaced and what to watch next.",
    detail: "Aftercare notes and the next service interval",
  },
];

export default function ProcessTimeline({ compact = false }) {
  const root = useRef(null);
  const { tier, ready } = useMotionTier();

  useEffect(() => {
    if (!ready) return;
    const el = root.current;
    if (!el) return;

    // Releases the CSS start states. On the still tier that is the whole of
    // it: everything lands at its finished state and nothing moves.
    const reveal = () => {
      el.dataset.shown = "1";
      el.querySelectorAll("[data-step]").forEach((s) => s.setAttribute("data-on", "1"));
    };

    if (tier === TIERS.STILL) {
      reveal();
      return;
    }

    let ctx;
    let cancelled = false;

    // If the animation bundle never lands, show the section rather than
    // leaving a screen of invisible text behind a gate nobody will open.
    const failsafe = window.setTimeout(reveal, 900);

    loadGsap()
      .then(({ gsap }) => {
        if (cancelled || !root.current) return;
        window.clearTimeout(failsafe);

        ctx = gsap.context(() => {
          const steps = gsap.utils.toArray("[data-step]");

          // Set every start state explicitly before releasing the CSS gate,
          // so nothing is ever briefly unstyled between the two.
          gsap.set("[data-rail-h]", { scaleX: 0, transformOrigin: "left center" });
          gsap.set("[data-rail-v]", { scaleY: 0, transformOrigin: "center top" });
          gsap.set("[data-drop]", { scaleY: 0, transformOrigin: "center top" });
          gsap.set("[data-core]", { scale: 0.25 });
          gsap.set("[data-pulse]", { scale: 0.4, opacity: 0 });
          gsap.set("[data-num]", { opacity: 0, y: 16 });
          gsap.set("[data-title]", { yPercent: 115 });
          gsap.set("[data-body]", { opacity: 0, y: 10 });
          gsap.set("[data-detail]", { opacity: 0 });
          gsap.set("[data-signal]", { opacity: 0 });
          el.dataset.shown = "1";

          const tl = gsap.timeline({
            scrollTrigger: { trigger: el, start: "top 72%", once: true },
          });

          const DRAW = 1.15;
          tl.to("[data-rail-h]", { scaleX: 1, duration: DRAW, ease: "power2.inOut" }, 0);
          tl.to("[data-rail-v]", { scaleY: 1, duration: DRAW, ease: "power2.inOut" }, 0);

          steps.forEach((step, i) => {
            // Each station fires as the rail's leading edge arrives at it.
            const at = 0.12 + (i / (steps.length - 1)) * (DRAW - 0.22);
            const one = (sel) => step.querySelector(sel);

            tl.to(
              one("[data-core]"),
              { scale: 1, duration: 0.42, ease: "back.out(2.6)" },
              at
            );
            tl.fromTo(
              one("[data-pulse]"),
              { scale: 0.4, opacity: 0.85 },
              { scale: 2.8, opacity: 0, duration: 0.9, ease: "power2.out" },
              at
            );
            tl.add(() => step.setAttribute("data-on", "1"), at);
            tl.to(one("[data-drop]"), { scaleY: 1, duration: 0.38, ease: "power2.out" }, at + 0.08);
            tl.to(one("[data-num]"), { opacity: 1, y: 0, duration: 0.5 }, at + 0.12);
            tl.to(one("[data-title]"), { yPercent: 0, duration: 0.62, ease: "power3.out" }, at + 0.18);
            tl.to(one("[data-body]"), { opacity: 1, y: 0, duration: 0.5 }, at + 0.28);
            tl.to(one("[data-detail]"), { opacity: 1, duration: 0.5 }, at + 0.36);
          });

          // The line stays live afterwards: a signal runs it every few
          // seconds. It is the only thing still moving once the sequence has
          // played, which is the point — a rested section, not a dead one.
          tl.to("[data-signal]", { opacity: 1, duration: 0.6 }, DRAW + 0.4);

          // Hovering a step brings its own station up, so the rail stays
          // responsive to a pointer without re-running anything.
          steps.forEach((step) => {
            const core = step.querySelector("[data-core]");
            const enter = () => gsap.to(core, { scale: 1.35, duration: 0.3, ease: "power2.out" });
            const leave = () => gsap.to(core, { scale: 1, duration: 0.4, ease: "power2.out" });
            step.addEventListener("pointerenter", enter);
            step.addEventListener("pointerleave", leave);
          });
        }, el);
      })
      .catch(reveal);

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
      ctx?.revert();
    };
  }, [ready, tier]);

  return (
    <section
      ref={root}
      className="proc relative mx-auto max-w-[1500px] px-5 py-20 sm:px-8 sm:py-28"
      aria-label="How it works"
    >
      {!compact && (
        <SectionTitle
          eyebrow="How it works"
          sub="No mystery invoices and no work you did not agree to. Five steps from first message to driving away."
        >
          From enquiry to handover
        </SectionTitle>
      )}

      <div className="relative">
        {/* The rail. Vertical beside the cards on narrow screens, horizontal
            above them from lg up — only one is ever visible, so drawing both
            costs nothing and saves branching the whole layout. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[8px] top-1 h-[calc(100%-0.5rem)] w-[3px] lg:hidden"
        >
          <div className="proc-groove absolute inset-0" />
          <div data-rail-v className="proc-rail stripe-v absolute inset-0" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-[8px] hidden h-[3px] w-full lg:block"
        >
          <div className="proc-groove absolute inset-0" />
          <div data-rail-h className="proc-rail stripe absolute inset-0" />
          <span data-signal className="proc-signal absolute inset-y-0 w-24" />
        </div>

        <ol className="relative grid gap-12 pl-12 lg:grid-cols-5 lg:gap-7 lg:pl-0 lg:pt-20">
          {STEPS.map((s) => (
            <li key={s.n} data-step data-on="0" className="proc-step relative">
              {/* Station: a machined ring sunk into the rail, with a core
                  that lights and a shock ring that leaves once. */}
              <span className="absolute -left-12 top-0 lg:-top-20 lg:left-0">
                <span className="proc-station relative block h-[19px] w-[19px] rounded-full">
                  <span data-pulse className="proc-pulse absolute inset-0 rounded-full" />
                  <span data-core className="proc-core absolute inset-[5px] rounded-full" />
                </span>
              </span>

              {/* Drops from the station to the card. Only on the horizontal
                  rail — on mobile the rail already runs alongside. */}
              <span
                data-drop
                className="proc-drop absolute left-[9px] hidden lg:block"
                style={{ top: "-3.4rem", height: "2.6rem" }}
              />

              <span data-num className="proc-num display block text-5xl leading-none">
                {s.n}
              </span>

              <h3 className="display mt-3 text-2xl">
                <span className="line-mask">
                  <span data-title className="block">
                    {s.title}
                  </span>
                </span>
              </h3>

              <p data-body className="mt-2.5 text-sm leading-relaxed text-mist">
                {s.body}
              </p>
              <p data-detail className="proc-detail spec mt-3.5 pl-3.5">
                {s.detail}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
