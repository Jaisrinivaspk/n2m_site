"use client";

import { useEffect, useRef, useState } from "react";
import { config } from "@/lib/content";
import Odometer from "@/components/fx/Odometer";

/**
 * The band directly under the hero: the workshop's figures on mechanical
 * digit reels, set in a brushed housing.
 *
 * The reels only spin once, the first time the band comes into view — so the
 * whole row is held back until then rather than each column firing as it
 * individually crosses the threshold.
 */
export default function StatsBand() {
  const root = useRef(null);
  const [play, setPlay] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el || play) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setPlay(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [play]);

  return (
    <section
      ref={root}
      className="relative overflow-hidden border-b border-line bg-void"
      aria-label="Workshop at a glance"
    >
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-25" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_120%_at_50%_0%,rgba(227,27,27,0.09),transparent_70%)]" />

      {/* Brushed rail along the top edge, picking up the housing material. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.18),transparent)]" />

      <div className="relative mx-auto grid max-w-[1500px] grid-cols-2 gap-px bg-line lg:grid-cols-4">
        {config.stats.map((s, i) => (
          <div
            key={s.label}
            className="group relative bg-void px-6 py-12 text-center sm:px-8 sm:py-16"
          >
            <Odometer
              value={s.value}
              suffix={s.suffix}
              play={play}
              className="font-display text-[clamp(2.1rem,4.4vw,3.2rem)] font-bold leading-none"
            />

            <p className="mt-5 font-display text-[0.82rem] font-bold uppercase tracking-[0.16em] text-white">
              {s.label}
            </p>
            <p className="mt-1.5 text-[0.78rem] text-dim">{s.detail}</p>

            {/* Reads as the housing lighting up under the figure. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 bottom-0 h-px bg-[linear-gradient(90deg,transparent,#E8372A,transparent)] opacity-0 transition-opacity duration-500 group-hover:opacity-80"
            />
            <span className="spec absolute left-5 top-5 text-dim/40">
              {String(i + 1).padStart(2, "0")}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
