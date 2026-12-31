/* Residual Continuum · the Studio, the picture posts
   ===========================================================================
   One picture post a day beside the films: a photo, a set of slides or a question, each with its own date
   (studio/posts.json, written by tools/posts.mjs). The hourly run calls postsDue(): at the dial's hour the post
   of the day goes to Instagram, Facebook and TikTok, and the runs after it finish what a network was still
   working on or try again what failed for a passing reason. A day that was missed stays missed: these posts
   belong to their date, so nothing floods in later.

   A post is claimed in the store before anything is sent, and each network's answer is saved as soon as it
   comes, so two runs cannot send it twice. When a network's last step gave no answer at all, the post may be
   up already: it is left alone and written to the log.

   The pictures are JPEG files at a public address (posts.base), which Instagram, Facebook and Zernio fetch.
--------------------------------------------------------------------------- */
import fs from "node:fs";
import path from "node:path";
import { kv, kvReady, kget, kset, dials, log, today, errText, sleep } from "./_studio.js";
import { GRAPH, jfetch, said, metaTok, igPublish, igStatus, NETWORKS, TT_STANDING } from "./_nets.js";
import { zReady, zPhotos, zFinish } from "./_zernio.js";

export const POST_NETS = ["instagram", "facebook", "tiktok"];
const REC = id => "rc:post:" + id, HELD = "rc:post:held";
const TRIES = 3, WINDOW = 10;                              // hours after its time in which a post may still go out
const PASSING = /timeout|time|5\d\d|429|rate|temporar|network|fetch|ECONN|socket|did not answer|not ready/i;

let BOOK = null;
export function book() {
  if (!BOOK) { try { BOOK = JSON.parse(fs.readFileSync(path.join(process.cwd(), "studio", "posts.json"), "utf8")); } catch { BOOK = { base: "", posts: [] }; } }
  return BOOK;
}
const urls = p => p.slides.map(s => book().base + s.file);
const post = (url, token, body) => jfetch(url, { method: "POST", headers: { "content-type": "application/json", authorization: "Bearer " + token }, body: JSON.stringify(body), signal: AbortSignal.timeout(60e3) });

/* ------------------------------------------------------------- Instagram */
async function igSend(p, ctx) {
  const t = await metaTok("instagram"); if (!t) return { ok: false, skipped: "Instagram is not connected" };
  const media = `${GRAPH}/${t.igId}/media`, ids = [], pics = urls(p);
  const make = async body => { const c = await post(media, t.token, body); return c.ok && c.j && c.j.id ? { id: c.j.id } : { error: "Instagram container: " + said(c.j, c.t, "http " + c.r.status) }; };
  const ready = async id => {                                 // a container has to be finished before it is used
    for (let i = 0; i < 12 && ctx.left() > 25e3; i++) {
      const s = await igStatus(t, id);
      if (s.code === "FINISHED") return "";
      if (s.code === "ERROR" || s.code === "EXPIRED") return "Instagram could not process a picture (" + s.code + (s.why ? ": " + s.why : "") + ")";
      await sleep(2500);
    }
    return "wait";
  };
  let last;
  if (pics.length === 1) last = await make({ image_url: pics[0], caption: p.text.instagram, alt_text: p.slides[0].alt });
  else {
    for (let i = 0; i < pics.length; i++) { const c = await make({ image_url: pics[i], is_carousel_item: true, alt_text: p.slides[i].alt }); if (c.error) return { ok: false, error: c.error }; ids.push(c.id); }
    for (const id of ids) { const e = await ready(id); if (e) return { ok: false, error: e === "wait" ? "Instagram's pictures were not ready in time (temporary)" : e }; }
    last = await make({ media_type: "CAROUSEL", children: ids, caption: p.text.instagram });
  }
  if (last.error) return { ok: false, error: last.error };
  const e = await ready(last.id);
  if (e === "wait") return { ok: false, pending: { ig: last.id }, note: "Instagram is still processing; it is published on the next run" };
  if (e) return { ok: false, error: e };
  /* publishing is never repeated blindly: when it gives no clear yes, the next run asks what became of it */
  let n; try { n = await igPublish(t, last.id); } catch (e) { n = { error: errText(e) }; }
  return n.ok || n.pending ? n : { ok: false, pending: { ig: last.id }, note: n.error };
}

/* -------------------------------------------------------------- Facebook */
async function fbSend(p) {
  const t = await metaTok("facebook"); if (!t) return { ok: false, skipped: "Facebook is not connected" };
  const pics = urls(p), up = [];
  for (let i = 0; i < pics.length; i++) {
    const c = await post(`${GRAPH}/${t.pageId}/photos`, t.token, { url: pics[i], published: false, alt_text_custom: p.slides[i].alt });
    if (!c.ok || !c.j || !c.j.id) return { ok: false, error: "Facebook picture: " + said(c.j, c.t, "http " + c.r.status) };
    up.push({ media_fbid: c.j.id });
  }
  let f; try { f = await post(`${GRAPH}/${t.pageId}/feed`, t.token, { message: p.text.facebook, attached_media: up }); }
  catch (e) { return { ok: false, fatal: true, error: "Facebook gave no answer to the post itself, so it may be up: look at the Page (" + errText(e) + ")" }; }
  if (!f.ok || !f.j || !f.j.id) return { ok: false, fatal: f.r.status >= 500 || f.ok, error: "Facebook post: " + said(f.j, f.t, "http " + f.r.status) };
  return { ok: true, id: f.j.id, url: "https://www.facebook.com/" + f.j.id };
}

/* ---------------------------------------------------------------- TikTok */
async function ttSend(p) {
  if (!zReady()) return { ok: false, skipped: "picture posts reach TikTok through Zernio only" };
  const s = await kget(TT_STANDING); if (!s || !s.privacy) return { ok: false, skipped: "save the choices for scheduled TikTok posts first" };
  const z = await zPhotos("post-" + p.id, urls(p), s, p.text.tiktok);
  return z.ok ? { ok: false, pending: { z: z.publishId, priv: s.privacy === "SELF_ONLY", since: new Date().toISOString() }, note: "handed to Zernio; the next run checks that TikTok has it" } : z;
}

const SEND = { instagram: igSend, facebook: fbSend, tiktok: ttSend };
const finish = (net, r, ctx) => net === "tiktok" ? zFinish(r.pending) : NETWORKS[net].finish(r.pending, ctx);
const may = r => !r || (!r.ok && !r.pending && !r.skipped && !r.fatal && !r.gaveUp && (r.tries || 0) < TRIES && PASSING.test(String(r.error || "")));

export const readPost = id => kget(REC(id));
export const held = async () => new Set((await kv([["SMEMBERS", HELD]]))[0] || []);
export async function hold(id, on) {
  if (!book().posts.some(p => p.id === id)) throw new Error("no such post");
  await kv([[on ? "SADD" : "SREM", HELD, id]]); await log(on ? "held" : "released", { film: "post " + id });
  return { ok: true, id, held: !!on };
}

/* one post to every network that still needs it; `now` sends whatever the hour */
export async function sendPost(p, d, ctx) {
  const rec = (await readPost(p.id)) || { id: p.id, date: p.date, title: p.title, results: {} };
  for (const net of POST_NETS) {
    const r = rec.results[net];
    if (d.nets[net] === false || (d.posts.nets || {})[net] === false || ctx.left() < 45e3) continue;
    let n;
    if (r && r.pending) { try { n = await finish(net, r, ctx); } catch (e) { n = { ok: false, pending: r.pending, note: errText(e) }; } }
    else if (may(r)) {
      /* the mark goes in first: a run that dies in the middle is not repeated blindly */
      rec.results[net] = { ok: false, fatal: true, error: "the run stopped while sending: look at the network", tries: (r && r.tries) || 0 }; await kset(REC(p.id), rec);
      try { n = await SEND[net](p, ctx); } catch (e) { n = { ok: false, error: errText(e) }; }
      n.tries = ((r && r.tries) || 0) + 1;
    } else continue;
    n = { tries: (r && r.tries) || 1, ...n, at: new Date().toISOString() };
    if (!n.pending) delete n.pending;
    rec.results[net] = n; await kset(REC(p.id), rec);
    if (!n.skipped && !(r && r.pending && n.pending)) await log(n.ok ? "posted" : n.pending ? "pending" : "failed", { film: "post " + p.id, net, url: n.url || "", error: n.error || "", note: n.note || "" });
    if (!n.ok && !n.pending && !n.skipped) console.error("studio: " + net + " did not take the post " + p.id + ": " + n.error);
  }
  return rec;
}

export async function postsDue(d, date, hour, ctx) {
  if (!kvReady() || d.mode !== "auto" || !d.posts || !d.posts.on) return null;
  const H = Number(d.posts.hour), yesterday = today(new Date(Date.parse(date + "T12:00:00Z") - 864e5)), hands = await held(), out = [];
  for (const p of book().posts) {
    const mine = p.date === date && hour >= H && hour - H <= WINDOW;
    if (!mine && p.date !== yesterday) continue;
    if (hands.has(p.id)) continue;
    const rec = await readPost(p.id), rs = rec ? Object.values(rec.results) : [];
    if (!mine && !rs.some(r => r.pending)) continue;         // yesterday's: only what a network still has in hand
    if (rec && mine && POST_NETS.every(n => rec.results[n] && !rec.results[n].pending && !may(rec.results[n]))) continue;
    if (ctx.left() < 90e3 || (await kv([["SET", "rc:claim:post:" + p.id, "1", "NX", "EX", "600"]]))[0] !== "OK") continue;
    const done = await sendPost(p, d, ctx);
    out.push({ id: p.id, results: Object.fromEntries(Object.entries(done.results).map(([n, r]) => [n, r.ok ? "ok" : r.pending ? "pending" : r.error || r.skipped])) });
  }
  return out;
}

/* what the dashboard shows: the last week and everything still to come */
export async function postList() {
  const d = await dials(), from = today(new Date(Date.now() - 7 * 864e5)), hands = kvReady() ? await held() : new Set();
  const list = book().posts.filter(p => p.date >= from), recs = kvReady() ? await Promise.all(list.map(p => p.date <= today() ? readPost(p.id) : null)) : [];
  return { on: d.posts.on, hour: d.posts.hour, posts: list.map((p, i) => ({ id: p.id, date: p.date, title: p.title, slides: p.slides.length, cover: book().base + p.slides[0].file, text: p.text.facebook, held: hands.has(p.id), results: (recs[i] && recs[i].results) || {}, status: recs[i] && Object.values(recs[i].results).some(r => r.pending) ? "pending" : "" })) };
}
