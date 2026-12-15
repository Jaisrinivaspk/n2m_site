"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { loadGsap } from "@/lib/gsap";
import { useMotionTier, TIERS } from "@/components/fx/MotionProvider";
import { config, getService } from "@/lib/content";
import { money, prettyDate, waLink, offerMsg } from "@/lib/format";
import SectionTitle from "@/components/ui/SectionTitle";
import Reveal from "@/components/fx/Reveal";
import Btn from "@/components/ui/Btn";

/**
 * Offers as a ledger rather than a grid of cards.
 *
 * Three reasons it is rows:
 *
 * Offers expire — that is the whole point of them — so however many are
 * running is a number that changes on its own. A three-column grid with two
 * live offers in it leaves a hole, and that is not a styling bug anyone can
 * fix once; it recurs every time a date passes. Rows do not care how many
 * there are.
 *
 * The artwork is generated placeholder, and a card layout gives the top 40%
 * of itself to the picture. Leading with type says more with what we
 * actually have.
 *
 * And by the time a visitor reaches this they have already been shown a
 * gauge cluster, a scrubbed paint panel, a water comparison and a
 * choreographed rail. A fifth showpiece would be too much. Rules, figures
 * and small precise motion is the right register this deep in a page.
 *
 * `now` is stamped by the server and passed down so both renders compute the
 * same remaining days — reading the clock independently on each side risks
 * disagreeing across a midnight boundary.
 */

const DAY = 86400000;

function Row({ offer: o, now }) {
  const svc = getService(o.serviceId);

  // The discount as a struck figure rather than a sticker: "10%" or "₹500",
  // with the word carried underneath in mono.
  const figure = o.discountType === "percent" ? `${o.discountValue}%` : money(o.discountValue);

  const ends = new Date(`${o.endDate}T23:59:59`).getTime();
  const daysLeft = Math.max(0, Math.ceil((ends - now) / DAY));
  // How much of the offer's own window is left, which is what the depletion
  // bar reports — a fortnight left of a month reads differently from a
  // fortnight left of a year.
  const opened = new Date(`${o.startDate}T00:00:00`).getTime();
  const remaining = Math.min(1, Math.max(0, (ends - now) / Math.max(DAY, ends - opened)));

  return (
    <li data-row className="offer-row group relative border-b border-line">
      <div className="relative grid items-center gap-x-10 gap-y-6 py-8 sm:py-9 lg:grid-cols-[minmax(7.5rem,auto)_1fr_auto_auto]">
        {/* ---- The figure ---- */}
        <div>
          <span className="offer-figure text-flare display block text-[clamp(2.5rem,4.2vw,3.5rem)] leading-none">
            {figure}
          </span>
          <span className="spec mt-2 block">off</span>
        </div>

        {/* ---- What it is ---- */}
        <div>
          <h3 className="display text-xl sm:text-2xl">{o.name}</h3>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-mist">{o.description}</p>
          {svc && (
            <p className="spec mt-3.5">
              Applies to{" "}
              <Link href={`/services/${svc.id}`} className="link-draw text-mist hover:text-amber">
                {svc.shortName}
              </Link>
            </p>
          )}
        </div>

        {/* ---- What it costs, and for how much longer ---- */}
        <div className="lg:text-right">
          {o.offerPrice != null ? (
            <p className="flex items-baseline gap-3 lg:justify-end">
              <s className="text-sm text-dim">{money(o.originalPrice)}</s>
              <span className="display text-2xl text-white">{money(o.offerPrice)}</span>
            </p>
          ) : (
            <p className="display text-xl text-dim">On quotation</p>
          )}

          <p className="spec mt-3">
            <span data-days data-to={daysLeft}>
              {daysLeft}
            </span>{" "}
            {daysLeft === 1 ? "day" : "days"} left
          </p>

          <div className="mt-2 h-px w-32 bg-line lg:ml-auto">
            <div
              data-bar
              data-to={remaining}
              className="stripe h-full origin-left"
              style={{ transform: `scaleX(${remaining})` }}
            />
          </div>

          <p className="mt-2.5 text-xs text-dim">Until {prettyDate(o.endDate)}</p>
        </div>

        {/* ---- The ask ---- */}
        <div className="lg:justify-self-end">
          <Btn href={waLink(config, offerMsg(o))} kind="wa">
            Claim on WhatsApp
          </Btn>
        </div>
      </div>

      {/* Draws along the row's own rule on hover, rather than putting a box
          around everything. */}
      <span className="stripe pointer-events-none absolute inset-x-0 -bottom-px h-[2px] origin-left scale-x-0 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
    </li>
  );
}

export default function OffersLedger({ offers, now = Date.now() }) {
  const root = useRef(null);
  const { tier, ready } = useMotionTier();

  useEffect(() => {
    if (!ready || tier === TIERS.STILL) return;
    const el = root.current;
    if (!el || !offers.length) return;

    let ctx;
    let cancelled = false;

    loadGsap()
      .then(({ gsap }) => {
        if (cancelled || !root.current) return;

        ctx = gsap.context(() => {
          gsap.utils.toArray("[data-row]").forEach((row, i) => {
            const tl = gsap.timeline({
              scrollTrigger: { trigger: row, start: "top 88%", once: true },
              delay: i * 0.06,
            });

            // The window bar runs down to what is actually left, from full —
            // so you watch the offer being spent rather than just reading a
            // number for it.
            const bar = row.querySelector("[data-bar]");
            tl.fromTo(
              bar,
              { scaleX: 1 },
              { scaleX: Number(bar.dataset.to), duration: 1.1, ease: "power2.inOut" },
              0.15,
            );

            // And the figure counts up to the discount.
            const days = row.querySelector("[data-days]");
            const to = Number(days.dataset.to);
            const count = { v: 0 };
            tl.to(
              count,
              {
                v: to,
                duration: 0.9,
                ease: "power2.out",
                onUpdate: () => {
                  days.textContent = Math.round(count.v);
                },
              },
              0.15,
            );
          });
        }, el);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [ready, tier, offers.length]);

  return (
    <section
      ref={root}
      id="offers"
      className="relative overflow-hidden border-y border-line bg-ink"
      aria-label="Current offers"
    >
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative mx-auto max-w-[1500px] px-5 py-20 sm:px-8 sm:py-28">
        <SectionTitle
          eyebrow="Current offers"
          sub="Running promotions. Terms are confirmed on WhatsApp before you book, and anything here comes off the site the day it expires."
        >
          Worth asking about
        </SectionTitle>

        {offers.length ? (
          <Reveal variant="up" stagger={0.09} as="ol" className="border-t border-line">
            {offers.map((o) => (
              <Row key={o.id} offer={o} now={now} />
            ))}
          </Reveal>
        ) : (
          <Reveal variant="up">
            <div className="border-y border-line py-14 text-center">
              <p className="display text-2xl">No live offers right now</p>
              <p className="mx-auto mt-3 max-w-md text-mist">
                Message us anyway — there is often something running that has not made it onto the
                site yet.
              </p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
