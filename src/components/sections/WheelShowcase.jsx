"use client";

import dynamic from "next/dynamic";
import LazyVisual from "@/components/fx/LazyVisual";
import SectionTitle from "@/components/ui/SectionTitle";
import Reveal from "@/components/fx/Reveal";
import Btn from "@/components/ui/Btn";
import ServiceArt from "@/components/fx/ServiceArt";
import { TIERS, useCan } from "@/components/fx/MotionProvider";

const WheelViewer = dynamic(() => import("@/components/fx/WheelViewer"), { ssr: false });

const POINTS = [
  ["Brakes", "Pads, discs and calipers inspected as a system, not one corner at a time."],
  ["Alignment", "Steering pull and uneven tyre wear traced back to geometry, not guessed at."],
  ["Suspension", "Bushes, links and dampers checked under load, where the knock actually shows."],
  ["Wheels & tyres", "Balancing, refurbishment and fitment, with the old tyres shown to you."],
];

export default function WheelShowcase() {
  // The hint only makes sense where the interactive viewer actually renders.
  const interactive = useCan(TIERS.FULL);

  return (
    <section className="relative overflow-hidden border-b border-line bg-ink">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_70%_at_25%_50%,rgba(227,27,27,0.14),transparent_70%)]" />

      <div className="relative mx-auto grid max-w-[1500px] items-center gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2 lg:gap-16">
        {/* Viewer */}
        <div className="relative order-2 aspect-square w-full lg:order-1">
          <LazyVisual
            tier={TIERS.FULL}
            className="absolute inset-0"
            fallback={
              <div className="relative h-full w-full overflow-hidden border border-line">
                <ServiceArt
                  variant="mechanical"
                  label="Wheel, brake and suspension work"
                  className="absolute inset-0 h-full w-full"
                />
              </div>
            }
          >
            <WheelViewer />
          </LazyVisual>

          {interactive && (
            <p className="spec pointer-events-none absolute bottom-3 left-3 bg-void/70 px-2.5 py-1 backdrop-blur">
              Move your pointer to turn it
            </p>
          )}
        </div>

        {/* Copy */}
        <div className="order-1 lg:order-2">
          <SectionTitle
            eyebrow="Running gear"
            sub="The parts that decide whether a car stops, steers and sits properly. They wear quietly, which is why they get inspected rather than assumed."
          >
            Where the car meets the road
          </SectionTitle>

          <Reveal stagger={0.09} className="grid gap-px bg-line sm:grid-cols-2">
            {POINTS.map(([t, d]) => (
              <div key={t} className="bg-ink p-5">
                <h3 className="display text-xl text-amber">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-mist">{d}</p>
              </div>
            ))}
          </Reveal>

          <Reveal variant="up" delay={0.2} className="mt-10 flex flex-wrap gap-4">
            <Btn to="/services/mechanical-diagnostics">Mechanical services</Btn>
            <Btn to="/contact" kind="ghost">
              Book an inspection
            </Btn>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
