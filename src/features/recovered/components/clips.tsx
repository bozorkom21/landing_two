"use client";
import { useState,type CSSProperties } from "react";
import catalog from "../data/public-video-catalog.json";
import { heroCards,formatCards } from "../data/catalog";
import { MediaPlayer } from "./media-player";
const items=catalog.clips.map(clip=>{
  const stem=clip.file.replace(/\.mp4$/,"");
  const card=[...heroCards,...formatCards].find(c=>c.file===stem+".webp");
  return {...clip,name:card?.name||stem,poster:card?.file};
});
export function Clips({onPreview}:{onPreview:(file:string,label:string,poster?:string)=>void}){
  const [index,setIndex]=useState(0);
  const item=items[index];
  return <section id="clips" className="band"><div className="wrap">
    <div className="split"><h2>Motion previews<br/>for short-form video.</h2><p className="lead">The eight-clip sequence is verified. Original video files are not included.</p></div>
    <div id="stage" className="stage" style={{"--c":item.color} as CSSProperties}>
      <div id="sname" className="name" aria-live="polite">{item.name}</div>
      <div className="stage-media"><MediaPlayer file={item.file} poster={item.poster} label={item.name}/></div>
      <button id="swatch" className="btn white" onClick={()=>onPreview(item.file,item.name,item.poster)}>Watch preview</button>
      <div className="arrows"><button id="prev" aria-label="Previous clip" onClick={()=>setIndex(n=>(n+items.length-1)%items.length)}>←</button><button id="next" aria-label="Next clip" onClick={()=>setIndex(n=>(n+1)%items.length)}>→</button></div>
    </div>
  </div></section>
}
