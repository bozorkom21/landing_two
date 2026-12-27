"use client";

import { useEffect, useRef } from "react";

// TODO: inferred from build — new scroll choreography, not original timings.
export function useScrollChrome() {
  const progressRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const progress = progressRef.current;
    const dock = dockRef.current;
    const hero = document.querySelector(".hero");
    const access = document.getElementById("unlock");
    if (!progress || !dock || !hero || !access) return;
    let frame = 0;
    let wasVisible: boolean | undefined;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const fraction = max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0;
      const visible = scrollY > 80 && hero.getBoundingClientRect().bottom < innerHeight * .85 &&
        access.getBoundingClientRect().top > innerHeight * .72;
      progress.style.transform = "scaleX(" + fraction + ")";
      if (visible !== wasVisible) {
        wasVisible = visible;
        dock.dataset.visible = String(visible);
        dock.inert = !visible;
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(schedule) : undefined;
    resizeObserver?.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return { progressRef, dockRef };
}
