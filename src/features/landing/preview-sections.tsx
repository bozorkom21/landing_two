"use client";

import type { ReactNode } from "react";
import { usePreviewProgress } from "@/hooks/use-preview-progress";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { PreviewDialog } from "@/components/ui/preview-dialog";
import { FormatGallery } from "./format-gallery";
import { PromptPreview } from "./prompt-preview";
import { AccessPlaceholder } from "./access-placeholder";
import { sections } from "./data";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} className="section reveal"><h2>{title}</h2>{children}</section>;
}

// TODO: inferred from build — the 11-section structure is a working approximation,
// not a transcription of the unreviewed original HTML or protected content.
export function PreviewSections() {
  const ref = useScrollReveal();
  const { done, setDone } = usePreviewProgress();
  return (
    <div ref={ref}>
      <section className="hero section">
        <small className="eyebrow">NEXT.JS RECONSTRUCTION PREVIEW</small>
        <h1>AI UGC creative workflow</h1>
        <p>Explore the reconstructed page structure. Original assets and exact visual details remain pending review.</p>
        <a className="btn primary" href="#inside">Explore overview</a>
      </section>
      <Section id="proof" title="Examples"><p>Original proof media has not been imported.</p><div className="media-placeholder">Media pending</div></Section>
      <Section id="cast" title="Creators"><div className="grid">{[1,2,3].map((n) => <div className="card" key={n}>Creator preview {n}</div>)}</div></Section>
      <Section id="formats" title="Formats"><FormatGallery /></Section>
      <Section id="clips" title="Video previews"><PreviewDialog title="Video preview"><div className="media-placeholder">Verified video asset required</div></PreviewDialog></Section>
      <Section id="inside" title="Contents"><nav className="toc" aria-label="Contents">{sections.filter((s) => s.id !== "inside").map((s) => <a key={s.id} href={"#" + s.id}>{s.label}</a>)}</nav></Section>
      <Section id="ways" title="Workflow"><PromptPreview /><div className="controls"><label><input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} /> Mark demo as reviewed</label><span>{done ? "Reviewed" : "Not reviewed"}</span></div></Section>
      <Section id="cost" title="Costs"><p>Original pricing and calculations are not verified.</p></Section>
      <Section id="earn" title="Applications"><p>Original examples and outcome claims are not verified.</p></Section>
      <Section id="faq" title="FAQ"><details><summary>Is this the original site?</summary><p>No. This is a working structural reconstruction.</p></details><details><summary>Is protected material available?</summary><p>No. Access must be connected to a verified authorization service.</p></details></Section>
      <Section id="unlock" title="Access"><AccessPlaceholder /></Section>
      <aside className="dock"><span>Development preview</span><a href="#unlock" className="btn primary">Access</a></aside>
    </div>
  );
}
