"use client";

import { LuArrowUp } from "react-icons/lu";

type SiteFooterProps = {
  fontClassName: string;
};

const FOOTER_LINKS = [
  { label: "Home", sectionIndex: 0 },
  { label: "About", sectionIndex: 1 },
  { label: "Work", sectionIndex: 2 },
  { label: "Tech", sectionIndex: 3 },
  { label: "Contact", sectionIndex: 4 },
];

export function SiteFooter({ fontClassName }: SiteFooterProps) {
  const scrollToStop = (index: number) => {
    const stops = Array.from(
      document.querySelectorAll<HTMLElement>("[data-snap]"),
    )
      .filter((el) => el.getClientRects().length > 0)
      .map((el) => Math.round(el.getBoundingClientRect().top + window.scrollY))
      .sort((a, b) => a - b);

    const target = stops[index];
    if (target === undefined) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({
      top: target,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <footer className="flex w-full flex-col bg-zinc-950 text-amber-400">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 pt-8 pb-7 sm:px-12 md:px-16 md:pt-9 md:pb-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1.5">
            <span
              className={`${fontClassName} text-4xl leading-[0.88] text-amber-400 sm:text-5xl`}
            >
              pkri
            </span>
            <span className="font-sans text-xs font-normal tracking-[0.22em] text-amber-400/75 uppercase">
              Vikri Ardiansyah
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">
              {FOOTER_LINKS.map(({ label, sectionIndex }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => scrollToStop(sectionIndex)}
                  className="font-sans text-xs font-normal tracking-[0.14em] text-amber-400/80 uppercase transition-colors hover:text-amber-400 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400"
                >
                  {label}
                </button>
              ))}
            </nav>

            <button
              type="button"
              onClick={() => scrollToStop(0)}
              aria-label="Back to top"
              className="group inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 px-3.5 py-1.5 font-sans text-xs font-normal text-amber-400 transition-colors hover:border-amber-400 hover:bg-amber-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              <span>Top</span>
              <LuArrowUp
                aria-hidden="true"
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
              />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-400/15 pt-4 font-sans text-xs font-normal text-amber-400/65">
          <span>© 2026 Vikri Ardiansyah</span>
          <span>Built with Next.js</span>
        </div>
      </div>
    </footer>
  );
}
