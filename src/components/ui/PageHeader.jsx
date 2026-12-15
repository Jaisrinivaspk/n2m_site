import CurtainHeading from "@/components/fx/CurtainHeading";
import Entrance from "@/components/fx/Entrance";

/** Shared top-of-page banner for every route other than the home page. */
export default function PageHeader({ eyebrow, title, sub, children }) {
  return (
    <header className="relative overflow-hidden border-b border-line bg-ink pb-16 pt-40 sm:pb-24 sm:pt-48">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(65%_80%_at_80%_0%,rgba(227,27,27,0.22),transparent_70%)]" />
      <div className="carbon pointer-events-none absolute inset-0 opacity-60" />
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" />
      <div
        aria-hidden="true"
        className="checker pointer-events-none absolute inset-y-0 right-0 w-1/4 opacity-[0.02] [background-size:34px_34px] [mask-image:linear-gradient(90deg,transparent,#000)]"
      />

      <div className="relative mx-auto max-w-[1500px] px-5 sm:px-8">
        {eyebrow && (
          <Entrance variant="fade">
            <p className="eyebrow mb-5 flex items-center gap-3">
              <span className="stripe inline-block h-[2px] w-8" />
              {eyebrow}
            </p>
          </Entrance>
        )}

        <CurtainHeading
          as="h1"
          delay={0.08}
          lines={title}
          className="display text-section max-w-4xl"
        />

        {sub && (
          <Entrance variant="up" delay={0.28}>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-mist sm:text-lg">{sub}</p>
          </Entrance>
        )}

        {children}
      </div>

      <div className="stripe absolute inset-x-0 bottom-0 h-[2px]" />
    </header>
  );
}
