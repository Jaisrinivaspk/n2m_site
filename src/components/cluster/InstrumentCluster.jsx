"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { loadGsap } from "@/lib/gsap";
import { useMotionTier, TIERS } from "@/components/fx/MotionProvider";
import ServiceSchematic from "./ServiceSchematic";
import ClusterGauge, {
  scaleFor,
  SUB_LEFT,
  SUB_RIGHT,
  SHIFT_LIGHTS,
} from "./ClusterGauge";

/**
 * The instrument cluster: speedometer left, tachometer right, service readout
 * in the gap between them — the layout of the reference photograph.
 *
 * Service progression is modelled as a gearchange. Inside a gear, road speed
 * is engine speed through a fixed ratio, so both needles climb on the same
 * curve and arrive together; the revs then fall away on the shift while the
 * speedometer carries on. Only the revs sawtooth, which is what makes it read
 * as a transmission.
 *
 * The speedometer is a service-progression instrument. Its numbers are dial
 * positions, not a claim about any vehicle, and nothing here is a live
 * diagnostic reading.
 *
 * ── How the frame loop stays cheap ──────────────────────────────────────
 * GSAP tweens a plain object (`engine`) and `apply()` writes the result
 * straight to DOM attributes. React never renders per frame; it renders only
 * when the service index changes. Per frame we touch about a dozen
 * attributes, none of them filtered, and the rpm readout is written only when
 * its rounded value actually changes.
 */

/* ---- scales, taken from the reference ------------------------------- */

const SPEEDO = { min: 0, max: 260, step: 20 };
const TACHO = { min: 0, max: 8, step: 1 };
const REDLINE = 6.8;

const speedAngle = scaleFor(SPEEDO.min, SPEEDO.max);
const rpmAngle = scaleFor(TACHO.min, TACHO.max);

const MARKER_STEP = 20;
const markerFor = (i) => (i + 1) * MARKER_STEP; // 20 … 200

const SHIFT_RPM = 6.9;
const IDLE_RPM = 0.7;
const cruiseFor = (i) => 1.2 + i * 0.07;

/* One service = one 20 km/h band of the speedometer. Road speed crosses it
   linearly and never pauses; the revs sawtooth inside it. The service changes
   at the gearchange, which is the moment the revs drop. */
const T_SEGMENT = 3.2; // time to cross one band
const T_SHIFT = 0.42; // the rev drop, at the head of each band
const T_CONTENT = 0.55;

/* Where the shift lights start waking up, and where the redline starts. */
const LIGHTS_FROM = 4.1;

/** t: 0 = empty (left end of the arc), 1 = full (right end). */
const subAngle = (t) => SUB_LEFT + (SUB_RIGHT - SUB_LEFT) * t;

/* Gear roller geometry, in gauge viewBox units. */
const GEAR_Y = 286;
const GEAR_H = 54;

/* ---------------------------------------------------------------------- */

export default function InstrumentCluster({
  services,
  offerServiceIds = [],
  active,
  setActive,
  running,
  /** Currently on screen and in a visible tab. */
  live = true,
  /** First time this goes true the ignition sequence plays, once. */
  armed = true,
  onOpenDetail,
}) {
  const n = services.length;
  const { tier, ready } = useMotionTier();
  const still = tier === TIERS.STILL;
  const withOffer = useMemo(() => new Set(offerServiceIds), [offerServiceIds]);

  /* ---- element handles ---------------------------------------------- */

  const stage = useRef(null);
  const tilt = useRef(null);
  const jolt = useRef(null);
  const housing = useRef(null);
  const content = useRef(null);
  const centreGlow = useRef(null);

  const speedNeedle = useRef(null);
  const rpmNeedle = useRef(null);
  const fuelNeedle = useRef(null);
  const tempNeedle = useRef(null);

  const speedArc = useRef(null);
  const speedArcCore = useRef(null);
  const rpmArc = useRef(null);
  const rpmArcCore = useRef(null);

  const speedEdge = useRef(null);
  const rpmEdge = useRef(null);
  const speedPulse = useRef(null);
  const rpmPulse = useRef(null);
  const speedSweep = useRef(null);
  const rpmSweep = useRef(null);

  const redlineG = useRef(null);
  const shiftG = useRef(null);
  const gearRoller = useRef(null);

  /* Node lists cached on first frame — querying per frame would be wasteful. */
  const fx = useRef({ leds: null, blooms: null, segs: null });

  const engine = useRef({ rpm: IDLE_RPM, speed: 0 });
  const advancing = useRef(false);
  const activeRef = useRef(active);
  activeRef.current = active;

  /* ---- write engine state straight to the DOM ----------------------- */

  const apply = useCallback(() => {
    const { rpm, speed } = engine.current;
    const f = fx.current;

    rpmNeedle.current?.setAttribute("transform", `rotate(${rpmAngle(rpm).toFixed(2)} 200 190)`);
    speedNeedle.current?.setAttribute("transform", `rotate(${speedAngle(speed).toFixed(2)} 200 190)`);

    // Progress arcs sweep with their needles — bloom and filament together.
    const ts = (speed - SPEEDO.min) / (SPEEDO.max - SPEEDO.min);
    const tr = (rpm - TACHO.min) / (TACHO.max - TACHO.min);
    const so = (1 - ts).toFixed(4);
    const ro = (1 - tr).toFixed(4);
    speedArc.current?.setAttribute("stroke-dashoffset", so);
    speedArcCore.current?.setAttribute("stroke-dashoffset", so);
    rpmArc.current?.setAttribute("stroke-dashoffset", ro);
    rpmArcCore.current?.setAttribute("stroke-dashoffset", ro);

    // Dial lighting rises with the needle, more strongly on the tacho.
    // Skipped while the ignition sequence owns these — otherwise the
    // calibration sweep would overwrite the start-up flash frame by frame.
    if (!f.suppress) {
      speedEdge.current?.setAttribute("opacity", (ts * 0.1).toFixed(3));
      rpmEdge.current?.setAttribute("opacity", (Math.max(0, tr - 0.32) * 0.21).toFixed(3));
    }

    // Shift lights wake left-to-right as the revs close on the change.
    if (shiftG.current && !f.suppress) {
      if (!f.leds) {
        f.leds = shiftG.current.querySelectorAll("[data-led]");
        f.blooms = shiftG.current.querySelectorAll("[data-led-bloom]");
      }
      const lit = ((rpm - LIGHTS_FROM) / (SHIFT_RPM - LIGHTS_FROM)) * SHIFT_LIGHTS;
      for (let i = 0; i < f.leds.length; i++) {
        const k = Math.max(0, Math.min(1, lit - i));
        f.leds[i].setAttribute("opacity", (0.08 + k * 0.92).toFixed(3));
        f.blooms[i].setAttribute("opacity", (k * k * 0.5).toFixed(3));
      }
    }

    // Redline segments light in order once the needle is into the zone.
    if (redlineG.current && !f.suppress) {
      if (!f.segs) f.segs = redlineG.current.querySelectorAll("[data-seg]");
      const into = ((rpm - REDLINE) / (TACHO.max - REDLINE)) * f.segs.length;
      for (let i = 0; i < f.segs.length; i++) {
        const k = Math.max(0, Math.min(1, into - i));
        f.segs[i].setAttribute("opacity", (0.32 + k * 0.68).toFixed(3));
      }
    }
  }, []);

  const setFuel = useCallback((level) => {
    fuelNeedle.current?.setAttribute("transform", `rotate(${subAngle(level).toFixed(2)} 200 190)`);
  }, []);

  /* ---- gear roller ---------------------------------------------------- */

  const rollGear = useCallback(
    (index, instant = false) => {
      const el = gearRoller.current;
      if (!el) return;
      const y = -index * GEAR_H;
      if (instant || still) {
        el.setAttribute("transform", `translate(0 ${y})`);
        return;
      }
      loadGsap().then(({ gsap }) => {
        if (!gearRoller.current) return;
        // A real counter wheel overruns a touch and settles back.
        gsap.to(
          { v: Number(gearRoller.current.dataset.y || 0) },
          {
            v: y,
            duration: 0.52,
            ease: "back.out(1.7)",
            onUpdate() {
              const cur = this.targets()[0].v;
              gearRoller.current?.setAttribute("transform", `translate(0 ${cur.toFixed(2)})`);
            },
            onComplete() {
              if (gearRoller.current) gearRoller.current.dataset.y = String(y);
            },
          }
        );
      });
    },
    [still]
  );

  /* ---- one-off lighting effects --------------------------------------- */

  /** Ring of light travelling the dial, fired on each change. */
  const firePulse = useCallback(
    (gsap) => {
      if (still) return;
      [speedPulse.current, rpmPulse.current].forEach((el, i) => {
        if (!el) return;
        gsap.fromTo(
          el,
          { opacity: 0.55, attr: { r: 120 } },
          { opacity: 0, attr: { r: 178 }, duration: 0.6, ease: "power2.out", delay: i * 0.04 }
        );
      });
    },
    [still]
  );

  /** The whole binnacle takes the shift, the way a car settles on a change. */
  const fireJolt = useCallback(
    (gsap) => {
      if (still || !jolt.current) return;
      gsap.fromTo(
        jolt.current,
        { y: 0 },
        { y: 3.5, duration: 0.09, ease: "power2.out", yoyo: true, repeat: 1 }
      );
    },
    [still]
  );

  /* ---- motions ------------------------------------------------------- */

  const buildSegment = useCallback(
    (gsap, from, to) => {
      const tl = gsap.timeline();
      const forward = to > from;

      if (forward) {
        // The rev drop from the change that just happened, while road speed
        // carries straight on through it — the speedometer never stalls.
        // `power4.out` is the clutch coming back in: sharp, then settling.
        tl.to(
          engine.current,
          { rpm: cruiseFor(from), duration: T_SHIFT, ease: "back.out(1.5)", onUpdate: apply },
          0
        )
          .to(
            engine.current,
            { speed: markerFor(to), duration: T_SEGMENT, ease: "none", onUpdate: apply },
            0
          )
          // Revs build back toward the next change, pulling harder low down
          // and tailing off as they load up against the limiter.
          .to(
            engine.current,
            {
              rpm: SHIFT_RPM,
              duration: T_SEGMENT - T_SHIFT,
              ease: "power1.inOut",
              onUpdate: apply,
            },
            T_SHIFT
          );
      } else {
        // Wrapping back to the first service: brake, with a rev-matched blip.
        tl.to(
          engine.current,
          { speed: markerFor(to), duration: 2.0, ease: "power2.inOut", onUpdate: apply },
          0
        )
          .to(engine.current, { rpm: 0.95, duration: 0.6, ease: "power2.out", onUpdate: apply }, 0)
          .to(engine.current, { rpm: 4.4, duration: 0.3, ease: "power2.out", onUpdate: apply }, 0.9)
          .to(
            engine.current,
            { rpm: cruiseFor(to), duration: 0.7, ease: "power2.inOut", onUpdate: apply },
            1.3
          );
      }
      return tl;
    },
    [apply]
  );

  /** A manual jump: go straight there with a matching rev response. */
  const driveTo = useCallback(
    (index) => {
      const target = markerFor(index);
      const faster = target > engine.current.speed;
      loadGsap().then(({ gsap }) => {
        gsap.killTweensOf(engine.current);
        gsap
          .timeline()
          .to(
            engine.current,
            { speed: target, duration: 0.9, ease: "back.out(1.15)", onUpdate: apply },
            0
          )
          .to(
            engine.current,
            { rpm: faster ? 5.2 : 3.0, duration: 0.3, ease: "back.out(1.3)", onUpdate: apply },
            0
          )
          .to(
            engine.current,
            { rpm: cruiseFor(index), duration: 0.7, ease: "power2.inOut", onUpdate: apply },
            0.34
          );
        firePulse(gsap);
      });
    },
    [apply, firePulse]
  );

  /* ---- ignition, once, when the cluster first comes into view --------- */

  const calibrated = useRef(false);
  useEffect(() => {
    if (!ready || !armed || calibrated.current) return;
    calibrated.current = true;

    // Coolant sits at its midpoint and stays there — decorative, matching the
    // reference, and deliberately not animated so it cannot read as live data.
    tempNeedle.current?.setAttribute("transform", `rotate(${subAngle(0.5).toFixed(2)} 200 190)`);
    rollGear(activeRef.current, true);

    if (still) {
      engine.current = {
        rpm: cruiseFor(activeRef.current),
        speed: markerFor(activeRef.current),
      };
      apply();
      setFuel(1 - (activeRef.current / Math.max(1, n - 1)) * 0.7);
      stage.current
        ?.querySelectorAll(".cockpit-ignite")
        .forEach((el) => el.style.setProperty("opacity", "1"));
      return;
    }

    // If the animation bundle never arrives, the cluster must not stay dark.
    const failsafe = window.setTimeout(() => {
      stage.current
        ?.querySelectorAll(".cockpit-ignite")
        .forEach((el) => el.style.setProperty("opacity", "1"));
    }, 1200);

    fx.current.suppress = true;

    loadGsap().then(({ gsap }) => {
      window.clearTimeout(failsafe);
      if (!stage.current) return;

      // Scoped to this cluster, so the selector strings below cannot reach
      // another instance of it elsewhere on the page.
      gsap.context(() => {
        const tl = gsap.timeline();

        // 1–2. The binnacle comes up out of the dark and the trim catches light.
        tl.fromTo(
          housing.current,
          { opacity: 0, scale: 0.985 },
          { opacity: 1, scale: 1, duration: 0.6, ease: "power2.out" },
          0
        )
          .fromTo(
            ".cockpit-sheen",
            { xPercent: -130, opacity: 0 },
            { xPercent: 130, opacity: 1, duration: 1, ease: "power2.inOut" },
            0.08
          )
          // 3. Both dials strike their edge ring…
          .fromTo(
            [speedEdge.current, rpmEdge.current],
            { attr: { opacity: 0 } },
            { attr: { opacity: 0.32 }, duration: 0.3, ease: "power2.out" },
            0.22
          )
          // 4. …and the tick work and numerals come up under it.
          .fromTo(
            ".cluster-face",
            { opacity: 0 },
            { opacity: 1, duration: 0.5, stagger: 0.08, ease: "power2.out" },
            0.3
          )
          .to([speedEdge.current, rpmEdge.current], { attr: { opacity: 0.04 }, duration: 0.45 }, 0.62);

        // 5. Calibration sweep: both needles to the stop and back.
        tl.to(
          engine.current,
          { rpm: TACHO.max, speed: SPEEDO.max, duration: 0.95, ease: "power2.inOut", onUpdate: apply },
          0.7
        ).to(engine.current, {
          rpm: IDLE_RPM,
          speed: 0,
          duration: 0.65,
          ease: "power2.in",
          onUpdate: apply,
        });

        // 6. Shift lights run a chase, right to left, then go out.
        tl.add(() => {
          const leds = shiftG.current?.querySelectorAll("[data-led]");
          if (!leds?.length) return;
          gsap.fromTo(
            leds,
            { attr: { opacity: 1 } },
            {
              attr: { opacity: 0.08 },
              duration: 0.26,
              stagger: { each: 0.055, from: "end" },
              ease: "power1.in",
            }
          );
        });

        // 7. Centre display powers on.
        tl.fromTo(
          content.current,
          { opacity: 0, y: 14, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.55, ease: "power3.out" },
          "<"
        ).fromTo(centreGlow.current, { opacity: 0 }, { opacity: 1, duration: 0.9 }, "<");

        // 8. Hand the instruments back and pull away on the first service.
        tl.add(() => {
          fx.current.suppress = false;
        }, "<0.45")
          .to(engine.current, { rpm: SHIFT_RPM, duration: 1, ease: "power1.in", onUpdate: apply })
          .to(
            engine.current,
            {
              speed: markerFor(activeRef.current),
              duration: 1,
              ease: "power1.in",
              onUpdate: apply,
            },
            "<"
          )
          .to(engine.current, {
            rpm: cruiseFor(activeRef.current),
            duration: T_SHIFT,
            ease: "back.out(1.5)",
            onUpdate: apply,
          });
      }, stage);
    });
  }, [ready, armed, still, apply, setFuel, rollGear, n]);

  /* ---- glass reflection sweep, occasional ----------------------------- */

  useEffect(() => {
    if (!ready || still || !armed) return;
    let tl;
    loadGsap().then(({ gsap }) => {
      const targets = [speedSweep.current, rpmSweep.current].filter(Boolean);
      if (!targets.length) return;
      // Transform-only and widely spaced, so it reads as a room light passing
      // rather than a loop running.
      tl = gsap.timeline({ repeat: -1, repeatDelay: 7.5, delay: 4 });
      tl.fromTo(
        targets,
        { x: -460 },
        { x: 460, duration: 1.9, ease: "power1.inOut", stagger: 0.22 }
      );
    });
    return () => tl?.kill();
  }, [ready, still, armed]);

  /* ---- pointer parallax ------------------------------------------------ */

  useEffect(() => {
    const el = stage.current;
    if (!el || still || !ready) return;
    // Tilt is a pointing affordance; on touch it would just lag the scroll.
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let wroteX = 0;
    let wroteY = 0;

    // Rotating the cluster re-rasterises two large SVG dials, so the transform
    // must not change every frame. Quantising to this step cuts the writes to
    // a handful per gesture; the CSS transition blends between them on the
    // compositor, which costs nothing per frame.
    const STEP = 0.08;
    const snap = (v) => Math.round(v / STEP) * STEP;

    const write = () => {
      raf = 0;
      const sx = snap(tx);
      const sy = snap(ty);
      if (sx === wroteX && sy === wroteY) return;
      wroteX = sx;
      wroteY = sy;
      el.style.setProperty("--px", sx.toFixed(3));
      el.style.setProperty("--py", sy.toFixed(3));
    };

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      // Clamped so a pointer far outside the cluster cannot crank the tilt.
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      tilt.current?.setAttribute("data-tracking", "1");
      if (!raf) raf = requestAnimationFrame(write);
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      tilt.current?.removeAttribute("data-tracking");
      // Forced, so releasing always returns to centre even if the last
      // quantised value already matched.
      wroteX = NaN;
      if (!raf) raf = requestAnimationFrame(write);
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
      el.style.removeProperty("--px");
      el.style.removeProperty("--py");
    };
  }, [ready, still]);

  /* ---- manual selection ------------------------------------------------ */

  useEffect(() => {
    if (!calibrated.current) return;
    rollGear(active);
    if (advancing.current) {
      advancing.current = false;
      return;
    }
    if (still) {
      engine.current = { rpm: cruiseFor(active), speed: markerFor(active) };
      apply();
    } else {
      driveTo(active);
    }
    setFuel(1 - (active / Math.max(1, n - 1)) * 0.7);
  }, [active, driveTo, apply, setFuel, rollGear, n, still]);

  /* ---- automatic transmission ------------------------------------------ */

  useEffect(() => {
    if (!running || still) return;

    let tl;
    let cancelled = false;
    const next = (active + 1) % n;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      tl = gsap.timeline({
        onComplete: () => {
          // The shift itself: light pulse, binnacle settles, gear rolls over,
          // service advances. All on the same frame, so they read as one event.
          firePulse(gsap);
          fireJolt(gsap);
          advancing.current = true;
          setActive(next);
          setFuel(1 - (next / Math.max(1, n - 1)) * 0.7);
        },
      });
      tl.add(buildSegment(gsap, active, next));
    });

    return () => {
      cancelled = true;
      tl?.kill();
    };
  }, [running, active, n, still, buildSegment, setActive, setFuel, firePulse, fireJolt]);

  /* ---- centre panel transition ----------------------------------------- */

  useEffect(() => {
    if (!ready || still || !content.current || !calibrated.current) return;
    let ctx;
    loadGsap().then(({ gsap }) => {
      if (!content.current) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          content.current.children,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: T_CONTENT, stagger: 0.045, ease: "power2.out" }
        );
      }, content);
    });
    return () => ctx?.revert();
  }, [active, ready, still]);

  /* ---- render ----------------------------------------------------------- */

  const s = services[active];
  const hasOffer = withOffer.has(s.id);

  /* The gear indicator, dropped into the tachometer face. A column of digits
     behind a one-cell window — a counter wheel, not a crossfade. */
  const gearIndicator = (
    <>
      <defs>
        <clipPath id="gear-window">
          <rect x="150" y={GEAR_Y - 30} width="100" height="52" />
        </clipPath>
      </defs>
      <text
        x="200"
        y="242"
        fill="#6b6b75"
        fontFamily="var(--font-mono-face), monospace"
        fontSize="12"
        letterSpacing="4"
        textAnchor="middle"
      >
        GEAR
      </text>
      <g clipPath="url(#gear-window)">
        <g ref={gearRoller} transform="translate(0 0)" data-y="0">
          {services.map((svc, i) => (
            <text
              key={svc.id}
              x="200"
              y={GEAR_Y + i * GEAR_H}
              fill="#F2F0ED"
              fontFamily="var(--font-barlow-condensed), sans-serif"
              fontStyle="italic"
              fontWeight="800"
              fontSize="52"
              textAnchor="middle"
              dominantBaseline="central"
            >
              {i + 1}
            </text>
          ))}
        </g>
      </g>
    </>
  );

  return (
    <div
      ref={stage}
      className="cockpit-stage relative w-full [container-type:inline-size] sm:aspect-[1440/480]"
      role="group"
      aria-label="Service instrument cluster"
    >
      <div ref={tilt} className="cockpit-tilt relative h-full w-full">
        <div ref={jolt} className="relative h-full w-full">
          {/* ================= HOUSING ================= */}
          <div
            ref={housing}
            className="cockpit-ignite pointer-events-none absolute inset-0 hidden sm:block"
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* Moulded shell */}
            <div className="cockpit-shell absolute inset-0 [clip-path:polygon(0_14%,2.2%_0,97.8%_0,100%_14%,100%_86%,97.8%_100%,2.2%_100%,0_86%)]" />

            {/* Binnacle hood shading the top of the cluster */}
            <div className="absolute inset-x-0 top-0 h-[34%] bg-[linear-gradient(180deg,rgba(0,0,0,0.78),transparent)] [clip-path:polygon(0_41%,2.2%_0,97.8%_0,100%_41%,100%_100%,0_100%)]" />

            {/* Brushed rail across the top, with the ignition sheen that runs
                along it once at startup. */}
            <div className="absolute inset-x-[6%] top-[11%] h-px overflow-hidden">
              <div className="cockpit-trim absolute inset-0 opacity-70" />
              <div className="cockpit-sheen absolute inset-y-0 w-1/3 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.95),transparent)] opacity-0" />
            </div>
            <div className="absolute inset-x-[6%] top-[13.5%] h-px bg-white/[0.05]" />

            {/* Dial wells, sunk into the shell behind each gauge */}
            {["left-[2.5%]", "right-[2.5%]"].map((side) => (
              <div
                key={side}
                className={`absolute ${side} top-[2%] aspect-square h-[96%] rounded-full`}
                style={{ transform: "translateZ(8px)" }}
              >
                <div className="cockpit-well absolute inset-[1.5%] rounded-full" />
                {/* Outer trim frame around the recess */}
                <div className="cockpit-trim absolute inset-0 rounded-full opacity-45 [mask-image:radial-gradient(circle,transparent_93%,#000_93.5%)]" />
                {/* Occlusion where the shell meets the frame */}
                <div className="absolute -inset-[3%] rounded-full shadow-[0_10px_26px_rgba(0,0,0,0.85)]" />
              </div>
            ))}

            {/* Centre console plinth, standing slightly proud */}
            <div
              className="absolute inset-y-[9%] left-[33.5%] right-[33.5%] rounded-[14px]"
              style={{ transform: "translateZ(14px)" }}
            >
              <div className="cockpit-carbon absolute inset-0 rounded-[14px] bg-[linear-gradient(176deg,#151518,#0a0a0c_60%,#070708)] shadow-[inset_0_1px_0_rgba(255,255,255,0.07),inset_0_-10px_22px_rgba(0,0,0,0.8),0_14px_30px_rgba(0,0,0,0.7)]" />
              <div className="absolute inset-x-[7%] top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.22),transparent)]" />
              {/* Ambient wash from the display itself */}
              <div
                ref={centreGlow}
                className="absolute inset-0 rounded-[14px] bg-[radial-gradient(60%_52%_at_50%_42%,rgba(255,84,46,0.13),transparent_72%)] opacity-0"
              />
            </div>

            {/* Glass sheet over the whole binnacle, with a specular blob that
                follows the pointer. */}
            <div className="cockpit-glass absolute inset-0 [clip-path:polygon(0_14%,2.2%_0,97.8%_0,100%_14%,100%_86%,97.8%_100%,2.2%_100%,0_86%)]" />
            {/* The specular blob that tracks the pointer. Its gradient is fixed
                and the element is *moved* — putting --px into the gradient's
                position instead repaints a full-size gradient every frame,
                which halved the frame rate on its own. A transform composites. */}
            <div className="absolute inset-0 overflow-hidden [clip-path:polygon(0_14%,2.2%_0,97.8%_0,100%_14%,100%_86%,97.8%_100%,2.2%_100%,0_86%)]">
              <div
                className="absolute inset-[-25%] opacity-[0.55]"
                style={{
                  transform:
                    "translate3d(calc(var(--px, 0) * 17%), calc(var(--py, 0) * 13%), 42px)",
                  background:
                    "radial-gradient(30% 42% at 50% 44%, rgba(255,255,255,0.07), transparent 68%)",
                  willChange: "transform",
                }}
              />
            </div>
          </div>

          {/* ================= GAUGES ================= */}

          <div className="flex gap-3 sm:block">
            {/* ---- Speedometer (left) ---- */}
            <div className="cluster-face cockpit-ignite aspect-square w-1/2 sm:absolute sm:left-[2.5%] sm:top-[2%] sm:h-[96%] sm:w-auto">
              <ClusterGauge
                id="speedo"
                min={SPEEDO.min}
                max={SPEEDO.max}
                majorStep={SPEEDO.step}
                minorsPerMajor={4}
                skipLabel={(v) => v === 0}
                scaleLabel="km/h"
                sub={{ left: "0", mid: "1/2", right: "1" }}
                needleRef={speedNeedle}
                subNeedleRef={fuelNeedle}
                progressRef={speedArc}
                progressCoreRef={speedArcCore}
                edgeGlowRef={speedEdge}
                pulseRef={speedPulse}
                sweepRef={speedSweep}
              />
            </div>

            {/* ---- Tachometer (right) ---- */}
            <div className="cluster-face cockpit-ignite aspect-square w-1/2 sm:absolute sm:right-[2.5%] sm:top-[2%] sm:h-[96%] sm:w-auto">
              <ClusterGauge
                id="tacho"
                min={TACHO.min}
                max={TACHO.max}
                majorStep={TACHO.step}
                minorsPerMajor={5}
                scaleLabel="x1000/min"
                redFrom={REDLINE}
                sub={{ left: "50", mid: "90", right: "130", redTail: true }}
                needleRef={rpmNeedle}
                subNeedleRef={tempNeedle}
                progressRef={rpmArc}
                progressCoreRef={rpmArcCore}
                redlineRef={redlineG}
                shiftLightsRef={shiftG}
                edgeGlowRef={rpmEdge}
                pulseRef={rpmPulse}
                sweepRef={rpmSweep}
              >
                {gearIndicator}
              </ClusterGauge>
            </div>
          </div>

          {/* ================= CENTRE SERVICE PANEL ================= */}

          <div className="relative mt-5 flex flex-col items-center justify-center text-center sm:absolute sm:inset-y-[14%] sm:left-[35.5%] sm:right-[35.5%] sm:mt-0">
            <button
              type="button"
              onClick={() => onOpenDetail(active)}
              className="group flex w-full flex-col items-center text-center outline-offset-4"
            >
              <div ref={content} className="cockpit-ignite flex w-full flex-col items-center">
                {/* A technical illustration of the job. Most visitors will not
                    read a category label, but everyone recognises a spray gun
                    or a polisher.

                    It stays a drawing even once the service has a photograph.
                    This is the centre display of an instrument cluster — the
                    thing around it is dials, bezels and schematics, and a
                    photograph dropped into the middle of it stops reading as
                    an instrument and starts reading as a different website.
                    The photographs live in the strip underneath, where being
                    photographs is the entire point. */}
                <span className="relative block aspect-[3/2] w-[74%] overflow-hidden">
                  <ServiceSchematic
                    key={s.id}
                    variant={s.art}
                    still={still}
                    paused={!live && !still}
                    className="transition-opacity duration-500 group-hover:opacity-90"
                  />
                </span>

                <p className="mt-[3%] line-clamp-1 font-sans text-[0.62rem] uppercase tracking-[0.18em] text-[#77777B] sm:text-[clamp(0.4rem,0.78cqw,0.66rem)]">
                  {s.category}
                </p>

                <h3 className="mt-1.5 font-display text-[1.3rem] font-extrabold uppercase leading-[1.05] tracking-[0.06em] text-[#E8E5E2] transition-colors duration-300 group-hover:text-white sm:mt-[1.5%] sm:text-[clamp(0.85rem,2.1cqw,1.8rem)]">
                  {s.name}
                </h3>

                <p className="mt-2 line-clamp-2 font-sans text-[0.82rem] leading-snug text-[#9A9A9E] sm:mt-[2%] sm:text-[clamp(0.4rem,0.8cqw,0.7rem)]">
                  {s.tagline}
                </p>

                {hasOffer && (
                  <span className="mt-[2.5%] font-sans text-[0.58rem] tracking-[0.2em] text-[#FF542E]">
                    OFFER
                  </span>
                )}

                <span className="mt-[2.5%] font-sans text-[0.55rem] tracking-[0.22em] text-[#5B5C60] opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:text-[clamp(0.36rem,0.68cqw,0.56rem)]">
                  TAP FOR DETAILS
                </span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
