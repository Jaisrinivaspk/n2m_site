import { getOffers } from "@/lib/content";
import PageHeader from "@/components/ui/PageHeader";
import Section from "@/components/ui/Section";
import OfferCard from "@/components/ui/OfferCard";
import Reveal from "@/components/fx/Reveal";
import Btn from "@/components/ui/Btn";
import Cta from "@/components/sections/Cta";

export const metadata = {
  title: "Offers",
  description:
    "Current promotions at N2M Automotive, Chennai — general service, detailing packages and ceramic coating deals. Terms confirmed on WhatsApp.",
};

export default function OffersPage() {
  const offers = getOffers();

  return (
    <>
      <PageHeader
        eyebrow={offers.length ? `${offers.length} running now` : "Offers"}
        title="Current offers"
        sub="Promotions running at the workshop right now. Offers come off the site automatically the day they expire, so nothing here is out of date."
      />

      <Section>
        {offers.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((o, i) => (
              <Reveal key={o.id} variant="up" delay={(i % 3) * 0.08}>
                <OfferCard offer={o} />
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal variant="up">
            <div className="border border-line bg-panel p-12 text-center">
              <p className="display text-3xl">Nothing running at the moment</p>
              <p className="mx-auto mt-3 max-w-md text-mist">
                Offers rotate through the year. Message us with what you need and we will tell you
                whether anything applies.
              </p>
              <div className="mt-8 flex justify-center">
                <Btn to="/services">Browse services</Btn>
              </div>
            </div>
          </Reveal>
        )}
      </Section>

      <Cta title="Want an offer applied?" body="Mention it in your message and we will confirm the terms before you book." />
    </>
  );
}
