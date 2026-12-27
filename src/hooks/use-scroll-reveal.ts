"use client";

import { useEffect, useRef } from "react";

// TODO: inferred from build — original IntersectionObserver parameters unknown.
export function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || !("IntersectionObserver" in window)) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = Array.from(root.querySelectorAll<HTMLElement>(".reveal"));
    let observer: IntersectionObserver | undefined;
    function reset() {
      observer?.disconnect();
      elements.forEach(el => el.classList.remove("reveal-ready"));
      if (media.matches) return;
      observer = new IntersectionObserver(entries => {
        entries.forEach(({target, isIntersecting}) => {
          if (isIntersecting) {
            target.classList.add("is-visible");
            observer?.unobserve(target);
          }
        });
      }, { threshold: 0, rootMargin: "0px 0px -40px 0px" });
      elements.forEach(el => {
        // Do not hide content already on screen, e.g. a direct #unlock link.
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.add("is-visible");
          return;
        }
        if (!el.classList.contains("is-visible")) {
          el.classList.add("reveal-ready");
          observer?.observe(el);
        }
      });
    }
    reset();
    media.addEventListener("change", reset);
    return () => {
      observer?.disconnect();
      media.removeEventListener("change", reset);
      elements.forEach(el => el.classList.remove("reveal-ready", "is-visible"));
    };
  }, []);
  return ref;
}
