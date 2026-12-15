import { getServices, categories, config } from "@/lib/content";
import ServicesBrowser from "@/components/sections/ServicesBrowser";
import PageHeader from "@/components/ui/PageHeader";
import Cta from "@/components/sections/Cta";

export const metadata = {
  title: "Services",
  description:
    "Every service N2M Automotive offers in Chennai: mechanical repair, general servicing, painting and bodywork, ceramic coating, detailing, ECU tuning, modifications, interior upgrades, electrical and AC work, and accessory fitment.",
};

export default function ServicesPage() {
  const services = getServices();

  return (
    <>
      <PageHeader
        eyebrow={`${services.length} services · ${categories.length} categories`}
        title="Everything we do"
        sub={config.shortPitch}
      />
      <ServicesBrowser services={services} categories={categories} />
      <Cta />
    </>
  );
}
