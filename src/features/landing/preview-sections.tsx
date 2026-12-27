"use client";

import type { ReactNode } from "react";
import { usePreviewProgress } from "@/hooks/use-preview-progress";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { PreviewDialog } from "@/components/ui/preview-dialog";
import { ScrollChrome } from "@/components/layout/scroll-chrome";
import { FormatGallery } from "./format-gallery";
import { PromptPreview } from "./prompt-preview";
import { AccessPlaceholder } from "./access-placeholder";
import { HeroDeck } from "./hero-deck";
import { sections } from "./data";

function Section({ id, title, children, className = "" }: { id?: string; title?: string; children: ReactNode; className?: string }) {
  return <section id={id} className={"section band reveal " + className}><div className="band-inner">{title && <h2>{title}</h2>}{children}</div></section>;
}

// Reference section order observed in Chromium. Text, cards and media are new
// placeholders, not an exact copy of original material.
export function PreviewSections() {
  const ref = useScrollReveal();
  const { done, setDone } = usePreviewProgress();
  return (
    <div ref={ref}>
      <section className="hero">
        <h1>AI UGC creative workflow</h1>
        <p>A development preview of the reconstructed creative workflow.</p>
        <HeroDeck />
        <a className="btn primary" href="#inside">Explore overview</a>
      </section>
      <Section id="proof" title="Examples" className="proofband"><p>Original proof media has not been imported.</p><div className="proof-strip" aria-hidden="true">{[1,2,3].map(n=><div key={n} />)}</div></Section>
      <Section id="formats" className="split-band reverse-band"><div><FormatGallery /></div><div><h2>Formats for every story.</h2><p>Browse original demonstration placeholders.</p></div></Section>
      <Section id="clips" className="split-band"><div><h2>Video previews</h2><p>Media assets are pending verification.</p><PreviewDialog title="Video preview"><div className="media-placeholder">Verified video asset required</div></PreviewDialog></div><div className="video-grid" aria-hidden="true"><div/><div/><div/></div></Section>
      <Section className="cast-band"><div id="cast" className="grid">{[1,2,3].map(n => <div className="card creator-card" key={n}>Creator preview {n}</div>)}</div></Section>
      <Section id="inside" className="split-band"><div><h2>Explore the contents.</h2><nav className="toc" aria-label="Contents">{sections.filter(s=>s.id!=="inside").map(s=><a key={s.id} href={"#"+s.id}>{s.label}</a>)}</nav></div><div id="ways"><PromptPreview/><div className="controls"><label><input type="checkbox" checked={done} onChange={e=>setDone(e.target.checked)}/> Mark demo as reviewed</label><span>{done?"Reviewed":"Not reviewed"}</span></div></div></Section>
      <Section id="earn" className="split-band"><div><h2>Applications</h2><p>Original examples and outcome claims are not verified.</p></div><div className="grid">{["Planning","Production","Review"].map(s=><div className="card application-card" key={s}>{s}</div>)}</div></Section>
      <section id="wave" className="wave reveal"><div><h2>Build your next creative.</h2><a className="btn primary" href="#unlock">Explore access</a></div></section>
      <Section id="cost" className="split-band"><h2>Costs</h2><p>Original pricing and calculations are not verified.</p></Section>
      <Section id="unlock" className="access-band"><AccessPlaceholder /></Section>
      <Section id="faq" className="split-band"><h2>FAQ</h2><div><details><summary>Is this the original site?</summary><p>No. This is a working structural reconstruction.</p></details><details><summary>Is protected material available?</summary><p>No. Access must be connected to a verified authorization service.</p></details></div></Section>
      <ScrollChrome />
    </div>
  );
}
