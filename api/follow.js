/* Residual Continuum · the follow links, as data
   The main site reads this once per visit to show where to follow. Public
   names and addresses only: see api/_social.js for where they come from. */
import { follow, FOLLOW_LINE } from "./_social.js";

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") { res.statusCode = 405; res.setHeader("Allow", "GET, HEAD"); return res.end(); }
  const list = (await follow()).filter(s => s.url).map(({ net, label, url }) => ({ net, label, url }));
  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400");
  res.end(req.method === "HEAD" ? "" : JSON.stringify({ line: FOLLOW_LINE, follow: list }));
}
