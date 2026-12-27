"use client";
import { useState, type CSSProperties } from "react";
import { MediaSurface } from "./media-surface";
const items=[{name:"Hair care",file:"hair-dye.webp",color:"#bdb6fa"},{name:"Iced coffee",file:"iced-coffee.webp",color:"#ffd21f"},{name:"City bag",file:"city-bag.webp",color:"#ddfb5f"}];
const colors=["#bdb6fa","#ddfb5f","#ff7a3d","#ff9edb"];
export function Clips({onPreview}:{onPreview:(file:string,label:string)=>void}){
  const [index,setIndex]=useState(0),[swatch,setSwatch]=useState(0);
  const item=items[index];
  return <section id="clips" className="band"><div className="wrap">
    <div className="split"><h2>Motion previews<br/>for short-form video.</h2><p className="lead">The stage and navigation are reconstructed. Original video files are not included.</p></div>
    <div id="stage" className="stage" style={{"--c":swatch?colors[swatch]:item.color} as CSSProperties}>
      <div className="name" aria-live="polite">{item.name}</div>
      <button className="stage-media" type="button" onClick={()=>onPreview(item.file,item.name)} aria-label={"Open "+item.name+" preview"}><MediaSurface file={item.file} label={item.name} color={item.color}/></button>
      <button id="swatch" className="btn white" onClick={()=>setSwatch(n=>(n+1)%colors.length)}>Change color</button>
      <div className="arrows"><button id="prev" aria-label="Previous clip" onClick={()=>{setIndex(n=>(n+items.length-1)%items.length);setSwatch(0)}}>←</button><button id="next" aria-label="Next clip" onClick={()=>{setIndex(n=>(n+1)%items.length);setSwatch(0)}}>→</button></div>
    </div>
  </div></section>
}
