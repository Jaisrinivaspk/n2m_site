"use client";

import { useEffect, useRef } from "react";
import { loadGsap } from "@/lib/gsap";
import { useMotionTier, TIERS } from "./MotionProvider";

/**
 * Drifts its child against the scroll. `amount` is the total travel in pixels
 * across the element's full pass through the viewport; negative moves with the
 * scroll instead of against it.
 */
export default function Parallax({
  children,
  amount = 90,
  scale = false,
  className = "",
  as: Tag = "div",
}) {
  const ref = useRef(null);
  const { tier, ready } = useMotionTier();

  useEffect(() => {
    const el = ref.current;
    if (!el || !ready || tier === TIERS.STILL) return;

    let ctx;
    let cancelled = false;

    loadGsap().then(({ gsap }) => {
      if (cancelled || !ref.current) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { y: amount / 2, ...(scale ? { scale: 1.14 } : {}) },
          {
            y: -amount / 2,
            ...(scale ? { scale: 1 } : {}),
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }, el);
    });

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [ready, tier, amount, scale]);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
