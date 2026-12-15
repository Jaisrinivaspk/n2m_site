"use client";

import { useEffect, useRef, useState } from "react";
import { useCan, TIERS } from "./MotionProvider";

/**
 * Mounts a heavy WebGL visual only when it is worth it: the device cleared the
 * requested tier, the element is actually on screen, and the browser is idle.
 * Until then — and forever, on weaker hardware — `fallback` is what renders.
 */
export default function LazyVisual({
  children,
  fallback = null,
  tier = TIERS.FULL,
  rootMargin = "200px",
  className = "",
}) {
  const ref = useRef(null);
  const allowed = useCan(tier);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!allowed || live) return;
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = () => setLive(true);
        if ("requestIdleCallback" in window) {
          window.requestIdleCallback(start, { timeout: 1200 });
        } else {
          window.setTimeout(start, 180);
        }
      },
      { rootMargin }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [allowed, live, rootMargin]);

  return (
    <div ref={ref} className={className}>
      {live ? children : fallback}
    </div>
  );
}
