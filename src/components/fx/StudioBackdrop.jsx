"use client";

import Image from "next/image";
import { config } from "@/lib/content";

/**
 * The hero backdrop.
 *
 * Once `heroImage` is set in content/config.json the photograph fills this
 * entirely. Until then it is a plain dark room — deliberately plain. It used
 * to draw LED tubes and floor reflections, but a photograph is going here, so
 * anything elaborate would only be thrown away and would fight the headline
 * in the meantime.
 */
export default function StudioBackdrop() {
  const photo = config.heroImage;

  if (photo) {
    return (
      <div className="absolute inset-0">
        <Image src={photo} alt="" fill priority sizes="100vw" className="object-cover" />
        {/* Keeps the headline legible without flattening the photograph.
            This used to be one heavy radial covering the whole frame, which
            worked when the hero shot was brightly lit. A dark car in a dark
            room cannot survive that, so the darkening is banded instead:
            strong behind the nav and under the service strip, light across
            the middle where the car actually sits. */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.78)_0%,rgba(0,0,0,0.3)_22%,transparent_46%,transparent_62%,rgba(0,0,0,0.55)_100%)]" />
        {/* Just enough behind the headline block itself. */}
        <div className="absolute inset-0 bg-[radial-gradient(62%_46%_at_50%_40%,rgba(0,0,0,0.34),transparent_75%)]" />
        {/* Edge falloff, so the frame does not end on a hard line. */}
        <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_50%,transparent_55%,rgba(0,0,0,0.5)_100%)]" />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(135%_95%_at_50%_4%,#1b1c1e_0%,#111112_32%,#09090a_64%,#050506_100%)]" />

      {/* Floor plane, just enough to give the room a horizon. */}
      <div className="absolute inset-x-0 bottom-0 h-[34%] bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.025)_18%,rgba(0,0,0,0.5)_100%)]" />

      {/* Brand wash */}
      <div className="absolute inset-0 bg-[radial-gradient(58%_46%_at_50%_76%,rgba(227,27,27,0.16),transparent_72%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(40%_32%_at_22%_28%,rgba(255,196,0,0.05),transparent_72%)]" />

      <div className="absolute inset-0 bg-[radial-gradient(105%_85%_at_50%_45%,transparent_44%,rgba(0,0,0,0.8)_100%)]" />
    </div>
  );
}
