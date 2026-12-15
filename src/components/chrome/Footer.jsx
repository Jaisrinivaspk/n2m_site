import Link from "next/link";
import Image from "next/image";
import { config, categories, getServices, formattedAddress, real } from "@/lib/content";
import { waLink, GENERAL_MSG } from "@/lib/format";

const socialLabel = { instagram: "Instagram", facebook: "Facebook", youtube: "YouTube", googleReviews: "Google" };

export default function Footer() {
  const address = formattedAddress();
  const socials = Object.entries(config.social).filter(([, v]) => real(v));
  const services = getServices().slice(0, 6);

  return (
    <footer className="relative mt-24 border-t border-line bg-ink">
      <div className="stripe h-[3px]" />
      <div className="carbon pointer-events-none absolute inset-0 opacity-50" />

      <div className="relative mx-auto max-w-[1500px] px-5 py-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          {/* Brand */}
          <div>
            <Image
              src="/assets/logo-transparent.png"
              alt={config.businessName}
              width={456}
              height={212}
              className="h-14 w-auto"
            />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-mist">
              {config.shortPitch}
            </p>
            <p className="mt-5 font-display text-2xl font-bold uppercase text-white">
              {config.tagline}
            </p>
          </div>

          {/* Navigate */}
          <nav aria-label="Footer">
            <h2 className="spec mb-4 text-white">Navigate</h2>
            <ul className="space-y-2.5 text-sm">
              {[
                ["/about", "About"],
                ["/services", "Services"],
                ["/offers", "Offers"],
                ["/process", "Process"],
                ["/gallery", "Gallery"],
                ["/contact", "Contact"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="link-draw text-mist transition-colors hover:text-amber">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Services */}
          <div>
            <h2 className="spec mb-4 text-white">Services</h2>
            <ul className="space-y-2.5 text-sm">
              {services.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/services/${s.id}`}
                    className="link-draw text-mist transition-colors hover:text-amber"
                  >
                    {s.shortName}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/services" className="link-draw text-amber">
                  All {categories.length} categories →
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h2 className="spec mb-4 text-white">Visit &amp; contact</h2>
            <ul className="space-y-3 text-sm text-mist">
              <li>
                <a href={`tel:${config.phoneE164}`} className="text-white transition-colors hover:text-amber">
                  {config.phoneDisplay}
                </a>
                <span className="spec ml-2">Phone / WhatsApp</span>
              </li>
              {real(config.email) && (
                <li>
                  <a href={`mailto:${config.email}`} className="transition-colors hover:text-amber">
                    {config.email}
                  </a>
                </li>
              )}
              <li>{address || <span className="text-dim">Address coming soon</span>}</li>
              {config.hours.map((h) => (
                <li key={h.days} className="flex justify-between gap-4 border-b border-line pb-1.5">
                  <span>{h.days}</span>
                  <span className={real(h.time) ? "text-white" : "text-dim"}>
                    {real(h.time, "On request")}
                  </span>
                </li>
              ))}
            </ul>

            {socials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-4">
                {socials.map(([k, v]) => (
                  <a
                    key={k}
                    href={v}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="spec text-amber transition-colors hover:text-white"
                  >
                    {socialLabel[k] ?? k}
                  </a>
                ))}
              </div>
            )}

            <a
              href={waLink(config, GENERAL_MSG)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-wa mt-6 !px-5 !py-2.5 !text-base"
            >
              <span>Message us</span>
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 text-xs text-dim sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {config.legalName}. All rights reserved.
          </p>
          <p className="spec">Chennai · Tamil Nadu · India</p>
        </div>
      </div>
    </footer>
  );
}
