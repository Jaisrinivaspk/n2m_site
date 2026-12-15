import { config, isTodo } from "@/lib/content";
import Section from "@/components/ui/Section";
import SectionTitle from "@/components/ui/SectionTitle";
import Reveal from "@/components/fx/Reveal";

function Stars({ n = 5 }) {
  return (
    <p className="flex gap-1" aria-label={`${n} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className={`h-4 w-4 ${i < n ? "fill-amber" : "fill-line-bright"}`}
          aria-hidden="true"
        >
          <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 15l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" />
        </svg>
      ))}
    </p>
  );
}

export default function Testimonials() {
  const items = config.testimonials;
  const awaiting = items.every((t) => isTodo(t.quote));

  return (
    <Section className="border-b border-line">
      <SectionTitle
        eyebrow="In their words"
        sub={
          awaiting
            ? "Real customer reviews will appear here. Until then, this is what the section will look like."
            : undefined
        }
      >
        What customers say
      </SectionTitle>

      <Reveal stagger={0.1} className="grid gap-6 md:grid-cols-3">
        {items.map((t, i) => (
          <figure
            key={i}
            className="relative flex flex-col border border-line bg-panel p-7 transition-colors duration-500 hover:border-amber/50"
          >
            <span
              aria-hidden="true"
              className="display absolute right-4 top-0 text-7xl leading-none text-white/[0.05]"
            >
              &rdquo;
            </span>

            <Stars n={t.rating} />

            <blockquote className="mt-4 flex-1">
              <p
                className={`text-base leading-relaxed ${
                  isTodo(t.quote) ? "italic text-dim" : "text-white"
                }`}
              >
                {isTodo(t.quote)
                  ? "A real review goes here once you paste one in."
                  : t.quote}
              </p>
            </blockquote>

            <figcaption className="mt-6 border-t border-line pt-4">
              <p className="font-display text-lg font-bold uppercase text-white">
                {isTodo(t.name) ? "Customer name" : t.name}
              </p>
              <p className="spec mt-0.5">{isTodo(t.car) ? "Car model" : t.car}</p>
            </figcaption>
          </figure>
        ))}
      </Reveal>

      {awaiting && (
        <p className="mt-6 text-xs text-dim">
          Add reviews in <code className="text-amber">content/config.json</code> under{" "}
          <code className="text-amber">testimonials</code>.
        </p>
      )}
    </Section>
  );
}
