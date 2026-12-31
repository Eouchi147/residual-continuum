/* Residual Continuum · the Studio, TikTok through Zernio
   ===========================================================================
   TikTok makes every post from an app it has not audited private, and does not
   audit tools that only serve their owner's accounts. So the films go to TikTok
   through Zernio (zernio.com), whose app is allowed to post publicly. Chosen by
   the owner on 23 Dec 2026 (docs/memory/DECISIONS.md, D51).

   ZERNIO_API_KEY in Vercel turns this file on; api/_nets.js then uses it in
   place of TikTok's own API, behind the same console panel. The film's bytes
   are uploaded to Zernio first: it refuses links that redirect, as ours do.
   The post is then lined up for a minute later and followed until TikTok has it.

   What was sent is remembered per film (rc:tt:z:<film>), so a retry asks about
   the first post before it ever makes a second one.
--------------------------------------------------------------------------- */
import crypto from "node:crypto";
import { env, kv, kget, kset, getTok, putTok, clip } from "./_studio.js";

const API = "https://zernio.com/api/v1";
const COVER_MS = 2000;                                  // the films open on an empty frame
const WAIT_H = 60;                                      // TikTok may process a post for up to 48 hours
const memo = id => "rc:tt:z:" + id;
export const zReady = () => !!env("ZERNIO_API_KEY");

async function call(method, path, body, headers = {}) {
  const r = await fetch(API + path, { method, headers: { authorization: "Bearer " + env("ZERNIO_API_KEY"), ...(body ? { "content-type": "application/json" } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(45e3) });
  const t = await r.text().catch(() => ""); let j = null; try { j = JSON.parse(t); } catch { }
  const e = j && j.error;
  return { ok: r.ok && !!j, status: r.status, j: j || {}, error: "Zernio: " + clip(String((e && e.message) || e || (j && j.message) || "no readable answer"), 180) + " (http " + r.status + ")" };
}

/* the console's Connect button: finds the TikTok account connected in Zernio */
export async function zConnect() {
  const x = await call("GET", "/accounts?platform=tiktok"); if (!x.ok) return { ok: false, error: x.error };
  const want = String(env("ZERNIO_TIKTOK") || "").replace(/^@/, "").toLowerCase();
  const all = (x.j.accounts || []).filter(a => a.platform === "tiktok" && a.isActive !== false && (!want || String(a.username || "").replace(/^@/, "").toLowerCase() === want));
  if (!all.length) return { ok: false, error: "connect the TikTok account in Zernio first, then press Connect again" };
  if (all.length > 1) return { ok: false, error: "Zernio has several TikTok accounts: put the right username in ZERNIO_TIKTOK in Vercel" };
  const a = all[0], who = "@" + String(a.username || a.displayName || "").replace(/^@/, "");
  if (a.needsReconnection) return { ok: false, error: "TikTok has signed " + who + " out of Zernio: reconnect it there" };
  await putTok("tiktok", { via: "zernio", account: String(a._id), who });
  return { ok: true, who };
}
export async function zAccount() {
  const t = await getTok("tiktok");
  return t && t.via === "zernio" && t.account ? { ok: true, account: t.account, who: t.who || "" } : { ok: false, skipped: "TikTok is not connected: press Connect in the console" };
}
/* is the access alive? */
export async function zAccess() {
  const a = await zAccount(); if (!a.ok) return a;
  const x = await call("GET", "/accounts?platform=tiktok"); if (!x.ok) return { ok: false, error: x.error };
  const m = (x.j.accounts || []).find(q => String(q._id) === a.account);
  return m && m.isActive !== false && !m.needsReconnection ? { ok: true, token: "" } : { ok: false, error: "TikTok is no longer connected in Zernio: reconnect it there" };
}

/* what TikTok allows this account today, in the shape the console's panel reads */
export async function zCreator() {
  const a = await zAccount(); if (!a.ok) return { ok: false, error: a.skipped };
  const x = await call("GET", "/accounts/" + encodeURIComponent(a.account) + "/tiktok/creator-info?mediaType=video"); if (!x.ok) return { ok: false, error: x.error };
  const c = x.j.creator || {}, l = x.j.postingLimits || {}, i = l.interactionSettings || {}, off = k => !!(i[k] && i[k].enabled === false);
  if (c.canPostMore === false) return { ok: false, error: "TikTok is blocking posts from this account for now: look in Zernio for the reason" };
  return { ok: true, nickname: String(c.nickname || ""), username: a.who.replace(/^@/, ""), avatar: String(c.avatarUrl || ""),
    options: (x.j.privacyLevels || []).map(p => String((p && p.value) || p)), commentOff: off("allow_comment"), duetOff: off("allow_duet"), stitchOff: off("allow_stitch"),
    maxSec: Number(l.maxVideoDurationSec) || 0 };
}

const target = post => ((post && post.platforms) || []).find(p => p.platform === "tiktok") || {};
/* one of: done, failed, gone, unknown (Zernio did not answer), waiting */
async function look(id) {
  const x = await call("GET", "/posts/" + encodeURIComponent(id));
  if (x.status === 404) return { state: "gone" };
  if (!x.ok || !x.j.post) return { state: "unknown", error: x.error };
  const t = target(x.j.post), s = String(t.status || x.j.post.status || "");
  if (s === "published") return { state: "done", id: String(t.platformPostId || id), url: String(t.platformPostUrl || "") };
  if (s === "failed" || s === "cancelled") return { state: "failed", error: clip(String(t.errorMessage || s), 200), temporary: t.errorSource === "platform" || t.errorSource === "system" };
  return { state: "waiting", note: clip(String(t.errorMessage || "TikTok is still processing"), 200) };
}

/* one film, with the owner's choices s = {privacy, comment, duet, stitch, brandOrganic, brandContent} */
export async function zPost(f, s, caption, filmBytes) {
  const a = await zAccount(); if (!a.ok) return a;
  const past = await kget(memo(f.id));
  if (past && past.id) {
    const was = await look(past.id);
    if (was.state === "done" || was.state === "waiting") return { ok: true, publishId: past.id };
    if (was.state === "unknown") return { ok: false, error: was.error };
  }
  /* the same key for every try of one post; a new one only after TikTok refused it */
  const key = past && !past.id ? past.key : crypto.randomUUID();
  await kset(memo(f.id), { key });
  const bytes = await filmBytes(f.id);
  const p = await call("POST", "/media/presign", { filename: f.id + ".mp4", contentType: "video/mp4", size: bytes.length });
  if (!p.ok || !p.j.uploadUrl || !p.j.publicUrl) return { ok: false, error: p.error };
  const up = await fetch(p.j.uploadUrl, { method: "PUT", headers: { "content-type": "video/mp4" }, body: bytes, signal: AbortSignal.timeout(120e3) });
  if (!up.ok) return { ok: false, error: "Zernio upload: http " + up.status };
  const x = await call("POST", "/posts", {
    content: String(caption || "").slice(0, 2200), externalId: f.id, scheduledFor: new Date(Date.now() + 60e3).toISOString(),
    mediaItems: [{ type: "video", url: p.j.publicUrl }], platforms: [{ platform: "tiktok", accountId: a.account }],
    tiktokSettings: { privacy_level: s.privacy, allow_comment: !!s.comment, allow_duet: !!s.duet, allow_stitch: !!s.stitch,
      content_preview_confirmed: true, express_consent_given: true,          // the owner's own press, or the choices he saved for scheduled posts
      video_cover_timestamp_ms: COVER_MS, video_made_with_ai: true,          // the narrators are AI voices, and TikTok asks for the label
      ...(s.brandContent || s.brandOrganic ? { commercialContentType: s.brandContent ? "brand_content" : "brand_organic", isBrandOrganicPost: !!s.brandOrganic, brandPartnerPromote: !!s.brandContent } : {}) },
  }, { "Idempotency-Key": key });
  const id = String((x.j.post && x.j.post._id) || (x.j.details && x.j.details.existingPostId) || "");
  if (!id) return { ok: false, error: x.error };
  await kset(memo(f.id), { key, id, at: new Date().toISOString() });
  return { ok: true, publishId: id };
}

/* a picture post: TikTok shows the pictures as slides; Zernio fetches them from their public addresses */
export async function zPhotos(ref, pictures, s, caption) {
  const a = await zAccount(); if (!a.ok) return a;
  const past = await kget(memo(ref));
  if (past && past.id) {
    const was = await look(past.id);
    if (was.state === "done" || was.state === "waiting") return { ok: true, publishId: past.id };
    if (was.state === "unknown") return { ok: false, error: was.error };
  }
  const key = past && !past.id ? past.key : crypto.randomUUID();
  await kset(memo(ref), { key });
  const x = await call("POST", "/posts", {
    content: String(caption || "").slice(0, 2200), externalId: ref, scheduledFor: new Date(Date.now() + 60e3).toISOString(),
    mediaItems: pictures.map(url => ({ type: "image", url })), platforms: [{ platform: "tiktok", accountId: a.account }],
    tiktokSettings: { privacy_level: s.privacy, allow_comment: !!s.comment, content_preview_confirmed: true, express_consent_given: true },
  }, { "Idempotency-Key": key });
  const id = String((x.j.post && x.j.post._id) || (x.j.details && x.j.details.existingPostId) || "");
  if (!id) return { ok: false, error: x.error };
  await kset(memo(ref), { key, id, at: new Date().toISOString() });
  return { ok: true, publishId: id };
}

/* for the console's panel, in the words TikTok's own API uses */
export async function zStatus(id) {
  const x = await look(id);
  return { status: x.state === "done" ? "PUBLISH_COMPLETE" : x.state === "failed" || x.state === "gone" ? "FAILED" : "PROCESSING",
    fail_reason: x.state === "failed" || x.state === "gone" ? x.error || "the post is no longer in Zernio" : "", publicaly_available_post_id: x.state === "done" ? [x.id] : [] };
}
/* for the poster: done, refused, or ask again at the next run */
export async function zFinish(p) {
  const x = await look(p.z), since = p.since || new Date().toISOString();
  if (x.state === "done") return { ok: true, id: x.id, url: x.url, private: p.priv || undefined };
  if (x.state === "failed") return { ok: false, error: "TikTok refused: " + x.error + (x.temporary ? " (temporary)" : "") };
  if (x.state === "gone") return { ok: false, error: "the post was deleted in Zernio", gaveUp: true };
  if (Date.now() - Date.parse(since) > WAIT_H * 3600e3) return { ok: false, error: "TikTok never finished processing it", gaveUp: true };
  return { ok: false, pending: { ...p, since }, at: new Date().toISOString(), note: x.note || x.error || "" };
}
