"use client";

import { useEffect, useRef } from "react";
import { loadGsap } from "@/lib/gsap";
import { useMotionTier, TIERS } from "./MotionProvider";

const VARIANTS = {
  up: { y: 40, opacity: 0 },
  fade: { opacity: 0 },
  left: { x: -48, opacity: 0 },
  right: { x: 48, opacity: 0 },
  scale: { scale: 0.92, opacity: 0 },
  clip: { clipPath: "inset(0 0 100% 0)", y: 24 },
};

const RESET = {
  y: 0,
  x: 0,
  opacity: 1,
  scale: 1,
  clipPath: "inset(0 0 0% 0)",
};

/**
 * Scroll-reveals its children.
 *
 * The hidden start state is applied by CSS (see globals.css) rather than by
 * GSAP, because GSAP arrives one dynamic import late — long enough for the
 * content to paint visible and then snap backwards. CSS gates that start state
 * behind `html.js`, so a no-JS visitor simply gets the finished layout.
 *
 * With `stagger`, direct children animate in sequence instead of the wrapper
 * moving as a single block.
 */
export default function Reveal({
  as: Tag = "div",
  variant = "up",
  delay = 0,
  stagger = 0,
  duration = 0.95,
  start = "top 92%",
  className = "",
  children,
  ...rest
}) {
  const ref = useRef(null);
  const { tier, ready } = useMotionTier();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Reduced motion, or the tier resolved to still: show everything now.
    if (ready && tier === TIERS.STILL) {
      el.removeAttribute("data-reveal");
      el.removeAttribute("data-reveal-group");
      return;
    }
    if (!ready) return;

    let ctx;
    let cancelled = false;

    // If GSAP never arrives, don't leave the page blank.
    const failsafe = window.setTimeout(() => {
      el.removeAttribute("data-reveal");
      el.removeAttribute("data-reveal-group");
    }, 900);

    loadGsap()
      .then(({ gsap }) => {
        if (cancelled || !ref.current) return;
        window.clearTimeout(failsafe);

        const from = VARIANTS[variant] ?? VARIANTS.up;
        const targets = stagger ? Array.from(el.children) : el;
        const resetKeys = Object.fromEntries(
          Object.keys(from).map((k) => [k, RESET[k]])
        );

        ctx = gsap.context(() => {
          gsap.set(targets, from);
          // Hand control to GSAP before releasing the CSS start state, so the
          // element never renders unstyled between the two.
          el.removeAttribute("data-reveal");
          el.removeAttribute("data-reveal-group");

          gsap.to(targets, {
            ...resetKeys,
            duration,
            delay,
            stagger,
            ease: "power3.out",
            clearProps: "clipPath",
            scrollTrigger: { trigger: el, start, once: true },
          });
        }, el);
      })
      .catch(() => {
        el.removeAttribute("data-reveal");
        el.removeAttribute("data-reveal-group");
      });

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
      ctx?.revert();
    };
  }, [ready, tier, variant, delay, stagger, duration, start]);

  const gate = stagger
    ? { "data-reveal-group": variant }
    : { "data-reveal": variant };

  return (
    <Tag ref={ref} className={className} {...gate} {...rest}>
      {children}
    </Tag>
  );
}
