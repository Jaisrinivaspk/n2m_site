import Link from "next/link";
import { config, getService } from "@/lib/content";
import { money, offerLine, prettyDate, waLink, offerMsg } from "@/lib/format";
import Media from "@/components/fx/Media";

export default function OfferCard({ offer: o }) {
  const svc = getService(o.serviceId);

  return (
    <article className="group relative flex flex-col overflow-hidden border border-line bg-panel transition-colors duration-500 hover:border-amber/70">
      <div className="relative aspect-16/9 overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.07]">
          <Media src={o.image} art={o.art} alt={o.name} dense />
        </div>

        {o.limitedPeriod && (
          <span className="absolute left-0 top-5 bg-amber px-4 py-1.5 font-display text-sm font-extrabold uppercase tracking-wide text-black">
            Limited period
          </span>
        )}

        <span className="absolute bottom-4 right-4 bg-brand px-3 py-1.5 font-display text-2xl font-extrabold uppercase leading-none text-white">
          {offerLine(o)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="display text-[1.65rem] leading-none">{o.name}</h3>
        <p className="mt-2 font-display text-lg font-bold text-amber">{o.headline}</p>
        <p className="mt-3 text-sm leading-relaxed text-mist">{o.description}</p>

        {o.offerPrice != null && (
          <p className="mt-4 flex items-baseline gap-3">
            <s className="text-dim">{money(o.originalPrice)}</s>
            <span className="font-display text-3xl font-extrabold text-white">
              {money(o.offerPrice)}
            </span>
          </p>
        )}

        <dl className="mt-5 space-y-1.5 border-t border-line pt-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="spec">Applies to</dt>
            <dd className="text-right text-white">
              {svc ? (
                <Link href={`/services/${svc.id}`} className="link-draw hover:text-amber">
                  {svc.shortName}
                </Link>
              ) : (
                "Selected services"
              )}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="spec">Valid until</dt>
            <dd className="text-right text-white">{prettyDate(o.endDate)}</dd>
          </div>
        </dl>

        <p className="mt-4 text-xs leading-relaxed text-dim">{o.terms}</p>

        <a
          href={waLink(config, offerMsg(o))}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-wa mt-6 self-start !px-5 !py-2.5 !text-base"
        >
          <span>Claim on WhatsApp</span>
        </a>
      </div>

      <span className="stripe absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
    </article>
  );
}
