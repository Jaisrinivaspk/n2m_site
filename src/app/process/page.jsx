import PageHeader from "@/components/ui/PageHeader";
import ProcessTimeline from "@/components/sections/ProcessTimeline";
import Faq from "@/components/sections/Faq";
import WhyUs from "@/components/sections/WhyUs";
import Cta from "@/components/sections/Cta";

export const metadata = {
  title: "Process",
  description:
    "How a job runs at N2M Automotive, Chennai: enquiry, inspection, written quote, the work itself, then handover with aftercare notes.",
};

export default function ProcessPage() {
  return (
    <>
      <PageHeader
        eyebrow="Five steps"
        title="How a job actually runs"
        sub="From the first WhatsApp message to driving away, here is exactly what happens and when you get asked to approve something."
      />
      <ProcessTimeline compact />
      <WhyUs />
      <Faq />
      <Cta />
    </>
  );
}
