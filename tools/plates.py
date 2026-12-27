"""Draws every plate in images/plates. Run: python3 tools/plates.py [name ...]"""
import sys, os
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engrave import *

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'images', 'plates')
ALL = {}


def plate(room, w=W, h=H):
    def deco(fn):
        def run():
            np.random.seed(1)
            pl = Plate(fn.__name__, room, w, h)
            fn(pl)
            pl.save(OUT)
        ALL[fn.__name__] = run
        return fn
    return deco


# ---------- objects -------------------------------------------------------------
@plate('ochre')
def reads(pl):
    """Two T-shaped pillars, one behind the other."""
    pl.disc(560, 300, 250, .75, .05)

    def pillar(p, s=1.):
        shaft = box(p - V(0, 1.5 * s, 0), (.26 * s, 1.5 * s, .52 * s), .05)
        cap = box(rot(p - V(0, 3.15 * s, .12 * s), 'x', 4), (.29 * s, .42 * s, 1.0 * s), .07)
        d = smin(shaft, cap, .09)
        # arm along the broad side, hand on the belly, belt
        for sx in (-1, 1):
            q = p * V(sx, 1, 1)
            arm = capsule(q, (.27 * s, 2.45 * s, -.1 * s), (.27 * s, 1.35 * s, .02 * s), .05 * s)
            arm = np.minimum(arm, capsule(q, (.27 * s, 1.35 * s, .02 * s), (.27 * s, 1.12 * s, .5 * s), .05 * s))
            d = smin(d, arm, .03)
        belt = box(p - V(0, .78 * s, 0), (.29 * s, .09 * s, .55 * s), .02)
        return np.minimum(d, belt)

    def sdf(p):
        a = pillar(rot(p - V(0, 0, 0), 'y', -52))
        b = pillar(rot(p - V(2.5, 0, -2.6), 'y', -78), .92)
        bench = np.maximum(np.abs(np.hypot(p[..., 0] + .5, p[..., 2] + 1.2) - 5.2) - .45, np.abs(p[..., 1] - .3) - .3)
        return np.minimum(np.minimum(a, b), bench)
    r = render(sdf, (-3.4, 1.7, 8.6), (.55, 1.75, 0), 30, light=(-.8, .55, .35), ground=0)
    engrave(pl, r, ids=(2,), gap=7, slope=0, relief=8, back=0, tone_mul=fade(470, 700, 470, 150, r['k']) * .75, fill='{room}', edges=False)
    engrave(pl, r, gap=5.6, slope=-14, relief=30, fill=pl.grad('{ink}', '{room}', 300, 100, 700, 780))


@plate('ochre')
def why(pl):
    """An Acheulean handaxe: teardrop, flaked on both faces."""
    pl.disc(600, 420, 270, .7, .03, (1, 0, 0, 1))
    rng = np.random.default_rng(23)

    def half(wy):
        return 1.08 * np.sqrt(np.clip(1 - (1 - np.minimum(wy / .36, 1)) ** 2, 0, 1)) * np.where(wy > .36, np.clip(np.cos(np.clip((wy - .36) / .64, 0, 1) * np.pi / 2), 0, 1) ** .82, 1) + .001

    # each flake scar is a shallow bite by a large ball, struck from the edge inwards
    cuts = []
    for n, rad, R, dep in ((17, .93, .62, .17), (12, .62, .95, .13), (7, .3, 1.3, .1), (3, .06, 1.5, .08)):
        for i in range(n):
            wy = np.clip((i + rng.uniform(.2, .8)) / n * 2, 0, 2)
            side = 1 if wy <= 1 else -1
            wy = wy if wy <= 1 else 2 - wy
            hx = float(half(np.array(wy)))
            x, y = side * rad * hx + rng.normal(0, .05), wy * 3.1 - 1.4
            th = .46 * (1 - .35 * wy) * np.sqrt(max(0, 1 - min(1, abs(x) / hx) ** 1.8))
            nx = np.array((side * .75 * rad, .1, 1.)); nx /= np.linalg.norm(nx)
            cuts.append((np.array((x, y, th)) + nx * (R - dep * rng.uniform(.7, 1.25)), R))

    def sdf(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]
        wy = np.clip((y + 1.4) / 3.1, 0, 1)
        h = half(wy)
        th = .46 * (1 - .35 * wy) * np.sqrt(np.clip(1 - np.clip(np.abs(x) / h, 0, 1) ** 1.8, 0, 1))
        d = np.maximum(np.abs(z) - th, np.maximum(np.abs(x) - h, np.abs(y - .15) - 1.56)) * .55
        for c, R in cuts:
            d = np.maximum(d, R - ln(p - V(*c)))
        return d
    r = render(lambda p: sdf(rot(rot(p, 'z', 22), 'y', 14)), (0, .1, 9), (.0, .15, 0), 23.5, light=(-.8, .75, .62), steps=170, amb=.1, shadow=False)
    engrave(pl, r, gap=5.6, slope=-24, relief=36, gamma=1.5, fill=pl.grad('{ink}', '{room}', 250, 60, 720, 760))


@plate('bronze')
def power(pl):
    """A lock plate; the light is on the other side."""
    pl.disc(620, 330, 300, .55, .03)

    def sdf(p):
        plate_ = box(p, (1.75, 2.45, .16), .1)
        ring = torus(rot(p - V(0, .35, .16), 'x', 90), 1.02, .1)
        ring2 = torus(rot(p - V(0, .35, .14), 'x', 90), 1.34, .045)
        d = smin(plate_, np.minimum(ring, ring2), .05)
        for sx in (-1, 1):
            for sy in (-1, 1):
                d = np.minimum(d, sphere(p - V(1.42 * sx, 2.1 * sy, .14), .13))
        x, y = p[..., 0], p[..., 1]
        hole = np.minimum(np.hypot(x, y - .62) - .4, np.maximum(np.abs(x) - (.17 + (.62 - y) * .17), np.maximum(y - .62, -.75 - y)))
        d = smax(d, -hole, .06)
        return d
    r = render(lambda p: sdf(rot(rot(p, 'y', 30), 'z', -5)), (0, 0, 11), (0, 0, 0), 29, light=(-.7, .7, .6))
    beam = pl.grad('{glow}', '{glow}', 430, 330, 60, 760, .55, 0)
    engrave(pl, r, gap=5.6, slope=-8, relief=26, fill=pl.grad('{ink}', '{room}', 250, 80, 700, 760))
    pl.el.insert(1, '<path d="M380 180h180v360h-180z" fill="{glow}"/>')
    pl.path('M446 300L470 470L230 780L-110 780z', beam)


@plate('indigo')
def method(pl):
    """A pair of scales out of balance: one stone against one feather."""
    pl.disc(520, 250, 235, .7, .04)

    def sdf(p):
        post = cyl(p - V(0, .3, 0), .075, 2.6, .02)
        d = smin(post, sphere(p - V(0, 2.95, 0), .16), .1)
        foot = np.minimum(cyl(p - V(0, -2.3, 0), .85, .09, .04), cyl(p - V(0, -2.12, 0), .5, .1, .05))
        d = smin(d, foot, .12)
        t = np.radians(13)
        A, B = V(-2.35 * np.cos(t), 2.55 - 2.35 * np.sin(t), 0), V(2.35 * np.cos(t), 2.55 + 2.35 * np.sin(t), 0)
        d = np.minimum(d, capsule(p, A, B, .06))
        for P, L in ((A, 2.0), (B, 2.0)):
            d = np.minimum(d, sphere(p - P, .11))
            for i in range(3):
                a = i * 2.094 + .5
                d = np.minimum(d, capsule(p, P, P + V(.82 * np.cos(a), -L, .82 * np.sin(a)), .013))
            q = p - (P - V(0, L - .42, 0))
            bowl = np.maximum(np.abs(sphere(q, .95)) - .03, q[..., 1] + .42)
            d = np.minimum(d, bowl)
        q = rot(p - (A - V(0, 1.98, 0)), 'z', 14)
        stone = ellipsoid(q - V(0, .05, 0), (.52, .4, .46))
        stone = smax(stone, (q * V(.6, .7, .4)).sum(-1) - .33, .05)
        stone = smax(stone, (q * V(-.7, .5, .5)).sum(-1) - .33, .05)
        return np.minimum(d, stone * .8)
    r = render(lambda p: sdf(rot(p, 'y', -24)), (0, 1.0, 13.5), (.15, .45, 0), 27, light=(-.6, .8, .5), steps=150)
    engrave(pl, r, gap=4.6, slope=-6, relief=22, fill=pl.grad('{ink}', '{room}', 250, 60, 700, 740), floor=.1)
    # the feather, floating just above the higher pan
    t = np.linspace(0, 1, 60)
    sp = np.c_[596 + 150 * t, 318 - 104 * t - 26 * np.sin(t * np.pi)]
    pl.line(sp, '{gold}', 1.8)
    for i in range(5, 58):
        a, b = sp[i], sp[min(i + 1, 59)] - sp[i - 1]
        n = np.array([-b[1], b[0]]) / np.hypot(*b)
        tt = b / np.hypot(*b)
        L = 21 * np.sin(np.pi * (i - 4) / 56) ** .6
        for s in (-1, 1):
            pl.line([a, a + tt * 9 + n * s * L * .6, a + tt * 20 + n * s * L], '{gold}', .9, .85)


@plate('indigo')
def persistence(pl):
    """A moai, and the question still echoing off it."""
    pl.disc(560, 300, 235, .7, .03, (1, 0, 0, 1))

    def sdf(p):
        x, y, z = np.abs(p[..., 0]), p[..., 1], p[..., 2]
        q = np.stack([x, y, z], -1)
        head = box(rot(p - V(0, 1.0, 0), 'x', -5), (.68, 1.35, .62), .28)
        brow = box(q - V(0, 1.72, .62), (.66, .13, .16), .1)
        nose = capsule(q, (0, 1.68, .72), (0, .92, 1.02), .15)
        nose = smin(nose, sphere(q - V(.13, .88, .92), .15), .1)
        d = smin(smin(head, brow, .12), nose, .1)
        d = smax(d, -ellipsoid(q - V(.36, 1.42, .74), (.26, .17, .2)), .08)
        lips = np.minimum(box(q - V(0, .47, .74), (.34, .055, .14), .05), box(q - V(0, .3, .72), (.32, .055, .14), .05))
        d = smin(d, lips, .06)
        chin = box(q - V(0, -.12, .56), (.5, .2, .24), .14)
        d = smin(d, chin, .14)
        ear = box(q - V(.74, .95, -.05), (.08, .72, .17), .06)
        d = smin(d, ear, .05)
        body = box(q - V(0, -1.75, -.12), (1.12, 1.35, .62), .42)
        neck = box(q - V(0, -.45, -.05), (.56, .5, .48), .2)
        d = smin(d, smin(neck, body, .25), .16)
        return d
    r = render(lambda p: sdf(rot(p, 'y', 38)), (0, .55, 11.5), (.05, .1, 0), 25, light=(-.75, .7, .32), ground=None)
    m = r['id'] == 1
    from scipy.ndimage import distance_transform_edt
    dist = gaussian_filter(distance_transform_edt(~m), 11) * r['k']
    cg = contourpy.contour_generator(z=dist)
    for i in range(1, 12):
        for l in cg.lines(i * i * 1.9 + i * 15):
            pl.line(Polygon(l * r['k']).simplify(.5).exterior.coords if len(l) > 3 and np.allclose(l[0], l[-1]) else l[::3] * r['k'], '{room}', 1.3, .62 * (1 - i / 12.5))
    engrave(pl, r, gap=5.8, slope=-9, relief=44, fill=pl.grad('{ink}', '{room}', 250, 40, 650, 780))


@plate('malachite')
def support(pl):
    """A cairn: every passer-by adds one stone."""
    pl.disc(590, 260, 215, .7, .04)
    S = [(0, .28, 1.35, .30, .95, 3), (.14, .80, 1.02, .25, .8, -5), (-.1, 1.26, .86, .23, .66, 7), (.12, 1.70, .62, .24, .55, -9), (-.02, 2.13, .5, .2, .42, 5), (.07, 2.48, .33, .17, .3, -12), (.0, 2.78, .2, .14, .19, 10)]

    def sdf(p):
        d = np.full(p.shape[:-1], 99., np.float32)
        for i, (x, y, a, b, c, r_) in enumerate(S):
            q = rot(rot(p - V(x, y, 0), 'z', r_), 'y', i * 47)
            e = ellipsoid(q, (a, b, c)) + .018 * np.sin(q[..., 0] * 5 + i) * np.sin(q[..., 2] * 6 + i * 2)
            d = np.minimum(d, e * .8)
        for x, z, s in ((-1.9, .7, .22), (2.1, .3, .3), (1.55, 1.2, .16), (-2.6, -.6, .3)):
            d = np.minimum(d, ellipsoid(p - V(x, s * .5, z), (s * 1.4, s * .7, s)) * .8)
        return d
    r = render(sdf, (-1.2, 1.9, 9.6), (.0, 1.35, 0), 25, light=(-.7, .65, .4), ground=0, steps=150)
    engrave(pl, r, ids=(2,), gap=8, slope=0, relief=6, back=0, tone_mul=fade(470, 650, 460, 130, r['k']) * .7, fill='{room}', edges=False)
    engrave(pl, r, gap=5.6, slope=-10, relief=26, fill=pl.grad('{ink}', '{room}', 250, 80, 650, 740))
    pl.circle(454, 92, 5, '{gold}')


@plate('rose')
def explore(pl):
    """A run of doorways, each one stepped to the side of the last."""
    cols = ['rose', 'ochre', 'bronze', 'malachite', 'teal', 'lapis', 'indigo']
    x, y, w, h = 470, 420, 620, 860
    for i, c in enumerate(cols):
        def arch(x, y, w, h):
            t = np.linspace(np.pi, 0, 40)
            top = np.c_[x + w / 2 * np.cos(t), y - h / 2 + w / 2 - w / 2 * np.sin(t)]
            return np.r_[[[x - w / 2, y + h / 2]], top, [[x + w / 2, y + h / 2]]]
        g = pl.grad('{%s}' % c, '{deep}', x - w / 2, y - h / 2, x + w / 2, y + h / 2, .95, 1)
        pl.path(d_of(arch(x, y, w, h), True), '{deep}')
        pl.path(d_of(arch(x, y, w, h), True), g, o=.42 + .06 * i)
        polys = []
        for j in range(1, 11):    # engraved reveal, lines thicken towards the light
            s = j / 11
            q = arch(x + s * s * 10, y, w - 9 * j * w / 620, h - 9 * j * w / 620)
            q = q[1:-1]
            tone = np.clip(.75 - .75 * (q[:, 0] - x) / w * 2, .08, 1) * (1.05 - s * .7)
            q = np.r_[[[q[0][0], y + h / 2]], q, [[q[-1][0], y + h / 2]]]
            tone = np.r_[tone[0], tone, tone[-1]]
            polys += ribbon(q, tone * 2.1 * w / 620 + .2)
        pl.ribbons(polys, '{ink}', .8)
        nw = w * .72
        x, y, w, h = x + (26 if i % 2 else 44) * w / 620, y + h * .055, nw, h * .74
    pl.path(d_of(arch(x, y, w, h), True), '{glow}')
    # floor light
    pl.path('M%s %sL%s %sL330 780L90 780z' % (f(x - w / 2), f(y + h / 2), f(x + w / 2), f(y + h / 2)), pl.grad('{glow}', '{glow}', x, y + h / 2, 200, 780, .7, 0))


@plate('ochre')
def start(pl):
    """Eleven steps up to a lit doorway."""
    pl.disc(640, 270, 250, .6, .03)

    def sdf(p):
        d = np.full(p.shape[:-1], 99., np.float32)
        for i in range(11):
            d = np.minimum(d, box(p - V(.0, (.26 * (i + 1) - 1.9) / 2, -i * .42), (1.55, (.26 * (i + 1) + 1.9) / 2, .24), .012))
        top = box(p - V(0, .48, -11 * .42 - .75), (1.55, 2.38, 1.0), .01)
        d = np.minimum(d, top)
        door = box(p - V(0, 2.86 + 1.4, -5.4), (1.55, 1.7, .28), .03)
        hole = box(p - V(0, 2.86 + .95, -5.4), (.72, 1.2, 1.), .0)
        lint = box(p - V(0, 2.86 + 2.35, -5.1), (1.05, .17, .2), .02)
        return np.minimum(np.minimum(d, np.maximum(door, -hole)), lint)
    r = render(sdf, (-6.6, 5.2, 10.4), (.35, 2.75, -2.2), 31, light=(-.75, .62, .55))
    engrave(pl, r, gap=5.2, slope=-6, relief=18, fill=pl.grad('{ink}', '{room}', 250, 60, 700, 780))
    eye, look = np.array((-6.6, 5.2, 10.4)), np.array((.35, 2.75, -2.2))
    q = [project((x, y, -5.45), eye, look, 31) for x, y in ((-.72, 2.86), (-.72, 5.0), (.72, 5.0), (.72, 2.86))]
    pl.el.insert(1, '<path d="%s" fill="{glow}"/>' % d_of(q, True))


@plate('teal')
def faiths(pl):
    """Twelve oil lamps, one for each tradition on the page."""
    pl.disc(600, 330, 280, .5, .02)
    P = [(-2.3, -1.3, 1.2), (-1.2, -1.55, 1.9), (.1, -1.75, 2.1), (1.5, -1.6, 1.7), (2.7, -1.2, .9), (-1.7, -.5, 0), (-.4, -.72, .5), (.95, -.62, .2), (2.2, -.35, -.5), (.2, .35, -1.4), (1.55, .5, -1.6), (2.75, .85, -2.0)]

    def lamp(p):
        body = ellipsoid(p, (.46, .2, .4))
        body = smax(body, p[..., 1] - .1, .04)
        spout = capsule(p, (-.3, .0, 0), (-.68, .1, 0), .115)
        d = smin(body, spout, .1)
        d = smax(d, -ellipsoid(p - V(.02, .16, 0), (.26, .16, .22)), .03)
        d = np.minimum(d, torus(rot(p - V(.5, .02, 0), 'x', 90), .14, .04))
        return smin(d, cyl(p - V(0, -.2, 0), .24, .05, .02), .04)

    def sdf(p):
        d = np.full(p.shape[:-1], 99., np.float32)
        for i, c in enumerate(P):
            q = p - V(*c)
            near = ln(q) - 1.1
            v = np.where(near < .4, lamp(rot(q, 'y', (i * 37) % 50 - 25)) * .8, near + .2)
            shelf = box(q - V(0, -.36, 0), (.62, .1, .5), .03)
            d = np.minimum(d, np.minimum(v, shelf))
        return d
    r = render(sdf, (-2.4, 2.1, 12), (.35, -.25, 0), 27, light=(-.5, .8, .5), steps=120)
    engrave(pl, r, gap=4.6, slope=-6, relief=16, fill=pl.grad('{ink}', '{room}', 150, 150, 750, 720))
    # flames at the projected spouts
    eye, look = np.array((-2.4, 2.1, 12.)), np.array((.35, -.25, 0.))
    z = (look - eye) / np.linalg.norm(look - eye)
    xx = np.cross(z, (0, 1, 0)); xx /= np.linalg.norm(xx)
    yy = np.cross(xx, z)
    for i, c in enumerate(P):
        a = np.radians((i * 37) % 50 - 25)
        w = np.array(c) + np.array((-.72 * np.cos(a), .16, .72 * np.sin(a) * 1.0))
        v = w - eye
        s = H / 2 / np.tan(np.radians(13.5)) / v.dot(z)
        X, Y = W / 2 + v.dot(xx) * s, H / 2 - v.dot(yy) * s
        pl.circle(X, Y - 20, 46, 'url(#fl)')
        pl.path('M%s %sc-11 -9 -6 -24 1 -38c6 12 13 28 -1 38z' % (f(X), f(Y)), '{gold}')
        pl.path('M%s %sc-5 -5 -3 -12 0 -18c4 6 6 13 0 18z' % (f(X), f(Y - 2)), '{ink}')
    pl.defs.append('<radialGradient id="fl"><stop stop-color="{glow}" stop-opacity=".6"/><stop offset="1" stop-color="{glow}" stop-opacity="0"/></radialGradient>')


@plate('carnelian')
def play(pl):
    """The Royal Game of Ur: twenty squares, five rosettes."""
    pl.disc(610, 270, 240, .65, .04)
    cells = [(c, r) for c in range(4) for r in range(3)] + [(4, 1), (5, 1)] + [(c, r) for c in (6, 7) for r in range(3)]
    ros = [(0, 0), (0, 2), (3, 1), (6, 0), (6, 2)]
    pcs = [((1, 1), 1), ((2, 0), 1), ((4, 1), 1), ((7, 1), 2), ((3, 2), 1)]

    def sdf(p):
        d = np.full(p.shape[:-1], 99., np.float32)
        for c, r in cells:
            q = p - V(c - 3.5, 0, r - 1)
            t = box(q, (.485, .3, .485), .03)
            if (c, r) in ros:
                a = np.arctan2(q[..., 2], q[..., 0])
                rr = np.hypot(q[..., 0], q[..., 2])
                t = smax(t, -np.maximum(rr - .36 * (.62 + .38 * np.abs(np.cos(a * 4))), .24 - q[..., 1]), .02)
            else:
                for dx in (-.2, .2):
                    for dz in (-.2, .2):
                        t = smax(t, -(np.hypot(np.hypot(q[..., 0] - dx, q[..., 2] - dz), (q[..., 1] - .32) * 1.4) - .075), .02)
            d = np.minimum(d, t)
        for (c, r), n in pcs:
            for k in range(n):
                d = np.minimum(d, cyl(p - V(c - 3.5, .39 + .18 * k, r - 1), .33, .08, .04))
        for x, z, a in ((-1.7, 2.6, 20), (-.4, 3.1, 70)):
            q = rot(p - V(x, -.05, z), 'y', a)
            tet = np.maximum(np.maximum(-q[..., 1] - .2, (q * V(.82, .57, 0)).sum(-1) - .22), np.maximum((q * V(-.41, .57, .71)).sum(-1) - .22, (q * V(-.41, .57, -.71)).sum(-1) - .22))
            d = np.minimum(d, tet)
        return d
    r = render(lambda p: sdf(rot(p, 'y', -34)), (0, 8.2, 11.5), (.1, 0, .35), 33, light=(-.65, .7, .1), ground=-.3, steps=120)
    engrave(pl, r, ids=(2,), gap=8, slope=0, relief=4, back=0, tone_mul=fade(470, 480, 430, 260, r['k']) * .4, fill='{room}', edges=False)
    engrave(pl, r, gap=5, slope=-12, relief=14, fill=pl.grad('{ink}', '{room}', 150, 100, 800, 700))


@plate('rose')
def corrections(pl):
    """A broken bowl, mended along the cracks in gold."""
    pl.disc(590, 300, 245, .65, .04)

    def sdf(p):
        y = p[..., 1]
        rr = np.hypot(p[..., 0], p[..., 2])
        prof = 1.9 * np.sqrt(np.clip(1 - ((y - 1.25) / 2.15) ** 2, 0, 1))
        d = np.maximum(np.maximum(np.abs(rr - prof) - .06, y - .95), -.88 - y) * .62
        d = np.minimum(d, torus(p - V(0, .95, 0), 1.88, .075))
        return smin(d, cyl(p - V(0, -.95, 0), .62, .14, .04), .08)
    R = lambda p: rot(rot(p, 'x', 0), 'z', -11)
    r = render(lambda p: sdf(R(p)), (0, 4.1, 9.6), (0, -.05, 0), 28, light=(-.7, .7, .45), ground=-1.15, steps=150)
    engrave(pl, r, ids=(2,), gap=8, slope=0, relief=4, back=0, tone_mul=fade(470, 600, 430, 150, r['k']) * .55, fill='{room}', edges=False)
    engrave(pl, r, gap=5.2, slope=-9, relief=40, fill=pl.grad('{ink}', '{room}', 200, 150, 700, 720))
    # seams: paths on the bowl surface projected back to the page
    eye = np.array((0, 4.1, 9.6)); look = np.array((0, -.05, 0))
    z = (look - eye) / np.linalg.norm(look - eye); xx = np.cross(z, (0, 1, 0)); xx /= np.linalg.norm(xx); yy = np.cross(xx, z)
    a = np.radians(11)
    rng = np.random.default_rng(4)

    def proj(th, y, off=.07):
        rad = 1.9 * np.sqrt(max(0, 1 - ((y - 1.25) / 2.15) ** 2)) + off
        q = np.array((rad * np.sin(th), y, rad * np.cos(th)))
        w = np.array((np.cos(a) * q[0] + np.sin(a) * q[1], -np.sin(a) * q[0] + np.cos(a) * q[1], q[2]))
        v = w - eye
        s = H / 2 / np.tan(np.radians(14)) / v.dot(z)
        return W / 2 + v.dot(xx) * s, H / 2 - v.dot(yy) * s
    knots = {'a': (-.75, .98), 'b': (-.5, .2), 'c': (.12, .02), 'd': (.55, .98), 'e': (.3, -.8), 'f': (-.35, -.8), 'g': (1.05, .1), 'h': (1.0, -.5)}
    for s, e in ('ab', 'bc', 'cd', 'ce', 'bf', 'cg', 'gh'):
        A, B = np.array(knots[s]), np.array(knots[e])
        n = 9
        pts = []
        for i in range(n + 1):
            t = i / n
            j = rng.normal(0, .035, 2) * (0 < i < n)
            q = A + (B - A) * t + j
            pts.append(proj(*q))
        pl.line(pts, '{deep}', 8, .8)
        pl.line(pts, '{gold}', 4.6)
        pl.line(pts, '{ink}', 1.2, .8)



# ---------- drawings from plan and section --------------------------------------
@plate('indigo')
def timeline(pl):
    """Tree rings: wide in the good years, narrow in the bad ones."""
    rng = np.random.default_rng(5)
    n = 74
    good = .5 + .5 * np.sin(np.arange(n) / n * 2 * np.pi * 5.2 + 1) + rng.normal(0, .22, n)
    w = 3.2 + 9.5 * np.clip(good, 0, 1.2) ** 1.4
    rad = np.cumsum(w)
    rad *= 455 / rad[-1]
    cx, cy = 560, 400
    th = np.linspace(0, 2 * np.pi, 260, endpoint=False)
    ph = rng.uniform(0, 6.28, 6)

    def ring(r):
        g = r / 455
        wob = 1 + g * (.055 * np.sin(th * 2 + ph[0]) + .035 * np.sin(th * 3 + ph[1]) + .012 * np.sin(th * 7 + ph[2])) + .006 * np.sin(th * 13 + ph[3] + r / 60)
        scar = .11 * np.exp(-((th - 3.6) / .16) ** 2) * np.clip((g - .42) * 4, 0, 1) * np.clip((1.05 - g) * 2.4, 0, 1)
        rr = r * (wob - scar)
        return np.c_[cx + (rr + g * 34 * np.cos(th - .3)) * np.cos(th) * 1.02, cy + (rr + g * 34 * np.cos(th - .3)) * np.sin(th) * .94]
    pl.path(d_of(ring(455), True), '{deep}', o=.9)
    pl.disc(cx + 90, cy - 60, 250, .5, .0)
    polys = []
    lit = .55 + .45 * np.cos(th - 3.9)
    for i, r in enumerate(rad):
        q = ring(r)
        hw = np.clip(w[i] * 455 / w.sum() * .3, .45, 2.5) * (.35 + .75 * lit) * (1 + .3 * np.sin(th * 9 + i))
        polys += closed(q, hw, .2)
    pl.ribbons(polys, pl.grad('{ink}', '{room}', 200, 100, 850, 740))
    for i in (12, 27, 41, 55, 70):    # the lean years
        j = i + int(np.argmin(w[max(0, i - 4):i + 4])) - 4
        q = ring(rad[j])
        pl.line(q, '{gold}', 1.7, .95, close=True)
    for a, r0, r1 in ((.5, 60, 452), (2.4, 150, 445), (5.2, 210, 455)):   # drying cracks
        rr = np.linspace(r0, r1, 14)
        q = np.array([ring(r)[int((a + rng.normal(0, .008)) / 6.283 * 260) % 260] for r in rr])
        hw = np.linspace(.3, 4.5, 14)
        pl.ribbons(ribbon(q, hw), '{deep}')
    pl.line(ring(458), '{ink}', 3.4, close=True)
    pl.line(ring(468), '{room}', 1.2, .8, close=True)


@plate('lapis')
def articles(pl):
    """A polygonal wall with one stone missing."""
    rng = np.random.default_rng(9)
    gx, gy = 7, 6
    P = []
    for j in range(gy + 2):
        for i in range(gx + 2):
            P.append(((i - .5 + .5 * (j % 2) + rng.uniform(-.24, .24)) * W / gx, (j - .5 + rng.uniform(-.24, .24)) * H / gy))
    P = np.array(P)
    res = .5
    h, w = int(H * res), int(W * res)
    yy, xx = np.mgrid[0:h, 0:w] / res
    D = np.stack([np.hypot((xx - a), (yy - b) * 1.12) for a, b in P])
    o = np.sort(D, 0)
    own = D.argmin(0)
    edge = o[1] - o[0]
    hgt = np.minimum(edge / 34, 1)
    hgt = np.sin(hgt * np.pi / 2) ** .7 * 24 + noise((h, w), 14, 3) * .9
    hgt = gaussian_filter(hgt, 1.3)
    gyy, gxx = np.gradient(hgt, 1 / res)
    n = np.dstack([-gxx, -gyy, np.ones_like(gxx)])
    n /= np.sqrt((n ** 2).sum(-1))[..., None]
    L = np.array((-.62, -.66, .5)); L /= np.linalg.norm(L)
    tone = np.clip((n * L).sum(-1), 0, 1) * .95 + .06
    tone *= np.array([rng.uniform(.8, 1.12) for _ in P])[own]
    tone[edge < 3.2] = 0
    gone = np.hypot(P[:, 0] - 470, P[:, 1] - 330).argmin()
    r = dict(tone=tone, depth=np.where(own == gone, np.nan, -hgt), id=((own != gone)).astype(int), k=1 / res)
    # torn left side: whole stones only
    cx = P[:, 0] + rng.uniform(-40, 40, len(P))
    drop = np.isin(own, np.where((cx < 150) | ((cx < 290) & (P[:, 1] > 560)) | ((cx < 260) & (P[:, 1] < 130)))[0])
    r['id'][drop] = 0
    r['depth'][drop] = np.nan
    m = (own == gone)
    sk = pl.grad('{room}', '{deep}', 380, 220, 560, 460, .95, 1)
    hole = outlines(m, r['k'])
    for q in hole:
        pl.path(d_of(q, True), sk)
    rr = np.random.default_rng(3)
    pts = [(470 + rr.uniform(-75, 75), 330 + rr.uniform(-60, 60)) for _ in range(46)]
    from shapely.geometry import Point
    G = Polygon(hole[0]).buffer(-5)
    pl.path(''.join('M%s %sh0' % (f(a), f(b)) for a, b in pts if G.contains(Point(a, b))), stroke='{ink}', w=2.2, extra='stroke-linecap="round"')
    r['depth'] = np.where(r['id'] == 1, r['depth'], np.nan)
    engrave(pl, r, gap=6.4, slope=-13, relief=9, fill=pl.grad('{ink}', '{room}', 150, 50, 850, 760), edges=False)
    for q in hole:
        pl.line(q, '{gold}', 3, close=True)


@plate('malachite')
def earth(pl):
    """An ammonite."""
    pl.disc(640, 250, 235, .7, .04)
    res = .6
    h, w = int(H * res), int(W * res)
    yy, xx = np.mgrid[0:h, 0:w] / res
    cx, cy = 455, 405
    x, y = xx - cx, (yy - cy) * 1.04
    rr, th = np.hypot(x, y) + 1e-6, np.arctan2(y, x)
    q = np.log(2.05)
    R0 = 330.
    # whorl coordinate: outer edge r = R0 * exp(q * (turn)), aperture at angle A
    A = .55
    t = (th - A) / (2 * np.pi) % 1.0            # 0 just past the mouth
    u = np.log(rr / R0) / q - (t - 1)            # 0 on the outer edge, -1 on the previous whorl
    k = np.floor(-u)
    v = -u - k                                    # 0 outer edge of its whorl .. 1 inner edge
    ok = (u <= 0) & (k < 6.0)
    turn = (t - 1) - k                            # total angle in turns, 0 at the mouth
    scale = R0 * np.exp(q * turn)
    c = np.clip((v - .43) / .43, -1, 1)
    tube = np.sqrt(np.clip(1 - np.abs(c) ** 2.2, 0, 1)) * scale * .34
    ribs = np.sin(turn * 2 * np.pi * 23 + 1.9 * (v - .4) ** 2 * 6)
    tube += np.clip(ribs, -.4, 1) * scale * .026 * np.clip(1 - c ** 4, 0, 1)
    hgt = np.where(ok, tube, 0)
    mouth = ok
    hs = gaussian_filter(hgt, 1.)
    gy, gx = np.gradient(hs, 1 / res)
    n = np.dstack([-gx, -gy, np.ones_like(gx)]); n /= np.sqrt((n ** 2).sum(-1))[..., None]
    L = np.array((-.62, -.7, .5)); L /= np.linalg.norm(L)
    tone = np.clip((n * L).sum(-1), 0, 1) * 1.02 + .05
    tone *= np.clip(.35 + 1.2 * np.sqrt(np.clip(1 - np.abs(c), 0, 1)), 0, 1)
    r = dict(tone=np.clip(tone, 0, 1), depth=np.where(mouth, -hs, np.nan), id=mouth.astype(int), k=1 / res)
    engrave(pl, r, gap=5, slope=-16, relief=26, gamma=1.1, fill=pl.grad('{ink}', '{room}', 180, 100, 760, 720))
    tt = np.linspace(-5.2, 0, 420)
    a = A + tt * 2 * np.pi
    sp = R0 * np.exp(q * tt)
    pl.line(np.c_[cx + sp * np.cos(a), cy + sp * np.sin(a) / 1.04], '{gold}', 1.6, .9)


@plate('lapis')
def threads(pl):
    """A quipu: ten cords, tied to one."""
    pl.disc(640, 330, 260, .5, .03)
    cols = ['carnelian', 'teal', 'indigo', 'ochre', 'malachite', 'rose', 'bronze', 'lapis', 'ochre', 'indigo']
    main = catmull([(40, 210), (220, 150), (430, 128), (650, 96), (960, 20)], 40)
    rng = np.random.default_rng(8)

    def cord(q, half, col, twist=7.):
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
        S = np.arange(0, s[-1], 2.)
        c = np.c_[np.interp(S, s, q[:, 0]), np.interp(S, s, q[:, 1])]
        t = np.gradient(c, axis=0); t /= np.hypot(t[:, 0], t[:, 1])[:, None]
        n_ = np.c_[-t[:, 1], t[:, 0]]
        hw = half(S)
        pl.ribbons(ribbon(c, hw + 1.4), '{deep}')
        pl.ribbons(ribbon(c, hw), col, .38)
        polys = []
        for z in np.arange(2, S[-1] - 4, twist):   # the ply of the yarn
            i = int(z / 2)
            hh = hw[min(i, len(hw) - 1)]
            j = min(i + int(hh / 1.6) + 2, len(c) - 1)
            u = np.linspace(0, 1, 7)[:, None]
            a, b = c[i] - n_[i] * hh * .95, c[j] + n_[j] * hh * .95
            q2 = a + (b - a) * u + t[i] * np.sin(u * np.pi) * 1.5
            polys += ribbon(q2, .25 + 1.35 * np.sin(np.linspace(.25, 2.5, 7)))
        pl.ribbons(polys, col)
    L = [430, 560, 380, 610, 500, 640, 420, 585, 470, 540]
    for i, c in enumerate(cols):
        j = int((.12 + .083 * i) * len(main))
        x, y = main[j]
        sway = rng.uniform(-46, 40)
        q = catmull([(x, y), (x + sway * .3 + 4, y + L[i] * .3), (x + sway, y + L[i] * .66), (x + sway * 1.5 + 10, y + L[i])], 30)
        kn = np.sort(rng.uniform(.2, .92, rng.integers(4, 8))) * L[i]
        cord(q, lambda S, kn=kn: 6. + sum(6. * np.exp(-((S - z) / 10) ** 2) for z in kn), '{%s}' % c)
    cord(main, lambda S: np.full(len(S), 10.), '{ink}', 9)
    for i in range(10):
        x, y = main[int((.12 + .083 * i) * len(main))]
        pl.circle(x, y + 2, 9.5, '{deep}')
        pl.circle(x, y + 2, 8, '{gold}')


@plate('bronze')
def glossary(pl):
    """A clay tablet under raking light. The wedges are a pattern, not a text."""
    pl.disc(610, 290, 250, .6, .03)
    rng = np.random.default_rng(12)
    marks = []
    for row in range(9):
        z = -1.62 + row * .4
        x = -1.12 + rng.uniform(0, .08)
        while x < 1.12:
            t = rng.integers(0, 5)
            if t < 2:
                marks.append((x, z, 90, .26)); x += .15
            elif t == 2:
                marks.append((x, z - .06, 0, .26)); marks.append((x + .02, z + .08, 0, .22)); x += .32
            elif t == 3:
                marks.append((x + .04, z, 45, .15)); x += .2
            else:
                marks.append((x, z - .05, 90, .2)); marks.append((x + .1, z + .03, 90, .2)); marks.append((x - .02, z - .09, 0, .3)); x += .34
            x += rng.uniform(.03, .1)
    # height map laid on a pillow-shaped slab
    N = 520
    gx = np.linspace(-1.5, 1.5, N); gz = np.linspace(-2.1, 2.1, N)
    X, Z = np.meshgrid(gx, gz)
    hm = np.zeros((N, N))
    for x, z, a, L in marks:
        c, s = np.cos(np.radians(a)), np.sin(np.radians(a))
        u = (X - x) * c + (Z - z) * s + .04
        v = -(X - x) * s + (Z - z) * c
        g = np.clip(u / L, 0, 1)
        wd = .075 * (1 - g) + .012
        dep = np.clip(1 - np.abs(v) / wd, 0, 1) * (.085 * (1 - g) + .025) * (u > 0) * (u < L)
        hm = np.maximum(hm, dep)
    hm = gaussian_filter(hm, .8)

    def sdf(p):
        d = box(p, (1.42, .3, 1.98), .26)
        near = d < .2
        if near.any():
            q = p[near]
            i = np.clip((q[..., 2] + 2.1) / 4.2 * (N - 1), 0, N - 1); j = np.clip((q[..., 0] + 1.5) / 3 * (N - 1), 0, N - 1)
            d[near] += np.where(q[..., 1] > 0, map_coordinates(hm, [i, j], order=1), 0)
        chip = sphere(p - V(1.55, .45, 1.75), .62)
        return smax(d, -chip, .05) * .7
    r = render(lambda p: sdf(rot(rot(p, 'x', 52), 'z', 0) if 0 else rot(rot(rot(p, 'z', 14), 'x', 60), 'y', 12)), (0, 0, 10.5), (0, 0, 0), 27, light=(-.9, .55, .42), res=.8, steps=130)
    engrave(pl, r, gap=4.5, slope=-14, relief=14, gamma=1.2, fill=pl.grad('{ink}', '{room}', 200, 80, 700, 740))


@plate('carnelian')
def voices(pl):
    """Five sources, one interference pattern."""
    S = np.array([(620, 250), (300, 420), (720, 560), (470, 690), (430, 130)])
    res = .5
    h, w = int(H * res), int(W * res)
    yy, xx = np.mgrid[0:h, 0:w] / res
    z = sum(1.25 * np.cos(np.hypot(xx - a, yy - b) / 9.5) * np.exp(-np.hypot(xx - a, yy - b) / 105) for a, b in S)
    pl.disc(600, 330, 300, .5, .0)
    polys = []
    xs = np.arange(0, W, 3.)
    m = fade(520, 400, 430, 380, 1 / res, 3)
    for y0 in np.arange(-20, H + 20, 7.):
        yb = y0 - np.tan(np.radians(9)) * (xs - W / 2)
        c = map_coordinates(z, [np.clip(yb * res, 0, h - 1), xs * res], order=1)
        q = np.c_[xs, yb - 9 * c]
        ff = map_coordinates(m, [np.clip(yb * res, 0, h - 1), xs * res], order=1) * ((yb > 0) & (yb < H))
        polys += ribbon(q, np.clip(.75 + 1.7 * c, .1, 3.3) * ff)
    pl.ribbons(polys, pl.grad('{ink}', '{room}', 200, 80, 780, 740))
    for i, (a, b) in enumerate(S):
        pl.circle(a, b, 15, '{deep}')
        pl.circle(a, b, 15, 'none', '{gold}', 1.6)
        pl.circle(a, b, 6.5, '{gold}')


@plate('indigo')
def stand(pl):
    """The Earth, tilted 23.4 degrees, on its way round."""
    stars(pl, 90, 4, (0, W), (0, H), .55)
    pl.disc(880, 120, 270, .95, .1, (1, 0, 0, 1), '{gold}')
    for i, (a, b) in enumerate(((300, 96), (430, 138), (575, 186), (740, 240), (930, 304))):
        t = np.linspace(0, 2 * np.pi, 200)
        c, s = np.cos(-.42), np.sin(-.42)
        x, y = a * np.cos(t), b * np.sin(t)
        pl.line(np.c_[880 + x * c - y * s, 120 + x * s + y * c], '{ink}' if i != 3 else '{gold}', 1.1 if i != 3 else 2.4, .4 if i != 3 else 1, close=True)
    # real coastlines: Natural Earth 1:110m land, public domain
    import json
    from PIL import Image, ImageDraw
    im = Image.new('L', (1440, 720))
    dr = ImageDraw.Draw(im)
    for ring in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'land-110m.json'))):
        dr.polygon([((x + 180) * 4, (90 - y) * 4) for x, y in ring], fill=255)
    lm = gaussian_filter(np.asarray(im, float) / 255, 1.2)

    def land(q):          # longitude 18 E faces the reader
        n = q / np.maximum(ln(q), 1e-6)[..., None]
        lat = np.degrees(np.arcsin(np.clip(n[..., 1], -1, 1)))
        lon = np.degrees(np.arctan2(n[..., 0], n[..., 2])) + 18
        return map_coordinates(lm, [(90 - lat) * 4, ((lon + 180) % 360) * 4], order=1, mode='nearest')
    r = render(lambda p: sphere(p - V(-1.05, -.55, 0), 1.72), (0, 0, 12), (0, 0, 0), 27, light=(.6, .5, .62), amb=.05, res=.9)
    q = rot(r['pos'] - V(-1.05, -.55, 0), 'z', 23.4)
    dry = land(q)
    r['tone'] = np.clip(r['tone'] * (.3 + .95 * dry), 0, 1)
    r['depth'] = r['depth'] - .06 * dry
    engrave(pl, r, gap=4.6, slope=23.4, relief=34, gamma=.95, fill=pl.grad('{ink}', '{room}', 480, 260, 150, 700))
    for c_ in contourpy.contour_generator(z=np.where(r['id'] == 1, dry, np.nan)).lines(.5):
        if len(c_) > 14:
            pl.line(c_[::2] * r['k'], '{ink}', 1.3, .9)
    k = H / 2 / np.tan(np.radians(13.5)) / 12
    c = np.array((W / 2 - 1.05 * k, H / 2 + .55 * k))
    ax = np.array((np.sin(np.radians(23.4)), -np.cos(np.radians(23.4))))
    pl.line([c + ax * 1.76 * k, c + ax * 2.2 * k], '{gold}', 2.4)
    pl.line([c - ax * 1.76 * k, c - ax * 2.0 * k], '{gold}', 2.4)
    t = np.radians(np.linspace(-200, 40, 40))
    q = np.c_[np.cos(t) * 40, np.sin(t) * 13]
    a = np.radians(23.4)
    e = c + ax * 2.05 * k
    pl.line(np.c_[e[0] + q[:, 0] * np.cos(a) - q[:, 1] * np.sin(a), e[1] + q[:, 0] * np.sin(a) + q[:, 1] * np.cos(a)], '{gold}', 1.8)


@plate('indigo')
def mythread(pl):
    """The classical seven-course labyrinth, and the thread that solves it."""
    pl.disc(620, 330, 270, .5, .03)
    cx, cy, w = 480, 405, 40.
    order = [3, 2, 1, 4, 7, 6, 5]
    rad = lambda c: 58 + (8 - c) * w * .98      # course 1 is outermost
    A0, A1 = np.radians(118), np.radians(62 + 360)   # the gap faces down
    q = []
    side = 0
    for i, c in enumerate(order):
        a = np.linspace(A0, A1, 90)
        if side:
            a = a[::-1]
        q.append(np.c_[cx + rad(c) * np.cos(a), cy + rad(c) * np.sin(a) * .97])
        side ^= 1
    path = [catmull([(cx - 34, H + 20), (cx - 34, H - 40), (cx - 40, H - 84), q[0][0] + (22, 6), q[0][0]], 12)]
    for i, seg in enumerate(q):
        if i:
            a, b = path[-1][-1], seg[0]
            m, v = (a + b) / 2, (a - b) / 2
            u = np.array((-v[1], v[0]))
            u = u if u[0] * (cx - m[0]) > 0 else -u
            t = np.linspace(0, np.pi, 24)[1:-1, None]
            path.append(m + v * np.cos(t) + u * np.sin(t))
        path.append(seg)
    e = path[-1][-1]
    path.append(catmull([e, (cx + 34, cy + 112), (cx + 6, cy + 62), (cx, cy)], 14))
    P = np.concatenate(path)
    P = P[np.r_[True, np.hypot(*np.diff(P, axis=0).T) > .5]]
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    S = np.arange(0, s[-1], 7)
    P = np.c_[np.interp(S, s, P[:, 0]), np.interp(S, s, P[:, 1])]
    pl.line(P, '{room}', 30, .22)
    t = np.gradient(P, axis=0); t /= np.maximum(np.hypot(t[:, 0], t[:, 1]), 1e-6)[:, None]
    n = np.c_[-t[:, 1], t[:, 0]]
    lit = .5 + .5 * (n @ np.array((-.6, -.8)))
    polys = []
    for o, m in ((-17, 1), (17, -1)):
        for j, g in enumerate((0, 3.6, 6.8)):
            v = lit if m > 0 else 1 - lit
            polys += ribbon(P + n * (o + m * g), (.35 + 1.2 * v) * (1 - .3 * j))
    pl.ribbons(polys, pl.grad('{ink}', '{room}', 200, 80, 760, 760))
    pl.line(P[::2], '{gold}', 3.2)
    pl.circle(cx, cy, 15, '{gold}')
    pl.circle(cx, cy, 25, 'none', '{gold}', 1.4)


@plate('carnelian')
def signs(pl):
    """Hands on a cave wall, made the old way: pigment blown around the fingers."""
    rng = np.random.default_rng(2)
    res = .5
    h, w = int(H * res), int(W * res)
    yy, xx = np.mgrid[0:h, 0:w] / res
    rock = noise((h, w), 46, 4, 4)

    def hand(cx, cy, s, a, flip=1, short=()):
        c, sn = np.cos(np.radians(a)), np.sin(np.radians(a))
        x = ((xx - cx) * c + (yy - cy) * sn) / s * flip
        y = (-(xx - cx) * sn + (yy - cy) * c) / s

        def cap(x0, y0, x1, y1, r0, r1):
            dx, dy = x1 - x0, y1 - y0
            t = np.clip(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1)
            return np.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t)
        d = np.hypot(x / .95, (y - .12) / 1.05) - .5
        d = smin(d, cap(0, .4, 0, 1.7, .33, .3), .12)
        F = [(-.33, -.12, -.52, -1.0), (-.11, -.25, -.16, -1.25), (.13, -.25, .2, -1.18), (.35, -.12, .54, -.9)]
        for i, (a0, b0, a1, b1) in enumerate(F):
            if i in short:
                a1, b1 = a0 + (a1 - a0) * .45, b0 + (b1 - b0) * .45
            d = smin(d, cap(a0, b0, a1, b1, .135, .105), .07)
        d = smin(d, cap(-.35, .3, -.95, -.18, .16, .115), .1)
        return d * s
    hands = [hand(560, 330, 190, 9), hand(280, 480, 150, -21, -1), hand(740, 590, 135, 24, 1, (3,)), hand(330, 175, 110, 12, -1)]
    d = np.min(hands, 0)
    # contour lines of the wall
    z = rock + .4 * np.exp(-np.maximum(d, 0) / 60)
    # pigment: dots, dense at the edge of the hand and thinning out
    for col, n, sig, sz in (('{room}', 5200, 62, (1.0, 3.2)), ('{ochre}', 1500, 95, (.8, 2.4)), ('{ink}', 420, 44, (.7, 1.6))):
        groups = {}
        got = 0
        while got < n:
            X, Y = rng.uniform(4, W - 4, 4000), rng.uniform(4, H - 4, 4000)
            dd = d[(Y * res).astype(int), (X * res).astype(int)]
            ok = (dd > 2) & (rng.random(4000) < np.exp(-(dd / sig) ** 1.15))
            for a, b, e in zip(X[ok], Y[ok], dd[ok]):
                r = round(rng.uniform(*sz) * (1.15 if e < 30 else .8) * 2.5) / 2.5
                groups.setdefault(r, []).append((a, b))
                got += 1
                if got >= n:
                    break
        for r, g in groups.items():
            pl.path(''.join('M%d %dh0' % (a, b) for a, b in g), stroke=col, w=r * 2, o=.85, extra='stroke-linecap="round"')
    cg = contourpy.contour_generator(z=np.where(d < 6, np.nan, rock))
    for lv in np.arange(-2.4, 2.5, .3):
        for l in cg.lines(lv):
            if len(l) > 40:
                pl.line(l[::5] / res, '{ink}', .8, .22)
    for i in range(7):
        pl.circle(600 + i * 44, 92 + 10 * np.sin(i * 1.3) - i * 5, 13 + 2 * np.sin(i * 2.1), '{room}', o=.9)


@plate('carnelian')
def dig(pl):
    """A trench face: every layer down is older."""
    res = .5
    rng = np.random.default_rng(6)
    x = np.arange(-10, W + 14, 6.)
    base = [170, 232, 318, 372, 470, 548, 640, 800]
    cols = ['bronze', 'ochre', 'carnelian', 'rose', 'indigo', 'lapis', 'teal']
    def bed(y, s, amp):
        r = np.random.default_rng(s)
        return y + sum(amp / (k + 1) * np.sin(x / W * 6.28 * (k + .6) + r.uniform(0, 6.28)) for k in range(5)) - (x - W / 2) * .16
    B = [bed(y, i + 20, 13 + i * 1.5) for i, y in enumerate(base)]
    # the face is cut back at the left in steps
    left = np.interp(np.arange(8), np.arange(8), [470, 430, 350, 330, 235, 190, 90, 20])
    pl.disc(700, 130, 170, .75, .05, (1, 0, 0, 1), '{gold}')
    for i in range(7):
        lo, hi = left[i], W + 10
        k = (x >= lo)
        top, bot = B[i][k], B[i + 1][k]
        poly = np.r_[np.c_[x[k], top], np.c_[x[k], bot][::-1]]
        pl.path(d_of(poly, True), '{deep}')
        pl.path(d_of(poly, True), pl.grad('{%s}' % cols[i], '{%s}' % cols[i], lo, 0, W, 0, .5, .16))
        polys = []
        n = max(2, int((base[i + 1] - base[i]) / 7.5))
        for j in range(1, n):
            v = j / n
            q = np.c_[x[k], top + (bot - top) * v + 1.6 * np.sin(x[k] / 17 + j * 2 + i)]
            tone = (.5 + .5 * np.sin(x[k] / (60 + 13 * i) + j * .7 + i * 2)) * np.clip((x[k] - lo) / 50, 0, 1)
            tone = np.clip(1.15 - np.abs(x[k] - lo) / 620, .25, 1) * (.4 + .6 * tone)
            if i % 3 == 1:
                tone *= (np.sin(x[k] / 6.5 + j * 1.9) > -.35)
            polys += ribbon(q, tone * 2.5)
        pl.ribbons(polys, '{%s}' % cols[i])
        pl.line(np.c_[x[k], top], '{ink}', 2.2, .9)
        pl.line([(lo + 3, top[0]), (lo + 3, bot[0])], '{ink}', 2.2, .9)
    from shapely.geometry import LineString
    def item(pts, fill='{ink}'):
        pl.path(d_of(pts, True), '{deep}', '{deep}', 7)
        pl.path(d_of(pts, True), fill)
    # a pot high up, bones in the middle, a handaxe near the bottom
    t = np.linspace(0, 1, 30)
    prof = 26 * np.sin(np.pi * (.18 + .74 * t)) + 5 * (t < .12)
    pot = np.r_[np.c_[640 + prof, 196 + 62 * t], np.c_[640 - prof, 196 + 62 * t][::-1]]
    item(pot)
    for y in (212, 219, 238):
        pl.line([(618, y), (662, y)], '{deep}', 1.8)
    for a, b, r in ((470, 418, 8), (486, 410, 8), (574, 380, 9), (588, 392, 9)):
        pl.circle(a, b, r, '{ink}')
    pl.line([(478, 414), (582, 386)], '{ink}', 9)
    wy = np.linspace(0, 1, 40)
    hx = 31 * np.sqrt(np.clip(1 - (1 - np.minimum(wy / .36, 1)) ** 2, 0, 1)) * np.where(wy > .36, np.cos((wy - .36) / .64 * np.pi / 2) ** .8, 1)
    ax = np.r_[np.c_[hx, -wy * 98], np.c_[-hx, -wy * 98][::-1]]
    c, s = np.cos(.5), np.sin(.5)
    ax = ax @ np.array(((c, s), (-s, c))) + (410, 676)
    item(ax, '{gold}')
    G = Polygon(ax)
    rr = np.random.default_rng(17)
    x0, y0, x1, y1 = G.bounds
    seeds = np.c_[rr.uniform(x0, x1, 15), rr.uniform(y0, y1, 15)]
    from shapely.geometry import MultiPoint
    from shapely.ops import voronoi_diagram
    for g in voronoi_diagram(MultiPoint(seeds), G).geoms:
        g = g.intersection(G)
        if g.is_empty or g.geom_type != 'Polygon':
            continue
        pl.path(d_of(np.array(g.exterior.coords)[:-1], True), '{deep}', '{deep}', 1.3, o=round(float(rr.uniform(.08, .6)), 2))
    # scale bar, half-metre bands
    for i in range(6):
        pl.path('M842 %dh14v52h-14z' % (330 + 52 * i), '{ink}' if i % 2 else '{gold}', o=.95)


def gear(cx, cy, teeth, r, a0=0, spokes=4, bore=.1):
    out = []
    th = r * 2.0 / teeth * 1.5
    for i in range(teeth):
        a = a0 + 2 * np.pi * i / teeth
        da = np.pi / teeth
        out += [(cx + (r - th) * np.cos(a - da), cy + (r - th) * np.sin(a - da)), (cx + (r + th * .6) * np.cos(a), cy + (r + th * .6) * np.sin(a))]
    return np.array(out)


@plate('ochre')
def data(pl):
    """Meshing wheels with the tooth counts of the Antikythera mechanism."""
    pl.disc(640, 300, 260, .5, .03)
    def wheel(cx, cy, n, r, a0, spokes, light=-2.3, col=None):
        g = gear(cx, cy, n, r, a0)
        pl.path(d_of(g, True), '{deep}', o=.95)
        polys = []
        th = np.linspace(0, 2 * np.pi, 170)
        rim = r * .8
        holes = []
        for j, rr in enumerate(np.arange(r * .12, r * .985 - 2, 5.2)):
            tone = .22 + .78 * np.abs(np.cos((th - light) * 1 + .0)) ** 3 + .1 * np.sin(j * 1.7)
            web = np.ones_like(th)
            if spokes and r * .26 < rr < rim:
                hw = r * .085 / rr
                web = np.min([np.abs((th - a0 - k * 2 * np.pi / spokes + np.pi) % (2 * np.pi) - np.pi) for k in range(spokes)], 0) < hw
            q = np.c_[cx + rr * np.cos(th), cy + rr * np.sin(th)]
            polys += closed(q[:-1], (tone * 2.35 * web)[:-1])
        pl.ribbons(polys, col)
        pl.line(g, col, 1.3, close=True)
        for rr in (r * .26, rim) if spokes else ():
            pl.circle(cx, cy, rr, 'none', col, 1.4)
        pl.circle(cx, cy, r * .1, '{gold}')
        pl.circle(cx, cy, r * .045, '{deep}')
    G = pl.grad('{ink}', '{room}', 200, 60, 780, 760)
    m = 1.24
    wheel(585, 470, 223, 223 * m, 0, 4, col=G)
    a = np.radians(-128)
    d = (127 + 32) * m
    c1 = np.array((332, 214))
    wheel(*c1, 127, 127 * m, .1, 4, light=-1.9, col=G)
    b = np.radians(-22)
    wheel(*(c1 + d * np.array((np.cos(b), np.sin(b)))), 32, 32 * m, 0, 0, col='{gold}')
    e = np.radians(143)
    d2 = (223 + 38) * m
    wheel(585 + d2 * np.cos(e), 470 + d2 * np.sin(e), 38, 38 * m, 0, 0, col='{gold}')


@plate('rose')
def people(pl):
    """Footprints crossing wet ash."""
    res = .5
    h, w = int(H * res), int(W * res)
    yy, xx = np.mgrid[0:h, 0:w] / res
    z = noise((h, w), 60, 7, 3) * 3.2

    def foot(cx, cy, s, a, fl):
        c, sn = np.cos(np.radians(a)), np.sin(np.radians(a))
        x = ((xx - cx) * c + (yy - cy) * sn) / s * fl
        y = (-(xx - cx) * sn + (yy - cy) * c) / s
        g = lambda a, b, ra, rb, p=2: np.clip(1 - np.hypot((x - a) / ra, (y - b) / rb) ** p, 0, 1)
        d = np.maximum.reduce([g(0, .95, .33, .42) * 1.15, g(.06, .25, .25, .75) * .62, g(-.02, -.5, .42, .46) * 1., g(-.26, -1.12, .17, .23) * 1.0,
                               g(-.02, -1.14, .11, .15) * .75, g(.15, -1.05, .1, .13) * .7, g(.29, -.92, .09, .12) * .62, g(.4, -.76, .085, .11) * .55])
        ridge = np.exp(-((np.hypot(x / .62, y / 1.6) - 1) / .22) ** 2)
        return d * 30 - ridge * 5
    trail = [(190, 640, -1), (420, 540, 1), (480, 300, -1), (735, 215, 1)]
    dep = sum(foot(a, b, 122, 40, q) for a, b, q in trail)
    small = [(640, 660, 1), (720, 500, -1), (850, 440, 1)]
    dep += sum(foot(a, b, 72, 44, q) for a, b, q in small)
    hgt = gaussian_filter(z - dep, 1.5)
    gy, gx = np.gradient(hgt, 1 / res)
    n = np.dstack([-gx, -gy, np.ones_like(gx)]); n /= np.sqrt((n ** 2).sum(-1))[..., None]
    L = np.array((-.75, -.35, .75)); L /= np.linalg.norm(L)
    tone = np.clip((n * L).sum(-1), 0, 1) * 1.05
    tone *= fade(520, 390, 470, 400, 1 / res, 3)
    r = dict(tone=np.clip(tone, 0, 1), depth=-hgt, id=np.ones((h, w), int), k=1 / res)
    pl.disc(640, 250, 270, .5, .0)
    engrave(pl, r, gap=6, slope=36, relief=20, back=0, gamma=1.9, wmax=.45, fill=pl.grad('{ink}', '{room}', 150, 100, 850, 720), edges=False)


@plate('bronze')
def library(pl):
    """A papyrus, torn and unrolled. The strokes stand for writing; they are not a text."""
    pl.disc(630, 300, 255, .6, .03)
    rng = np.random.default_rng(14)

    def sheet(p):
        # an S-curve cross-section: rolled at the right, lifting at the left
        x = p[..., 0]
        y = p[..., 1] - .22 * np.sin(x * 1.25 + .4) - .5 * np.clip(-x - 1.3, 0, 9) ** 2 * .55
        d = np.maximum(np.abs(y) - .018, np.abs(p[..., 2]) - 1.55)
        d = np.maximum(d, x - 2.05)
        return np.maximum(d, -2.35 - x - .1 * np.sin(p[..., 2] * 5) - .07 * np.sin(p[..., 2] * 13 + 1)) * .6

    def sdf(p):
        d = sheet(p)
        hole = np.minimum(np.hypot((p[..., 0] + .9) / 1.5, p[..., 2] - .75) - .16 + .05 * np.sin(p[..., 0] * 17), np.hypot(p[..., 0] - .45, (p[..., 2] + .9) / 1.4) - .12)
        tear = (p[..., 2] - 1.35) - .22 * np.sin(p[..., 0] * 3.1) - .09 * np.sin(p[..., 0] * 11)
        d = np.maximum(np.maximum(d, -hole * .6), tear * .5)
        q = p - V(2.12, .42, 0)
        rr = np.hypot(q[..., 0], q[..., 1])
        roll = np.maximum(np.abs(rr - .42) - .02, np.abs(q[..., 2]) - 1.55)
        roll = np.minimum(roll, np.maximum(np.abs(np.hypot(q[..., 0] + .04, q[..., 1]) - .27) - .02, np.abs(q[..., 2]) - 1.55))
        rod = np.maximum(rr - .1, np.abs(q[..., 2]) - 1.95)
        return np.minimum(d, np.minimum(roll, rod))
    R = lambda p: rot(rot(rot(p, 'z', 17), 'x', 0), 'y', 28)
    eye, look, fov = np.array((0, 7.4, 8.2)), np.array((0, .1, 0)), 29
    r = render(lambda p: sdf(R(p)), eye, look, fov, light=(-.8, .75, .15), steps=150)
    engrave(pl, r, gap=5, slope=-17, relief=24, gamma=1.0, fill=pl.grad('{ink}', '{room}', 150, 100, 760, 720))
    M = np.array([R(np.eye(3)[i:i + 1].astype(np.float32))[0] for i in range(3)])   # rows: R(e_i)
    vis = r['id'] == 1

    def surf(x, z):
        y = .22 * np.sin(x * 1.25 + .4) + .5 * max(0, -x - 1.3) ** 2 * .55 + .03
        return project(M @ np.array((x, y, z)), eye, look, fov)
    for row in range(10):
        z = -1.25 + row * .26
        x = -2.0
        while x < 1.55:
            L = rng.uniform(.03, .1)
            k_, up = rng.integers(0, 4), rng.uniform(.045, .085)
            G_ = [[(0, -up), (.01, up)], [(0, -up), (L, -up), (L * .8, up)], [(0, up), (L * .5, -up), (L, up * .6)], [(0, 0), (L * .5, -up * .6), (L, 0), (L * .6, up)]][k_]
            q = [surf(x + u, z + v) for u, v in G_]
            a, b = q[len(q) // 2]
            i, j = int(b / r['k']), int(a / r['k'])
            if 7 < i < vis.shape[0] - 7 and 7 < j < vis.shape[1] - 7 and vis[i - 6:i + 7, j - 6:j + 7].all():
                pl.line(q, '{deep}', 4.4)
            x += L + rng.uniform(.05, .11)


@plate('bronze')
def codex(pl):
    """A bound book, open and whole. A plain frame, no writing: it stands for a holy book, so no invented letters."""
    pl.disc(630, 300, 255, .6, .03)
    top = lambda x: .13 + .33 * np.sqrt(np.clip(np.abs(x) / .5, 0, 1)) * np.exp(-np.clip(np.abs(x) - .3, 0, 9) * .62)

    def sdf(p):
        x, y, z = p[..., 0], p[..., 1], p[..., 2]
        pages = np.maximum(np.maximum(np.maximum(y - top(x), -y), np.abs(x) - 1.72), np.abs(z) - 1.22) * .55
        lay = .006 * np.sin(y * 95)                                    # the edges of the leaves
        cover = box(p - V(0, -.05, 0), (1.84, .05, 1.33), .03)
        return np.minimum(pages + np.where(y < top(x) - .03, lay, 0) * .5, cover)
    R = lambda p: rot(rot(p, 'x', 0), 'y', 24)
    eye, look, fov = np.array((0, 6.2, 7.4)), np.array((-.1, .1, 0)), 29
    r = render(lambda p: sdf(R(p)), eye, look, fov, light=(-.8, .75, .15), steps=150)
    engrave(pl, r, gap=5, slope=-12, relief=24, gamma=1.0, fill=pl.grad('{ink}', '{room}', 150, 100, 760, 720))
    M = np.array([R(np.eye(3)[i:i + 1].astype(np.float32))[0] for i in range(3)])
    surf = lambda x, z: project(M @ np.array((x, float(top(np.array(x))) + .012, z)), eye, look, fov)
    for sx in (-1, 1):
        a, b = .24, 1.56
        for g, w in ((0, 3.4), (.06, 1.6)):
            xs = np.linspace(a + g, b - g, 24)
            for z in (-1.06 + g, 1.06 - g):
                pl.line([surf(sx * x, z) for x in xs], '{deep}', w)
            for x in (a + g, b - g):
                pl.line([surf(sx * x, z) for z in (-1.06 + g, 1.06 - g)], '{deep}', w)


@plate('malachite')
def marvels(pl):
    """The Great Pyramid in section, looking west. Drawn to scale from Petrie's survey."""
    k = 3.55                      # units per metre
    gx, gy = 474, 640             # axis and ground line; north is to the right
    X = lambda n: gx + n * k
    Y = lambda z: gy - z * k
    hb, ht = 115.2, 146.6
    pl.disc(X(62), Y(118), 200, .7, .04)
    pl.path(d_of([(X(-hb), Y(0)), (X(0), Y(ht)), (X(hb), Y(0))], True), '{deep}')
    polys = []
    n = 84
    for i in range(n):            # courses, engraved: lit on the south face
        z = (i + .5) * ht / n
        half = hb * (1 - z / ht)
        xs = np.linspace(-half, half, max(6, int(half * 1.2)))
        t = np.clip(.95 - (xs + half) / (2 * half) * .95, .12, 1) * (.82 + .18 * np.sin(xs * .9 + i * 2.4))
        polys += ribbon(np.c_[X(xs), np.full(len(xs), Y(z))], t * 2.55)
    pl.ribbons(polys, pl.grad('{ink}', '{room}', X(-hb), Y(ht), X(hb), Y(0)))
    pl.line([(X(-hb), Y(0)), (X(0), Y(ht)), (X(hb), Y(0))], '{ink}', 2)
    # bedrock
    polys = []
    for i in range(16):
        y = gy + 9 + i * 8.4
        xs = np.arange(0, W + 6, 6.)
        t = np.clip(1.05 - np.abs(xs - gx) / 470, 0, 1) * (1 - i / 17) * (.6 + .4 * np.sin(xs / 31 + i * 1.7))
        polys += ribbon(np.c_[xs, y + 1.5 * np.sin(xs / 22 + i)], np.clip(t, 0, 1) * 1.7)
    pl.ribbons(polys, '{room}', .8)
    pl.line([(0, gy), (W, gy)], '{ink}', 1.4, .7)

    def tube(P, w, col='{gold}'):
        pl.line(P, '{deep}', w + 7)
        pl.line(P, col, w)
    s, c = np.sin(np.radians(26.52)), np.cos(np.radians(26.52))
    ent = np.array((hb * (1 - 17 / ht), 17.))
    D = lambda L: (ent[0] - L * c, ent[1] - L * s)
    P = lambda a: [(X(u), Y(v)) for u, v in a]
    end = D(105.3)
    j = np.array(D(28.2))
    up = j + 39.3 * np.array((-c, s))
    top = up + 47.84 * np.array((-c, s))
    tube(P([ent, end, (end[0] - 8.8, end[1])]), 3.6)
    tube(P([j, up]), 3.6)
    tube(P([up, (3.0, up[1])]), 3.4)
    q = np.array(P([up, top, top + (0, 8.6), up + (0, 8.6)]))
    tube(P([top, (top[0] - 6.8, top[1])]), 3.2)
    pl.path(d_of(q, True), '{gold}', '{deep}', 5, extra='paint-order="stroke"')
    def room_(x0, x1, z0, h, gable=0):
        q = [(x0, z0), (x0, z0 + h), ((x0 + x1) / 2, z0 + h + gable), (x1, z0 + h), (x1, z0)]
        pl.path(d_of(P(q), True), '{gold}', '{deep}', 5, extra='paint-order="stroke"')
    room_(-2.6, 2.6, up[1], 4.7, 1.5)                           # Queen's Chamber, on the axis
    kx = top[0] - 6.8
    room_(kx - 5.2, kx, 43, 5.8)                                # King's Chamber
    for i in range(4):
        pl.line(P([(kx - 5.2, 51.3 + i * 2.5), (kx, 51.3 + i * 2.5)]), '{gold}', 2.2)
    pl.line(P([(kx - 5.4, 61), (kx - 2.6, 63.4), (kx + .2, 61)]), '{gold}', 2.2)
    room_(end[0] - 8.8 - 8.3, end[0] - 8.8, end[1] - 1.5, 3.5)   # subterranean chamber
    # height rule
    pl.line([(X(-hb) - 28, Y(0)), (X(-hb) - 28, Y(ht))], '{ink}', 1.2, .8)
    for z in range(0, 147, 10):
        pl.line([(X(-hb) - 28, Y(z)), (X(-hb) - (14 if z % 50 else 4), Y(z))], '{ink}', 1.2, .8)


@plate('teal')
def world(pl):
    """A wind rose and its rhumb lines, as on the old sea charts."""
    cx, cy = 560, 380
    pl.disc(cx + 60, cy - 60, 250, .5, .02)
    R = 620
    hub = [(cx + 330 * np.cos(np.radians(a)), cy + 330 * np.sin(np.radians(a))) for a in np.arange(0, 360, 22.5) + 11.25]
    cols = ['{ink}', '{room}', '{carnelian}']
    for i in range(32):
        a = np.radians(i * 11.25 + 11.25 / 1)
        c = cols[0 if i % 4 == 3 else 1 if i % 2 else 2]
        pl.line([(cx + 60 * np.cos(a), cy + 60 * np.sin(a)), (cx + R * np.cos(a), cy + R * np.sin(a))], c, 1.1, .5)
    for i, p in enumerate(hub):
        for j in range(5, 12):
            q = hub[(i + j) % 16]
            pl.line([p, q], cols[1 if (i + j) % 2 else 0], .7, .28)
        pl.circle(p[0], p[1], 5, '{deep}', '{gold}', 1.6)
    pl.circle(cx, cy, 330, 'none', '{ink}', 1, .5)
    pl.circle(cx, cy, 178, '{deep}', o=.9)
    tilt = np.radians(-14)
    for lvl, (n, off, r1, r0) in enumerate(((8, 22.5 / 1, 128, 34), (8, 11.25, 104, 30), (4, 45, 168, 44), (4, 0, 232, 50))):
        for i in range(n):
            a = tilt + np.radians(off + i * 360 / n) - np.pi / 2
            if n == 8 and lvl == 0:
                a = tilt + np.radians(22.5 + i * 45) - np.pi / 2
            s = np.pi / 8 if n == 8 else np.pi / 4
            s = min(s, np.pi / 4)
            T = np.array((cx + r1 * np.cos(a), cy + r1 * np.sin(a)))
            C = np.array((cx, cy))
            for sg in (-1, 1):
                B = np.array((cx + r0 * np.cos(a + sg * s), cy + r0 * np.sin(a + sg * s)))
                pl.path(d_of([C, T, B], True), '{deep}')
                if sg > 0:
                    pl.path(d_of([C, T, B], True), '{gold}' if lvl == 3 else '{ink}' if lvl == 2 else '{room}')
                else:
                    polys = []
                    for t in np.linspace(.06, .97, int(r1 / 6.5)):
                        u, v = C + (T - C) * t, C + (B - C) * min(1, t * 1.0)
                        v = B + (T - B) * t
                        u = C + (T - C) * t
                        polys += ribbon(np.linspace(u, v, 5), np.array((.9, 1.2, 1.3, 1, .6)))
                    pl.ribbons(polys, '{gold}' if lvl == 3 else '{ink}' if lvl == 2 else '{room}')
                    pl.line([C, T, B], '{gold}' if lvl == 3 else '{ink}' if lvl == 2 else '{room}', 1.1, close=True)
    for r in (178, 186):
        pl.circle(cx, cy, r, 'none', '{ink}', 1.3, .8)
    for i in range(72):
        a = tilt + np.radians(i * 5)
        pl.line([(cx + 186 * np.cos(a), cy + 186 * np.sin(a)), (cx + (194 if i % 2 else 200) * np.cos(a), cy + (194 if i % 2 else 200) * np.sin(a))], '{ink}', 1.2, .8)
    pl.circle(cx, cy, 15, '{deep}', '{gold}', 2)


@plate('lapis')
def atlas(pl):
    """Stonehenge in plan: thirty sarsens, five trilithons, the ditch and the solstice axis."""
    k = 6.1
    cx, cy = 465, 432
    ax = np.radians(-41)          # midsummer sunrise is a little north of north-east
    pl.disc(640, 250, 250, .4, .02)
    pl.path('M%s %sL%s %sL%s %sz' % tuple(f(v) for v in (cx, cy, cx + 760 * np.cos(ax - .035), cy + 760 * np.sin(ax - .035), cx + 760 * np.cos(ax + .035), cy + 760 * np.sin(ax + .035))),
            pl.grad('{gold}', '{gold}', cx, cy, cx + 500 * np.cos(ax), cy + 500 * np.sin(ax), .1, .6))
    th = ax + np.linspace(0, 2 * np.pi, 361)
    gap = np.abs((th - ax + np.pi) % (2 * np.pi) - np.pi) > .1
    polys = []
    for j, r in enumerate(np.arange(44.5, 55.5, .62)):    # bank and ditch, hachured by tone
        t = .5 + .5 * np.cos((r - 47.5) / 1.65)
        lit = .5 + .5 * np.cos(th - 3.9 + (0 if r > 49.5 else np.pi))
        polys += ribbon(np.c_[cx + r * k * np.cos(th), cy + r * k * np.sin(th)], (.25 + 1.6 * t * lit) * gap)
    pl.ribbons(polys, '{room}')

    def stone(r, a, w, d, col='{ink}', rot_=0):
        c = np.array((cx + r * k * np.cos(a), cy + r * k * np.sin(a)))
        u, v = np.array((np.cos(a + rot_), np.sin(a + rot_))), np.array((-np.sin(a + rot_), np.cos(a + rot_)))
        rng = np.random.default_rng(int(abs(a) * 1000 + r * 7))
        n = 14
        q = []
        for i in range(n):
            t = 2 * np.pi * i / n
            s = (abs(np.cos(t)) ** 4 + abs(np.sin(t)) ** 4) ** -.25 * rng.uniform(.92, 1.05)
            q.append(c + u * np.cos(t) * s * d / 2 * k + v * np.sin(t) * s * w / 2 * k)
        q = np.array(q)
        sh = q + np.array((-9, 8))
        polys = []
        g = Polygon(q)
        pl.path(d_of(q, True), '{deep}', '{deep}', 4)
        x0, y0, x1, y1 = g.bounds
        from shapely.geometry import LineString
        for y in np.arange(y0 + 1.5, y1, 3.3):
            l = g.intersection(LineString([(x0 - 1, y), (x1 + 1, y - 3)]))
            if not l.is_empty and l.geom_type == 'LineString':
                a_, b_ = np.array(l.coords)
                polys += ribbon(np.linspace(a_, b_, 7), np.linspace(1.55, .5, 7))
        pl.ribbons(polys, col)
        pl.line(q, col, 1.4, close=True)
    for i in range(30):
        stone(14.2, ax + np.radians(6 + i * 12), 2.1, 1.1)
    for i in range(30):    # lintels, as a fine double line
        a = np.linspace(ax + np.radians(6 + i * 12), ax + np.radians(18 + i * 12), 8)
        for r in (13.8, 14.65):
            pl.line(np.c_[cx + r * k * np.cos(a), cy + r * k * np.sin(a)], '{ink}', .8, .5)
    for a, r in ((180, 9.3), (180 - 52, 8.6), (180 + 52, 8.6), (180 - 98, 7.6), (180 + 98, 7.6)):
        A = ax + np.radians(a)
        t = np.array((-np.sin(A), np.cos(A))) * 1.62 / r
        for s in (-1, 1):
            stone(r, A + s * 1.65 / r, 2.5, 1.35, '{gold}')
    for i in range(56):   # the Aubrey ring
        a = i * 2 * np.pi / 56
        pl.circle(cx + 43.25 * k * np.cos(a), cy + 43.25 * k * np.sin(a), 2.6, 'none', '{ink}', 1.2, .8)
    stone(77.4, ax, 2.6, 2.4, '{gold}')
    pl.line([(cx - 330 * np.cos(ax), cy - 330 * np.sin(ax)), (cx + 700 * np.cos(ax), cy + 700 * np.sin(ax))], '{gold}', 1.4, .9)


@plate('teal')
def passages(pl):
    """A coast going under, one shoreline at a time."""
    res = .5
    h, w = int(H * res), int(W * res)
    yy, xx = np.mgrid[0:h, 0:w] / res
    z = noise((h, w), 74, 21, 4) * .55
    z += 1.9 * np.exp(-(np.hypot((xx - 640) / 250, (yy - 260) / 210)) ** 2) + 1.1 * np.exp(-(np.hypot((xx - 380) / 130, (yy - 560) / 110)) ** 2) - .7
    m = fade(520, 390, 440, 390, 1 / res, 4)
    cg = contourpy.contour_generator(z=z)
    pl.disc(640, 260, 280, .35, .0)
    def lines(lv, col, wd, o):
        for l in cg.lines(lv):
            if len(l) < 16:
                continue
            q = l[::3] / res
            t = np.gradient(q, axis=0); t /= np.maximum(np.hypot(t[:, 0], t[:, 1]), 1e-6)[:, None]
            lit = .5 + .5 * (np.c_[-t[:, 1], t[:, 0]] @ np.array((-.65, -.75)))
            ff = map_coordinates(m, [q[:, 1] * res, q[:, 0] * res], order=1)
            pl.ribbons(ribbon(q, wd * (.25 + lit * 1.1) * ff), col, o)
    for lv in np.arange(-1.6, .25, .115):
        lines(lv, '{room}', 1.25, .85)
    land = np.where(m > .25, z, -9)
    for q in outlines(land > .3, 1 / res):
        pl.path(d_of(q, True), '{deep}', o=.9)
        pl.path(d_of(q, True), pl.grad('{gold}', '{room}', 480, 60, 800, 520, .38, .1))
    for lv in np.arange(.42, 3.2, .115):
        lines(lv, '{ink}', 1.75, 1)
    lines(.3, '{gold}', 3.0, 1)


@plate('carnelian')
def dispatches(pl):
    """An excavation grid; today one square is lit."""
    pl.disc(650, 210, 220, .6, .03)
    rng = np.random.default_rng(3)
    dep = {(c, r): rng.choice([.12, .3, .5, .75, 1.0]) for c in range(5) for r in range(4)}
    dep[(2, 1)] = 1.15

    def sdf(p):
        d = box(p - V(0, -.8, 0), (2.85, .8, 2.32), .02)
        for (c, r), h in dep.items():
            d = np.maximum(d, -box(p - V((c - 2) * 1.1, 0, (r - 1.5) * 1.1), (.47, h, .47), .02))
        for (c, r), h in dep.items():
            if (c * 3 + r * 5) % 4 == 1:
                d = np.minimum(d, ellipsoid(p - V((c - 2) * 1.1 + .1, -h + .03, (r - 1.5) * 1.1), (.2, .12, .14)))
        q = p - V(0, -1.15, -.55)
        d = np.minimum(d, smin(ellipsoid(q - V(0, .24, 0), (.25, .28, .25)), cyl(q - V(0, .55, 0), .13, .09, .02), .06))
        for c in range(6):
            for r in (0, 4):
                d = np.minimum(d, cyl(p - V((c - 2.5) * 1.1, .16, (r - 2) * 1.1), .03, .2))
        return d
    R = lambda p: rot(p, 'y', -31)
    eye, look, fov = np.array((0, 7.6, 9.6)), np.array((.1, -.75, .1)), 33
    r = render(lambda p: sdf(R(p)), eye, look, fov, light=(-.6, .85, .25), steps=140)
    engrave(pl, r, gap=4.9, slope=-10, relief=14, fill=pl.grad('{ink}', '{room}', 150, 120, 780, 700))
    M = np.array([R(np.eye(3)[i:i + 1].astype(np.float32))[0] for i in range(3)])
    P = lambda x, y, z: project(M @ np.array((x, y, z)), eye, look, fov)
    sq = [P(-.47, .0, -1.02), P(.47, 0, -1.02), P(.47, 0, -.08), P(-.47, 0, -.08)]
    c = np.mean(sq, 0)
    pl.path('M%s %sL%s %sL%s %sL%s %sz' % tuple(f(v) for v in (*sq[0], sq[0][0] - 40, -10, sq[1][0] + 60, -10, *sq[2])), pl.grad('{gold}', '{gold}', 0, c[1], 0, 0, .5, 0))
    pl.line(sq, '{gold}', 4, close=True)
    for c_ in range(6):
        pl.line([P((c_ - 2.5) * 1.1, .3, -2.2), P((c_ - 2.5) * 1.1, .3, 2.2)], '{gold}', 1.1, .7)


@plate('indigo')
def comet(pl):
    """Something burns up over a frozen river."""
    stars(pl, 110, 8, (0, W), (0, 520), .6)
    hx, hy = 330., 420.
    ang = np.radians(-34)
    d, n = np.array((np.cos(ang), np.sin(ang))), np.array((-np.sin(ang), np.cos(ang)))
    rng = np.random.default_rng(12)
    polys, gold = [], []
    for i, v in enumerate(np.linspace(-1, 1, 41)):
        L = 700 * (1 - .55 * abs(v) ** 1.3) * rng.uniform(.72, 1.05)
        t = np.linspace(0, 1, 60)
        spread = v * (10 + 92 * t ** .75) + 5 * np.sin(t * 9 + i) * t
        q = np.array((hx, hy)) + d * (t * L)[:, None] + n * spread[:, None]
        hw = 3.1 * (1 - t) ** .9 * (1 - .45 * abs(v)) * np.clip(t * 14, .3, 1)
        (gold if abs(v) < .34 else polys).extend(ribbon(q, hw))
    pl.circle(hx, hy, 190, 'url(#cg)')
    pl.defs.append('<radialGradient id="cg"><stop stop-color="{glow}" stop-opacity=".75"/><stop offset=".4" stop-color="{room}" stop-opacity=".25"/><stop offset="1" stop-color="{room}" stop-opacity="0"/></radialGradient>')
    pl.ribbons(polys, '{room}')
    pl.ribbons(gold, '{glow}')
    pl.circle(hx, hy, 21, '{glow}')
    x = np.arange(-6, W + 8, 5.)
    for j, (y0, amp, seed, col) in enumerate(((585, 46, 3, '{room}'), (640, 30, 9, '{ink}'))):
        z = noise((1, 900), 26, seed, 5)[0]
        z = np.interp(x, np.arange(900), (z - z.min()) / np.ptp(z))
        top = y0 - z * amp * 2 + 18
        pl.path(d_of(np.r_[np.c_[x, top], [(W + 8, H), (-6, H)]], True), '{deep}')
        polys = []
        lit = np.clip(1.15 - np.abs(x - hx) / 480, .1, 1)
        slope = np.clip(.55 - np.gradient(top, x) * np.sign(hx - x) * .9, .1, 1)
        for k in range(24):
            y = top + 3 + k * 6.2 + k * k * .12
            polys += ribbon(np.c_[x, np.minimum(y, y0 + 20 + k * 5.4)], lit * slope * 2.5 * (1 - k / 26))
        pl.ribbons(polys, col)
        pl.line(np.c_[x, top], col, 1.6)


@plate('ochre', 1600, 470)
def skyline(pl):
    """Ten monuments on one ground line, 2.6 units to the metre. Heights are the ones in the wonders room."""
    k, gy = 2.62, 436
    X = lambda m: 20 + m * k
    Y = lambda m: gy - m * k
    pl.circle(1130, 170, 150, pl.grad('{room}', '{room}', 1130, 20, 1130, 330, .7, .02))

    def solid(pts, light=.0, col='{ink}', gap=3.6, dark=.12, holes=()):
        g = Polygon([(X(a), Y(b)) for a, b in pts])
        for h_ in holes:
            g = g.difference(Polygon([(X(a), Y(b)) for a, b in h_]))
        x0, _, x1, _ = g.bounds
        gs = list(g.geoms) if hasattr(g, 'geoms') else [g]
        for p in gs:
            d = d_of(np.array(p.exterior.coords)[:-1], True) + ''.join(d_of(np.array(i.coords)[:-1], True) for i in p.interiors)
            pl.path(d, '{deep}', extra='fill-rule="evenodd"')
            pl.ribbons(hatch(p, lambda x, y: np.clip(1 - (x - x0) / (x1 - x0) * (1 - dark) - light, dark, 1), gap), col)
            pl.path(d, 'none', col, 1.1)
    # the two pyramids overlap: Teotihuacan behind, Giza in front
    st = [(262, 0)]
    for i in range(5):
        h = 65 * (i + 1) / 5
        a = 112.5 * (1 - (i + .75) / 5.6)
        st += [(374.5 - a - 6, h - 1.5), (374.5 - a, h)]
    solid(st + [(749 - x, y) for x, y in st[::-1]], col='{room}', dark=.2)
    solid([(366, 0), (481.2, 146.6), (596.4, 0)], col=pl.grad('{ink}', '{room}', X(366), 0, X(596), 0), gap=4)
    # Pharos, in the usual reconstruction
    solid([(222, 0), (222, 7), (226, 7), (228, 60), (232, 60), (233, 84), (235, 84), (235.4, 95), (237, 100), (238.6, 95), (239, 84), (241, 84), (242, 60), (246, 60), (248, 7), (252, 7), (252, 0)])
    pl.circle(X(237), Y(103), 34, 'url(#ph)')
    pl.defs.append('<radialGradient id="ph"><stop stop-color="{glow}" stop-opacity=".9"/><stop offset="1" stop-color="{glow}" stop-opacity="0"/></radialGradient>')
    # Pantheon
    t = np.linspace(np.pi, 0, 24)
    solid([(142, 0), (142, 31), (147, 31)] + [(171 + 24 * np.cos(a), 31 + 12.3 * np.sin(a)) for a in t] + [(195, 31), (200, 31), (200, 0)])
    solid([(136, 0), (136, 18), (134, 18), (151, 26), (168, 18), (166, 18), (166, 0)], holes=[[(a, 0), (a, 15), (a + 2.6, 15), (a + 2.6, 0)] for a in np.arange(138.2, 164, 4.6)])
    # Petra Treasury
    solid([(98, 0), (98, 20), (96.5, 21), (98.5, 23), (98.5, 34), (102, 36.5), (105, 34), (107, 34), (107, 36), (110, 39.5), (113, 36), (113, 34), (115, 34), (118, 36.5), (121.5, 34), (121.5, 23), (123.5, 21), (122, 20), (122, 0)],
          holes=[[(a, 1), (a, 16), (a + 1.9, 16), (a + 1.9, 1)] for a in (100.5, 104.5, 108.9, 113.4, 117.4)] + [[(a, 23), (a, 32), (a + 1.7, 32), (a + 1.7, 23)] for a in (101, 107.6, 110.8, 116.8)])
    # Great Enclosure wall
    solid([(64, 0), (64.6, 11), (84.6, 10.6), (86, 0)])
    # Paro
    solid([(51, 0), (51.4, 4.6), (52.4, 5.2), (52, 9.4), (53.2, 10), (54.8, 9.7), (54.9, 7.6), (55.6, 6.7), (54.9, 5.3), (56, 4.6), (56.2, 0)])
    # trilithon, T-pillar, you
    solid([(36, 0), (36, 6), (35.4, 6), (35.4, 7.3), (42.2, 7.3), (42.2, 6), (41.6, 6), (41.6, 0)], holes=[[(38, 0), (38, 6), (39.6, 6), (39.6, 0)]])
    solid([(22, 0), (22, 4), (20.8, 4), (20.8, 5.5), (24.8, 5.5), (24.8, 4), (23.6, 4), (23.6, 0)])
    pl.line([(X(9), gy), (X(9), Y(1.15))], '{glow}', 2.2)
    pl.circle(X(9), Y(1.55), 1.5, '{glow}')
    pl.line([(0, gy), (1600, gy)], '{ink}', 1.4, .8)
    polys = []
    for i in range(6):
        x = np.arange(0, 1610, 14.)
        polys += ribbon(np.c_[x, np.full(len(x), gy + 6 + i * 5.)], (1.6 - i * .24) * (.55 + .45 * np.sin(x / 90 + i * 1.3)))
    pl.ribbons(polys, '{room}', .7)


@plate('teal')
def core(pl):
    """A drill core, straight out of the ground."""
    pl.disc(640, 250, 235, .65, .04)
    rng = np.random.default_rng(10)
    A, B = np.array((845., -70.)), np.array((215., 850.))
    L = np.hypot(*(B - A)); u = (B - A) / L; n = np.array((-u[1], u[0]))
    cols = ['bronze', 'ochre', 'teal', 'lapis', 'carnelian', 'malachite', 'bronze', 'indigo', 'teal', 'ochre', 'lapis']
    ed = np.r_[0, np.cumsum(rng.uniform(.5, 1.6, 11))]; ed = ed / ed[-1] * L
    R, sq = 74., 24.
    v = np.linspace(-1, 1, 25)
    cap = np.sqrt(np.clip(1 - v ** 2, 0, 1))
    row = lambda s, w=0: A + n * (v * R)[:, None] + u * (s + cap * sq + w * np.sin(v * 5 + s) * (1 - v ** 2))[:, None]
    lit = np.clip(1.05 - ((v - .42) / 1.05) ** 2, .06, 1)
    pl.path(d_of(np.r_[row(0), row(L)[::-1]], True), '{deep}')
    for i, c in enumerate(cols):
        gapc = 13 if i in (3, 7) else 0
        a, b = ed[i] + gapc, ed[i + 1]
        pl.path(d_of(np.r_[row(a), row(b)[::-1]], True), '{%s}' % c, o=.3)
        polys = []
        s = a + 3
        while s < b - 1:
            g = rng.uniform(4.2, 8.5) if i % 3 else 5.4
            tn = lit * rng.uniform(.65, 1.1)
            polys += ribbon(row(s, 1.2 if i % 2 else .3), tn * g * .42)
            s += g
        pl.ribbons(polys, '{%s}' % c)
        pl.line(row(a), '{ink}', 1.6, .9)
        if gapc:
            pl.path(d_of(np.r_[row(ed[i] - 1), row(a)[::-1]], True), '{deep}')
    pl.line([A + n * R, B + n * R], '{ink}', 1.8)
    pl.line([A - n * R, B - n * R], '{ink}', 1.2, .8)
    for j in range(0, 24):   # depth ticks
        p = A - n * (R + 24) + u * (j * 48)
        pl.line([p, p - n * (24 if j % 5 == 0 else 12)], '{gold}', 1.8)
    pl.line([A - n * (R + 24), B - n * (R + 24)], '{gold}', 1.3)


@plate('ochre')
def films(pl):
    """A reel, and the strip running off it."""
    pl.disc(640, 270, 250, .65, .04)

    def sdf(p):
        q = rot(p - V(.35, .45, 0), 'x', 90)
        d = 99.
        for z in (-.42, .42):
            f_ = cyl(q - V(0, z, 0), 2.0, .045, .02)
            for i in range(5):
                a = i * 2 * np.pi / 5 + .3
                f_ = np.maximum(f_, -(np.hypot(q[..., 0] - 1.18 * np.cos(a), q[..., 2] - 1.18 * np.sin(a)) - .5))
            f_ = np.maximum(f_, -(np.hypot(q[..., 0], q[..., 2]) - .16))
            d = np.minimum(d, f_)
        rr = np.hypot(q[..., 0], q[..., 2])
        wind = np.maximum(np.maximum(rr - 1.62, .5 - rr), np.abs(q[..., 1]) - .36) + .012 * np.sin(rr * 60)
        d = np.minimum(d, wind * .8)
        # the strip: an S that leaves the reel at the foot and curls towards the reader
        x, y = p[..., 0], p[..., 1]
        ys = -1.5 - .28 * np.sin((x + .2) * 1.35) - .12 * np.clip(-x, 0, 9) ** 1.5
        s = np.maximum(np.maximum(np.abs(y - ys) - .02, np.abs(p[..., 2] - .15 * np.clip(-x, 0, 9)) - .4), np.maximum(x - .5, -3.6 - x)) * .6
        z = p[..., 2] - .15 * np.clip(-x, 0, 9)
        perf = np.maximum(np.abs((x / .2) % 1 - .5) * .2 - .05, np.abs(np.abs(z) - .32) - .04)
        fr = np.maximum(np.abs((x / .62) % 1 - .5) * .62 - .25, np.abs(z) - .22)
        s = np.maximum(s, -perf)
        s = np.maximum(s, -np.maximum(fr, ys + .004 - y))
        return np.minimum(d, s)
    r = render(lambda p: sdf(rot(p, 'y', 33)), (0, 1.6, 11), (-.05, -.05, 0), 29, light=(-.6, .65, .62), steps=170)
    engrave(pl, r, gap=4.8, slope=-9, relief=24, gamma=1.0, fill=pl.grad('{ink}', '{room}', 200, 80, 760, 740))


def project(w, eye, look, fov):
    z = (look - eye) / np.linalg.norm(look - eye)
    x = np.cross(z, (0, 1, 0)); x /= np.linalg.norm(x)
    y = np.cross(x, z)
    v = np.array(w) - eye
    s = H / 2 / np.tan(np.radians(fov / 2)) / v.dot(z)
    return W / 2 + v.dot(x) * s, H / 2 - v.dot(y) * s


def go(n):
    ALL[n]()


if __name__ == '__main__':
    names = sys.argv[1:] or list(ALL)
    os.makedirs(OUT, exist_ok=True)
    with ProcessPoolExecutor(4) as ex:
        list(ex.map(go, names))
