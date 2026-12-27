import { chromium } from "playwright";
import postcss from "postcss";
import { writeFile } from "node:fs/promises";
const origin="https://sophienavarrett.online";
async function get(path){
  const u=new URL(path,origin);
  if(u.origin!==origin)throw Error("Outside public origin");
  const r=await fetch(u,{redirect:"error",signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error("HTTP "+r.status);
  const bytes=await r.arrayBuffer();
  if(bytes.byteLength>512000)throw Error("Input too large");
  return new TextDecoder().decode(bytes);
}
const html=await get("/");
const css=await get("/style.css");
const root=postcss.parse(css);
let stripped=0;
// Keep only layout/style syntax. Never transfer network-bearing or executable
// values, embedded data, source comments or original font declarations.
root.walkComments(c=>c.remove());
root.walkAtRules(a=>{
  if(!["media","supports","keyframes","-webkit-keyframes","layer","container"].includes(a.name.toLowerCase()) || /url\s*\(|@import|javascript:|\\/i.test(a.params)){a.remove();stripped++}
});
root.walkDecls(d=>{
  if(/url\s*\(|image-set\s*\(|expression\s*\(|javascript:|data:|https?:|\\/i.test(d.value)||/^(?:behavior|-moz-binding)$/i.test(d.prop)||d.prop==="content"&&d.value.length>50){d.remove();stripped++}
});
const safeCss=root.toString();
const browser=await chromium.launch();
let layout;
try{
  const context=await browser.newContext({javaScriptEnabled:false});
  await context.route("**/*",r=>r.abort());
  const page=await context.newPage();
  await page.setContent(html,{waitUntil:"domcontentloaded"});
  layout=await page.evaluate(()=>{
    const tags=new Set("header nav section div span p h1 h2 h3 h4 a button ul ol li b strong em i small label br hr svg path rect circle g".split(" "));
    const safe=(s)=>typeof s==="string"&&s.length<=150&&/^[a-zA-Z0-9 _-]*$/.test(s);
    const walk=e=>{
      if(e.nodeType===Node.TEXT_NODE){
        // Public text is represented as word widths/counts, not copied into a public repo.
        const t=e.textContent||"";
        if(!t.trim())return null;
        return {textLength:t.trim().length,wordLengths:t.trim().split(/\s+/).map(w=>Math.min(w.length,50)).slice(0,80)};
      }
      if(e.nodeType!==Node.ELEMENT_NODE)return null;
      const tag=e.tagName.toLowerCase();
      if(["script","style","noscript","dialog","form","input","iframe","object","embed"].includes(tag)||e.hasAttribute("hidden")||e.getAttribute("aria-hidden")==="true")return null;
      const cls=e.getAttribute("class")||"",id=e.id||"";
      if(id==="unlock"||/\b(?:gate|gatebox|tocown|receipt)\b/.test(cls))return {tag,id,cls,restricted:true};
      if(["img","video"].includes(tag)){
        const raw=e.getAttribute("src")||e.querySelector("source")?.getAttribute("src")||"";
        let path="";try{const u=new URL(raw,"https://sophienavarrett.online");if(u.origin==="https://sophienavarrett.online"&&/^\/media\/[a-zA-Z0-9_.-]+$/.test(u.pathname))path=u.pathname}catch{}
        return {tag,id:safe(id)?id:"",cls:safe(cls)?cls:"",asset:path};
      }
      if(!tags.has(tag))return null;
      const attrs={};
      for(const name of ["viewBox","d","x","y","width","height","cx","cy","r","rx","ry","fill","stroke","stroke-width","preserveAspectRatio"]){
        const val=e.getAttribute(name);
        if(val&&val.length<4000&&/^[a-zA-Z0-9 #.,%()\-+]*$/.test(val))attrs[name]=val;
      }
      const href=e.getAttribute("href");
      if(tag==="a"&&href&&/^#[a-zA-Z0-9_-]+$/.test(href))attrs.href=href;
      return {tag,id:safe(id)?id:"",cls:safe(cls)?cls:"",attrs,children:[...e.childNodes].map(walk).filter(Boolean)};
    };
    return {header:walk(document.querySelector("header")),sections:[...document.querySelectorAll("main section")].map(walk),footer:walk(document.querySelector("footer"))};
  });
  await context.close();
}finally{await browser.close()}
const report={sections:layout.sections.map(s=>({tag:s.tag,id:s.id,cls:s.cls,restricted:s.restricted||false})),cssBytes:safeCss.length,removedCssRules:stripped};
await writeFile("public-layout-report.json",JSON.stringify({report,layout},null,2)+"\n");
// Serialized structural metadata and sanitized stylesheet; no protected text.
console.log("LAYOUT_METADATA "+JSON.stringify(layout));
for(let i=0;i<safeCss.length;i+=4000)console.log("SAFE_CSS "+JSON.stringify(safeCss.slice(i,i+4000)));
console.log("EXTRACTION_SUMMARY "+JSON.stringify(report));
