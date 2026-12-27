"use client";

import { useScrollChrome } from "@/hooks/use-scroll-chrome";

export function ScrollChrome() {
  const { progressRef, dockRef } = useScrollChrome();
  return (
    <>
      <div className="scroll-progress" aria-hidden="true" ref={progressRef} />
      <aside className="dock" data-visible="false" inert ref={dockRef} aria-label="Quick navigation">
        <span>Development preview</span>
        <a href="#unlock" className="btn primary">Access</a>
      </aside>
    </>
  );
}
