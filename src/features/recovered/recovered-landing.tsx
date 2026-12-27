"use client";
import { useRef, useState } from "react";
import { PublicHeader, PublicFooter } from "./components/public-header";
import { Hero } from "./components/hero";
import { Proof } from "./components/proof";
import { Formats } from "./components/formats";
import { Clips } from "./components/clips";
import { Statement } from "./components/statement";
import { Inside } from "./components/inside";
import { Applications } from "./components/applications";
import { Wave } from "./components/wave";
import { Costs, Access, Faq } from "./components/cost-access-faq";
import { MediaSurface } from "./components/media-surface";
import { usePublicMotion } from "./hooks/use-public-motion";

export function RecoveredLanding(){
  const root=usePublicMotion(),dialog=useRef<HTMLDialogElement>(null);
  const [preview,setPreview]=useState({file:"",label:""});
  function open(file:string,label:string){setPreview({file,label});dialog.current?.showModal()}
  return <div ref={root} className="recovered-page">
    <PublicHeader/>
    <main id="top">
      <Hero onPreview={open}/><Proof/><Formats onPreview={open}/><Clips onPreview={open}/><Statement/><Inside/><Applications/><Wave/><Costs/><Access/><Faq/>
    </main>
    <PublicFooter/>
    <div className="scroll-progress" aria-hidden="true"/>
    <aside id="dock" className="dock" data-visible="false" inert><div><small>Development preview</small><b>Creative workflow</b></div><a className="btn small" href="#unlock">Access</a></aside>
    <dialog ref={dialog} className="recovery-dialog" aria-label={preview.label||"Preview"}><button aria-label="Close preview" onClick={()=>dialog.current?.close()}>×</button><MediaSurface file={preview.file} label={preview.label}/><p>Original video not imported.</p></dialog>
  </div>;
}
