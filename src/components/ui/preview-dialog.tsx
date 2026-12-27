"use client";

import { useRef, type ReactNode } from "react";

export function PreviewDialog({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="btn" onClick={() => ref.current?.showModal()}>Open preview</button>
      <dialog ref={ref} className="preview-dialog" aria-label={title}>
        <div className="dialog-head">
          <h2>{title}</h2>
          <button className="btn" onClick={() => ref.current?.close()}>Close</button>
        </div>
        {children}
      </dialog>
    </>
  );
}
