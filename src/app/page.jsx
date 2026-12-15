import { getServices, getOffers, config } from "@/lib/content";
import Hero from "@/components/sections/Hero";
import StatsBand from "@/components/sections/StatsBand";
import ServicesDashboard from "@/components/sections/ServicesDashboard";
import ServicesStrip from "@/components/sections/ServicesStrip";
import DetailingShowcase from "@/components/sections/DetailingShowcase";
import CeramicShowcase from "@/components/sections/CeramicShowcase";
import WhyUs from "@/components/sections/WhyUs";
import ProcessTimeline from "@/components/sections/ProcessTimeline";
import OffersLedger from "@/components/sections/OffersLedger";
import Testimonials from "@/components/sections/Testimonials";
import Cta from "@/components/sections/Cta";

export default function HomePage() {
  const services = getServices();
  const offers = getOffers();

  return (
    <>
      <Hero />

      <StatsBand />

      <ServicesDashboard services={services} offerServiceIds={offers.map((o) => o.serviceId)} />

      <ServicesStrip services={services} />

      <DetailingShowcase />

      <CeramicShowcase />

      <WhyUs />

      <ProcessTimeline />

      {/* `now` is stamped here so the ledger's server and client renders
          compute the same remaining days. */}
      <OffersLedger offers={offers} now={Date.now()} />

      <Testimonials />

      <Cta
        title={`Ready when you are, ${config.address.city}.`}
        body="Send the car model and what you need. You get a quote and a timeline before anything starts."
      />
    </>
  );
}
