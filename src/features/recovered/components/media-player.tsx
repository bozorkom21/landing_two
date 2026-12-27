import approvedMedia from "../data/approved-media.json";
import { MediaSurface } from "./media-surface";
type MediaRecord={path:string;width:number;height:number;type?:string};
const approved=approvedMedia as Record<string,MediaRecord>;
export function MediaPlayer({file,poster,label,mode="stage",className=""}:{file:string;poster?:string;label:string;mode?:"stage"|"hover"|"dialog";className?:string}){
  const media=approved[file],posterRecord=poster?approved[poster]:undefined;
  if(media?.type==="video")return <video key={file} className={className} src={media.path} poster={posterRecord?.path} aria-label={label} playsInline muted={mode!=="dialog"} autoPlay={mode!=="dialog"} loop={mode!=="dialog"} controls={mode==="dialog"} preload={mode==="hover"?"none":"metadata"}/>;
  return <MediaSurface file={poster||""} label={label+" — video not imported"} className={className}/>;
}
