"""Arbres, bâtiments, mobilier et éléments animés (24 pixels par case)."""
from pix import *
from matiere import *
R = lambda c, o='#1b1436', l='#fff3cf', k=.62, m=.5, n=6: rampe(c, o, l, n, k, m)
TUILE, MUR, BLEU, BOIS, PIERRE, MARBRE, BRONZE, TERRE = R('#cf6a45'), R('#efe6d4', '#5a4a72', m=.7), R('#3f74b8'), R('#8a5a36'), R('#a39c92', '#2a2440'), R('#ddd8d0', '#4a4470', '#ffffff', m=.7), R('#c08a3c', m=.7), R('#c4683c')
rnd = np.random.RandomState(7)

def olivier(v=0):
    I = Img(46, 48); T = R('#7d6650', '#2a1c34'); F = [['#22382e', '#36553a', '#4f7244', '#6e8f4e', '#93ad60', '#bccb80'], ['#1f3a34', '#315842', '#48764e', '#648f5a', '#88ab6a', '#b2ca88'], ['#33381f', '#525a2c', '#727a38', '#949a48', '#b5b65e', '#d6d284']][v % 3]
    I.tube([(19, 46, 5.4), (22, 38, 3.8), (17 + v, 29, 3), (12, 22, 2)], T, motif=lambda a, b: .5 * np.sin(b * 5 + a * .5)); I.tube([(23, 38, 3), (28, 30, 2.6), (33, 22, 2)], T, motif=lambda a, b: .5 * np.sin(b * 5)); I.tube([(17, 45, 2), (12, 47, 1)], T); I.tube([(22, 45, 2), (28, 47, 1)], T)
    feuillage(I, [(9, 26, 7, 5.4), (37, 25, 7, 5.4), (12, 18, 9, 7), (33, 17, 10, 7.4), (22, 24, 9, 6), (22, 10, 12, 7.6)], F, v + 3); return ourlet(I, .5)
def cypres(v=0):
    I = Img(24, 60); F = [['#14302e', '#204a3a', '#2f6444', '#46804e', '#66995a', '#94b86e'], ['#18332a', '#275036', '#386a40', '#50864a', '#72a058', '#a2bf70']][v % 2]
    I.cap(12, 50, 12, 58, 2.6, 3, R('#6a4a34')); r = np.random.RandomState(v); L = []; P = pal(F); I.tube([(12, 7, 1), (12, 16, 4), (12, 34, 7.4), (12, 48, 6.4)], [F[0], F[0], F[1]])
    for _ in range(520):
        y = r.uniform(3, 53); W = np.interp(y, [2, 12, 32, 44, 54], [.8, 4.2, 8.6, 9, 5]); u = r.uniform(-1, 1); l = .5 - .34 * u - .12 * (y / 27 - 1) + r.normal() * .15 - .2 * u * u; L.append((l + r.normal() * .12, l, 12 + u * W, y, u))
    for _, l, x, y, u in sorted(L):
        i = int(np.clip(l * 6, 0, 5)); n = r.randint(2, 5)
        for j in range(n): a, b = int(x - u * j * .5), int(y - j); (0 <= b < 60 and 0 <= a < 24) and I.px([(a, b)], tuple(P[min(5, i + (j == n - 1))]))
    return ourlet(I, .5)
def pin(v=0):
    I = Img(42, 60); F = [['#142c34', '#1f463e', '#2f6148', '#457c4e', '#659657', '#96b76a'], ['#1c3028', '#2c4c32', '#40683a', '#5a8444', '#7c9e52', '#abbd6c']][v % 2]; P = pal(F); r = np.random.RandomState(v + 5); I.tube([(21, 59, 3.8), (21, 40, 2.6)], R('#75503a'), motif=lambda a, b: .5 * np.sin(b * 6))
    for k, (y, w) in enumerate(((48, 18), (39, 16), (30, 13), (21, 9.6), (13, 6))):
        I.poly([(21 - w * .8, y - 1), (21, y - 15), (21 + w * .8, y - 1), (21, y + 2)], [F[0], F[0], F[1]], 0, biseau=0, sep=False); L = []
        for _ in range(int(w * 9)):
            u = r.uniform(-1, 1); q = r.rand(); l = .44 - .3 * u + (.5 - q) * .5 + r.normal() * .13; L.append((q * .6 + l * .5, l, u, q))
        for _, l, u, q in sorted(L, key=lambda z: -z[3] + z[1] * .4):
            x0, y0 = 21 + u * w * (.18 + .72 * q), y - 14 + q * 13 + abs(u) * q * 2; i = int(np.clip(l * 6, 0, 5))
            for j in range(r.randint(3, 6)): a, b = int(x0 + u * j * 1.1), int(y0 + j * (.9 - .35 * abs(u))); (0 <= a < 42 and 0 <= b < 60) and I.px([(a, b)], tuple(P[max(0, i - (j > 2))]))
    return ourlet(I, .5)
def buisson(v=0):
    I = Img(28, 24); F = [['#20382c', '#335638', '#4b7440', '#699248', '#8fb05a', '#bccd7c'], ['#2c3a22', '#465a2c', '#647a38', '#869a46', '#aab45c', '#d0d080']][v % 2]
    feuillage(I, [(8, 16, 7, 5.6), (20, 16, 7, 5.6), (14, 11, 9, 7), (14, 18, 8, 4.4)], F, v + 9, .7)
    if v == 1:
        for x, y in ((8, 12), (16, 7), (21, 14), (12, 17), (17, 13)): I.px([(x, y), (x + 1, y)], '#e0566a'); I.px([(x, y + 1)], '#a03050'); I.px([(x, y)], '#ffb0b0')
    return ourlet(I, .5)
def rocher(v=0):
    I = Img(28, 26); C = R(['#9c8c78', '#8f8896', '#a68e72'][v % 3], '#2a2440', n=8)
    n = nuage(I.h, I.w, 4, 3, v + 2); I.ell(14, 15, 12.4, 9.6, C, amb=-.12); I.poly([(4, 15), (7, 8), (12, 4), (19, 4), (24, 11), (19, 17), (13, 15), (9, 19)], C, .28, (-.5, -.3), motif=lambda X, Y: n * 1.1); I.poly([(13, 15), (19, 17), (24, 11), (25, 18), (17, 23), (9, 19)], C, -.4, (-.3, .3), motif=lambda X, Y: n * 1.1); [I.px([(x, y)], C[1]) for x, y in ((12, 6), (13, 7), (13, 8), (14, 9), (13, 10), (20, 7), (19, 8), (19, 9))]; grain(I, 8, v)
    r = np.random.RandomState(v); [I.px([(x, y), (x + 1, y)], ['#5f8a45', '#7fa552', '#486f3c'][r.randint(3)]) for x, y in ((5, 13), (6, 12), (8, 10), (7, 13), (9, 12), (17, 4), (18, 5), (15, 5)) if v != 1]; return ourlet(I, .5)
def touffe(v=0):
    I = Img(22, 14)
    for k in range(7): x = 3 + k * 2.6; I.trait(x, 13, x + (k - 3) * .8, 4 + abs(k - 3) * 1.2, ['#5a8a3c', '#86b04c', '#6f9a45'][(k + v) % 3])
    return I

def toit(I, x, y, w, h, deb, C=TUILE):
    """tuiles canal : une à une, chacune sa teinte ; bord du bas festonné"""
    r = np.random.RandomState(int(w * 7 + h)); C8 = rampe(C[3], '#1b1436', '#fff3cf', 9, .66, .42); m = I.masque([(x + deb, y), (x + w - deb, y), (x + w, y + h), (x, y + h)]); Y, X = I.Y - y, I.X - x; nl = max(1, round(h / 5)); pas = h / nl
    lig = np.clip((Y / pas).astype(int), 0, nl - 1); fy = Y / pas - lig; k = Y / h; cen = w / 2; ech = (w / 2 - deb * (1 - k)) / (w / 2); u = (X - cen) / np.maximum(ech, .2) + cen; nc = max(2, round(w / 5)); cp = w / nc; uc = u / cp + (lig % 2) * .5; col = np.floor(uc).astype(int); fx = uc - col
    T = r.normal(0, 1, (nl + 1, nc + 3)); tt = T[np.clip(lig, 0, nl), np.clip(col + 1, 0, nc + 2)]; l = .6 - .5 * np.abs(fx - .34) ** 1.3 * 1.5 - (fy < .28) * .2 + (fy > .68) * .12 + tt * .055 - .2 * (X / w - .42) - .13 * (1 - k) + (r.rand(I.h, I.w) - .5) * .06
    cr = (fx < .15) | (fx > .93); l = np.where(cr, l - .22, l); m &= ~((lig == nl - 1) & (fy > .62) & (np.abs(fx - .5) > .3)); P = pal(C8); I.n += 1; I.c[m] = P[np.clip((l * 9).astype(int), 0, 8)][m]; I.a |= m; I.id[m] = I.n
    mo = VERT[0] & m & (nuage(I.h, I.w, 7, 9, int(w)) + (r.rand(I.h, I.w) - .5) * .3 > .36) & (fy > .4); I.c[mo] = pal(['#6f8a48', '#8ba055', '#55713c'])[r.randint(0, 3, (I.h, I.w))][mo]
    a, b = int(x + deb) - 1, int(x + w - deb) + 1        # faîtage
    for i, q in enumerate(range(a, b, 6)): e = min(6, b - q); I.rect(q, y - 2, e, 4, tuple(P[6 - i % 2])); I.rect(q, y - 2, e, 1, tuple(P[8])); I.rect(q, y + 1, e, 1, tuple(P[2])); I.rect(q, y - 2, 1, 4, tuple(P[3]))
def fenetre(I, x, y, B=BLEU):
    S = PIERRE; I.rect(x - 2, y - 2, 14, 3, S[4]); I.rect(x - 2, y - 2, 14, 1, S[5]); I.rect(x - 2, y, 14, 1, S[1]); I.rect(x, y + 1, 10, 11, '#241c38'); I.rect(x + 3, y + 2, 4, 9, '#5a4a4a'); I.rect(x + 3, y + 6, 4, 5, '#e8b45c'); I.rect(x + 4, y + 7, 2, 4, '#ffe09a'); I.rect(x + 5, y + 1, 1, 10, BOIS[1]); I.rect(x + 3, y + 5, 4, 1, BOIS[1])
    for a in (x - 2, x + 8):
        I.rect(a, y + 1, 4, 11, B[2]); I.rect(a, y + 1, 1, 11, B[4]); I.rect(a + 3, y + 1, 1, 11, B[0])
        for k in range(2, 11, 2): I.rect(a + 1, y + k, 2, 1, B[4]); I.rect(a + 1, y + k + 1, 2, 1, B[1])
    I.rect(x - 1, y + 12, 12, 2, S[3]); I.rect(x - 1, y + 12, 12, 1, S[5]); I.rect(x - 1, y + 14, 12, 1, S[0])
def jardiniere(I, x, y, s=0):
    r = np.random.RandomState(s); I.rect(x - 1, y + 13, 12, 3, BOIS[2]); I.rect(x - 1, y + 13, 12, 1, BOIS[4])
    for k in range(-1, 11): h = r.randint(1, 4); I.rect(x + k, y + 13 - h, 1, h + (r.rand() < .4) * 3, ['#3f6a3a', '#5f8a45', '#86a855'][r.randint(3)]); r.rand() < .5 and I.px([(x + k, y + 12 - h)], ['#e0566a', '#ffb050', '#f4e0f0'][(s + k) % 3])
def porte(I, x, y, B=BLEU):
    S = PIERRE; r = np.random.RandomState(int(x)); 
    for k in range(6): I.rect(x + 1 + k % 2, y + k * 5, 4 - k % 2, 5, S[3 + k % 2]); I.rect(x + 1 + k % 2, y + k * 5 + 4, 4 - k % 2, 1, S[1]); I.rect(x + 19, y + k * 5, 4 - k % 2, 5, S[2 + k % 2]); I.rect(x + 19, y + k * 5 + 4, 4 - k % 2, 1, S[1])
    I.rect(x, y - 3, 24, 4, S[4]); I.rect(x, y - 3, 24, 1, S[5]); I.rect(x, y, 24, 1, S[0]); I.rect(x + 11, y - 3, 3, 4, S[3]); I.rect(x + 5, y + 1, 14, 29, '#1c1428')
    for k in range(4):
        a = x + 6 + k * 3; I.rect(a, y + 3, 3, 27, B[2 + (k + 1) % 2]); I.rect(a, y + 3, 1, 27, B[4 - (k > 1)]); I.rect(a + 2, y + 3, 1, 27, B[0])
        for _ in range(4): I.rect(a + 1, y + r.randint(4, 27), 1, 3, B[1])
    for k in (7, 23): I.rect(x + 6, y + k, 12, 2, '#4a4450'); I.rect(x + 6, y + k, 12, 1, '#8a8490'); I.px([(x + 8, y + k), (x + 15, y + k)], '#c8c0c0')
    I.rect(x + 15, y + 15, 2, 3, '#ffd36a'); I.px([(x + 16, y + 17)], '#a86a2a')
def enduit(I, x0, y0, x1, y1, s, M=None):
    """mur chaulé : taches, coulures, pierres mises à nu"""
    M = M or ['#8a7a86', '#b3a295', '#d0c0a8', '#e2d4ba', '#eee3cc', '#f8f1df']; h, w = y1 - y0, x1 - x0; r = np.random.RandomState(s); Y, X = np.mgrid[0:h, 0:w]; v = .74 - .16 * X / w - .14 * (Y / h) ** 2 + nuage(h, w, 8, 14, s) * .3 + nuage(h, w, 3, 4, s + 1) * .16 - np.clip(1 - (Y - 6) / 7., 0, 1) * .42
    c = pal(M)[trame(np.clip(v, .02, .99), 6)]; nu = nuage(h, w, 9, 12, s + 3) + (Y / h - .5) * .34 + (r.rand(h, w) - .5) * .06 > .4; L = Y // 5; o = (L % 2) * 4; jt = (Y % 5 == 4) | ((X + o) % 9 == 8); S = pal(['#7d6f74', '#a5978c', '#b8aa98', '#cabca6']); t = r.randint(1, 4, (h // 5 + 1, w // 9 + 2))[L, (X + o) // 9]; p = np.where(jt[..., None], S[0], S[t]); c = np.where(nu[..., None], p, c); bd = nu & ~np.roll(nu, 1, 0); c[bd] = S[0]
    I.c[y0 + I.oy:y1 + I.oy, x0 + I.ox:x1 + I.ox] = c; I.a[y0 + I.oy:y1 + I.oy, x0 + I.ox:x1 + I.ox] = True
def lierre(I, x, y0, y1, l, s):
    r = np.random.RandomState(s); F = pal(['#1f3a2c', '#32583a', '#4a7642', '#6a934c', '#94b260']); L = []
    for _ in range((y1 - y0) * l // 2): q = r.rand(); L.append((x + r.normal() * l * .3 * (.45 + q), y1 - q * (y1 - y0), r.rand()))
    for a, b, t in sorted(L, key=lambda z: z[2]): i = int(t * 4.99); [I.px([(int(a) + d, int(b) + e)], tuple(F[max(0, i - (d + e > 1))])) for d, e in ((0, 0), (1, 0), (0, 1), (1, 1))]
VERT, VAR = [True], [0]      # lierre et mousse, variante : réglés maison par maison par decor.py
def maison(w, d, C=TUILE, B=BLEU, ens=None, extra=None):
    W, H = w * 24, 3 * 24 + 26; I = Img(W, H); r = np.random.RandomState(w * d + 1 + VAR[0]); enduit(I, 4, 44, W - 4, H - 1, w * 13 + d + VAR[0] * 31); S = PIERRE
    q = 4
    while q < W - 4: e = min(r.randint(6, 12), W - 4 - q); t = r.randint(2, 4); I.rect(q, H - 9, e, 8, S[t]); I.rect(q, H - 9, e, 1, S[5]); I.rect(q, H - 2, e, 1, S[1]); I.rect(q + e - 1, H - 9, 1, 8, S[0]); I.rect(q + 2, H - 6, 2, 1, S[t - 1]); q += e       # soubassement
    for k in range(5):          # chaînes d'angle
        for a, z in ((4, 0), (W - 9, 1)): e = 5 - (k % 2) * 2; I.rect(a + (z * (5 - e)), 50 + k * 8, e, 7, S[4 - z]); I.rect(a + (z * (5 - e)), 50 + k * 8, e, 1, S[5]); I.rect(a + (z * (5 - e)), 56 + k * 8, e, 1, S[1])
    for k in range(6, W - 8, 8): I.rect(k, 47, 3, 4, BOIS[2]); I.rect(k, 47, 1, 4, BOIS[4]); I.rect(k, 51, 3, 1, '#6a5a6a')      # bouts de poutres
    a = W - 34; enduit(I, a, 0, a + 12, 15, 5); [I.rect(a + (k * 5) % 8, 2 + k * 4, 4, 2, S[2]) for k in range(3)]; I.rect(a + 9, 0, 3, 14, S[2]); I.rect(a - 1, 0, 14, 3, C[3]); I.rect(a - 1, 0, 14, 1, C[5]); I.rect(a - 1, 2, 14, 1, C[1]); toit(I, 0, 6, W, 43, 13, C)
    b = I.c[I.oy:14 + I.oy, a + I.ox:a + 12 + I.ox].copy(); enduit(I, a, 3, a + 12, 14, 5); I.rect(a + 9, 3, 3, 11, S[2]); I.rect(a, 14, 12, 1, C[0]); I.rect(a, 3, 12, 1, S[1])
    for k in range(w):
        if k != d and (k != d - 1 or w < 6) and abs(k - d) >= 1: fenetre(I, k * 24 + 7, H - 38, B); (not ens or k != d + 1) and jardiniere(I, k * 24 + 7, H - 38, k + w)
    porte(I, d * 24, H - 30, B); VERT[0] and (lierre(I, W - 7, 38, H - 2, 13, w), lierre(I, 6, 72, H - 2, 9, w + 1))
    if ens: I.rect(d * 24 + 25, H - 36, 18, 14, BOIS[0]); I.rect(d * 24 + 26, H - 35, 16, 12, BOIS[4]); [I.rect(d * 24 + 26, H - 32 + k * 4, 16, 1, BOIS[3]) for k in range(3)]; I.rect(d * 24 + 28, H - 39, 1, 3, '#4a4450'); I.rect(d * 24 + 39, H - 39, 1, 3, '#4a4450'); ens(I, d * 24 + 34, H - 29)
    if extra: extra(I, W, H)
    return ourlet(I, .5)
def temple():
    W, H = 216, 158; I = Img(W, H); M = MARBRE
    I.rect(10, 60, W - 20, 78, '#3a335a'); I.rect(10, 60, W - 20, 10, '#2a2446')
    I.poly([(98, 88), (118, 88), (118, 138), (98, 138)], BRONZE, .05, (-.4, 0)); I.rect(107, 88, 2, 50, BRONZE[0]); [I.ell(x, y, 1.8, 1.8, BRONZE, amb=.4) for x in (102, 113) for y in (96, 108, 120, 131)]
    for k in range(6): x = 14 + k * 35 + (3 if k > 2 else -1); I.poly([(x, 66), (x + 14, 66), (x + 15, 138), (x - 1, 138)], M, .15, (-.55, 0), motif=lambda X, Y, x=x: np.where((X - x) % 4 < 1.2, -.35, .05)); I.rect(x - 4, 61, 22, 6, M[4]); I.rect(x - 4, 66, 22, 1, M[1]); I.rect(x - 3, 134, 20, 5, M[4]); I.rect(x - 3, 138, 20, 1, M[1])
    for k in range(3): I.rect(6 - k * 3, 139 + k * 6, W - 12 + k * 6, 6, M[4 - k]); I.rect(6 - k * 3, 144 + k * 6, W - 12 + k * 6, 1, M[1])
    I.rect(4, 48, W - 8, 13, M[4]); I.rect(4, 60, W - 8, 1, M[0]); I.rect(4, 48, W - 8, 1, M[5]); [I.rect(9 + k * 16, 51, 3, 8, BLEU[3]) or I.rect(13 + k * 16, 51, 3, 8, BLEU[3]) for k in range(13)]
    I.poly([(108, 4), (W - 1, 48), (1, 48)], M, .35, (-.35, 0)); I.poly([(108, 14), (180, 43), (36, 43)], R('#b8505a'), -.1, (0, .2), biseau=.3)
    I.ell(108, 34, 9, 8, BRONZE); [I.trait(108 + np.cos(a) * 10, 34 + np.sin(a) * 9, 108 + np.cos(a) * 15, 34 + np.sin(a) * 13, BRONZE[4]) for a in np.linspace(3.3, 6.1, 9)]; I.ell(108, 3, 4, 4, BRONZE); I.ell(6, 45, 4, 4, BRONZE); I.ell(W - 7, 45, 4, 4, BRONZE)
    return I.contour(.7)
def porche():
    I = Img(72, 62); C = R('#8f8498', '#1a1436'); I.ell(36, 38, 35, 33, C, bruit=.1); I.poly([(14, 60), (14, 34), (24, 22), (48, 22), (58, 34), (58, 60)], C, .35, (-.4, 0)); I.gomme(I.Y > 61)
    I.poly([(22, 62), (22, 38), (29, 30), (43, 30), (50, 38), (50, 62)], ['#0c0a1c', '#0c0a1c', '#1a1432'], -.5, (0, .5), biseau=0); [I.trait(x, 24, x + 1, 29, C[1]) for x in (28, 36, 44)]
    return I.contour(.75)
def puits():
    I = Img(48, 56); I.ell(24, 42, 20, 12, PIERRE); I.ell(24, 36, 20, 10, PIERRE, amb=.25); I.ell(24, 36, 15, 7, ['#101a3a', '#1c3a6a', '#3f7fb0']); [I.trait(x, 44, x, 51, PIERRE[1]) for x in range(8, 42, 7)]; [I.cap(x, 14, x, 34, 1.8, 1.8, BOIS) for x in (6, 42)]; toit(I, 0, 2, 48, 14, 8); return I.contour(.7)
def fontaine():
    I = Img(72, 60); E = ['#2f6aa8', '#4a94cc', '#8fd0ee', '#d8f6ff']; I.ell(36, 42, 34, 17, MARBRE); I.ell(36, 37, 34, 15, MARBRE, amb=.2); I.ell(36, 37, 29, 11.5, E); I.cap(36, 20, 36, 38, 5, 6, MARBRE); I.ell(36, 19, 14, 6, MARBRE, amb=.15); I.ell(36, 17, 11, 4, E)
    for s in (-1, 1): I.tube([(36 + s * 2, 12, 1), (36 + s * 12, 14, 1), (36 + s * 17, 32, 1.4)], E[1:], sep=False)
    I.ell(36, 11, 3, 4, E[1:], sep=False); return I.contour(.7)
def etal():
    I = Img(72, 50); [I.cap(x, 14, x, 48, 1.8, 1.8, BOIS) for x in (5, 67)]; I.poly([(3, 30), (69, 30), (69, 47), (3, 47)], BOIS, .1, (-.3, 0)); 
    for k, c in enumerate(('#d8503a', '#e0a83a', '#7a9a3a', '#a04a8a', '#d8503a')): [I.ell(11 + k * 13 + j * 4, 29 - (j % 2) * 3, 3, 3, R(c)) for j in range(3)]
    for k in range(9): I.poly([(k * 8, 6), (k * 8 + 8, 6), (k * 8 + 8, 18), (k * 8 + 4, 21), (k * 8, 18)], R('#c8404a') if k % 2 else MUR, .4, (0, -.4), biseau=0)
    return I.contour(.7)
def autel(c='#ff7a3a'):
    I = Img(28, 34); I.rect(3, 26, 22, 7, MARBRE[2]); I.rect(3, 26, 22, 1, MARBRE[4]); I.poly([(6, 14), (22, 14), (22, 27), (6, 27)], MARBRE, .2, (-.5, 0)); I.rect(3, 10, 22, 5, MARBRE[4]); I.rect(3, 14, 22, 1, MARBRE[0]); I.ell(14, 9, 7, 3, R('#4a3a4a')); I.tube([(14, 8, 3.4), (14, 3, 1.4)], [mix(c, '#7a1020', .5), c, mix(c, '#fff0a0', .6), '#fff6d0'], sep=False); I.ell(14, 20, 3, 3, BRONZE); return I.contour(.7)
def statue(w=24, grande=False):
    M = MARBRE
    if grande:
        I = Img(48, 72); I.rect(3, 56, 42, 15, M[3]); I.rect(3, 56, 42, 2, M[5]); I.rect(3, 69, 42, 1, M[1]); I.rect(9, 60, 30, 6, M[2]); I.tube([(10, 54, 4), (24, 52, 5), (38, 53, 4), (40, 46, 3), (33, 42, 3)], R('#a8b0a0', '#2a2440'), motif=lambda T, Q: .2 * np.sin(T)); x = 22
        [I.tube([(x + s * 3, 40, 3.6), (x + s * 5, 52, 2.8)], M) for s in (-1, 1)]; I.tube([(x, 22, 6), (x, 32, 5), (x, 40, 6.4)], M); I.tube([(x + 6, 22, 2.6), (x + 14, 16, 2.4), (x + 15, 7, 2)], M); I.tube([(x + 15, 2, 1), (x + 15, 34, 1)], BRONZE); I.tube([(x - 6, 22, 2.6), (x - 10, 30, 2.2)], M); I.ell(x, 11, 5.4, 6, M); I.ell(x, 8, 6, 4.6, M, amb=-.1); return I.contour(.7)
    I = Img(26, 50); I.rect(3, 38, 20, 11, M[3]); I.rect(3, 38, 20, 2, M[5]); I.rect(3, 48, 20, 1, M[1]); I.tube([(13, 18, 5), (13, 26, 4.4), (13, 36, 6)], M); I.tube([(8, 18, 2), (6, 25, 1.8), (9, 29, 1.6)], M); I.tube([(18, 18, 2), (21, 12, 1.8), (20, 6, 1.4)], M); I.ell(13, 9, 4.8, 5.4, M); I.ell(13, 6.4, 5.4, 3.8, M, amb=-.1); return I.contour(.7)
def four():
    I = Img(50, 56); C = R('#b8785a'); I.ell(25, 34, 23, 22, C); I.gomme(I.Y > 53); I.rect(3, 48, 44, 6, C[2]); [I.trait(6, y, 44, y, C[1]) for y in (28, 38)]; I.ell(25, 14, 7, 5, C); I.ell(25, 12, 4, 2.4, ['#1a0a1a'] * 2); I.poly([(17, 53), (17, 40), (25, 34), (33, 40), (33, 53)], ['#3a1020', '#e0502a', '#ffb03a'], .3, (0, .8), biseau=0); return I.contour(.7)
def bateau():
    I = Img(96, 60); I.cap(46, 4, 46, 40, 2, 2, BOIS); I.poly([(20, 8), (72, 8), (68, 32), (24, 32)], MUR, .3, (-.4, 0), motif=lambda X, Y: np.where(X // 8 % 2 == 0, 0, -.45)); I.poly([(2, 30), (12, 38), (82, 38), (94, 24), (88, 50), (74, 57), (18, 57), (8, 50)], BOIS, .1, (0, -.5)); I.trait(9, 44, 88, 44, BOIS[1]); I.ell(84, 38, 3, 3, MUR); I.px([(84, 38)], '#1a0a1a'); return I.contour(.7)
def tente():
    I = Img(72, 60); C = R('#b99a72'); I.poly([(36, 4), (70, 52), (60, 58), (12, 58), (2, 52)], C, .15, (-.5, 0)); I.poly([(36, 12), (47, 58), (25, 58)], ['#1a1230', '#3a2440'], 0, biseau=0); [I.trait(36, 5, x, 56, C[1]) for x in (14, 58)]; I.trait(33, 0, 38, 8, BOIS[2], 2); return I.contour(.7)
def amphore(I, x, y, k=1, C=TERRE):
    I.tube([(x, y - 14 * k, 2.4 * k), (x, y - 9 * k, 5 * k), (x, y - 1 * k, 2.4 * k)], C); I.ell(x, y - 16 * k, 3.4 * k, 1.6 * k, C); [I.tube([(x + s * 2.6 * k, y - 15 * k, .9), (x + s * 5.6 * k, y - 14 * k, .9), (x + s * 4.6 * k, y - 10 * k, .9)], C) for s in (-1, 1)]; I.rect(x - 4 * k, y - 9 * k, 8 * k, 1, '#2a1a2a')
def amphores(): I = Img(48, 30); amphore(I, 12, 27, 1.2); amphore(I, 34, 27, 1.1, R('#d8a070')); amphore(I, 23, 29, 1); return I.contour(.7)
def lit(): I = Img(26, 50); I.poly([(2, 4), (24, 4), (24, 49), (2, 49)], BOIS, .1); I.rect(4, 8, 18, 38, MUR[4]); I.ell(13, 12, 7, 4, MUR, amb=.2); I.poly([(4, 20), (22, 20), (22, 46), (4, 46)], BLEU, .1, (-.3, 0)); I.rect(4, 20, 18, 3, MUR[5]); return I.contour(.7)
def table(): I = Img(48, 34); [I.cap(x, 20, x, 31, 2, 2, BOIS) for x in (6, 42)]; I.poly([(1, 8), (47, 8), (47, 22), (1, 22)], BOIS, .25, (-.3, 0)); I.rect(1, 19, 46, 4, BOIS[1]); I.ell(14, 11, 6, 3, R('#d8a070')); I.ell(14, 10, 3, 2, R('#d8503a')); I.ell(32, 12, 3, 3, TERRE); return I.contour(.7)
def tour(): I = Img(28, 30); I.ell(14, 24, 11, 5, PIERRE); I.cap(14, 14, 14, 24, 2, 2, BOIS); I.ell(14, 14, 10, 4, PIERRE, amb=.2); I.tube([(14, 12, 4), (14, 7, 3), (14, 4, 3.6)], TERRE); return I.contour(.7)
def etagere():
    I = Img(48, 44); I.rect(1, 2, 46, 40, BOIS[1]); [I.rect(1, y, 46, 3, BOIS[4]) for y in (2, 20, 39)]; r = np.random.RandomState(1); [I.tube([(x, y - 6, 2.4), (x, y - 2, 3)], R(['#c4683c', '#d8a070', '#5a7ab0', '#e8dcc0'][r.randint(4)])) for y in (19, 38) for x in range(7, 44, 8)]; I.rect(0, 1, 2, 42, BOIS[2]); I.rect(46, 1, 2, 42, BOIS[2]); return I.contour(.7)
def comptoir(): I = Img(72, 34); I.poly([(0, 4), (72, 4), (72, 14), (0, 14)], BOIS, .4, (-.2, 0)); I.poly([(1, 14), (71, 14), (71, 33), (1, 33)], BOIS, -.1, (-.3, 0)); [I.rect(x, 15, 1, 18, BOIS[0]) for x in range(12, 70, 12)]; I.ell(16, 6, 5, 3, BRONZE); I.ell(56, 6, 4, 4, TERRE); return I.contour(.7)
def foyer(): I = Img(48, 46); I.poly([(2, 4), (46, 4), (46, 45), (2, 45)], PIERRE, .1, (-.3, 0), motif=lambda X, Y: np.where(Y % 9 < 1, -.6, 0) + np.where((X + (Y // 9 % 2) * 6) % 12 < 1, -.6, 0)); I.poly([(12, 45), (12, 24), (18, 17), (30, 17), (36, 24), (36, 45)], ['#1a0a1a'] * 2, biseau=0); I.tube([(24, 41, 7), (23, 32, 4), (25, 24, 1.4)], ['#a8201a', '#e8602a', '#ffb03a', '#fff0a0']); [I.cap(16, 43, 32, 42, 2, 2, BOIS)]; return I.contour(.7)
def tapis(): I = Img(72, 48); I.rect(2, 3, 68, 42, '#8a2f4a'); I.rect(4, 5, 64, 38, '#e0b15a'); I.rect(6, 7, 60, 34, '#a83a50'); [I.rect(9 + k * 7, 10, 4, 2, '#e0b15a') or I.rect(9 + k * 7, 36, 4, 2, '#e0b15a') for k in range(8)]; I.ell(36, 24, 13, 8, ['#e0b15a'] * 2); I.ell(36, 24, 10, 5.6, ['#5a2040'] * 2); return I
def trepied(): I = Img(26, 40); [I.tube([(13 + s * 5, 14, 1.4), (13 + s * 8, 37, 1.4)], BRONZE) for s in (-1, 0, 1)]; I.ell(13, 14, 9, 5, BRONZE); I.ell(13, 12, 7, 2.6, R('#3a2a3a')); I.tube([(13, 11, 4), (12, 5, 2), (13, 1, 1)], ['#b8301a', '#ff8a2a', '#ffd05a', '#fff6c0'], sep=False); return I.contour(.7)
def panneau(): I = Img(26, 30); I.cap(13, 14, 13, 28, 2, 2, BOIS); I.poly([(1, 5), (22, 5), (25, 10), (22, 16), (1, 16)], BOIS, .3, (-.3, 0)); [I.rect(4, y, 14, 1, BOIS[1]) for y in (8, 11, 13)]; return I.contour(.7)
def bassin():
    I = Img(28, 32); I.cap(14, 20, 14, 28, 5, 7, MARBRE); I.ell(14, 17, 12, 7, MARBRE); I.ell(14, 15, 9, 4, ['#2f8aa8', '#5ac4d8', '#c8fff6']); I.tube([(14, 4, 1), (14, 12, 1.6)], ['#8fe0ee', '#e8ffff'], sep=False); return I.contour(.7)
def tonneau(): I = Img(24, 32); I.ell(12, 18, 10, 13, BOIS, clip=lambda X, Y: (Y > 7) & (Y < 30)); I.ell(12, 7, 7.6, 3, BOIS, amb=.3); [I.trait(3, y, 21, y, '#5a5a6a') for y in (13, 24)]; return I.contour(.7)
def colonne(cassee=False, C=MARBRE):
    I = Img(26, 60); h = 26 if cassee else 6
    I.poly([(6, h), (20, h - (3 if cassee else 0)), (21, 52), (5, 52)], C, .15, (-.6, 0), motif=lambda X, Y: np.where((X - 6) % 4 < 1.2, -.35, .05)); I.rect(2, 52, 22, 6, C[4]); I.rect(2, 57, 22, 1, C[1])
    if not cassee: I.rect(3, 2, 20, 5, C[4]); I.rect(1, 0, 24, 3, C[5]); I.rect(3, 6, 20, 1, C[0])
    grain(I, 9, 3); return I.contour(.7)
BATIS = {
 'maison': lambda: maison(5, 2), 'atelier': lambda: maison(6, 3, ens=lambda I, x, y: amphore(I, x, y + 5, .6)), 'auberge': lambda: maison(6, 2, R('#4f7fae'), R('#a84a3a'), ens=lambda I, x, y: (I.ell(x, y, 4, 3, R('#b05a8a')), [I.trait(x + k, y + 2, x + k * 1.6, y + 5, '#b05a8a') for k in (-3, -1, 1, 3)])),
 'boutique': lambda: maison(5, 2, R('#b58a3c'), R('#5a8a4a'), ens=lambda I, x, y: I.ell(x, y, 3.6, 3.6, BRONZE)), 'hospice': lambda: maison(6, 2, R('#8a6ab0'), R('#7a5a9a')), 'halte': lambda: maison(6, 2, R('#8a6a4a'), R('#7a4a34')),
 'temple': temple, 'porche': porche, 'puits': puits, 'fontaine': fontaine, 'etal': etal, 'autel': autel, 'statue': statue, 'grande_statue': lambda: statue(48, True), 'four': four, 'bateau': bateau, 'tente': tente, 'amphores': amphores, 'lit': lit, 'table': table, 'tour': tour, 'etagere': etagere, 'comptoir': comptoir, 'foyer': foyer, 'tapis': tapis, 'trepied': trepied, 'panneau': panneau, 'tonneau': tonneau, 'bassin': bassin,
}
def use(f, k, s):       # grain de la pierre, du bois, de la terre cuite
    def g(): I = f(); grain(I, k, s); return I
    return g
BATIS = {n: f if n in ('maison', 'atelier', 'auberge', 'boutique', 'hospice', 'halte') else use(f, 9 if n in ('four', 'porche', 'puits', 'tente', 'temple', 'fontaine') else 6, i + 20) for i, (n, f) in enumerate(BATIS.items())}
# ------------------------------------------------------------- éléments animés
def flamme(I, x, y, k, p, C=('#c0281a', '#ff7a2a', '#ffc04a', '#fff6c0')):
    d = (0, 1.4, -1.2)[p]; I.tube([(x, y, 6 * k), (x + d, y - 8 * k, 4.4 * k), (x - d * .8, y - 16 * k, 1.2)], C); I.tube([(x, y + 1, 3 * k), (x + d * .6, y - 6 * k, 1.4 * k)], [C[2], C[3]], sep=False)
def bloc(): I = Img(24, 32); P = R('#9a93a8', '#241c40'); I.poly([(1, 2), (23, 2), (23, 18), (1, 18)], P, .55, (-.2, -.1)); I.poly([(1, 18), (23, 18), (23, 31), (1, 31)], P, -.25, (-.2, 0)); I.rect(5, 6, 14, 8, P[3]); I.rect(5, 6, 14, 1, P[1]); I.rect(5, 6, 1, 8, P[1]); I.rect(10, 8, 4, 4, P[5]); return I.contour(.7)
def motte():
    I = Img(24, 30); C = R('#b5653f', '#2a1030'); I.tube([(12, 22, 9), (12, 15, 8), (12, 10, 6)], C); I.ell(12, 26, 10, 3.6, C); I.ell(9, 12, 1.6, 2, ['#3a1420'] * 2); I.ell(15, 12, 1.6, 2, ['#3a1420'] * 2); I.trait(10, 17, 14, 17, C[0]); I.px([(8, 11), (14, 11)], '#ffe0b0'); return I.contour(.7)
def cuite():
    I = Img(24, 32); C = R('#d8743a', '#3a1420'); I.tube([(12, 27, 6), (12, 17, 9.6), (12, 8, 5)], C); I.ell(12, 6, 7, 3, C); I.ell(12, 5.4, 4.6, 1.6, ['#2a0f1e'] * 2); I.rect(3, 15, 18, 1, '#2a1626'); I.rect(3, 21, 18, 1, '#2a1626'); [I.rect(4 + k * 4, 17 + (k % 2), 2, 2, '#2a1626') for k in range(4)]; return I.contour(.7)
def plaque(c, bas):
    I = Img(24, 24); C = R(c); P = R('#7d7690', '#1a1436'); I.ell(12, 13, 11, 9, P, amb=-.2); 
    if bas: I.ell(12, 13.4, 8.4, 6.4, C, amb=-.25)
    else: I.ell(12, 13, 9, 7, C, amb=-.5); I.ell(12, 10.6, 9, 7, C, amb=.2); I.ell(12, 10.6, 4, 3, C, amb=-.3)
    return I.contour(.6)
def porte_salle(c, embleme=None):
    I = Img(24, 44); B = R('#8a7a5a', '#1a1436') ; C = R(c); I.poly([(0, 0), (24, 0), (24, 43), (0, 43)], B, .05, (-.3, .1)); [I.rect(x, 2, 1, 40, B[0]) for x in (6, 12, 18)]; I.rect(0, 8, 24, 3, C[3]); I.rect(0, 32, 24, 3, C[3]); I.rect(0, 10, 24, 1, C[1]); I.rect(0, 34, 24, 1, C[1]); I.ell(12, 21, 7, 7, C)
    if embleme == 'feu': flamme(I, 12, 24, .55, 0)
    if embleme == 'moulin': [I.trait(12 - 4 * a, 21 - 4 * b, 12 + 4 * a, 21 + 4 * b, '#fff6d0', 2) for a, b in ((1, 0), (0, 1))]
    return I.contour(.6)
def torche(on, p=0, lune=False):
    I = Img(24, 44); BRONZE = R('#6a7ac0', m=.6) if lune else globals()['BRONZE']; I.cap(12, 26, 12, 39, 3, 3, BRONZE); I.ell(12, 40, 8, 3, BRONZE); I.ell(12, 24, 9, 5, BRONZE); I.ell(12, 22, 7, 2.8, R('#2f2436')); 
    if on: flamme(I, 12, 20, .95, p)
    I.ell(12, 32, 5, 5, ['#1c1840'] * 2 if lune else ['#7a3a1a'] * 2)
    if lune: I.ell(12, 32, 3.4, 3.4, ['#e8ecff'] * 2, sep=False); I.ell(13.8, 31, 3, 3, ['#1c1840'] * 2, sep=False)
    else: I.ell(12, 32, 2.4, 2.4, ['#ffe06a'] * 2, sep=False); I.px([(12, 27), (12, 36), (7, 32), (16, 32), (8, 28), (15, 28), (8, 35), (15, 35)], '#ffe06a')
    return I.contour(.7)
def jet_feu(p): I = Img(24, 36); [flamme(I, x, 30 - (x == 12) * 1, .72 if x != 12 else .95, (p + i) % 3) for i, x in enumerate((5.5, 18.5, 12))]; return I.contour(.5)
def vigne(on):
    I = Img(24, 36); C = R('#5a9a44') if on else R('#8a7052')
    if on: [I.tube([(x, 35, 1.6), (x + 3 * np.sin(x), 20, 1.6), (x, 2, 1.4)], C) for x in (5, 12, 19)]; r = np.random.RandomState(4); [I.ell(r.randint(3, 21), y, 3.4, 2.4, C, amb=.1) for y in range(4, 34, 3)]; [I.ell(x, y, 1.6, 1.6, R('#8a4aa0')) for x, y in ((8, 12), (10, 14), (16, 24), (14, 26))]
    else: [I.tube([(x, 35, 2), (x + s * 5, 26, 1.6), (x - s * 3, 17, 1.4), (x + s * 3, 11, .9)], C) for x, s in ((5, 1), (12, -1), (19, 1), (9, 1), (16, -1))]
    return I.contour(.7)
def ronces():
    I = Img(26, 32); C = R('#7a4a5a', '#1a1030'); [I.tube(p, C) for p in ([(2, 30, 2), (8, 14, 2), (20, 10, 2), (24, 24, 2)], [(24, 30, 2), (18, 18, 2), (6, 20, 2), (3, 8, 2)], [(12, 31, 2), (14, 20, 2), (9, 8, 1.8), (18, 3, 1.4)])]; r = np.random.RandomState(9)
    for _ in range(15): x, y = r.randint(2, 23), r.randint(4, 30); I.trait(x, y, x + r.randint(-2, 3), y - 3, '#e0b0b8')
    [I.ell(x, y, 2, 2, R('#d8405a')) for x, y in ((8, 14), (18, 18), (13, 6))]; return I.contour(.7)
def moulin(p, on=False):
    I = Img(36, 48); I.poly([(12, 22), (24, 22), (28, 46), (8, 46)], PIERRE, .1, (-.4, 0)); 
    for k in range(4): a = np.deg2rad(k * 90 + p * 30); u = np.array([np.cos(a), np.sin(a)]); v = np.array([-u[1], u[0]]); q = np.array([18, 18]); P = [q + u * 3, q + u * 16 + v * 0, q + u * 16 + v * 6, q + u * 5 + v * 5]; I.poly([tuple(z) for z in P], R('#6ab0c8') if on else MUR, .2, (-.2, 0)); I.tube([(*(q), 1.2), (*(q + u * 16), 1)], BOIS)
    I.ell(18, 18, 3.4, 3.4, BRONZE); return I.contour(.7)
def gue(): I = Img(24, 24); C = R('#b89a86', '#1a1a40'); I.ell(12, 13, 11.6, 10, C, amb=-.1); I.ell(12, 11.4, 10.4, 8.4, C, amb=.3); I.trait(7, 9, 11, 12, C[2]); I.trait(14, 13, 17, 10, C[2]); return I.contour(.6)
def coffre(o):
    I = Img(26, 30); C = R('#a85a34'); 
    if o: I.poly([(2, 3), (24, 3), (24, 13), (2, 13)], C, -.3, (0, -.2)); I.rect(4, 10, 18, 6, '#1a0a1e')
    else: I.poly([(2, 12), (4, 6), (22, 6), (24, 12), (24, 16), (2, 16)], C, .3, (-.2, -.2)); I.rect(2, 14, 22, 2, BRONZE[3])
    I.poly([(2, 16), (24, 16), (24, 28), (2, 28)], C, 0, (-.3, 0)); [I.rect(x, 6 if not o else 16, 2, 22 if not o else 12, BRONZE[3]) for x in (3, 21)]; I.rect(11, 14, 4, 5, BRONZE[5]); I.px([(12, 17), (13, 17)], '#3a1a10'); return I.contour(.7)
def barriere(): I = Img(24, 42); C = R('#8a8498', '#1a1436'); [I.cap(x, 3, x, 38, 1.8, 1.8, C) for x in (3, 9, 15, 21)]; I.rect(0, 9, 24, 3, C[4]); I.rect(0, 30, 24, 3, C[4]); [I.poly([(x - 2, 4), (x + 2, 4), (x, -1)], C, .3, biseau=0) for x in (3, 9, 15, 21)]; return I.contour(.7)
ANIMES = {'bloc': [bloc()], 'motte': [motte()], 'cuite': [cuite()], 'pp': [plaque('#d8743a', False), plaque('#d8743a', True)], 'pq': [plaque('#4a94cc', False), plaque('#4a94cc', True)], 'pr': [plaque('#8a5ac0', False), plaque('#8a5ac0', True)],
 'pA': [porte_salle('#d8743a')], 'pB': [porte_salle('#4a94cc')], 'pC': [porte_salle('#8a5ac0')], 'pF': [porte_salle('#c0402a', 'feu')], 'pM': [porte_salle('#4a9a8a', 'moulin')], 'pW': [porte_salle('#9a8a4a', 'moulin')], 'barriere': [barriere()],
 'torche': [torche(False), torche(True, 0), torche(True, 1), torche(True, 2)], 'lune': [torche(False, 0, True), torche(True, 0, True), torche(True, 1, True), torche(True, 2, True)], 'jet': [jet_feu(0), jet_feu(1), jet_feu(2)], 'vigne': [vigne(False), vigne(True)], 'ronces': [ronces()], 'moulin': [moulin(0), moulin(1), moulin(2), moulin(0, True), moulin(1, True), moulin(2, True)], 'gue': [gue()], 'coffre': [coffre(False), coffre(True)], 'autel': [autel(), autel('#5ab0ff')]}
if __name__ == '__main__':
    planche([f().image() for f in BATIS.values()] + [olivier(0).image(), olivier(1).image(), cypres().image(), pin().image(), buisson(1).image(), rocher(0).image(), rocher(1).image(), colonne().image(), colonne(True).image()], 8, 1.5 and 1).resize((1784, 1000), 0).save('/tmp/batis.png')
    planche([i.image() for l in ANIMES.values() for i in l], 12, 3, '#4a4560').save('/tmp/animes.png')
