"use client";
import { useState } from "react";
import { formatCards } from "../data/catalog";
import { MediaSurface } from "./media-surface";
import { usePreviewProgress } from "@/hooks/use-preview-progress";
const outlines=["Creative planning","Product presentation","Visual consistency","Shot selection","Video composition","Editing workflow","Review checklist","Publication preparation","Performance review","Iteration notes","Media organization","Project handoff"];
export function Inside(){
  const [tab,setTab]=useState(0);
  const {done,setDone}=usePreviewProgress();
  return <section id="inside" className="band"><div className="wrap two">
    <div className="inside-info"><h2>Explore the creative workflow.</h2><p className="lead">Public section geometry and tab navigation are reconstructed. The original playbook and prompt library are not included.</p><div id="turn" className="mini media-unavailable"><span>Original video unavailable</span></div><p className="cap">Development preview of the media area.</p></div>
    <div><div className="ftabs" role="tablist" aria-label="Overview"><button role="tab" id="outline-tab" aria-controls="outline-panel" aria-selected={tab===0} onClick={()=>setTab(0)}>Overview</button><button role="tab" id="media-tab" aria-controls="outline-panel" aria-selected={tab===1} onClick={()=>setTab(1)}>Media preview</button></div>
      <div className="folder" role="tabpanel" id="outline-panel" aria-labelledby={tab===0?"outline-tab":"media-tab"}>
        <div id="toc" hidden={tab!==0}><p className="sample-outline-label">Sample outline — not original course contents.</p>{outlines.map((x,i)=><details key={x}><summary><span>{String(i+1).padStart(2,"0")}</span>{x}</summary><p>New structural placeholder; the corresponding original material is not included.</p></details>)}<label className="review-toggle"><input type="checkbox" checked={done} onChange={e=>setDone(e.target.checked)}/> Mark preview as reviewed</label></div><div className="grid" hidden={tab!==1}>{formatCards.map(x=><MediaSurface key={x.file} file={x.file} label={x.name} color={x.color}/>)}</div>
      </div>
    </div>
  </div></section>;
}
