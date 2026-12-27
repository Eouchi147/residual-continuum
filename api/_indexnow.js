/* Tells Bing, and the search engines that share its notices (Yandex, Naver, Seznam), about new pages.
   ===========================================================================
   IndexNow needs one proof: a file at the root of the site that is named after the key and holds it.
   The key is public by design, it opens nothing. Google and Brave do not use IndexNow.

   fresh()      once a day from the hourly job (api/studio.js): what the sitemap dates yesterday or today
   everything() after a change that touches many pages: the owner's action ?action=indexnow */
const HOST = "residualcontinuum.com", KEY = "7c7cfc6d48235e6e4f8f1f03aa0c147c";

async function sitemap() {
  const r = await fetch("https://" + HOST + "/sitemap.xml", { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error("sitemap " + r.status);
  return [...(await r.text()).matchAll(/<url><loc>([^<]+)<\/loc>([\s\S]*?)<\/url>/g)].map(m => ({ url: m[1], date: (/<(?:lastmod|video:publication_date)>(\d{4}-\d\d-\d\d)/.exec(m[2]) || [])[1] || "" }));
}
async function tell(urls) {
  if (!urls.length) return { ok: true, sent: 0 };
  const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", signal: AbortSignal.timeout(15000), headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: "https://" + HOST + "/" + KEY + ".txt", urlList: urls.slice(0, 10000) }) });
  return { ok: r.status === 200 || r.status === 202, status: r.status, sent: urls.length };
}
/* never throws: a search engine that is away must not disturb the posting */
const safe = async f => { try { return await f(); } catch (e) { return { ok: false, error: String((e && e.message) || e).slice(0, 160) }; } };
export const everything = () => safe(async () => tell((await sitemap()).map(p => p.url)));
export const fresh = (now = Date.now()) => safe(async () => { const since = new Date(now - 864e5).toISOString().slice(0, 10); return tell((await sitemap()).filter(p => p.date >= since).map(p => p.url)); });
