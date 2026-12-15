/**
 * Decides how much motion this device should actually render.
 *
 *   "still" — user asked for reduced motion. Nothing animates.
 *   "lite"  — low-powered / data-saving / small device. Compositor-only CSS and
 *             GSAP transforms, no WebGL, no canvas particles, no custom cursor.
 *   "full"  — everything: WebGL hero, 3D wheel, particle field, scroll pinning.
 *
 * Most Chennai traffic is mid-range Android, so "lite" is the honest default
 * until a device proves it can do better.
 */

export const TIERS = { STILL: "still", LITE: "lite", FULL: "full" };

function hasWebGL2() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2"));
  } catch {
    return false;
  }
}

export function detectTier() {
  if (typeof window === "undefined") return TIERS.LITE;

  // ?motion=lite / still / full forces a tier. Lets anyone preview the
  // low-powered experience from a desktop without faking a device.
  const forced = new URLSearchParams(window.location.search).get("motion");
  if (forced && Object.values(TIERS).includes(forced)) return forced;

  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return TIERS.STILL;
  }

  const conn = navigator.connection || {};
  if (conn.saveData) return TIERS.LITE;
  if (/(^|-)2g$/.test(conn.effectiveType || "")) return TIERS.LITE;

  const cores = navigator.hardwareConcurrency ?? 2;
  const memory = navigator.deviceMemory ?? 2; // Chromium only; absent on Safari
  if (cores <= 4 || memory <= 4) return TIERS.LITE;

  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  if (coarse && window.innerWidth < 1024) return TIERS.LITE;

  if (!hasWebGL2()) return TIERS.LITE;

  return TIERS.FULL;
}

export const atLeast = (tier, min) => {
  const order = [TIERS.STILL, TIERS.LITE, TIERS.FULL];
  return order.indexOf(tier) >= order.indexOf(min);
};
