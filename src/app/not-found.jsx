import Link from "next/link";
import Btn from "@/components/ui/Btn";
import { getServices } from "@/lib/content";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  const services = getServices().slice(0, 6);

  return (
    <section className="relative flex min-h-[85svh] items-center overflow-hidden border-b border-line bg-ink">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_75%_20%,rgba(227,27,27,0.22),transparent_70%)]" />
      <div className="carbon pointer-events-none absolute inset-0 opacity-60" />
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative mx-auto w-full max-w-[1500px] px-5 py-32 sm:px-8">
        <p className="eyebrow mb-5">Error 404</p>
        <h1 className="display text-hero">
          Wrong
          <br />
          <span className="text-brand">turn.</span>
        </h1>
        <p className="mt-7 max-w-lg text-base leading-relaxed text-mist sm:text-lg">
          That page does not exist. It may have moved, or the link may be out of date.
        </p>

        <div className="mt-9 flex flex-wrap gap-4">
          <Btn to="/">Back to home</Btn>
          <Btn to="/services" kind="ghost">
            Browse services
          </Btn>
        </div>

        <nav className="mt-14 border-t border-line pt-7" aria-label="Popular services">
          <p className="spec mb-4">Popular services</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2.5">
            {services.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/services/${s.id}`}
                  className="link-draw font-display text-lg font-bold uppercase text-white transition-colors hover:text-amber"
                >
                  {s.shortName}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
