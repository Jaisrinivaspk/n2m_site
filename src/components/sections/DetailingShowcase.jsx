"use client";

import { useEffect, useRef } from "react";
import { loadGsap } from "@/lib/gsap";
import { useMotionTier, useCan, TIERS } from "@/components/fx/MotionProvider";
import { config, getService } from "@/lib/content";
import { price, serviceMsg, waLink } from "@/lib/format";
import { DULL_BASE, GLOSS_BASE, scatter } from "@/components/fx/paint";
import SectionTitle from "@/components/ui/SectionTitle";
import Reveal from "@/components/fx/Reveal";
import Btn from "@/components/ui/Btn";

/**
 * The detailing bay — a panel being machine polished, driven by the scroll.
 *
 * The whole thing is one measurement: `--cut`, the share of the panel still
 * waiting to be corrected. It is the right inset of the corrected layer's
 * clip, the position of the polisher, and the width of the pass meter, so a
 * frame costs one style write on one element rather than a React render.
 *
 * Both halves are the same panel: identical strip-light geometry overhead,
 * drawn once with feathered edges and once with hard ones. That is the tell a
 * detailer actually uses — corrected paint holds an edge in a reflection,
 * swirled paint scatters it — and it is what makes the wipe read as one
 * surface changing rather than two pictures side by side.
 *
 * With no JavaScript the CSS default leaves `--cut` at 46%: a static
 * before/after split, which is the honest fallback for a comparison that
 * cannot animate. See the detailing-bay block in globals.css.
 */

/* Keep these in step with `included` on the detailing service in
   content/services.json — the rail is those same passes, described. */
const STAGES = [
  {
    n: "01",
    at: 0.02,
    title: "Wash and decontaminate",
    body: "Foam, hand wash, then iron and tar off the paint. Grinding road grit around with a sponge is how swirls get there in the first place.",
  },
  {
    n: "02",
    at: 0.22,
    title: "Clay the clear coat",
    body: "Bonded contamination pulled off until the paint is smooth to the back of your hand. Nothing mechanical touches it before this.",
  },
  {
    n: "03",
    at: 0.44,
    title: "Machine polish",
    body: "Swirls and light scratches levelled under inspection light, then refined. You see the panel between passes, not only at the end.",
  },
  {
    n: "04",
    at: 0.68,
    title: "Interior deep clean",
    body: "Seats, carpets and roof lining shampooed and extracted rather than sprayed and wiped. Boot and door shuts included.",
  },
  {
    n: "05",
    at: 0.88,
    title: "Trim, vents and glass",
    body: "Vents cleared, plastics dressed back to matte instead of greased, glass done last so nothing lands on it afterwards.",
  },
];


/* Polish mist thrown off the pad, trailing back the way it came. */
const MOTES = scatter(41077, 11, (rnd) => ({
  left: Math.round(rnd() * 46 - 26),
  top: Math.round(rnd() * 56 - 28),
  size: Math.round(3 + rnd() * 5),
  mx: Math.round(-34 - rnd() * 30) + "px",
  my: Math.round(-54 - rnd() * 44) + "px",
  delay: +(rnd() * 1.6).toFixed(2),
}));

/* The two strip lights overhead, as percentages of the light frame below.
   `soft` and `sharp` are the same bar at two heights — a feathered gradient
   is a blurred strip without paying for a filter on an element this large.

   Roughly the same amount of light either way, which is the point: swirled
   paint does not reflect less, it reflects the same light over three times
   the area with no edge on it. */
const STRIPS = [
  { top: 19, soft: 20, sharp: 5.5 },
  { top: 48, soft: 15, sharp: 3.5 },
];

/* The frame the lights live in: oversized so the rotation never exposes a
   corner, and tilted so the reflections run across the panel rather than
   along it. The swirls share it, which is the whole trick below. */
const LIGHT_FRAME = "absolute -inset-[34%] rotate-[-12deg]";

/**
 * Places one mark inside the light frame, weighted to the two strips, and
 * reports back how lit it landed.
 *
 * Nothing on paint is visible because it is there — it is visible because
 * light is falling on it. Marks, flake, water spots and scratches all obey
 * that, so they all come from here: scattered around the strips, faded off
 * by distance from one, and leaning with the lights because they live in the
 * same frame. The dark parts of the panel stay clean, which is what makes
 * the lit parts look like they are being lit rather than drawn.
 *
 * `spread` widens or tightens the band a given kind of mark lives in.
 */
function litMark(rnd, spread = 1.15) {
  const band = STRIPS[rnd() < 0.56 ? 0 : 1];
  const centre = band.top + band.soft / 2;
  const halo = band.soft * spread;
  // Two uniforms summed: a triangular spread, so most land near the middle of
  // the light rather than flat across the whole band.
  const off = (rnd() + rnd() - 1) * halo;
  return {
    // 12–88% of the frame covers the visible panel with margin to spare.
    x: +(12 + rnd() * 76).toFixed(2),
    y: +(centre + off).toFixed(2),
    lit: Math.max(0, 1 - Math.abs(off) / halo),
  };
}

/* Swirl marks: a ring with only its top border drawn, turned to a random
   bearing — which is what a swirl is, an arc a pad left behind. Small and
   dense; much over 40px across and they stop reading as scratches and start
   reading as circles someone drew on. The floor on the opacity is deliberate
   — neglected paint is never perfectly clean, it just stops showing you why
   once it is out of the light. */
const SWIRLS = scatter(20250211, 120, (rnd) => {
  const m = litMark(rnd);
  return {
    ...m,
    d: Math.round(9 + rnd() * 29),
    a: Math.round(rnd() * 360),
    o: +(0.012 + 0.3 * m.lit ** 1.6).toFixed(3),
  };
});

/* Isolated deeper scratches. The trade calls these RIDS, and they are what
   separates neglected paint from merely swirled paint: a handful of single
   marks, longer and brighter than the swirl field, running at angles that
   have nothing to do with how anybody polishes. A panel with swirls and no
   RIDS looks machine-made. */
const SCRATCHES = scatter(5512033, 10, (rnd) => {
  const m = litMark(rnd, 0.95);
  return {
    ...m,
    len: Math.round(24 + rnd() * 92),
    a: Math.round(rnd() * 360),
    o: +(0.025 + 0.36 * m.lit ** 1.4).toFixed(3),
  };
});

/* Hard water spots: a full ring rather than an arc, left where a drop dried
   where it sat. Chennai water and an afternoon in the sun do this to a car
   in a fortnight, and a wash does not take them off — which is exactly the
   argument for the decontamination pass. */
const SPOTS = scatter(90881, 18, (rnd) => {
  const m = litMark(rnd, 1.35);
  return {
    ...m,
    d: Math.round(5 + rnd() * 12),
    o: +(0.012 + 0.24 * m.lit ** 1.5).toFixed(3),
  };
});

/* Industrial fallout and tar: specks sitting on the clear coat rather than
   marks cut into it, so they read dark instead of bright. */
const SPECKS = scatter(331077, 14, (rnd) => {
  const m = litMark(rnd, 1.5);
  return {
    ...m,
    d: Math.round(1 + rnd() * 3),
    o: +(0.1 + 0.4 * m.lit).toFixed(3),
  };
});

/* Metallic flake, let through only once the clear coat is clear enough. Lit
   from the same two strips as everything else, so it fires along the
   reflections instead of sprinkled evenly over a panel that is mostly dark. */
const FLAKES = scatter(776613, 46, (rnd) => {
  const m = litMark(rnd, 1.0);
  return {
    ...m,
    delay: +(rnd() * 2.8).toFixed(2),
    peak: +(0.18 + 0.62 * m.lit).toFixed(2),
  };
});

const SHARP_FILL =
  "linear-gradient(180deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.08) 14%,rgba(255,255,255,0.62) 28%,rgba(255,255,255,0.78) 50%,rgba(255,255,255,0.58) 72%,rgba(255,255,255,0.06) 86%,rgba(255,255,255,0) 100%)";

const SOFT_FILL =
  "linear-gradient(180deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.07) 22%,rgba(255,255,255,0.3) 50%,rgba(255,255,255,0.07) 78%,rgba(255,255,255,0) 100%)";

/* The bloom under a hard reflection — light that went into the clear coat
   and came back out. Wide and very faint; if you can see where it stops, it
   is too strong. */
const HALO_FILL =
  "linear-gradient(180deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.022) 30%,rgba(255,255,255,0.055) 50%,rgba(255,255,255,0.022) 70%,rgba(255,255,255,0) 100%)";

/* ---- Panel geometry -----------------------------------------------------

   Two features that say "car" rather than "dark surface", and they are not
   the same kind of thing.

   The swage crease is a fold in the sheet: what you see of it is the strip
   light catching the top of the fold and the metal below turning away into
   shadow. That is a reflection, so it sharpens with the pass exactly as the
   strips do — a crease on swirled paint is a smear, on corrected paint it is
   a line you could cut yourself on.

   The shut gap is where this panel stops and the next one starts. Polishing
   does not change a gap, so it is drawn once over both halves — and because
   it sits on top, it breaks the crease where it crosses it, which is what
   the real thing does. */

const CREASE_TOP = "63%";

const CREASE_SHARP =
  "linear-gradient(180deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.03) 38%,rgba(255,255,255,0.1) 46%,rgba(255,255,255,0.5) 49.5%,rgba(255,255,255,0.58) 51%,rgba(0,0,0,0.42) 54%,rgba(0,0,0,0.2) 64%,rgba(0,0,0,0) 100%)";

const CREASE_SOFT =
  "linear-gradient(180deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.04) 26%,rgba(255,255,255,0.12) 44%,rgba(255,255,255,0.16) 50%,rgba(255,255,255,0.1) 58%,rgba(0,0,0,0.15) 70%,rgba(0,0,0,0) 100%)";

/* Far enough right that it is usually on the untouched side early on, where
   that half of the panel otherwise has the least to look at.

   Dead vertical, and deliberately so. The lean it used to carry bought a
   couple of degrees of character and cost the thing that actually matters:
   with a vertical gap the reflections either side of it can be clipped on
   exactly the same edge, which is what makes the step below possible. Most
   door shuts are near enough vertical anyway. */
const SHUT_PCT = 72;
const SHUT_AT = `${SHUT_PCT}%`;

/* The step. Two panels hung either side of a gap are never quite coplanar,
   so a reflection does not run across one — it jumps. That is the single
   most recognisable thing about a panel gap, and no amount of detail in the
   gap itself substitutes for it: the eye reads the break in the reflection
   long before it reads the hem. Perfectly aligned panels still do this,
   because their crowns differ; it is not a sign of bad bodywork. */
const FAR_PANEL_STEP = 7;

/* The near lip is a rolled hem, and a rolled hem is only bright where
   something bright is above it. These two peaks are where the strip lights
   cross the gap; everywhere else it is nearly as dark as the gap. The lower
   one is also where the swage crease lands, so it doubles as the point of
   the fold catching the light. */
const SHUT_LIP =
  "linear-gradient(180deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.02) 12%,rgba(255,255,255,0.46) 24%,rgba(255,255,255,0.05) 36%,rgba(255,255,255,0.015) 54%,rgba(255,255,255,0.38) 70%,rgba(255,255,255,0.04) 80%,rgba(255,255,255,0) 96%)";

/* The far lip belongs to the next panel, so it catches the same two lights
   at the stepped height rather than this one. */
const SHUT_LIP_FAR =
  "linear-gradient(180deg,rgba(255,255,255,0) 0%,rgba(255,255,255,0.16) 27%,rgba(255,255,255,0.02) 40%,rgba(255,255,255,0.13) 73%,rgba(255,255,255,0) 88%)";

/* The hem itself: the last few millimetres of panel turning over before the
   metal drops away. A gap with no hem is a slot cut in a sheet. */
const SHUT_HEM =
  "linear-gradient(90deg,transparent 0%,rgba(0,0,0,0.22) 55%,rgba(0,0,0,0.5) 100%)";

/* Even a shut gap is not uniformly black: more light falls into it where the
   strips are, and it closes up toward the sills. */
const SHUT_GAP =
  "linear-gradient(180deg,rgba(0,0,0,0.94) 0%,rgba(0,0,0,0.82) 24%,rgba(0,0,0,0.97) 44%,rgba(0,0,0,0.86) 70%,rgba(0,0,0,0.96) 100%)";

/* The weatherstrip sitting down in the gap. Rubber is matte, so it lifts
   where light reaches it and never shines — which is exactly what stops the
   gap reading as a hole punched in the page. */
const SHUT_SEAL =
  "linear-gradient(180deg,rgba(66,63,74,0) 0%,rgba(78,75,88,0.5) 24%,rgba(54,52,61,0.34) 38%,rgba(46,44,52,0.28) 56%,rgba(74,71,83,0.46) 70%,rgba(52,50,58,0.3) 82%,rgba(42,40,48,0) 97%)";

/* The tonal step across the two panels, under everything else: the door's
   trailing edge turning away from the light, the next panel's leading edge
   turning into it. */
const SHUT_STEP =
  "linear-gradient(90deg,transparent 0%,rgba(0,0,0,0.1) 34%,rgba(0,0,0,0.26) 48%,rgba(255,255,255,0.04) 53%,rgba(255,255,255,0.022) 68%,transparent 100%)";

function StripBars({ sharp, step = 0 }) {
  // `rotate-[-12deg]` in the frame compiles to the `rotate` property, not to
  // `transform`, and the individual transform properties apply translate
  // before rotate — so this offset lands perpendicular to the bars, which is
  // the direction a reflection actually steps in.
  return (
    <div className={LIGHT_FRAME} style={step ? { transform: `translateY(${step}px)` } : undefined}>
      {/* Clear coat is a layer sitting over the colour, so corrected paint
          returns two reflections of the same light: the hard one off the
          surface, and a soft wide bloom from the depth under it. Drawing
          only the hard one is what makes CG paint look like painted-on
          highlights — the bloom is most of the perceived depth. */}
      {sharp &&
        STRIPS.map((s) => (
          <div
            key={`h${s.top}`}
            className="absolute left-0 right-0"
            style={{
              top: `${s.top + s.sharp / 2 - s.soft * 0.8}%`,
              height: `${s.soft * 1.6}%`,
              backgroundImage: HALO_FILL,
            }}
          />
        ))}

      {STRIPS.map((s) => (
        <div
          key={s.top}
          className="absolute left-0 right-0"
          style={{
            top: `${s.top}%`,
            height: `${sharp ? s.sharp : s.soft}%`,
            backgroundImage: sharp ? SHARP_FILL : SOFT_FILL,
          }}
        />
      ))}

      {/* The workshop's own signage, reflected. Swirled paint cannot hold it
          at all, so it exists only on the corrected side. */}
      {sharp && (
        <div className="stripe absolute left-0 right-0 top-[67%] h-[7px] opacity-55 blur-[1px]" />
      )}
    </div>
  );
}

/**
 * The same two strip lights, reflected in two panels that are not quite
 * coplanar — so the reflection steps where it crosses the shut gap instead of
 * running straight through it. Both halves are clipped on the gap's own
 * vertical, so the break sits exactly in the gap rather than beside it.
 */
function Strips({ sharp }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - SHUT_PCT}% 0 0)` }}>
        <StripBars sharp={sharp} />
      </div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${SHUT_PCT}%)` }}>
        <StripBars sharp={sharp} step={FAR_PANEL_STEP} />
      </div>
    </div>
  );
}

function Crease({ sharp }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute left-[-6%] right-[-6%] h-11 rotate-[-3.5deg]"
        style={{
          top: CREASE_TOP,
          backgroundImage: sharp ? CREASE_SHARP : CREASE_SOFT,
        }}
      />
    </div>
  );
}

/**
 * Built outward from the gap, in the order the metal actually goes: tonal
 * step, hem, lip, shadow, seal, far lip. The previous version was a dark
 * line with a highlight next to it, which is why it read as a stroke rather
 * than as two panels with air between them.
 */
function ShutLine() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-y-0" style={{ left: SHUT_AT }}>
        {/* The tonal step across both panels, under everything else. */}
        <div
          className="absolute inset-y-0 -left-[48px] w-[100px]"
          style={{ backgroundImage: SHUT_STEP }}
        />

        {/* The near panel's last few millimetres, rolling over. */}
        <div
          className="absolute inset-y-0 -left-[4px] w-[4px]"
          style={{ backgroundImage: SHUT_HEM }}
        />
        {/* The crown of that roll, catching the strips where they cross. */}
        <div className="absolute inset-y-0 -left-px w-px" style={{ backgroundImage: SHUT_LIP }} />

        {/* The gap: shadow at both edges with the weatherstrip down in it. */}
        <div className="absolute inset-y-0 left-0 w-[4px]" style={{ backgroundImage: SHUT_GAP }} />
        <div
          className="absolute inset-y-0 left-[1px] w-[2px]"
          style={{ backgroundImage: SHUT_SEAL }}
        />

        {/* The next panel's leading edge. */}
        <div
          className="absolute inset-y-0 left-[4px] w-px"
          style={{ backgroundImage: SHUT_LIP_FAR }}
        />
      </div>
    </div>
  );
}

/**
 * Everything the paint arrived with, all of it inside the light frame so it
 * leans with the reflections and disappears out of them.
 */
function Marks() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className={LIGHT_FRAME}>
        {SWIRLS.map((s, i) => (
          <span
            key={`w${i}`}
            className="absolute rounded-full border-t"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.d,
              height: s.d,
              borderTopColor: `rgba(255,255,255,${s.o})`,
              transform: `translate(-50%,-50%) rotate(${s.a}deg)`,
            }}
          />
        ))}

        {SPOTS.map((s, i) => (
          <span
            key={`o${i}`}
            className="absolute rounded-full border"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.d,
              height: s.d,
              borderColor: `rgba(255,255,255,${s.o})`,
              transform: "translate(-50%,-50%)",
            }}
          />
        ))}

        {SCRATCHES.map((s, i) => (
          <span
            key={`r${i}`}
            className="absolute h-px"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.len,
              backgroundColor: `rgba(255,255,255,${s.o})`,
              transform: `translate(-50%,-50%) rotate(${s.a}deg)`,
            }}
          />
        ))}

        {SPECKS.map((s, i) => (
          <span
            key={`s${i}`}
            className="absolute rounded-full"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.d,
              height: s.d,
              backgroundColor: `rgba(10,8,12,${s.o})`,
              transform: "translate(-50%,-50%)",
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function DetailingShowcase() {
  const svc = getService("detailing");
  const root = useRef(null);
  const stage = useRef(null);
  const pct = useRef(null);
  const passName = useRef(null);
  const handle = useRef(null);
  // Set from the moment the visitor takes hold of the panel until it has
  // eased back to wherever the scroll says the pass should be. Scroll-driven
  // writes stand down while it is set.
  const held = useRef(false);

  const { tier, ready } = useMotionTier();
  const scrubs = ready && tier !== TIERS.STILL;
  const rich = useCan(TIERS.FULL);

  useEffect(() => {
    if (!ready) return;
    const el = stage.current;
    const scope = root.current;
    const grip = handle.current;
    if (!el || !scope) return;

    const steps = Array.from(scope.querySelectorAll("[data-stage]"));

    // Reduced motion: there is no pass to follow, so the panel keeps the
    // static split CSS gives it and the rail shows all five passes at once
    // rather than four of them greyed out waiting for a scroll that will
    // never light them.
    if (tier === TIERS.STILL) {
      steps.forEach((s) => s.setAttribute("data-on", "1"));
      return;
    }

    let current = 0;
    let shown = -1;
    let finished = false;
    // How far the rail is lit, so the pass writes attributes on the frames
    // where it crosses a stage rather than on every frame. Seeded to a value
    // no stage index can take, because otherwise the very first paint — at
    // progress 0, index -1 — counts as "unchanged" and leaves the meter
    // showing the no-JS fallback text over an untouched panel.
    let litTo = -2;

    const paint = (p) => {
      current = p;
      el.style.setProperty("--cut", `${((1 - p) * 100).toFixed(2)}%`);

      // Latched with a wide gap between the two thresholds, so a panel parked
      // near the end cannot sit there firing the glint over and over.
      if (!finished && p >= 0.99) {
        finished = true;
        el.dataset.done = "1";
      } else if (finished && p < 0.94) {
        finished = false;
        el.dataset.done = "0";
      }

      let i = -1;
      for (let k = 0; k < STAGES.length; k++) if (p >= STAGES[k].at) i = k;
      const crossed = i !== litTo;
      if (crossed) {
        litTo = i;
        steps.forEach((s, k) => s.setAttribute("data-on", k <= i ? "1" : "0"));
        // On a laptop the rail is a screen further down, so the meter names
        // the pass too — otherwise the choreography is invisible to anyone
        // who cannot see both at once.
        if (passName.current) {
          passName.current.textContent =
            i < 0 ? "Not started" : `${STAGES[i].n} · ${STAGES[i].title}`;
        }
      }

      // Rounded, so a scroll writes text and ARIA a hundred times across the
      // whole section rather than once a frame.
      const v = Math.round(p * 100);
      if (v !== shown || crossed) {
        shown = v;
        if (pct.current) pct.current.textContent = v;
        if (grip) {
          grip.setAttribute("aria-valuenow", String(v));
          grip.setAttribute(
            "aria-valuetext",
            i < 0
              ? `${v} percent, not started`
              : `${v} percent, pass ${STAGES[i].n}, ${STAGES[i].title}`
          );
        }
      }
    };

    // Hand the panel its untouched start state now. The CSS default is the
    // no-JS split, which with motion coming would read as a half-done job.
    paint(0);

    let ctx;
    let gsapLib;
    let trigger;
    let release;
    let cancelled = false;
    const manual = { p: 0 };

    // If GSAP never arrives, settle on the static comparison rather than
    // leaving the panel permanently uncorrected.
    const failsafe = window.setTimeout(() => paint(0.54), 900);

    const atPointer = (x) => {
      const r = el.getBoundingClientRect();
      return Math.min(1, Math.max(0, (x - r.left) / r.width));
    };

    // Pointer capture throws if the id is no longer live, which it can be by
    // the time a cancelled or synthetic gesture reaches here.
    const capture = (id) => {
      try {
        el.setPointerCapture?.(id);
      } catch {}
    };
    const uncapture = (id) => {
      try {
        el.releasePointerCapture?.(id);
      } catch {}
    };

    const grab = () => {
      release?.kill();
      held.current = true;
      el.dataset.held = "1";
    };

    // Let go and the panel eases back to where the scroll says the pass
    // should be, rather than snapping there on the next scroll event.
    const letGo = () => {
      if (!held.current) return;
      el.dataset.held = "0";
      if (!gsapLib) {
        held.current = false;
        return;
      }
      manual.p = current;
      release = gsapLib.to(manual, {
        p: trigger ? trigger.progress : 0,
        duration: 0.55,
        ease: "power2.out",
        onUpdate: () => paint(manual.p),
        onComplete: () => {
          held.current = false;
        },
      });
    };

    /* ---- Drag ----------------------------------------------------------
       A touch starting on the panel is far more likely to be someone
       scrolling the page than someone reaching for the polisher, so touch
       has to earn the grab: nothing happens until the gesture proves itself
       horizontal. A mouse has no such ambiguity and takes hold at once. */
    let pending = null;

    const onDown = (e) => {
      if (e.button) return;
      if (e.pointerType === "mouse") {
        grab();
        capture(e.pointerId);
        paint(atPointer(e.clientX));
      } else {
        pending = { x: e.clientX, y: e.clientY, id: e.pointerId };
      }
    };

    const onMove = (e) => {
      if (pending) {
        const dx = Math.abs(e.clientX - pending.x);
        const dy = Math.abs(e.clientY - pending.y);
        if (dy > 10 && dy > dx) {
          pending = null; // they are scrolling the page — leave them to it
          return;
        }
        if (dx < 10) return;
        grab();
        capture(pending.id);
        pending = null;
      }
      if (!held.current) return;
      e.preventDefault(); // or the drag turns into a text selection
      paint(atPointer(e.clientX));
    };

    const onUp = (e) => {
      pending = null;
      if (!held.current) return;
      uncapture(e.pointerId);
      letGo();
    };

    /* ---- Keyboard ------------------------------------------------------
       The polisher is a slider, so it answers to one. Blur hands the panel
       back to the scroll the same way releasing the pointer does. */
    const onKey = (e) => {
      const step = e.shiftKey ? 0.1 : 0.04;
      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") next = current + step;
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = current - step;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = 1;
      if (next === null) return;
      e.preventDefault();
      grab();
      paint(Math.min(1, Math.max(0, next)));
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    grip?.addEventListener("keydown", onKey);
    grip?.addEventListener("blur", letGo);
    // Gates the grab cursor and `touch-action` on the panel actually being
    // draggable, which it is not on the still tier or with no JavaScript.
    el.dataset.grab = "1";
    el.dataset.done = "0";

    loadGsap()
      .then(({ gsap }) => {
        if (cancelled || !stage.current) return;
        window.clearTimeout(failsafe);
        gsapLib = gsap;

        ctx = gsap.context(() => {
          const pass = { p: 0 };
          const tween = gsap.to(pass, {
            p: 1,
            ease: "none",
            onUpdate: () => {
              if (!held.current) paint(pass.p);
            },
            scrollTrigger: {
              trigger: el,
              // The pass starts the moment the panel appears and finishes
              // while it is still wholly on screen — the glint at the end is
              // the point of the whole thing, and the old range put it in
              // the strip of panel that had already scrolled under the nav.
              start: "top bottom",
              end: "bottom 80%",
              scrub: 0.45,
            },
          });
          trigger = tween.scrollTrigger;
        }, el);
      })
      .catch(() => paint(0.54));

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      grip?.removeEventListener("keydown", onKey);
      grip?.removeEventListener("blur", letGo);
      delete el.dataset.grab;
      release?.kill();
      ctx?.revert();
    };
  }, [ready, tier]);

  const priceText = svc.priceConfirmed ? price(svc) : "On quotation";

  return (
    <section
      ref={root}
      id="detailing"
      className="relative overflow-hidden border-b border-line bg-void"
      aria-label="Detailing and deep cleaning"
    >
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(65%_60%_at_78%_22%,rgba(255,196,0,0.07),transparent_72%)]" />

      <div className="relative mx-auto max-w-[1500px] px-5 py-20 sm:px-8 sm:py-28">
        <SectionTitle
          eyebrow="Detailing and deep cleaning"
          sub="Five passes, inside and out. Most of them happen before anything starts to shine — which is exactly the part a wash skips."
        >
          Swirls out.
          <br />
          Depth back.
        </SectionTitle>

        <Reveal variant="clip" className="border border-line">
          {/* ---- The panel ---- */}
          {/* Sized off the viewport from sm up rather than by ratio. At 21/9
              across a 1500px column the panel filled a laptop on its own,
              which put the meter off the bottom of the screen and the stage
              rail a screen below that — nobody ever saw the passes light
              while the polisher was crossing them.

              Height, not max-height: capping the height of a box that has an
              aspect-ratio shrinks its width to keep the ratio, so the panel
              came out 400px narrower than its own frame. The ratio is
              released here and the height set outright, which also means an
              ultrawide window simply gets a longer panel. */}
          <div
            ref={stage}
            className="detail-stage relative aspect-[16/11] overflow-hidden sm:aspect-auto sm:h-[clamp(320px,52vh,620px)]"
          >
            <div
              role="img"
              aria-label="A car door under two strip lights, with a swage crease across it and the shut gap to the next panel. The polisher has worked from the left, so the paint behind it holds the reflections as sharp bars and the crease as a hard line; ahead of it the same light is smeared across the panel by swirl marks."
              className="absolute inset-0"
            >
              {/* Uncorrected */}
              <div className="absolute inset-0" style={{ backgroundImage: DULL_BASE }} />
              <Strips sharp={false} />
              <div className="paint-haze absolute inset-0 opacity-50" />
              <Marks />
              <Crease sharp={false} />

              {/* Corrected, clipped back to the pass that has actually happened */}
              <div className="absolute inset-0" style={{ clipPath: "inset(0 var(--cut) 0 0)" }}>
                <div className="absolute inset-0" style={{ backgroundImage: GLOSS_BASE }} />
                <Strips sharp />
                <Crease sharp />

                {rich && (
                  <>
                    <div className="absolute inset-0 overflow-hidden">
                      <div className={LIGHT_FRAME}>
                        {FLAKES.map((f, i) => (
                          <span
                            key={i}
                            className="detail-flake absolute h-px w-px rounded-full bg-white"
                            style={{
                              left: `${f.x}%`,
                              top: `${f.y}%`,
                              "--flake-delay": `${f.delay}s`,
                              "--flake-peak": f.peak,
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* A slow specular sweep, so the finished half reads as a
                        live surface and not a painted-on highlight. */}
                    <div className="absolute inset-0 overflow-hidden">
                      <div className="detail-sheen absolute -inset-y-1/4 left-0 w-[14%] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.1),transparent)]" />
                    </div>
                  </>
                )}

                {/* The payoff. Fires once the pass reaches the far edge and
                    there is nothing left to correct — a hard glint down the
                    whole panel, which is what a finished one does when you
                    walk past it. Driven by data-done on the stage: the
                    animation only exists while the attribute does, so coming
                    back to 100% plays it again. */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  <div className="detail-glint absolute -inset-y-1/3 left-0 w-[9%] bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.5),rgba(255,255,255,0.86),rgba(255,255,255,0.5),transparent)]" />
                </div>
              </div>

              {/* Drawn over both halves, because a gap is geometry rather
                  than a reflection — it is also what stops the two sides
                  reading as two pictures instead of one piece of metal. */}
              <ShutLine />

              {/* ---- The pass itself ---- */}
              <div className="absolute inset-y-0 w-0" style={{ left: "calc(100% - var(--cut))" }}>
                <div className="pointer-events-none absolute inset-y-0 -left-10 w-20 bg-[radial-gradient(50%_42%_at_50%_50%,rgba(255,196,0,0.2),transparent_72%)]" />
                <div className="pointer-events-none absolute inset-y-0 -left-px w-[2px] bg-[linear-gradient(180deg,transparent,rgba(255,196,0,0.85)_18%,rgba(255,122,0,0.9)_50%,rgba(255,196,0,0.85)_82%,transparent)]" />

                {/* The polisher is the handle. Pointer drags are picked up
                    anywhere on the panel, but the grip is what takes focus
                    and answers the arrow keys, so the control is operable
                    without a pointer at all. The starting values match the
                    no-JS split the CSS leaves behind. */}
                <div
                  ref={handle}
                  {...(scrubs
                    ? {
                        role: "slider",
                        tabIndex: 0,
                        "aria-label":
                          "Correction pass. Drag the polisher across the panel, or use the arrow keys.",
                        "aria-valuemin": 0,
                        "aria-valuemax": 100,
                        "aria-valuenow": 54,
                        "aria-valuetext": "54 percent, pass 03, Machine polish",
                      }
                    : null)}
                  className="detail-handle absolute left-0 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-24 sm:w-24"
                >
                  {/* Backing plate. Fast enough that the foam sectors blur on
                      their own, which is why they are a repeating cone rather
                      than discrete blades. */}
                  <div
                    className="detail-pad absolute inset-0 rounded-full"
                    style={{
                      backgroundImage:
                        "repeating-conic-gradient(from 0deg,#1c1c21 0deg 13deg,#101014 13deg 26deg)",
                    }}
                  />
                  <div className="absolute inset-0 rounded-full border border-line-bright shadow-[inset_0_0_18px_rgba(0,0,0,0.9),0_10px_30px_-8px_rgba(0,0,0,0.95)]" />
                  <div className="absolute inset-[34%] rounded-full bg-raised shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]" />

                  {rich &&
                    MOTES.map((m, i) => (
                      <span
                        key={i}
                        className="detail-mist absolute rounded-full bg-white/70"
                        style={{
                          left: `calc(50% + ${m.left}px)`,
                          top: `calc(50% + ${m.top}px)`,
                          width: m.size,
                          height: m.size,
                          "--mx": m.mx,
                          "--my": m.my,
                          "--mist-delay": `${m.delay}s`,
                        }}
                      />
                    ))}
                </div>
              </div>

              {/* Seal the edges so the panel sits in the dark rather than
                  stopping at a straight border. */}
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(118%_118%_at_50%_42%,transparent_48%,rgba(6,6,8,0.88))]" />
            </div>

            {/* The pad works left to right, so corrected paint is what it
                leaves behind it and the untouched half is what is still in
                front of it. */}
            <p className="spec absolute left-3 top-3 bg-void/70 px-2.5 py-1 text-amber backdrop-blur sm:left-5 sm:top-5">
              Corrected
            </p>
            {/* Two labels in one place, cross-faded by data-done. Once the
                pass has crossed the whole panel there is no "as it arrived"
                half left to point at. */}
            <p className="detail-label spec absolute right-3 top-3 bg-void/70 px-2.5 py-1 backdrop-blur sm:right-5 sm:top-5">
              As it arrived
            </p>
            <p className="detail-label-done spec absolute right-3 top-3 bg-void/70 px-2.5 py-1 text-amber backdrop-blur sm:right-5 sm:top-5">
              Done
            </p>

            {/* Centred rather than tucked into a bottom corner: the floating
                WhatsApp dock lives in the bottom right of every page. */}
            {scrubs && (
              <p className="spec absolute left-1/2 top-3 hidden -translate-x-1/2 bg-void/70 px-2.5 py-1 backdrop-blur lg:block lg:top-5">
                Drag the polisher — or just keep scrolling
              </p>
            )}

            {/* ---- Pass meter ----
                Everything stays left of centre: the floating WhatsApp dock
                sits over the bottom right of every page. */}
            <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(0deg,rgba(6,6,8,0.96),rgba(6,6,8,0.8)_58%,transparent)] p-3 pt-6 sm:p-5 sm:pt-8">
              <p className="spec">Correction pass</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                <div className="h-1.5 w-28 bg-line sm:w-56">
                  <div className="stripe h-full" style={{ width: "calc(100% - var(--cut))" }} />
                </div>
                <span className="display text-sm text-amber">
                  <span ref={pct}>54</span>%
                </span>
                <span ref={passName} className="display text-sm text-white/85">
                  03 · Machine polish
                </span>
              </div>
            </div>
          </div>

          {/* ---- What the five passes are ---- */}
          <ol className="grid gap-px border-t border-line bg-line sm:grid-cols-2 lg:grid-cols-5">
            {STAGES.map((s) => (
              <li key={s.n} data-stage data-on="0" className="detail-step bg-ink p-5">
                <div className="flex items-center gap-3">
                  <span className="detail-dot h-2.5 w-2.5 shrink-0 rounded-full bg-line-bright" />
                  <span className="detail-step-n spec">{s.n}</span>
                </div>
                <h3 className="detail-step-title display mt-3 text-lg">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">{s.body}</p>
              </li>
            ))}
          </ol>

          {/* ---- The job itself ---- */}
          <div className="grid gap-px border-t border-line bg-line lg:grid-cols-[1.35fr_1fr]">
            <div className="flex flex-col justify-center bg-ink p-5 sm:p-7">
              <p className="display text-sub max-w-md">{svc.tagline}</p>
              <ul className="mt-5 flex flex-col gap-3">
                {svc.benefits.map((b) => (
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
                  Full breakdown
                </Btn>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
