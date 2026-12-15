import { config, isTodo, categories, getServices } from "@/lib/content";
import PageHeader from "@/components/ui/PageHeader";
import Section from "@/components/ui/Section";
import SectionTitle from "@/components/ui/SectionTitle";
import Reveal from "@/components/fx/Reveal";
import Parallax from "@/components/fx/Parallax";
import ServiceArt from "@/components/fx/ServiceArt";
import StatsBand from "@/components/sections/StatsBand";
import ProcessTimeline from "@/components/sections/ProcessTimeline";
import WhyUs from "@/components/sections/WhyUs";
import Cta from "@/components/sections/Cta";

export const metadata = {
  title: "About",
  description:
    "N2M Automotive is a Chennai workshop handling servicing, repair, performance, detailing and accessories under one roof.",
};

export default function AboutPage() {
  const services = getServices();
  const body = config.about.body.filter((p) => !isTodo(p));
  const todos = config.about.body.filter((p) => isTodo(p));

  return (
    <>
      <PageHeader
        eyebrow="About the workshop"
        title="One workshop, the whole car"
        sub={config.shortPitch}
      />

      <Section className="border-b border-line">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <SectionTitle eyebrow="Who we are">
              Why we put it all under one roof
            </SectionTitle>

            <Reveal stagger={0.1} className="space-y-5">
              {body.map((p) => (
                <p key={p} className="text-base leading-relaxed text-mist sm:text-lg">
                  {p}
                </p>
              ))}
            </Reveal>

            {todos.length > 0 && (
              <Reveal variant="up" className="mt-8 border border-dashed border-line-bright bg-panel p-5">
                <p className="spec mb-3 text-amber">Still to write</p>
                <ul className="space-y-2 text-sm text-dim">
                  {todos.map((t) => (
                    <li key={t}>{t.replace(/^TODO:\s*/, "")}</li>
                  ))}
                </ul>
                <p className="mt-4 text-xs text-dim">
                  Edit <code className="text-amber">content/config.json</code> →{" "}
                  <code className="text-amber">about.body</code>.
                </p>
              </Reveal>
            )}
          </div>

          <Reveal variant="scale">
            <Parallax amount={50} className="relative aspect-4/5 overflow-hidden border border-line">
              <ServiceArt
                variant="mods"
                label="N2M Automotive workshop"
                className="absolute inset-0 h-full w-full"
              />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <p className="spec">Workshop photo goes here</p>
                <p className="mt-1 font-display text-2xl font-bold uppercase text-white">
                  {config.tagline}
                </p>
              </div>
            </Parallax>
          </Reveal>
        </div>
      </Section>

      <StatsBand />

      {/* Values */}
      <Section className="border-b border-line">
        <SectionTitle eyebrow="How we work" sub="Three things we do not compromise on.">
          What you can hold us to
        </SectionTitle>

        <Reveal stagger={0.1} className="grid gap-px bg-line md:grid-cols-3">
          {config.about.values.map((v, i) => (
            <div key={v.title} className="group relative overflow-hidden bg-ink p-8">
              <span className="spec text-amber/70">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="display mt-3 text-2xl">{v.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mist">{v.body}</p>
              <span className="stripe absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-x-100" />
            </div>
          ))}
        </Reveal>
      </Section>

      {/* Capability list */}
      <Section className="border-b border-line bg-ink">
        <SectionTitle
          eyebrow="Capability"
          sub={`${services.length} services across ${categories.length} categories, all handled in-house.`}
        >
          What the workshop covers
        </SectionTitle>

        <Reveal stagger={0.05} className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((c, i) => (
            <div key={c} className="bg-ink p-5">
              <span className="spec text-dim">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-2 font-display text-lg font-bold uppercase leading-tight text-white">
                {c}
              </p>
            </div>
          ))}
        </Reveal>
      </Section>

      <WhyUs />
      <ProcessTimeline />
      <Cta />
    </>
  );
}
