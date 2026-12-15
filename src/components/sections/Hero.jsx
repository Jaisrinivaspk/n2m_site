"use client";

import Link from "next/link";
import { config, getFeatured, real } from "@/lib/content";
import { waLink, GENERAL_MSG } from "@/lib/format";
import StudioBackdrop from "@/components/fx/StudioBackdrop";
import { ServiceIcon } from "@/components/fx/ServiceArt";
import CurtainHeading from "@/components/fx/CurtainHeading";
import Entrance from "@/components/fx/Entrance";
import Btn from "@/components/ui/Btn";

/* Small line icons for the stat rail. */
const STAT_ICONS = [
  // Facets
  <path key="a" d="M12 2l7 6-7 14L5 8z M5 8h14 M12 2v20" />,
  // Shield
  <path key="b" d="M12 2l8 3v6c0 5.5-3.4 9.3-8 11-4.6-1.7-8-5.5-8-11V5z" />,
  // Star
  <path key="c" d="M12 2.5l2.9 6 6.6 1-4.8 4.6 1.2 6.6L12 17.6 6.1 20.7l1.2-6.6L2.5 9.5l6.6-1z" />,
];

const SOCIAL_ICONS = {
  instagram: <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM17.8 6a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2z" />,
  facebook: <path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.5 1.55-1.5H16.7V4.6A21 21 0 0 0 14.3 4.5c-2.4 0-4 1.45-4 4.12V10.9H7.6V14h2.7v8z" />,
  youtube: <path d="M22 12s0-3.3-.42-4.88a2.54 2.54 0 0 0-1.78-1.8C18.22 4.9 12 4.9 12 4.9s-6.22 0-7.8.42a2.54 2.54 0 0 0-1.78 1.8C2 8.7 2 12 2 12s0 3.3.42 4.88a2.54 2.54 0 0 0 1.78 1.8c1.58.42 7.8.42 7.8.42s6.22 0 7.8-.42a2.54 2.54 0 0 0 1.78-1.8C22 15.3 22 12 22 12zM10 15.2V8.8l5.2 3.2z" />,
  googleReviews: <path d="M12 2.5l2.9 6 6.6 1-4.8 4.6 1.2 6.6L12 17.6 6.1 20.7l1.2-6.6L2.5 9.5l6.6-1z" />,
};

export default function Hero() {
  const [l1, l2] = config.heroHeadline;
  const stats = config.stats.slice(0, 3);
  const featured = getFeatured().slice(0, 4);
  const socials = Object.entries(config.social).filter(([, v]) => real(v));

  return (
    <section className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden border-b border-white/5">
      <StudioBackdrop />
      {/* Readability scrim behind the headline block. Light, because
          StudioBackdrop already bands the photograph underneath. */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_44%_at_50%_46%,rgba(6,6,8,0.5),transparent_78%)]" />

      {/* ---- Social rail ---- */}
      {socials.length > 0 && (
        <div className="pointer-events-none absolute left-0 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-5 pl-5 xl:flex">
          {socials.map(([k, v]) => (
            <a
              key={k}
              href={v}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={k}
              className="pointer-events-auto text-white/55 transition-colors hover:text-amber"
            >
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] fill-current">
                {SOCIAL_ICONS[k] ?? SOCIAL_ICONS.instagram}
              </svg>
            </a>
          ))}
          <span className="mt-2 h-14 w-px bg-white/15" />
          <span className="font-mono text-[0.58rem] uppercase tracking-[0.3em] text-white/35 [writing-mode:vertical-rl]">
            Follow us
          </span>
        </div>
      )}

      {/* ---- Stat rail ---- */}
      <div className="pointer-events-none absolute right-0 top-1/2 hidden -translate-y-1/2 flex-col gap-8 pr-7 lg:flex">
        {stats.map((s, i) => (
          <Entrance key={s.label} variant="right" delay={0.48 + i * 0.07}>
            <div>
              <svg
                viewBox="0 0 24 24"
                className="mb-2 h-6 w-6 fill-none stroke-[#F0421E] stroke-[1.3]"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {STAT_ICONS[i % STAT_ICONS.length]}
              </svg>
              <p className="font-display text-[1.6rem] font-bold leading-none text-white">
                {s.value}
                {s.suffix}
              </p>
              <p className="mt-1.5 font-mono text-[0.58rem] uppercase tracking-[0.2em] text-white/50">
                {s.label}
              </p>
            </div>
          </Entrance>
        ))}
      </div>

      {/* ---- Headline block ---- */}
      <div className="relative mx-auto w-full max-w-[1500px] px-5 pb-44 pt-32 text-center sm:px-8 sm:pb-60 sm:pt-36">
        <Entrance variant="fade" delay={0.04} duration={1}>
          <p className="text-flare-soft font-mono text-[0.6rem] uppercase tracking-[0.42em] sm:text-[0.72rem]">
            {config.positioning.slice(0, 3).join(". ")}.
          </p>
        </Entrance>

        <CurtainHeading
          as="h1"
          delay={0.1}
          stagger={0.1}
          className="display-hero mt-7 text-hero"
          lines={[l1, <span className="text-flare">{l2}</span>]}
        />

        <Entrance variant="up" delay={0.34}>
          <p className="mx-auto mt-7 max-w-xl text-balance text-sm leading-relaxed text-white/80 sm:text-base">
            {config.heroSubline}
          </p>
        </Entrance>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Entrance variant="up" delay={0.44}>
            <Btn to="/services">
              Explore services
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2" aria-hidden="true">
                <path d="M4 12h15M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Btn>
          </Entrance>
          <Entrance variant="up" delay={0.52}>
            <Btn href={waLink(config, GENERAL_MSG)} kind="ghost">
              Get a quote
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M12.04 2A9.9 9.9 0 0 0 2.1 11.9a9.8 9.8 0 0 0 1.35 4.96L2 22l5.28-1.38a9.9 9.9 0 0 0 4.76 1.21A9.9 9.9 0 0 0 22 11.93 9.9 9.9 0 0 0 12.04 2m5.8 14.06c-.24.68-1.42 1.3-1.95 1.35-.5.05-.98.23-3.3-.69-2.78-1.1-4.55-3.95-4.69-4.14-.13-.19-1.12-1.49-1.12-2.84s.71-2.01.96-2.29c.25-.27.55-.34.73-.34l.52.01c.17 0 .4-.06.62.48l.85 2.06c.07.14.12.31.02.5l-.3.47-.44.48c-.14.14-.29.3-.12.58.16.28.73 1.2 1.56 1.94 1.07.96 1.98 1.25 2.26 1.39.28.14.44.12.6-.07l.87-1c.2-.25.38-.2.63-.11l1.8.85c.25.12.42.18.48.28.07.1.07.59-.17 1.26z" />
              </svg>
            </Btn>
          </Entrance>
        </div>
      </div>

      {/* ---- Service strip ---- */}
      <div className="absolute inset-x-0 bottom-0">
        <Entrance
          variant="up"
          delay={0.58}
          className="mx-auto max-w-[1340px] px-5 pb-6 sm:px-8"
        >
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 backdrop-blur-md lg:grid-cols-4">
            {featured.map((s) => (
              <Link
                key={s.id}
                href={`/services/${s.id}`}
                className="group flex items-start gap-3.5 bg-[#0b0b0d]/85 p-4 transition-colors hover:bg-[#121214]/90 sm:p-5"
              >
                <ServiceIcon
                  variant={s.art}
                  strokeWidth={3.4}
                  className="mt-0.5 h-8 w-8 shrink-0 text-[#F0421E] transition-colors group-hover:text-white"
                />
                <span className="min-w-0">
                  <span className="block font-display text-[0.72rem] font-bold uppercase tracking-[0.12em] text-white">
                    {s.shortName}
                  </span>
                  <span className="mt-1.5 block text-[0.76rem] leading-snug text-white/55">
                    {s.shortDescription}
                  </span>
                </span>
              </Link>
            ))}
          </div>

          {/* The reference puts manufacturer logos here. Those are other
              companies' trademarks and would imply approvals this workshop
              does not have, so this says what it actually does instead. */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 border-t border-white/8 pt-5">
            <span className="font-mono text-[0.58rem] uppercase tracking-[0.3em] text-white/35">
              Under one roof
            </span>
            {config.positioning.map((w) => (
              <span
                key={w}
                className="font-display text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-white/55"
              >
                {w}
              </span>
            ))}
          </div>
        </Entrance>
      </div>
    </section>
  );
}
