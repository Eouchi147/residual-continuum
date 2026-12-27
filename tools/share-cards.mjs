/* Draws the pictures that show when a page is shared (og/*.jpg, 1200 x 630).
   ===========================================================================
   One card per story, room and long film: its title, its verdict on the
   seven-grade scale, and one of the site's engraved plates. Run it after a
   title or a verdict changes, or when stories are added:

     node tools/share-cards.mjs            only the cards that no longer match
     node tools/share-cards.mjs --all      every card
     node tools/share-cards.mjs case-troy  just these

   A card whose words no longer match the site is never served (api/page.js
   compares the signature in og/cards.json and falls back to the room's card),
   so a forgotten run costs a plainer picture, never a wrong verdict.

   Needs Playwright with Chromium, plus the two typefaces from npm
   (@fontsource/newsreader, @fontsource/inter) unpacked in FONTS, and the
   plates in images/plates (or PLATES). None of this is part of the site. */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const require = createRequire(import.meta.url), { chromium } = require("playwright");
const ROOT = process.cwd(), OUT = path.join(ROOT, "og");
const PLATES = process.env.PLATES || path.join(ROOT, "images", "plates"), FONTS = process.env.FONTS || path.join(ROOT, "node_modules", "@fontsource");
const { shareList } = await import(pathToFileURL(path.join(ROOT, "api", "page.js")));

/* which plate suits a story: by name where the words would mislead, then its own words, then its room */
const NAMED = {
  "marvel-teotihuacan": "atlas", "marvel-greek-fire": "passages", "marvel-lycurgus-cup": "corrections", "marvel-pantheon": "atlas", "marvel-terracotta-army": "dig", "marvel-seven-wonders": "explore", "marvel-nazca-lines": "atlas",
  "marvel-ollantaytambo": "articles", "marvel-damascus-steel": "why", "marvel-qanats-yakhchal": "dig", "marvel-petra-water": "passages", "marvel-great-wall": "articles", "marvel-roman-concrete": "articles", "marvel-moai": "persistence", "marvel-russia-stones": "articles",
  "case-gunung-padang": "dig", "film-lf-gunung-padang": "dig", "case-malta-temples": "reads", "film-lf-malta-temples": "reads", "case-temple-acoustics": "voices", "case-cymatic-temples": "voices", "case-delphi": "voices", "film-lf-yonaguni": "passages",
  "case-mkultra": "power", "film-lf-mkultra": "power", "case-tuskegee": "power", "case-roswell-mogul": "stand", "film-lf-roswell": "stand", "case-uap-disclosure": "stand", "film-lf-ufo-files": "stand", "case-stargate-psychic": "power", "film-lf-stargate": "power",
  "film-lf-rapa-nui": "persistence", "case-stone-vases": "corrections", "case-shroud": "threads", "case-poison-arrows": "why", "case-stone-age-surgery": "why", "case-oklo": "dig", "case-ancient-astronauts": "stand", "film-lf-ancient-astronauts": "stand", "case-ooparts": "data",
  "case-longyou-caves": "dig", "case-khafre-radar": "marvels", "case-edfu-texts": "library", "case-exodus": "passages", "case-nan-madol": "articles", "case-temple-mount-access": "power", "case-scrolls-monopoly": "library", "film-lf-carthage": "passages", "film-lf-green-sahara": "earth",
  "film-lf-gobekli": "reads", "film-lf-nuclear-war": "comet", "film-lf-amazon-cities": "atlas", "case-alexander-tomb": "mythread", "case-lost-civilization": "passages", "case-richat": "dig", "case-serpent-mound": "dig", "case-shigir-idol": "reads", "case-diquis-spheres": "stand",
  "le-anthropocene": "earth", "le-first-life": "earth", "le-farming": "earth", "le-green-sahara": "earth", "le-first-hominins": "people", "le-faint-sun": "stand", "book-pyramid-texts": "marvels", "book-rosetta-stone": "glossary", "book-quran": "codex", "age-06": "reads", "age-07": "earth", "age-02": "signs", "age-11": "data", "age-12": "library", "age-13": "atlas", "person-naia": "passages", "person-otzi": "timeline",
};
const PICK = [
  [/scroll|papyr|library|alexandria|manuscript|voynich|gospel|testament|quran|avesta|canon|veda|analects|tao te|shijing|homer|herodotus|kojiki|mahabharata|popol/i, "library"],
  [/iceman|otzi|bog|tollund|xin zhui|shanidar|denny|mungo|birka|claudia|severa|pompeii|hypatia|pakal|mansa/i, "people"],
  [/pyramid|giza|sphinx|void|chamber|osiris|pharaoh|hatshepsut|tutankh|merer|deir el/i, "marvels"], [/drown|sea\b|sailor|flood|coast|atlantis|yonaguni|dwarka|bimini|setu|ocean|vinland|vikings|melt|messinian|mediterran|naia/i, "passages"],
  [/comet|taurid|younger dryas|sky fell|bombard|chicxulub|carolina|scabland|megafauna|mammoth/i, "comet"], [/göbekli|gobekli|shigir|stonehenge|megalith|serpent mound|karahan/i, "reads"],
  [/script|tablet|rosetta|kushim|ea-nasir|hammurabi|gilgamesh|enheduanna|enuma|puabi|ptahhotep/i, "glossary"], [/\bsigns?\b|\bmarks?\b|notation|symbol|cave|sefar|painted|petroglyph/i, "signs"], [/footprint|humans|denisov|americans|lucy|nariokotome|laetoli|hominin|upright|people|human/i, "people"],
  [/labyrinth|minotaur|trojan|knossos|arthur|\btroy|babel|sheba|ark\b|solomon|jericho/i, "mythread"], [/\bstars?\b|sky|orion|moon|eclipse|solstice|nebra|great year|\bsun\b|planet|nazca/i, "stand"], [/antikythera|machine|mechanism|power plant|computer|battery|steel|concrete/i, "data"],
  [/\bcia\b|stargate|roswell|uap|ufo|tuskegee|mkultra|psychic|government/i, "persistence"], [/\bmap\b|piri reis/i, "world"], [/excavat|\bunder|\bdug\b|\bdig\b|derinkuyu|longyou|unpublished|jars|holes/i, "dig"], [/wall|baalbek|puma|sacsay|stone|spheres|vases|boxes|zimbabwe|ollantay|petra|moai|temple/i, "articles"],
  [/\bice\b|cold|chill|climate|kiloyear|hothouse|warm/i, "timeline"], [/surgeon|surgery|carpent|tool|copper|handaxe|axe/i, "why"], [/cities|city|garden|town/i, "atlas"],
];
const ROOM = { case: "articles", wonder: "atlas", person: "people", age: "timeline", earth: "earth", witness: "library", faith: "faiths", film: "films" };
const plateOf = c => { if (c.plate) return c.plate; if (NAMED[c.id]) return NAMED[c.id]; if (c.kind === "faith") return "faiths"; const s = c.id.replace(/-/g, " ") + " " + c.title; const m = PICK.find(r => r[0].test(s)); return m ? m[1] : c.kind === "earth" ? "earth" : ROOM[c.kind] || "start"; };
const uri = (f, t) => "data:" + t + ";base64," + fs.readFileSync(f).toString("base64");
const face = (fam, pkg, w) => ["latin-ext", "latin"].map(s => `@font-face{font-family:${fam};font-weight:${w};src:url(${uri(path.join(FONTS, pkg, "files", `${pkg}-${s}-${w}-normal.woff2`), "font/woff2")}) format("woff2");${s === "latin" ? "unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215" : "unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB"}}`).join("");
const CSS = face("NR", "newsreader", 500) + face("IN", "inter", 600) + face("IN", "inter", 500) + `
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;background:#131211;color:#f5f1eb;font-family:IN}
.c{position:relative;width:1200px;height:630px;overflow:hidden;background:radial-gradient(900px 620px at 86% 34%,#2b2119,#171411 62%,#131211)}
.p{position:absolute;right:-90px;top:-40px;width:820px;height:711px;object-fit:contain;opacity:.92}
.v{position:absolute;inset:0;background:linear-gradient(90deg,#131211 26%,rgba(19,18,17,.86) 45%,rgba(19,18,17,.12) 74%,transparent),linear-gradient(0deg,#131211 2%,rgba(19,18,17,.75) 20%,transparent 40%)}
.b{position:absolute;left:64px;top:52px;display:flex;align-items:center;gap:15px;font:500 27px NR;letter-spacing:-.01em}.b svg{width:46px;height:46px}
.t{position:absolute;left:64px;top:122px;width:780px;height:310px;display:flex;flex-direction:column;justify-content:center}
.k{font:600 17px IN;letter-spacing:.15em;text-transform:uppercase;color:#e8b87a;margin-bottom:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:none}
.rated .t{height:254px}
h1{font:500 74px/1.02 NR;letter-spacing:-.022em;text-wrap:balance;text-shadow:0 2px 24px rgba(19,18,17,.9)}
.f{position:absolute;left:64px;right:64px;bottom:50px;display:flex;align-items:flex-end;justify-content:space-between;gap:40px}
.w small{display:block;font:600 15px IN;letter-spacing:.15em;text-transform:uppercase;color:#b8ad9e;margin-bottom:9px}
.w p{font:500 20.5px/1.38 IN;color:#ded5c8;max-width:690px;margin-bottom:19px}
.w b{display:block;font:500 41px/1 NR;letter-spacing:-.015em;color:var(--v)}.w div{display:flex;align-items:center;gap:26px}
.w .s{gap:6px}.s i{width:44px;height:9px;border-radius:9px;background:rgba(245,241,235,.17)}.s i.on{background:var(--v);box-shadow:0 0 0 4px color-mix(in srgb,var(--v) 26%,transparent)}
.d{max-width:660px;font:500 26px/1.35 IN;color:#d8cfc2}
.u{font:600 21px IN;color:#f5f1eb;white-space:nowrap}.u span{display:block;font:500 17px IN;color:#b8ad9e;margin-bottom:6px;text-align:right}
.y{position:absolute;right:158px;top:226px;width:116px;height:116px;border-radius:50%;background:rgba(19,18,17,.72);border:2px solid #e8b87a;display:grid;place-items:center}.y svg{width:42px;margin-left:8px}`;
const COL = { solid: "#8fcf9f", strong: "#7fc8bd", plausible: "#9dbfe8", contested: "#e8b87a", mixed: "#d9b48f", unsupported: "#c7b3e6", debunked: "#ee9a83" };
const esc = s => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
const MARK = '<svg viewBox="0 0 100 100"><defs><clipPath id="u"><rect width="100" height="58"/></clipPath></defs><circle cx="50" cy="50" r="38" fill="none" stroke="#f5f1eb" stroke-width="3.4"/><circle cx="50" cy="58" r="14" fill="#e8b87a" clip-path="url(#u)"/><path d="M12.500 58H87.500" stroke="#f5f1eb" stroke-width="3.4"/><path d="M24 67H76" stroke="#f5f1eb" stroke-opacity=".5" stroke-width="2.4"/></svg>';
const html = c => {
  const foot = c.verdict ? `<div class="w">${c.claim ? `<small>The claim</small><p>${esc(c.claim)}</p>` : "<small>The verdict</small>"}<div><b>${esc(c.verdict)}</b><div class="s">${Object.keys(c.verd).map(k => `<i class="${k === c.v ? "on" : ""}"></i>`).join("")}</div></div></div>` : `<div class="d">${esc(c.sub)}</div>`;
  return `<!DOCTYPE html><meta charset="utf-8"><style>${CSS}</style><div class="c${c.claim ? " rated" : ""}" style="--v:${COL[c.v] || "#e8b87a"}"><img class="p" src="${uri(path.join(PLATES, plateOf(c) + ".svg"), "image/svg+xml")}"><div class="v"></div>` +
    `<div class="b">${MARK}Residual Continuum</div>${c.play ? '<div class="y"><svg viewBox="0 0 12 12"><path d="M2 1l9 5-9 5z" fill="#f3d3a4"/></svg></div>' : ""}<div class="t"><div class="k">${esc(c.kicker)}</div><h1>${esc(c.title)}</h1></div>` +
    `<div class="f">${foot}<div class="u"><span>${c.verdict || c.kind === "home" ? "Weigh it yourself" : "Read it free"}</span>residualcontinuum.com</div></div></div>`;
};
fs.mkdirSync(OUT, { recursive: true });
const MAN = path.join(OUT, "cards.json"); let man = {}; try { man = JSON.parse(fs.readFileSync(MAN, "utf8")); } catch { }
const args = process.argv.slice(2), all = args.includes("--all"), only = args.filter(a => !a.startsWith("--")), list = shareList();
const sig = c => c.sig || c.title + "|" + c.kicker;
const todo = list.filter(c => only.length ? only.includes(c.id) : all || !man[c.id] || man[c.id].sig !== sig(c) || !fs.existsSync(path.join(OUT, man[c.id].file)));
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1200, height: 630 } });
for (const c of todo) {
  await pg.setContent(html(c)); await pg.evaluate(() => document.fonts.ready);
  const over = await pg.evaluate(() => { const h = document.querySelector("h1"), t = document.querySelector(".t"), k = document.querySelector(".k"); let s = 78; h.style.fontSize = s + "px"; while (s > 36 && (h.offsetHeight + k.offsetHeight + 18 > t.clientHeight || h.scrollWidth > t.clientWidth)) h.style.fontSize = --s + "px"; let kf = 17; while (kf > 14 && k.scrollWidth > k.clientWidth) k.style.fontSize = --kf + "px"; const d = document.querySelector(".d"); if (d) { let f = 26; while (f > 18 && d.offsetHeight > 112) d.style.fontSize = --f + "px"; } const p = document.querySelector(".w p"); if (p) { let f = 20.5; while (f > 16 && p.offsetHeight > 88) p.style.fontSize = (f -= .5) + "px"; } return s; });
  if (over <= 40) console.log("small title", over, c.id);
  await pg.screenshot({ path: path.join(OUT, c.id + ".jpg"), type: "jpeg", quality: 62 });
  man[c.id] = { file: c.id + ".jpg", sig: sig(c) };
}
if (!only.length) { const ids = new Set(list.map(c => c.id)); for (const id of Object.keys(man)) if (!ids.has(id)) { try { fs.unlinkSync(path.join(OUT, man[id].file)); } catch { } delete man[id]; } }
if (!fs.existsSync(path.join(OUT, "logo.png"))) { await pg.setViewportSize({ width: 512, height: 512 }); await pg.setContent(`<body style="margin:0;background:#141312;display:grid;place-items:center;height:512px">${MARK.replace("<svg", '<svg width="430"')}`); await pg.screenshot({ path: path.join(OUT, "logo.png") }); }
await br.close();
fs.writeFileSync(MAN, JSON.stringify(Object.fromEntries(Object.keys(man).sort().map(k => [k, man[k]])), null, 0).replace(/\},/g, "},\n") + "\n");
console.log(todo.length + " drawn, " + list.length + " in all");
