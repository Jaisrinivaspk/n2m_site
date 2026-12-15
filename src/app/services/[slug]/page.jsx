import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getServices,
  getService,
  getRelated,
  getOffersForService,
  config,
  siteUrl,
} from "@/lib/content";
import { price, waLink, serviceMsg } from "@/lib/format";
import Section from "@/components/ui/Section";
import ServiceCard from "@/components/ui/ServiceCard";
import OfferCard from "@/components/ui/OfferCard";
import Btn from "@/components/ui/Btn";
import Media from "@/components/fx/Media";
import Reveal from "@/components/fx/Reveal";
import CurtainHeading from "@/components/fx/CurtainHeading";
import Entrance from "@/components/fx/Entrance";
import Parallax from "@/components/fx/Parallax";
import Cta from "@/components/sections/Cta";

export function generateStaticParams() {
  return getServices().map((s) => ({ slug: s.id }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return { title: "Service not found" };

  return {
    title: s.name,
    description: `${s.shortDescription} ${s.tagline} N2M Automotive, Chennai. ${price(s)}.`,
    alternates: { canonical: `/services/${s.id}` },
    openGraph: {
      title: `${s.name} | ${config.businessName}`,
      description: s.shortDescription,
      url: `${siteUrl()}/services/${s.id}`,
    },
  };
}

function List({ title, items, ordered = false }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <div>
      <h2 className="display text-2xl text-amber">{title}</h2>
      <Tag className={`mt-4 space-y-2.5 ${ordered ? "counter-reset" : ""}`}>
        {items.map((item, i) => (
          <li key={item} className="flex gap-3 text-sm leading-relaxed text-mist">
            <span className="spec mt-0.5 shrink-0 text-brand">
              {ordered ? String(i + 1).padStart(2, "0") : "—"}
            </span>
            <span>{item}</span>
          </li>
        ))}
      </Tag>
    </div>
  );
}

export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();

  const related = getRelated(s.id, 3);
  const offers = getOffersForService(s.id);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.fullDetails,
    serviceType: s.category,
    provider: {
      "@type": "AutoRepair",
      name: config.businessName,
      telephone: config.phoneE164,
      areaServed: { "@type": "City", name: config.address.city },
    },
    areaServed: { "@type": "City", name: config.address.city },
    ...(s.startingPrice
      ? {
          offers: {
            "@type": "Offer",
            price: s.startingPrice,
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      {/* Hero */}
      <header className="relative overflow-hidden border-b border-line bg-ink pb-16 pt-36 sm:pb-20 sm:pt-44">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_10%,rgba(227,27,27,0.2),transparent_70%)]" />
        <div className="carbon pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative mx-auto grid max-w-[1500px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <Entrance variant="fade">
              <nav aria-label="Breadcrumb" className="spec mb-6 flex flex-wrap items-center gap-2">
                <Link href="/" className="transition-colors hover:text-amber">
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <Link href="/services" className="transition-colors hover:text-amber">
                  Services
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-amber">{s.shortName}</span>
              </nav>
            </Entrance>

            <Entrance variant="fade" delay={0.08}>
              <p className="eyebrow mb-4">{s.category}</p>
            </Entrance>

            <CurtainHeading
              as="h1"
              delay={0.14}
              lines={s.name}
              className="display text-section"
            />

            <Entrance variant="up" delay={0.3}>
              <p className="mt-5 max-w-xl font-display text-2xl font-bold uppercase text-amber">
                {s.tagline}
              </p>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-mist sm:text-lg">
                {s.fullDetails}
              </p>
            </Entrance>

            <div className="mt-9 flex flex-wrap gap-4">
              <Entrance variant="up" delay={0.42}>
                <Btn href={waLink(config, serviceMsg(s))} kind="wa">
                  Enquire on WhatsApp
                </Btn>
              </Entrance>
              <Entrance variant="up" delay={0.5}>
                <Btn to="/contact" kind="ghost">
                  Book an inspection
                </Btn>
              </Entrance>
            </div>
          </div>

          <Entrance variant="up" delay={0.22}>
            <Parallax amount={40} className="relative aspect-4/3 overflow-hidden border border-line">
              <Media
                src={s.image}
                art={s.art}
                alt={s.name}
                priority
                sizes="(max-width: 1024px) 100vw, 46vw"
              />
            </Parallax>
          </Entrance>
        </div>
      </header>

      {/* Spec strip */}
      <div className="border-b border-line bg-void">
        <Reveal
          stagger={0.08}
          className="mx-auto grid max-w-[1500px] grid-cols-2 gap-px bg-line lg:grid-cols-4"
        >
          {[
            ["Price", price(s)],
            ["Turnaround", s.duration],
            ["Vehicles", s.vehicleTypes.join(" · ")],
            ["Category", s.category],
          ].map(([k, v]) => (
            <div key={k} className="bg-void px-5 py-7 sm:px-8">
              <p className="spec">{k}</p>
              <p className="mt-1.5 font-display text-xl font-bold uppercase leading-tight text-white">
                {v}
              </p>
            </div>
          ))}
        </Reveal>
      </div>

      {/* Detail columns */}
      <Section className="border-b border-line">
        <Reveal stagger={0.12} className="grid gap-12 md:grid-cols-3">
          <List title="What you get" items={s.benefits} />
          <List title="What is included" items={s.included} />
          <List title="How it runs" items={s.steps} ordered />
        </Reveal>

        <Reveal variant="up" className="mt-14 border-l-2 border-amber bg-panel p-6">
          <p className="spec mb-2 text-amber">Good to know</p>
          <p className="text-sm leading-relaxed text-mist sm:text-base">{s.notes}</p>
        </Reveal>
      </Section>

      {/* Offers */}
      {offers.length > 0 && (
        <Section className="border-b border-line bg-ink">
          <h2 className="display mb-10 text-section">Offers on this service</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((o) => (
              <Reveal key={o.id} variant="up">
                <OfferCard offer={o} />
              </Reveal>
            ))}
          </div>
        </Section>
      )}

      {/* Related */}
      <Section className="border-b border-line">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <h2 className="display text-section">Also worth a look</h2>
          <Link href="/services" className="spec text-amber transition-colors hover:text-white">
            All services →
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((r, i) => (
            <Reveal key={r.id} variant="up" delay={i * 0.08}>
              <ServiceCard service={r} index={i} />
            </Reveal>
          ))}
        </div>
      </Section>

      <Cta
        title={`Book ${s.shortName.toLowerCase()}`}
        body={`Send your car model and we will confirm the price, the parts and how long it will take.`}
      />
    </>
  );
}
