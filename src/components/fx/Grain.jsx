"use client";

import { useCan, TIERS } from "./MotionProvider";

/** Full-viewport film grain. Cheap, but still pointless on a phone. */
export default function Grain() {
  const full = useCan(TIERS.FULL);
  if (!full) return null;
  return (
    <div
      aria-hidden="true"
      className="grain pointer-events-none fixed inset-0 z-[80] overflow-hidden"
    />
  );
}
