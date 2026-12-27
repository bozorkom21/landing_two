"use client";
import { useState, type CSSProperties } from "react";
import { heroCards } from "../data/catalog";
import { MediaSurface } from "./media-surface";

export function Hero({ onPreview }: { onPreview: (file:string,label:string)=>void }) {
  const [selected,setSelected]=useState(3);
  const words="How to build a brand on imagination".split(" ");
  return <section className="hero">
    <h1>{words.map((w,i)=><span className="w" key={i} style={{"--i":i} as CSSProperties}>{w}{i<words.length-1?"\u00a0":""}</span>)}</h1>
    <div id="fan" className="fan">
      <span className="tag blue a">AI</span><span className="tag red b">UGC</span>
      {heroCards.map((card,i)=>{
        const offset=((i-selected+10)%7)-3;
        return <button key={card.file} type="button" className="deck-card" data-offset={offset} aria-pressed={i===selected} aria-label={card.name} style={{"--d":offset,"--n":i===selected?10:6-Math.abs(offset),"--c":card.color} as CSSProperties} onClick={()=>{setSelected(i);onPreview(card.file,card.name)}}>
          <MediaSurface file={card.file} label={card.name} color={card.color}/>
        </button>
      })}
    </div>
    <p className="lead">Explore the creative workflow in this development reconstruction. Original photographs, videos and licensed course content are not included.</p>
    <div className="cta"><a href="#unlock" className="btn" data-cta="">Explore the overview</a><a href="#formats" className="btn lite">View formats</a></div>
  </section>;
}
