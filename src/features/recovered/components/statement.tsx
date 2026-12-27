import { MediaSurface } from "./media-surface";
const lines=["Every new idea begins with a creative thought","and grows through careful","experimentation and attention to small details","until the story is ready","to reach the right audience."];
const images=["t-red-seats.webp","t-onesie.webp","t-necklace.webp","t-blonde.webp"];
export function Statement(){
  return <section className="band statement-band"><p id="say" className="say">{lines.map((line,i)=><span className="statement-group" key={i}>{line.split(" ").map((w,j)=><span className="say-word" key={j}>{w} </span>)}{images[i]&&<MediaSurface file={images[i]} label="Media" className="statement-thumb"/>} </span>)}</p></section>;
}
