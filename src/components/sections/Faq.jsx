import Section from "@/components/ui/Section";
import SectionTitle from "@/components/ui/SectionTitle";
import Reveal from "@/components/fx/Reveal";

export const FAQS = [
  {
    q: "How do I get a quote?",
    a: "Message us on WhatsApp with your car model and what you need. Many jobs need an inspection before a firm price can be given, but we can usually tell you the likely range straight away.",
  },
  {
    q: "Are the prices on this site final?",
    a: "No. Prices shown are starting or indicative figures. The final price depends on your vehicle and the work actually needed, and is confirmed in a written quote before anything begins.",
  },
  {
    q: "Can I book a specific date?",
    a: "Yes. Suggest a date in the enquiry form or on WhatsApp and we will confirm whether the bay and the parts are available.",
  },
  {
    q: "Does the enquiry form send my message automatically?",
    a: "No. It opens WhatsApp with the message already written for you. You still have to press send, and nothing is stored by this website.",
  },
  {
    q: "Do you work on all makes?",
    a: "We cover most mainstream hatchbacks, sedans and SUVs. For tuning and specialist conversions, send the exact model first so we can confirm support before you travel.",
  },
  {
    q: "How long will my car be with you?",
    a: "Routine servicing and most electrical or AC work is same-day. Detailing is typically a day, ceramic coating two to four, and paint or bodywork three to ten depending on panels.",
  },
];

export default function Faq() {
  return (
    <Section width="narrow" className="border-b border-line">
      <SectionTitle eyebrow="Questions">Answered up front</SectionTitle>

      <Reveal stagger={0.06} className="divide-y divide-line border-y border-line">
        {FAQS.map((f) => (
          <details key={f.q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left transition-colors hover:text-amber [&::-webkit-details-marker]:hidden">
              <span className="font-display text-xl font-bold uppercase text-white transition-colors group-hover:text-amber sm:text-2xl">
                {f.q}
              </span>
              <span
                aria-hidden="true"
                className="relative h-5 w-5 shrink-0 text-brand transition-transform duration-400 ease-[var(--ease-out-expo)] group-open:rotate-135"
              >
                <span className="absolute left-0 top-1/2 h-0.5 w-5 -translate-y-1/2 bg-current" />
                <span className="absolute left-1/2 top-0 h-5 w-0.5 -translate-x-1/2 bg-current" />
              </span>
            </summary>
            <p className="pb-6 pr-10 text-sm leading-relaxed text-mist sm:text-base">{f.a}</p>
          </details>
        ))}
      </Reveal>
    </Section>
  );
}
