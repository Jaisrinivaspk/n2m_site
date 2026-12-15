"use client";

/**
 * Single lazy loader for GSAP and its plugins, so the whole animation layer
 * lands in one shared chunk instead of one per component.
 */
let pending;

export function loadGsap() {
  if (pending) return pending;

  pending = Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
    import("gsap/SplitText"),
    import("gsap/DrawSVGPlugin"),
  ]).then(([core, st, split, draw]) => {
    const gsap = core.gsap ?? core.default;
    const { ScrollTrigger } = st;
    const { SplitText } = split;
    const { DrawSVGPlugin } = draw;

    gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);
    gsap.defaults({ ease: "power3.out", duration: 0.9 });

    return { gsap, ScrollTrigger, SplitText };
  });

  return pending;
}
