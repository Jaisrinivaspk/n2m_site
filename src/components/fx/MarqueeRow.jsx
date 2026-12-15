"use client";

import { useState } from "react";

/**
 * A seamless marquee that holds when you ask it to, and not before.
 *
 * Pausing on hover sounds helpful and is not: the strip stops every time a
 * pointer crosses it on the way somewhere else, which reads as the page
 * stuttering. Holding is a decision here — click the strip, or use the
 * control, and it stays held until you release it.
 *
 * Clicks that land on a link are left alone. Those are navigation, and a
 * tile that both stopped the strip and opened a page would be doing two
 * things with one gesture.
 *
 * Focus is the exception that stays automatic. A keyboard cannot chase a
 * moving target, so tabbing in holds the strip whether or not anyone asked.
 *
 * The track carries the list twice and travels exactly half its own width.
 * Each half owns its trailing gap and the track itself has none — a gap
 * living between the halves makes each one half a gap short of half the
 * track, and the seam jumps every lap.
 */
export default function MarqueeRow({ children, duration = "36s", className = "" }) {
  const [held, setHeld] = useState(false);

  const onPointerUp = (e) => {
    if (e.target.closest("a, button")) return;
    setHeld((h) => !h);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setHeld((h) => !h)}
        aria-pressed={held}
        aria-label={held ? "Resume the services strip" : "Hold the services strip"}
        className="spec absolute -top-8 right-5 z-10 px-2 py-1 transition-colors hover:text-amber sm:right-8"
      >
        {held ? "Resume" : "Hold"}
      </button>

      <div className="marquee strip-fade" data-held={held ? "1" : "0"} onPointerUp={onPointerUp}>
        <div className="marquee-track flex w-max" style={{ "--marquee-duration": duration }}>
          <div className="flex gap-5 pr-5">{children}</div>
          <div className="flex gap-5 pr-5" aria-hidden="true" data-marquee-clone>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
