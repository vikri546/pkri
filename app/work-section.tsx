"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import FlexCarousel, { type FlexCarouselHandle } from "./FlexCarousel";

gsap.registerPlugin(ScrollTrigger);

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

type WorkSectionProps = {
  fontClassName: string;
};

export function WorkSection({ fontClassName }: WorkSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const carouselRef = useRef<FlexCarouselHandle | null>(null);

  useIsomorphicLayoutEffect(() => {
    const section = sectionRef.current;
    const row = rowRef.current;
    const title = titleRef.current;
    const dot = dotRef.current;
    if (!section || !row || !title || !dot) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      let activeTl: gsap.core.Timeline | null = null;
      let initRaf = 0;

      gsap.set(row, { x: "100vw" });
      gsap.set(title, { x: 24, opacity: 0 });
      gsap.set(dot, { scale: 0.4 });

      // Use .to() from live values so rapid scroll reversals never jump mid-flight.
      const pushIn = () => {
        activeTl?.kill();
        activeTl = gsap
          .timeline()
          .to(row, { x: 0, duration: 0.9, ease: "power4.out" }, 0)
          .to(
            title,
            { x: 0, opacity: 1, duration: 0.65, ease: "power3.out" },
            0.08,
          )
          .to(dot, { scale: 1, duration: 0.45, ease: "back.out(2)" }, 0.18);
        carouselRef.current?.play();
      };

      const pullOut = () => {
        activeTl?.kill();
        activeTl = gsap
          .timeline()
          .to(dot, { scale: 0.4, duration: 0.35, ease: "power2.in" }, 0)
          .to(
            title,
            { x: 24, opacity: 0, duration: 0.4, ease: "power2.in" },
            0.04,
          )
          .to(row, { x: "100vw", duration: 0.55, ease: "power3.in" }, 0.06);
        carouselRef.current?.hide();
      };

      const trigger = ScrollTrigger.create({
        trigger: section,
        start: "top 60%",
        end: "bottom 40%",
        onEnter: pushIn,
        onEnterBack: pushIn,
        onLeave: pullOut,
        onLeaveBack: pullOut,
      });

      if (trigger.isActive) {
        initRaf = window.requestAnimationFrame(pushIn);
      }

      return () => {
        window.cancelAnimationFrame(initRaf);
        activeTl?.kill();
        trigger.kill();
      };
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      const initRaf = window.requestAnimationFrame(() =>
        carouselRef.current?.play(),
      );
      return () => window.cancelAnimationFrame(initRaf);
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="work"
      data-snap
      className="flex min-h-screen w-full snap-start snap-always flex-col overflow-hidden bg-amber-500 pt-16 pb-2 sm:pt-20 sm:pb-4"
    >
      <div
        ref={rowRef}
        className="relative z-10 flex w-full items-center gap-4 pl-6 will-change-transform sm:gap-6 sm:pl-12 md:pl-16"
      >
        <h2
          ref={titleRef}
          className={`${fontClassName} shrink-0 text-[clamp(2.5rem,6vw,4.5rem)] leading-none text-zinc-950 will-change-transform`}
        >
          WORK
        </h2>
        <span
          ref={dotRef}
          aria-hidden="true"
          className="h-3.5 w-3.5 shrink-0 rounded-full bg-zinc-950 will-change-transform sm:h-4 sm:w-4 md:h-5 md:w-5"
        />
        <div className="relative flex flex-1 items-center">
          <p className="absolute bottom-full left-1 mb-1 font-sans text-[clamp(0.65rem,1.15vw,1rem)] leading-[1.2] font-medium tracking-[0.2em] whitespace-nowrap text-zinc-950 sm:left-1.5 sm:mb-1.5 sm:tracking-[0.6em] md:tracking-[0.8em]">
            Selected Projects
          </p>
          {/* Keep a 100vw tail past the right edge so the line stays connected while pushing/pulling. */}
          <span
            aria-hidden="true"
            className="relative h-0.5 w-full bg-zinc-950 after:absolute after:top-0 after:left-full after:h-full after:w-screen after:bg-zinc-950 sm:h-[3px]"
          />
        </div>
      </div>

      <div
        className="relative z-20 -mt-2 min-h-[460px] w-full flex-1 font-sans text-zinc-950 sm:-mt-4 sm:min-h-[520px]"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.35) 5%, black 14%, black 86%, rgba(0,0,0,0.35) 95%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.35) 5%, black 14%, black 86%, rgba(0,0,0,0.35) 95%, transparent 100%)",
        }}
      >
        <FlexCarousel
          controllerRef={carouselRef}
          manualIntro
          preset="liquid"
          intro="rise"
          cardHeight={0.46}
          gap={12}
          squeeze={0.2}
          focusOnClick
          captions
          captureWheel={false}
        />
      </div>
    </section>
  );
}
