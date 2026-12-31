/* Residual Continuum · the Studio, what the dashboard reads
   ===========================================================================
   One answer for the whole of admin.html's Today and Results pages, so the
   page never has to know where a number lives. Read only, except
   publishDiscovery(), which runs the daily discovery's own handler.

   needsYou() is the heart of it: everything that waits for the owner, from
   every corner of the studio (a post to approve, a network that failed, an
   idea from the AI, a comment it would not answer alone), as one list, the
   most urgent first. It is plain logic on plain data, with no store access.
--------------------------------------------------------------------------- */
import { env, kv, kvReady, kget, K, dials, plan, longFilms, teasers, available, shape, siteUrl, errText, NETS } from "./_studio.js";
import { NETWORKS, netStatus } from "./_nets.js";
import { calendar } from "./_poster.js";
import { proposals } from "./_director.js";
import { runway } from "./_course.js";

const hash = raw => { if (!Array.isArray(raw)) return raw || {}; const o = {}; for (let i = 0; i < raw.length; i += 2) o[raw[i]] = raw[i + 1]; return o; };
const safe = (p, d) => Promise.resolve(p).catch(() => d);
const H = 3600e3;
export const needsReconnect = text => /token|expired|session|permission|oauth|log ?in|reconnect|not authorized|unauthori[sz]ed/i.test(String(text || ""));

/* ------------------------------------------------- what waits for the owner */
export function needsYou({ dials: d, setup = {}, records = [], nets = [], posted = {}, props = [], orders = [], flags = [], runway: rw = null, lastRun = "", now = Date.now() }) {
  const out = [];
  const missing = [["password", "ADMIN_PASSWORD"], ["store", "a store (Upstash Redis)"], ["cron", "CRON_SECRET"], ["ai", "OPENROUTER_API_KEY"]].filter(([k]) => setup[k] === false).map(([, t]) => t);
  if (missing.length) out.push({ kind: "setup", level: 0, missing });

  if (lastRun && now - Date.parse(lastRun) > 2.5 * H) out.push({ kind: "stopped", level: 0, since: lastRun });

  /* posts waiting for a yes, the soonest slot first */
  for (const r of records.filter(r => r.status === "queued").reverse())
    out.push({ kind: "approve", level: 1, date: r.date, hour: r.hour, film: r.film, title: r.title || r.film });

  /* a network that refused films in the last three days, one line for each
     network; a film that reached it since, or a network switched off, is no
     longer a trouble */
  const fails = {};
  for (const r of records) {
    const at = Date.parse(r.date + "T12:00:00Z"); if (now - at > 3.5 * 24 * H) continue;
    for (const [net, x] of Object.entries(r.results || {})) {
      if (!x || x.ok || x.pending || x.skipped || d.nets[net] === false || posted[r.film + "|" + net]) continue;
      (fails[net] = fails[net] || []).push({ date: r.date, hour: r.hour, film: r.film, title: r.title || r.film, error: String(x.error || "no reason given") });
    }
  }
  for (const [net, posts] of Object.entries(fails)) out.push({ kind: "failed", level: 1, net, posts, reconnect: posts.some(p => needsReconnect(p.error)) });

  /* switched on, but with nobody signed in (TikTok waits for its own audit) */
  for (const n of nets) if (d.nets[n.net] !== false && !n.connected && n.net !== "tiktok" && !fails[n.net]) out.push({ kind: "connect", level: 2, net: n.net, ready: n.ready });

  for (const p of props) out.push({ kind: "idea", level: 2, id: p.id, tool: p.tool, args: p.args || {}, why: p.why || "", at: p.at });

  /* the AI's requests to the owner, without the ones the lines above already say */
  const said = /^(Posts to \S+ keep failing|Connect \S+ or switch it off|The hourly runs have stopped|Posts stuck in processing)$/;
  for (const o of orders) if (o.status === "open" && o.for === "sam" && !said.test(o.title)) out.push({ kind: "request", level: 2, id: o.id, title: o.title, why: o.why || "", at: o.at });

  for (const f of flags) out.push({ kind: "comment", level: 2, id: f.id, net: f.net, film: f.film, comment: f.comment, why: f.why || "", draft: f.draft || "", at: f.at });

  if (rw && d.mode !== "off" && rw.shorts && rw.shorts.days != null && rw.shorts.days < 14) out.push({ kind: "runway", level: 2, days: rw.shorts.days, ready: rw.shorts.ready });

  return out.sort((a, b) => a.level - b.level);
}

async function postedMap() { return kvReady() ? hash((await kv([["HGETALL", K.posted]]))[0]) : {}; }

export async function pilot(setup) {
  const E = await import("./_explorer.js"), Vs = await import("./_visits.js"), G = await import("./_engage.js");
  const ready = kvReady();
  const [d, posted, cal, props, orders, flags, rw, beat, brief, series, reading, thought, visits, nets] = await Promise.all([
    dials(), safe(postedMap(), {}), ready ? safe(calendar(4, 3), { records: [], upcoming: [] }) : { records: [], upcoming: [] },
    safe(proposals(), []), safe(E.orders(), []), ready ? safe(kget(G.KE.flags), null) : null, safe(runway(), null), ready ? safe(kget("rc:x:beat"), null) : null,
    safe(E.brief(), null), safe(E.readSeries(35), []), safe(E.lastReading(), null), safe(E.lastThink(), null), safe(Vs.visitSummary(30), null),
    Promise.all(Object.keys(NETWORKS).map(n => netStatus(n)))]);
  const count = Object.fromEntries(NETS.map(n => [n, 0]));
  for (const k of Object.keys(posted)) { const n = k.split("|")[1]; if (n in count) count[n]++; }
  const an = (thought && thought.analysis) || {};
  return {
    at: new Date().toISOString(), site: siteUrl(), dials: d, repliesOn: d.replies !== false,
    needs: needsYou({ dials: d, setup, records: cal.records, nets, posted, props, orders, flags: (flags && flags.items) || [], runway: rw, lastRun: (beat && beat.run) || "" }),
    upcoming: cal.upcoming, records: cal.records.map(r => ({ date: r.date, hour: r.hour, film: r.film, title: r.title, kind: r.kind || "short", status: r.status, results: r.results || {} })),
    runway: rw, nets: nets.map(n => ({ ...n, posted: count[n.net] || 0 })),
    series, goals: brief ? brief.goals : [], insights: brief ? brief.insights : [],
    summary: an.summary || "", wins: an.wins || [], problems: an.problems || [], thoughtAt: (thought && thought.at) || "",
    top: ((reading && reading.films) || []).slice(0, 12).map(f => ({ film: f.film, title: f.title, kind: f.kind, total: f.total, nets: f.nets })),
    byHour: (reading && reading.byHour) || {}, readAt: (reading && reading.at) || "",
    visits: visits ? { live: visits.live, today: visits.today.visits, week: visits.week, series: visits.series, sources: visits.last7.sources.slice(0, 6), pages: visits.last7.pages.slice(0, 6), avgSecs: visits.last7.avgSecs, allTime: visits.allTime } : null,
    /* a network that would not give its view counts reads as 0 in the series: say so instead of showing the 0 */
    unread: Object.fromEntries(["youtube", "facebook", "instagram"].map(n => [n, (reading && reading[n] && (reading[n].error || reading[n].insights)) || ""]).filter(([, t]) => t)),
  };
}

/* ------------------------------------------------------------ every film */
export async function films() {
  const E = await import("./_explorer.js");
  const [av, posted, reading] = await Promise.all([available(), safe(postedMap(), {}), safe(E.lastReading(), null)]);
  let done = [], skip = [], pins = [];
  if (kvReady()) [done, skip, pins] = await kv([["SMEMBERS", K.done], ["SMEMBERS", K.skip], ["LRANGE", K.pins, "0", "-1"]]);
  const D = new Set(done || []), S = new Set(skip || []), P = pins || [];
  const views = Object.fromEntries(((reading && reading.films) || []).map(f => [f.film, f.total]));
  const nets = {}; for (const k of Object.keys(posted)) { const [id, n] = k.split("|"); (nets[id] = nets[id] || []).push(n); }
  const row = f => ({ id: f.id, kind: f.kind || "short", title: f.yt_title || f.title, hook: f.hook || "", series: f.series || "", verdict: f.verdict || "",
    made: !!av.films[f.id], posted: D.has(f.id) || !!nets[f.id], nets: nets[f.id] || [], held: S.has(f.id), pin: P.indexOf(f.id) + 1, views: views[f.id] ?? null });
  return { films: [...plan().films.map(row), ...longFilms().map(row), ...teasers().map(row)], farmError: av.error || "" };
}

/* ------------------------------------------- today's discovery, by hand */
/* The same handler the cron calls: it reads the index first, so a day that is
   already published is skipped, never written twice. */
export async function publishDiscovery() {
  if (!env("CRON_SECRET")) return { ok: false, error: "CRON_SECRET is not set in Vercel" };
  const run = (await import("./draft.js")).default;
  let code = 200, body = null;
  const res = { status(c) { code = c; return res; }, json(o) { body = o; return res; } };
  try { await run({ url: "/api/draft", headers: { authorization: "Bearer " + env("CRON_SECRET") } }, res); }
  catch (e) { return { ok: false, error: errText(e) }; }
  if (code !== 200) return { ok: false, error: (body && body.error) || "http " + code };
  return { ok: true, title: (body && body.title) || "", skipped: (body && body.skipped) || "" };
}

/* ------------------------------------------ a film's words, to edit */
/* shape() adds the sources, the link and the hashtags around a film's own
   words, so the console edits the words alone: saving the whole post would
   carry those lines twice. Where shape() leaves custom words out (a long
   film's description), the words are shown and not editable. */
export function editable(f, custom = {}) {
  const MARK = "\u0001";
  const whole = w => String(w.text != null ? w.text : w.description || "");
  return Object.fromEntries(NETS.map(net => {
    const full = shape(f, net, custom[net]), text = whole(full), frame = whole(shape(f, net, MARK)), at = frame.indexOf(MARK);
    if (at < 0) return [net, { edit: false, text, after: "", title: full.title || "" }];
    const before = frame.slice(0, at), after = frame.slice(at + 1);
    const own = custom[net] || (text.startsWith(before) && text.endsWith(after) ? text.slice(before.length, text.length - after.length) : String(f.caption || ""));
    return [net, { edit: true, text: String(own).trim(), after: after.trim(), title: full.title || "" }];
  }));
}
export async function filmEdit(f) {
  return editable(f, kvReady() ? hash((await safe(kv([["HGETALL", K.cap(f.id)]]), [{}]))[0]) : {});
}
