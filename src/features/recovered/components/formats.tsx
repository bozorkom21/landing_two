"use client";
import { useState,type CSSProperties } from "react";
import { formatCards } from "../data/catalog";
import catalog from "../data/public-video-catalog.json";
import { MediaSurface } from "./media-surface";
import { MediaPlayer } from "./media-player";

export function Formats() {
  const [active,setActive]=useState<number|null>(null);
  return <section id="formats" className="band"><div className="wrap sw">
    <div className="txt"><h2>Creative <br className="desktop-only"/>formats</h2><p className="lead">Seven reference cards with public hover-preview behavior.</p></div>
    <div id="cards" className="stairs">{formatCards.map((card,i)=><button type="button" className="card" data-clip="" data-preview={active===i} key={card.file} style={{"--i":i} as CSSProperties} onPointerEnter={()=>setActive(i)} onPointerLeave={()=>setActive(null)} onFocus={()=>setActive(i)} onBlur={()=>setActive(null)} onClick={()=>setActive(null)} aria-label={"Preview "+card.name}>
      <MediaSurface file={card.file} label={card.name} color={card.color}/>{active===i&&<MediaPlayer file={catalog.formats[i].video} poster={card.file} label={card.name} mode="hover" className="on format-hover-media"/>}<b>{card.name}</b><small>Original asset not imported</small>
    </button>)}</div>
  </div></section>;
}
