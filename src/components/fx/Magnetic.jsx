"use client";

import { cloneElement, useEffect, useRef } from "react";
import { useCan, TIERS } from "./MotionProvider";

/**
 * Pulls its child toward the pointer. Wraps a single element and attaches to it
 * directly, so it adds no extra DOM.
 */
export default function Magnetic({ children, strength = 0.34, radius = 90 }) {
  const ref = useRef(null);
  const full = useCan(TIERS.FULL);

  useEffect(() => {
    const el = ref.current;
    if (!el || !full) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let raf;
    const cur = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const reach = Math.max(r.width, r.height) / 2 + radius;

      if (dist < reach) {
        target.x = dx * strength;
        target.y = dy * strength;
      } else {
        target.x = 0;
        target.y = 0;
      }
    };

    const loop = () => {
      cur.x += (target.x - cur.x) * 0.15;
      cur.y += (target.y - cur.y) * 0.15;
      if (Math.abs(cur.x) < 0.01 && Math.abs(cur.y) < 0.01) {
        cur.x = 0;
        cur.y = 0;
      }
      el.style.translate = `${cur.x.toFixed(2)}px ${cur.y.toFixed(2)}px`;
      raf = requestAnimationFrame(loop);
    };
    loop();

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      el.style.translate = "";
    };
  }, [full, strength, radius]);

  return cloneElement(children, { ref });
}
