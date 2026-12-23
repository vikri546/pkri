"use client";

import { useEffect, useState } from "react";
import { LuBriefcase, LuCpu, LuMail, LuUser } from "react-icons/lu";

const NAV_ITEMS = [
  { label: "About", sectionIndex: 1, Icon: LuUser },
  { label: "Work", sectionIndex: 2, Icon: LuBriefcase },
  { label: "Tech", sectionIndex: 3, Icon: LuCpu },
  { label: "Contact", sectionIndex: 4, Icon: LuMail },
];

const getSnapStops = () =>
  Array.from(document.querySelectorAll<HTMLElement>("[data-snap]"))
    .filter((el) => el.getClientRects().length > 0)
    .map((el) => Math.round(el.getBoundingClientRect().top + window.scrollY))
    .sort((a, b) => a - b);

export function Navbar() {
  const [visible, setVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      const vh = Math.max(window.innerHeight, 1);
      const progress = y / vh;
      setVisible((prev) => (prev ? progress >= 0.8 : progress >= 0.88));

      const stops = getSnapStops();
      const threshold = vh * 0.4;
      let current = -1;
      // Cap at index 4 so Contact stays active when the footer slides up.
      for (let i = 1; i <= 4 && i < stops.length; i++) {
        if (y + threshold >= stops[i]) current = i;
      }
      setActiveIndex(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    window.addEventListener("scrollend", update, { passive: true });

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("scrollend", update);
    };
  }, []);

  const scrollToStop = (sectionIndex: number) => {
    const target = getSnapStops()[sectionIndex];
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
    <nav
      aria-label="Primary navigation"
      aria-hidden={!visible}
      className={`fixed top-4 right-0 z-50 sm:top-5 md:top-6 ${
        visible ? "" : "pointer-events-none"
      }`}
    >
      <div className="flex items-center gap-2.5 overflow-x-clip py-1 pr-4 pl-1 sm:gap-3 sm:pr-5 md:pr-6">
        {NAV_ITEMS.map(({ label, sectionIndex, Icon }, index) => {
          // Stagger from the button closest to the right edge (Contact -> About).
          const reverseIndex = NAV_ITEMS.length - 1 - index;
          const delayMs = visible ? reverseIndex * 75 : reverseIndex * 55;
          const isActive = activeIndex === sectionIndex;

          return (
            <span
              key={label}
              style={{ transitionDelay: `${delayMs}ms` }}
              className={`inline-flex transition-[translate,scale,opacity] motion-reduce:translate-x-0 motion-reduce:scale-100 motion-reduce:transition-none ${
                visible
                  ? "translate-x-0 scale-100 opacity-100 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  : "translate-x-16 scale-90 opacity-0 duration-300 ease-in"
              }`}
            >
              <button
                type="button"
                aria-label={label}
                aria-current={isActive ? "true" : undefined}
                title={label}
                tabIndex={visible ? 0 : -1}
                data-cursor={isActive ? "light" : undefined}
                onClick={() => scrollToStop(sectionIndex)}
                className={`flex h-11 w-11 items-center justify-center rounded-full border border-zinc-950 transition-[background-color,color,transform] duration-200 hover:bg-zinc-950 hover:text-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-950 active:scale-95 ${
                  isActive ? "bg-zinc-950 text-amber-400" : "text-zinc-950"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            </span>
          );
        })}
      </div>
    </nav>
  );
}
