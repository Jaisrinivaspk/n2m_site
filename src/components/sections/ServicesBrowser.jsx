"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { sortKey } from "@/lib/format";
import { loadGsap } from "@/lib/gsap";
import { useMotionTier, TIERS } from "@/components/fx/MotionProvider";
import Section from "@/components/ui/Section";
import ServiceCard from "@/components/ui/ServiceCard";

const SORTS = [
  ["", "Featured order"],
  ["asc", "Price: low to high"],
  ["desc", "Price: high to low"],
  ["az", "Name: A to Z"],
];

export default function ServicesBrowser({ services, categories }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("");
  const grid = useRef(null);
  const { tier, ready } = useMotionTier();

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = services.filter((s) => {
      if (category && s.category !== category) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.shortDescription.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q)
      );
    });

    if (sort === "asc") out = [...out].sort((a, b) => sortKey(a) - sortKey(b));
    else if (sort === "desc") out = [...out].sort((a, b) => sortKey(b) - sortKey(a));
    else if (sort === "az") out = [...out].sort((a, b) => a.name.localeCompare(b.name));

    return out;
  }, [services, query, category, sort]);

  // Animate cards into their new positions whenever the result set changes.
  const prevIds = useRef(list.map((s) => s.id).join(","));
  useEffect(() => {
    const ids = list.map((s) => s.id).join(",");
    if (ids === prevIds.current) return;
    prevIds.current = ids;

    if (!ready || tier === TIERS.STILL || !grid.current) return;

    let cancelled = false;
    loadGsap().then(({ gsap }) => {
      if (cancelled || !grid.current) return;
      gsap.fromTo(
        grid.current.children,
        { opacity: 0, y: 24, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.035, ease: "power3.out" }
      );
    });

    return () => {
      cancelled = true;
    };
  }, [list, ready, tier]);

  const activeFilters = Boolean(query || category || sort);
  const control =
    "border border-line bg-panel px-4 py-3 text-white transition-colors focus:border-amber focus:outline-none";

  return (
    <Section>
      {/* Controls */}
      <div className="mb-8 flex flex-col gap-5">
        <div className="flex flex-wrap gap-3">
          <label className="relative flex-1 min-w-56">
            <span className="sr-only">Search services</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services, e.g. coating, AC, paint"
              className={`${control} w-full pl-10`}
            />
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 fill-none stroke-dim stroke-2"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M16.5 16.5L21 21" strokeLinecap="round" />
            </svg>
          </label>

          <label>
            <span className="sr-only">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className={control}>
              {SORTS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Category chips */}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <button
            type="button"
            onClick={() => setCategory("")}
            aria-pressed={category === ""}
            className={`spec border px-3.5 py-2 transition-colors ${
              category === ""
                ? "border-amber bg-amber text-black"
                : "border-line text-mist hover:border-line-bright hover:text-white"
            }`}
          >
            All
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(category === c ? "" : c)}
              aria-pressed={category === c}
              className={`spec border px-3.5 py-2 transition-colors ${
                category === c
                  ? "border-amber bg-amber text-black"
                  : "border-line text-mist hover:border-line-bright hover:text-white"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
          <p className="spec" aria-live="polite">
            Showing {list.length} of {services.length}
          </p>
          {activeFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("");
                setSort("");
              }}
              className="spec text-amber transition-colors hover:text-white"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {list.length ? (
        <div ref={grid} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s, i) => (
            <ServiceCard key={s.id} service={s} index={i} />
          ))}
        </div>
      ) : (
        <div className="border border-line bg-panel p-12 text-center">
          <p className="display text-3xl">Nothing matches that</p>
          <p className="mx-auto mt-3 max-w-md text-mist">
            Try a different word, or clear the filters. If what you need is not listed, message us
            anyway — a lot of custom work never makes it onto a services page.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("");
              setSort("");
            }}
            className="btn btn-ghost mt-7"
          >
            <span>Clear filters</span>
          </button>
        </div>
      )}
    </Section>
  );
}
