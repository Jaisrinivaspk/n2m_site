import SplitHeading from "@/components/fx/SplitHeading";
import Reveal from "@/components/fx/Reveal";

export default function SectionTitle({
  eyebrow,
  children,
  sub,
  as = "h2",
  align = "left",
  className = "",
}) {
  const alignment = align === "center" ? "items-center text-center" : "items-start";
  return (
    <div className={`mb-14 flex flex-col ${alignment} ${className}`}>
      {eyebrow && (
        <Reveal variant="fade" duration={0.7}>
          <p className="eyebrow mb-5 flex items-center gap-3">
            <span className="stripe inline-block h-[2px] w-8" />
            {eyebrow}
          </p>
        </Reveal>
      )}

      <SplitHeading as={as} className="display text-section max-w-4xl">
        {children}
      </SplitHeading>

      {sub && (
        <Reveal variant="up" delay={0.15} duration={0.8}>
          <p
            className={`mt-6 max-w-2xl text-base leading-relaxed text-mist sm:text-lg ${
              align === "center" ? "mx-auto" : ""
            }`}
          >
            {sub}
          </p>
        </Reveal>
      )}
    </div>
  );
}
