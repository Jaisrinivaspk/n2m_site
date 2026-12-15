"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { config } from "@/lib/content";
import { waLink, GENERAL_MSG } from "@/lib/format";

const LINKS = [
  ["/", "Home"],
  ["/about", "About"],
  ["/services", "Services"],
  ["/offers", "Offers"],
  ["/process", "Process"],
  ["/gallery", "Gallery"],
  ["/contact", "Contact"],
];

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const lastY = useRef(0);

  // Hide on scroll down, reveal on scroll up.
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 24);
      setHidden(y > 160 && y > lastY.current);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  // Lock the page behind the overlay menu.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    window.__lenis?.[open ? "stop" : "start"]?.();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header
        className={[
          "fixed inset-x-0 top-0 z-[70] transition-[transform,background-color,border-color,backdrop-filter] duration-500",
          hidden && !open ? "-translate-y-full" : "translate-y-0",
          solid && !open
            ? "border-b border-line bg-void/85 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
        ].join(" ")}
      >
        {config.showDemoNotice && (
          <p className="bg-amber/10 py-1 text-center text-[10px] uppercase tracking-[0.22em] text-amber/90">
            {config.demoNotice}
          </p>
        )}

        <div className="mx-auto flex h-20 max-w-[1500px] items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label={`${config.businessName} home`} className="relative z-10 shrink-0">
            <Image
              src="/assets/logo-transparent.png"
              alt={config.businessName}
              width={456}
              height={212}
              priority
              className="h-10 w-auto sm:h-12"
            />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {LINKS.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className={[
                  "group relative px-4 py-2 font-display text-[1.05rem] font-bold uppercase tracking-wide transition-colors",
                  isActive(href) ? "text-amber" : "text-white hover:text-amber",
                ].join(" ")}
              >
                {label}
                <span
                  className={[
                    "stripe absolute inset-x-3 bottom-1 h-[2px] origin-left transition-transform duration-400 ease-[var(--ease-out-expo)]",
                    isActive(href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                  ].join(" ")}
                />
              </Link>
            ))}
              <a
                href={waLink(config, GENERAL_MSG)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-red ml-4"
              >
                <span>Get a Quote</span>
              </a>
          </nav>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="relative z-10 flex h-11 w-11 flex-col items-center justify-center gap-[5px] border border-line-bright lg:hidden"
          >
            <span
              className={`block h-[2px] w-5 bg-white transition-transform duration-300 ${
                open ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`block h-[2px] w-5 bg-white transition-opacity duration-200 ${
                open ? "opacity-0" : ""
              }`}
            />
            <span
              className={`block h-[2px] w-5 bg-white transition-transform duration-300 ${
                open ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </button>
        </div>
      </header>

      {/* Fullscreen overlay menu */}
      <div
        id="mobile-menu"
        className={[
          "fixed inset-0 z-[65] lg:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        ].join(" ")}
        aria-hidden={!open}
      >
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-void/95 backdrop-blur-xl transition-opacity duration-500 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />
        <div className="carbon absolute inset-0 opacity-40" />

        <nav
          className="relative flex h-full flex-col justify-center gap-1 px-7 pt-24"
          aria-label="Mobile"
        >
          {LINKS.map(([href, label], i) => (
            <span key={href} className="overflow-hidden">
              <Link
                href={href}
                style={{ transitionDelay: open ? `${120 + i * 55}ms` : "0ms" }}
                className={[
                  "block py-2 font-display text-[clamp(2.2rem,11vw,3.4rem)] font-extrabold uppercase leading-[1] transition-all duration-500 ease-[var(--ease-out-expo)]",
                  open ? "translate-y-0 opacity-100" : "translate-y-full opacity-0",
                  isActive(href) ? "text-amber" : "text-white",
                ].join(" ")}
              >
                <span className="spec mr-3 align-middle text-dim">
                  0{i + 1}
                </span>
                {label}
              </Link>
            </span>
          ))}

          <div
            style={{ transitionDelay: open ? "520ms" : "0ms" }}
            className={`mt-8 flex flex-col gap-4 transition-all duration-500 ${
              open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}
          >
            <a
              href={waLink(config, GENERAL_MSG)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-red self-start"
            >
              <span>WhatsApp Enquiry</span>
            </a>
            <a href={`tel:${config.phoneE164}`} className="spec text-mist">
              Call {config.phoneDisplay}
            </a>
          </div>
        </nav>
      </div>
    </>
  );
}
