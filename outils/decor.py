"""Peint le fond de chaque carte : img/c_<nom>.png (sol) et img/d_<nom>.png (ce qui passe devant le héros)."""
import json, subprocess, sys, os, zlib
import cv2
from pix import *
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
        Y, X = np.mgrid[y0:y1, x0:x1]; m = ((X + .5 - cx) / rx) ** 2 + ((Y + .5 - cy) / ry) ** 2 <= 1; q = s.F[y0:y1, x0:x1]; q[m] = (q[m] * np.array([k, k * 1.02, min(1, k * 1.2)])).astype(np.uint8)
def eau(F, M, s, prof=None):
    h, w = M.shape; d = dist(M); n = bruit(h, w, 14, s); n2 = bruit(h, w, 5, s + 1)
    v = np.clip(1 - d / 46, .02, .99) * .75 + n * .3; peint(F, M, prof or ['#2a5a9a', '#3468a8', '#3f7ab8', '#4c8ec6', '#62a4d2', '#86c0de'], v)
    F[M & (d < 2.6)] = hx('#e8f8f4' if not prof else '#7fb0b8'); F[M & (d >= 4.4 + 1.6 * n2 * 2) & (d < 5.6 + 1.6 * n2 * 2)] = hx('#a8dcea' if not prof else '#4f8898')
    r = np.random.RandomState(s); ys, xs = np.where(M & (d > 12))
    for i in r.permutation(len(ys))[:len(ys) // 420]: l = r.randint(4, 9); q = M[ys[i], xs[i]:xs[i] + l]; F[ys[i], xs[i]:xs[i] + l][q] = hx('#7ab4da' if not prof else '#3f7088')
def exterieur(c, s):
    th = THEMES['montagne' if c.get('teinte') == 'montagne' else 'ext']; G = np.array([list(l) for l in c['sol']]); h, w = G.shape; H, W = h * T, w * T; F = np.zeros((H, W, 3), np.uint8); r = np.random.RandomState(s)
    peint(F, np.ones((H, W), bool), th['herbe'], .42 + bruit(H, W, 60, s) * .75 + bruit(H, W, 11, s + 1) * .3 + (r.rand(H, W) - .5) * .05)
    for _ in range(h * w // 2):
        x, y = r.randint(2, W - 4), r.randint(2, H - 4); a, b = th['herbe'][r.choice([0, 4])], 0; F[y, x] = F[y - 1, x - 1] = F[y - 1, x + 1] = hx(a)
    sab = np.isin(G, ['s', '%', '~']); 
    if (G == 's').any(): M = doux(sab, s + 2, 6); peint(F, M, ['#d8bc88', '#e4cb98', '#eed8aa', '#f4e2ba'], .5 + bruit(H, W, 20, s) + (r.rand(H, W) - .5) * .12); F[bord(M, 1, 0) | bord(M, 0, 1)] = hx('#c0a470')
    M = doux(np.isin(G, [':', '1', '2', 'Z', 'A']) | ((G == 'x') & False), s + 3, 5, .4); peint(F, M, th['chemin'], .55 + bruit(H, W, 16, s + 4) * .7 + (r.rand(H, W) - .5) * .1); F[bord(M, 1, 0) | bord(M, 0, 1)] = hx(th['chemin'][0]); F[bord(M, -1, 0) | bord(M, 0, -1)] = hx(th['chemin'][4])
    ys, xs = np.where(M)
    for i in r.permutation(len(ys))[:len(ys) // 260]: F[ys[i], xs[i]:xs[i] + 2] = hx(th['chemin'][0]); F[ys[i] - 1, xs[i]:xs[i] + 2] = hx(th['chemin'][4])
    ys, xs = np.where(np.isin(G, ['a', 'l']))
    for y, x in zip(ys, xs):
        q = F[y * T:y * T + T, x * T:x * T + T]; b = r.randint(-7, 8)
        for (a0, b0, a1, b1) in ((0, 0, 12, 12), (12, 0, 24, 12), (0, 12, 24, 24)) if (x + y) % 2 else ((0, 0, 24, 12), (0, 12, 12, 24), (12, 12, 24, 24)):
            k = r.randint(-8, 9) + b; q[b0:b1, a0:a1] = np.clip(np.array(hx('#cbc0b2')) + k, 0, 255); q[b0, a0:a1] = np.clip(np.array(hx('#e4dccb')) + k, 0, 255); q[b1 - 1, a0:a1] = hx('#94879a'); q[b0:b1, a1 - 1] = hx('#94879a')
            if r.rand() < .12: q[b1 - 2:b1, a0 + 2:a0 + 5] = hx(th['herbe'][2])
    C = Calques(F); W_ = np.isin(G, ['~', '%'])
    if W_.any(): eau(F, doux(W_, s + 5, 5, .25), s)
    for y, x in zip(*np.where(G == '%')):       # ponton ou pont
        q = F[y * T:y * T + T, x * T:x * T + T]
        for k in range(4): q[k * 6:k * 6 + 6] = hx(['#a8764a', '#b4825a', '#9e6c42', '#ae7c52'][(k + x) % 4]); q[k * 6 + 5] = hx('#6a4430'); q[k * 6] = hx('#c89a6a')
        for dx, e in ((-1, 0), (1, 21)):
            if 0 <= x + dx < w and G[y, x + dx] != '%': q[:, e:e + 3] = hx('#7a5038'); q[:, e] = hx('#c89a6a')
    if (G == 'O').any():
        for y, x in zip(*np.where(G == 'O')): fosse(F, x, y, th['chemin'])
    # relief
    R = G == '#'; P = np.pad(R, ((0, 1), (0, 0)), constant_values=True); face = R & ~P[1:]; M = doux(R, s + 6, 3.4, .34) | (grand(face.astype(np.uint8)) > 0)
    v = .5 + bruit(H, W, 18, s + 7) * .6 + bruit(H, W, 6, s + 8) * .35; peint(F, M, th['roc'][1:5], v); lim = grand(face.astype(np.uint8)) > 0
    top = M & ~lim; g = bruit(H, W, 26, s + 9) * 1.2 + bruit(H, W, 8, s + 10) * .4; haut = top & (dist(M) > 7) & (g > -.22); peint(F, haut, th['herbe'][:4], .3 + g * .5); F[bord(haut, -1, 0)] = hx(th['roc'][1])
    for y, x in zip(*np.where(face)):
        q = F[y * T:y * T + T, x * T:x * T + T]; Y, X = np.mgrid[0:T, 0:T]; gl = X + x * T; nn = bruit(H, W, 7, s + 11)[y * T:y * T + T, x * T:x * T + T]
        v = .62 - Y / T * .55 + np.sin(gl * .55 + np.sin(gl * .13) * 3) * .13 + nn * .35; pal = np.array([hx(z) for z in th['roc']], np.uint8); q[:] = pal[np.clip((v * 6).astype(int), 0, 5)]; q[0:2] = hx(th['roc'][5])
    E = M & (dist(M) < 1.6) & ~lim; F[E] = hx(th['roc'][0]); 
    b = np.zeros_like(M); lo = np.roll(lim, 5, 0) & ~M; F[lo] = (F[lo] * np.array([.66, .68, .8])).astype(np.uint8)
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
        K = MONDE['BATI'][b[0]]; I = O.BATIS[b[0]](); L.append((b[2] + K[1] - 1, I, b[1] * T + K[0] * T // 2, (b[2] + K[1]) * T, b[2], K[0] * 12 if K[0] > 1 else 11))
    cache = {}
    for y, I, cx, bas, lig, om in sorted(L, key=lambda z: (z[0], z[2])):
        if om: C.ombre(cx + 3, bas - 4, om + 2, 6 if om < 20 else 9)
        C.pose(I, cx - I.w // 2, bas - I.h + 1, lig * T)
    return C
def fosse(F, x, y, pal):
    q = F[y * T:y * T + T, x * T:x * T + T]; Y, X = np.mgrid[0:T, 0:T]; q[2:23, 1:23] = hx(pal[0]); q[3:22, 2:22] = hx('#1a1228'); q[3:9, 2:22] = hx('#3a2a3c'); q[9:12, 2:22] = hx('#281c30'); q[2, 1:23] = hx(pal[-1])
def souterrain(c, s):
    th = THEMES[c['type']]; G = np.array([list(l) for l in c['sol']]); h, w = G.shape; H, W = h * T, w * T; F = np.zeros((H, W, 3), np.uint8); r = np.random.RandomState(s); bois = c['type'] == 'int'
    pal = np.array([hx(z) for z in th['sol']]); mb = np.array([hx(z) for z in th['marbre']]); R = np.isin(G, ['#', 'Z']) & (G == '#')
    nn = bruit(H, W, 9, s)
    for y in range(h):
        for x in range(w):
            q = F[y * T:y * T + T, x * T:x * T + T]; z = G[y, x]
            if bois:
                for k in range(4): q[k * 6:k * 6 + 6] = pal[(k * 3 + y + (x // 2) * 5 + y * 7) % 4]; q[k * 6 + 5] = hx(th['joint']); 
                q[((x + y) % 4) * 6:((x + y) % 4) * 6 + 5, 11 + (x % 3) * 4] = hx(th['joint'])
                continue
            if z == ',' :
                b = r.randint(0, 3); q[:] = mb[1]; q[1:23, 1:23] = mb[min(3, 1 + b % 2)]; q[0] = q[:, 0] = hx(th['mj']); q[1, 1:23] = q[1:23, 1] = mb[-1]; q[22, 1:23] = q[1:23, 22] = mb[0]; Y, X = np.mgrid[0:T, 0:T]; d = np.abs(X - 11.5) + np.abs(Y - 11.5); q[(d < 7) & (d > 5)] = hx(th['mj']); q[d < 2] = hx(th['mj']); continue
            k = r.randint(0, 4); q[:] = pal[k]; q[0] = q[:, 0] = hx(th['joint']); q[1, 1:] = np.minimum(255, pal[k] + 16); q[23, 1:] = np.maximum(0, pal[k] - 14)
            if c['type'] == 'antre' and r.rand() < .3: q[12, 1:] = hx(th['joint']); q[13, 1:] = np.minimum(255, pal[k] + 12)
            if r.rand() < .22: a, b = r.randint(4, 16), r.randint(4, 14); [q.__setitem__((b + i, a + [0, 1, 1, 2, 3, 3][i]), hx(th['joint'])) for i in range(6)]
            if c['type'] == 'antre' and r.rand() < .12: a, b = r.randint(3, 18), r.randint(4, 20); q[b, a:a + 3] = hx('#4f8a5a'); q[b - 1, a + 1] = hx('#6aa86a')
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
    F[HT] = ht[np.clip((1.5 + nn * 3.4).astype(int), 0, 2)][HT]
    E = HT & (dist(HT) < 2.2); F[E] = mu[2]; E = HT & (dist(HT) < 1.2); F[E] = mu[4]
    for y, x in zip(*np.where(face)):
        q = F[y * T:y * T + T, x * T:x * T + T]; Y, X = np.mgrid[0:T, 0:T]
        if bois or c['type'] == 'temple': q[:] = mu[4]; q[:2] = mu[5]; q[2:4] = mu[1]; q[17:] = hx('#8a5a3a') if bois else mu[2]; q[17] = hx('#5e3a2a') if bois else mu[0]; q[23] = mu[0]
        else:
            for k in range(3):
                q[k * 8:k * 8 + 8] = mu[3 - (k > 1)]; q[k * 8] = mu[5 - k]; q[k * 8 + 7] = mu[1]; o = 12 if (k + y) % 2 else 0; q[k * 8:k * 8 + 8, (o + 11) % 24] = mu[1]
                if r.rand() < .3: a = r.randint(2, 18); q[k * 8 + 2:k * 8 + 4, a:a + 3] = mu[2]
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
