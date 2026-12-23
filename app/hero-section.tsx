"use client";

import { useEffect, useRef, useState } from "react";
import DitherVeil from "./DitherVeil";
import wisudaImage from "./images/Wisuda_PKRI2.png";

type HeroSectionProps = {
  fontClassName: string;
};

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

export function HeroSection({ fontClassName }: HeroSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const pkriRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLParagraphElement>(null);
  const [showDesc, setShowDesc] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const inner = innerRef.current;
    const row = rowRef.current;
    const pkri = pkriRef.current;
    const name = nameRef.current;
    if (!container || !inner || !row || !pkri || !name) return;

    let rafId = 0;
    let active = true;
    let snapLocked = false;
    let snapTimer = 0;

    const getStops = () =>
      Array.from(document.querySelectorAll<HTMLElement>("[data-snap]"))
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => Math.round(el.getBoundingClientRect().top + window.scrollY))
        .sort((a, b) => a - b);

    const pickTarget = (stops: number[], currentY: number, dir: number) =>
      dir > 0
        ? stops.find((y) => y > currentY + 2)
        : [...stops].reverse().find((y) => y < currentY - 2);

    const unlockSnap = () => {
      window.clearTimeout(snapTimer);
      snapLocked = false;
    };

    const snapTo = (target: number) => {
      snapLocked = true;
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      window.scrollTo({
        top: target,
        behavior: reduceMotion ? "auto" : "smooth",
      });
      window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(unlockSnap, 800);
    };

    const update = () => {
      rafId = 0;
      const rect = container.getBoundingClientRect();
      const range = Math.max(rect.height - window.innerHeight, 1);
      const progress = clamp01(-rect.top / range);
      const pkriProgress = clamp01(progress / 0.6);
      const liftProgress = clamp01((progress - 0.55) / 0.45);

      container.style.setProperty("--p", String(progress));

      // Keep both texts in one native flex row at p=1 so they can never overlap,
      // and offset them into the centered diagonal layout as p approaches 0.
      const isSm = window.innerWidth >= 640;
      const trackEnd = isSm ? 0.8 : 0.15;
      name.style.letterSpacing = `${0.8 + (trackEnd - 0.8) * progress}em`;
      name.style.paddingLeft = `${0.8 * (1 - progress)}em`;

      if (pkriProgress >= 1) {
        pkri.style.transform = "";
      } else {
        const pkriDx =
          ((inner.clientWidth - pkri.offsetWidth) / 2) * (1 - pkriProgress);
        pkri.style.transform = `translate3d(${pkriDx}px, 0, 0)`;
      }

      if (progress >= 1 && liftProgress >= 1) {
        name.style.transform = "";
      } else {
        const nameTopStart = isSm ? 32 : 24;
        const nameDx0 =
          (inner.clientWidth - name.offsetWidth) / 2 - name.offsetLeft;
        const nameDy0 = row.offsetHeight - name.offsetTop + nameTopStart;
        const nameDx = nameDx0 * (1 - progress);
        const nameDy = nameDy0 * (1 - liftProgress);
        name.style.transform = `translate3d(${nameDx}px, ${nameDy}px, 0)`;
      }

      setShowDesc((prev) => (prev ? progress >= 0.8 : progress >= 0.88));
    };

    const scheduleUpdate = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(update);
    };

    const onWheel = (event: WheelEvent) => {
      if (
        event.ctrlKey ||
        Math.abs(event.deltaY) < 1 ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ) {
        return;
      }
      const stops = getStops();
      if (stops.length < 2) return;

      const currentY = window.scrollY;
      const maxScroll = stops[stops.length - 1];
      const dir = event.deltaY > 0 ? 1 : -1;
      if (currentY > maxScroll + 2) return;
      if (currentY >= maxScroll - 2 && dir > 0) return;
      if (currentY <= stops[0] + 2 && dir < 0) return;

      event.preventDefault();
      if (snapLocked) return;

      const target = pickTarget(stops, currentY, dir);
      if (target !== undefined) snapTo(target);
    };

    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(pkri);
    resizeObserver.observe(inner);

    scheduleUpdate();
    document.fonts?.ready.then(() => {
      if (active) scheduleUpdate();
    });
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scrollend", unlockSnap, { passive: true });

    return () => {
      active = false;
      resizeObserver.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scrollend", unlockSnap);
      window.clearTimeout(snapTimer);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative h-[200vh] w-full">
      <div
        data-snap
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-screen w-full snap-start snap-always"
      />
      <div
        data-snap
        aria-hidden="true"
        className="pointer-events-none absolute top-[100vh] left-0 h-screen w-full snap-start snap-always"
      />
      <section className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden bg-amber-400">
        <div
          aria-hidden="true"
          style={{
            translate: "0 calc(-15vh * var(--p, 0))",
            rotate: "calc(-30deg * (1 - var(--p, 0)))",
          }}
          className="pointer-events-none absolute z-0 h-0 w-[200vmax] shrink-0 will-change-transform"
        >
          <div className="absolute top-0 left-0 h-[150vmax] w-full bg-amber-500" />
        </div>

        <div
          style={{
            translate: "0 calc(-15vh * var(--p, 0))",
            rotate: "calc(-30deg * (1 - var(--p, 0)))",
          }}
          className="relative z-10 h-0 w-full px-6 will-change-transform sm:px-12 md:px-16"
        >
          <div ref={innerRef} className="relative h-0 w-full">
            <div
              ref={rowRef}
              className="absolute bottom-full left-0 flex items-baseline gap-3 sm:gap-6 md:gap-8"
            >
              <h1
                ref={pkriRef}
                className={`${fontClassName} text-[clamp(7rem,18vw,16rem)] leading-[0.86] whitespace-nowrap text-zinc-950 will-change-transform`}
              >
                pkri
              </h1>
              <p
                ref={nameRef}
                className="font-sans text-[clamp(0.65rem,1.15vw,1rem)] leading-[1.2] font-medium tracking-[0.15em] whitespace-nowrap text-zinc-950 will-change-transform sm:tracking-[0.8em]"
              >
                Vikri Ardiansyah
              </p>
            </div>
            <div
              className={`absolute top-6 left-0 flex w-full flex-col items-start gap-4 transition-[translate,opacity] motion-reduce:translate-y-0 motion-reduce:transition-none sm:top-8 sm:gap-6 lg:top-10 lg:flex-row lg:items-center lg:justify-center lg:gap-12 xl:gap-16 ${
                showDesc
                  ? "translate-y-0 opacity-100 duration-700 ease-out"
                  : "pointer-events-none translate-y-[65vh] opacity-0 duration-500 ease-in"
              }`}
            >
              <div className="aspect-[1530/2720] h-[18vh] shrink-0 sm:h-[24vh] lg:h-[58vh] lg:max-h-[560px]">
                <DitherVeil
                  src={wisudaImage.src}
                  transparent
                  fit="contain"
                  pattern="floyd"
                  palette="duotone"
                  pixelSize={2}
                  levels={2}
                  inkColor="#09090b"
                  paperColor="#fde68a"
                  contrast={1.1}
                  brightness={0.06}
                  revealRadius={110}
                  softness={0.55}
                  linger={0.9}
                  rimColor="#fef3c7"
                  rim={0}
                  clickBurst
                  ariaLabel="Potret Vikri Ardiansyah mengenakan hoodie hitam dengan pita ERROR #404 di bagian mata"
                />
              </div>
              <div className="w-full max-w-2xl space-y-3 text-left font-sans text-base leading-relaxed font-normal text-zinc-950 sm:space-y-4 sm:text-lg">
                <h2 className="text-lg font-semibold text-zinc-950 sm:text-xl">
                  Games, Music, and Programmer
                </h2>
                <p>
                  Hi! I&apos;m a passionate programmer who loves creating
                  innovative solutions and bringing ideas to life through code.
                  With expertise in multiple programming languages and
                  frameworks, I enjoy tackling challenging problems and
                  continuously learning new technologies.
                </p>
                <p>
                  Beyond coding, I&apos;m an avid gamer who finds joy in
                  exploring virtual worlds and engaging in competitive gameplay.
                  Gaming not only serves as a source of entertainment but also
                  inspires my creative approach to problem-solving in
                  programming.
                </p>
                <p>
                  Music plays an essential role in my daily life, whether
                  I&apos;m coding, gaming, or just relaxing. I appreciate
                  various genres and often find that having the right soundtrack
                  helps boost my productivity and creativity while working on
                  projects.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
