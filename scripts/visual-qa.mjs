import { chromium } from "playwright";
import { PNG } from "pngjs";
import { mkdir, writeFile } from "node:fs/promises";

const output="visual-qa";
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true});
const targets=[{name:"reference",url:"https://sophienavarrett.online/",external:true},{name:"preview",url:"http://127.0.0.1:3000/",external:false}];
const sizes=[{width:1440,height:900},{width:768,height:1024},{width:390,height:844}];
const report=[], reference=new Map(), failures=[];
const compare=(a,b)=>{
  const p=PNG.sync.read(a),q=PNG.sync.read(b);
  if(p.width!==q.width||p.height!==q.height)return null;
  let changed=0,absolute=0;
  for(let i=0;i<p.data.length;i+=4){
    const delta=(Math.abs(p.data[i]-q.data[i])+Math.abs(p.data[i+1]-q.data[i+1])+Math.abs(p.data[i+2]-q.data[i+2]))/3;
    absolute+=delta; if(delta>12)changed++;
  }
  return {changedPixelPercent:+(100*changed/(p.width*p.height)).toFixed(3),meanRgbError:+(absolute/(p.width*p.height)).toFixed(3)};
};
try{
  for(const target of targets)for(const viewport of sizes){
    const ctx=await browser.newContext({viewport,deviceScaleFactor:1,serviceWorkers:"block",reducedMotion:"no-preference"});
    await ctx.route("**/*",r=>{
      const req=r.request(),u=new URL(req.url());
      const allowed=target.external?u.protocol==="https:"&&["sophienavarrett.online","fonts.googleapis.com","fonts.gstatic.com"].includes(u.hostname)&&!/(?:checkout|payment|purchase|login|auth|private|api)(?:\/|$)/i.test(u.pathname):u.origin==="http://127.0.0.1:3000";
      return allowed&&["GET","HEAD"].includes(req.method())&&(!req.isNavigationRequest()||u.origin===new URL(target.url).origin)?r.continue():r.abort();
    });
    const page=await ctx.newPage(),entry={target:target.name,viewport,errors:[]};report.push(entry);
    if(!target.external)page.on("pageerror",e=>entry.errors.push(String(e.message).slice(0,200)));
    const check=(condition,message)=>{if(!condition)failures.push(viewport.width+": "+message);return !!condition};
    try{
      const res=await page.goto(target.url,{waitUntil:"domcontentloaded",timeout:25000});entry.httpStatus=res?.status();
      await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3000))]));
      await page.waitForTimeout(3900);
      entry.layout=await page.evaluate(()=>{
        const round=x=>Math.round(x*10)/10;
        const desc=el=>{if(!el)return null;const b=el.getBoundingClientRect(),s=getComputedStyle(el);return {id:el.id,cls:typeof el.className==="string"?el.className:"",rect:[b.x,b.y+scrollY,b.width,b.height].map(round),font:s.fontFamily,size:s.fontSize,weight:s.fontWeight,lineHeight:s.lineHeight,padding:s.padding,background:s.backgroundColor}};
        return {height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,overflow:document.documentElement.scrollWidth>innerWidth,header:desc(document.querySelector("header")),hero:desc(document.querySelector(".hero")),headline:desc(document.querySelector("h1")),sections:[...document.querySelectorAll("main section")].map(desc),heroCards:document.querySelectorAll("#fan button").length,formatCards:document.querySelectorAll("#cards button").length,body:desc(document.body)};
      });
      // Exact viewport screenshot comparison; original frames stay in memory and
      // are not published as artifacts. Compare identical scroll locations.
      entry.pixelDiff=[];
      for(const y of [0,600,1200]){
        await page.evaluate(y=>scrollTo({top:y,behavior:"instant"}),y);
        await page.waitForTimeout(1000);
        const shot=await page.screenshot({animations:"disabled",timeout:15000});
        const key=viewport.width+":"+y;
        if(target.external)reference.set(key,shot);
        else{
          if(reference.has(key))entry.pixelDiff.push({scrollY:y,...compare(reference.get(key),shot)});
          if(y===0)await writeFile(output+"/preview-"+viewport.width+".png",shot);
        }
      }
      // Both reference and preview run the same scroll frame-time sample.
      entry.frames=await page.evaluate(async()=>{
        const samples=[],duration=1800,start=performance.now();let previous=start;
        return new Promise(resolve=>{
          function frame(now){
            const elapsed=now-start;
            if(elapsed>0)samples.push(now-previous);
            previous=now;
            const max=document.documentElement.scrollHeight-innerHeight;
            scrollTo({top:Math.min(max,Math.max(0,elapsed/1800*2800)),behavior:"instant"});
            if(elapsed<duration)requestAnimationFrame(frame);
            else{
              const values=samples.slice(1).sort((a,b)=>a-b),total=values.reduce((s,x)=>s+x,0);
              resolve({frames:values.length,meanFps:total?+(1000*values.length/total).toFixed(2):0,p95FrameMs:+(values[Math.floor(values.length*.95)]||0).toFixed(2),framesOver33ms:values.filter(x=>x>33.4).length});
            }
          }
          requestAnimationFrame(frame);
        });
      });
      if(!target.external){
        check(entry.httpStatus===200,"preview HTTP");
        check(!entry.layout.overflow,"horizontal overflow");
        check(entry.layout.sections.length===11,"section count");
        check(entry.layout.heroCards===7&&entry.layout.formatCards===7,"card counts");
        check(await page.locator("#faqs details").count()===6,"FAQ count");
        await page.evaluate(()=>scrollTo({top:0,behavior:"instant"}));
        await page.waitForTimeout(350);
        const before=await page.locator("#fan button[data-offset='0']").getAttribute("aria-label");
        await page.locator("#fan button[data-offset='1']").click({timeout:5000});
        check(await page.locator("dialog").evaluate(el=>el.open),"hero preview dialog opens");
        await page.getByRole("button",{name:"Close preview"}).click();
        const after=await page.locator("#fan button[data-offset='0']").getAttribute("aria-label");
        check(before===after,"hero arrangement preserved");
        const prev=await page.locator("#stage .name").textContent();
        await page.locator("#next").click();
        const next=await page.locator("#stage .name").textContent();
        check(prev!==next,"clip next");
        await page.locator("#prev").click();
        check(await page.locator("#stage .name").textContent()===prev,"clip previous");
        await page.locator("#swatch").click();
        check(await page.locator("dialog").evaluate(el=>el.open),"swatch opens clip dialog");
        await page.getByRole("button",{name:"Close preview"}).click();
        const format=page.locator("#cards button").first();
        await format.hover();
        check(await format.getAttribute("data-preview")==="true","format hover preview");
        await format.click();
        check(await format.getAttribute("data-preview")==="false","format click stops preview");
        check(!await page.locator("dialog").evaluate(el=>el.open),"format click does not open dialog");
        await page.locator("#media-tab").click();
        check(await page.locator("#media-tab").getAttribute("aria-selected")==="true","media tab");
        await page.locator("#outline-tab").click();
        check(await page.locator("#outline-tab").getAttribute("aria-selected")==="true","outline tab");
        const faq=page.locator("#faqs details").first();
        await faq.locator("summary").click();
        check(await faq.evaluate(el=>el.open),"FAQ expand");
        await faq.locator("summary").click();
        await page.evaluate(()=>scrollTo({top:1200,behavior:"instant"}));
        await page.waitForTimeout(650);
        entry.interactions=await page.evaluate(()=>({progress:document.querySelector(".scroll-progress")?.style.transform,dock:document.querySelector(".dock")?.getAttribute("data-visible"),stairs:document.querySelector(".stairs")?.classList.contains("in")}));
        check(entry.interactions.progress&&entry.interactions.progress!=="scaleX(0)","scroll progress");
        check(entry.interactions.dock==="true","dock after scroll");
        await page.emulateMedia({reducedMotion:"reduce"});
        entry.reduced=await page.evaluate(()=>({scrolling:getComputedStyle(document.documentElement).scrollBehavior,cardAnimation:getComputedStyle(document.querySelector("#fan button")).animationName,cardTransition:getComputedStyle(document.querySelector("#fan button")).transitionDuration}));
        check(entry.reduced.scrolling==="auto"&&entry.reduced.cardAnimation==="none","reduced motion");
        check(entry.errors.length===0,"browser errors");
      }
    }catch(e){entry.error=String(e.message).slice(0,300);if(!target.external)failures.push(viewport.width+": "+entry.error)}
    finally{await ctx.close()}
  }
}finally{await browser.close()}
await writeFile(output+"/metrics.json",JSON.stringify({report,failures},null,2)+"\n");
for(const r of report)console.log("QA_RESULT "+JSON.stringify({target:r.target,viewport:r.viewport,http:r.httpStatus,layout:r.layout?{height:r.layout.height,overflow:r.layout.overflow,header:r.layout.header,hero:r.layout.hero,headline:r.layout.headline,sections:r.layout.sections.map(s=>({id:s.id,rect:s.rect})),heroCards:r.layout.heroCards,formatCards:r.layout.formatCards}:null,pixelDiff:r.pixelDiff,frames:r.frames,interactions:r.interactions,reduced:r.reduced,error:r.error,errors:r.errors}));
console.log("QA_FAILURES "+JSON.stringify(failures));
if(failures.length)process.exitCode=1;
