import type { CSSProperties } from "react";
import { formatCards } from "../data/catalog";
import { MediaSurface } from "./media-surface";
export function Formats({ onPreview }: {onPreview:(file:string,label:string)=>void}) {
  return <section id="formats" className="band"><div className="wrap sw">
    <div className="txt"><h2>Formats for every creative story.</h2><p className="lead">Seven reference cards, reconstructed as an accessible gallery.</p></div>
    <div id="cards" className="stairs">{formatCards.map((card,i)=><button type="button" className="card" key={card.file} style={{"--i":i} as CSSProperties} onClick={()=>onPreview(card.file,card.name)} aria-label={"Preview "+card.name}><MediaSurface file={card.file} label={card.name} color={card.color}/><b>{card.name}</b><small>Original asset not imported</small></button>)}</div>
  </div></section>;
}
