/**
 * Residual Continuum: the fact check between the free model and the site
 * ------------------------------------------------------------------
 * api/draft.js runs every draft through these before it can publish. Pure
 * functions, no network.
 *
 * Why (21 Dec 2026): checked against their sources, posts were found with invented
 * places, institutions, dates and measurements. The 10 Dec post moved an Austrian
 * find to Hungary. Most came from days when the story page could not be read and the
 * model filled 380 words from a two-line summary. Others copied the source's own text.
 */

import { namesTheLand } from "./_land.js";

const fold = (s) => String(s == null ? "" : s).normalize("NFKD").replace(/\p{M}+/gu, "").toLowerCase().replace(/[’‘`´]/g, "'");
const splitSentences = (t) => String(t).match(/[^.!?]+(?:[.!?]+(?=\d|\w)[^.!?]*)*[.!?]*["')\]]*\s*/g) || [String(t)];

/* 5,200 and 5 200 and 5200 are one number; 28.50 and 28.5 too. */
export function numbersIn(text) {
  const t = String(text == null ? "" : text).replace(/(\d)[,\u00a0\u202f ](?=\d{3}(?!\d))/g, "$1");
  return [...t.matchAll(/\d+(?:\.\d+)?/g)].map((m) => String(parseFloat(m[0])));
}

/* Words that start with a capital in ordinary English and name no particular find. */
const COMMON = new Set(("africa african age ago america american ancient arabia arabian archaeologist archaeologists archaeology asia asian atlantic bce bronze " +
  "central century christian copper dna early earth east eastern egypt egyptian english europe european france french german germany greek homo human humans ice iron islamic italian " +
  "italy january february march april june july august september october november december late lidar mediterranean mesolithic middle near monday tuesday wednesday thursday friday " +
  "saturday sunday moon neanderthal neanderthals neolithic north northern palaeolithic paleolithic pleistocene holocene professor roman romans rome sahara sapiens south southern " +
  "spain spanish stone turkey upper west western world this that these those they their there then when where what which while with without from after before because").split(" "));

/* Names in a sentence: capitalised words that do not open it. */
export function namesIn(sentence) {
  const words = String(sentence).match(/[\p{L}][\p{L}\p{M}'’-]*/gu) || [];
  return words.slice(1).filter((w) => /^\p{Lu}/u.test(w) && w.length >= 4).map((w) => fold(w).replace(/'s?$/, "")).filter((w) => !COMMON.has(w));
}

/* What one sentence says that the source does not: numbers above 12, and names. */
export function unsupportedIn(sentence, source) {
  const src = fold(source) + (namesTheLand(source) ? " palestine palestinian" : ""), nums = new Set(numbersIn(source));
  const out = numbersIn(sentence).filter((n) => parseFloat(n) > 12 && !nums.has(n));
  for (const w of namesIn(sentence)) {
    const parts = w.split("-").filter((p) => p.length >= 4 && !COMMON.has(p));
    if (parts.some((p) => !src.includes(p.replace(/(?:s|n|an|ian)$/, "")))) out.push(w);
  }
  return out;
}

/* Share of the draft's 10-word runs that stand word for word in the source. */
export function copiedShare(text, source) {
  const words = (s) => fold(s).match(/[\p{L}\p{N}]+/gu) || [];
  const a = words(text), b = words(source), n = 10;
  if (a.length < n || b.length < n) return 0;
  const seen = new Set();
  for (let i = 0; i + n <= b.length; i++) seen.add(b.slice(i, i + n).join(" "));
  let hit = 0;
  for (let i = 0; i + n <= a.length; i++) if (seen.has(a.slice(i, i + n).join(" "))) hit++;
  return hit / (a.length - n + 1);
}

/* Check a draft against its source. One stray sentence is cut; a second one, or any
   in the headline or opening, copied text or lower-case writing, and the draft is refused, so that
   another model writes it. */
export function checkArticle(o, source) {
  const head = [o.title, o.dek].flatMap((t) => splitSentences(String(t || ""))).flatMap((s) => unsupportedIn(s, source));
  if (head.length) throw new Error(`headline not in the source: ${head.slice(0, 4).join(", ")}`);
  const cut = [];
  const body = o.body.map((p, i) => splitSentences(p).filter((s) => {
    const bad = unsupportedIn(s, source);
    if (bad.length && i === 0) throw new Error(`opening not in the source: ${bad.slice(0, 4).join(", ")}`);
    if (bad.length) cut.push(bad.join(", "));
    return !bad.length;
  }).join("").trim()).filter((p) => p.length > 0);
  if (cut.length > 1) throw new Error(`not in the source: ${cut.slice(0, 4).join("; ")}`);
  if (body.filter((p) => /^\p{Ll}/u.test(p)).length > 1) throw new Error("written in lower case");
  if (body.length < 3) throw new Error("too little left after the check");
  const share = copiedShare(body.join(" "), source);
  if (share > 0.15) throw new Error(`copied from the source: ${Math.round(share * 100)}%`);
  const safe = (t) => (splitSentences(String(t || "")).some((s) => unsupportedIn(s, source).length) ? "" : t);
  return { ...o, body, doesnt_show: safe(o.doesnt_show), settle: safe(o.settle), cut };
}

/* A headline or label starts with a capital. */
export const capital = (s) => String(s || "").replace(/^(["'“‘(]*)(\p{Ll})/u, (_, a, b) => a + b.toUpperCase());

/* An image must be of the place: its file name has to carry the site's name. */
export function imageFits(fileTitle, place) {
  const t = fold(fileTitle).replace(/[_-]+/g, " "), p = fold(place).replace(/[_-]+/g, " ").replace(/^the /, "").trim();
  if (p.length < 4 || !t.includes(p)) return false;
  return !/\b(scouts?|election|elections|volitve|ministry|ministerium|town hall|airport|station|stadium|coat of arms|flag|logo|bird|female|male|kids?|children)\b/.test(t);
}
