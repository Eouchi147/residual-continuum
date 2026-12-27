/* Draws the site's mark and the pictures the social profiles use.
   ===========================================================================
     node tools/brand.mjs

   Served with the site:
     favicon.ico (16, 32, 48), apple-touch-icon.png (180)
     icons/icon-192.png, icons/icon-512.png, icons/maskable-512.png
     og/logo.png (512)          the logo search engines read (index.html, api/page.js)
   Kept in the repository only, to upload by hand (.vercelignore leaves them out):
     docs/brand/avatar.png            profile picture on every network
     docs/brand/youtube-banner.jpg    2560 x 1440; the words sit in the part every device shows
     docs/brand/x-header.jpg          3 to 1; X shows only the middle 1250 of 1500 across
     docs/brand/facebook-cover.jpg    the words clear the crop on phones and the picture on the left

   Needs what tools/share-cards.mjs needs: Playwright with Chromium, the two typefaces
   from npm (@fontsource/newsreader, @fontsource/inter) in FONTS, and images/plates. */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const ROOT = process.cwd();
const PLATES = process.env.PLATES || path.join(ROOT, "images", "plates"), FONTS = process.env.FONTS || path.join(ROOT, "node_modules", "@fontsource");
const uri = (f, t) => "data:" + t + ";base64," + fs.readFileSync(f).toString("base64");

/* ---- the mark: a sun on the horizon and its reflection, inside a ring ---- */
function mark(small, pad = 0) {
  const HY = 600, R = small ? 250 : 236, line = small ? 40 : 14, ring = small ? 54 : 22, o = [];
  const box = 75 - pad, size = 930 + 2 * pad;
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box} ${box} ${size} ${size}" width="100%" height="100%" style="display:block"><defs>
<radialGradient id="bg" gradientUnits="userSpaceOnUse" cx="540" cy="596" r="577"><stop offset="0" stop-color="#6d3f1d"/><stop offset=".42" stop-color="#2c1d13"/><stop offset="1" stop-color="#100f0e"/></radialGradient>
<linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9c0"/><stop offset=".55" stop-color="#f4bd70"/><stop offset="1" stop-color="#d9823c"/></linearGradient>
<clipPath id="up"><rect y="-400" x="-400" width="1880" height="${HY + 400}"/></clipPath><clipPath id="in"><circle cx="540" cy="540" r="410"/></clipPath></defs>
<rect x="${box}" y="${box}" width="${size}" height="${size}" fill="url(#bg)"/><g clip-path="url(#in)">`);
  if (!small) for (let i = 1; i < 9; i++) o.push(`<circle cx="540" cy="${HY}" r="${R + 18 + i * 21}" fill="none" stroke="#f0b46c" stroke-opacity="${(.62 * (1 - i / 9.5)).toFixed(2)}" stroke-width="${(7 - i * .6).toFixed(1)}" clip-path="url(#up)"/>`);
  o.push(`<circle cx="540" cy="${HY}" r="${R}" fill="url(#sun)" clip-path="url(#up)"/>`);
  if (small) [[690, 230, 1], [780, 130, .75]].forEach(([y, w, a]) => o.push(`<rect x="${540 - w}" y="${y}" width="${2 * w}" height="38" rx="19" fill="#f4bd70" opacity="${a}"/>`));
  else for (let y = HY + 34, k = 0; y < 950; k++) {
    const t = (y - HY) / 350, h = 15 - 7 * t, w = (R + 40) * (1 - .72 * t) + (k % 2 ? 18 : -10);
    o.push(`<rect x="${(540 - w).toFixed(0)}" y="${y.toFixed(0)}" width="${(2 * w).toFixed(0)}" height="${h.toFixed(1)}" rx="${(h / 2).toFixed(1)}" fill="#f4bd70" opacity="${(1 - .72 * t).toFixed(2)}"/>`);
    y += h + 20 + 8 * t;
  }
  o.push(`</g><rect x="138" y="${HY - line / 2}" width="804" height="${line}" fill="#f8f3ea"/><circle cx="540" cy="540" r="410" fill="none" stroke="#f8f3ea" stroke-width="${ring}"/></svg>`);
  return o.join("");
}

/* ---- the banners: the site's engraved plates, its headline and its night sky ---- */
const face = (fam, pkg, w) => `@font-face{font-family:${fam};src:url(${uri(path.join(FONTS, pkg, "files", `${pkg}-latin-${w}-normal.woff2`), "font/woff2")})}`;
const plate = (n, x, y, w, mask) => `<img src="${uri(path.join(PLATES, n + ".svg"), "image/svg+xml")}" style="left:${x}px;top:${y}px;width:${w}px;${mask || ""}">`;
function stars(W, H, n) {
  let s = 4; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 9; i++) r();
  return `<svg width="${W}" height="${H}" style="position:absolute;inset:0">` + Array.from({ length: n }, () => `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * H).toFixed(0)}" r="${[.8, 1, 1.3, 1.9][Math.floor(r() * 4)]}" fill="#f5e6cf" opacity="${(.12 + r() * .48).toFixed(2)}"/>`).join("") + "</svg>";
}
const words = (x, y, fs, ks) => `<i style="left:${x - 24}px;top:${y - 20}px;width:${fs * 7}px;height:${fs * 4.4}px"></i><div style="left:${x}px;top:${y}px">
<b style="font:600 ${ks}px/1 I;letter-spacing:.2em;color:#f0c78c;text-transform:uppercase;margin-bottom:${Math.round(fs * .26)}px">Residual Continuum</b>
<b style="font:500 ${fs}px/.98 N;letter-spacing:-.028em">History is older<br>and stranger than<br>you were taught.</b>
<b style="font:600 ${Math.round(ks * .92)}px/1 I;letter-spacing:.02em;color:#cfc3b2;margin-top:${Math.round(fs * .32)}px">A new case every day. Weigh it yourself.</b></div>`;
const css = m => `-webkit-mask-image:${m};-webkit-mask-composite:source-in;mask-composite:intersect`;
const FLOOR = css("linear-gradient(90deg,transparent 2%,rgba(0,0,0,.35) 14%,#000 30%,#000 70%,rgba(0,0,0,.35) 88%,transparent 98%),linear-gradient(180deg,#000 74%,rgba(0,0,0,.4) 88%,transparent 98%)");
const RING = css("radial-gradient(circle,#000 41%,transparent 41.4%)");
const banner = (W, H, n, body) => `<!DOCTYPE html><meta charset="utf-8"><style>${face("N", "newsreader", 500)}${face("I", "inter", 600)}body{margin:0;width:${W}px;height:${H}px;overflow:hidden;position:relative;background:#121110;color:#f8f3ea}
img,i,div{position:absolute}i{background:#121110;-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent)}b{display:block;white-space:nowrap}</style>${stars(W, H, n)}${body}`;
const BANNERS = [
  ["youtube-banner", 2560, 1440, 1, 460, plate("comet", 120, -130, 1180, css("linear-gradient(180deg,#000 54%,transparent 63%)")) + plate("world", 1960, -90, 700, "opacity:.42") + plate("timeline", -560, 392, 980, RING) + plate("dig", 1180, 985, 1380, css("linear-gradient(180deg,transparent,#000 24%)")) + plate("reads", 1190, 478, 540, FLOOR) + plate("earth", 1600, 490, 490) + plate("corrections", 1915, 492, 520) + plate("glossary", 2300, 484, 470) + words(545, 549, 88, 21)],
  ["x-header", 1500, 500, 2, 130, plate("reads", 625, 8, 560, FLOOR) + plate("earth", 985, 52, 400) + plate("corrections", 1215, 44, 410) + words(166, 50, 68, 15)],
  ["facebook-cover", 1640, 624, 1.25, 170, plate("timeline", -470, 10, 760, RING) + plate("reads", 745, 62, 620, FLOOR) + plate("earth", 1150, 120, 470) + plate("corrections", 1420, 70, 440) + words(292, 142, 76, 18)],
];

const br = await chromium.launch();
async function shot(html, w, h, scale, opt) {
  const p = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  const b = await p.screenshot(opt); await p.close(); return b;
}
const icon = (px, small, pad) => shot(`<body style="margin:0">${mark(small, pad)}`, px, px, 1, { type: "png" });
/* an .ico is a small table followed by the pictures themselves */
function ico(pics) {
  const head = Buffer.alloc(6 + 16 * pics.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(pics.length, 4);
  let at = head.length;
  pics.forEach(([px, b], i) => { const o = 6 + 16 * i; head[o] = px; head[o + 1] = px; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(b.length, o + 8); head.writeUInt32LE(at, o + 12); at += b.length; });
  return Buffer.concat([head, ...pics.map(p => p[1])]);
}
const save = (f, b) => { const p = path.join(ROOT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, b); console.log(f, (b.length / 1024).toFixed(0) + " KB"); };

save("favicon.ico", ico([[16, await icon(16, true, 0)], [32, await icon(32, true, 0)], [48, await icon(48, true, 0)]]));
save("apple-touch-icon.png", await icon(180, false, 20));
save("icons/icon-192.png", await icon(192, false, 0));
save("icons/icon-512.png", await icon(512, false, 0));
save("icons/maskable-512.png", await icon(512, false, 110));   /* room for a round or rounded cut */
save("og/logo.png", await icon(512, false, 0));
save("docs/brand/avatar.png", await icon(1080, false, 0));
for (const [name, w, h, scale, n, body] of BANNERS) save(`docs/brand/${name}.jpg`, await shot(banner(w, h, n, body), w, h, scale, { type: "jpeg", quality: 90 }));
await br.close();
