import {chromium} from "playwright";
import {writeFile} from "node:fs/promises";
const browser=await chromium.launch();
const origin="https://sophienavarrett.online";
const result=[];
try{
 const context=await browser.newContext({viewport:{width:1440,height:900},serviceWorkers:"block"});
 await context.route("**/*",r=>{
  const q=r.request(),u=new URL(q.url());
  const allow=u.protocol==="https:"&&["sophienavarrett.online","fonts.googleapis.com","fonts.gstatic.com"].includes(u.hostname)&&["GET","HEAD"].includes(q.method())&&!/(?:checkout|payment|purchase|login|auth|private|api)(?:\/|$)/i.test(u.pathname)&&(!q.isNavigationRequest()||u.origin===origin&&u.pathname==="/");
  return allow?r.continue():r.abort();
 });
 const page=await context.newPage();
 await page.goto(origin+"/",{waitUntil:"domcontentloaded"});
 await page.waitForTimeout(4000);
 const snapshot=()=>page.evaluate(()=>{
   const dialog=document.querySelector("dialog");
   const stage=document.querySelector("#stage");
   const video=stage?.querySelector("video");
   const file=x=>{try{const u=new URL(x,location.href);return u.origin===location.origin&&/^\/media\/[a-zA-Z0-9_.-]+$/.test(u.pathname)?u.pathname:null}catch{return null}};
   return {dialogOpen:!!dialog?.open,dialogMedia:dialog?.open?file(dialog.querySelector("video")?.getAttribute("src")||""):null,stageMedia:file(video?.getAttribute("src")||""),stageColor:stage?getComputedStyle(stage).backgroundColor:null,tabs:[...document.querySelectorAll("#inside .ftabs button")].map(x=>x.getAttribute("aria-selected")),faq:[...document.querySelectorAll("#faq details")].map(x=>x.open),heroCount:document.querySelectorAll("#fan button").length,formatCount:document.querySelectorAll("#cards button").length,folderChildCount:document.querySelector("#inside .folder")?.childElementCount};
 });
 for(const [label,selector,index] of [
  ["hero card","#fan button",3],["format card","#cards button",0],["next clip","#next",0],["previous clip","#prev",0],["swatch","#swatch",0],["second tab","#inside .ftabs button",1],["first tab","#inside .ftabs button",0],["FAQ","#faq details summary",0]
 ]){
  const before=await snapshot();
  const row={label,before};result.push(row);
  try{
    const loc=page.locator(selector).nth(index);
    if(!await loc.count()){row.skipped="not found";continue}
    await loc.scrollIntoViewIfNeeded();
    await loc.click({timeout:5000});
    await page.waitForTimeout(750);
    row.after=await snapshot();
    if(row.after.dialogOpen){await page.keyboard.press("Escape");await page.waitForTimeout(200)}
  }catch(e){row.error=String(e.message).slice(0,220);await page.keyboard.press("Escape")}
 }
 await context.close();
}finally{await browser.close()}
await writeFile("public-behavior.json",JSON.stringify(result,null,2)+"\n");
console.log("BEHAVIOR "+JSON.stringify(result));
