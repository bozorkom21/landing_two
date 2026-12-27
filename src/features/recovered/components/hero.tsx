"use client";
import type { CSSProperties } from "react";
import { heroCards } from "../data/catalog";
import catalog from "../data/public-video-catalog.json";
import { MediaSurface } from "./media-surface";

export function Hero({ onPreview }: { onPreview: (file:string,label:string,poster?:string)=>void }) {
  const groups=["How to film a scene","with imagination"];
  return <section className="hero">
    <h1>{groups.map((group,g)=><span className="hero-line" key={group}>{group.split(" ").map((w,i)=><span className="w" key={i} style={{"--i":g===0?i:i+5} as CSSProperties}>{w}{" "}</span>)}</span>)}</h1>
    <div id="fan" className="fan">
      <span className="tag blue a">AI</span><span className="tag red b">UGC</span>
      {heroCards.map((card,i)=><button key={card.file} type="button" className="deck-card" data-offset={i-3} aria-label={card.name} style={{"--d":i-3,"--n":i,"--c":card.color} as CSSProperties} onClick={()=>onPreview(catalog.hero[i].file,card.name,card.file)}>
        <MediaSurface file={card.file} label={card.name} color={card.color}/>
      </button>)}
    </div>
    <p className="lead">Explore the reconstructed creative workflow. Original media and licensed content are not included.</p>
    <div className="cta"><a href="#unlock" className="btn" data-cta="">Explore the overview</a><a href="#formats" className="btn lite">View formats</a></div>
  </section>;
}
