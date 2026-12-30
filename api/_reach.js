/* Residual Continuum · the Studio, catching up
   ===========================================================================
   The poster picks a film once: as soon as one network has it, it counts as
   done and is never offered to the others. So whenever a network was down
   (Facebook and Instagram from 2 Dec 2026), it missed those films for good.

   At each catch-up hour (dials.catchup.hours, UTC) one film that already went
   out somewhere is sent to the networks that missed it, the most watched
   first. It never sends a film to a network that has it, and leaves out what
   is held, retired or replaced, the ledgers and the teasers. A Facebook post from
   before the app was public counts as missed (neverSeen in _studio.js). In "approve" mode
   it waits in the console for a yes, like any other post.
--------------------------------------------------------------------------- */
import { kv, K, kget, plan, available, getTok, isLedger, log, neverSeen } from "./_studio.js";
import { zReady } from "./_zernio.js";
import { TT_STANDING, netStatus } from "./_nets.js";

/* X is left out: its API is paid per post. TikTok joins once it goes through Zernio and the owner has saved
   his choices for scheduled posts: every older film is new there. */
const NETS = ["instagram", "facebook", "youtube", "tiktok"];
const open = async n => (await netStatus(n)).connected &&
  (n !== "tiktok" || (zReady() && ((await getTok(n)) || {}).via === "zernio" && !!(await kget(TT_STANDING))));
const REST_DAYS = 10;                                   // a film that failed to catch up is not picked again before this
const hh = h => String(h).padStart(2, "0");

const pairs = v => Array.isArray(v) ? Object.fromEntries(v.reduce((a, x, i) => (i % 2 ? a[a.length - 1].push(x) : a.push([x]), a), [])) : (v || {});

/* films that went out somewhere, with the networks in `nets` that lack them, best first */
export async function missed(nets) {
  const [posted, skip, av, seen] = [pairs((await kv([["HGETALL", K.posted]]))[0]), new Set((await kv([["SMEMBERS", K.skip]]))[0] || []), await available(), (await kget("rc:x:mx:last")) || {}];
  const has = {}, note = (id, net) => (has[id] = has[id] || new Set()).add(net);
  const unseen = [];
  for (const k of Object.keys(posted)) { const i = k.lastIndexOf("|"), id = k.slice(0, i), net = k.slice(i + 1); note(id, net); if (neverSeen(net, posted[k])) unseen.push([id, net]); }
  /* films put on YouTube by hand are known only to the Explorer's reading, by their title */
  for (const f of seen.films || []) for (const n of Object.keys(f.nets || {})) note(f.film, n);
  for (const [id, net] of unseen) has[id].delete(net);
  const views = Object.fromEntries((seen.films || []).map(f => [f.film, Number(f.total) || 0]));
  return plan().films
    .filter(f => has[f.id] && !f.hold && !skip.has(f.id) && !isLedger(f) && av.films[f.id])
    .map(f => ({ film: f, nets: nets.filter(n => !has[f.id].has(n)), views: views[f.id] || 0 }))
    .filter(x => x.nets.length)
    .sort((a, b) => b.views - a.views || a.film.order - b.film.order);
}

export async function catchUp(d, date, hour, ctx, P) {
  const C = d.catchup || {};
  if (!C.on) return null;
  const due = (C.hours || []).filter(h => h <= hour && hour - h < 3).pop();
  if (due == null) return null;
  const key = "C" + hh(due);
  if (ctx.left() < 150e3 || await P.readSlot(date, key)) return null;
  const nets = [];
  for (const n of NETS) if (d.nets[n] !== false && await open(n)) nets.push(n);
  if (!nets.length || !(await P.claim(date, key))) return null;

  const recent = new Set();
  for (const k of (await kv([["ZRANGEBYSCORE", K.days, String(Date.now() - REST_DAYS * 864e5), "+inf"]]))[0] || []) {
    const [dt, h] = k.split("#"); if (!/^C/.test(h)) continue;
    const r = await P.readSlot(dt, h); if (r) recent.add(r.film);
  }
  const pick = (await missed(nets)).find(x => !recent.has(x.film.id));
  if (!pick) return null;
  const f = pick.film;
  const rec = { date, hour: key, kind: "catchup", film: f.id, title: f.title, verdict: f.verdict, nets: pick.nets, status: "queued", results: {}, at: new Date().toISOString(), by: "catch-up" };
  rec.words = await P.compose(f, d);
  await P.writeSlot(rec);
  await log("queued", { film: f.id, date, hour: key, mode: d.mode, kind: "catchup" });
  return d.mode === "auto" ? P.sendRecord(rec, { began: Date.now(), budget: ctx.left() - 20e3 }) : rec;
}
