import { config } from "@/lib/content";
import { waLink, GENERAL_MSG } from "@/lib/format";
import Section from "@/components/ui/Section";
import SplitHeading from "@/components/fx/SplitHeading";
import Reveal from "@/components/fx/Reveal";
import Btn from "@/components/ui/Btn";

export default function Cta({
  title = "Ready to book your car in?",
  body = "Send your car model and what you need. You get a quote and a timeline before anything starts.",
}) {
  return (
    <Section>
      <div className="relative overflow-hidden border border-line border-l-[6px] border-l-brand bg-linear-to-br from-[#190606] via-panel to-ink p-8 sm:p-14">
        <div className="carbon pointer-events-none absolute inset-0 opacity-60" />
        <div className="checker pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-[0.02] [background-size:34px_34px] [mask-image:linear-gradient(90deg,transparent,#000)]" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand/15 blur-3xl" />

        <div className="relative">
          <SplitHeading as="h2" className="display text-section max-w-2xl">
            {title}
          </SplitHeading>

          <Reveal variant="up" delay={0.15}>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-mist sm:text-lg">{body}</p>
          </Reveal>

          <Reveal variant="up" delay={0.25} stagger={0.1} className="mt-9 flex flex-wrap gap-4">
            <Btn href={waLink(config, GENERAL_MSG)} kind="wa">
              Get a quote
            </Btn>
            <Btn href={`tel:${config.phoneE164}`} kind="ghost">
              Call {config.phoneDisplay}
            </Btn>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
