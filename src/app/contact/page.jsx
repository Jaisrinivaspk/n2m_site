import { config, formattedAddress, real, getServices, isTodo } from "@/lib/content";
import { waLink, GENERAL_MSG } from "@/lib/format";
import PageHeader from "@/components/ui/PageHeader";
import Section from "@/components/ui/Section";
import Reveal from "@/components/fx/Reveal";
import Btn from "@/components/ui/Btn";
import EnquiryForm from "@/components/sections/EnquiryForm";
import Faq from "@/components/sections/Faq";

export const metadata = {
  title: "Contact",
  description:
    "Get in touch with N2M Automotive in Chennai. Phone and WhatsApp 98400 18566. Send an enquiry with your car model and the work you need.",
};

const SOCIAL_LABEL = {
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  googleReviews: "Google reviews",
};

function Card({ title, children, className = "" }) {
  return (
    <div className={`relative border border-line bg-panel p-7 ${className}`}>
      <span className="stripe absolute left-0 top-0 h-full w-[3px]" />
      <h2 className="spec mb-4 text-amber">{title}</h2>
      {children}
    </div>
  );
}

export default function ContactPage() {
  const address = formattedAddress();
  const mapsUrl = real(config.mapsUrl);
  const socials = Object.entries(config.social).filter(([, v]) => real(v));
  const services = getServices();

  return (
    <>
      <PageHeader
        eyebrow="Get in touch"
        title="Talk to the workshop"
        sub="WhatsApp is the fastest way to reach us. Send your car model and what you need, and you will get a reply with the next step."
      />

      <Section>
        <div className="grid gap-5 lg:grid-cols-3">
          <Reveal variant="up">
            <Card title="Phone & WhatsApp" className="h-full">
              <a
                href={`tel:${config.phoneE164}`}
                className="display block text-3xl transition-colors hover:text-amber"
              >
                {config.phoneDisplay}
              </a>
              <p className="mt-2 text-sm text-mist">
                Call during workshop hours, or message any time and we will pick it up.
              </p>

              {real(config.email) && (
                <a
                  href={`mailto:${config.email}`}
                  className="link-draw mt-4 inline-block text-sm text-amber"
                >
                  {config.email}
                </a>
              )}

              <div className="mt-6">
                <Btn
                  href={waLink(config, GENERAL_MSG)}
                  kind="wa"
                  className="!px-5 !py-2.5 !text-base"
                >
                  Open WhatsApp
                </Btn>
              </div>
            </Card>
          </Reveal>

          <Reveal variant="up" delay={0.08}>
            <Card title="Where to find us" className="h-full">
              {address ? (
                <p className="text-base leading-relaxed text-white">{address}</p>
              ) : (
                <p className="text-base leading-relaxed text-dim">
                  {config.address.city}, {config.address.state}
                  <br />
                  <span className="text-sm">Full workshop address coming soon.</span>
                </p>
              )}

              {mapsUrl ? (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-draw mt-4 inline-block text-sm text-amber"
                >
                  Open in Google Maps
                </a>
              ) : (
                <p className="spec mt-4">Map link coming soon</p>
              )}
            </Card>
          </Reveal>

          <Reveal variant="up" delay={0.16}>
            <Card title="Opening hours" className="h-full">
              <dl className="space-y-3">
                {config.hours.map((h) => (
                  <div
                    key={h.days}
                    className="flex items-baseline justify-between gap-4 border-b border-line pb-2.5"
                  >
                    <dt className="text-sm text-mist">{h.days}</dt> <dd className={`font-display text-lg font-bold uppercase ${ isTodo(h.time) ?"text-dim" : "text-white"
                      }`}
                    >
                      {real(h.time, "On request")}
                    </dd>
                  </div>
                ))}
              </dl>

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
                      {SOCIAL_LABEL[k] ?? k}
                    </a>
                  ))}
                </div>
              )}
            </Card>
          </Reveal>
        </div>

        {/* Map */}
        <Reveal variant="up" className="mt-5">
          <div className="relative aspect-21/9 overflow-hidden border border-line bg-panel">
            <iframe
              title={`Map showing ${config.businessName} in ${config.address.city}`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(
                config.mapsEmbedQuery
              )}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full grayscale-[0.4] contrast-125"
            />
          </div>
          {!mapsUrl && (
            <p className="spec mt-3">
              Showing a search for &ldquo;{config.mapsEmbedQuery}&rdquo;. Add the exact address and{" "}
              <code className="text-amber">mapsUrl</code> in{" "}
              <code className="text-amber">content/config.json</code> to pin it precisely.
            </p>
          )}
        </Reveal>
      </Section>

      <EnquiryForm services={services} />
      <Faq />
    </>
  );
}
