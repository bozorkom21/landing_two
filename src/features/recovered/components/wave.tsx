import type { CSSProperties } from "react";
import { thumbnails } from "../data/catalog";
import { MediaSurface } from "./media-surface";
export function Wave(){
  return <section id="wave" className="wave"><div className="wave-center"><h2>Make your next creative.</h2><p className="lead">Explore the reconstructed workflow.</p></div>{["top","bot"].flatMap((side)=>thumbnails.slice(0,side==="top"?18:13).map((file,i)=><MediaSurface key={side+file} file={file} label="" className={"wave-tile "+side} style={{"--tile":i,"--side":side==="top"?1:-1} as CSSProperties}/>))}</section>
}
