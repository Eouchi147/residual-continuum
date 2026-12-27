/* Residual Continuum · every story at its own address
   ===========================================================================
   The site is one page, so to a search engine or a link preview every story
   had the same address, the same title and no picture. This endpoint gives
   each story, room, daily post and film a page of its own. Nothing is built
   ahead of time: a page is drawn when it is asked for, from the same files
   the site itself uses (index.html, t/*.html, blog/, studio/plan.json,
   watch.html), so a correction to the site is a correction here too.

   Addresses (vercel.json rewrites them to this file):
     /case/<x> /wonder/<x> /person/<x> /age/<x> /earth/<x> /witness/<x> /faith/<x>
                         one story, the same text the story sheet shows
     /cases /wonders /people /ages /living-earth /witnesses /faiths
                         a room: every story in it, as links
     /read/<x>           the rooms that are read rather than browsed: how we weigh,
                         corrections, the glossary, the two long investigations...
     /daily, /daily/<date>   the daily discovery
     /films, /film/<id>      the films, each with its sources and its story
     /v/<code>               a short link printed in a film's caption
     /links                  the page behind "link in bio"
     /about                  who publishes this, how verdicts are reached, how it is made
     /llms.txt, /llms-full.txt   the site in plain words, for AI assistants
     /sitemap.xml            every address above
     /rc-<hash>.css          the site's own stylesheet, cut out of index.html

   No dependencies, nothing written. From the store it reads only what is already
   public: which account each network uses and where each film was posted.
--------------------------------------------------------------------------- */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { SOCIAL, FILM_STORY, FOLLOW_LINE, outNow, warm } from "./_social.js";

const HOST = "residualcontinuum.com";
const ORIGIN = "https://" + HOST;
const NAME = "Residual Continuum";
const ROOT = process.cwd();
const read = rel => fs.readFileSync(path.join(ROOT, rel), "utf8");
const has = rel => { try { return fs.statSync(path.join(ROOT, rel)).isFile(); } catch { return false; } };

/* ------------------------------------------------------------- small tools */
const esc = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", middot: "·", hellip: "…", rarr: "→", larr: "←" };
const unesc = s => String(s == null ? "" : s).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&([a-z]+);/gi, (m, n) => ENT[n] || m);
const text = h => unesc(String(h || "").replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
/* ranges in words, for places the reader sees out of context: "4.1 to 3.8 billion years ago" */
const noDash = s => String(s || "").replace(/(\d|CE)\s*[\u2013\u2014-]\s*(?=(?:c\. )?\d|today)/g, "$1 to ").replace(/\s*[\u2013\u2014]\s*/g, ", ");
const clip = (s, n) => { s = String(s || ""); if (s.length <= n) return s; const c = s.slice(0, n - 1).replace(/\s+\S*$/, "").replace(/[,;:.\s]+$/, ""); return c + "…"; };
const jsonld = o => '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, "\\u003c") + "</script>";
const sha = s => crypto.createHash("sha1").update(s).digest("hex");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const longDate = iso => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(String(iso || "")); return m ? (+m[3]) + " " + MONTHS[+m[2] - 1] + " " + m[1] : ""; };

/* ------------------------------------------------------- the kinds of story */
const KINDS = {
  case:    { pre: "case-",   view: "articles", room: "cases",        one: "Open case",     many: "Open Cases" },
  wonder:  { pre: "marvel-", view: "marvels",  room: "wonders",      one: "Wonder",        many: "Wonders" },
  person:  { pre: "person-", view: "people",   room: "people",       one: "Person",        many: "People" },
  age:     { pre: "age-",    view: "timeline", room: "ages",         one: "Age",           many: "Cycles" },
  earth:   { pre: "le-",     view: "earth",    room: "living-earth", one: "Turning point", many: "Living Earth" },
  witness: { pre: "book-",   view: "library",  room: "witnesses",    one: "Witness",       many: "Witnesses" },
  faith:   { pre: "faith-",  view: "faiths",   room: "faiths",       one: "Tradition",     many: "Faiths" },
};
const ROOMS = Object.fromEntries(Object.entries(KINDS).map(([k, v]) => [v.room, k]));
/* the rooms that are text: address, the room's name in index.html, and for a long read the article inside it */
const READS = {
  guide: ["start"], method: ["method"], "where-we-stand": ["stand"], "why-mysteries-persist": ["persistence"], "who-holds-the-evidence": ["power"],
  signs: ["signs"], "older-skills": ["dig"], threads: ["threads"], "our-purpose": ["why"], credits: ["voices"], glossary: ["glossary"], corrections: ["corrections"],
  "the-deluge-horizon": ["reads", "read-1"], "monumental-aftermath": ["reads", "read-2"],
};
const kindOf = id => Object.keys(KINDS).find(k => id.startsWith(KINDS[k].pre)) || null;
export const pathOf = id => { const k = kindOf(id); return k ? "/" + k + "/" + id.slice(KINDS[k].pre.length) : "/"; };

/* --------------------------------------------- the site, read once per start */
let SITE = null;
function site() {
  if (SITE) return SITE;
  /* the whole page: a build step that cuts index.html into parts leaves the uncut one as index.full.html */
  const html = read(has("index.full.html") ? "index.full.html" : "index.html");
  const data = id => { const m = html.match(new RegExp('<script type="application/json" id="' + id + '">([\\s\\S]*?)</script>')); try { return m ? JSON.parse(m[1]) : {}; } catch { return {}; } };
  const tm = data("tpl-map"), rc = data("rc-data");
  const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join("\n");
  const sprite = (html.match(/<svg width="0" height="0"[^>]*>[\s\S]*?<\/svg>/) || [""])[0];
  const cards = {}, order = [];
  const re = /<article class="xp pcard ([a-z ]+)" id="([a-z0-9-]+)"([^>]*)>([\s\S]*?)<div class="xp-body"/g;
  let m;
  while ((m = re.exec(html))) {
    const id = m[2], attrs = m[3], inner = m[4], kind = kindOf(id);
    if (!kind || !(tm.m || {})[id + "-tpl"]) continue;
    const pick = c => { const x = new RegExp('<span class="' + c + '"[^>]*>([\\s\\S]*?)</span>').exec(inner); return x ? text(x[1]) : ""; };
    const stamp = /<span class="(vstamp[^"]*)"[^>]*>([\s\S]*?)<\/span>\s*<span class="card-seen"/.exec(inner);
    const vd = stamp && /vd--([a-z]+)/.exec(stamp[1]);
    cards[id] = {
      id, kind, path: pathOf(id),
      c: (/--c:var\((--[a-z0-9-]+)\)/.exec(attrs) || [])[1] || "--accent",
      k: pick("card-k"), t: pick("xp-t"), s: pick("xp-s"),
      img: unesc((/data-img="([^"]*)"/.exec(inner) || [])[1] || ""),
      /* a rating is shown only where the site itself rates: never on a faith, a person or an age */
      verdict: vd && kind !== "faith" ? vd[1] : "", on: stamp ? text((/<span class="vs-on">([\s\S]*?)<\/span>/.exec(stamp[2]) || [])[1]) : "",
      stamp: stamp ? text(stamp[2].replace(/<span class="vs-on">[\s\S]*?<\/span>/, "")) : "",
    };
    order.push(id);
  }
  /* a room is everything from its own <div id="page-x"> to the next one */
  const rooms = {}, marks = [...html.matchAll(/<div id="page-([a-z]+)" class="page/g)];
  marks.forEach((m, i) => { const end = marks[i + 1] ? marks[i + 1].index : -1; if (end > 0) rooms[m[1]] = html.slice(m.index, end); });
  const byKind = {};
  for (const id of order) (byKind[cards[id].kind] = byKind[cards[id].kind] || []).push(id);
  SITE = { tm, views: rc.views || {}, verd: rc.verd || {}, css, cssHash: sha(css).slice(0, 12), sprite, cards, order, byKind, rooms };
  return SITE;
}

/* a story's body: one <script type="text/x-tpl"> block in one of the t/ files */
const CHUNKS = new Map();
function chunk(name) {
  if (CHUNKS.has(name)) return CHUNKS.get(name);
  const t = read("t/" + name + ".html");
  CHUNKS.set(name, t); if (CHUNKS.size > 5) CHUNKS.delete(CHUNKS.keys().next().value);
  return t;
}
function bodyOf(id) {
  const S = site(), name = (S.tm.m || {})[id + "-tpl"]; if (!name || !/^[a-z0-9-]+$/.test(name)) return "";
  const t = chunk(name), open = '<script type="text/x-tpl" id="' + id + '-tpl">', a = t.indexOf(open);
  if (a < 0) return "";
  const b = t.indexOf("</script>", a);
  return t.slice(a + open.length, b < 0 ? undefined : b);
}

/* the full title, as the story itself gives it (a card may shorten it) */
const TITLES = {};
const titleOf = id => TITLES[id] || (TITLES[id] = text((/<h2 class="sh-t"[^>]*>([\s\S]*?)<\/h2>/.exec(bodyOf(id)) || [])[1]) || site().cards[id].t);

/* A stamp on this site rates one stated claim, never a text, a faith or a person. So a verdict leaves the story
   (in a list, a share picture, a link preview) only when the story states the claim it rates, and with that claim. */
const CLAIMS = {};
const claimOf = id => id in CLAIMS ? CLAIMS[id] : (CLAIMS[id] = text((/<p class="sh-claim">([\s\S]*?)<\/p>/.exec(bodyOf(id)) || [])[1]).replace(/^What the stamp rates:\s*/i, ""));
const ratedOf = id => { const c = site().cards[id]; return c && c.verdict && claimOf(id) ? site().verd[c.verdict] || "" : ""; };

/* the sentence under a story's title */
const sumOf = id => text((/<p class="sh-s">([\s\S]*?)<\/p>/.exec(bodyOf(id)) || [])[1]) || site().cards[id].s;
/* the lines under "In short", where a story has them */
const shortOf = id => [...((/<section class="inshort"[\s\S]*?<\/section>/.exec(bodyOf(id)) || [""])[0]).matchAll(/<li>([\s\S]*?)<\/li>/g)].map(m => text(m[1]));

/* ----------------------------------------------------- the daily discovery */
let BLOG = null;
function blog() {
  if (BLOG) return BLOG;
  let posts = []; try { posts = JSON.parse(read("blog/index.json")).posts || []; } catch { }
  BLOG = posts.filter(p => /^\d{4}-\d\d-\d\d$/.test(p.id || "")).sort((a, b) => a.id < b.id ? 1 : -1);
  return BLOG;
}
function post(id) { if (!/^\d{4}-\d\d-\d\d$/.test(id)) return null; try { return JSON.parse(read("blog/posts/" + id + ".json")); } catch { return null; } }

/* ------------------------------------------------------------------ films */
let FILMS = null;
function films() {
  if (FILMS) return FILMS;
  let plan = { films: [], long: [] }; try { plan = JSON.parse(read("studio/plan.json")); } catch { }
  /* the long films' YouTube ids, chapters and lengths live in watch.html */
  let watch = []; try { const m = /var FILMS = (\[[\s\S]*?\]);\n/.exec(read("watch.html")); if (m) watch = JSON.parse(m[1]); } catch { }
  const W = Object.fromEntries(watch.map(w => [w.id, w]));
  const long = (plan.long || []).map(f => ({ ...f, kind: "long", watch: W[f.id] || null }));
  const all = [...(plan.films || []), ...long], by = {}, code = {};
  for (const f of all) { by[f.id] = f; if (f.code) code[String(f.code).toLowerCase()] = f; }
  FILMS = { all, by, code, long, shorts: plan.films || [] };
  return FILMS;
}
/* the story a film is about: the hand-checked list first, then a film whose id is a story's own */
/* a corrected or remade film ("replaces" in studio/plan.json) tells the story of the one it replaced */
const pairOf = (id, seen = 0) => { if (id in FILM_STORY) return FILM_STORY[id]; const f = films().by[id]; return f && f.replaces && seen < 5 ? pairOf(f.replaces, seen + 1) : undefined; };
function storyOfFilm(f) {
  const S = site(); if (!f) return null;
  const pick = v => { const id = Array.isArray(v) ? v[0] : v; return (id && S.cards[id]) ? S.cards[id] : null; };
  if (f.story && S.cards[f.story]) return S.cards[f.story];
  const own = pairOf(f.id), whole = f.long ? pairOf(f.long) : undefined;
  if (own !== undefined) return pick(own);
  if (whole !== undefined) return pick(whole);
  for (const id of [f.id, f.replaces]) if (id) for (const pre of ["case-", "marvel-", "person-", "book-", "le-"]) if (S.cards[pre + id]) return S.cards[pre + id];
  return null;
}
let BY_STORY = null;
function filmsOfStory(id) {
  if (!BY_STORY) {
    BY_STORY = {};
    const put = (id, f) => { const l = BY_STORY[id] = BY_STORY[id] || []; if (!l.includes(f)) l.push(f); };
    for (const f of films().all) {
      const c = storyOfFilm(f); if (c) put(c.id, f);
      const all = pairOf(f.id); if (Array.isArray(all)) for (const id of all) if (site().cards[id]) put(id, f);
    }
    /* the long film first, then shorts of their own, then chapter clips */
    const rank = f => f.kind === "long" ? 0 : f.kind === "clip" ? 2 : 1;
    for (const k of Object.keys(BY_STORY)) BY_STORY[k].sort((a, b) => rank(a) - rank(b));
  }
  return BY_STORY[id] || [];
}
const filmPath = f => "/film/" + f.id;
/* a film's own video on YouTube, once it is public: from the posting desk's record, else from watch.html */
const YT = /^[A-Za-z0-9_-]{11}$/;
const outOf = f => (outNow() || {})[f.id] || null;
const ytOf = f => {
  if (!f) return null;
  const w = f.watch || {}, o = outOf(f), at = w.at || (o && o.ytDate ? o.ytDate + "T18:00:00Z" : "");
  const vid = (o && o.vid) || w.vid || "";
  return YT.test(vid) && at && Date.parse(w.at || o.ytDate) <= Date.now() ? { vid, at, len: w.len || "" } : null;
};
/* the long films on YouTube, newest first. The date comes from ytOf: a film the studio published by itself has none in watch.html */
const longLive = () => films().long.filter(f => ytOf(f)).sort((a, b) => Date.parse(ytOf(b).at) - Date.parse(ytOf(a).at));
/* out anywhere yet? Unknown (no store) counts as out, so nothing disappears when the store is away */
const isOut = f => f.kind === "long" ? !!ytOf(f) : (outNow() ? !!outOf(f) : true);

/* the film a story leads with: the long one, else one that plays here */
const mainFilm = id => { const l = filmsOfStory(id).filter(isOut); return l.find(f => f.kind === "long") || l.find(ytOf) || l[0] || null; };
/* what the main site asks for once: where to follow, and each story's film */
function ways() {
  const out = {};
  for (const id of site().order) { const f = mainFilm(id), w = ytOf(f); if (f) out[id] = { i: f.id, t: f.yt_title || f.title, k: f.kind || "short", ...(w ? { v: w.vid } : {}), ...(w && w.len ? { l: w.len } : {}) }; }
  return { line: FOLLOW_LINE, nets: SOCIAL.filter(s => s.url).map(s => ({ net: s.net, label: s.label, url: s.url, icon: NET_ICON[s.net] })), films: out };
}

/* ----------------------------------------------------------- share pictures */
let CARDS = null;
function ogImage(id, sig) {
  if (!CARDS) { try { CARDS = JSON.parse(read("og/cards.json")); } catch { CARDS = {}; } }
  /* a card carries the title and the verdict as a picture: it is used only while its words still match the site */
  const c = CARDS[id];
  if (c && (!sig || c.sig === sig)) return ORIGIN + "/og/" + c.file;
  return "";
}
/* who publishes all this: one record, the same on every page, so search engines and assistants join the pages and the accounts into one source */
const ORG_ID = ORIGIN + "/#organization", SITE_LD = { "@type": "WebSite", "@id": ORIGIN + "/#website", name: NAME, url: ORIGIN + "/" };
const ORG = { "@type": "Organization", "@id": ORG_ID, name: NAME, url: ORIGIN + "/" };
const PUBLISHER = { ...ORG, logo: { "@type": "ImageObject", url: ORIGIN + "/og/logo.png", width: 512, height: 512 } };
const ABOUT_LINE = "An independent archive of historical mysteries and lost history. Case pages, short films and a daily discovery weigh each claim on the evidence, whoever makes it, and name every source.";
const orgFull = () => ({ ...PUBLISHER, description: ABOUT_LINE, slogan: "Weigh it yourself.", image: ORIGIN + "/og/default.jpg", sameAs: SOCIAL.filter(s => s.url).map(s => s.url), publishingPrinciples: ORIGIN + "/read/method", correctionsPolicy: ORIGIN + "/read/corrections" });
const cardSig = (...words) => sha(words.map(w => w || "").join("|")).slice(0, 10);
const storySig = id => { const c = site().cards[id]; const v = ratedOf(id); return cardSig(titleOf(id), v, v && claimOf(id), c.k); };
/* everything a share picture is drawn for, for tools/share-cards.mjs */
export function shareList() {
  const S = site(), out = [{ id: "default", kind: "home", kicker: "A reference on the deep human past", title: "History is older and stranger than you were taught", plate: "start" }];
  for (const [k, K] of Object.entries(KINDS)) out.push({ id: "room-" + K.room, kind: "room", kicker: "A room of the guide", title: (S.views[K.view] || {}).title || K.many, plate: K.view });
  out.push({ id: "room-daily", kind: "room", kicker: "Every morning", title: (S.views.dispatches || {}).title || "The daily discovery", plate: "dispatches" });
  out.push({ id: "room-films", kind: "room", kicker: "Short films and deep dives", title: "Every mystery, weighed on the evidence", plate: "films", play: true });
  for (const r of Object.keys(READS)) { const x = readOf(r); if (x) out.push({ id: "read-" + r, kind: "room", kicker: x.long ? "Long read" : "A room of the guide", title: x.title, plate: x.long ? (r === "the-deluge-horizon" ? "passages" : "reads") : x.view, sig: cardSig(x.title) }); }
  for (const id of S.order) { const c = S.cards[id], v = ratedOf(id); out.push({ id, kind: c.kind, kicker: KINDS[c.kind].one + (c.k ? " · " + c.k : ""), title: titleOf(id), sub: v ? "" : c.s, claim: v ? claimOf(id) : "", v: v ? c.verdict : "", verdict: v, verd: S.verd, sig: storySig(id) }); }
  for (const f of films().long) { const t = f.yt_title || f.title, v = Object.keys(S.verd).find(k => S.verd[k] === f.verdict) || (/^Awaiting/.test(f.verdict || "") ? "unsupported" : ""); out.push({ id: "film-" + f.id, kind: "film", kicker: "The film · " + f.series, title: t, v, verdict: f.verdict || "", verd: S.verd, story: (storyOfFilm(f) || {}).id || "", play: true, sig: cardSig(t, f.verdict) }); }
  return out;
}
const roomCard = room => ogImage("room-" + room) || ogImage("default") || ORIGIN + "/og/default.jpg";

/* ============================================================== the shell */
const MARK = id => '<svg class="rc-mark" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs><clipPath id="' + id + '"><rect width="100" height="58"/></clipPath><radialGradient id="' + id + 'g" cx="50%" cy="58%" r="50%"><stop offset="0" stop-color="var(--sun,#e8b87a)" stop-opacity=".3"/><stop offset="1" stop-color="var(--sun,#e8b87a)" stop-opacity="0"/></radialGradient></defs><circle cx="50" cy="50" r="38" fill="url(#' + id + 'g)"/><circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" stroke-opacity=".9" stroke-width="3"/><circle cx="50" cy="58" r="13" fill="var(--sun,#e8b87a)" clip-path="url(#' + id + ')"/><line x1="12.5" y1="58" x2="87.5" y2="58" stroke="currentColor" stroke-width="3"/><line x1="24" y1="66" x2="76" y2="66" stroke="currentColor" stroke-opacity=".45" stroke-width="2"/><line x1="33" y1="73" x2="67" y2="73" stroke="currentColor" stroke-opacity=".25" stroke-width="2"/></svg>';
const FONTS = "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,500&amp;display=swap";
/* real files, because search engines show no icon that is written into the page (tools/brand.mjs draws them) */
const ICONS = '<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">';

/* the networks' marks, drawn as single paths (simple shapes, one colour) */
const NET_ICON = {
  youtube: '<path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8zM10 15.2V8.8l5.2 3.2z"/>',
  instagram: '<path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.300zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.900a1.100 1.100 0 1 1-2.200 0 1.100 1.100 0 0 1 2.200 0zM21 8.200c-.1-1.500-.4-2.800-1.500-3.800S17.300 3 15.800 2.900C14.300 2.800 9.700 2.800 8.200 2.900 6.700 3 5.400 3.300 4.400 4.400S3 6.700 2.900 8.200c-.1 1.500-.1 6.100 0 7.600.1 1.500.4 2.800 1.500 3.800s2.300 1.400 3.800 1.500c1.500.1 6.100.1 7.600 0 1.500-.1 2.800-.4 3.800-1.500s1.400-2.300 1.500-3.800c.1-1.500.1-6.100 0-7.600zm-1.900 9.100a3 3 0 0 1-1.700 1.700c-1.200.5-4 .4-5.400.4s-4.200.1-5.400-.4a3 3 0 0 1-1.700-1.700c-.5-1.200-.4-4-.4-5.300s-.1-4.200.4-5.400a3 3 0 0 1 1.700-1.700c1.200-.5 4-.4 5.400-.4s4.200-.1 5.400.4a3 3 0 0 1 1.700 1.700c.5 1.200.4 4 .4 5.400s.1 4.100-.4 5.300z"/>',
  tiktok: '<path d="M16.600 2h-3.100v13.200a2.700 2.700 0 1 1-2.700-2.700c.3 0 .5 0 .8.100V9.400a5.900 5.900 0 1 0 5 5.800V8.500a7.300 7.300 0 0 0 4.200 1.300V6.700A4.200 4.200 0 0 1 16.600 2z"/>',
  facebook: '<path d="M13.600 21.900v-7.600h2.500l.4-3h-2.900V9.400c0-.9.200-1.500 1.500-1.500h1.500V5.200c-.3 0-1.200-.1-2.200-.1-2.200 0-3.800 1.400-3.800 3.900v2.300H8.100v3h2.500v7.600z"/>',
  x: '<path d="M17.700 3.500h3l-6.600 7.500 7.700 10.200h-6l-4.700-6.200-5.400 6.200h-3l7-8-7.400-9.700h6.200l4.200 5.600zm-1 15.900h1.700L7.500 5.200H5.700z"/>',
  threads: '<path d="M16.300 11.300c-.1 0-.2-.1-.3-.1-.2-3-1.800-4.700-4.600-4.700-1.700 0-3 .7-3.900 2l1.500 1c.6-1 1.600-1.200 2.400-1.200 1 0 1.700.3 2.100.800.3.4.500.9.600 1.600-.8-.1-1.600-.2-2.500-.1-2.500.1-4.100 1.600-4 3.600.1 1 .6 1.900 1.400 2.500.7.500 1.700.8 2.700.7 1.300-.1 2.400-.6 3.100-1.600.5-.7.900-1.600 1-2.800.6.4 1.100.900 1.300 1.500.5 1 .5 2.700-.9 4-1.200 1.200-2.600 1.700-4.800 1.700-2.400 0-4.200-.8-5.400-2.300C4.900 16.500 4.300 14.500 4.300 12c0-2.500.6-4.500 1.700-5.900 1.200-1.500 3-2.300 5.400-2.300s4.300.8 5.500 2.300c.6.700 1.100 1.700 1.400 2.800l1.700-.5c-.4-1.400-1-2.600-1.800-3.500C16.700 3 14.400 2 11.500 2s-5.200 1-6.700 2.900C3.400 6.600 2.700 9 2.700 12s.7 5.400 2.100 7.100C6.300 21 8.500 22 11.400 22c2.600 0 4.400-.7 5.900-2.200 2-2 1.900-4.400 1.300-5.900-.5-1.100-1.300-2-2.300-2.600zm-4.500 4.300c-1.100.1-2.200-.4-2.300-1.400 0-.8.500-1.600 2.200-1.700.2 0 .4 0 .6 0 .6 0 1.200.1 1.700.2-.2 2.400-1.300 2.800-2.200 2.900z"/>',
  bluesky: '<path d="M6.300 4.300c2.300 1.700 4.800 5.200 5.700 7.100.9-1.900 3.400-5.400 5.700-7.100C19.400 3 22 2.100 22 5.100c0 .6-.3 5-.5 5.700-.7 2.500-3.200 3.100-5.400 2.700 3.900.7 4.900 2.900 2.700 5.100-4.100 4.200-5.900-1.100-6.300-2.400-.1-.2-.1-.4-.5-.4s-.4.200-.5.400c-.4 1.300-2.200 6.600-6.300 2.400-2.200-2.200-1.200-4.400 2.700-5.100-2.200.4-4.700-.2-5.400-2.700C2.300 10.100 2 5.700 2 5.100c0-3 2.600-2.100 4.300-.8z"/>',
  pinterest: '<path d="M12 2a10 10 0 0 0-3.600 19.300c-.1-.8-.2-2 0-2.900l1.200-5s-.3-.6-.3-1.500c0-1.400.8-2.400 1.800-2.400.9 0 1.300.6 1.300 1.400 0 .9-.5 2.100-.8 3.300-.2 1 .5 1.800 1.500 1.800 1.800 0 3.100-1.900 3.100-4.600 0-2.400-1.700-4.100-4.200-4.100a4.300 4.300 0 0 0-4.500 4.300c0 .9.300 1.800.7 2.300.1.100.1.200.1.300l-.3 1.100c0 .2-.1.200-.3.100-1.300-.6-2-2.400-2-3.900 0-3.200 2.300-6.100 6.700-6.100 3.500 0 6.200 2.500 6.200 5.800 0 3.500-2.200 6.300-5.200 6.300-1 0-2-.5-2.300-1.200l-.6 2.400c-.2.900-.8 2-1.200 2.600A10 10 0 1 0 12 2z"/>',
};
const netIcon = n => '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="currentColor">' + (NET_ICON[n] || "") + "</svg>";

/* where to follow: only the accounts set in api/_social.js are shown */
function followRow(cls, from) {
  const live = SOCIAL.filter(s => s.url);
  if (!live.length) return "";
  return '<div class="rd-follow ' + (cls || "") + '"><p class="rd-follow-k">' + esc(FOLLOW_LINE) + '</p><div class="rd-nets">' +
    live.map(s => '<a class="rd-net" href="' + esc(s.url) + '" target="_blank" rel="me noopener" data-net="' + esc(s.net) + '" data-ev="follow"' + (from ? ' data-from="' + esc(from) + '"' : "") + '>' +
      netIcon(s.net) + "<span>" + esc(s.label) + "</span></a>").join("") + "</div></div>";
}

const SHELL_CSS = `
html{background:var(--d-bg,#131211);scroll-behavior:smooth;scroll-padding-top:84px}
body.rd{margin:0;padding:0 0 calc(40px + env(safe-area-inset-bottom));background:var(--d-bg,#131211);color:var(--d-text,#f5f1eb);min-height:100vh;overflow-x:clip}
[data-theme="light"] body.rd{background:var(--bg);color:var(--text)}
.rd .topbar{position:sticky;top:0;z-index:50;pointer-events:none}
.rd .tb-in{max-width:1080px}
.rd .tb-brand{text-decoration:none;display:inline-flex;align-items:center}
.rd .tb-name{display:inline!important}
@media (max-width:520px){.rd .tb-name{display:none!important}}
.rd-acts{display:flex;align-items:center;gap:8px;margin-left:auto;pointer-events:auto}
.rd-acts .u-chip,.rd-acts .u-cta{min-height:40px;padding:0 14px;font-size:13.5px!important;text-decoration:none;white-space:nowrap}
.rd-acts .u-cta{padding:0 16px}
.rd-crumbs{max-width:760px;margin:18px auto 14px;padding:0 var(--gutter,16px);display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;font:500 12.5px/1.3 Inter,system-ui,sans-serif;letter-spacing:.02em;color:var(--d-muted,#b0a595)}
[data-theme="light"] .rd-crumbs{color:var(--muted)}
.rd-crumbs a{color:inherit;text-decoration:none;border-bottom:1px solid transparent}
.rd-crumbs a:hover{color:var(--gold,#e8b87a);border-bottom-color:currentColor}
.rd-crumbs b{font-weight:500;color:var(--d-text,#f5f1eb);opacity:.9}
[data-theme="light"] .rd-crumbs b{color:var(--text)}
.rd-crumbs i{opacity:.45;font-style:normal}
.rd .sheet.rd-sheet{position:relative!important;inset:auto!important;top:auto!important;bottom:auto!important;left:auto!important;right:auto!important;transform:none!important;opacity:1!important;transition:none!important;
  display:block;width:min(760px,100%)!important;margin:0 auto;overflow:hidden;border-radius:28px;border:1px solid var(--border);box-shadow:0 30px 80px -40px rgba(0,0,0,.8)}
@media (max-width:759px){.rd .sheet.rd-sheet{border-radius:24px;border-left:0;border-right:0}}
.rd .rd-sheet .sheet-scroll{overflow:visible;flex:none}
.rd .rd-sheet .xp-body{max-height:none!important;overflow:visible}
.rd .rd-sheet .sheet-scroll .wsec{content-visibility:visible}
.rd .rd-sheet .xp-inner{padding-bottom:28px}
.rd .rd-sheet .links-row a{border:1px solid var(--border);background:var(--glass);border-radius:999px;padding:7px 13px;font:500 13px Inter,system-ui,sans-serif;color:var(--text);text-decoration:none}
.rd .rd-sheet .links-row a:hover{background:var(--text);color:var(--bg)}
.rd .rd-sheet .cite-b a.chip{text-decoration:none;display:inline-flex;align-items:center}
.rd-wrap{max-width:760px;margin:0 auto;padding:0 var(--gutter,16px)}
.rd-sec{margin-top:clamp(34px,6vw,56px)}
.rd-h{font:500 clamp(24px,3.4vw,32px)/1.1 var(--display,Newsreader,Georgia,serif);letter-spacing:-.015em;margin:0 0 6px;color:var(--d-text,#f5f1eb)}
[data-theme="light"] .rd-h{color:var(--text)}
.rd-k{font:600 11px/1.3 Inter,system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:var(--gold,#e8b87a);margin:0 0 10px}
[data-theme="light"] .rd-k{color:var(--accent-ink,var(--accent))}
.rd-p{font:400 15.5px/1.6 Inter,system-ui,sans-serif;color:var(--d-muted,#b0a595);margin:0 0 16px;max-width:60ch}
[data-theme="light"] .rd-p{color:var(--muted)}
.rd-act{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:18px}
.rd-act .u-cta,.rd-act .u-chip{text-decoration:none}
.rd-film{position:relative;display:grid;grid-template-columns:minmax(0,1fr);gap:0;border-radius:24px;overflow:hidden;isolation:isolate;text-decoration:none;color:#fff;
  background:linear-gradient(150deg,color-mix(in srgb,var(--c,#a87b4f) 46%,#1a1816),color-mix(in srgb,var(--c,#a87b4f) 10%,#0d0c0b));border:1px solid rgba(255,244,228,.1);box-shadow:0 30px 60px -34px rgba(0,0,0,.8);transition:transform .5s var(--u-ease,ease),box-shadow .4s}
.rd-film:hover{transform:translateY(-3px)}
.rd-film-pic{position:relative;aspect-ratio:16/9;background:#0d0c0b;overflow:hidden}
.rd-film-pic img{width:100%;height:100%;object-fit:cover;display:block}
.rd-film-pic iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.rd-film-play{position:absolute;left:50%;top:50%;width:68px;height:68px;margin:-34px 0 0 -34px;border-radius:50%;display:grid;place-items:center;background:rgba(19,18,17,.55);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);border:1px solid rgba(255,244,228,.28);box-shadow:inset 0 1px 0 rgba(255,255,255,.25);transition:transform .45s var(--u-spring,ease),background-color .3s}
.rd-film:hover .rd-film-play{transform:scale(1.08);background:rgba(232,184,122,.9);color:#1c1916}
.rd-film-play svg{width:22px;height:22px;margin-left:3px}
.rd-film-len{position:absolute;right:12px;bottom:12px;background:rgba(19,18,17,.78);color:#f5f1eb;font:600 11.5px Inter,system-ui,sans-serif;padding:4px 8px;border-radius:8px;letter-spacing:.02em}
.rd-film-pic--mark{background:radial-gradient(120% 90% at 50% 100%,color-mix(in srgb,var(--c) 55%,#131211),#131211 70%)}
.rd-film-pic--mark::after{content:"";position:absolute;left:50%;bottom:-46%;width:88%;aspect-ratio:1;transform:translateX(-50%);border-radius:50%;border:1px solid rgba(243,211,164,.35);box-shadow:0 0 0 34px rgba(243,211,164,.05),0 0 0 80px rgba(243,211,164,.035)}
.rd-film--short.is-playing{grid-template-columns:minmax(0,1fr)}
.rd-film--short.is-playing .rd-film-pic{aspect-ratio:9/16;width:min(100%,calc(82vh * .5625));margin:0 auto}
.rd-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.rd-room .page{animation:none;padding-top:8px}
/* the scroll stories keep their text here; the moving scene stays in the guide */
.rd-room .sy-stage,.rd-room .gz-cue{display:none}
.rd-room .sy-in{display:block;max-width:760px;margin:0 auto;padding:0 20px}
.rd-room .sy-intro{min-height:0;padding:36px 0 12px;display:block}
.rd-room .sy-steps .sy-st,.rd-room .sy-steps .sy-st:last-child{min-height:0;padding:26px 0}
.rd-room .sy-st .gz-card>*{opacity:1!important;transform:none!important}
.rd-room a:has(>*),.rd-room a:has(>*) *{text-decoration:none}
.rd-room .gl-e[hidden]{display:none}
.rd-films{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:16px;align-items:stretch}
.rd-films .rd-film{grid-template-columns:minmax(0,1fr)!important;align-content:start}
.rd-films .rd-film .rd-film-tx{padding:16px 18px 20px}
.rd-films .rd-film-t{font-size:20px}
.rd .rd-sec{margin-top:clamp(38px,6vw,60px)}
.rd .rd-post .sh-v{margin:14px 0 20px}
.rd .rd-post a{color:var(--accent-ink,var(--c));text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;overflow-wrap:anywhere}
.rd-on{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:14px}
.rd-on>span{flex-basis:100%;font:500 13px/1.4 Inter,system-ui,sans-serif;color:var(--d-muted,#b0a595)}
[data-theme="light"] .rd-on>span{color:var(--muted)}
.rd-film-tx{padding:18px 20px 20px}
.rd-film-tx .rd-k{color:var(--gold-2,#f3d3a4)!important;margin-bottom:8px}
.rd-film-t{font:500 clamp(20px,2.8vw,26px)/1.15 var(--display,Newsreader,Georgia,serif);letter-spacing:-.012em;margin:0 0 8px;color:#fff}
.rd-film-s{font:400 14.5px/1.55 Inter,system-ui,sans-serif;color:rgba(255,255,255,.78);margin:0}
button.rd-film{width:100%;text-align:left;cursor:pointer;font:inherit;padding:0}
@media (min-width:700px){.rd-film--wide{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:center}.rd-film--wide .rd-film-tx{padding:24px 26px}}
.rd-more{display:grid;gap:10px;margin-top:12px}
.rd-more a{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;text-decoration:none;color:var(--d-text,#f5f1eb);background:var(--lg-tint);border:1px solid var(--lg-line);box-shadow:var(--lg-hi);transition:background-color .25s,transform .45s var(--u-spring,ease)}
.rd-more a:hover{background:var(--lg-tint-hover);transform:translateX(2px)}
[data-theme="light"] .rd-more a{color:var(--text)}
.rd-more b{font:500 15px/1.3 var(--display,Newsreader,Georgia,serif);flex:1;min-width:0}
.rd-more small{font:500 11.5px/1 Inter,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--d-muted,#b0a595);white-space:nowrap}
@media (max-width:599px){.rd-more small{white-space:normal;line-height:1.35;max-width:45%;text-align:right}}
[data-theme="light"] .rd-more small{color:var(--muted)}
.rd-more .rd-pl{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--lg-tint-hover);color:var(--gold,#e8b87a)}
[data-theme="light"] .rd-more .rd-pl{color:var(--accent-ink,var(--accent))}
[data-theme="light"] .inshort-h{color:var(--accent-ink,var(--accent))}
[data-theme="light"] .wx-src{opacity:1}
.wcall b{color:color-mix(in srgb,var(--teal) 86%,var(--text))}
.rd-more .rd-pl svg{width:11px;height:11px;margin-left:2px}
.rd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr));gap:12px;margin-top:16px}
.rd-card{position:relative;display:flex;flex-direction:column;justify-content:flex-end;min-height:150px;padding:16px 16px 15px;border-radius:20px;overflow:hidden;isolation:isolate;text-decoration:none;color:#fff;
  background:linear-gradient(155deg,color-mix(in srgb,var(--c,#a87b4f) 52%,#1b1917),color-mix(in srgb,var(--c,#a87b4f) 12%,#0f0e0d));border:1px solid rgba(255,244,228,.08);transition:transform .5s var(--u-ease,ease),box-shadow .4s}
.rd-card:hover{transform:translateY(-3px);box-shadow:0 26px 50px -30px rgba(0,0,0,.8)}
.rd-card-bg{position:absolute;inset:0;z-index:-2;background-size:cover;background-position:center;opacity:0;transition:opacity .8s,transform 1.2s var(--u-ease,ease)}
.rd-card-bg.is-on{opacity:.62}
.rd-card:hover .rd-card-bg.is-on{transform:scale(1.05)}
.rd-card::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(10,9,8,0) 10%,rgba(10,9,8,.6) 60%,rgba(10,9,8,.88))}
.rd-card small{font:600 10.5px/1.3 Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.72);margin-bottom:6px}
.rd-card b{font:500 18.5px/1.18 var(--display,Newsreader,Georgia,serif);letter-spacing:-.01em}
.rd-card span{font:400 12.5px/1.4 Inter,system-ui,sans-serif;color:rgba(255,255,255,.72);margin-top:6px}
.rd-card em{align-self:flex-start;font:600 10.5px/1 Inter,system-ui,sans-serif;font-style:normal;letter-spacing:.06em;text-transform:uppercase;padding:5px 9px;border-radius:999px;background:rgba(19,18,17,.5);border:1px solid rgba(255,244,228,.18);margin-bottom:auto;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.rd-card--big{min-height:clamp(200px,26vw,260px);padding:22px}
.rd-card--big b{font-size:clamp(22px,3vw,28px)}
.rd-pair{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px;margin-top:16px}
.rd-follow{margin-top:8px}
.rd-follow-k{font:400 15px/1.55 Inter,system-ui,sans-serif;color:var(--d-muted,#b0a595);margin:0 0 14px;max-width:56ch}
[data-theme="light"] .rd-follow-k{color:var(--muted)}
.rd-nets{display:flex;flex-wrap:wrap;gap:8px}
.rd-net{display:inline-flex;align-items:center;gap:9px;min-height:44px;padding:0 16px 0 13px;border-radius:999px;text-decoration:none;font:500 14px/1 Inter,system-ui,sans-serif;color:var(--d-text,#f5f1eb);background:var(--lg-tint);border:1px solid var(--lg-line);box-shadow:var(--lg-hi);transition:transform .45s var(--u-spring,ease),background-color .25s,color .2s,border-color .25s}
[data-theme="light"] .rd-net{color:var(--text)}
.rd-net:hover{background:var(--gold,#e8b87a);border-color:transparent;color:#1c1916;transform:translateY(-2px)}
.rd-net:active{transform:scale(.95)}
.rd-net svg{flex:none}
.rd-hero{max-width:1080px;margin:0 auto;padding:clamp(26px,6vw,64px) var(--gutter,16px) 0}
.rd-hero h1{font:500 clamp(40px,7.4vw,84px)/.98 var(--display,Newsreader,Georgia,serif);letter-spacing:-.03em;margin:0 0 16px;color:var(--d-text,#f5f1eb);max-width:16ch;text-wrap:balance}
[data-theme="light"] .rd-hero h1{color:var(--text)}
.rd-hero .rd-p{font-size:clamp(16px,1.6vw,19px);max-width:56ch}
.rd-wide{max-width:1080px;margin:0 auto;padding:0 var(--gutter,16px)}
.rd-list{list-style:none;margin:16px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px}
.rd-list>li{display:contents}
.rd-post{max-width:760px;margin:0 auto;padding:clamp(22px,4vw,40px) clamp(18px,4vw,36px) 30px}
.rd-post h1{font:700 clamp(30px,5.4vw,46px)/1.04 var(--display,Newsreader,Georgia,serif);letter-spacing:-.025em;margin:8px 0 12px;color:var(--text)}
.rd-post .rd-dek{font:500 clamp(17px,2.2vw,20px)/1.45 var(--display,Newsreader,Georgia,serif);color:var(--ink-soft,var(--text));margin:0 0 18px}
.rd-post p{font-size:16.5px;line-height:1.72;color:var(--ink-soft,var(--text));margin:0 0 16px;max-width:68ch}
.rd-post h2{font:700 clamp(21px,3vw,25px)/1.15 var(--display,Newsreader,Georgia,serif);letter-spacing:-.01em;margin:28px 0 10px;color:var(--text)}
.rd-post .sh-k{margin-bottom:0}
.rd-post .rd-src{font-size:13.5px;line-height:1.6;color:var(--muted);border-top:1px solid var(--border);margin-top:26px;padding-top:16px}
.rd-post .rd-src a{color:var(--accent-ink,var(--accent))}
.rd-post figure{margin:0 0 20px}
.rd-post .rd-note{font-size:13px;line-height:1.55;color:var(--muted);background:var(--pill);border-radius:14px;padding:12px 14px;margin:20px 0 0}
.rd-post ol,.rd-post ul{padding-left:20px;margin:0 0 16px;color:var(--ink-soft,var(--text));font-size:15.5px;line-height:1.65}
.rd-post li{margin-bottom:8px}
.rd-post .rd-box{background:var(--pill);border-radius:16px;padding:14px 16px;margin:0 0 14px}
.rd-post .rd-box b{display:block;font:600 11px/1.3 Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--accent-ink,var(--accent));margin-bottom:6px}
.rd-post .rd-box p{margin:0;font-size:15px}
.rd-foot{max-width:760px;margin:0 auto}
.rd-foot .footer a.ft-brand{text-decoration:none}
.rd-toast{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));transform:translate(-50%,20px);opacity:0;pointer-events:none;z-index:80;padding:11px 18px;border-radius:999px;font:500 14px/1 Inter,system-ui,sans-serif;color:var(--d-text,#f5f1eb);background:var(--lg-bg-strong);-webkit-backdrop-filter:var(--lg-blur);backdrop-filter:var(--lg-blur);border:1px solid var(--lg-line);box-shadow:var(--lg-hi),var(--lg-drop);transition:opacity .3s,transform .5s var(--u-spring,ease)}
.rd-toast.is-on{opacity:1;transform:translate(-50%,0)}
.rd-skip{position:absolute;left:-999px;top:8px;z-index:90;background:#f5f1eb;color:#131211;padding:9px 14px;border-radius:12px;font:500 14px Inter,system-ui,sans-serif}
.rd-skip:focus{left:12px}
@media (prefers-reduced-motion:reduce){.rd *{transition:none!important;animation:none!important}html{scroll-behavior:auto}}
`;

/* what the reader's page needs of the site's script: the photographs (same licence check), the step-through
   drawings, section jumps, flip cards, share, copy, and the visit counter. No cookies, nothing stored. */
const SHELL_JS = `(function(){"use strict";
var d=document,$=function(s,r){return (r||d).querySelector(s)},$$=function(s,r){return [].slice.call((r||d).querySelectorAll(s))};
var RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}
function toast(t){var b=$("#rd-toast");if(!b)return;b.textContent=t;b.classList.add("is-on");clearTimeout(b.__t);b.__t=setTimeout(function(){b.classList.remove("is-on")},2200)}
/* photographs from Wikimedia Commons: shown only when the licence is open, with the author and the licence */
var API="https://commons.wikimedia.org/w/api.php";
function commons(ts,w){var u=API+"?action=query&format=json&origin=*&prop=imageinfo&iiprop=url|extmetadata&iiextmetadatafilter=Artist|LicenseShortName&iiurlwidth="+w+"&titles="+encodeURIComponent(ts.map(function(t){return "File:"+t}).join("|"));
 return fetch(u,{mode:"cors"}).then(function(r){return r.json()}).then(function(j){var out={},norm={};((j.query&&j.query.normalized)||[]).forEach(function(n){norm[n.to]=n.from});var pg=(j.query&&j.query.pages)||{};
  Object.keys(pg).forEach(function(k){var p=pg[k],i=p.imageinfo&&p.imageinfo[0];if(!i)return;var m=i.extmetadata||{},lic=(m.LicenseShortName&&m.LicenseShortName.value)||"";
   if(!/^(CC|CC0|Public domain|PD|GFDL|FAL|No restrictions|Attribution)/i.test(lic))return;
   var art=((m.Artist&&m.Artist.value)||"").replace(/<[^>]+>/g,"").replace(/\\s+/g," ").trim(),rec={src:i.thumburl||i.url,lic:lic,art:art,page:i.descriptionurl||""};
   out[(norm[p.title]||p.title).replace(/^File:/,"")]=rec;out[p.title.replace(/^File:/,"")]=rec});return out})}
function photos(){if(!window.fetch)return;
 var figs=$$("figure.photo[data-img]"),bgs=$$("[data-bg-img]"),ts=[];
 figs.concat(bgs).forEach(function(e){var t=e.getAttribute("data-img")||e.getAttribute("data-bg-img");if(t&&ts.indexOf(t)<0)ts.push(t)});
 if(!ts.length)return;
 for(var i=0;i<ts.length;i+=40)(function(c){commons(c,960).then(function(map){
  figs.forEach(function(f){var r=map[f.getAttribute("data-img")];if(!r||f.__done)return;f.__done=1;var im=new Image();im.alt=f.getAttribute("data-cap")||"";im.decoding="async";im.onload=function(){im.classList.add("is-on")};im.src=r.src;f.insertBefore(im,f.firstChild);
   var cap=$("figcaption",f);if(cap)cap.innerHTML=esc(f.getAttribute("data-cap")||"")+". "+(r.page?'<a href="'+esc(r.page)+'" target="_blank" rel="noopener">':"")+esc((r.art||"Wikimedia Commons").slice(0,60))+", "+esc(r.lic)+(r.page?"</a>":"");f.hidden=false});
  bgs.forEach(function(b){var r=map[b.getAttribute("data-bg-img")];if(!r||b.__done)return;b.__done=1;var im=new Image();im.onload=function(){b.style.backgroundImage='url("'+r.src.replace(/"/g,"%22")+'")';b.classList.add("is-on")};im.src=r.src;
   var a=b.parentNode;if(a&&a.setAttribute)a.setAttribute("title","Photo: "+(r.art||"Wikimedia Commons").slice(0,60)+", "+r.lic)});
 }).catch(function(){})})(ts.slice(i,i+40))}
/* step-through drawings (the same rules as the site: an element with data-s="k" appears at step k) */
function setStep(f,k){var n=+f.getAttribute("data-n")||0;if(!n)return;k=Math.max(1,Math.min(n,k));f.__k=k;
 $$("[data-s]",f).forEach(function(e){e.classList.toggle("on",+e.getAttribute("data-s")<=k)});
 $$("[data-only]",f).forEach(function(e){e.classList.toggle("on",+e.getAttribute("data-only")===k)});
 $$(".wx-dot",f).forEach(function(b){var dk=+b.getAttribute("data-k");b.setAttribute("aria-pressed",String(dk===k));b.classList.toggle("done",dk<k)});
 var cap=$(".wx-stepcap",f),li=$$(".wx-steplist li",f)[k-1];if(cap&&li)cap.innerHTML="<b>Step "+k+" of "+n+".</b> "+esc(li.textContent);
 var pv=$('[data-a="prev"]',f),nx=$('[data-a="next"]',f);if(pv)pv.disabled=k<=1;if(nx)nx.disabled=k>=n}
function stop(f){if(f.__t){clearInterval(f.__t);f.__t=null}var p=$(".wx-play",f);if(p)p.textContent=f.__k>=(+f.getAttribute("data-n"))?"Replay":"Play"}
function play(f){stop(f);var n=+f.getAttribute("data-n");if(f.__k>=n)setStep(f,1);var p=$(".wx-play",f);if(p)p.textContent="Pause";f.__t=setInterval(function(){if(f.__k>=n){stop(f);return}setStep(f,f.__k+1)},2600)}
$$(".wx--steps").forEach(function(f){setStep(f,1)});
function reveal(e){e.classList.add("is-in");if(e.classList.contains("wx--steps")&&!e.__played&&!RM){e.__played=1;setTimeout(function(){if(!e.__t&&e.__k===1)play(e)},700)}}
var SEL=".wx,.ctrs,.wtl,.wbars,.wverd,.wstand,.meter,.lab-card";
if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){reveal(en.target);io.unobserve(en.target)}})},{rootMargin:"0px 0px -10% 0px",threshold:.15});$$(SEL).forEach(function(e){io.observe(e)})}else $$(SEL).forEach(reveal);
/* the guide's own buttons, inside a room drawn as a page */
var GO=__GO__,KP={"case":"case",marvel:"wonder",person:"person",age:"age",le:"earth",book:"witness",faith:"faith"};
window.go=function(v){location.href=GO[v]||"/#"+v};window.openItem=function(v,id){var m=/^([a-z]+)-(.+)$/.exec(id);location.href=m&&KP[m[1]]?"/"+KP[m[1]]+"/"+m[2]:"/#"+v+"/"+id};
function jump(e){if(e)e.scrollIntoView({behavior:RM?"auto":"smooth",block:"start"});return !!e}
window.gdThread=function(t){if(!jump(d.getElementById("thread-"+t)))location.href="/read/threads#thread-"+t};window.gdJump=function(id){jump(d.getElementById(id))};
var RD=$(".rd-room");if(RD){
 RD.addEventListener("click",function(e){var t=e.target.closest&&e.target.closest(".gd-sp,[data-gd-open],[data-read],[data-fix]");if(!t)return;
  if(t.classList.contains("gd-sp"))jump($$(".gd-ch",RD)[$$(".gd-sp",RD).indexOf(t)]);
  else if(t.hasAttribute("data-gd-open")){var o=t.getAttribute("data-gd-open").split("|");openItem(o[0],o[1])}
  else if(t.hasAttribute("data-read"))location.href=t.getAttribute("data-read")==="read-1"?"/read/the-deluge-horizon":"/read/monumental-aftermath";
  else location.href="/#corrections"});
 RD.addEventListener("keydown",function(e){var t=e.target;if((e.key==="Enter"||e.key===" ")&&t.classList&&t.classList.contains("gd-dot")){e.preventDefault();t.dispatchEvent(new MouseEvent("click",{bubbles:true}))}});
 var gq=$("#gl-q");if(gq)gq.addEventListener("input",function(){var q=gq.value.trim().toLowerCase();$$(".gl-e",RD).forEach(function(x){x.hidden=!!q&&x.textContent.toLowerCase().indexOf(q)<0})})}
window.flip=function(id,b){var f=d.getElementById(id);if(!f)return;var on=!f.classList.contains("flipped");f.classList.toggle("flipped",on);b.setAttribute("aria-pressed",String(on));b.textContent=on?"Flip back":"Flip it"};
function copy(t,done){function fb(){var a=d.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.position="fixed";a.style.opacity="0";d.body.appendChild(a);a.select();try{d.execCommand("copy")}catch(e){}d.body.removeChild(a);done()}
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,fb);else fb()}
var CANON=(($('link[rel="canonical"]')||{}).href)||location.href.split("#")[0].split("?")[0];
d.addEventListener("click",function(e){var t=e.target;if(!t.closest)return;
 var b=t.closest(".wx-ctl button");if(b){var f=b.closest(".wx");if(!f)return;var a=b.getAttribute("data-a");if(a==="play"){if(f.__t)stop(f);else play(f);return}stop(f);if(a==="prev")setStep(f,f.__k-1);else if(a==="next")setStep(f,f.__k+1);else if(b.classList.contains("wx-dot"))setStep(f,+b.getAttribute("data-k"));stop(f);return}
 var g=t.closest(".wtoc-i");if(g){var s=d.getElementById(g.getAttribute("data-go"));if(s){try{s.scrollIntoView({behavior:RM?"auto":"smooth",block:"start"})}catch(x){s.scrollIntoView()}}return}
 var c=t.closest("[data-cite-copy],[data-cite-link]");if(c){var box=c.closest(".rc-cite"),tx=c.hasAttribute("data-cite-link")?CANON:(box?$(".cite-t",box).textContent.replace(/\\s+/g," ").trim():CANON),was=c.textContent;copy(tx,function(){c.textContent="Copied";setTimeout(function(){c.textContent=was},1500)});return}
 var sh=t.closest("[data-share]");if(sh){e.preventDefault();var data={title:d.title,text:sh.getAttribute("data-share")||d.title,url:CANON};
  if(navigator.share){navigator.share(data).catch(function(){})}else copy(CANON,function(){toast("Link copied")});return}
 var yt=t.closest("[data-yt]");if(yt){e.preventDefault();var v=yt.getAttribute("data-yt"),nx=d.createElement("div");nx.className=yt.className+" is-playing";nx.setAttribute("style",yt.getAttribute("style")||"");nx.innerHTML=yt.innerHTML;
  var fr=d.createElement("iframe");fr.title=yt.getAttribute("data-title")||"Film";fr.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";fr.allowFullscreen=true;fr.referrerPolicy="strict-origin-when-cross-origin";fr.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(v)+"?autoplay=1&rel=0&playsinline=1";
  var bx=$(".rd-film-pic",nx);bx.innerHTML="";bx.appendChild(fr);yt.parentNode.replaceChild(nx,yt);fr.focus();return}
});
/* the bar turns solid once the page scrolls */
var tb=$("#topbar");if(tb){var on=function(){tb.classList.toggle("is-stuck",window.scrollY>8)};on();window.addEventListener("scroll",on,{passive:true})}
photos();
/* visit counter: the same one as the site (see /privacy.html). No cookies, nothing stored on this device. */
try{if(/^https?:$/.test(location.protocol)&&/(^|\\.)residualcontinuum\\.com$/.test(location.hostname)&&!(navigator.globalPrivacyControl||navigator.doNotTrack==="1"||window.doNotTrack==="1")){
 var q=new URLSearchParams(location.search),src=q.get("utm_source")||q.get("from")||"",vis=0,tot=0,eng=0,since=d.visibilityState==="visible"?Date.now():0;
 var send=function(o){try{var b=JSON.stringify(o);if(navigator.sendBeacon&&navigator.sendBeacon("/api/hit",b))return;fetch("/api/hit",{method:"POST",body:b,keepalive:true,credentials:"same-origin"}).catch(function(){})}catch(e){}};
 send({t:"v",r:location.pathname.replace(/^\\/+/,"").slice(0,80),f:1,ref:d.referrer,src:src});
 var leave=function(){if(since){vis+=Date.now()-since;since=0}var s=Math.round(vis/1000);if(s<1)return;vis=0;tot+=s;var e2=(!eng&&tot>=30)?1:0;if(e2)eng=1;send({t:"l",s:s,e:e2})};
 d.addEventListener("visibilitychange",function(){if(d.visibilityState==="visible")since=Date.now();else leave()});window.addEventListener("pagehide",leave);
 if(src&&history.replaceState){q.delete("from");q.delete("utm_source");q.delete("utm_medium");q.delete("utm_campaign");var qs=q.toString();history.replaceState(null,"",location.pathname+(qs?"?"+qs:"")+location.hash)}
}}catch(e){}
})();`;

function shell(o) {
  const S = site();
  const title = o.title, desc = clip(o.desc || "", 300), url = ORIGIN + o.path;
  const img = o.image || ogImage("default") || ORIGIN + "/og/default.jpg";
  const own = img.startsWith(ORIGIN + "/og/");
  const head = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    "<title>" + esc(title) + "</title>",
    '<meta name="description" content="' + esc(desc) + '">',
    '<link rel="canonical" href="' + esc(url) + '">',
    o.noindex ? '<meta name="robots" content="noindex,follow">' : '<meta name="robots" content="max-image-preview:large,max-snippet:-1,max-video-preview:-1">',
    '<meta name="theme-color" content="#131211">',
    '<meta property="og:site_name" content="' + NAME + '">',
    '<meta property="og:type" content="' + (o.type || "article") + '">',
    '<meta property="og:title" content="' + esc(o.ogTitle || title) + '">',
    '<meta property="og:description" content="' + esc(clip(o.ogDesc || desc, 200)) + '">',
    '<meta property="og:url" content="' + esc(url) + '">',
    '<meta property="og:locale" content="en_US">',
    '<meta property="og:image" content="' + esc(img) + '">',
    own ? '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' : "",
    '<meta property="og:image:alt" content="' + esc(o.imageAlt || o.ogTitle || title) + '">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + esc(clip(o.ogTitle || title, 70)) + '">',
    '<meta name="twitter:description" content="' + esc(clip(o.ogDesc || desc, 200)) + '">',
    '<meta name="twitter:image" content="' + esc(img) + '">',
    o.head || "",
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preconnect" href="https://commons.wikimedia.org" crossorigin><link rel="preconnect" href="https://upload.wikimedia.org">',
    '<link rel="preload" as="style" href="' + FONTS + '"><link href="' + FONTS + '" rel="stylesheet" media="print" onload="this.media=\'all\'"><noscript><link href="' + FONTS + '" rel="stylesheet"></noscript>',
    ICONS,
    '<link rel="manifest" href="/manifest.json">',
    '<link rel="alternate" type="application/rss+xml" title="' + NAME + ': the daily discovery" href="/daily/feed.xml">',
    '<script>(function(d){try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("mo")}catch(e){}try{var t=localStorage.getItem("rc-theme")||"dark";d.setAttribute("data-theme",t)}catch(e){}})(document.documentElement)</script>',
    '<link rel="stylesheet" href="/rc-' + S.cssHash + '.css">',
    "<style>" + SHELL_CSS.replace(/\n\s*/g, "") + "</style>",
    (o.ld || []).map(jsonld).join(""),
  ].filter(Boolean).join("\n");
  const crumbs = (o.crumbs || []).length ? '<nav class="rd-crumbs" aria-label="You are here"><a href="/">Home</a>' +
    o.crumbs.map(c => "<i aria-hidden=\"true\">/</i>" + (c[1] ? '<a href="' + esc(c[1]) + '">' + esc(c[0]) + "</a>" : "<b>" + esc(c[0]) + "</b>")).join("") + "</nav>" : "";
  const guide = o.guide || "/";
  return "<!DOCTYPE html>\n<html lang=\"en\" data-theme=\"dark\">\n<head>\n" + head + "\n</head>\n<body class=\"rd\">\n" +
    '<a class="rd-skip" href="#main">Skip to the page</a>' + S.sprite +
    '<header class="topbar" id="topbar"><div class="tb-in"><a class="tb-brand" href="/" aria-label="' + NAME + ', home"><span class="tb-mark" aria-hidden="true">' + MARK("rcm-h") + '</span><span class="tb-name">' + NAME + "</span></a>" +
    '<div class="rd-acts"><button type="button" class="u-chip" data-share="' + esc(o.shareText || o.ogTitle || title) + '"><svg class="i" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4M8 7.500l4-4 4 4M5 12.500V19a1.500 1.500 0 0 0 1.500 1.500h11A1.500 1.500 0 0 0 19 19v-6.500"/></svg>Share</button>' +
    '<a class="u-cta" href="' + esc(guide) + '">' + esc(o.guideLabel || "Open the guide") + "</a></div></div></header>\n" +
    '<main id="main" tabindex="-1">' + crumbs + o.body + "</main>\n" +
    '<div class="rd-foot"><div class="footer"><a class="ft-brand" href="/">' + MARK("rcm-f").replace('class="rc-mark"', 'class="rc-mark ft-mark"') + "<span>" + NAME + "</span></a>Coherence is the measure, not final demonstration.<span class=\"ft-tag\">Weigh it yourself.</span>" +
    '<a class="ft-fix" href="/">The full guide</a><a class="ft-fix" href="/films">Films</a><a class="ft-fix" href="/daily">Daily discovery</a><a class="ft-fix" href="/about">About</a><a class="ft-fix" href="/#corrections">Corrections</a><a class="ft-fix" href="/privacy.html">Privacy</a><a class="ft-fix" href="/terms.html">Terms</a><a class="ft-fix" href="https://busier.ca">Website by Busier.ca</a></div></div>\n' +
    '<div class="rd-toast" id="rd-toast" role="status" aria-live="polite"></div>\n<script>' + SHELL_JS.replace("__GO__", () => JSON.stringify(Object.fromEntries(Object.keys(site().views).map(v => [v, viewPath(v)])))) + "</script>\n</body>\n</html>\n";
}

/* --------------------------------------------------------------- one card */
function cardHtml(c, big) {
  const S = site(), K = KINDS[c.kind];
  const v = ratedOf(c.id) ? (c.on || "The claim:") + " " + ratedOf(c.id) : "";
  return '<a class="rd-card' + (big ? " rd-card--big" : "") + '" href="' + c.path + '" style="--c:var(' + c.c + ')">' +
    (c.img ? '<i class="rd-card-bg" data-bg-img="' + esc(c.img) + '" aria-hidden="true"></i>' : "") +
    (v ? "<em>" + esc(v) + "</em>" : "") + "<small>" + esc(K.one + (c.k ? " · " + c.k : "")) + "</small><b>" + esc(c.t) + "</b>" +
    (big && c.s ? "<span>" + esc(clip(c.s, 150)) + "</span>" : "") + "</a>";
}
const PLAY = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 1l9 5-9 5z" fill="currentColor"/></svg>';
function filmCard(f, opts = {}) {
  const w = ytOf(f), long = f.kind === "long" ? f : (f.long ? films().by[f.long] : null);
  const pic = long && has("images/watch/" + long.id + ".webp") ? "/images/watch/" + long.id + ".webp" : "";
  const len = (w && w.len) || "", title = f.yt_title || f.title, kick = f.kind === "long" ? "The film · " + (len ? len + " · " : "") + f.series : "Short film · " + f.series;
  const tx = '<span class="rd-film-tx"><span class="rd-k" style="display:block">' + esc(kick) + '</span><span class="rd-film-t" style="display:block">' + esc(title) + '</span><span class="rd-film-s" style="display:block">' + esc(clip(f.hook && f.kind !== "long" ? f.hook + " " + (f.claim || "") : text(String(f.caption || "").split("\n")[0]), 190)) + "</span></span>";
  const picHtml = '<span class="rd-film-pic' + (pic ? "" : " rd-film-pic--mark") + '">' + (pic ? '<img src="' + pic + '" alt="" width="640" height="360" loading="lazy" decoding="async">' : "") + '<span class="rd-film-play">' + PLAY + "</span>" + (len ? '<span class="rd-film-len">' + esc(len) + "</span>" : "") + "</span>";
  const cls = "rd-film rd-film--wide" + (f.kind === "long" ? "" : " rd-film--short"), st = '" style="--c:var(' + (opts.c || "--accent") + ')">';
  if (w && opts.play) return '<button type="button" class="' + cls + '" data-yt="' + esc(w.vid) + '" data-title="' + esc(title) + st + picHtml + tx + "</button>";
  return '<a class="' + cls + '" href="' + filmPath(f) + st + picHtml + tx + "</a>";
}
/* the same film where its reader already is */
function onNets(f) {
  const o = outOf(f), w = ytOf(f), links = { ...((o && o.links) || {}) };
  if (w && !links.youtube) links.youtube = "https://www.youtube.com/watch?v=" + w.vid;
  if (!w) delete links.youtube;
  const l = SOCIAL.filter(s => links[s.net]); if (!l.length) return "";
  return '<div class="rd-on"><span>Like it, save it, argue with it on</span>' + l.map(s => '<a class="rd-net" href="' + esc(links[s.net]) + '" target="_blank" rel="noopener">' + netIcon(s.net) + "<span>" + esc(s.label) + "</span></a>").join("") + "</div>";
}

/* ============================================================ a story page */
function storyPage(kind, slug) {
  const S = site(), K = KINDS[kind], id = K.pre + slug, c = S.cards[id];
  if (!c) return null;
  let b = bodyOf(id); if (!b) return null;
  const url = ORIGIN + c.path, view = S.views[K.view] || {};
  const title = titleOf(id);
  const sum = sumOf(id);
  const claim = claimOf(id);
  const q = text((/<p class="v4-q">([\s\S]*?)<\/p>/.exec(b) || [])[1]);
  const verdict = ratedOf(id), short = shortOf(id);
  const upd = /\(updated (\d{1,2}) ([A-Z][a-z]+) (\d{4})\)/.exec(b);
  const modified = upd && MONTHS.indexOf(upd[2]) >= 0 ? upd[3] + "-" + String(MONTHS.indexOf(upd[2]) + 1).padStart(2, "0") + "-" + upd[1].padStart(2, "0") : "";
  /* the same body the story sheet shows, with its links turned into addresses */
  b = b.replace(/<h2 class="sh-t"([^>]*)>([\s\S]*?)<\/h2>/, '<h1 class="sh-t"$1>$2</h1>')
    .replace(/<button type="button" onclick="openItem\('([a-z]+)','([a-z0-9-]+)'\)">([\s\S]*?)<\/button>/g, (m, v, to, inner) => S.cards[to] ? '<a href="' + S.cards[to].path + '">' + inner + "</a>" : '<a href="/#' + v + "/" + to + '">' + inner + "</a>")
    .replace(/<a href="#([a-z]+)" onclick="go\('[a-z]+'\);return false;">/g, '<a href="/#$1">')
    .replace(/<span class="cite-u">[^<]*<\/span>/g, '<span class="cite-u">' + esc(url) + "</span>")
    .replace(/<button type="button" class="chip" data-fix>[^<]*<\/button>/g, '<a class="chip" href="/#' + K.view + "/" + id + '">Report an error</a>');
  const fl = filmsOfStory(id).filter(isOut), main = mainFilm(id);
  const peers = S.byKind[kind], i = peers.indexOf(id), prev = S.cards[peers[i - 1]], next = S.cards[peers[i + 1]] || S.cards[peers[0]];
  /* three more from the same room, spread out so the links between stories reach every one of them */
  const more = []; for (let k = 1; more.length < 3 && k < peers.length; k++) { const x = S.cards[peers[(i + k * 7 + 3) % peers.length]]; if (x && x !== c && x !== next && x !== prev && !more.includes(x)) more.push(x); }
  const shareText = verdict ? title + ". " + (c.on || "The claim:") + " " + verdict.toLowerCase() + "." : title;
  const filmSec = main ? '<section class="rd-sec rd-wrap" id="film" aria-labelledby="rd-film-h"><p class="rd-k">Watch</p><h2 class="rd-h" id="rd-film-h">' + (main.kind === "long" ? "The film of this story" : "This story on film") + "</h2>" +
    filmCard(main, { c: c.c, play: true }) + onNets(main) +
    (fl.length > 1 ? '<div class="rd-more">' + fl.filter(f => f !== main).slice(0, 4).map(f => '<a href="' + filmPath(f) + '"><span class="rd-pl">' + PLAY + "</span><b>" + esc(f.title) + "</b><small>" + (f.kind === "long" ? "Film" : "Short") + "</small></a>").join("") + "</div>" : "") + "</section>" : "";
  const body = '<article class="sheet is-open rd-sheet" style="--c:var(' + c.c + ')" aria-labelledby="' + id + '-st"><div class="sheet-scroll"><div class="xp-body" id="' + id + '-b">' + b + "</div></div></article>" +
    filmSec +
    '<section class="rd-sec rd-wrap" aria-labelledby="rd-go-h"><p class="rd-k">Keep going</p><h2 class="rd-h" id="rd-go-h">' + (kind === "age" || kind === "earth" ? "What came next" : "The next " + K.one.toLowerCase()) + "</h2>" +
    '<div class="rd-pair">' + (next ? cardHtml(next, true) : "") + "</div>" +
    '<div class="rd-grid">' + more.map(x => cardHtml(x)).join("") + "</div>" +
    '<div class="rd-act"><a class="u-cta" href="/#' + K.view + "/" + id + '">Open this in the full guide</a><a class="u-chip" href="/' + K.room + '">All ' + esc(K.many.toLowerCase()) + '</a><button type="button" class="u-chip" data-share="' + esc(shareText) + '">Share this page</button></div></section>' +
    '<section class="rd-sec rd-wrap" aria-labelledby="rd-fo-h"><p class="rd-k">Follow</p><h2 class="rd-h" id="rd-fo-h">A new find every day</h2>' + followRow("", "story") + "</section>";
  /* a date alone says little in a search result: the story's question, or its first line, goes with it */
  const lead = q || text((/<h3 class="sub-h"[^>]*>[\s\S]*?<\/h3>\s*<p>([\s\S]*?)<\/p>/.exec(b) || [])[1]);
  const desc = noDash(sum && sum.length < 80 && lead ? clip(sum.replace(/[.\s]+$/, "") + ". " + lead, 200) : sum || claim || view.desc || "");
  const image = ogImage(id, storySig(id)) || roomCard(K.room);
  const ld = [{
    "@context": "https://schema.org", "@type": "Article", "@id": url + "#article", mainEntityOfPage: url, url,
    headline: clip(title, 110), description: desc, image: [image], inLanguage: "en",
    ...(modified ? { dateModified: modified } : {}),
    author: ORG,
    publisher: PUBLISHER,
    isPartOf: SITE_LD,
    articleSection: K.many, ...(q ? { about: q } : {}), ...(short.length ? { abstract: short.join(" ") } : {}),
  }, {
    "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: NAME, item: ORIGIN + "/" },
      { "@type": "ListItem", position: 2, name: view.label || K.many, item: ORIGIN + "/" + K.room },
      { "@type": "ListItem", position: 3, name: title, item: url }] }];
  const w = main && ytOf(main);
  if (w) ld.push(videoLd(main, w));
  return shell({
    path: c.path, title: clip(title, 70) + " · " + NAME, ogTitle: title, desc, ogDesc: verdict ? "The claim: " + claim + " Verdict: " + verdict + "." : desc,
    image, imageAlt: title + (verdict ? ". The claim: " + claim + " Verdict: " + verdict + "." : ""), type: "article", ld, shareText,
    crumbs: [[view.label || K.many, "/" + K.room], [clip(title, 60)]], guide: "/#" + K.view + "/" + id, guideLabel: "Open in the guide", body,
    head: modified ? '<meta property="article:modified_time" content="' + modified + '"><meta property="article:section" content="' + esc(K.many) + '">' : '<meta property="article:section" content="' + esc(K.many) + '">',
  });
}
function videoLd(f, w) {
  return { "@context": "https://schema.org", "@type": "VideoObject", name: f.yt_title || f.title, description: clip(text(String(f.description || f.caption || "").split("\n\n")[0]), 500),
    thumbnailUrl: [has("images/watch/" + f.id + ".webp") ? ORIGIN + "/images/watch/" + f.id + ".webp" : "https://i.ytimg.com/vi/" + w.vid + "/hqdefault.jpg"], uploadDate: w.at, ...(w.len ? { duration: isoDur(w.len) } : {}),
    embedUrl: "https://www.youtube-nocookie.com/embed/" + w.vid, contentUrl: "https://www.youtube.com/watch?v=" + w.vid,
    ...(Array.isArray(w.ch) && w.ch.length ? { hasPart: w.ch.map((c, i) => ({ "@type": "Clip", name: c[1], startOffset: c[0], endOffset: (w.ch[i + 1] || [secs(w.len)])[0], url: "https://www.youtube.com/watch?v=" + w.vid + "&t=" + c[0] + "s" })) } : {}) };
}
const secs = len => String(len || "").split(":").reduce((a, x) => a * 60 + (+x || 0), 0);
const isoDur = len => { const s = secs(len); return "PT" + Math.floor(s / 60) + "M" + (s % 60) + "S"; };

/* ================================================================== a room */
function roomPage(room) {
  const S = site(), kind = ROOMS[room], K = KINDS[kind]; if (!K) return null;
  const v = S.views[K.view] || {}, ids = S.byKind[kind] || [], url = ORIGIN + "/" + room;
  const body = '<header class="rd-hero"><p class="rd-k">' + ids.length + " " + esc(K.many.toLowerCase()) + '</p><h1>' + esc(v.label || K.many) + '</h1><p class="rd-p">' + esc(v.desc || "") + "</p>" +
    '<div class="rd-act"><a class="u-cta" href="/#' + K.view + '">Open this room in the guide</a><button type="button" class="u-chip" data-share="' + esc(v.title || K.many) + '">Share</button></div></header>' +
    '<section class="rd-sec rd-wide" aria-label="' + esc(K.many) + '"><ul class="rd-list">' + ids.map(id => "<li>" + cardHtml(S.cards[id], false) + "</li>").join("") + "</ul></section>" +
    '<section class="rd-sec rd-wide" aria-labelledby="rd-ro-h"><p class="rd-k">More rooms</p><h2 class="rd-h" id="rd-ro-h">The rest of the guide</h2><div class="rd-act">' +
    Object.values(KINDS).filter(x => x !== K).map(x => '<a class="u-chip" href="/' + x.room + '">' + esc((S.views[x.view] || {}).label || x.many) + "</a>").join("") +
    '<a class="u-chip" href="/daily">Daily discovery</a><a class="u-chip" href="/films">Films</a></div></section>' +
    '<section class="rd-sec rd-wide" aria-labelledby="rd-fo-h"><p class="rd-k">Follow</p><h2 class="rd-h" id="rd-fo-h">A new find every day</h2>' + followRow("", "room") + "</section>";
  const ld = [{ "@context": "https://schema.org", "@type": "CollectionPage", "@id": url, url, name: v.title || K.many, description: v.desc || "", isPartOf: SITE_LD,
    mainEntity: { "@type": "ItemList", numberOfItems: ids.length, itemListElement: ids.map((id, i) => ({ "@type": "ListItem", position: i + 1, name: S.cards[id].t, url: ORIGIN + S.cards[id].path })) } },
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: NAME, item: ORIGIN + "/" }, { "@type": "ListItem", position: 2, name: v.label || K.many, item: url }] }];
  return shell({ path: "/" + room, title: (v.title || K.many) + " · " + NAME, ogTitle: v.title || K.many, desc: v.desc || "", type: "website", image: roomCard(room), ld,
    crumbs: [[v.label || K.many]], guide: "/#" + K.view, guideLabel: "Open in the guide", body });
}

/* =============================================================== a text room */
function readOf(slug) {
  const r = Object.hasOwn(READS, slug) && READS[slug], S = site(); if (!r || !S.rooms[r[0]]) return null;
  const v = S.views[r[0]] || {}; let h = S.rooms[r[0]];
  if (r[1]) {
    const a = h.indexOf('<article class="lr-read" id="' + r[1] + '"'), b = h.indexOf("</article>", a); if (a < 0 || b < 0) return null;
    const cov = (h.split('data-read="' + r[1] + '"')[1] || "").split("</button>")[0], g = c => text((new RegExp('<span class="' + c + '">([\\s\\S]*?)</span>').exec(cov) || [])[1]);
    h = h.slice(a, b + 10).replace(/<article class="lr-read"([^>]*?) hidden/, '<article class="lr-read"$1').replace(/<div class="lr-bar">[\s\S]*?<\/div>/, "");
    return { view: r[0], html: h, label: g("lr-t"), title: g("lr-t") + ": " + g("lr-s"), desc: g("lr-d"), hash: "reads/" + r[1], long: true };
  }
  h = h.replace(/<div id="page-[a-z]+" class="page([^"]*)"/, '<div class="page$1 active"').replace(/<div class="footer">[\s\S]*$/, "</div>").replace(/<script[\s\S]*?<\/script>/g, "");
  return { view: r[0], html: h, label: v.label || slug, title: v.title || v.label, desc: v.desc || "", hash: r[0] };
}
function readPage(slug) {
  const S = site(), r = readOf(slug); if (!r) return null;
  const url = ORIGIN + "/read/" + slug;
  const html = r.html.replace(/<button type="button"([^>]*?) onclick="openItem\('([a-z]+)','([a-z0-9-]+)'\)"([^>]*)>([\s\S]*?)<\/button>/g, (m, a, v, id, b, inner) => S.cards[id] && !/<(button|a)\b/.test(inner) ? "<a" + a + ' href="' + S.cards[id].path + '"' + b + ">" + inner + "</a>" : m)
    .replace(/href="#bib-/g, 'href="/#bib-')
    .replace(/<label class="src-find">[\s\S]*?<\/label>\s*<div class="src-groups"[\s\S]*?<p class="src-wait">[\s\S]*?<\/p><\/div>/, '<p><a class="u-chip" href="/#method">Search every source in the guide</a></p>')
    .replace(/<a([^>]*?) href="#([a-z]+)" onclick="go\('[a-z]+'\);return false;"/g, (m, a, v) => "<a" + a + ' href="' + viewPath(v) + '"');
  const body = '<div class="rd-room">' + (r.long ? '<h1 class="rd-only">' + esc(r.title) + "</h1>" : "") + html + "</div>" +
    '<section class="rd-sec rd-wrap" aria-labelledby="rd-mo-h"><p class="rd-k">Keep reading</p><h2 class="rd-h" id="rd-mo-h">More from the guide</h2><div class="rd-act">' +
    '<a class="u-cta" href="/#' + r.hash + '">Open this in the full guide</a>' + Object.keys(READS).filter(k => k !== slug).map(k => { const x = readOf(k); return x ? '<a class="u-chip" href="/read/' + k + '">' + esc(x.label) + "</a>" : ""; }).join("") + "</div></section>" +
    '<section class="rd-sec rd-wrap" aria-labelledby="rd-fo-h"><p class="rd-k">Follow</p><h2 class="rd-h" id="rd-fo-h">A new find every day</h2>' + followRow("", "read") + "</section>";
  const image = ogImage("read-" + slug, cardSig(r.title)) || ogImage("default") || ORIGIN + "/og/default.jpg";
  const ld = [{ "@context": "https://schema.org", "@type": r.long ? "Article" : "WebPage", "@id": url, url, ...(r.long ? { headline: clip(r.title, 110), image: [image], author: ORG, publisher: PUBLISHER } : { name: r.title }), description: r.desc, isPartOf: SITE_LD }];
  return shell({ path: "/read/" + slug, title: clip(r.title, 70) + " · " + NAME, ogTitle: r.title, desc: r.desc, type: r.long ? "article" : "website", image, imageAlt: r.title, ld, crumbs: [[r.label]], guide: "/#" + r.hash, guideLabel: "Open in the guide", body, wide: true });
}
/* where a room of the guide lives as a page: its own address when it has one, else the guide itself */
const viewPath = v => { const k = Object.values(KINDS).find(x => x.view === v), r = Object.keys(READS).find(x => READS[x][0] === v && !READS[x][1]); return k ? "/" + k.room : r ? "/read/" + r : v === "dispatches" ? "/daily" : v === "home" ? "/" : "/#" + v; };

/* ====================================================== the daily discovery */
const FIRM = { solid: "Established", strong: "Strong evidence", plausible: "Plausible", mixed: "Mixed record", contested: "Open question", unsupported: "Awaiting discovery", debunked: "Ruled out" };
function postImage(p) { const im = p && p.image; return im && typeof im === "object" && /^https:\/\/upload\.wikimedia\.org\//.test(im.url || im.src || "") ? im : null; }
function dailyPage(id) {
  const S = site(), list = blog();
  if (!id) {
    const url = ORIGIN + "/daily", v = S.views.dispatches || {};
    const body = '<header class="rd-hero"><p class="rd-k">' + list.length + ' discoveries</p><h1>' + esc(v.label || "Daily discovery") + '</h1><p class="rd-p">' + esc(v.desc || "") + "</p>" +
      '<div class="rd-act"><a class="u-cta" href="/#dispatches">Open in the guide</a><a class="u-chip" href="/daily/feed.xml">Feed</a><button type="button" class="u-chip" data-share="' + esc(v.title || "The daily discovery") + '">Share</button></div></header>' +
      '<section class="rd-sec rd-wide" aria-label="Every daily discovery"><ul class="rd-list">' + list.map(p => '<li><a class="rd-card" href="/daily/' + p.id + '" style="--c:var(--ochre)">' + (FIRM[p.firm] ? "<em>" + FIRM[p.firm] + "</em>" : "") + "<small>" + esc(longDate(p.date) + (p.kicker ? " · " + p.kicker : "")) + "</small><b>" + esc(p.title) + "</b></a></li>").join("") + "</ul></section>" +
      '<section class="rd-sec rd-wide" aria-labelledby="rd-fo-h"><p class="rd-k">Follow</p><h2 class="rd-h" id="rd-fo-h">Never miss one</h2>' + followRow("", "daily") + "</section>";
    const ld = [{ "@context": "https://schema.org", "@type": "Blog", "@id": url, url, name: v.title || "The daily discovery", description: v.desc || "", publisher: PUBLISHER,
      blogPost: list.slice(0, 30).map(p => ({ "@type": "BlogPosting", headline: clip(p.title, 110), url: ORIGIN + "/daily/" + p.id, datePublished: p.date })) }];
    return shell({ path: "/daily", title: (v.title || "The daily discovery") + " · " + NAME, ogTitle: v.title || "The daily discovery", desc: v.desc || "", type: "website", image: roomCard("daily"), ld, crumbs: [[v.label || "Daily discovery"]], guide: "/#dispatches", guideLabel: "Open in the guide", body });
  }
  const p = post(id); if (!p || !p.title) return null;
  const url = ORIGIN + "/daily/" + id, i = list.findIndex(x => x.id === id), newer = list[i - 1], older = list[i + 1];
  const src = p.source || {}, im = postImage(p);
  const related = (p.related || []).map(r => S.cards["case-" + r] || S.cards[r]).filter(Boolean).slice(0, 3);
  const paras = (Array.isArray(p.body) ? p.body : String(p.body || "").split(/\n{2,}/)).filter(Boolean);
  const fig = im ? '<figure class="photo" style="aspect-ratio:16/9;max-width:none"><img class="is-on" src="' + esc(im.url || im.src) + '" alt="' + esc(im.alt || im.caption || p.title) + '" loading="eager" decoding="async"><figcaption>' + esc(im.caption || "") + (im.credit ? (im.caption ? ". " : "") + (im.page ? '<a href="' + esc(im.page) + '" target="_blank" rel="noopener">' : "") + esc(im.credit) + (im.page ? "</a>" : "") : "") + "</figcaption></figure>" : "";
  const body = '<article class="sheet is-open rd-sheet" style="--c:var(--ochre)"><div class="rd-post">' + fig +
    '<div class="sh-k">' + esc("Daily discovery · " + longDate(p.date)) + "</div><h1>" + esc(p.title) + "</h1>" + (p.dek ? '<p class="rd-dek">' + esc(p.dek) + "</p>" : "") +
    (FIRM[p.firm] ? '<div class="sh-v"><span class="vstamp vd--' + esc(p.firm) + '">' + esc(FIRM[p.firm]) + "</span></div>" : "") +
    paras.map(x => "<p>" + esc(x) + "</p>").join("") +
    (p.doesnt_show ? '<div class="rd-box"><b>What it does not show</b><p>' + esc(p.doesnt_show) + "</p></div>" : "") +
    (p.settle ? '<div class="rd-box"><b>What would settle it</b><p>' + esc(p.settle) + "</p></div>" : "") +
    '<p class="rd-src"><b>Source.</b> ' + (/^https?:\/\//.test(src.url || "") ? '<a href="' + esc(src.url) + '" target="_blank" rel="noopener">' + esc(src.title || src.name || src.url) + "</a>" : esc(src.title || src.name || "")) + (src.name && src.title ? ", " + esc(src.name) : "") + "." +
    (Array.isArray(p.refs) && p.refs.length ? " " + p.refs.filter(r => r && r.doi).map(r => '<a href="https://doi.org/' + esc(r.doi) + '" target="_blank" rel="noopener">doi:' + esc(r.doi) + "</a>").join(", ") : "") + "</p>" +
    (p.drafted ? '<p class="rd-note">' + esc(p.drafted) + "</p>" : "") + "</div></article>" +
    (related.length ? '<section class="rd-sec rd-wrap" aria-labelledby="rd-re-h"><p class="rd-k">Go deeper</p><h2 class="rd-h" id="rd-re-h">The cases this touches</h2><div class="rd-grid">' + related.map(x => cardHtml(x)).join("") + "</div></section>" : "") +
    '<section class="rd-sec rd-wrap" aria-labelledby="rd-go-h"><p class="rd-k">Keep going</p><h2 class="rd-h" id="rd-go-h">More discoveries</h2><div class="rd-more">' +
    [newer, older].filter(Boolean).map(x => '<a href="/daily/' + x.id + '"><b>' + esc(x.title) + "</b><small>" + esc(longDate(x.date)) + "</small></a>").join("") + "</div>" +
    '<div class="rd-act"><a class="u-cta" href="/daily">Every daily discovery</a><a class="u-chip" href="/#dispatches">Open in the guide</a><button type="button" class="u-chip" data-share="' + esc(p.title) + '">Share this page</button></div></section>' +
    '<section class="rd-sec rd-wrap" aria-labelledby="rd-fo-h"><p class="rd-k">Follow</p><h2 class="rd-h" id="rd-fo-h">Tomorrow\'s find, when it lands</h2>' + followRow("", "daily") + "</section>";
  const image = im ? (im.url || im.src) : roomCard("daily");
  const ld = [{ "@context": "https://schema.org", "@type": "BlogPosting", "@id": url + "#post", mainEntityOfPage: url, url, headline: clip(p.title, 110), description: p.dek || "", image: [image], datePublished: p.date, dateModified: p.date, inLanguage: "en",
    author: ORG, publisher: PUBLISHER,
    ...(/^https?:\/\//.test(src.url || "") ? { isBasedOn: src.url } : {}) },
  { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: NAME, item: ORIGIN + "/" }, { "@type": "ListItem", position: 2, name: "Daily discovery", item: ORIGIN + "/daily" }, { "@type": "ListItem", position: 3, name: p.title, item: url }] }];
  return shell({ path: "/daily/" + id, title: clip(p.title, 70) + " · " + NAME, ogTitle: p.title, desc: p.dek || paras[0] || "", type: "article", image, imageAlt: p.title, ld, shareText: p.title,
    crumbs: [["Daily discovery", "/daily"], [longDate(p.date)]], guide: "/#dispatches", guideLabel: "Open in the guide", body,
    head: '<meta property="article:published_time" content="' + esc(p.date) + '"><meta property="article:section" content="Daily discovery">' });
}
function feed() {
  const list = blog().slice(0, 40);
  const items = list.map(p => "<item><title>" + esc(p.title) + "</title><link>" + ORIGIN + "/daily/" + p.id + "</link><guid isPermaLink=\"true\">" + ORIGIN + "/daily/" + p.id + "</guid><pubDate>" + new Date(p.date + "T06:00:00Z").toUTCString() + "</pubDate><description>" + esc(p.dek || "") + "</description></item>").join("");
  return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>' + NAME + ": the daily discovery</title><link>" + ORIGIN + "/daily</link><atom:link href=\"" + ORIGIN + '/daily/feed.xml" rel="self" type="application/rss+xml"/><description>A new find about the deep past, every day, checked against its sources.</description><language>en</language>' + items + "</channel></rss>\n";
}

/* ================================================================== films */
function sourcesHtml(s) {
  return esc(s).replace(/doi:(10\.\d{4,9}\/[^\s·,;)]+)/g, (m, d) => '<a href="https://doi.org/' + d.replace(/[.]+$/, "") + '" target="_blank" rel="noopener">' + m + "</a>");
}
/* what search engines are asked to keep: a film they can play here, or a film whose text is on no other page.
   A chapter clip repeats its long film, so its page is for people, not for the index. */
const filmIndexed = f => f.kind !== "clip" && isOut(f) && (!!ytOf(f) || !storyOfFilm(f));
function filmPage(id) {
  const S = site(), F = films(), f = F.by[id]; if (!f) return null;
  const url = ORIGIN + filmPath(f), story = storyOfFilm(f), w = ytOf(f), long = f.long ? F.by[f.long] : null;
  const title = f.yt_title || f.title, c = story ? story.c : "--ochre";
  const cap = String(f.kind === "long" ? (f.description || f.caption || "") : (f.caption || "")).replace(/\n*Verdict:[^\n]*residualcontinuum\.com\s*$/i, "").trim();
  const parts = cap.split(/\n{2,}/).filter(Boolean);
  const srcBlock = f.kind === "long" ? "" : (f.sources ? '<h2>Sources</h2><p>' + sourcesHtml(f.sources) + "</p>" : "");
  const paras = parts.map(x => /^(Chapters|Sources)\n/.test(x) ? "<h2>" + esc(x.split("\n")[0]) + "</h2><ul>" + x.split("\n").slice(1).map(l => "<li>" + sourcesHtml(l) + "</li>").join("") + "</ul>" : "<p>" + esc(x).replace(/\n/g, "<br>") + "</p>").join("");
  const player = w ? filmCard(f, { c, play: true }) + onNets(f) : onNets(f);
  const out = isOut(f);
  const siblings = (f.kind === "long" ? F.shorts.filter(x => x.long === f.id && isOut(x)) : F.shorts.filter(x => x.series === f.series && x.id !== f.id && isOut(x) && (!f.long || x.long === f.long))).slice(0, 6);
  const body = (player ? '<div class="rd-wrap" style="margin-bottom:18px">' + player + "</div>" : "") +
    '<article class="sheet is-open rd-sheet" style="--c:var(' + c + ')"><div class="rd-post"><div class="sh-k">' + esc((f.kind === "long" ? "Film " : "Short film ") + (f.code || "") + " · " + (f.series || "")) + "</div><h1>" + esc(title) + "</h1>" +
    (f.hook ? '<p class="rd-dek">' + esc(f.hook) + "</p>" : "") +
    (out ? "" : '<p class="rd-note">This film is not out yet. Its story and its sources already are.</p>') +
    (f.verdict ? '<div class="sh-v"><span class="vstamp">' + esc("Verdict: " + f.verdict) + "</span></div>" : "") +
    (f.claim ? '<div class="rd-box"><b>The question</b><p>' + esc(f.claim) + "</p></div>" : "") +
    paras + srcBlock +
    (long ? '<p class="rd-src">This is a chapter of the film <a href="' + filmPath(long) + '">' + esc(long.yt_title || long.title) + "</a>.</p>" : "") +
    "</div></article>" +
    (story ? '<section class="rd-sec rd-wrap" aria-labelledby="rd-st-h"><p class="rd-k">Weigh it yourself</p><h2 class="rd-h" id="rd-st-h">The full story, with every source</h2><div class="rd-pair">' + cardHtml(story, true) + "</div></section>" : "") +
    (long && !w && ytOf(long) ? '<section class="rd-sec rd-wrap" aria-labelledby="rd-lf-h"><p class="rd-k">Watch</p><h2 class="rd-h" id="rd-lf-h">The full film</h2>' + filmCard(long, { c, play: true }) + "</section>" : "") +
    (siblings.length ? '<section class="rd-sec rd-wrap" aria-labelledby="rd-sb-h"><p class="rd-k">' + esc(f.series || "More") + '</p><h2 class="rd-h" id="rd-sb-h">' + (f.kind === "long" ? "Chapters as short films" : "More from this series") + '</h2><div class="rd-more">' + siblings.map(x => '<a href="' + filmPath(x) + '"><span class="rd-pl">' + PLAY + "</span><b>" + esc(x.title) + "</b><small>" + esc(x.verdict || "") + "</small></a>").join("") + "</div></section>" : "") +
    '<section class="rd-sec rd-wrap" aria-labelledby="rd-fo-h"><p class="rd-k">Follow</p><h2 class="rd-h" id="rd-fo-h">Where the films come out</h2>' + followRow("", "film") +
    '<div class="rd-act"><a class="u-cta" href="/films">Every film</a><a class="u-chip" href="/">Explore the guide</a><button type="button" class="u-chip" data-share="' + esc(title + (f.verdict ? " Verdict: " + f.verdict + "." : "")) + '">Share this page</button></div></section>';
  const image = (f.kind === "long" && ogImage("film-" + f.id, cardSig(title, f.verdict))) || (story && ogImage(story.id, storySig(story.id))) || roomCard("films");
  const desc = clip(text(parts[0] || f.hook || ""), 300);
  const ld = [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: NAME, item: ORIGIN + "/" }, { "@type": "ListItem", position: 2, name: "Films", item: ORIGIN + "/films" }, { "@type": "ListItem", position: 3, name: title, item: url }] }];
  if (w) ld.push(videoLd(f, w));
  return shell({ path: filmPath(f), noindex: !filmIndexed(f), title: clip(title, 70) + " · " + NAME, ogTitle: title, desc, ogDesc: (f.verdict ? "Verdict: " + f.verdict + ". " : "") + desc, type: w ? "video.other" : "article", image, imageAlt: title, ld,
    shareText: title + (f.verdict ? " Verdict: " + f.verdict + "." : ""), crumbs: [["Films", "/films"], [clip(title, 60)]], guide: story ? story.path : "/", guideLabel: story ? "Read the story" : "Open the guide", body });
}
function filmsPage() {
  const F = films(), S = site();
  const live = longLive();
  const soon = F.long.filter(f => !ytOf(f));
  const series = {}; const outShorts = F.shorts.filter(isOut), own = outShorts.filter(f => f.kind !== "clip"); for (const f of own) (series[f.series] = series[f.series] || []).push(f);
  const body = '<header class="rd-hero"><p class="rd-k">' + live.length + " films · " + outShorts.length + ' shorts</p><h1>Films</h1><p class="rd-p">One mystery at a time. Every claim is weighed on the evidence, every source is named, and the verdict says how sure anyone can be. Each film has a page with its sources and the full story behind it.</p>' +
    '<div class="rd-act"><a class="u-cta" href="/watch.html">Watch the long films</a><button type="button" class="u-chip" data-share="Residual Continuum: the films">Share</button></div>' + followRow("", "films") + "</header>" +
    (live.length ? '<section class="rd-sec rd-wide" aria-labelledby="rd-lf-h"><p class="rd-k">Deep dives</p><h2 class="rd-h" id="rd-lf-h">The long films</h2><div class="rd-films" style="margin-top:14px">' + live.map(f => filmCard(f, { c: (storyOfFilm(f) || {}).c })).join("") + "</div>" +
      (soon.length ? '<div class="rd-more">' + soon.map(f => '<a href="' + filmPath(f) + '"><span class="rd-pl">' + PLAY + "</span><b>" + esc(f.yt_title || f.title) + "</b><small>Coming</small></a>").join("") + "</div>" : "") + "</section>" : "") +
    Object.keys(series).map((s, i) => '<section class="rd-sec rd-wide" aria-labelledby="rd-se-' + i + '"><p class="rd-k">' + series[s].length + ' shorts</p><h2 class="rd-h" id="rd-se-' + i + '">' + esc(s) + '</h2><div class="rd-more" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr))">' +
      series[s].map(f => '<a href="' + filmPath(f) + '"><span class="rd-pl">' + PLAY + "</span><b>" + esc(f.title) + "</b><small>" + esc(f.verdict || "") + "</small></a>").join("") + "</div></section>").join("");
  const url = ORIGIN + "/films";
  const ld = [{ "@context": "https://schema.org", "@type": "CollectionPage", "@id": url, url, name: "Films · " + NAME, isPartOf: SITE_LD }];
  return shell({ path: "/films", title: "Films: every mystery, weighed on the evidence · " + NAME, ogTitle: "The films of Residual Continuum", desc: "Short films and ten-minute deep dives on the great mysteries of the past. Every claim weighed, every source named, and a page for each film with the full story behind it.", type: "website", image: roomCard("films"), ld, crumbs: [["Films"]], guide: "/watch.html", guideLabel: "Watch", body });
}

/* ======================================================= the link in bio */
function linksPage() {
  const S = site(), F = films(), list = blog();
  const latest = list[0];
  const pick = ["case-atlantis", "marvel-great-pyramid", "case-lost-civilization", "marvel-gobekli-tepe", "case-younger-dryas-impact", "marvel-antikythera-mechanism"].map(id => S.cards[id]).filter(Boolean);
  const newest = longLive()[0];
  const body = '<header class="rd-hero" style="max-width:720px;text-align:left"><p class="rd-k">You found us</p><h1 style="font-size:clamp(36px,9vw,60px)">History is older and stranger than you were taught.</h1><p class="rd-p">Every film has its sources and its full story here. Pick where to go next.</p>' + followRow("", "links") + "</header>" +
    '<section class="rd-sec rd-wrap" style="max-width:720px" aria-labelledby="rd-l1"><p class="rd-k">Just watched a film?</p><h2 class="rd-h" id="rd-l1">Find its story and its sources</h2><div class="rd-act" style="margin-top:12px"><a class="u-cta" href="/films">Every film, with sources</a><a class="u-chip" href="/watch.html">The long films</a></div>' +
    (newest ? '<div style="margin-top:16px">' + filmCard(newest, { c: (storyOfFilm(newest) || {}).c }) + "</div>" : "") + "</section>" +
    (latest ? '<section class="rd-sec rd-wrap" style="max-width:720px" aria-labelledby="rd-l2"><p class="rd-k">Today</p><h2 class="rd-h" id="rd-l2">The daily discovery</h2><div class="rd-more"><a href="/daily/' + latest.id + '"><b>' + esc(latest.title) + "</b><small>" + esc(longDate(latest.date)) + '</small></a></div><div class="rd-act"><a class="u-chip" href="/daily">Every daily discovery</a></div></section>' : "") +
    '<section class="rd-sec rd-wrap" style="max-width:720px" aria-labelledby="rd-l3"><p class="rd-k">Start here</p><h2 class="rd-h" id="rd-l3">Six stories people open first</h2><div class="rd-grid">' + pick.map(x => cardHtml(x)).join("") + '</div><div class="rd-act"><a class="u-cta" href="/">Open the full guide</a><a class="u-chip" href="/cases">All open cases</a><a class="u-chip" href="/wonders">All wonders</a></div></section>';
  return shell({ path: "/links", title: NAME + ": films, sources and the full guide", ogTitle: NAME, desc: "Every film with its sources, the daily discovery, and the full guide to the human past, weighed on evidence.", type: "website", ld: [], crumbs: [], guide: "/", guideLabel: "Open the guide", body });
}

/* ================================================================== about */
function aboutPage() {
  const S = site(), list = blog(), url = ORIGIN + "/about";
  /* how many films are out is known only while the store answers */
  const nFilms = outNow() ? films().all.filter(f => f.kind !== "clip" && isOut(f)).length : 0, scale = Object.values(S.verd).reverse();
  const box = (h, p) => '<div class="rd-box"><b>' + h + "</b><p>" + p + "</p></div>";
  const body = '<header class="rd-hero"><p class="rd-k">About</p><h1>Weigh the past on the evidence</h1><p class="rd-p">' + esc(ABOUT_LINE) + "</p>" +
    '<div class="rd-act"><a class="u-cta" href="/">Open the guide</a><a class="u-chip" href="/read/method">How we weigh evidence</a><a class="u-chip" href="/read/our-purpose">Why this site exists</a></div></header>' +
    '<article class="sheet is-open rd-sheet" style="--c:var(--accent);margin-top:34px"><div class="rd-post">' +
    box("What is here", esc(S.order.length + " stories in seven rooms, " + list.length + " daily discoveries and " + (nFilms ? nFilms + " films." : "a library of films.")) + " Start with the " + '<a href="/cases">open cases</a>, the <a href="/wonders">wonders</a>, the <a href="/daily">daily discovery</a> or the <a href="/films">films</a>.') +
    box("How a verdict is reached", "Every case sets out what is solid, what is disputed and what is missing, and gives each side its strongest argument. The claim is then placed on one scale of seven grades, whoever makes it: " + esc(scale.join(", ")) + ". A verdict is our reading of the published evidence, and it changes when the evidence does.") +
    box("What is never rated", "Matters of faith. Every tradition is quoted in its own words, with the translation named, and treated by the same rule.") +
    box("How it is made", "Films and pages are researched and written with AI assistance, checked against the sources they list, and narrated by a synthetic voice. Drawings and reconstructions are schematic.") +
    box("When we are wrong", 'Every change of a fact, a date, a source or a verdict is dated and listed on the <a href="/read/corrections">corrections page</a>. Nothing is edited silently.') +
    box("Write to us", 'Every story has a "Report an error" button, and the <a href="/#corrections">corrections room</a> opens the same form. A correction needs a source, like any claim here.') +
    box("Quote us", 'You are welcome to share, link and quote short passages with a credit to Residual Continuum and a link to the page. The details are in the <a href="/terms.html">terms</a>.') +
    "</div></article>" +
    '<section class="rd-sec rd-wrap" aria-labelledby="rd-fo-h"><p class="rd-k">Follow</p><h2 class="rd-h" id="rd-fo-h">Where to find us</h2>' + followRow("", "about") + "</section>";
  const ld = [{ "@context": "https://schema.org", "@type": "AboutPage", "@id": url, url, name: "About " + NAME, description: ABOUT_LINE, isPartOf: SITE_LD, mainEntity: orgFull() }];
  return shell({ path: "/about", title: "About " + NAME + ": who we are and how we weigh evidence", ogTitle: "About " + NAME, desc: ABOUT_LINE, type: "website", ld, crumbs: [["About"]], body });
}

/* ============================================ the site in plain words, for AI assistants
   /llms.txt is the short guide (llmstxt.org): what this is, how to read a verdict, where things are.
   /llms-full.txt goes through every story: its summary, the claim, the verdict and the lines under "In short". */
const md = s => noDash(String(s || "").replace(/(\w)\s*[\u2013\u2014]\s*(?=(?:c\. )?\d|present\b|today\b)/g, "$1 to ")).replace(/\s+/g, " ").trim();
const scaleLine = () => Object.values(site().verd).reverse().join(", ");
function llmsHead(full) {
  return "# " + NAME + "\n\n> " + ABOUT_LINE + "\n\n" +
    "- Site: " + ORIGIN + "/\n- Language: English\n- Accounts: " + SOCIAL.filter(s => s.url).map(s => s.label + " " + s.url).join(", ") + "\n\n" +
    "## How to read and quote it\n\n" +
    "- A verdict rates one stated claim, never a text, a faith or a person. Quote the claim together with its verdict.\n" +
    "- The scale, from firmest to weakest: " + scaleLine() + ".\n" +
    "- Awaiting discovery means that no direct support has been found yet, which is not the same as being wrong.\n" +
    "- Dates carry the name of who gives them, such as \"Egyptologists date it to\". Please keep that with the date.\n" +
    "- Matters of faith are never rated.\n" +
    "- Credit " + NAME + " and link to the page of the story. Each page lists its own sources, which are the ones to cite for a fact.\n" +
    (full ? "" : "- Every story with its summary, claim and verdict is in one file: " + ORIGIN + "/llms-full.txt\n") + "\n";
}
function llms() {
  const S = site(), link = (t, p, d) => "- [" + md(t) + "](" + ORIGIN + p + ")" + (d ? ": " + md(d) : "") + "\n", out = [llmsHead(false)];
  out.push("## Rooms\n\n" + Object.values(KINDS).map(K => link((S.views[K.view] || {}).label || K.many, "/" + K.room, (S.byKind[kindOf(K.pre)] || []).length + " stories. " + ((S.views[K.view] || {}).desc || ""))).join("") +
    link("Daily discovery", "/daily", (S.views.dispatches || {}).desc) + link("Films", "/films", "Short films and ten-minute deep dives, each with its sources and the story behind it.") + "\n");
  out.push("## About and method\n\n" + link("About", "/about", "Who publishes this, how verdicts are reached, how it is made.") + Object.keys(READS).map(r => { const x = readOf(r); return x ? link(x.label, "/read/" + r, x.desc) : ""; }).join("") + "\n");
  out.push("## Open cases\n\n" + S.byKind.case.map(id => link(titleOf(id), S.cards[id].path, sumOf(id))).join("") + "\n");
  out.push("## Latest daily discoveries\n\n" + blog().slice(0, 14).map(p => link(p.title, "/daily/" + p.id, longDate(p.date) + ". " + (p.dek || ""))).join("") + "\n");
  out.push("## Optional\n\n" + link("Sitemap", "/sitemap.xml", "every address") + link("Feed", "/daily/feed.xml", "the daily discovery as RSS") + link("Terms", "/terms.html") + link("Privacy", "/privacy.html"));
  return out.join("");
}
function llmsFull() {
  const S = site(), out = [llmsHead(true)];
  for (const [kind, K] of Object.entries(KINDS)) {
    out.push("## " + md((S.views[K.view] || {}).label || K.many) + "\n\n");
    for (const id of S.byKind[kind] || []) {
      const c = S.cards[id], v = ratedOf(id), short = shortOf(id);
      out.push("### " + md(titleOf(id)) + "\n\n" + ORIGIN + c.path + "\n\n" + (c.k ? md(c.k) + "\n\n" : "") + md(sumOf(id)) + "\n" +
        (v ? "\nClaim: " + md(claimOf(id)) + "\nVerdict: " + v + "\n" : "") + (short.length ? "\n" + short.map(x => "- " + md(x)).join("\n") + "\n" : "") + "\n");
    }
  }
  out.push("## Daily discoveries\n\n" + blog().map(p => "- " + longDate(p.date) + ": [" + md(p.title) + "](" + ORIGIN + "/daily/" + p.id + "). " + md(p.dek) + (FIRM[p.firm] ? " " + FIRM[p.firm] + "." : "")).join("\n") + "\n");
  return out.join("");
}

/* ================================================================ sitemap */
function sitemap() {
  const S = site(), F = films(), list = blog(), today = new Date().toISOString().slice(0, 10);
  const u = (p, pr, lm, extra) => "<url><loc>" + ORIGIN + p + "</loc>" + (lm ? "<lastmod>" + lm + "</lastmod>" : "") + (extra || "") + "</url>";
  const out = [u("/", 1, list[0] ? list[0].date : today), u("/daily", .9, list[0] ? list[0].date : today), u("/films"), u("/watch.html"), u("/about"), u("/links")];
  for (const k of Object.values(KINDS)) out.push(u("/" + k.room));
  for (const r of Object.keys(READS)) if (readOf(r)) out.push(u("/read/" + r));
  for (const id of S.order) out.push(u(S.cards[id].path));
  for (const p of list) out.push(u("/daily/" + p.id, .6, p.date));
  for (const f of F.all) {
    if (!filmIndexed(f)) continue;
    const w = ytOf(f);
    out.push(u(filmPath(f), .5, "", w ? "<video:video><video:thumbnail_loc>" + (has("images/watch/" + f.id + ".webp") ? ORIGIN + "/images/watch/" + f.id + ".webp" : "https://i.ytimg.com/vi/" + w.vid + "/hqdefault.jpg") + "</video:thumbnail_loc><video:title>" + esc(clip(f.yt_title || f.title, 100)) + "</video:title><video:description>" + esc(clip(text(String(f.caption || "").split("\n")[0]), 1000)) + "</video:description><video:player_loc>https://www.youtube-nocookie.com/embed/" + w.vid + "</video:player_loc>" + (w.len ? "<video:duration>" + secs(w.len) + "</video:duration>" : "") + "<video:publication_date>" + w.at + "</video:publication_date></video:video>" : ""));
  }
  out.push(u("/privacy.html"), u("/terms.html"));
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n' + out.join("\n") + "\n</urlset>\n";
}

/* ================================================================ the door */
function send(res, status, type, body, cache) {
  res.statusCode = status;
  res.setHeader("Content-Type", type);
  res.setHeader("Cache-Control", cache || "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400");
  res.end(body);
}
function notFound(res) {
  const body = '<header class="rd-hero"><p class="rd-k">Not here</p><h1>This page is not in the record.</h1><p class="rd-p">The address may have changed, or the story may have been corrected and moved. Everything is one step away.</p>' +
    '<div class="rd-act"><a class="u-cta" href="/">Open the guide</a><a class="u-chip" href="/cases">Open cases</a><a class="u-chip" href="/wonders">Wonders</a><a class="u-chip" href="/daily">Daily discovery</a><a class="u-chip" href="/films">Films</a></div></header>';
  let html; try { html = shell({ path: "/", title: "Not found · " + NAME, desc: "This page is not in the record.", type: "website", noindex: true, crumbs: [], body }); } catch { html = "<!DOCTYPE html><title>Not found</title><p>Not found. <a href=\"/\">Home</a>"; }
  send(res, 404, "text/html; charset=utf-8", html, "public, max-age=60, s-maxage=300");
}

export default async function handler(req, res) {
  const q = Object.fromEntries(new URL(req.url, "https://x").searchParams);
  const k = String(q.k || ""), s = String(q.s || "").toLowerCase();
  try {
    if (req.method !== "GET" && req.method !== "HEAD") { res.statusCode = 405; res.setHeader("Allow", "GET, HEAD"); return res.end(); }
    if (k !== "css" && k !== "feed") await warm();
    /* anything but the real domain (previews, the vercel.app alias) stays out of search engines */
    const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").toLowerCase();
    if (host && host !== HOST && host !== "www." + HOST) res.setHeader("X-Robots-Tag", "noindex");
    if (k === "css") return send(res, 200, "text/css; charset=utf-8", site().css, s === site().cssHash ? "public, max-age=31536000, immutable" : "public, max-age=300, s-maxage=300");
    if (k === "ways") return send(res, 200, "application/json; charset=utf-8", JSON.stringify(ways()), "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400");
    if (k === "sitemap") return send(res, 200, "application/xml; charset=utf-8", sitemap(), "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400");
    if (k === "llms") return send(res, 200, "text/plain; charset=utf-8", s === "full" ? llmsFull() : llms(), "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400");
    if (k === "feed") return send(res, 200, "application/rss+xml; charset=utf-8", feed(), "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400");
    if (k === "v") {
      /* a caption's short link: /v/17.01 goes to the film's story when there is one, else to the film's own page */
      const f = films().code[s] || films().by[s];
      if (!f) return notFound(res);
      const st = storyOfFilm(f), from = /^[a-z]{2,10}$/.test(String(q.from || "")) ? "?from=" + q.from : "";
      res.statusCode = 302; res.setHeader("Location", (st ? st.path : filmPath(f)) + from + (st ? "#film" : "")); res.setHeader("Cache-Control", "public, max-age=300, s-maxage=3600");
      return res.end();
    }
    if (!/^[a-z0-9.-]*$/.test(s) || s.length > 90) return notFound(res);
    let html = null;
    if (KINDS[k]) html = storyPage(k, s);
    else if (k === "room") html = s === "daily" ? dailyPage("") : s === "films" ? filmsPage() : roomPage(s);
    else if (k === "daily") html = dailyPage(s);
    else if (k === "film") html = filmPage(s);
    else if (k === "read") html = readPage(s);
    else if (k === "links") html = linksPage();
    else if (k === "about") html = aboutPage();
    else if (k === "check") return send(res, 200, "application/json; charset=utf-8", JSON.stringify({ ok: true, stories: site().order.length, rooms: Object.keys(ROOMS).length, posts: blog().length, films: films().all.length, css: site().cssHash, cards: (ogImage("default"), Object.keys(CARDS || {}).length), stills: films().long.filter(f => has("images/watch/" + f.id + ".webp")).length }), "no-store");
    if (!html) return notFound(res);
    return send(res, 200, "text/html; charset=utf-8", html);
  } catch (e) {
    console.error("page", k, s, e && e.stack);
    res.statusCode = 500; res.setHeader("Content-Type", "text/plain; charset=utf-8"); res.setHeader("Cache-Control", "no-store");
    return res.end("This page could not be drawn. Try again, or open https://" + HOST + "/");
  }
}
