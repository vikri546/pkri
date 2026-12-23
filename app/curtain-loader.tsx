"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

export function CurtainLoader() {
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const slashRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const top = topRef.current;
    const bottom = bottomRef.current;
    const slash = slashRef.current;
    if (!top || !bottom || !slash) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion) {
      const raf = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(raf);
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    gsap.set([top, bottom], { yPercent: 0, force3D: true });
    gsap.set(slash, {
      scaleX: 0,
      scaleY: 1,
      opacity: 1,
      transformOrigin: "center center",
      force3D: true,
    });

    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;
    let minTimer = 0;
    let maxTimer = 0;
    let fontReady = false;
    let minElapsed = false;
    let started = false;
    let tl: gsap.core.Timeline | null = null;

    const startTimeline = () => {
      if (cancelled || started) return;
      started = true;
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);

      // Two rAFs let initial Hero/WebGL painting settle before GSAP ticks frame 1.
      raf1 = requestAnimationFrame(() => {
        if (cancelled) return;
        raf2 = requestAnimationFrame(() => {
          if (cancelled) return;

          tl = gsap.timeline({
            onComplete: () => {
              if (cancelled) return;
              document.body.style.overflow = prevOverflow;
              setDone(true);
            },
          });

          // Smooth edge-to-edge amber seam along -30deg, then fluid split reveal.
          tl.to(
            slash,
            {
              scaleX: 1,
              duration: 0.48,
              ease: "power2.out",
              force3D: true,
            },
            0,
          )
            .to(
              top,
              {
                yPercent: -102,
                duration: 1.05,
                ease: "power4.inOut",
                force3D: true,
              },
              0.42,
            )
            .to(
              bottom,
              {
                yPercent: 102,
                duration: 1.05,
                ease: "power4.inOut",
                force3D: true,
              },
              0.42,
            )
            .to(
              slash,
              {
                opacity: 0,
                scaleY: 0,
                duration: 0.34,
                ease: "power2.out",
                force3D: true,
              },
              0.48,
            );
        });
      });
    };

    const tryStart = () => {
      if (fontReady && minElapsed) startTimeline();
    };

    // Brief settle avoids dropped entrance frames while initial assets initialize.
    minTimer = window.setTimeout(() => {
      minElapsed = true;
      tryStart();
    }, 220);

    maxTimer = window.setTimeout(startTimeline, 650);

    if (document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          fontReady = true;
          tryStart();
        })
        .catch(() => {
          fontReady = true;
          tryStart();
        });
    } else {
      fontReady = true;
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
      tl?.kill();
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (done) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden"
    >
      <div className="relative h-0 w-0 -rotate-[30deg]">
        <div
          ref={topRef}
          className="absolute bottom-[-1px] left-[-75vmax] h-[85vmax] w-[150vmax] bg-zinc-950 will-change-transform"
        />
        <div
          ref={bottomRef}
          className="absolute top-[-1px] left-[-75vmax] h-[85vmax] w-[150vmax] bg-zinc-950 will-change-transform"
        />
        <div
          ref={slashRef}
          className="pointer-events-none absolute top-[-1px] left-[-75vmax] z-10 h-[2px] w-[150vmax] scale-x-0 bg-amber-400 will-change-transform"
        />
      </div>
    </div>
  );
}
