import { chromium } from "playwright";
import { writeFile } from "node:fs/promises";
const origin = "https://sophienavarrett.online";
const browser = await chromium.launch();
const report = [];
try {
  for (const viewport of [{width:1440,height:900},{width:768,height:1024},{width:390,height:844}]) {
    const context = await browser.newContext({viewport, deviceScaleFactor:1,serviceWorkers:"block"});
    await context.route("**/*", route => {
      const r=route.request(), u=new URL(r.url());
      const allowed = u.protocol==="https:" && ["sophienavarrett.online","fonts.googleapis.com","fonts.gstatic.com"].includes(u.hostname) && ["GET","HEAD"].includes(r.method());
      if (!allowed || r.isNavigationRequest() && u.origin!==origin || /(?:checkout|payment|purchase|login|auth|private|api)(?:\/|$)/i.test(u.pathname)) return route.abort();
      return route.continue();
    });
    const page=await context.newPage();
    const response=await page.goto(origin+"/",{waitUntil:"domcontentloaded",timeout:25000});
    await page.evaluate(()=>Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3000))]));
    await page.waitForTimeout(1600);
    const data=await page.evaluate(()=>{
      const rect=el=>{const b=el.getBoundingClientRect();return [b.x,b.y+scrollY,b.width,b.height].map(x=>Math.round(x*10)/10)};
      const describe=el=>{
        const c=getComputedStyle(el);
        return {tag:el.tagName.toLowerCase(),id:el.id||"",cls:typeof el.className==="string"?el.className.slice(0,100):"",r:rect(el),s:[c.display,c.position,c.fontSize,c.fontWeight,c.backgroundColor,c.borderRadius,c.gap,c.paddingTop,c.paddingRight,c.paddingBottom,c.paddingLeft]};
      };
      const sections=[...document.querySelectorAll("main > section, main section")].filter((el,i,all)=>all.indexOf(el)===i);
      const inventory=sections.map((el,i)=>{
        // Access/payment section structure only. Never read input values, hidden content or checkout destinations.
        const item={i,...describe(el)};
        if(el.id==="unlock")return {...item,restricted:true};
        const children=[...el.children].slice(0,12).map(child=>({
          ...describe(child),
          children:[...child.children].filter(e=>!["SCRIPT","STYLE","DIALOG","FORM"].includes(e.tagName)).slice(0,12).map(describe)
        }));
        const visible=[...el.querySelectorAll("h1,h2,h3,button,img,video,details")].filter(e=>{
          const c=getComputedStyle(e),b=e.getBoundingClientRect();
          return !e.closest("[hidden],dialog,form")&&c.display!=="none"&&c.visibility!=="hidden"&&b.width>0&&b.height>0;
        }).slice(0,32).map(e=>{
          const d=describe(e);
          if(["IMG","VIDEO"].includes(e.tagName)) {
            const raw=e.getAttribute("src")||e.querySelector("source")?.getAttribute("src")||"";
            if(raw){const u=new URL(raw,location.href); d.asset=u.origin===location.origin && /^[a-zA-Z0-9_./%~-]+$/.test(u.pathname)?u.pathname:"external-or-redacted";}
            d.aspect=e.tagName==="IMG"?[e.naturalWidth,e.naturalHeight]:[e.videoWidth,e.videoHeight];
          }
          return d;
        });
        return {...item,children,visible};
      });
      const header=document.querySelector("header");
      const navigation=[...document.querySelectorAll("header a,main a")].map(a=>a.getAttribute("href")||"").filter(h=>/^#[a-zA-Z0-9_-]+$/.test(h));
      const linkedPages=[...document.querySelectorAll("header a,footer a,main a")].map(a=>{try{return new URL(a.getAttribute("href")||"",location.href)}catch{return null}}).filter(u=>u&&u.origin===location.origin&&!u.search&&!u.hash&&u.pathname!=="/"&&!/checkout|payment|purchase|login|auth|private|api/i.test(u.pathname)&&/^[a-zA-Z0-9_./%~-]+$/.test(u.pathname)).map(u=>u.pathname);
      const motion=[];
      for(const el of [...document.querySelectorAll(".hero button,.dock,.go,.wave,.fan,.proofband")].slice(0,20)){
        const c=getComputedStyle(el);
        motion.push({tag:el.tagName.toLowerCase(),id:el.id||"",cls:typeof el.className==="string"?el.className:"",animation:c.animationName,duration:c.animationDuration,easing:c.animationTimingFunction,transition:c.transitionDuration,transitionEasing:c.transitionTimingFunction});
      }
      return {sections:inventory,header:header?{...describe(header),children:[...header.children].map(describe)}:null,anchors:[...new Set(navigation)],linkedPages:[...new Set(linkedPages)],motion,bodyHeight:document.documentElement.scrollHeight,horizontalOverflow:document.documentElement.scrollWidth>innerWidth};
    });
    report.push({viewport,http:response?.status(),...data});
    await context.close();
  }
}finally{await browser.close()}
await writeFile("reference-inventory.json",JSON.stringify(report,null,2)+"\n");
// A compact report of geometry, not original text, media bytes or access data.
for(const row of report){
  console.log("INVENTORY "+JSON.stringify({viewport:row.viewport,http:row.http,bodyHeight:row.bodyHeight,anchors:row.anchors,linkedPages:row.linkedPages,header:row.header,sections:row.sections.map(s=>({i:s.i,id:s.id,cls:s.cls,r:s.r,restricted:s.restricted,children:s.children?.map(c=>({tag:c.tag,id:c.id,cls:c.cls,r:c.r,children:c.children?.map(k=>({tag:k.tag,id:k.id,cls:k.cls,r:k.r}))})),visible:s.visible?.map(v=>({tag:v.tag,id:v.id,cls:v.cls,r:v.r,asset:v.asset,aspect:v.aspect}))})),motion:row.motion}));
}
