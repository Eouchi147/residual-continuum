/* Draws the picture posts (1080 x 1350 JPEG) and writes the studio's list of them.
   ===========================================================================
     node tools/posts.mjs                 every post: checks, pictures, studio/posts.json
     node tools/posts.mjs --check         only the checks on the words
     node tools/posts.mjs altamira troy   only these posts' pictures

   The words live in tools/posts/*.txt, one block per post:
     == date id
     C cover title | line under it | picture      T heading | text | picture     N number | text | picture
     V side A | its case | side B | its case      L heading | item; item; item   Q the question
     cap: the caption (\n for a new line)         src: sources                   tags: five at most
   A picture is $subject (PICS/subject_0.jpg, _1 ...; credits in PICS/credits.json) or @place (SATS/place_0.jpg,
   a satellite view). The pictures are drawn into OUT and served from a public address (BASE), see
   docs/memory/STATE.md. Needs Playwright and the two typefaces (FONTS), as tools/share-cards.mjs does. */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const ROOT = process.cwd(), E = process.env, SRC = path.join(ROOT, "tools", "posts"), PICS = E.PICS || "/tmp/im/pick", SATS = E.SATS || "/tmp/sat", OUT = E.OUT || path.join(ROOT, "social"), FONTS = E.FONTS || path.join(ROOT, "node_modules", "@fontsource"), PLATES = path.join(ROOT, "images", "plates");
const api = f => import(pathToFileURL(path.join(ROOT, "api", f)));
const { FAITH_BAD } = await api("_faith.js"), { ORIGINS_BAD } = await api("_origins.js"), { landWords } = await api("_land.js");
const CREDITS = fs.existsSync(path.join(PICS, "credits.json")) ? JSON.parse(fs.readFileSync(path.join(PICS, "credits.json"), "utf8")) : {};
const PLATE = { "baghdad-battery": "marvels", "cascadia": "earth", "cosmic-calendar": "stand", "one-question": "voices", "lost-place": "atlas", "drowned-coasts": "passages", "ten-thousand-years": "persistence", "women-of-science": "people", "band-of-holes": "dig", "time-machine": "timeline", "one-object": "threads", "apophis": "comet", "year-536": "earth", "kalambo": "why", "drowned-places": "passages", "dark-ages": "library" };

/* ------------------------------------------------------------ the words */
const posts = [];
for (const f of fs.readdirSync(SRC).filter(f => f.endsWith(".txt")).sort()) for (const block of fs.readFileSync(path.join(SRC, f), "utf8").split(/^== /m).slice(1)) {
  const [head, ...lines] = block.trim().split("\n"), [date, id] = head.split(" "), p = { id, date, slides: [], cap: "", src: "", tags: "" };
  for (const l of lines) {
    const m = /^(cap|src|tags): (.*)$/.exec(l); if (m) { p[m[1]] = m[2].replace(/\\n/g, "\n"); continue; }
    const k = l[0], a = l.slice(2).split(" | "), last = a[a.length - 1], pic = /^[$@][a-z]+$/.test(last) ? a.pop() : ""; p.slides.push({ k, a, pic });
  }
  const used = {}; for (const s of p.slides) if (s.pic) { used[s.pic] = (used[s.pic] ?? -1) + 1; s.nth = used[s.pic]; }
  posts.push(p);
}
posts.sort((a, b) => a.date.localeCompare(b.date));
const picOf = s => {
  if (!s.pic) return null; const key = s.pic.slice(1), sat = s.pic[0] === "@", dir = sat ? SATS : PICS;
  for (let n = s.nth; n >= 0; n--) { const file = path.join(dir, `${key}_${sat ? 0 : n}.jpg`); if (fs.existsSync(file)) return { file, sat, again: n < s.nth || (sat && s.nth > 0), credit: sat ? "Satellite: contains modified Copernicus Sentinel data" : (CREDITS[key + "_" + n] || {}).credit || "", ...(sat ? {} : CREDITS[key + "_" + n] || {}) }; }
  return null;
};
const words = p => p.slides.map(s => s.a.join(". ")).join("\n") + "\n" + p.cap;
const bad = [], seen = new Set();
for (const p of posts) {
  const w = words(p), all = w + p.src + p.tags, say = t => bad.push(p.date + " " + p.id + ": " + t);
  if (/[\u2013\u2014]/.test(all)) say("a long dash"); if (seen.has(p.date) || seen.has(p.id)) say("twice"); seen.add(p.date).add(p.id);
  if (FAITH_BAD.test(w)) say("faith rule"); if (ORIGINS_BAD.test(w)) say("pyramid rule"); if (landWords(w) !== w || /\bIsrael/.test(w)) say("the land");
  if (p.tags.split(" ").filter(Boolean).length > 5) say("more than five tags"); if (p.slides.length > 10) say("too many slides"); if (!p.cap || !/\?/.test(p.cap)) say("no question in the caption");
  if (p.slides[0].k !== "C" || p.slides[p.slides.length - 1].k !== "Q") say("cover or question missing");
  for (const s of p.slides) if (s.pic && !picOf(s)) say("no picture for " + s.pic);
}
console.log(posts.length + " posts, " + posts.reduce((n, p) => n + p.slides.length, 0) + " pictures, " + posts[0].date + " to " + posts[posts.length - 1].date); for (const b of bad) console.log("  " + b);
const args = process.argv.slice(2), only = args.filter(a => a[0] !== "-");
if (args.includes("--check")) process.exit(bad.some(b => !/no picture/.test(b)) ? 1 : 0);

/* ---------------------------------------------------------- the pictures */
const { chromium } = createRequire(import.meta.url)("playwright");
const uri = (f, t) => "data:" + t + ";base64," + fs.readFileSync(f).toString("base64"), esc = s => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
const face = (fam, pkg, w) => ["latin-ext", "latin"].map(s => `@font-face{font-family:${fam};font-weight:${w};src:url(${uri(path.join(FONTS, pkg, "files", `${pkg}-${s}-${w}-normal.woff2`), "font/woff2")}) format("woff2");${s === "latin" ? "unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215" : "unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB"}}`).join("");
/* one look a weekday, so the profile's grid has a rhythm: ground, text, quiet text, accent */
const LOOK = { 1: ["#3a1f16", "#fbeee3", "#e2c3b0", "#f2a56b"], 2: ["#171411", "#f5f1eb", "#cdc3b6", "#e8b87a"], 3: ["#efe6d6", "#211a14", "#5d5045", "#a8471f"], 4: ["#182a2a", "#eef3ee", "#b5c8c3", "#8fd0bf"], 5: ["#e9dcc3", "#241c12", "#62533f", "#8a5a12"], 6: ["#101b2b", "#eef2f8", "#b4c1d4", "#8fbdf0"], 0: ["#2a1b2c", "#f6edf2", "#cfbccb", "#e7b0c0"] };
const CSS = face("NR", "newsreader", 500) + face("IN", "inter", 600) + face("IN", "inter", 500) + `
*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;overflow:hidden}
.c{position:relative;width:1080px;height:1350px;overflow:hidden;background:var(--g);color:var(--t);font-family:IN;font-weight:500}
.pic{position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover}.veil{position:absolute;inset:0;background:linear-gradient(0deg,#0c0a09 6%,rgba(12,10,9,.86) 30%,rgba(12,10,9,.1) 62%,rgba(12,10,9,.05) 80%,rgba(12,10,9,.6))}
.top{position:absolute;left:0;top:0;width:1080px;object-fit:cover}
.plate{position:absolute;right:-150px;bottom:-60px;width:1100px;opacity:.5;-webkit-mask-image:linear-gradient(300deg,#000 30%,transparent 78%)}.light .plate{filter:invert(1) sepia(.5);mix-blend-mode:multiply;opacity:.4}
.m{position:absolute;left:72px;top:62px;display:flex;align-items:center;gap:15px;font:500 31px NR}.m svg{width:50px;height:50px}.on{color:#f5f1eb;text-shadow:0 1px 12px rgba(0,0,0,.75)}
.no{position:absolute;right:72px;top:72px;font:600 24px IN;color:var(--q)}.on.no{color:#f5f1eb}
.x{position:absolute;left:72px;right:72px;display:flex;flex-direction:column}
h1{font:500 104px/1.02 NR;letter-spacing:-.022em;text-wrap:balance}h2{font:500 76px/1.05 NR;letter-spacing:-.018em;text-wrap:balance;color:var(--a)}
.big h2{font-size:100px}.big .p{font-size:52px;line-height:1.38}.big h1{font-size:112px}.ghost{position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;opacity:.2;filter:saturate(.6) brightness(.72) blur(2px)}.light .ghost{opacity:.13;filter:grayscale(1) contrast(1.2) blur(2px);mix-blend-mode:multiply}.faint{opacity:.22}.light .faint{opacity:.2}
.p{font:500 45px/1.42 IN;letter-spacing:-.008em;text-wrap:pretty}.s{font:500 38px/1.4 IN;color:var(--q);text-wrap:pretty}
.n{font:500 260px/.92 NR;letter-spacing:-.045em;color:var(--a)}.x.pn .n{font-size:150px}
li{list-style:none;display:flex;gap:30px;font:500 41px/1.34 IN;padding:21px 0;border-top:2px solid color-mix(in srgb,var(--t) 17%,transparent)}li b{font:500 46px/1.1 NR;color:var(--a);min-width:38px}ul{padding:0;margin-top:38px}
.v{padding:44px 48px 46px;border-radius:6px 60px 6px 6px;background:color-mix(in srgb,var(--t) 8%,transparent)}.v+.v{margin-top:26px;border-radius:60px 6px 6px 6px;background:color-mix(in srgb,var(--a) 20%,transparent)}.v h2{font-size:58px;margin-bottom:18px}.v .p{font-size:41px}
.cr{position:absolute;right:30px;font:500 17px IN;color:rgba(255,255,255,.82);text-shadow:0 0 6px #000,0 0 3px #000;max-width:900px;text-align:right}
.go{position:absolute;right:72px;bottom:58px;display:flex;align-items:center;gap:16px;font:600 27px IN;color:var(--a)}.go svg{width:56px}
.end{position:absolute;left:72px;right:72px;bottom:66px;display:flex;justify-content:space-between;align-items:flex-end;font:600 29px/1.4 IN}.end span{color:var(--q);font-weight:500}`;
const MARK = '<svg viewBox="0 0 100 100"><defs><clipPath id="u"><rect width="100" height="58"/></clipPath></defs><circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-width="3.6"/><circle cx="50" cy="58" r="14" fill="#e8a95c" clip-path="url(#u)"/><path d="M12.500 58H87.500" stroke="currentColor" stroke-width="3.6"/><path d="M24 67H76" stroke="currentColor" stroke-opacity=".5" stroke-width="2.6"/></svg>';
const ARROW = '<svg viewBox="0 0 56 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M2 10h50M44 2l8 8-8 8"/></svg>';
const size = {}; const dims = f => size[f] || (size[f] = (() => { const b = fs.readFileSync(f); for (let i = 2; i < b.length;) { const m = b[i + 1], l = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + l; } return [1, 1]; })());
function page(p, i) {
  const s = p.slides[i], a = s.a, n = p.slides.length, day = new Date(p.date + "T12:00:00Z").getUTCDay(), L = LOOK[day], pic = picOf(s), light = day === 3 || day === 5;
  const img = pic && uri(pic.file, "image/jpeg"), [w, h] = pic ? dims(pic.file) : [0, 0], pos = (pic && pic.pos) || "50% 50%", tall = pic && w / h < 1.12 && !pic.split;
  const full = pic && (s.k === "C" || pic.sat) && tall, H = pic && !full ? Math.round(Math.max(s.k === "C" ? 640 : 560, Math.min(s.k === "C" ? 800 : 690, 1080 * h / w))) : 0;
  const ghost = !pic && s.k !== "V" && s.k !== "L" && p.slides.map(picOf).find(Boolean);
  const over = full || pic, no = n > 1 ? `<div class="no ${over ? "on" : ""}">${i + 1} / ${n}</div>` : "", mark = `<div class="m ${over ? "on" : ""}">${MARK}Residual Continuum</div>`;
  const back = full ? `<img class="pic" style="object-position:${pos}" src="${img}"><div class="veil"></div>` : pic ? `<img class="top" style="height:${H}px;object-position:${pos}" src="${img}"><div style="position:absolute;top:0;left:0;right:0;height:170px;background:linear-gradient(rgba(12,10,9,.62),transparent)"></div>` : ghost ? `<img class="ghost" style="object-position:${ghost.pos || "50% 50%"}" src="${uri(ghost.file, "image/jpeg")}">` : s.k !== "V" && s.k !== "L" ? `<img class="plate ${s.k === "C" || s.k === "Q" ? "" : "faint"}" src="${uri(path.join(PLATES, (PLATE[p.id] || "explore") + ".svg"), "image/svg+xml")}">` : "";
  const cr = pic && pic.credit ? `<div class="cr" style="${full ? "top:1318px" : `top:${H - 32}px`}">${esc(pic.credit)}</div>` : "";
  const go = i < n - 1 ? `<div class="go">${s.k === "C" ? "Swipe" : ""}${ARROW}</div>` : "";
  const at = full ? "bottom:140px" : pic ? `top:${H + 50}px;bottom:130px` : "top:190px;bottom:150px;justify-content:center";
  const body = { C: () => `<h1>${esc(a[0])}</h1>${a[1] ? `<p class="s" style="margin-top:30px">${esc(a[1])}</p>` : ""}`, T: () => `<h2>${esc(a[0])}</h2><p class="p" style="margin-top:${pic ? 24 : 38}px">${esc(a[1])}</p>`,
    N: () => `<div class="n">${esc(a[0])}</div><p class="p" style="margin-top:36px">${esc(a[1])}</p>`, V: () => `<div class="v"><h2>${esc(a[0])}</h2><p class="p">${esc(a[1])}</p></div><div class="v"><h2>${esc(a[2])}</h2><p class="p">${esc(a[3])}</p></div>`,
    L: () => `<h2>${esc(a[0])}</h2><ul>${a[1].split("; ").map((x, k) => `<li><b>${k + 1}</b><span>${esc(x)}</span></li>`).join("")}</ul>`, Q: () => `<h1>${esc(a[0])}</h1>${a[1] ? `<p class="s" style="margin-top:30px">${esc(a[1])}</p>` : ""}` }[s.k]();
  const end = s.k === "Q" ? `<div class="end"><div>Tell us in the comments<br><span>Every answer welcome</span></div><div style="text-align:right">residualcontinuum.com<br><span>A new case every day</span></div></div>` : "";
  const c = full ? ["#0c0a09", "#fbf6ef", "#ded5c8", L[3] === "#a8471f" || L[3] === "#8a5a12" ? "#f0c084" : L[3]] : L;
  return { html: `<!DOCTYPE html><meta charset="utf-8"><style>${CSS}</style><div class="c ${light && !full ? "light" : ""}" style="--g:${c[0]};--t:${c[1]};--q:${c[2]};--a:${c[3]}">${back}${mark}${no}<div class="x ${pic ? "pn" : s.k === "L" || s.k === "V" ? "" : "big"}" style="${at}" data-room="${full ? 760 : pic ? 1350 - H - 50 - 130 : 1350 - 190 - 150}">${body}</div>${cr}${go}${end}</div>` };
}
const alt = (p, s, i) => { const pic = picOf(s); return [pic && !pic.sat && pic.what ? "Photo: " + pic.what + "." : pic && pic.sat ? "Satellite picture." : "", "Text: " + s.a.join(" ")].filter(Boolean).join(" ").slice(0, 900); };
fs.mkdirSync(OUT, { recursive: true });
const br = await chromium.launch(), todo = posts.filter(p => !only.length || only.includes(p.id)), small = [];
await Promise.all([0, 1, 2, 3].map(async w => {
  const pg = await br.newPage({ viewport: { width: 1080, height: 1350 } });
  for (let k = w; k < todo.length; k += 4) for (let i = 0, p = todo[k]; i < p.slides.length; i++) {
    await pg.setContent(page(p, i).html); await pg.evaluate(() => document.fonts.ready); await pg.evaluate(() => Promise.all([...document.images].map(m => m.decode().catch(() => { }))));
    const f = await pg.evaluate(() => { const x = document.querySelector(".x"), room = +x.dataset.room, els = [...x.querySelectorAll("h1,h2,.p,.s,.n,li,li b")], base = els.map(e => parseFloat(getComputedStyle(e).fontSize)); let k = 1; const fit = () => { let t = 0; for (const c of x.children) { const s = getComputedStyle(c); t += c.offsetHeight + parseFloat(s.marginTop) + parseFloat(s.marginBottom); } return t <= room && els.every(e => e.scrollWidth <= e.clientWidth + 1); }; while (!fit() && k > .4) { k -= .02; els.forEach((e, i) => e.style.fontSize = base[i] * k + "px"); } return k; });
    if (f < .72) small.push(p.id + " " + (i + 1) + ": " + f.toFixed(2));
    await pg.screenshot({ path: path.join(OUT, `${p.id}-${i + 1}.jpg`), type: "jpeg", quality: 82 });
  }
}));
await br.close(); if (small.length) console.log("small text:\n  " + small.join("\n  "));

/* -------------------------------------------------------- the studio's list */
const FOLLOW = "Follow for a new case every day.";
const list = posts.map(p => {
  const creds = [...new Set(p.slides.map(picOf).filter(x => x && x.credit).map(x => x.credit.replace(/^Photo: /, "")))], share = creds.some(c => /BY-SA/.test(c)) ? " Slides with a BY-SA photo are shared under the same licence." : "";
  const src = p.src ? "\n\nSources: " + p.src + "." : "", cr = creds.length ? "\nPictures: " + creds.join("; ") + "." + share : "";
  const tail = src + (src ? "" : cr ? "\n" : "") + cr;
  return { id: p.id, date: p.date, title: p.slides[0].a[0], slides: p.slides.map((s, i) => ({ file: `${p.id}-${i + 1}.jpg`, alt: alt(p, s, i) })),
    text: { instagram: (p.cap + "\n\n" + FOLLOW + tail + "\n\n" + p.tags).slice(0, 2200), facebook: p.cap + tail + "\n\n" + p.tags.split(" ").slice(0, 3).join(" "), tiktok: (p.cap + "\n\n" + FOLLOW + cr + "\n\n" + p.tags).slice(0, 2200) } };
});
const FILE = path.join(ROOT, "studio", "posts.json"), was = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, "utf8")) : {};
fs.writeFileSync(FILE, '{"base":' + JSON.stringify(E.BASE || was.base || "") + ',\n"posts":[\n' + list.map(x => JSON.stringify(x)).join(",\n") + "\n]}\n");
console.log(todo.length + " posts drawn in " + OUT);
