"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

/** Device scale so the 414×868 phone fits the viewport height minus `pad`. */
export function useDeviceScale(pad = 120, max = 1, min = 0.55) {
  const [s, setS] = useState(0.8);
  useEffect(() => {
    const fit = () => setS(Math.max(min, Math.min(max, (window.innerHeight - pad) / 868)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [pad, max, min]);
  return s;
}

/**
 * Scroll progress (0→1) of a tall section while it passes through the viewport.
 * Writes `--p` on the element every frame (transform-only consumers), and returns
 * a coarse React value for discrete state changes.
 */
export function useSectionProgress(
  ref: RefObject<HTMLElement | null>,
  steps = 100,
  onFrame?: (v: number, el: HTMLElement) => void,
) {
  const [p, setP] = useState(0);
  const frame = useRef(onFrame);
  useEffect(() => {
    frame.current = onFrame;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let last = -1;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const v = total <= 0 ? (r.top <= 0 ? 1 : 0) : Math.min(1, Math.max(0, -r.top / total));
      el.style.setProperty("--p", v.toFixed(4));
      frame.current?.(v, el);
      const q = Math.round(v * steps) / steps;
      if (q !== last) {
        last = q;
        setP(q);
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [ref, steps]);
  return p;
}

/** Index of the step element closest to the viewport centre band. */
export function useActiveStep(refs: RefObject<(HTMLElement | null)[]>, count: number) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const els = (refs.current ?? []).slice(0, count).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [refs, count]);
  return active;
}

export function useReducedMotion() {
  return useMedia("(prefers-reduced-motion: reduce)");
}

export function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
