"use client";

import { useEffect, useState } from "react";
import { config } from "@/lib/content";
import { waLink, GENERAL_MSG } from "@/lib/format";

/** Floating WhatsApp + call dock. Appears once the hero is behind you. */
export default function WhatsAppDock() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={[
        "fixed bottom-5 right-5 z-[75] flex flex-col items-end gap-3 transition-all duration-500 ease-[var(--ease-out-expo)]",
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      ].join(" ")}
    >
      <a
        href={`tel:${config.phoneE164}`}
        aria-label={`Call ${config.phoneDisplay}`}
        className="group flex h-12 w-12 items-center justify-center border border-line-bright bg-ink/90 backdrop-blur transition-colors hover:border-amber"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white transition-colors group-hover:fill-amber">
          <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.58 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.25 1z" />
        </svg>
      </a>

      <a
        href={waLink(config, GENERAL_MSG)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="group relative flex items-center gap-2.5 bg-[#1fa855] py-3 pl-3.5 pr-4 text-white shadow-[0_14px_40px_-12px_rgba(31,168,85,0.7)] transition-transform hover:scale-[1.04]"
      >
        <span className="absolute inset-0 animate-ping bg-[#1fa855] opacity-20 [animation-duration:2.6s]" />
        <svg viewBox="0 0 24 24" className="relative h-5 w-5 fill-current">
          <path d="M12.04 2A9.9 9.9 0 0 0 2.1 11.9a9.8 9.8 0 0 0 1.35 4.96L2 22l5.28-1.38a9.9 9.9 0 0 0 4.76 1.21h.01A9.9 9.9 0 0 0 22 11.93 9.9 9.9 0 0 0 12.04 2m5.8 14.06c-.24.68-1.42 1.3-1.95 1.35-.5.05-.98.23-3.3-.69-2.78-1.1-4.55-3.95-4.69-4.14-.13-.19-1.12-1.49-1.12-2.84s.71-2.01.96-2.29c.25-.27.55-.34.73-.34l.52.01c.17 0 .4-.06.62.48l.85 2.06c.07.14.12.31.02.5l-.3.47-.44.48c-.14.14-.29.3-.12.58.16.28.73 1.2 1.56 1.94 1.07.96 1.98 1.25 2.26 1.39.28.14.44.12.6-.07l.87-1c.2-.25.38-.2.63-.11l1.8.85c.25.12.42.18.48.28.07.1.07.59-.17 1.26z" />
        </svg>
        <span className="relative font-display text-base font-bold uppercase tracking-wide">
          WhatsApp
        </span>
      </a>
    </div>
  );
}
