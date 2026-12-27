import Image from "next/image";
import type { CSSProperties } from "react";
import approvedMedia from "../data/approved-media.json";
const approved = approvedMedia as Record<string,{path:string;width:number;height:number}>;

export function MediaSurface({ file, label, color = "#efefed", className = "", style }: { file: string; label: string; color?: string; className?: string; style?: CSSProperties }) {
  const media = approved[file];
  if (media) return <Image unoptimized className={"recovery-media " + className} src={media.path} width={media.width} height={media.height} alt={label} style={style} />;
  return <span role="img" aria-label={label + " — original media not imported"} className={"recovery-media media-unavailable " + className} style={{...style,backgroundColor:color}}><span aria-hidden="true">{label}</span></span>;
}
