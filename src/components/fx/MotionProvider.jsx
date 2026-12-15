"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { detectTier, atLeast, TIERS } from "@/lib/capability";
import { loadGsap } from "@/lib/gsap";

const MotionCtx = createContext({ tier: TIERS.LITE, ready: false });

export function MotionProvider({ children }) {
  // Server and first client paint agree on "lite" so hydration never mismatches;
  // the real tier is resolved in an effect and upgrades the page afterwards.
  const [tier, setTier] = useState(TIERS.LITE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const resolve = () => setTier(detectTier());
    resolve();
    setReady(true);

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", resolve);
    return () => mq.removeEventListener("change", resolve);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.motion = tier;
  }, [tier]);

  // Warm the animation bundle as soon as we know motion is wanted. Without
  // this each component asked for it from its own effect, so the chunk did
  // not land until ~1.2s and every scroll reveal sat invisible until then.
  useEffect(() => {
    if (!ready || tier === TIERS.STILL) return;
    const idle = window.requestIdleCallback ?? ((fn) => window.setTimeout(fn, 1));
    const id = idle(() => loadGsap().catch(() => {}));
    return () => window.cancelIdleCallback?.(id);
  }, [ready, tier]);

  return <MotionCtx.Provider value={{ tier, ready }}>{children}</MotionCtx.Provider>;
}

export const useMotionTier = () => useContext(MotionCtx);

/** `useCan("full")` — true once the device has proven it can handle that tier. */
export function useCan(min) {
  const { tier, ready } = useMotionTier();
  return ready && atLeast(tier, min);
}

export { TIERS };
