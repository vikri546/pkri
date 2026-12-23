"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ContactContent } from "./contact-content";
import FallingText, { type FallingTextHandle } from "./FallingText";
import { SiteFooter } from "./site-footer";
import type { IconType } from "react-icons";
import { LuInfo, LuServer } from "react-icons/lu";
import {
  SiCss,
  SiDart,
  SiDocker,
  SiFigma,
  SiFlutter,
  SiGit,
  SiGithub,
  SiGnubash,
  SiHtml5,
  SiJavascript,
  SiLaravel,
  SiLinux,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiPhp,
  SiPostgresql,
  SiPostman,
  SiPython,
  SiReact,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiFirebase,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";

gsap.registerPlugin(ScrollTrigger);

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const TECH_WORDS = [
  { letter: "T", rest: "ools" },
  { letter: "E", rest: "ngineering" },
  { letter: "C", rest: "ode" },
  { letter: "H", rest: "ardware" },
];

type TechItem = {
  label: string;
  icons: IconType[];
};

type TechGroup = {
  title: string;
  items: TechItem[];
  wide?: boolean;
};

const TECH_GROUPS: TechGroup[] = [
  {
    title: "Frontend & Mobile",
    items: [
      { label: "HTML, CSS, JavaScript", icons: [SiHtml5, SiCss, SiJavascript] },
      { label: "TypeScript", icons: [SiTypescript] },
      { label: "React", icons: [SiReact] },
      { label: "Next.js", icons: [SiNextdotjs] },
      { label: "Tailwind CSS", icons: [SiTailwindcss] },
      { label: "Flutter, Dart", icons: [SiFlutter, SiDart] },
    ],
  },
  {
    title: "Backend & Database",
    items: [
      { label: "Node.js", icons: [SiNodedotjs] },
      { label: "Python", icons: [SiPython] },
      { label: "PHP, Laravel", icons: [SiPhp, SiLaravel] },
      { label: "REST API", icons: [LuServer] },
      { label: "MySQL, PostgreSQL", icons: [SiMysql, SiPostgresql] },
      { label: "Firebase, Supabase", icons: [SiFirebase, SiSupabase] },
    ],
  },
  {
    title: "Tools & Workflow",
    wide: true,
    items: [
      { label: "Git, GitHub", icons: [SiGit, SiGithub] },
      { label: "Docker", icons: [SiDocker] },
      { label: "VS Code", icons: [VscVscode] },
      { label: "Figma", icons: [SiFigma] },
      { label: "Postman", icons: [SiPostman] },
      { label: "Linux, Terminal", icons: [SiLinux, SiGnubash] },
    ],
  },
];

type TechSectionProps = {
  fontClassName: string;
  signatureFontClassName: string;
};

export function TechSection({
  fontClassName,
  signatureFontClassName,
}: TechSectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const shapeRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLElement>(null);
  const contactInnerRef = useRef<HTMLDivElement>(null);
  const contactBgRef = useRef<HTMLDivElement>(null);
  const contactTitleRef = useRef<HTMLHeadingElement>(null);
  const meRef = useRef<HTMLSpanElement>(null);
  const flourishRef = useRef<SVGPathElement>(null);
  const footerWrapRef = useRef<HTMLDivElement>(null);
  const fallingRef = useRef<FallingTextHandle | null>(null);

  useIsomorphicLayoutEffect(() => {
    const track = trackRef.current;
    const section = sectionRef.current;
    const shape = shapeRef.current;
    const contact = contactRef.current;
    const contactInner = contactInnerRef.current;
    const contactBg = contactBgRef.current;
    const contactTitle = contactTitleRef.current;
    const me = meRef.current;
    const flourish = flourishRef.current;
    const footerWrap = footerWrapRef.current;
    if (
      !track ||
      !section ||
      !shape ||
      !contact ||
      !contactInner ||
      !contactBg ||
      !contactTitle ||
      !me ||
      !flourish ||
      !footerWrap
    ) {
      return;
    }

    const charRows = TECH_WORDS.map((_, index) =>
      Array.from(
        section.querySelectorAll<HTMLElement>(`[data-tech-char="${index}"]`),
      ),
    );
    const allChars = charRows.flat();
    if (!allChars.length) return;

    const mm = gsap.matchMedia();

    const createTechIntro = (triggerEl: HTMLElement) => {
      let activeTl: gsap.core.Timeline | null = null;

      gsap.set(shape, { xPercent: -100 });
      gsap.set(allChars, { x: -28, opacity: 0 });

      // Use .to() from live values so reversing scroll mid-flight never jumps.
      const slideIn = () => {
        activeTl?.kill();
        const tl = gsap.timeline();
        tl.to(shape, { xPercent: 0, duration: 0.55, ease: "power4.out" }, 0);
        charRows.forEach((chars, rowIndex) => {
          tl.to(
            chars,
            {
              x: 0,
              opacity: 1,
              duration: 0.4,
              stagger: 0.045,
              ease: "power3.out",
            },
            0.42 + rowIndex * 0.1,
          );
        });
        activeTl = tl;
      };

      const slideOut = () => {
        activeTl?.kill();
        fallingRef.current?.reset();
        const tl = gsap.timeline();
        charRows.forEach((chars) => {
          tl.to(
            chars,
            {
              x: -28,
              opacity: 0,
              duration: 0.22,
              stagger: { each: 0.02, from: "end" },
              ease: "power2.in",
            },
            0,
          );
        });
        tl.to(
          shape,
          { xPercent: -100, duration: 0.4, ease: "power3.in" },
          0.12,
        );
        activeTl = tl;
      };

      const trigger = ScrollTrigger.create({
        trigger: triggerEl,
        start: "top 60%",
        end: "bottom 40%",
        onEnter: slideIn,
        onEnterBack: slideIn,
        onLeave: slideOut,
        onLeaveBack: slideOut,
      });

      if (trigger.isActive) slideIn();

      return () => {
        activeTl?.kill();
        trigger.kill();
      };
    };

    const createSignatureAnim = () => {
      const length = flourish.getTotalLength();
      const revealItems = Array.from(
        contact.querySelectorAll<HTMLElement>("[data-contact-reveal]"),
      );
      let sigTl: gsap.core.Timeline | null = null;

      gsap.set(me, {
        clipPath: "inset(-25% 100% -25% -15%)",
        opacity: 0.9,
      });
      gsap.set(flourish, {
        strokeDasharray: length,
        strokeDashoffset: length,
      });
      gsap.set(revealItems, { opacity: 0, y: 18 });

      const play = () => {
        sigTl?.kill();
        sigTl = gsap
          .timeline()
          .to(
            me,
            {
              clipPath: "inset(-25% -20% -25% -15%)",
              opacity: 1,
              duration: 0.65,
              ease: "power2.inOut",
            },
            0,
          )
          .to(
            flourish,
            {
              strokeDashoffset: 0,
              duration: 0.42,
              ease: "power3.out",
            },
            0.42,
          )
          .to(
            revealItems,
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.06,
              ease: "power3.out",
            },
            0.18,
          );
      };

      const hide = () => {
        sigTl?.kill();
        sigTl = gsap
          .timeline()
          .to(
            revealItems,
            {
              opacity: 0,
              y: 12,
              duration: 0.2,
              stagger: { each: 0.03, from: "end" },
              ease: "power2.in",
            },
            0,
          )
          .to(
            flourish,
            {
              strokeDashoffset: length,
              duration: 0.2,
              ease: "power2.in",
            },
            0,
          )
          .to(
            me,
            {
              clipPath: "inset(-25% 100% -25% -15%)",
              opacity: 0.9,
              duration: 0.25,
              ease: "power2.in",
            },
            0.05,
          );
      };

      const cleanup = () => {
        sigTl?.kill();
      };

      return { play, hide, cleanup };
    };

    // Desktop: clip CONTACT in exact lockstep with the scrubbed TECH slide-push
    // so CONTACT content can never overlap TECH, and play inner reveals from
    // pushTl.progress() (visual scrubbed playhead, not raw scroll position).
    mm.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () => {
        const cleanupIntro = createTechIntro(track);
        const sig = createSignatureAnim();
        let sigShown = false;

        gsap.set(contactBg, { xPercent: 0 });
        gsap.set(contact, { clipPath: "inset(0 100% 0 0)" });

        const syncReveals = (visualProgress: number) => {
          if (visualProgress >= 0.99) fallingRef.current?.reset();
          if (visualProgress >= 0.96 && !sigShown) {
            sigShown = true;
            contact.style.pointerEvents = "auto";
            sig.play();
          } else if (visualProgress < 0.92 && sigShown) {
            sigShown = false;
            contact.style.pointerEvents = "";
            sig.hide();
          }
        };

        const pushTl = gsap.timeline({
          onUpdate: () => syncReveals(pushTl.progress()),
          scrollTrigger: {
            trigger: track,
            start: "top top",
            end: () => `+=${window.innerHeight}`,
            scrub: 0.35,
            invalidateOnRefresh: true,
            onLeave: () => fallingRef.current?.reset(),
          },
        });

        pushTl
          .fromTo(
            section,
            { xPercent: 0 },
            { xPercent: 100, ease: "none", duration: 1 },
            0,
          )
          .fromTo(
            contact,
            { clipPath: "inset(0 100% 0 0)" },
            { clipPath: "inset(0 0% 0 0)", ease: "none", duration: 1 },
            0,
          )
          .fromTo(
            contactTitle,
            { opacity: 0, y: -24 },
            { opacity: 1, y: 0, ease: "power3.out", duration: 0.28 },
            0.72,
          );

        const getFooterReveal = () => footerWrap.offsetHeight;

        // Footer starts fully hidden below CONTACT ME, then slides up pushing CONTACT ME upward.
        const footerTl = gsap.timeline({
          scrollTrigger: {
            trigger: track,
            start: () => `top+=${window.innerHeight} top`,
            end: "bottom bottom",
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        });

        footerTl
          .fromTo(
            footerWrap,
            { y: () => getFooterReveal() },
            { y: 0, ease: "none", duration: 1 },
            0,
          )
          .fromTo(
            contactInner,
            { y: 0 },
            { y: () => -getFooterReveal(), ease: "none", duration: 1 },
            0,
          );

        syncReveals(pushTl.progress());

        return () => {
          contact.style.pointerEvents = "";
          cleanupIntro();
          sig.cleanup();
          pushTl.scrollTrigger?.kill();
          pushTl.kill();
          footerTl.scrollTrigger?.kill();
          footerTl.kill();
        };
      },
    );

    // Mobile: keep sections stacked so all 18 tech items stay unclipped.
    mm.add(
      "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
      () => {
        const cleanupIntro = createTechIntro(section);
        const sig = createSignatureAnim();
        let contactTl: gsap.core.Timeline | null = null;
        let footerTween: gsap.core.Tween | null = null;

        gsap.set(contactBg, { xPercent: -100 });
        gsap.set(contactTitle, { opacity: 0, y: -16 });
        gsap.set(footerWrap, { y: 36, opacity: 0 });

        const enterContact = () => {
          contactTl?.kill();
          contactTl = gsap
            .timeline()
            .to(
              contactBg,
              { xPercent: 0, duration: 0.65, ease: "power4.out" },
              0,
            )
            .to(
              contactTitle,
              { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" },
              0.38,
            )
            .call(() => sig.play(), [], 0.58);
        };

        const leaveContact = () => {
          sig.hide();
          contactTl?.kill();
          contactTl = gsap
            .timeline()
            .to(
              contactTitle,
              { opacity: 0, y: -16, duration: 0.25, ease: "power2.in" },
              0,
            )
            .to(
              contactBg,
              { xPercent: -100, duration: 0.4, ease: "power3.in" },
              0.08,
            );
        };

        const contactTrigger = ScrollTrigger.create({
          trigger: contact,
          start: "top 65%",
          end: "bottom 35%",
          onEnter: enterContact,
          onEnterBack: enterContact,
          onLeave: leaveContact,
          onLeaveBack: leaveContact,
        });

        const footerTrigger = ScrollTrigger.create({
          trigger: footerWrap,
          start: "top 95%",
          end: "bottom top",
          onEnter: () => {
            footerTween?.kill();
            footerTween = gsap.to(footerWrap, {
              y: 0,
              opacity: 1,
              duration: 0.45,
              ease: "power3.out",
            });
          },
          onLeaveBack: () => {
            footerTween?.kill();
            footerTween = gsap.to(footerWrap, {
              y: 36,
              opacity: 0,
              duration: 0.28,
              ease: "power2.in",
            });
          },
        });

        if (contactTrigger.isActive) enterContact();
        if (footerTrigger.isActive) {
          gsap.set(footerWrap, { y: 0, opacity: 1 });
        }

        return () => {
          cleanupIntro();
          sig.cleanup();
          contactTl?.kill();
          contactTrigger.kill();
          footerTween?.kill();
          footerTrigger.kill();
        };
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <div ref={trackRef} className="relative w-full md:motion-safe:h-[232vh]">
      <div
        data-snap
        aria-hidden="true"
        className="pointer-events-none hidden md:motion-safe:absolute md:motion-safe:top-0 md:motion-safe:left-0 md:motion-safe:block md:motion-safe:h-screen md:motion-safe:w-full md:motion-safe:snap-start md:motion-safe:snap-always"
      />
      <div
        data-snap
        aria-hidden="true"
        className="pointer-events-none hidden md:motion-safe:absolute md:motion-safe:top-[100vh] md:motion-safe:left-0 md:motion-safe:block md:motion-safe:h-screen md:motion-safe:w-full md:motion-safe:snap-start md:motion-safe:snap-always"
      />
      <div
        data-snap
        aria-hidden="true"
        className="pointer-events-none hidden md:motion-safe:absolute md:motion-safe:top-[132vh] md:motion-safe:left-0 md:motion-safe:block md:motion-safe:h-px md:motion-safe:w-full md:motion-safe:snap-start md:motion-safe:snap-always"
      />

      <div className="relative flex w-full flex-col bg-amber-400 md:motion-safe:sticky md:motion-safe:top-0 md:motion-safe:h-screen md:motion-safe:overflow-hidden">
        <section
          ref={sectionRef}
          id="tech"
          className="relative z-10 flex min-h-screen w-full flex-col items-stretch overflow-hidden bg-amber-500 md:flex-row md:motion-safe:h-full md:motion-safe:will-change-transform"
        >
          <div
            data-snap
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 h-screen w-full snap-start snap-always md:motion-safe:hidden"
          />
      <div className="relative flex shrink-0 items-center px-6 pt-20 pb-8 sm:px-12 md:px-16 md:py-0">
        <div
          ref={shapeRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-amber-400 will-change-transform"
        />

        <h2
          aria-label="Tools, Engineering, Code, Hardware"
          className="relative z-10 flex flex-col items-start gap-4 text-zinc-950 sm:gap-6 md:gap-8"
        >
          {TECH_WORDS.map(({ letter, rest }, rowIndex) => (
            <span
              key={letter}
              aria-hidden="true"
              className="flex items-baseline"
            >
              <span
                className={`${fontClassName} relative z-10 inline-block shrink-0 text-[clamp(2.5rem,6vw,4.5rem)] leading-none`}
              >
                {letter}
              </span>
              <span className="relative z-0 ml-[2px] inline-flex items-baseline gap-[0.04em] font-sans text-[clamp(0.75rem,1.2vw,1rem)] leading-[1.2] font-normal text-zinc-950">
                {Array.from(rest).map((char, charIndex) => (
                  <span
                    key={`${letter}-${charIndex}`}
                    data-tech-char={rowIndex}
                    className="inline-block will-change-transform"
                  >
                    {char}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </h2>
      </div>

      <div className="relative flex min-h-[520px] flex-1 items-stretch">
        <p className="pointer-events-none absolute bottom-5 left-1/2 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 text-zinc-950/75 sm:bottom-6">
          <LuInfo
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-zinc-950"
          />
          <span className="font-sans text-xs leading-tight font-normal tracking-[0.06em]">
            Hover an item to drop · Drag to toss
          </span>
        </p>

        <FallingText
          controllerRef={fallingRef}
          trigger="hover-item"
          variant="text"
          gravity={0.95}
          bounciness={0.25}
          scatter={0.45}
          stagger={0.04}
          order="random"
          draggable
          cursorPush={0.5}
          restoreDelay={2.5}
          className="px-6 pt-10 pb-20 sm:px-12 md:px-14 md:pt-24 md:pb-20"
        >
          <div
            aria-label="Tech stack"
            className="mx-auto grid w-full max-w-3xl grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 md:gap-x-14"
          >
            {TECH_GROUPS.map(({ title, items, wide }) => (
              <div key={title} className={wide ? "sm:col-span-2" : undefined}>
                <h3 className="mb-3 font-sans text-xs font-normal tracking-[0.22em] text-zinc-950/70 uppercase">
                  {title}
                </h3>
                <ul
                  className={
                    wide
                      ? "grid grid-cols-1 sm:grid-cols-2 sm:gap-x-10 md:gap-x-14"
                      : ""
                  }
                >
                  {items.map(({ label, icons }) => (
                    <li
                      key={label}
                      className="flex min-h-[44px] min-w-0 items-center border-b border-zinc-950/20 py-3 sm:min-h-[49px] sm:py-3.5"
                    >
                      <span
                        data-piece=""
                        className="falling-text__piece flex w-fit max-w-full min-w-0 items-center gap-2.5 font-sans text-[15px] leading-tight font-normal whitespace-normal text-zinc-950"
                      >
                        <span className="flex shrink-0 items-center gap-1.5">
                          {icons.map((Icon, iconIndex) => (
                            <Icon
                              key={`${label}-${iconIndex}`}
                              aria-hidden="true"
                              className="h-[18px] w-[18px] shrink-0 text-zinc-950 sm:h-5 sm:w-5"
                            />
                          ))}
                        </span>
                        <span className="min-w-0">{label}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </FallingText>
      </div>
      </section>

        <section
          ref={contactRef}
          id="contact"
          className="relative flex min-h-screen w-full flex-col items-center overflow-hidden bg-amber-500 md:motion-safe:pointer-events-none md:motion-safe:absolute md:motion-safe:inset-0 md:motion-safe:z-20 md:motion-safe:h-full md:motion-safe:min-h-0 md:motion-safe:bg-transparent"
        >
          <div
            data-snap
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 h-screen w-full snap-start snap-always md:motion-safe:hidden"
          />
          <div
            ref={contactBgRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 bg-amber-400 md:motion-safe:will-change-transform"
          />
          <div
            ref={contactInnerRef}
            className="relative z-10 flex w-full flex-1 flex-col items-center pt-20 pb-8 md:pt-14 md:pb-8 lg:pt-16 md:motion-safe:will-change-transform"
          >
            <h2
              ref={contactTitleRef}
              aria-label="CONTACT ME"
              className={`${fontClassName} relative z-10 flex shrink-0 items-end gap-1.5 text-[clamp(2.5rem,6vw,4.5rem)] leading-none text-zinc-950 will-change-transform sm:gap-2`}
            >
              <span>CONTACT</span>
              <span className="relative inline-block translate-y-1.5 -rotate-6 text-[0.68em] leading-none sm:translate-y-2">
                <span
                  ref={meRef}
                  className={`${signatureFontClassName} inline-block pr-1 tracking-tight text-zinc-950 will-change-[clip-path,opacity]`}
                >
                  ME
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 100 18"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -bottom-1 left-0 h-2.5 w-full overflow-visible text-zinc-950 sm:-bottom-1.5 sm:h-3"
                >
                  <path
                    ref={flourishRef}
                    d="M 2 12 Q 34 4, 68 9 T 98 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>

            <ContactContent />
          </div>

          <div
            ref={footerWrapRef}
            className="relative z-20 w-full md:motion-safe:absolute md:motion-safe:right-0 md:motion-safe:bottom-0 md:motion-safe:left-0 md:motion-safe:will-change-transform"
          >
            <SiteFooter fontClassName={fontClassName} />
          </div>
        </section>
      </div>
    </div>
  );
}
