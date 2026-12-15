"use client";

import { useEffect, useRef } from "react";
import { loadGsap } from "@/lib/gsap";
import { useMotionTier, TIERS } from "./MotionProvider";

/**
 * Headline reveal. Lines are masked and swung up from below, one after another.
 *
 * SplitText rewrites the element's children into its own wrapper nodes, which
 * is DOM React believes it owns. Leaving it split is what produces
 * "removeChild: the node to be removed is not a child of this node" when the
 * route changes and React tries to unmount the original children.
 *
 * So the split is reverted the moment the animation finishes — the reveal only
 * ever plays once, and afterwards the element holds exactly the markup React
 * rendered. `autoSplit` is deliberately off for the same reason: it re-splits
 * asynchronously on font load and resize, outside React's knowledge.
 */
export default function SplitHeading({
  as: Tag = "h2",
  children,
  className = "",
  type = "lines",
  immediate = false,
  delay = 0,
  stagger = 0.085,
  start = "top 90%",
  ...rest
}) {
  const ref = useRef(null);
  const { tier, ready } = useMotionTier();

  useEffect(() => {
    const el = ref.current;
    if (!el || !ready) return;

    if (tier === TIERS.STILL) {
      el.style.opacity = "1";
      return;
    }

    let ctx;
    let split;
    let done = false;
    let cancelled = false;

    const restore = () => {
      if (done) return;
      done = true;
      try {
        split?.revert();
      } catch {
        /* already detached */
      }
      split = null;
    };

    const failsafe = window.setTimeout(() => {
      el.style.opacity = "1";
    }, 900);

    loadGsap()
      .then(({ gsap, SplitText }) => {
        if (cancelled || !ref.current) return;
        window.clearTimeout(failsafe);

        // Wait for webfonts so the split measures real glyph metrics.
        const run = () => {
          if (cancelled || !ref.current) return;

          ctx = gsap.context(() => {
            split = new SplitText(el, {
              type: type === "chars" ? "lines,chars" : "lines",
              linesClass: "line-mask",
            });

            const targets = type === "chars" ? split.chars : split.lines;
            gsap.set(el, { opacity: 1 });

            gsap.from(targets, {
              yPercent: 115,
              rotate: type === "chars" ? 4 : 2,
              duration: 1.05,
              ease: "expo.out",
              stagger,
              delay,
              onComplete: restore,
              ...(immediate
                ? {}
                : { scrollTrigger: { trigger: el, start, once: true } }),
            });
          }, el);
        };

        if (document.fonts?.ready) document.fonts.ready.then(run);
        else run();
      })
      .catch(() => {
        el.style.opacity = "1";
      });

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
      restore();
      ctx?.revert();
      if (ref.current) ref.current.style.opacity = "1";
    };
  }, [ready, tier, type, immediate, delay, stagger, start]);

  return (
    <Tag ref={ref} className={className} data-split {...rest}>
      {children}
    </Tag>
  );
}
