"""Engraving toolkit for the site's plates.

An object is modelled as a signed distance field, lit, and then redrawn the way
a banknote is: parallel lines that follow the relief and swell with the light.
The output is plain SVG, one file per theme (name.svg dark, name-l.svg light).
Needs numpy, scipy, shapely, contourpy.
"""
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
import contourpy
from shapely.geometry import Polygon

W, H = 900, 780
ROOM = {  # room colour: dark theme, light theme
    'indigo': ('#9b8cf0', '#5b4bb0'), 'lapis': ('#6fa3dc', '#2f629c'), 'ochre': ('#e6a05c', '#a8622a'),
    'teal': ('#62c4bf', '#21807c'), 'malachite': ('#6cc093', '#2c7a52'), 'carnelian': ('#e67c68', '#b0432f'),
    'bronze': ('#d6b267', '#8a6a22'), 'rose': ('#de85a6', '#a8486e'),
}
INK = ('#f4e2c4', '#33261a')
GOLD = ('#f0c27c', '#94601f')
GLOW = ('#f3c983', '#eab35c')
DEEP = ('#12100f', '#efe6d6')


def f(v):
    s = '%.1f' % v
    return s[:-2] if s.endswith('.0') else s


def d_of(pts, close=False):
    """Compact relative path data."""
    p = np.round(np.asarray(pts, float), 1)
    out = ['M%s %s' % (f(p[0][0]), f(p[0][1]))]
    if len(p) > 1:
        q = np.diff(p, axis=0)
        s = 'l'
        for i, (x, y) in enumerate(q):
            a, b = f(x), f(y)
            s += ('' if i == 0 or a[0] == '-' else ' ') + a + ('' if b[0] == '-' else ' ') + b
        out.append(s)
    if close:
        out.append('z')
    return ''.join(out)


class Plate:
    def __init__(self, name, room, w=W, h=H):
        self.name, self.room, self.el, self.defs, self.w, self.h = name, room, [], [], w, h

    def add(self, s):
        self.el.append(s)

    def path(self, d, fill='none', stroke=None, w=1, o=1, extra=''):
        s = '<path d="%s" fill="%s"' % (d, fill)
        if stroke:
            s += ' stroke="%s" stroke-width="%s"' % (stroke, f(w) if w >= .1 else w)
        if o != 1:
            s += ' opacity="%s"' % round(o, 2)
        self.add(s + ' %s/>' % extra)

    def line(self, pts, stroke='{ink}', w=1, o=1, close=False, fill='none', extra=''):
        self.path(d_of(pts, close), fill, stroke, w, o, 'stroke-linejoin="round" stroke-linecap="round" ' + extra)

    def circle(self, x, y, r, fill='none', stroke=None, w=1, o=1, extra=''):
        s = '<circle cx="%s" cy="%s" r="%s" fill="%s"' % (f(x), f(y), f(r), fill)
        if stroke:
            s += ' stroke="%s" stroke-width="%s"' % (stroke, w)
        self.add(s + (' opacity="%s"' % round(o, 2) if o != 1 else '') + ' %s/>' % extra)

    def disc(self, x, y, r, a=.55, b=.04, angle=(0, 0, 1, 1), room='{room}'):
        """The off-centre sun behind each object."""
        i = 'g%d' % len(self.defs)
        self.defs.append('<linearGradient id="%s" x1="%s" y1="%s" x2="%s" y2="%s"><stop stop-color="%s" stop-opacity="%s"/>'
                         '<stop offset="1" stop-color="%s" stop-opacity="%s"/></linearGradient>' % ((i,) + angle + (room, a, room, b)))
        self.circle(x, y, r, 'url(#%s)' % i)

    def grad(self, c1, c2, x1=0, y1=0, x2=W, y2=H, o1=1, o2=1):
        i = 'g%d' % len(self.defs)
        self.defs.append('<linearGradient id="%s" gradientUnits="userSpaceOnUse" x1="%s" y1="%s" x2="%s" y2="%s"><stop stop-color="%s" stop-opacity="%s"/>'
                         '<stop offset="1" stop-color="%s" stop-opacity="%s"/></linearGradient>' % (i, x1, y1, x2, y2, c1, o1, c2, o2))
        return 'url(#%s)' % i

    def ribbons(self, polys, fill, o=1):
        self.path(''.join(d_of(p, True) for p in polys), fill, o=o)

    def save(self, folder):
        body = ''.join(self.el)
        defs = '<defs>%s</defs>' % ''.join(self.defs) if self.defs else ''
        n = 0
        for t, suf in ((0, ''), (1, '-l')):
            s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d">%s%s</svg>\n' % (self.w, self.h, defs, body)
            for k, v in (('{ink}', INK), ('{gold}', GOLD), ('{deep}', DEEP), ('{room}', ROOM[self.room]), ('{glow}', GLOW)):
                s = s.replace(k, v[t])
            for k, v in ROOM.items():
                s = s.replace('{%s}' % k, v[t])
            open('%s/%s%s.svg' % (folder, self.name, suf), 'w').write(s)
            n = len(s)
        print('%-14s %4d KB' % (self.name, n // 1024))


# ---------- ribbons: a line whose width carries the tone -----------------------
def ribbon(pts, half, tol=.14, minw=.16, taper=True):
    """Split a line where it has no width and return closed outlines."""
    pts, half = np.asarray(pts, float), np.asarray(half, float)
    on = half > minw
    out, i, n = [], 0, len(pts)
    while i < n:
        if not on[i]:
            i += 1
            continue
        j = i
        while j + 1 < n and on[j + 1]:
            j += 1
        if j - i >= 2:
            p, h = pts[i:j + 1], half[i:j + 1].copy()
            if taper:
                h[0] = h[-1] = .05
            t = np.gradient(p, axis=0)
            t /= np.maximum(np.hypot(t[:, 0], t[:, 1]), 1e-6)[:, None]
            nrm = np.c_[-t[:, 1], t[:, 0]]
            q = np.r_[p + nrm * h[:, None], (p - nrm * h[:, None])[::-1]]
            g = Polygon(q).simplify(tol, preserve_topology=False)
            if not g.is_empty:
                for a in (g.geoms if hasattr(g, 'geoms') else [g]):
                    c = np.array(a.exterior.coords)[:-1]
                    if len(c) > 2:
                        out.append(c)
        i = j + 1
    return out


def closed(q, hw, tol=.18):
    """A ribbon that joins up with itself: two overlapping halves, no seam."""
    n = len(q)
    k = n // 2
    q3, h3 = np.r_[q, q[:3]], np.r_[hw, hw[:3]]
    return ribbon(q3[:k + 3], h3[:k + 3], tol, taper=False) + ribbon(q3[k:n + 3], h3[k:n + 3], tol, taper=False)


def hatch(poly, tone, gap=3.4, slope=0, wmax=.46, step=5):
    """Fill a flat polygon with straight engraved lines; tone(x, y) in 0..1."""
    from shapely.geometry import LineString
    x0, y0, x1, y1 = poly.bounds
    dy = np.tan(np.radians(slope)) * (x1 - x0)
    out = []
    for y in np.arange(y0 - abs(dy) + gap / 2, y1 + abs(dy), gap):
        l = poly.intersection(LineString([(x0 - 1, y), (x1 + 1, y + dy)]))
        for s in (l.geoms if hasattr(l, 'geoms') else [l]):
            if s.is_empty or s.geom_type != 'LineString' or s.length < 1.5:
                continue
            a, b = np.array(s.coords)[[0, -1]]
            q = np.linspace(a, b, max(3, int(s.length / step)))
            out += ribbon(q, np.clip(tone(q[:, 0], q[:, 1]), 0, 1) * gap * wmax + .12, taper=False)
    return out


# ---------- signed distance fields ---------------------------------------------
def V(*a):
    return np.array(a, np.float32)


def rot(p, ax, deg):
    a = np.radians(deg)
    c, s = np.cos(a), np.sin(a)
    q = p.copy()
    i, j = [(1, 2), (2, 0), (0, 1)]['xyz'.index(ax)]
    q[..., i] = c * p[..., i] + s * p[..., j]
    q[..., j] = -s * p[..., i] + c * p[..., j]
    return q


def ln(p):
    return np.sqrt((p * p).sum(-1))


def box(p, b, r=0.):
    q = np.abs(p) - (V(*b) - r)
    return ln(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r


def sphere(p, r):
    return ln(p) - r


def ellipsoid(p, r):
    r = V(*r)
    k0, k1 = ln(p / r), ln(p / (r * r))
    return k0 * (k0 - 1) / np.maximum(k1, 1e-6)


def cyl(p, r, h, e=0.):
    dx = np.hypot(p[..., 0], p[..., 2]) - r + e
    dy = np.abs(p[..., 1]) - h + e
    return np.minimum(np.maximum(dx, dy), 0) + np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) - e


def capsule(p, a, b, r):
    a, b = V(*a), V(*b)
    pa, ba = p - a, b - a
    h = np.clip((pa * ba).sum(-1) / (ba * ba).sum(), 0, 1)
    return ln(pa - ba * h[..., None]) - r


def torus(p, R, r):
    return np.hypot(np.hypot(p[..., 0], p[..., 2]) - R, p[..., 1]) - r


def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def extrude(d2, z, h, e=0.):
    dz = np.abs(z) - h + e
    d2 = d2 + e
    return np.minimum(np.maximum(d2, dz), 0) + np.hypot(np.maximum(d2, 0), np.maximum(dz, 0)) - e


def render(sdf, eye, look, fov=30, light=(-.6, .75, .5), res=.6, far=40, steps=110, shadow=True, ground=None, amb=.1):
    """Returns tone, depth and hit id (0 none, 1 object, 2 ground) on a grid of W*res by H*res."""
    w, h = int(W * res), int(H * res)
    eye, look = V(*eye), V(*look)
    z = look - eye
    z /= np.linalg.norm(z)
    x = np.cross(z, V(0, 1, 0))
    x /= np.linalg.norm(x)
    y = np.cross(x, z)
    k = np.tan(np.radians(fov / 2))
    u = (np.arange(w) + .5 - w / 2) / (h / 2) * k
    v = -(np.arange(h) + .5 - h / 2) / (h / 2) * k
    uu, vv = np.meshgrid(u.astype(np.float32), v.astype(np.float32))
    rd = z + uu[..., None] * x + vv[..., None] * y
    rd = (rd / ln(rd)[..., None]).reshape(-1, 3).astype(np.float32)

    def march(o, d, tmax, n):
        t = np.full(len(o), .02, np.float32)
        hit = np.zeros(len(o), bool)
        near = np.ones(len(o), np.float32)
        act = np.arange(len(o))
        for _ in range(n):
            if not len(act):
                break
            s = sdf(o[act] + d[act] * t[act][:, None])
            near[act] = np.minimum(near[act], np.maximum(s, 0) * 14 / np.maximum(t[act], .05))
            hh = s < .0015 * (1 + t[act] * .15)
            hit[act[hh]] = True
            t[act] += np.maximum(s, .001) * .85
            act = act[~hh & (t[act] < tmax)]
        return t, hit, near

    o = np.broadcast_to(eye, rd.shape).astype(np.float32)
    t, hit, _ = march(o, rd, far, steps)
    ids = hit.astype(np.int8)
    if ground is not None:
        tg = np.where(rd[:, 1] < -1e-4, (ground - eye[1]) / np.minimum(rd[:, 1], -1e-4), 1e9)
        g = (tg < far) & (~hit | (tg < t))
        ids[g] = 2
        t = np.where(g, tg, t).astype(np.float32)
    idx = np.where(ids > 0)[0]
    p = o[idx] + rd[idx] * t[idx][:, None]
    e = .002
    n = np.stack([sdf(p + V(*(e * np.eye(3)[i]))) - sdf(p - V(*(e * np.eye(3)[i]))) for i in range(3)], -1)
    n /= np.maximum(ln(n), 1e-9)[:, None]
    n[ids[idx] == 2] = V(0, 1, 0)
    L = V(*light)
    L /= np.linalg.norm(L)
    dif = np.clip((n * L).sum(-1), 0, 1)
    sh = np.ones(len(p), np.float32)
    if shadow:
        _, sh_hit, near = march(p + n * .012, np.broadcast_to(L, p.shape).astype(np.float32), 12, 50)
        sh = np.where(sh_hit, 0, np.clip(near, 0, 1))
    ao = np.zeros(len(p), np.float32)
    for q in (.05, .15, .35):
        ao += np.clip((q - sdf(p + n * q)) / q, 0, 1) / 3
    rim = np.clip(1 + (n * rd[idx]).sum(-1), 0, 1) ** 3
    tone = np.zeros(w * h, np.float32)
    tone[idx] = np.clip((amb + .12 * (n[:, 1] * .5 + .5) + .85 * dif * sh) * (1 - .6 * ao) + .22 * rim, 0, 1)
    dep = np.full(w * h, np.nan, np.float32)
    dep[idx] = t[idx]
    pos = np.full((w * h, 3), 99., np.float32)
    pos[idx] = p
    return dict(pos=pos.reshape(h, w, 3), tone=tone.reshape(h, w), depth=dep.reshape(h, w), id=ids.reshape(h, w), k=1 / res)


def outlines(mask, k, smooth=.8, tol=.35, minlen=18):
    m = gaussian_filter(np.pad(mask.astype(float), 2), smooth)
    out = []
    for l in contourpy.contour_generator(z=m).lines(.5):
        q = (l - 1.5) * k
        if len(q) >= minlen:
            g = Polygon(q).simplify(tol)
            if not g.is_empty and hasattr(g, 'exterior'):
                out.append(np.array(g.exterior.coords)[:-1])
    return out


def engrave(pl, r, gap=6.2, slope=-10, relief=26, fill=None, wmax=.47, gamma=.9, ids=(1,), edge=.9, back=.94, floor=.0, tone_mul=None, o=1, edges=True):
    """Draw one rendered object as swelling lines that ride over its relief."""
    k, dep = r['k'], r['depth']
    m = np.isin(r['id'], ids)
    if not m.any():
        return
    tone = np.where(m, r['tone'], 0)
    if tone_mul is not None:
        tone = tone * tone_mul
    if back:
        obj = outlines(m, k)
        pl.path(''.join(d_of(q, True) for q in obj), '{deep}', o=back, extra='fill-rule="evenodd"')
    med = np.nanmedian(dep[m])
    dz = np.where(m, dep - med, 0)
    wgt = gaussian_filter(m.astype(float), 2.2)
    dz = gaussian_filter(dz, 2.2) / np.maximum(wgt, .05)
    span = np.percentile(np.abs(dz[m]), 95) + 1e-6
    dz = np.clip(dz / span, -1.2, 1.2) * relief
    a = np.radians(slope)
    h, w = m.shape
    xs = np.arange(-40, W + 40, 3.2)
    polys = []
    for y0 in np.arange(-W * abs(np.tan(a)) - relief - 20, H + W * abs(np.tan(a)) + relief + 20, gap):
        y = y0 + np.tan(a) * (xs - W / 2)
        for _ in range(3):   # settle the line onto the displaced surface
            c = map_coordinates(dz, [np.clip(y / k, 0, h - 1), np.clip(xs / k, 0, w - 1)], order=1, mode='nearest')
            y2 = y0 + np.tan(a) * (xs - W / 2) - c
            y = .5 * y + .5 * y2
        inside = (xs >= 0) & (xs < W) & (y >= 0) & (y < H)
        yi, xi = np.clip(y / k, 0, h - 1), np.clip(xs / k, 0, w - 1)
        tt = map_coordinates(tone, [yi, xi], order=1)
        mm = m[yi.astype(int), xi.astype(int)] & inside
        hw = np.where(mm, (floor + (1 - floor) * np.clip(tt, 0, 1) ** gamma) * gap * wmax, 0)
        jump = np.abs(np.diff(y, prepend=y[0])) > 9
        hw[jump] = 0
        polys += ribbon(np.c_[xs, y], hw)
    pl.ribbons(polys, fill or '{ink}', o)
    if edges and edge:
        # creases and silhouettes, from jumps in depth
        for q in outlines(m, k):
            pl.line(q, fill or '{ink}', edge, .75, close=True)


def noise(shape, scale, seed=0, octaves=3):
    rng = np.random.default_rng(seed)
    out = np.zeros(shape)
    for o in range(octaves):
        s = scale / 2 ** o
        n = gaussian_filter(rng.standard_normal(shape), s, mode='wrap')
        out += n / n.std() / 1.8 ** o
    return out / out.std()


def fade(cx, cy, rx, ry, k, p=1.6):
    h, w = int(H / k), int(W / k)
    yy, xx = np.mgrid[0:h, 0:w] * k
    return np.clip(1.25 - (np.hypot((xx - cx) / rx, (yy - cy) / ry)) ** p, 0, 1)


def catmull(P, n=16, close=False):
    P = np.asarray(P, float)
    P = np.r_[P[-1:], P, P[:2]] if close else np.r_[P[:1], P, P[-1:]]
    out = []
    t = np.linspace(0, 1, n, endpoint=False)[:, None]
    for a, b, c, d in zip(P[:-3], P[1:-2], P[2:-1], P[3:]):
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    out = np.concatenate(out)
    return out if close else np.r_[out, P[-2:-1]]


def stars(pl, n, seed, x=(0, W), y=(0, H * .6), o=.6):
    rng = np.random.default_rng(seed)
    d = ''
    for _ in range(n):
        d += 'M%s %sh0' % (f(rng.uniform(*x)), f(rng.uniform(*y)))
    pl.path(d, stroke='{ink}', w=1.8, o=o, extra='stroke-linecap="round"')
