"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { price } from "@/lib/format";
import { useMotionTier, TIERS } from "@/components/fx/MotionProvider";
import NeuralField from "@/components/fx/NeuralField";
import SectionTitle from "@/components/ui/SectionTitle";
import Btn from "@/components/ui/Btn";
import InstrumentCluster from "@/components/cluster/InstrumentCluster";
import ServiceDetailModal from "@/components/cluster/ServiceDetailModal";

/**
 * Owns transmission state for the cluster: which service is showing, whether
 * the automatic sequence is running, and the detail overlay.
 *
 * State lives here and the animation lives in InstrumentCluster, so the
 * needles can be driven imperatively by GSAP without a React render per frame.
 */
export default function ServicesDashboard({ services, offerServiceIds = [] }) {
  const n = services.length;
  const [active, setActive] = useState(0);
  const [mode, setMode] = useState("auto"); // "auto" | "manual"
  const [detailFor, setDetailFor] = useState(null);
  const [inView, setInView] = useState(false);
  // Latched: the ignition sequence plays once, the first time the cluster is
  // reached, and never replays on later scrolls past it.
  const [armed, setArmed] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const root = useRef(null);
  // Remembers whether the sequence was running before the overlay opened, so
  // closing resumes it rather than silently leaving it paused.
  const modeBeforeDetail = useRef("auto");
  const { tier } = useMotionTier();

  // Hovering used to pause this, which meant the sequence stopped the moment
  // a pointer crossed the section on the way down the page. Holding it is now
  // a deliberate click.
  const running =
    mode === "auto" &&
    inView &&
    tabVisible &&
    detailFor === null &&
    tier !== TIERS.STILL;

  /* Only run while on screen and while the tab is in front. */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setArmed(true);
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  /* Any manual control hands the user the wheel. */
  const select = useCallback(
    (i) => {
      setMode("manual");
      setActive(((i % n) + n) % n);
    },
    [n]
  );

  const step = useCallback((d) => select(active + d), [active, select]);

  /** Click anywhere on the cluster to hold the sequence, click again to let
   *  it run on. The centre readout is excluded: it opens the detail overlay,
   *  which pauses and resumes on its own. */
  const onClick = (e) => {
    if (e.target.closest("button, a")) return;
    setMode((m) => (m === "auto" ? "manual" : "auto"));
  };

  const onKeyDown = (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (d) {
      e.preventDefault();
      step(d);
    } else if (e.key === "Home") {
      e.preventDefault();
      select(0);
    } else if (e.key === "End") {
      e.preventDefault();
      select(n - 1);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setMode((m) => (m === "auto" ? "manual" : "auto"));
    }
  };

  /* Swipe on touch. */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let x0 = null;
    let y0 = null;

    const start = (e) => {
      const t = e.changedTouches[0];
      x0 = t.clientX;
      y0 = t.clientY;
    };
    const end = (e) => {
      if (x0 == null) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - x0;
      const dy = t.clientY - y0;
      // Horizontal intent only, so vertical page scrolling is never hijacked.
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        step(dx < 0 ? 1 : -1);
      }
      x0 = null;
      y0 = null;
    };

    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchend", end, { passive: true });
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchend", end);
    };
  }, [step]);

  const s = services[active];
  const priceText = s.priceConfirmed ? price(s) : "ON QUOTATION";
  const durationText = s.durationConfirmed ? s.duration : null;
  const detailService = detailFor == null ? null : services[detailFor];

  return (
    <section
      ref={root}
      className="relative overflow-hidden border-b border-line bg-void py-16 sm:py-24"
      aria-label="Services"
    >
      <NeuralField />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_45%,rgba(232,55,42,0.08),transparent_72%)]" />

      <div className="relative mx-auto max-w-[1500px] px-5 sm:px-8">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <SectionTitle eyebrow="The full workshop" className="mb-0">
            Ten disciplines.
            <br />
            One roof.
          </SectionTitle>
          <p className="spec max-w-[16rem] pb-2 text-right leading-relaxed">
            {mode === "auto"
              ? "Shifts through the range on its own · click to hold"
              : "Held · click to let it run on"}
          </p>
        </div>

        {/* ---- Cluster ---- */}
        <div
          tabIndex={0}
          onKeyDown={onKeyDown}
          role="group"
          aria-label={`Service ${active + 1} of ${n}: ${s.name}. Use arrow keys to change service.`}
          onClick={onClick}
          className="mx-auto w-full max-w-[1180px] cursor-pointer outline-offset-8"
        >
          <InstrumentCluster
            services={services}
            offerServiceIds={offerServiceIds}
            active={active}
            setActive={setActive}
            running={running}
            armed={armed}
            live={inView && tabVisible}
            onOpenDetail={(i) => {
              modeBeforeDetail.current = mode;
              setMode("manual");
              setDetailFor(i);
            }}
          />
        </div>

        {/* One link out, rather than repeating all ten underneath the dial —
            the cluster already carries every detail for the selected service. */}
        <div className="mt-10 flex justify-center">
          <Btn to="/services">View all {n} services</Btn>
        </div>
      </div>

      {detailService && (
        <ServiceDetailModal
          service={detailService}
          priceText={detailService.priceConfirmed ? price(detailService) : "ON QUOTATION"}
          durationText={detailService.durationConfirmed ? detailService.duration : null}
          onClose={() => {
            setDetailFor(null);
            // Resume on the same service, never back at the first.
            setMode(modeBeforeDetail.current);
          }}
        />
      )}

      {/* Keeps the live service in the accessibility tree without duplicating
          it visually. */}
      <p className="sr-only" aria-live="polite">
        {s.name}. {priceText}.{durationText ? ` ${durationText}.` : ""}
      </p>
    </section>
  );
}
