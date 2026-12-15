"use client";

import { useEffect, useRef } from "react";
import { loadGsap } from "@/lib/gsap";
import { useMotionTier, TIERS } from "./MotionProvider";

/**
 * A figure on mechanical digit reels, as a trip meter rolls over.
 *
 * Each column is a strip of digits inside a window. The strip carries three
 * full 0–9 cycles before the target digit, so spinning it to the end reads as
 * the drum turning up to speed and dropping into place rather than a number
 * simply changing. Columns start 60ms apart, left to right.
 *
 * The strip is translated by percentage of its own height, so the animation
 * is resolution-independent and needs no measurement.
 */

const CYCLES = 3;

function Reel({ digit, column, play }) {
  const strip = useRef(null);
  const { tier, ready } = useMotionTier();

  // Three full cycles, then the digit we are landing on.
  const items = [
    ...Array.from({ length: CYCLES * 10 }, (_, i) => i % 10),
    digit,
  ];
  const last = items.length - 1;
  const endPercent = -(last / items.length) * 100;

  useEffect(() => {
    const el = strip.current;
    if (!el || !ready || !play) return;

    if (tier === TIERS.STILL) {
      el.style.transform = `translateY(${endPercent}%)`;
      return;
    }

    let ctx;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled || !strip.current) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { yPercent: 0 },
          {
            yPercent: endPercent,
            // Long tail on the easing so the drum decelerates into the stop
            // instead of arriving at a constant speed.
            duration: 1.5 + column * 0.08,
            ease: "power4.out",
            delay: column * 0.06,
          }
        );
      }, el);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [ready, tier, play, endPercent, column]);

  return (
    <span
      className="relative inline-block overflow-hidden rounded-[0.18em] bg-[linear-gradient(180deg,#141416,#1d1e21_42%,#0d0d0f)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),inset_0_-2px_6px_rgba(0,0,0,0.9)]"
      style={{ height: "1.22em", width: "0.72em" }}
    >
      {/* The drum's curvature: dark at the lip, bright across the middle. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(180deg,rgba(0,0,0,0.75),transparent_28%,transparent_72%,rgba(0,0,0,0.8))]"
      />
      <span
        ref={strip}
        className="flex flex-col will-change-transform"
        style={{ transform: "translateY(0%)" }}
      >
        {items.map((d, i) => (
          <span
            key={i}
            className="flex shrink-0 items-center justify-center text-[#F2F0ED]"
            style={{ height: "1.22em" }}
          >
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

export default function Odometer({ value, suffix = "", play = true, className = "" }) {
  const digits = String(Math.abs(Math.round(value))).split("");

  return (
    <span
      className={`inline-flex items-center gap-[0.09em] tabular-nums ${className}`}
      role="img"
      aria-label={`${value}${suffix}`}
    >
      {digits.map((d, i) => (
        <Reel key={i} digit={Number(d)} column={i} play={play} />
      ))}
      {suffix && (
        <span aria-hidden="true" className="ml-[0.12em] text-[0.62em] text-[#9A9A9E]">
          {suffix}
        </span>
      )}
    </span>
  );
}
