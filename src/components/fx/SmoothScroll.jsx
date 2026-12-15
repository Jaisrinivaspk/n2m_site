"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useMotionTier, TIERS } from "./MotionProvider";

/**
 * Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger stays in sync.
 * Skipped entirely at the "still" tier — hijacking scroll is exactly what
 * prefers-reduced-motion is asking us not to do.
 */
export default function SmoothScroll() {
  const { tier, ready } = useMotionTier();
  const pathname = usePathname();

  useEffect(() => {
    if (!ready || tier === TIERS.STILL) return;

    let lenis;
    let gsap;
    let ScrollTrigger;
    let cancelled = false;
    let onTick;
    let ro;
    let refreshId;

    (async () => {
      const [{ default: Lenis }, gsapMod, stMod] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;

      gsap = gsapMod.gsap ?? gsapMod.default;
      ScrollTrigger = stMod.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        // Native momentum on touch is better than anything we can simulate.
        syncTouch: false,
        touchMultiplier: 1.6,
      });

      lenis.on("scroll", ScrollTrigger.update);

      onTick = (time) => lenis.raf(time * 1000);
      gsap.ticker.add(onTick);
      gsap.ticker.lagSmoothing(0);

      window.__lenis = lenis;
      ScrollTrigger.refresh();

      // ScrollTrigger measures every trigger once and caches the result. It
      // re-measures on resize and on `load`, but lazy images below the fold
      // arrive after `load` and each one pushes the page taller — which left
      // every trigger underneath it aimed at a scroll offset that no longer
      // existed, so reveals fired early, late, or already past their start.
      // Watching the document height catches images, webfonts and the 3D
      // canvas alike. Debounced, because refresh() forces layout.
      ro = new ResizeObserver(() => {
        window.clearTimeout(refreshId);
        refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 180);
      });
      ro.observe(document.body);
    })();

    return () => {
      cancelled = true;
      window.clearTimeout(refreshId);
      ro?.disconnect();
      if (gsap && onTick) gsap.ticker.remove(onTick);
      lenis?.destroy();
      delete window.__lenis;
    };
  }, [ready, tier]);

  // New route: jump to the top and re-measure every trigger.
  useEffect(() => {
    window.__lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
    const id = window.setTimeout(() => {
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => ScrollTrigger.refresh());
    }, 180);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return null;
}
