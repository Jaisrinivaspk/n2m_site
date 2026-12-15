import Section from "@/components/ui/Section";
import SectionTitle from "@/components/ui/SectionTitle";
import Reveal from "@/components/fx/Reveal";

const REASONS = [
  {
    n: "01",
    title: "One roof, whole car",
    body: "Mechanical, cosmetic, electrical and performance work in one workshop, so nothing gets lost between vendors blaming each other.",
  },
  {
    n: "02",
    title: "Quote before work",
    body: "You see the price, the parts and the timeline before a spanner is picked up. If the scope changes mid-job, you hear about it first.",
  },
  {
    n: "03",
    title: "Diagnosis, not guesswork",
    body: "Scan tools and inspection come before parts. Replacing components until the fault disappears is an expensive way to find it.",
  },
  {
    n: "04",
    title: "Parts you choose",
    body: "We tell you what grade is going in and what the alternatives cost, so the budget decision stays yours rather than ours.",
  },
  {
    n: "05",
    title: "Checked twice",
    body: "Every job is inspected before handover by someone other than the person who did it, and road tested where it matters.",
  },
  {
    n: "06",
    title: "Reachable afterwards",
    body: "The same WhatsApp thread stays open after you collect the car. Questions about aftercare do not need a new enquiry.",
  },
];

export default function WhyUs() {
  return (
    <Section className="border-b border-line">
      <SectionTitle
        eyebrow="Why N2M"
        sub="Six things that decide whether a workshop is worth going back to."
      >
        Built on the boring things
      </SectionTitle>

      <Reveal stagger={0.08} className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
        {REASONS.map((r) => (
          <article
            key={r.n}
            className="group relative overflow-hidden bg-ink p-8 transition-colors duration-500 hover:bg-panel"
          >
            <span className="stripe absolute left-0 top-0 h-full w-[3px] origin-top scale-y-0 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-y-100" />

            <span className="spec text-amber/70">{r.n}</span>
            <h3 className="display mt-3 text-2xl transition-colors group-hover:text-amber">
              {r.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-mist">{r.body}</p>

            {/* Oversized ghost numeral */}
            <span
              aria-hidden="true"
              className="display pointer-events-none absolute -bottom-8 -right-3 text-[7rem] leading-none text-white/[0.035] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-2"
            >
              {r.n}
            </span>
          </article>
        ))}
      </Reveal>
    </Section>
  );
}
