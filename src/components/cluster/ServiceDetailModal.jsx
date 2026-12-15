"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { config } from "@/lib/content";
import { waLink, serviceMsg } from "@/lib/format";
import Media from "@/components/fx/Media";

/**
 * Service detail overlay. Opening it pauses the transmission; closing it
 * resumes on the same service, never back at the first.
 *
 * Focus is trapped while open and returned to the trigger on close.
 */
export default function ServiceDetailModal({ service, priceText, durationText, onClose }) {
  const panel = useRef(null);
  const restoreTo = useRef(null);

  useEffect(() => {
    if (!service) return;

    restoreTo.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.__lenis?.stop?.();

    panel.current?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panel.current) return;

      const focusable = panel.current.querySelectorAll(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      window.__lenis?.start?.();
      restoreTo.current?.focus?.();
    };
  }, [service, onClose]);

  if (!service) return null;
  const s = service;

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-labelledby="svc-modal-title"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/85 backdrop-blur-sm"
      />

      <div
        ref={panel}
        tabIndex={-1}
        className="relative max-h-full w-full max-w-4xl overflow-y-auto border border-[#2a2b2e] bg-[#0A0A0B] shadow-[0_40px_120px_rgba(0,0,0,0.9)] outline-none"
      >
        <div className="grid md:grid-cols-[0.9fr_1.1fr]">
          {/* Visual — deliberately the generated artwork, not the service's
              photograph, even once one exists.

              This panel opens out of the instrument cluster, and the cluster
              is drawn: dials, schematics, line art. A photograph dropped
              into the middle of it reads as a different website. The line
              art belongs to the machine; the photographs belong to the strip
              below it, where they are the point. */}
          <div className="relative aspect-4/3 md:aspect-auto md:min-h-full">
            <Media art={s.art} alt="" sizes="(max-width: 768px) 100vw, 40vw" />
          </div>

          {/* Copy */}
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.25em] text-[#FF542E]">
                {s.category}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close service details"
                className="-mt-1 shrink-0 border border-[#2a2b2e] px-2.5 py-1 font-mono text-[0.7rem] text-[#9A9A9E] transition-colors hover:border-[#FF542E] hover:text-[#FF542E]"
              >
                ESC
              </button>
            </div>

            <h2
              id="svc-modal-title"
              className="mt-3 font-display text-[clamp(1.6rem,4vw,2.4rem)] font-extrabold uppercase leading-[0.95] text-[#E8E5E2]"
            >
              {s.name}
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-[#9A9A9E] sm:text-base">
              {s.fullDetails}
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-px border border-[#2a2b2e] bg-[#2a2b2e]">
              <div className="bg-[#0F0F10] p-4">
                <dt className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-[#77777B]">
                  Price
                </dt>
                <dd className="mt-1 font-display text-lg font-bold text-[#FF542E]">
                  {priceText}
                </dd>
              </div>
              <div className="bg-[#0F0F10] p-4">
                <dt className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-[#77777B]">
                  Estimated time
                </dt>
                <dd className="mt-1 font-display text-lg font-bold text-[#E8E5E2]">
                  {durationText ?? "On inspection"}
                </dd>
              </div>
            </dl>

            <div className="mt-6">
              <h3 className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-[#77777B]">
                What the job includes
              </h3>
              <ul className="mt-3 space-y-2">
                {s.included.map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-[#9A9A9E]">
                    <span className="mt-[7px] h-1 w-3 shrink-0 bg-[#FF542E]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-5 border-l-2 border-[#FF542E]/60 pl-3 text-xs leading-relaxed text-[#77777B]">
              {s.notes}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={waLink(config, serviceMsg(s))}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-wa !px-5 !py-2.5 !text-base"
              >
                <span>Book this service</span>
              </a>
              <Link
                href={`/services/${s.id}`}
                className="btn btn-ghost !px-5 !py-2.5 !text-base"
              >
                <span>Full page</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
