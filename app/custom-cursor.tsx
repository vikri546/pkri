"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [data-piece]';
const OBJECT_SELECTOR =
  'a, button, [role="button"], input, textarea, select, label, img, svg, video, canvas, [contenteditable="true"], [data-piece]';
const TEXT_INPUT_SELECTOR = "input, textarea, [contenteditable='true']";
const DARK_SURFACE_SELECTOR = 'footer, [data-cursor="light"]';
const WAVE_STEP_MS = 1000 / 60;
const WAVE_DAMPING = 0.966;
const WAVE_SLEEP_EPSILON = 0.0025;

export function CustomCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!canvas || !ring || !dot) return;

    const mm = gsap.matchMedia();

    // Desktop fine-pointer devices only, respecting reduced-motion preference.
    mm.add(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const root = document.documentElement;
        root.classList.add("has-custom-cursor");

        gsap.set([ring, dot], {
          xPercent: -50,
          yPercent: -50,
          autoAlpha: 0,
        });

        const ringX = gsap.quickTo(ring, "x", {
          duration: 0.35,
          ease: "power3.out",
        });
        const ringY = gsap.quickTo(ring, "y", {
          duration: 0.35,
          ease: "power3.out",
        });
        const dotX = gsap.quickTo(dot, "x", {
          duration: 0.08,
          ease: "power2.out",
        });
        const dotY = gsap.quickTo(dot, "y", {
          duration: 0.08,
          ease: "power2.out",
        });

        // Double-buffered 2D wave-equation heightmap for realistic shaded water ripples.
        const ctx = canvas.getContext("2d");
        let cols = 1;
        let rows = 1;
        let prev = new Float32Array(1);
        let curr = new Float32Array(1);
        let imageData: ImageData | null = null;
        let waveRaf = 0;
        let lastTime = 0;
        let accumulator = 0;
        let waveColor: [number, number, number] = [9, 9, 11];

        const resizeWave = () => {
          if (!ctx) return;
          const w = Math.max(1, window.innerWidth);
          const h = Math.max(1, window.innerHeight);
          const cell = Math.max(4, Math.ceil(Math.max(w, h) / 300));
          cols = Math.max(16, Math.round(w / cell));
          rows = Math.max(16, Math.round(h / cell));
          canvas.width = cols;
          canvas.height = rows;
          prev = new Float32Array(cols * rows);
          curr = new Float32Array(cols * rows);
          imageData = ctx.createImageData(cols, rows);
          ctx.clearRect(0, 0, cols, rows);
        };

        const stepWave = () => {
          let maxEnergy = 0;
          for (let y = 1; y < rows - 1; y++) {
            const rowOffset = y * cols;
            for (let x = 1; x < cols - 1; x++) {
              const i = rowOffset + x;
              const next =
                ((prev[i - 1] +
                  prev[i + 1] +
                  prev[i - cols] +
                  prev[i + cols]) *
                  0.5 -
                  curr[i]) *
                WAVE_DAMPING;
              curr[i] = next;
              const mag = Math.abs(next);
              if (mag > maxEnergy) maxEnergy = mag;
            }
          }
          const tmp = prev;
          prev = curr;
          curr = tmp;
          return maxEnergy;
        };

        const renderWave = () => {
          if (!ctx || !imageData) return;
          const data = imageData.data;
          const [r, g, b] = waveColor;
          data.fill(0);

          for (let y = 1; y < rows - 1; y++) {
            const rowOffset = y * cols;
            for (let x = 1; x < cols - 1; x++) {
              const i = rowOffset + x;
              // Draw only positive wave crests as clean black concentric ripple lines.
              const h = prev[i];
              if (h <= 0.022) continue;

              const intensity = Math.min(1, h * 2.25);
              const p = i * 4;
              data[p] = r;
              data[p + 1] = g;
              data[p + 2] = b;
              data[p + 3] = Math.min(205, Math.pow(intensity, 0.85) * 200);
            }
          }

          ctx.putImageData(imageData, 0, 0);
        };

        const waveFrame = (now: number) => {
          waveRaf = 0;
          if (!ctx) return;
          const dt = Math.min(50, lastTime ? now - lastTime : WAVE_STEP_MS);
          lastTime = now;
          accumulator += dt;

          let maxEnergy = 0;
          let steps = 0;
          while (accumulator >= WAVE_STEP_MS && steps < 2) {
            maxEnergy = stepWave();
            accumulator -= WAVE_STEP_MS;
            steps++;
          }
          if (steps === 0) {
            waveRaf = requestAnimationFrame(waveFrame);
            return;
          }

          if (maxEnergy < WAVE_SLEEP_EPSILON) {
            prev.fill(0);
            curr.fill(0);
            ctx.clearRect(0, 0, cols, rows);
            return;
          }

          renderWave();
          waveRaf = requestAnimationFrame(waveFrame);
        };

        const dropWater = (
          clientX: number,
          clientY: number,
          darkSurface: boolean,
        ) => {
          if (!ctx) return;
          waveColor = darkSurface ? [252, 187, 0] : [9, 9, 11];
          const w = Math.max(1, window.innerWidth);
          const h = Math.max(1, window.innerHeight);
          const cx = Math.floor((clientX / w) * cols);
          const cy = Math.floor((clientY / h) * rows);
          const radius = 3.2;
          const rCeil = Math.ceil(radius);

          for (let dy = -rCeil; dy <= rCeil; dy++) {
            const y = cy + dy;
            if (y <= 1 || y >= rows - 2) continue;
            for (let dx = -rCeil; dx <= rCeil; dx++) {
              const x = cx + dx;
              if (x <= 1 || x >= cols - 2) continue;
              const dist = Math.hypot(dx, dy);
              if (dist > radius) continue;
              const falloff = Math.cos((dist / radius) * Math.PI * 0.5);
              prev[y * cols + x] -= 1.85 * falloff * falloff;
            }
          }

          if (!waveRaf) {
            lastTime = 0;
            accumulator = WAVE_STEP_MS;
            waveRaf = requestAnimationFrame(waveFrame);
          }
        };

        resizeWave();

        let visible = false;
        let onDark = false;
        let hovering = false;
        let onInput = false;
        let pressed = false;
        let lastX = 0;
        let lastY = 0;

        const applyLook = () => {
          const ink = onDark ? "#fcbb00" : "#09090b";
          const hoverBg = onDark
            ? "rgba(252, 187, 0, 0.12)"
            : "rgba(9, 9, 11, 0.07)";

          gsap.to(ring, {
            scale: pressed ? 0.82 : hovering ? 1.55 : 1,
            borderColor: ink,
            backgroundColor: hovering ? hoverBg : "transparent",
            autoAlpha: visible && !onInput ? 1 : 0,
            duration: 0.2,
            ease: "power2.out",
            overwrite: "auto",
          });
          gsap.to(dot, {
            scale: pressed ? 1.35 : hovering ? 0.65 : 1,
            backgroundColor: ink,
            autoAlpha: visible && !onInput ? 1 : 0,
            duration: 0.16,
            ease: "power2.out",
            overwrite: "auto",
          });
        };

        const syncTarget = (target: EventTarget | null) => {
          const el = target instanceof Element ? target : null;
          const nextDark = Boolean(el?.closest(DARK_SURFACE_SELECTOR));
          const nextInput = Boolean(el?.closest(TEXT_INPUT_SELECTOR));
          const nextHover =
            !nextInput && Boolean(el?.closest(INTERACTIVE_SELECTOR));

          if (
            nextDark !== onDark ||
            nextInput !== onInput ||
            nextHover !== hovering
          ) {
            onDark = nextDark;
            onInput = nextInput;
            hovering = nextHover;
            applyLook();
          }
        };

        const onPointerMove = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          lastX = event.clientX;
          lastY = event.clientY;

          if (!visible) {
            visible = true;
            gsap.set([ring, dot], { x: lastX, y: lastY });
            syncTarget(event.target);
            applyLook();
            return;
          }

          ringX(lastX);
          ringY(lastY);
          dotX(lastX);
          dotY(lastY);
          syncTarget(event.target);
        };

        const isOverObject = (event: PointerEvent) => {
          const target = event.target instanceof Element ? event.target : null;
          if (!target) return false;
          if (target.closest(OBJECT_SELECTOR)) return true;

          // Check rendered text glyph rects so empty space inside wide blocks still ripples.
          const { clientX: x, clientY: y } = event;
          let node: Node | null = null;
          if (typeof document.caretRangeFromPoint === "function") {
            node = document.caretRangeFromPoint(x, y)?.startContainer ?? null;
          } else if ("caretPositionFromPoint" in document) {
            const pos = (
              document as Document & {
                caretPositionFromPoint?: (
                  px: number,
                  py: number,
                ) => { offsetNode: Node } | null;
              }
            ).caretPositionFromPoint?.(x, y);
            node = pos?.offsetNode ?? null;
          }

          if (
            node &&
            node.nodeType === Node.TEXT_NODE &&
            node.textContent?.trim()
          ) {
            const range = document.createRange();
            range.selectNodeContents(node);
            const rects = range.getClientRects();
            for (let i = 0; i < rects.length; i++) {
              const r = rects[i];
              if (
                x >= r.left - 4 &&
                x <= r.right + 4 &&
                y >= r.top - 4 &&
                y <= r.bottom + 4
              ) {
                return true;
              }
            }
          }

          return false;
        };

        const onPointerDown = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          pressed = true;
          syncTarget(event.target);
          applyLook();
          if (!isOverObject(event)) {
            dropWater(event.clientX, event.clientY, onDark);
          }
        };

        const onPointerUp = () => {
          if (!pressed) return;
          pressed = false;
          applyLook();
        };

        const onPointerLeave = () => {
          visible = false;
          pressed = false;
          applyLook();
        };

        const onScroll = () => {
          if (!visible) return;
          syncTarget(document.elementFromPoint(lastX, lastY));
        };

        window.addEventListener("pointermove", onPointerMove, {
          passive: true,
        });
        window.addEventListener("pointerdown", onPointerDown, {
          passive: true,
        });
        window.addEventListener("pointerup", onPointerUp, { passive: true });
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", resizeWave, { passive: true });
        document.documentElement.addEventListener(
          "pointerleave",
          onPointerLeave,
        );

        return () => {
          root.classList.remove("has-custom-cursor");
          if (waveRaf) cancelAnimationFrame(waveRaf);
          ctx?.clearRect(0, 0, cols, rows);
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerdown", onPointerDown);
          window.removeEventListener("pointerup", onPointerUp);
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", resizeWave);
          document.documentElement.removeEventListener(
            "pointerleave",
            onPointerLeave,
          );
        };
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] hidden overflow-hidden [@media(hover:hover)_and_(pointer:fine)]:block"
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div
        ref={ringRef}
        className="absolute top-0 left-0 h-9 w-9 rounded-full border-[1.5px] border-zinc-950 opacity-0 will-change-transform"
      />
      <div
        ref={dotRef}
        className="absolute top-0 left-0 h-1.5 w-1.5 rounded-full bg-zinc-950 opacity-0 will-change-transform"
      />
    </div>
  );
}
