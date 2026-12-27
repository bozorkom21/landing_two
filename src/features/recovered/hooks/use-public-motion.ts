"use client";
import { useEffect, useRef } from "react";

// CSS timing and keyframes are recovered; scroll triggers and wave positions
// are inferred from observed public behavior, not original JS.
export function usePublicMotion(){
  const root=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=root.current;
    if(!el)return;
    const doc=document.documentElement,media=matchMedia("(prefers-reduced-motion: reduce)");
    const hero=el.querySelector<HTMLElement>(".hero"),proof=el.querySelector<HTMLElement>(".proof"),say=el.querySelector<HTMLElement>(".say"),wave=el.querySelector<HTMLElement>(".wave"),dock=el.querySelector<HTMLElement>(".dock"),progress=el.querySelector<HTMLElement>(".scroll-progress"),access=el.querySelector<HTMLElement>("#unlock");
    const words=Array.from(say?.querySelectorAll<HTMLElement>(".say-word")??[]);
    const tiles=Array.from(wave?.querySelectorAll<HTMLElement>(".wave-tile")??[]);
    const reveal=Array.from(el.querySelectorAll<HTMLElement>(".stairs,.prices"));
    let frame=0,initial=0,observer:IntersectionObserver|undefined,lit=-1;
    const clamp=(x:number)=>Math.max(0,Math.min(1,x));
    function update(){
      frame=0;
      const y=scrollY,h=innerHeight,max=Math.max(1,doc.scrollHeight-h);
      if(progress)progress.style.transform="scaleX("+clamp(y/max)+")";
      if(proof)proof.style.setProperty("--p",String(clamp((h-proof.getBoundingClientRect().top)/Math.max(1,h*.85))));
      if(say){
        const r=say.getBoundingClientRect(),n=media.matches?words.length:Math.floor(clamp((h*.88-r.top)/(r.height+h*.45))*words.length);
        if(n!==lit){lit=n;words.forEach((w,i)=>w.classList.toggle("lit",i<n))}
      }
      if(wave){
        const r=wave.getBoundingClientRect();
        if(r.bottom>0&&r.top<h){
          const step=innerWidth<=800?88.3:121.4,shift=media.matches?0:(y*.12)%step;
          tiles.forEach((tile,i)=>{const top=tile.classList.contains("top"),idx=top?i:i-18;const x=(idx-1)*step+(top?shift:-shift),yy=media.matches?0:Math.sin(idx*.7+y*.003)*30;tile.style.transform="translate3d("+x+"px,"+yy+"px,0)"});
        }
      }
      if(dock&&hero&&access){
        const visible=y>80&&hero.getBoundingClientRect().bottom<h*.85&&access.getBoundingClientRect().top>h*.75;
        dock.classList.toggle("on",visible);dock.dataset.visible=String(visible);dock.inert=!visible;
      }
    }
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
    function initialize(){
      observer?.disconnect();
      doc.classList.add("js");
      initial=requestAnimationFrame(()=>hero?.classList.add("go"));
      if(media.matches||!("IntersectionObserver" in window)){reveal.forEach(e=>e.classList.add("in"))}
      else{
        observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add("in");observer?.unobserve(target)}}),{threshold:.05});
        reveal.forEach(e=>observer?.observe(e))
      }
      schedule();
    }
    initialize();
    window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});media.addEventListener("change",initialize);
    const resize=typeof ResizeObserver==="undefined"?undefined:new ResizeObserver(schedule);resize?.observe(el);
    return()=>{cancelAnimationFrame(frame);cancelAnimationFrame(initial);observer?.disconnect();resize?.disconnect();window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);media.removeEventListener("change",initialize);doc.classList.remove("js")};
  },[]);
  return root;
}
