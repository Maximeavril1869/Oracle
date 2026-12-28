"""Peint le fond de chaque carte : img/c_<nom>.png (sol) et img/d_<nom>.png (ce qui passe devant le héros)."""
import json, subprocess, sys, os, zlib
import cv2
from pix import *
from matiere import *
import objets as O
T = 24
ICI = os.path.dirname(os.path.abspath(__file__)); IMG = os.path.join(ICI, '../img')
def bruit(h, w, e, s):
    r = np.random.RandomState(s); return cv2.resize(r.rand(int(h / e) + 3, int(w / e) + 3).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC) - .5
def grand(m): return np.kron(m, np.ones((T, T), np.uint8)).astype(np.float32)
def doux(m, s, k=5, a=.32):          # contour organique
    G = grand(m.astype(np.uint8)); h, w = G.shape; B = cv2.GaussianBlur(G, (0, 0), k, borderType=cv2.BORDER_REPLICATE)
    return B + a * bruit(h, w, 7, s) > .5
def peint(F, m, pal, v):
    P = np.array([hx(c) if isinstance(c, str) else c for c in pal], np.uint8); i = np.clip((v * len(P)).astype(int), 0, len(P) - 1); F[m] = P[i][m]
def bord(m, dy, dx): return m & ~np.roll(m, (dy, dx), (0, 1))
def dist(m): return cv2.distanceTransform(m.astype(np.uint8), cv2.DIST_L2, 5)
THEMES = {
 'ext': dict(herbe=['#5a8a48', '#689a4c', '#76a852', '#86b45a', '#98c066'], roc=['#4c4058', '#6a5a68', '#8a7678', '#a89484', '#c4b096', '#dccba8'], chemin=['#b08a5c', '#c8a270', '#d8b682', '#e6c896', '#f0d8aa']),
 'montagne': dict(herbe=['#58806a', '#64906e', '#74a076', '#86ae7e', '#9abc8a'], roc=['#3c3a5c', '#585674', '#78748c', '#9a94a2', '#bab4b8', '#d8d2cc'], chemin=['#8a7a74', '#a2908a', '#b8a69a', '#ccbcac', '#dcd0c0']),
 'antre': dict(sol=['#3c4a5e', '#46566a', '#506276', '#5a6e82'], joint='#2a3448', marbre=['#8aa0a4', '#98b0b0', '#a8c0bc', '#bcd2ca'], mj='#5e7480', mur=['#1c2234', '#262e44', '#34405a', '#42526c', '#546880', '#6a8094'], haut=['#0f1220', '#141828', '#1a2032']),
 'laby': dict(sol=['#6a5668', '#766072', '#826a7a', '#8e7684'], joint='#46384e', marbre=['#c8b48e', '#d4c29c', '#e0d0ac', '#ecdfc0'], mj='#8e7660', mur=['#2a1a32', '#3e2842', '#5c3e54', '#7c5664', '#9c7274', '#b88e84'], haut=['#140c1e', '#1a1026', '#221530']),
 'temple': dict(sol=['#b8b0b8', '#c4bcc2', '#d0c8cc', '#dcd6d6'], joint='#8a8298', marbre=['#e0d0ac'] * 2, mj='#8e7660', mur=['#5a527a', '#7a7296', '#a29ab4', '#c4bccc', '#dcd6de', '#f0ecec'], haut=['#2a2446', '#30294e', '#383058']),
 'int': dict(sol=['#8a5a3a', '#9a6844', '#a8764e', '#b4845a'], joint='#5e3a2a', marbre=['#c0b0a0'] * 2, mj='#806a5a', mur=['#8a7a8a', '#b8a89c', '#d8c8b0', '#e8dac0', '#f0e6d0', '#f8f0e0'], haut=['#2c1c24', '#33212a', '#3a2730']),
}
class Calques:
    def __init__(s, F): s.F = F; s.D = np.zeros(F.shape[:2] + (4,), np.uint8)
    def pose(s, I, x, y, ligne):         # ligne : tout ce qui est au-dessus passe devant le héros
        h, w = I.a.shape
        for j in range(h):
            Y = y + j
            if not 0 <= Y < s.F.shape[0]: continue
            x0, x1 = max(0, -x), min(w, s.F.shape[1] - x)
            if x0 >= x1: continue
            a = I.a[j, x0:x1]; c = I.c[j, x0:x1]
            if Y < ligne: q = s.D[Y, x + x0:x + x1]; q[a, :3] = c[a]; q[a, 3] = 255
            else: s.F[Y, x + x0:x + x1][a] = c[a]; s.D[Y, x + x0:x + x1][a] = 0
    def ombre(s, cx, cy, rx, ry, k=.66):
        H, W = s.F.shape[:2]; y0, y1, x0, x1 = max(0, int(cy - ry)), min(H, int(cy + ry) + 1), max(0, int(cx - rx)), min(W, int(cx + rx) + 1)
        if y0 >= y1 or x0 >= x1: return
        Y, X = np.mgrid[y0:y1, x0:x1]; m = ((X + .5 - cx) / rx) ** 2 + ((Y + .5 - cy) / ry) ** 2 <= .62 + .6 * BAYER[Y % 4, X % 4]; q = s.F[y0:y1, x0:x1]; q[m] = (q[m] * np.array([k, k * 1.02, min(1, k * 1.2)])).astype(np.uint8)
def eau(F, M, s, prof=None):
    h, w = M.shape; d = dist(M); n = bruit(h, w, 14, s); n2 = bruit(h, w, 5, s + 1)
    v = np.clip(1 - d / 52, .05, .99) * .74 + n * .22 + nuage(h, w, 3, 15, s + 9) * .3; pose(F, M, prof or ['#24508c', '#2c5f9c', '#366fac', '#4283bc', '#549aca', '#74b4d8', '#9accdf'], np.clip(v, .01, .99))
    F[M & (d < 2.6)] = hx('#e8f8f4' if not prof else '#7fb0b8'); F[M & (d >= 4.4 + 1.6 * n2 * 2) & (d < 5.6 + 1.6 * n2 * 2)] = hx('#a8dcea' if not prof else '#4f8898')
    r = np.random.RandomState(s); ys, xs = np.where(M & (d > 12))
    for i in r.permutation(len(ys))[:len(ys) // 330]:      # vaguelettes : crête claire, creux sombre
        y, x, l = ys[i], xs[i], r.randint(4, 10)
        for j in range(l):
            a = y - (1 if 1 <= j < l - 2 else 0)
            if x + j < w and M[a, x + j]: F[a, x + j] = hx('#86bfe0' if not prof else '#4a8094'); F[min(h - 1, a + 1), x + j] = hx('#234c86' if not prof else '#143850')
    for i in r.permutation(len(ys))[:len(ys) // 1500]: l = r.randint(4, 9); q = M[ys[i], xs[i]:xs[i] + l]; F[ys[i], xs[i]:xs[i] + l][q] = hx('#7ab4da' if not prof else '#3f7088')
def exterieur(c, s):
    th = THEMES['montagne' if c.get('teinte') == 'montagne' else 'ext']; G = np.array([list(l) for l in c['sol']]); h, w = G.shape; H, W = h * T, w * T; F = np.zeros((H, W, 3), np.uint8); r = np.random.RandomState(s)
    HB = th['herbe']; herbe(F, np.ones((H, W), bool), HB, s)
    sab = np.isin(G, ['s', '%', '~'])
    if (G == 's').any(): M = doux(sab, s + 2, 6); terre(F, M, ['#c8a874', '#dcc08c', '#e6cd9c', '#eedaae', '#f6e8c6'], s + 40); ea = doux(np.isin(G, ['~', '%']), s + 5, 5, .25); frange(F, M & ~ea, HB, s + 41, .7, sauf=cv2.dilate(ea.astype(np.uint8), np.ones((9, 9))) > 0)
    M = doux(np.isin(G, [':', '1', '2', 'Z', 'A']), s + 3, 4.4, .5); terre(F, M, th['chemin'], s + 4); frange(F, M & ~(doux(sab, s + 2, 6) if (G == 's').any() else np.zeros_like(M)), HB, s + 42, .85)
    if np.isin(G, ['a', 'l']).any(): M = doux(np.isin(G, ['a', 'l']), s + 12, 2.6, .5); paves(F, M, s + 13, HB); frange(F, M & ~doux(np.isin(G, [':']), s + 3, 9, .5), HB, s + 43, .5, (2, 4))
    C = Calques(F); W_ = np.isin(G, ['~', '%'])
    if W_.any(): eau(F, doux(W_, s + 5, 5, .25), s)
    for y, x in zip(*np.where(G == '%')):       # ponton ou pont
        q = F[y * T:y * T + T, x * T:x * T + T]
        for k in range(4): q[k * 6:k * 6 + 6] = hx(['#a8764a', '#b4825a', '#9e6c42', '#ae7c52'][(k + x) % 4]); q[k * 6 + 5] = hx('#6a4430'); q[k * 6] = hx('#c89a6a')
        for dx, e in ((-1, 0), (1, 21)):
            if 0 <= x + dx < w and G[y, x + dx] != '%': grainF(q, np.ones((T, T), bool), x * 7 + y, 16, 1, 7, 3); q[:, e:e + 3] = hx('#7a5038'); q[:, e] = hx('#c89a6a')
    if (G == 'O').any():
        for y, x in zip(*np.where(G == 'O')): fosse(F, x, y, th['chemin'])
    # relief
    R = G == '#'; P = np.pad(R, ((0, 1), (0, 0)), constant_values=True); face = R & ~P[1:]
    if R.any():
        Yg = np.arange(H)[:, None] % T; lim0 = grand(face.astype(np.uint8)) > 0; M = doux(R, s + 6, 3.2, .4) | lim0; ond = nuage(H, W, 40, 8, s + 14) * 7 + nuage(H, W, 40, 3, s + 15) * 4
        sous = np.roll(lim0, 4, 0) & ~M & (np.arange(H)[:, None] % T < 1 + np.clip(ond, 0, 4)); M = M | sous; lim = lim0 | sous      # pied irrégulier
        haut = np.zeros((H, W), np.float32); haut[:] = np.where(lim0, Yg / 24., np.where(sous, 1., .25)); cote = M & ~lim & (dist(M) < 8.5 + nuage(H, W, 9, 6, s + 16) * 9)
        zone = lim | cote | np.roll(cote, 1, 0) & M; ro = nuage(H, W, 20, 26, s + 17) > .36; zone |= M & ro & (dist(M) > 10); roche(F, zone, haut, None, th['roc'], s + 7)
        crete = lim0 & (Yg < 3 + np.clip(ond * .6, -2, 5)); plat = M & ~zone; F[plat] = (F[plat] * np.array([.86, .89, .92])).astype(np.uint8);      # hauteurs un peu plus sombres : on n'y monte pas
        F[crete] = pal(HB)[2]; bh = zone & ~crete; frange(F, bh, HB, s + 18, .75, (2, 5), False)
        o = np.zeros_like(M); [o.__ior__(np.roll(lim, k, 0)) for k in range(1, 8)]; o &= ~M; b = np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W]; pr = np.zeros((H, W)); 
        for k in range(7, 0, -1): pr[np.roll(lim, k, 0)] = 1.15 - k / 8.
        o &= pr > b; F[o] = (F[o] * np.array([.6, .66, .76])).astype(np.uint8); P2 = np.pad(M, 1, mode='edge'); e = M & ~(cv2.dilate(lim.astype(np.uint8), np.ones((7, 3))) > 0) & (~P2[1:-1, :-2] | ~P2[1:-1, 2:] | ~P2[:-2, 1:-1]); F[e] = pal(th['roc'])[0]
    for y, x in zip(*np.where(np.isin(G, ['f']))):
        for _ in range(5): a, z = x * T + r.randint(3, 20), y * T + r.randint(4, 20); k = [('#f0607a', '#ffe08a'), ('#f4f0ff', '#ffd050'), ('#8a7af0', '#ffe08a'), ('#ff9a4a', '#fff0b0')][r.randint(4)]; F[z - 1, a] = F[z + 1, a] = F[z, a - 1] = F[z, a + 1] = hx(k[0]); F[z, a] = hx(k[1]); F[z + 2, a] = hx(th['herbe'][0])
    # objets, du haut vers le bas
    L = []
    for y in range(h):
        for x in range(w):
            z = G[y, x]; f = {'o': O.olivier, 'c': O.cypres, 'n': O.pin, 'y': O.buisson, 'k': O.rocher}.get(z)
            if f: L.append((y, f(r.randint(3)), x * T + 12, y * T + T, y, 13 if z != 'c' else 9))
            if z == 'h': [C.pose(O.touffe(r.randint(3)), x * T + r.randint(0, 4), y * T + 3 + k * 9, 0) for k in range(2)]
            if z == 'l': L.append((y, O.colonne(), x * T + 12, y * T + T, y, 11))
            if z == '#' and not face[y, x] and 0 < y and r.rand() < .42 and (y + 1 >= h or R[y + 1, x]) and (y + 2 >= h or R[y + 2, x] or r.rand() < .3): L.append((y, r.choice([O.pin, O.cypres, O.olivier, O.buisson, O.rocher], p=[.4, .17, .13, .2, .1] if c.get('teinte') != 'montagne' else [.55, .1, .03, .1, .22])(r.randint(3)), x * T + 12 + r.randint(-3, 4), y * T + T - 4, y, 0))
    for b in c.get('batis', []):
        K = MONDE['BATI'][b[0]]; q = zlib.crc32(('%s %d %d' % (b[0], b[1], b[2])).encode()); O.VERT[0] = b[0] == 'maison' and q % 5 < 3 or b[0] == 'halte'; O.VAR[0] = q % 7; I = O.BATIS[b[0]](); L.append((b[2] + K[1] - 1, I, b[1] * T + K[0] * T // 2, (b[2] + K[1]) * T, b[2], K[0] * 12 if K[0] > 1 else 11))
    cache = {}
    for y, I, cx, bas, lig, om in sorted(L, key=lambda z: (z[0], z[2])):
        if om: C.ombre(cx + 3, bas - 4, om + 2, 6 if om < 20 else 9)
        C.pose(I, cx - I.w // 2, bas - I.h + 1, lig * T)
    return C
def fosse(F, x, y, pal):
    q = F[y * T:y * T + T, x * T:x * T + T]; Y, X = np.mgrid[0:T, 0:T]; q[2:23, 1:23] = hx(pal[0]); q[3:22, 2:22] = hx('#1a1228'); q[3:9, 2:22] = hx('#3a2a3c'); q[9:12, 2:22] = hx('#281c30'); q[2, 1:23] = hx(pal[-1])
def souterrain(c, s):
    th = THEMES[c['type']]; G = np.array([list(l) for l in c['sol']]); h, w = G.shape; H, W = h * T, w * T; F = np.zeros((H, W, 3), np.uint8); r = np.random.RandomState(s); bois = c['type'] == 'int'
    pso = np.array([hx(z) for z in th['sol']]); mb = np.array([hx(z) for z in th['marbre']]); R = np.isin(G, ['#', 'Z']) & (G == '#')
    nn = bruit(H, W, 9, s)
    for y in range(h):
        for x in range(w):
            q = F[y * T:y * T + T, x * T:x * T + T]; z = G[y, x]
            if bois:
                for k in range(4): q[k * 6:k * 6 + 6] = pso[(k * 3 + y + (x // 2) * 5 + y * 7) % 4]; q[k * 6 + 5] = hx(th['joint']); 
                q[((x + y) % 4) * 6:((x + y) % 4) * 6 + 5, 11 + (x % 3) * 4] = hx(th['joint'])
                continue
            if z == ',' :
                b = r.randint(0, 3); q[:] = mb[1]; q[1:23, 1:23] = mb[min(3, 1 + b % 2)]; q[0] = q[:, 0] = hx(th['mj']); q[1, 1:23] = q[1:23, 1] = mb[-1]; q[22, 1:23] = q[1:23, 22] = mb[0]; Y, X = np.mgrid[0:T, 0:T]; d = np.abs(X - 11.5) + np.abs(Y - 11.5); q[(d < 7) & (d > 5)] = hx(th['mj']); q[d < 2] = hx(th['mj']); continue
            k = r.randint(0, 4); q[:] = pso[k]; q[0] = q[:, 0] = hx(th['joint']); q[1, 1:] = np.minimum(255, pso[k] + 16); q[23, 1:] = np.maximum(0, pso[k] - 14)
            if c['type'] == 'antre' and r.rand() < .3: q[12, 1:] = hx(th['joint']); q[13, 1:] = np.minimum(255, pso[k] + 12)
            if r.rand() < .22: a, b = r.randint(4, 16), r.randint(4, 14); [q.__setitem__((b + i, a + [0, 1, 1, 2, 3, 3][i]), hx(th['joint'])) for i in range(6)]
            if c['type'] == 'antre' and r.rand() < .12: a, b = r.randint(3, 18), r.randint(4, 20); q[b, a:a + 3] = hx('#4f8a5a'); q[b - 1, a + 1] = hx('#6aa86a')
    tout = np.ones((H, W), bool)
    if bois: grainF(F, tout, s + 20, 15, 1, 9, 7)
    else:
        grainF(F, tout, s + 20, 13, 2.2, 2.6, 11); jo = (np.arange(H)[:, None] % T < 2) | (np.arange(W)[None] % T < 2) | (nuage(H, W, 5, 5, s + 23) > .3); jo &= np.isin(G, [',', 'O', '^', '~', '-']).repeat(T, 0).repeat(T, 1) == 0      # jamais sur ce qui sert aux énigmes
        for _ in range(h * w // 3):        # éclats et graviers
            y, x = r.randint(2, H - 3), r.randint(2, W - 4); F[y, x:x + 2] = hx(th['joint']); F[y - 1, x:x + 2] = np.minimum(255, F[y - 1, x].astype(int) + 22)
        if c['type'] == 'antre': mousse(F, jo, s + 21, ['#2f5a48', '#3f7452', '#58925c', '#7aac68'], .2)
        if c['type'] == 'laby': mousse(F, jo, s + 21, ['#5a4636', '#75604a', '#907a5c'], .27)
    C = Calques(F)
    for ch, fn in (('~', None),):
        M = grand((G == '~').astype(np.uint8)) > 0
        if M.any():
            eau(F, M, s, ['#12304e', '#173c5c', '#1d4a6a', '#255a78', '#306c86', '#3f8094']); up = M & ~np.roll(M, 7, 0); F[up] = hx(th['joint']); up2 = M & np.roll(up, 2, 0) & ~up; F[up2] = hx('#0c1c34')
    for y, x in zip(*np.where(G == '-')):
        q = F[y * T:y * T + T, x * T:x * T + T]; q[:] = (q * .45 + np.array(hx('#4fa0c0')) * .55).astype(np.uint8); q[6, 4:11] = q[15, 12:20] = hx('#a8e0ec')
    for y, x in zip(*np.where(G == 'O')): fosse(F, x, y, th['sol'])
    for y, x in zip(*np.where(G == '^')):
        q = F[y * T:y * T + T, x * T:x * T + T]; q[3:21, 3:21] = hx('#2a1a24'); q[3:21, 3:21:4] = hx('#8a6a4a'); q[3, 3:21] = q[20, 3:21] = hx('#8a6a4a')
    # murs
    B = np.pad(R, ((0, 1), (0, 0)), constant_values=True); face = R & ~B[1:]; ht = np.array([hx(z) for z in th['haut']]); mu = np.array([hx(z) for z in th['mur']]); M = grand(R.astype(np.uint8)) > 0; HT = grand((R & ~face).astype(np.uint8)) > 0
    F[HT] = ht[trame(np.clip(.5 + nn * .8 + nuage(H, W, 3, 3, s + 25) * .7, .01, .99), len(ht))][HT]
    E = HT & (dist(HT) < 2.2); F[E] = mu[2]; E = HT & (dist(HT) < 1.2); F[E] = mu[4]
    for y, x in zip(*np.where(face)):
        q = F[y * T:y * T + T, x * T:x * T + T]; Y, X = np.mgrid[0:T, 0:T]
        if bois or c['type'] == 'temple': q[:] = mu[4]; q[:2] = mu[5]; q[2:4] = mu[1]; q[17:] = hx('#8a5a3a') if bois else mu[2]; q[17] = hx('#5e3a2a') if bois else mu[0]; q[23] = mu[0]
        else:
            for k in range(3):
                q[k * 8:k * 8 + 8] = mu[3 - (k > 1)]; q[k * 8] = mu[5 - k]; q[k * 8 + 7] = mu[1]; o = 12 if (k + y) % 2 else 0; q[k * 8:k * 8 + 8, (o + 11) % 24] = mu[1]
                if r.rand() < .3: a = r.randint(2, 18); q[k * 8 + 2:k * 8 + 4, a:a + 3] = mu[2]
        zz = np.ones((T, T), bool); grainF(q, zz, x * 13 + y * 7 + s, 15 if not bois else 7, 2 if not bois else 3, 2.6 if not bois else 5, 8)
        if bois: q[18:23] = np.clip(q[18:23].astype(int) + (np.round(nuage(5, T, 1, 6, x + y) * 5) * 8).astype(int)[..., None], 0, 255)
        if c['type'] in ('antre', 'laby'):
            gg = np.random.RandomState(x * 31 + y * 17 + s); mp = pal(['#2f5a48', '#3f7452', '#58925c'] if c['type'] == 'antre' else ['#3a4430', '#525c3a', '#6e7648'])
            if gg.rand() < (.6 if c['type'] == 'antre' else .3):
                for a in range(T):
                    for b in range(max(0, int(5 * np.sin(a * .26 + gg.rand() * .4) + gg.randint(0, 5)))): q[b, a] = mp[gg.randint(3)]
        C.F[(y + 1) * T:(y + 1) * T + 6, x * T:x * T + T] = (C.F[(y + 1) * T:(y + 1) * T + 6, x * T:x * T + T] * np.array([.6, .62, .74])).astype(np.uint8)
        if c['type'] in ('antre', 'laby') and r.rand() < .1: a = x * T + 6; F[y * T + 4:y * T + 16, a:a + 12] = mu[2]; F[y * T + 5:y * T + 15, a + 1:a + 11] = hx('#c08a3c' if c['type'] == 'laby' else '#4a7a8a'); F[y * T + 7:y * T + 13, a + 3:a + 9] = mu[0]; F[y * T + 9:y * T + 11, a + 5:a + 7] = hx('#ffe0a0')
    gm = np.roll(M, 3, 1) & ~M; F[gm] = (F[gm] * .82).astype(np.uint8)
    for y in range(h):
        for x in range(w):
            z = G[y, x]
            if z in '123' and y == 0:         # passage vers le haut
                q = F[0:T, x * T:x * T + T]; q[:] = hx('#0a0814'); 
                for k in range(4): q[20 - k * 6:24 - k * 6, 2 + k:22 - k] = mu[4 - k]; q[20 - k * 6, 2 + k:22 - k] = mu[5 - k]
                q[:, 0:2] = mu[5]; q[:, 22:] = mu[1]
            if z in '123' and y == h - 1: q = F[y * T:, x * T:x * T + T].astype(float); q *= np.linspace(1, .25, T)[:, None, None]; F[y * T:, x * T:x * T + T] = q if not bois else q; F[y * T + 14:, x * T + 2:x * T + 22] = hx('#c8a060') if bois else F[y * T + 14:, x * T + 2:x * T + 22]
            if z == 'l': C.ombre(x * T + 14, y * T + 19, 13, 6); C.pose(O.colonne(C=O.R('#8fa0a8', '#1a2036')) if c['type'] == 'antre' else O.colonne(C=O.R('#c8a88a', '#2a1436')) if c['type'] == 'laby' else O.colonne(), x * T - 1, y * T + T - 59, y * T)
    for b in sorted(c.get('batis', []), key=lambda b: b[2]):
        K = MONDE['BATI'][b[0]]; I = O.BATIS[b[0]](); bas = (b[2] + K[1]) * T; 
        if b[0] != 'tapis' and b[2] > 1: C.ombre(b[1] * T + K[0] * 12 + 1, bas - 3, K[0] * 12 + 1, 5)
        C.pose(I, b[1] * T + K[0] * 12 - I.w // 2, bas - I.h + 1, b[2] * T if b[0] != 'tapis' else 0)
    return C
def charge():
    s = subprocess.check_output(['node', '-e', "process.stdout.write(JSON.stringify(require('%s/../js/cartes.js')))" % ICI]); return json.loads(s)
MONDE = charge()
def carte(n):
    c = MONDE['cartes'][n]; s = zlib.crc32(n.encode()) % 9999; C = exterieur(c, s) if c['type'] == 'ext' else souterrain(c, s); return C
if __name__ == '__main__':
    noms = sys.argv[1:] or list(MONDE['cartes']); os.makedirs(IMG, exist_ok=True); tot = 0
    for n in noms:
        C = carte(n); a = os.path.join(IMG, 'c_%s.png' % n); Image.fromarray(C.F).quantize(255, dither=0).save(a); b = os.path.join(IMG, 'd_%s.png' % n)
        if C.D[..., 3].any(): Image.fromarray(C.D, 'RGBA').quantize(255, dither=0).save(b)
        elif os.path.exists(b): os.remove(b)
        tot += os.path.getsize(a) + (os.path.getsize(b) if os.path.exists(b) else 0)
    print(len(noms), 'cartes peintes,', tot // 1024, 'Ko')
