import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";

const output = "visual-qa";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const targets = [
  { name: "reference", url: "https://sophienavarrett.online/", external: true },
  { name: "preview", url: "http://127.0.0.1:3000/", external: false },
];
const sizes = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];
const report = [];
try {
  for (const target of targets) {
    for (const viewport of sizes) {
      const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: "no-preference", serviceWorkers: "block" });
      // Read only the public landing page; do not visit checkout, authenticate, or open gated material.
      await context.route("**/*", async route => {
        const u = new URL(route.request().url());
        const allowed = target.external
          ? u.protocol === "https:" && ["sophienavarrett.online", "fonts.googleapis.com", "fonts.gstatic.com"].includes(u.hostname)
          : u.origin === "http://127.0.0.1:3000";
        if (!allowed || !["GET", "HEAD"].includes(route.request().method())) return route.abort();
        return route.continue();
      });
      const page = await context.newPage();
      const entry = { target: target.name, viewport };
      report.push(entry);
      try {
        const response = await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 25000 });
        entry.httpStatus = response?.status();
        await page.evaluate(() => Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 3000))]));
        await page.waitForTimeout(500);
        entry.layout = await page.evaluate(() => {
          const round = x => Math.round(x * 10) / 10;
          const measure = el => {
            if (!el) return null;
            const b = el.getBoundingClientRect(), c = getComputedStyle(el);
            return {
              tag: el.tagName.toLowerCase(), id: el.id || null,
              className: typeof el.className === "string" ? el.className.slice(0, 160) : "",
              rect: [b.x, b.y + window.scrollY, b.width, b.height].map(round),
              style: Object.fromEntries(["display","position","fontFamily","fontSize","fontWeight","lineHeight","letterSpacing","color","backgroundColor","borderRadius","paddingTop","paddingBottom","paddingLeft","paddingRight","maxWidth","gap","textAlign","transitionDuration","transitionTimingFunction","animationName"].map(k => [k,c[k]]))
            };
          };
          const root = getComputedStyle(document.documentElement);
          return {
            pageHeight: document.documentElement.scrollHeight,
            pageWidth: document.documentElement.scrollWidth,
            horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
            tokens: Object.fromEntries(["--bg","--ink","--mute","--line","--lime","--crimson","--grey","--orange","--r","--s","--w"].map(k => [k,root.getPropertyValue(k).trim()])),
            body: measure(document.body),
            header: measure(document.querySelector("header")),
            hero: measure(document.querySelector("main section")),
            headline: measure(document.querySelector("h1")),
            primaryAction: measure(document.querySelector("main section a,main section button")),
            sections: [...document.querySelectorAll("main section")].slice(0,20).map(el => {
              const heading = el.querySelector("h1,h2");
              const r=measure(el);
              return { id:r.id, className:r.className, rect:r.rect, style:{paddingTop:r.style.paddingTop,paddingBottom:r.style.paddingBottom,backgroundColor:r.style.backgroundColor}, heading:measure(heading) };
            }),
            animations: document.getAnimations().slice(0,20).map(a => ({ type:a.constructor.name, duration:a.effect?.getTiming().duration, easing:a.effect?.getTiming().easing }))
          };
        });
        if (!target.external) {
          await page.screenshot({ path: output + "/preview-" + viewport.width + ".png", animations:"disabled" });
        }
        if (!target.external) {
          await page.waitForTimeout(1100);
          const before = await page.locator(".deck-card[data-offset='0']").getAttribute("aria-label");
          await page.locator(".deck-card[data-offset='1']").click();
          await page.waitForTimeout(950);
          const after = await page.locator(".deck-card[data-offset='0']").getAttribute("aria-label");
          await page.evaluate(() => scrollTo({top: 1200, behavior:"instant"}));
          await page.waitForTimeout(650);
          const scrolled = await page.evaluate(() => ({
            progress: document.querySelector(".scroll-progress")?.style.transform || "",
            dockVisible: document.querySelector(".dock")?.getAttribute("data-visible"),
            revealed: document.querySelectorAll(".reveal.is-visible").length,
          }));
          await page.emulateMedia({ reducedMotion:"reduce" });
          const reduced = await page.evaluate(() => ({
            cardAnimation: getComputedStyle(document.querySelector(".deck-card")).animationName,
            cardTransition: getComputedStyle(document.querySelector(".deck-card")).transitionDuration,
            scrolling: getComputedStyle(document.documentElement).scrollBehavior,
          }));
          await page.emulateMedia({ reducedMotion:"no-preference" });
          await page.evaluate(() => scrollTo({top:0,behavior:"instant"}));
          await page.waitForTimeout(500);
          entry.interactions = {
            cardChanged: before !== after,
            scrolled,
            reduced,
          };
          if (before === after || !scrolled.progress || scrolled.progress === "scaleX(0)" ||
              reduced.cardAnimation !== "none" || reduced.scrolling !== "auto") {
            throw new Error("Motion interaction assertion failed");
          }
        }
        // Observe scroll behavior only on visible public landing. No interaction with access controls.
        entry.scroll = await page.evaluate(async () => {
          const items = [];
          for (const y of [0, Math.min(600, document.documentElement.scrollHeight - innerHeight), Math.min(1200, document.documentElement.scrollHeight - innerHeight)]) {
            scrollTo({top: Math.max(0,y), behavior:"instant"});
            await new Promise(r=>setTimeout(r,350));
            const header=document.querySelector("header");
            const dock=document.querySelector(".dock");
            const snap=el=>el ? { top:Math.round(el.getBoundingClientRect().top), opacity:getComputedStyle(el).opacity, position:getComputedStyle(el).position } : null;
            items.push({ y:Math.round(scrollY),header:snap(header),dock:snap(dock),activeAnimations:document.getAnimations().length });
          }
          return items;
        });
      } catch (error) { entry.error = String(error.message).slice(0,300); }
      finally { await context.close(); }
    }
  }
} finally { await browser.close(); }
await writeFile(output + "/metrics.json", JSON.stringify(report,null,2)+"\n");
// Logs report only computed styles and geometry, not original copy, media or gated data.
console.log(JSON.stringify(report));
if (report.some(x=>x.target==="preview" && (x.error || x.httpStatus!==200 || x.layout?.horizontalOverflow))) process.exitCode=1;
