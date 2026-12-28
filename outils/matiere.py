"""La matière : feuilles, herbe, roche, tuiles, enduit, pavés. Tout est calculé, au pixel près."""
import numpy as np, cv2
from pix import *
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16. + 1 / 32
def pal(p): return np.array([hx(c) if isinstance(c, str) else c for c in p], np.uint8)
def nuage(h, w, ey, ex, s):
    r = np.random.RandomState(s); return cv2.resize(r.rand(int(h / ey) + 3, int(w / ex) + 3).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC) - .5
def trame(v, n):          # v de 0 à 1 vers un numéro de teinte, passage en damier
    h, w = v.shape; b = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]; return np.clip(np.floor(v * n + (b - .5) * .85).astype(int), 0, n - 1)
def pose(F, m, p, v): P = pal(p); F[m] = P[trame(v, len(P))][m]
FEUILLES = [((0, 0), (1, 0), (0, 1)), ((0, 0), (1, 0), (2, 0), (1, 1)), ((0, 0), (-1, 1), (0, 1)), ((0, 0), (1, 1), (1, 0)), ((0, 0), (1, 0), (1, -1), (2, -1))]
def feuillage(I, boules, F, s, dens=.62, formes=FEUILLES, trous=0):
    """masse de feuilles : fond sombre, puis des centaines de feuilles, les plus éclairées en dernier"""
    r = np.random.RandomState(s); P = pal(F); n = len(P); L = []; y0 = min(b[1] - b[3] for b in boules); y1 = max(b[1] + b[3] for b in boules)
    for x, y, rx, ry in boules:
        I.ell(x, y, rx * .86, ry * .86, [F[0], F[0], F[1]], sep=False, bruit=.5)
        for _ in range(int(rx * ry * 3.14 * dens)):
            a, q = r.rand() * 6.283, r.rand() ** .5 * 1.06; u, v = np.cos(a) * q, np.sin(a) * q; X, Y = x + u * rx, y + v * ry
            l = .5 - .27 * u - .40 * v + .16 * (1 - 2 * (Y - y0) / (y1 - y0)) + r.normal() * .11; L.append((l + r.normal() * .1, l, X, Y, r.randint(len(formes))))
    for _, l, X, Y, f in sorted(L):
        i = int(np.clip(l * n, 0, n - 1))
        for dx, dy in formes[f]:
            a, b = int(X) + dx + I.ox, int(Y) + dy + I.oy
            if 0 <= a < I.w and 0 <= b < I.h: I.c[b, a] = P[min(n - 1, i + (1 if (dx, dy) == (0, 0) and i >= n // 2 else 0))]; I.a[b, a] = True
def grain(I, k=9, s=1, m=None):       # irrégularités fines sur une pièce déjà peinte
    q = nuage(I.h, I.w, 2.2, 2.2, s) * 2 * k + nuage(I.h, I.w, 7, 7, s + 1) * 2 * k; m = I.a if m is None else m & I.a; I.c[m] = np.clip(I.c.astype(int) + (np.round(q / 5) * 5).astype(int)[..., None], 0, 255)[m]
def ourlet(I, k=.46): return I.contour(k)
def fibres(I, a=.9, ey=5, ex=1.3, s=0, pente=0.):      # poils, mèches, plis : bruit étiré, incliné de « pente »
    h, w = I.h, I.w; b = nuage(h, w + 160, ey, ex, s) * 2; Y, X = np.mgrid[0:h, 0:w]; return b[Y, np.clip((X + Y * pente).astype(int) + 60, 0, w + 159)] * a * 1.6
def grands(I, n=60):                  # les pièces assez larges pour porter une matière
    m = np.zeros((I.h, I.w), bool)
    for k in I.rid:
        q = (I.id == k) & I.a
        if q.sum() >= n: m |= q
    return m
def trame_img(I, a=.8, m=None):      # passages en damier entre deux teintes
    b = np.tile(BAYER, (I.h // 4 + 1, I.w // 4 + 1))[:I.h, :I.w] - .5; I.remue(b * a, None, m)
def herbe(F, m, H, s):
    """prairie : trois verts proches tramés, puis des brins"""
    h, w = m.shape; r = np.random.RandomState(s); v = np.clip(.5 + nuage(h, w, 46, 60, s) * .95 + nuage(h, w, 13, 17, s + 1) * .42, .02, .98); pose(F, m, H[1:4], v); P = pal(H)
    for _ in range(h * w // 105):
        x, y = r.randint(3, w - 8), r.randint(4, h - 4); c = P[0 if r.rand() < .5 else 4 if v[y, x] > .45 else 3]; c = (c * .55 + F[y, x] * .45).astype(np.uint8)
        for k in range(r.randint(1, 4)):
            for j in range(r.randint(2, 4)):
                a, b = x + k * 2 + (j if r.rand() < .8 else j - 1), y - j + (k % 2)
                if 0 <= a < w and 0 <= b < h and m[b, a]: F[b, a] = c
    for _ in range(h * w // 900):      # petites touffes en éventail
        x, y = r.randint(5, w - 6), r.randint(7, h - 3)
        if not m[y, x]: continue
        for k in range(-2, 3):
            for j in range(4 - abs(k)):
                a, b = x + k + (k > 0) * (j // 2) - (k < 0) * (j // 2), y - j
                if m[b, a]: F[b, a] = P[[0, 1, 3, 4][min(3, j + (k < 0))]]
def frange(F, dedans, H, s, dens=.8, lon=(2, 5), ombre=True, sauf=None):
    """l'herbe déborde sur ce qui n'est pas elle : brins tout le long du bord de « dedans »"""
    h, w = dedans.shape; r = np.random.RandomState(s); P = pal(H)
    if ombre: o = dedans & (~np.roll(dedans, 2, 0) | ~np.roll(dedans, 1, 1)); F[o] = (F[o] * np.array([.78, .78, .86])).astype(np.uint8)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ys, xs = np.where(dedans & ~np.roll(dedans, (dy, dx), (0, 1)))
        for y, x in zip(ys, xs):
            if sauf is not None and sauf[y, x]: continue
            if r.rand() > dens * (.8 if dy == 1 else .6): continue
            l = r.randint(*lon); q = r.randint(0, 3)
            for j in range(l):
                a, b = (x + (j * q) // 3 - (q > 1), y + j - 1) if dy == 1 else (x + r.randint(-1, 2), y + 1 - j) if dy == -1 else (x + (j if dx > 0 else -j) * (j < 3), y - j + 1)
                if 0 <= a < w and 0 <= b < h: F[b, a] = P[max(0, min(4, (3 if dy != 1 else 2) + (j == 0) - (j == l - 1) * 2 + (r.rand() < .25)))]
def terre(F, m, C, s):
    h, w = m.shape; r = np.random.RandomState(s); v = np.clip(.56 + nuage(h, w, 15, 22, s) * .5 + nuage(h, w, 4, 6, s + 1) * .42 + (r.rand(h, w) - .5) * .16, .02, .98); pose(F, m, C, v); P = pal(C); ys, xs = np.where(m)
    for i in r.permutation(len(ys))[:len(ys) // 95]:
        y, x = ys[i], xs[i]; g = r.rand() < .3
        if y < 3 or x > w - 5: continue
        F[y, x:x + 2 + g] = P[0]; F[y - 1, x:x + 2 + g] = P[4]
        if g: F[y - 2, x + 1:x + 2] = P[4]; F[y - 1, x + 2] = P[1]
def paves(F, m, s, H, tons=('#8d8190', '#b0a5a2', '#c2b7ac', '#cfc5b6', '#dfd6c4')):
    """dalles irrégulières, joints moussus"""
    h, w = m.shape; r = np.random.RandomState(s); gy, gx = h // 11 + 2, w // 15 + 2; P = pal(tons).astype(int); D1 = np.full((h, w), 1e9); D2 = D1.copy(); N = np.zeros((h, w), int); Y, X = np.mgrid[0:h, 0:w]
    for j in range(gy):
        for i in range(gx):
            cy, cx = j * 11 + r.randint(-2, 3), i * 15 + (j % 2) * 7 + r.randint(-3, 4); y0, y1, x0, x1 = max(0, cy - 20), min(h, cy + 21), max(0, cx - 26), min(w, cx + 27)
            if y0 >= y1 or x0 >= x1: continue
            q = (slice(y0, y1), slice(x0, x1)); d = np.maximum(np.abs(X[q] - cx) / 15., np.abs(Y[q] - cy) / 11.) + .22 * np.hypot((X[q] - cx) / 15., (Y[q] - cy) / 11.)
            a = d < D1[q]; D2[q] = np.where(a, D1[q], np.minimum(D2[q], d)); D1[q] = np.where(a, d, D1[q]); N[q] = np.where(a, j * gx + i, N[q])
    diff = np.roll(N, 1, 0) != N; dg = np.roll(N, 1, 1) != N; joint = diff | dg; ton = r.randint(0, 3, gy * gx)[N]; v = ton * .22 + .32 + nuage(h, w, 5, 7, s) * .5 + nuage(h, w, 2, 2, s + 2) * .22; c = pal(tons)[1:][trame(np.clip(v, 0, .99), 4)].astype(int)
    hl = (np.roll(joint, 1, 0) | np.roll(joint, 1, 1)) & ~joint; c[hl] += 16; bs = (np.roll(joint, -1, 0) | np.roll(joint, -1, 1)) & ~joint; c[bs] -= 20; c[joint] = P[0]
    mo = joint & (nuage(h, w, 16, 16, s + 5) + (r.rand(h, w) - .5) * .4 > .02); c[mo] = pal(H)[r.randint(0, 3, (h, w))][mo]
    F[m] = np.clip(c, 0, 255).astype(np.uint8)[m]
    for _ in range(int(m.sum()) // 700):     # fêlures
        y, x = r.randint(2, h - 8), r.randint(2, w - 8)
        for k in range(r.randint(4, 8)):
            if 0 <= y < h and 0 <= x < w and m[y, x]: F[y, x] = P[0]
            y += 1; x += r.randint(-1, 2)
def roche(F, m, haut, bas, R, s):
    """paroi : fibres verticales, grandes arêtes, ombre au pied ; haut et bas donnent la hauteur relative (0 à 1)"""
    h, w = m.shape; X = np.arange(w)[None] + nuage(h, w, 9, 14, s) * 7; t = haut
    g = nuage(h, w, 30, 7, s + 1); f = nuage(h, w, 11, 2.2, s + 2); e = nuage(h, w, 6, 4, s + 3); ar = np.abs(((X + nuage(h, w, 40, 20, s + 4) * 22) / 13.) % 1 - .5) * 2      # arêtes
    v = .56 - t * .38 + g * .5 + f * .5 + e * .22 + (ar - .5) * .34; pose(F, m, R, np.clip(v, .01, .99)); P = pal(R)
    fe = m & (ar < .1) & (f < .12); F[fe] = P[0]
def grainF(F, m, s, k=12, ey=2.4, ex=2.4, large=8):     # irrégularités sur un sol ou un mur déjà peint
    h, w = m.shape; q = nuage(h, w, ey, ex, s) * 2 * k + nuage(h, w, 9, 11, s + 1) * 2 * large; b = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w] - .5; q = np.round(q / 6 + b * .7) * 6
    F[m] = np.clip(F.astype(int) + q.astype(int)[..., None], 0, 255).astype(np.uint8)[m]
def mousse(F, m, s, H, seuil=.2, k=.5):      # taches de mousse
    h, w = m.shape; r = np.random.RandomState(s); q = m & (nuage(h, w, 13, 15, s) + (r.rand(h, w) - .5) * k > seuil); F[q] = pal(H)[np.clip(((nuage(h, w, 3, 3, s + 1) + .5) * len(H)).astype(int), 0, len(H) - 1)][q]
