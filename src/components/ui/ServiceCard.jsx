import Link from "next/link";
import { config } from "@/lib/content";
import { price, waLink, serviceMsg } from "@/lib/format";
import Media from "@/components/fx/Media";

export default function ServiceCard({ service: s, index = 0 }) {
  return (
    <article className="group relative flex flex-col overflow-hidden border border-line bg-panel transition-colors duration-500 hover:border-brand/70">
      {/* Artwork. Not a link itself — the heading's overlay already covers the
          whole card, so there is only ever one link to this service. */}
      <div className="relative aspect-16/10 overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.07]">
          <Media src={s.image} art={s.art} alt={s.name} dense />
        </div>
        <span className="spec absolute left-4 top-4 bg-void/80 px-2.5 py-1 backdrop-blur">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-6">
        <p className="spec mb-2 text-amber/80">{s.category}</p>

        <h3 className="display text-[1.65rem] leading-none">
          <Link href={`/services/${s.id}`} className="before:absolute before:inset-0">
            {s.name}
          </Link>
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-mist">{s.shortDescription}</p>

        <div className="mt-5 flex items-end justify-between gap-4 border-t border-line pt-4">
          <div>
            <p className="spec">Price</p>
            <p className="font-display text-xl font-bold text-amber">{price(s)}</p>
          </div>
          <div className="text-right">
            <p className="spec">Time</p>
            <p className="text-sm text-white">{s.duration}</p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <span className="font-display text-base font-bold uppercase text-white transition-colors group-hover:text-amber">
            View details
          </span>
          {/* z-10 lifts it above the heading's card-wide overlay link. */}
          <a
            href={waLink(config, serviceMsg(s))}
            target="_blank"
            rel="noopener noreferrer"
            className="spec relative z-10 border border-line-bright px-3 py-1.5 text-white transition-colors hover:border-[#1fa855] hover:text-[#1fa855]"
          >
            Enquire
          </a>
        </div>
      </div>

      {/* Bottom accent */}
      <span className="stripe absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
    </article>
  );
}
