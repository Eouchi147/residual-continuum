/* Residual Continuum · where to follow, and which story a film belongs to
   ===========================================================================
   Used by api/page.js, for the pages with their own address and for the list
   the main site reads (paths.js, /api/page?k=ways).

   THE ACCOUNTS. A network is shown on the site only when it has a public
   address here. Two ways to give one:
     1. write it in PINNED below (it then never changes by itself), or
     2. leave it empty: the account connected in the console (/admin,
        Settings) is used, so the site always asks people to follow the same
        accounts the films are posted to. Only the public name is read, never
        a token, and a name that does not look like a handle is left out.
   To hide a network, set its PINNED entry to false.
--------------------------------------------------------------------------- */
import { getTok, kv, kvReady, K } from "./_studio.js";

export const FOLLOW_LINE = "Short films, long films and a new find every day. Follow along where you already are.";

/* the order they are shown in */
const ORDER = [
  ["youtube", "YouTube"], ["instagram", "Instagram"], ["tiktok", "TikTok"], ["facebook", "Facebook"],
  ["x", "X"], ["threads", "Threads"], ["bluesky", "Bluesky"], ["pinterest", "Pinterest"],
];

/* checked by hand: the channel that owns the films on /watch.html (YouTube's own answer for film LF.01, 22 Dec 2026).
   The other four were opened and read on 27 Dec 2026. */
const PINNED = {
  youtube: "https://www.youtube.com/@ResidualContinuum",
  instagram: "https://www.instagram.com/residualcontinuum/", tiktok: "https://www.tiktok.com/@residual.continuum",
  facebook: "https://www.facebook.com/residualcontinuum", x: "https://x.com/ResContinuum",
  threads: "", bluesky: "", pinterest: "",
};

const HANDLE = /^[A-Za-z0-9._-]{2,40}$/;
const FROM_NAME = {
  instagram: h => "https://www.instagram.com/" + h + "/",
  tiktok: h => "https://www.tiktok.com/@" + h,
  x: h => "https://x.com/" + h,
  threads: h => "https://www.threads.com/@" + h,
  bluesky: h => "https://bsky.app/profile/" + h,
  pinterest: h => "https://www.pinterest.com/" + h + "/",
};

/* the list as it stands without the store: what is pinned */
export const SOCIAL = ORDER.map(([net, label]) => ({ net, label, url: typeof PINNED[net] === "string" ? PINNED[net] : "" }));

let LIVE = null;
/* the same list, with the accounts connected in the console filled in. Kept an hour. */
export async function follow() {
  if (LIVE && Date.now() - LIVE.at < 3600e3) return LIVE.list;
  const list = SOCIAL.map(s => ({ ...s }));
  if (kvReady()) {
    await Promise.all(list.map(async s => {
      if (s.url || PINNED[s.net] === false) return;
      try {
        const t = await getTok(s.net); if (!t) return;
        if (s.net === "facebook") { if (/^\d{5,20}$/.test(String(t.pageId || ""))) s.url = "https://www.facebook.com/" + t.pageId; return; }
        const h = String(t.who || "").replace(/^@/, "").trim();
        if (FROM_NAME[s.net] && HANDLE.test(h)) s.url = FROM_NAME[s.net](h);
      } catch { }
    }));
  }
  for (const s of list) { const live = SOCIAL.find(x => x.net === s.net); if (live) live.url = s.url; }
  LIVE = { at: Date.now(), list };
  return list;
}

/* WHERE A FILM WENT OUT. The posting desk keeps one line per film and network
   (rc:posted). Read here so a page can play the film, or lead to that very post
   on the network its reader prefers. A private upload, or a premiere still
   ahead, stays out. Kept ten minutes; null when the store cannot be read. */
const POST_HOST = {
  youtube: /^https:\/\/(www\.)?youtube\.com\//, instagram: /^https:\/\/(www\.)?instagram\.com\//, tiktok: /^https:\/\/(www\.)?tiktok\.com\/@/,
  facebook: /^https:\/\/(www\.)?facebook\.com\//, x: /^https:\/\/x\.com\//, threads: /^https:\/\/(www\.)?threads\.(com|net)\//,
  bluesky: /^https:\/\/bsky\.app\//, pinterest: /^https:\/\/(www\.)?pinterest\.com\//,
};
let OUT = null, OUT_AT = 0;
export const outNow = () => OUT;
export async function released() {
  if (!kvReady()) return OUT;
  if (Date.now() - OUT_AT < 600e3) return OUT;
  try {
    let h = (await kv([["HGETALL", K.posted]]))[0] || {};
    if (Array.isArray(h)) { const o = {}; for (let i = 0; i < h.length; i += 2) o[h[i]] = h[i + 1]; h = o; }
    const today = new Date().toISOString().slice(0, 10), m = {};
    for (const [k, v] of Object.entries(h)) {
      const i = k.lastIndexOf("|"), id = k.slice(0, i), net = k.slice(i + 1);
      let r = null; try { r = JSON.parse(v); } catch { }
      if (!r || r.private || !POST_HOST[net] || (r.date && r.date > today)) continue;
      const f = m[id] = m[id] || { date: r.date || String(r.at || "").slice(0, 10), links: {} };
      if (r.date && r.date < f.date) f.date = r.date;
      if (POST_HOST[net].test(r.url || "")) f.links[net] = r.url;
      if (net === "youtube" && /^[A-Za-z0-9_-]{11}$/.test(r.id || "")) { f.vid = r.id; f.ytDate = r.date || f.date; if (!f.links.youtube) f.links.youtube = "https://www.youtube.com/watch?v=" + r.id; }
    }
    OUT = m; OUT_AT = Date.now();
  } catch { }
  return OUT;
}
/* the short clock both of these run on: a page never waits for the store */
export const warm = (ms = 1500) => Promise.race([Promise.all([follow(), released()]).catch(() => { }), new Promise(r => setTimeout(r, ms))]);

/* THE FILMS' STORIES. A film whose id is a story's own id (sea-peoples and
   case-sea-peoples) needs no line here, and a film can also carry its own
   "story": "case-..." in studio/plan.json. Every other pairing is written out
   by hand: a wrong link is worse than none, so a film whose subject no page
   covers has no entry and its caption leads to its own page instead.
   A list means the film is shown on all of them; the first is where its link
   goes. A chapter without a line follows its film. */
export const FILM_STORY = {
  /* long films, and the chapters that belong to another story */
  "lf-under-giza": ["marvel-great-pyramid"],
  "lf-under-giza-c1": "case-big-void", "lf-under-giza-c2": "case-khafre-radar", "lf-under-giza-c3": "case-upuaut-door", "lf-under-giza-c4": "case-sphinx-erosion",
  "lf-ufo-files": "case-uap-disclosure", "lf-ufo-files-c1": "case-roswell-mogul",
  "lf-atlantis": "case-atlantis",
  "lf-ancient-astronauts": "case-ancient-astronauts",
  "lf-ancient-astronauts-c1": "marvel-sefar", "lf-ancient-astronauts-c3": "marvel-nazca-lines", "lf-ancient-astronauts-c4": "case-ooparts",
  "lf-impossible-stones": ["case-baalbek", "case-puma-punku", "case-sacsayhuaman"],
  "lf-impossible-stones-c3": "case-puma-punku", "lf-impossible-stones-c4": "case-sacsayhuaman",
  "lf-gobekli": ["marvel-gobekli-tepe", "case-gobekli-excavation"], "lf-gobekli-c3": "case-lost-civilization",
  "lf-gunung-padang": "case-gunung-padang",
  "lf-derinkuyu": "case-derinkuyu",
  "lf-sky-fell": "case-younger-dryas-impact", "lf-sky-fell-c3": "case-carolina-bays",
  "lf-voynich": "case-voynich",
  "lf-troy": "case-troy",
  "lf-sea-peoples": "case-sea-peoples",
  "lf-alexandria": "case-alexandria-library",
  "lf-mkultra": "case-mkultra",
  "lf-first-americans": "case-first-americans",
  "lf-arthur": "case-arthur",
  "lf-vinland": "case-vinland",
  "lf-knossos": "case-knossos",
  "lf-stargate": "case-stargate-psychic",
  "lf-piri-reis": "case-piri-reis",
  "lf-roswell": "case-roswell-mogul",
  "lf-sphinx": "case-sphinx-erosion", "lf-sphinx-c5": "case-sphinx-chambers",
  "lf-herculaneum": "case-herculaneum-scrolls",
  "lf-yonaguni": "case-yonaguni",
  "lf-antikythera": "marvel-antikythera-mechanism",
  "lf-stonehenge": "marvel-stonehenge",
  "lf-rapa-nui": "marvel-moai", "lf-rapa-nui-c6": "case-lost-scripts",
  "lf-orion": "case-orion-correlation", "lf-orion-c4": "case-merer",
  "lf-amazon-cities": "case-amazon-cities",
  "lf-denisovans": ["case-denisovan-giants", "case-other-humans"], "lf-denisovans-c2": "person-denny",
  "lf-egypt-tech": ["case-granite-drill-cores", "case-stone-vases", "case-serapeum-boxes", "case-giza-power-plant"],
  "lf-egypt-tech-c1": "case-stone-vases", "lf-egypt-tech-c4": "case-serapeum-boxes", "lf-egypt-tech-c5": "case-giza-power-plant",
  "lf-nuclear-war-c5": "case-oklo",
  "lf-green-sahara": ["le-green-sahara", "age-07"], "lf-green-sahara-c2": "age-07", "lf-green-sahara-c5": "age-07",
  "lf-malta-temples": "case-malta-temples", "lf-malta-temples-c5": "case-temple-acoustics",
  /* shorts */
  "nazca-ai": "marvel-nazca-lines", "emperor-mercury": "marvel-terracotta-army", "karahan-face": "marvel-gobekli-tepe",
  gobekli: "case-gobekli-excavation", tassili: "marvel-sefar", "jebel-irhoud": "age-01", bimini: "case-bimini-road",
  "power-plant": "case-giza-power-plant", "drill-cores": "case-granite-drill-cores", serapeum: "case-serapeum-boxes",
  "nabta-playa": "age-07", gobero: "age-07", takarkori: "le-green-sahara", "wadi-sura": "le-green-sahara", "sahara-ledger": "age-07",
  "sealed-door": "case-upuaut-door", orion: "case-orion-correlation", "khafre-pillars": "case-khafre-radar", "sacred-measures": "case-sacred-metrology",
  kalambo: "case-kalambo-structure", "first-sailors": "case-early-seafarers", "ice-age-surgeons": "case-stone-age-surgery",
  "sky-fell": "case-younger-dryas-impact", "sky-fell-ledger": "case-younger-dryas-impact", scablands: "case-channeled-scablands",
  taurids: "case-taurid-stream", mammoths: "case-megafauna-extinction", "yu-flood": "case-yu-xia", "ark-rest": "case-durupinar",
  iram: "case-iram-ubar", thamud: "case-thamud-hegra",
};
