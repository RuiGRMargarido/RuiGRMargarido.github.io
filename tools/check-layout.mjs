// Layout and behaviour checks across the screen-size matrix of the redesign spec (section 8).
// Usage: node tools/check-layout.mjs <url>        (serve the repo first, e.g. python -m http.server 8092)
// Env: CHROME=<path to chrome.exe>                 Exit code 0 when every check passes.
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const url = process.argv[2];
if (!url) { console.error("usage: node tools/check-layout.mjs <url>"); process.exit(2); }
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const SIZES = [[320, 640], [375, 812], [390, 844], [430, 932], [844, 390], [768, 1024], [820, 1180], [1024, 768],
  [1100, 800], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440]];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const profile = mkdtempSync(join(tmpdir(), "check-layout-"));
const PORT = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  "--hide-scrollbars", "--no-first-run", "--disable-gpu", "about:blank"], { stdio: "ignore" });

let targets;
for (let i = 0; i < 200 && !targets?.length; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); } catch { await sleep(150); }
}
const ws = new WebSocket(targets.find(t => t.type === "page").webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener("open", r, { once: true }));
let seq = 0; const pending = new Map();
ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async expr => {
  const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.result?.exceptionDetails) return { error: r.result.exceptionDetails.exception?.description || "exception" };
  return r.result?.result?.value;
};
await send("Page.enable");
await send("Emulation.setFocusEmulationEnabled", { enabled: true });

let failed = 0;
const report = (name, size, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"} ${name} ${size}${ok ? "" : ": " + detail}`);
};
async function open(w, h, hash = "", reduce = false) {
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 || (w < 900 && h < 500) });
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reduce ? "reduce" : "no-preference" }] });
  await send("Page.navigate", { url: url + hash });
  await sleep(1800);
}
// helpers evaluated in the page
const H = `const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'};
const navEl=()=>document.querySelector('#navbar');
const go=async(sel,off)=>{const e=document.querySelector(sel);scrollTo({top:e.getBoundingClientRect().top+scrollY+off,behavior:'instant'});await new Promise(r=>setTimeout(r,450));};`;

for (const [w, h] of SIZES) {
  const size = `${w}x${h}`;
  await open(w, h);
  const r = await ev(`(async()=>{${H}
    for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,25));}
    scrollTo(0,0);await new Promise(r=>setTimeout(r,600));
    const out={};const d=document.documentElement;
    out.no_overflow=[d.scrollWidth===d.clientWidth, d.scrollWidth+' > '+d.clientWidth];
    const broken=[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.getAttribute('src'));
    out.images=[broken.length===0, broken.join(', ')];
    const h1=(document.querySelector('h1')||{}).textContent||'';
    out.hero_titles=[/Software Engineer/.test(h1)&&/Mechanical Engineer/.test(h1), JSON.stringify(h1)];
    const n=navEl();const links=n?[...n.querySelectorAll('.links a')].filter(vis):[];
    const names=links.map(a=>a.textContent.trim()).join('|');
    const tall=innerWidth>640||links.every(a=>a.getBoundingClientRect().height>=44);
    out.nav_links=[names==='About|Software|Mechanical'&&tall, names+' heights '+links.map(a=>Math.round(a.getBoundingClientRect().height)).join('/')];
    const txt=document.body.innerText;
    const counts=/\\b(14|fourteen)\\b\\s+(software\\s+)?projects/i.test(txt), dash=txt.includes('\\u2014'), nums=document.querySelectorAll('.case .num').length;
    out.no_counts=[!counts&&!dash&&nums===0, 'counts '+counts+' dash '+dash+' num badges '+nums];
    const small=[...document.querySelectorAll('a,button')].filter(e=>vis(e)&&!e.closest('p,.prose,svg,figcaption,.fig-note')&&e.getBoundingClientRect().height<44)
      .map(e=>(e.className||e.tagName)+':'+Math.round(e.getBoundingClientRect().height));
    out.tap_targets=[small.length===0, [...new Set(small)].slice(0,6).join(', ')];
    const bar=document.querySelector('#projects .tbar');
    if(!bar){out.trackbar_fits=[false,'no .tbar in #projects'];return out;}
    await go('#proj-homelab',200);await new Promise(r=>setTimeout(r,300));
    const br=bar.getBoundingClientRect(),nb=navEl().getBoundingClientRect().bottom;
    const chip=(bar.querySelector('.tb-n')||{}).textContent,title=(bar.querySelector('.tb-t')||{}).textContent;
    const pos=getComputedStyle(bar).position;
    const placed=innerHeight>500?(br.top>=nb+4&&br.top<=nb+14):pos!=='sticky';
    out.trackbar_fits=[br.right<=innerWidth&&chip==='2026'&&title==='Homelab Infrastructure'&&placed,
      'right '+Math.round(br.right)+' chip '+chip+' title '+title+' top '+Math.round(br.top)+' nav '+Math.round(nb)+' pos '+pos];
    if(innerWidth===1440||innerWidth===390){await go('#experience',200);
      const on=[...navEl().querySelectorAll('.links a')].filter(a=>a.classList.contains('on')).map(a=>a.textContent.trim());
      out.scroll_spy=[on.join('|')==='Mechanical', on.join('|')];}
    return out;})()`);
  if (r?.error) { report("page", size, false, r.error); continue; }
  for (const [k, [ok, detail]] of Object.entries(r)) report(k, size, ok, detail);

  // deep link lands below the sticky nav and the track bar
  await open(w, h, "#proj-homelab");
  const dl = await ev(`(()=>{const t=document.querySelector('#proj-homelab h3');if(!t)return [false,'no #proj-homelab h3'];
    const top=t.getBoundingClientRect().top,nav=document.querySelector('#navbar').getBoundingClientRect().bottom;
    const bar=document.querySelector('#projects .tbar');if(!bar)return [false,'no .tbar in #projects'];
    const bb=innerHeight>500?bar.getBoundingClientRect().bottom:nav;
    return [top>=nav&&top>=bb-1&&top<innerHeight, 'h3 '+Math.round(top)+' nav '+Math.round(nav)+' bar '+Math.round(bb)];})()`);
  report("deep_link_offset", size, dl?.[0], dl?.[1] ?? dl?.error);
  // chapter nav from the top of the page: the smooth scroll must still land on the section (images reserve their space)
  await open(w, h);
  const nc = await ev(`(async()=>{document.querySelector('#navbar .links a[href="#experience"]').click();await new Promise(r=>setTimeout(r,3500));
    const top=document.querySelector('#experience h2').getBoundingClientRect().top,nav=document.querySelector('#navbar').getBoundingClientRect().bottom;
    return [top>=nav&&top<innerHeight*.6, 'h2 '+Math.round(top)+' nav '+Math.round(nav)];})()`);
  report("nav_click", size, nc?.[0], nc?.[1] ?? nc?.error);
  // section deep links: the section heading lands below the sticky nav, on screen
  for (const id of ["experience", "about"]) {
    await open(w, h, "#" + id);
    const sl = await ev(`(()=>{const t=document.querySelector('#${id} h2');if(!t)return [false,'no #${id} h2'];
      const top=t.getBoundingClientRect().top,nav=document.querySelector('#navbar').getBoundingClientRect().bottom;
      return [top>=nav&&top<innerHeight*.6, 'h2 '+Math.round(top)+' nav '+Math.round(nav)];})()`);
    report(`deep_link_${id}`, size, sl?.[0], sl?.[1] ?? sl?.error);
  }
}

// behaviour checks at the reference desktop size
await open(1440, 900);
const ft = await ev(`(async()=>{const a=document.querySelector('.hero .chart .it');if(!a)return [false,'no chart mark'];
  a.focus();await new Promise(r=>setTimeout(r,300));const t=document.querySelector('.tipbox.on');return [!!t, t?t.textContent:'no visible tooltip'];})()`);
report("focus_tooltip", "1440x900", ft?.[0], ft?.[1]);
const fs = await ev(`(async()=>{const b=document.querySelector('.yt');if(!b)return [false,'no .yt facade'];
  b.scrollIntoView();b.click();await new Promise(r=>setTimeout(r,400));const f=document.querySelector('iframe[src*="youtube-nocookie.com/embed/"]');
  return [!!f, f?f.src:'no nocookie iframe after click'];})()`);
report("facade_swap", "1440x900", fs?.[0], fs?.[1]);
await open(1440, 900, "", true);
const rm = await ev(`(()=>{const b=document.querySelector('button.pause');return [!!b&&b.textContent.trim()==='Play the stars', b?b.textContent:'no pause button'];})()`);
report("reduced_motion", "1440x900", rm?.[0], rm?.[1]);

ws.close(); chrome.kill();
try { rmSync(profile, { recursive: true, force: true }); } catch {}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exit(failed ? 1 : 0);
