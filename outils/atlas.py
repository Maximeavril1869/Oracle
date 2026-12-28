"""Assemble personnages, objets animés, monstres, dieux, fonds de combat et icônes ; écrit js/atlas.js."""
import json, os
import cv2
from pix import *
from matiere import *
import objets as O, persos as P, monstres as MO
from decor import bruit, IMG, ICI, dist
R = O.R
def dieu(n):
    c = {'athena': '#c8d0f0', 'hermes': '#f0d8a0', 'poseidon': '#8fc8e0', 'zeus': '#f0e6c8'}[n]; I = Img(150, 150); M = rampe(c, '#2a2a78', '#ffffff', 8, .6, .75); D = R('#e0b04a', m=.75); x = 75
    I.tube([(x, 78, 26), (x, 110, 30), (x, 146, 40)], M, motif=lambda T, Q: .22 * np.sin(Q * 10)); 
    if n == 'poseidon' or n == 'zeus': I.ell(x - 13, 84, 16, 13, M); I.ell(x + 13, 84, 16, 13, M)
    I.tube([(x + 28, 76, 11), (x + 48, 84, 9), (x + 54, 56, 7)], M); I.ell(x + 54, 52, 8, 8, M); I.tube([(x - 28, 76, 11), (x - 44, 98, 9), (x - 30, 118, 7)], M)
    I.cap(x, 50, x, 66, 9, 10, M, amb=-.2); I.ell(x, 36, 17, 20, M)
    for s in (-1, 1): I.ell(x + s * 7, 35, 3.6, 2.2, ['#ffffff'] * 2, sep=False); I.tube([(x + s * 3, 31, 1.6), (x + s * 13, 28, 1.6)], M, amb=-.4)
    I.poly([(x - 2, 36), (x + 2, 36), (x + 3, 44), (x - 3, 44)], M, .4, biseau=.3, sep=False); I.trait(x - 5, 49, x + 5, 49, M[1])
    if n in ('poseidon', 'zeus'):
        for k in range(-4, 5): I.tube([(x + k * 3.4, 46 + abs(k) * -1.6, 5), (x + k * 4, 60 - abs(k) * 1.5, 4), (x + k * 3, 72 - abs(k) * 3, 1.4)], M, amb=.06 * (k % 2)); 
        I.tube([(x - 9, 45, 2.4), (x, 43, 2.6), (x + 9, 45, 2.4)], M); I.trait(x - 4, 49, x + 4, 49, M[0])
        for k in range(9): a = np.pi + k * np.pi / 8; I.ell(x + np.cos(a) * 17, 30 + np.sin(a) * 16, 6.4, 6, M, amb=-.04)
    if n == 'poseidon': I.tube([(x + 54, 146, 2.4), (x + 54, 14, 2.4)], D); [I.tube([(x + 54, 26, 2.2), (x + 54 + s * 12, 20, 2.2), (x + 54 + s * 12, 2, 1)], D) for s in (-1, 1)]; I.tube([(x + 54, 16, 2.4), (x + 54, 0, 1)], D)
    if n == 'zeus': I.poly([(x + 62, 0), (x + 42, 30), (x + 53, 32), (x + 44, 62), (x + 72, 24), (x + 60, 22), (x + 72, 0)], R('#ffd84a', '#b0601a', '#ffffff', m=.8), .4, (-.3, 0)); [I.ell(x + k * 5, 17 + abs(k) * 1.5, 3, 1.8, D) for k in range(-3, 4)]
    if n == 'athena': I.ell(x, 28, 21, 21, D, clip=lambda X, Y: (Y < 28) | (np.abs(X - x) > 14)); I.rect(x - 2, 24, 4, 16, D[5]); I.tube([(x - 20, 18, 5), (x - 8, 4, 7), (x + 10, 4, 7), (x + 24, 18, 5), (x + 28, 40, 3)], R('#b8404a'), motif=lambda T, Q: .3 * np.sin(T)); I.tube([(x + 54, 148, 2.2), (x + 54, 14, 2.2)], R('#8a5a36')); I.poly([(x + 47, 16), (x + 54, -4), (x + 61, 16), (x + 54, 22)], D, .2, (-.5, 0)); I.ell(x - 34, 108, 24, 27, D); I.ell(x - 34, 108, 18, 21, M); [I.ell(x - 34 + s * 6, 102, 4.6, 4.6, D) for s in (-1, 1)]; I.poly([(x - 37, 106), (x - 31, 106), (x - 34, 113)], D, .3)
    if n == 'hermes': [I.ell(x + np.cos(a) * 16, 28 + np.sin(a) * 15, 5, 5, M, amb=-.05) for a in np.linspace(3.2, 6.2, 9)]; I.ell(x, 20, 26, 6, D); I.ell(x, 13, 15, 11, D, clip=lambda X, Y: Y < 20); [MO.aile(I, x + s * 16, 14, s, M, 3, 26, -60, 24, 4) for s in (-1, 1)]; I.tube([(x + 54, 110, 2.2), (x + 54, 8, 2.2)], D); [I.tube([(x + 54 + s * 1, 60, 2), (x + 54 + s * 9, 48, 2), (x + 54 - s * 8, 34, 2), (x + 54 + s * 6, 20, 2)], R('#7ab0a0')) for s in (-1, 1)]; I.ell(x + 54, 8, 5, 5, D)
    I.remue(fibres(I, .8, 18, 2.2, len(n)) + nuage(I.h, I.w, 5, 5, 3) * .9, None, grands(I, 120)); return I.contour(.5)
def fond(n):
    W, H = 340, 300; F = np.zeros((H, W, 3), np.uint8); Y, X = np.mgrid[0:H, 0:W].astype(float); s = {'prairie': 1, 'montagne': 2, 'antre': 3, 'laby': 4, 'echo': 5}[n]; hz = 128; r = np.random.RandomState(s); tout = np.ones((H, W), bool); c01 = lambda v: np.clip(v, .01, .99)
    if n in ('prairie', 'montagne'):
        pr = n == 'prairie'; ciel = ['#3f7cc0', '#5490cc', '#6ca6d8', '#8abde2', '#acd4ea', '#d0e8ea', '#f2efd8'] if pr else ['#4c5296', '#6168a6', '#7d80b4', '#9d9ac0', '#c0b4c8', '#e2ccc8', '#f8e4c8']
        pose(F, tout, ciel, c01(Y / hz * .98))
        nues = ['#a8bcd8', '#c4d4e6', '#dfe9f0', '#f4f8f8', '#ffffff'] if pr else ['#a08cb4', '#bfa4c0', '#dcc0c8', '#f0d8d0', '#fff0dc']
        for k in range(7):         # nuages : boules éclairées par le haut
            cx, cy, e = r.randint(0, W), r.randint(12, 78), r.uniform(.6, 1.35); z = np.zeros((H, W)); l = np.zeros((H, W))
            for _ in range(11): bx, by, q = cx + r.normal() * 23 * e, cy + r.uniform(-7, 3) * e, r.uniform(5, 12) * e; d = 1 - ((X - bx) / q) ** 2 - ((Y - by) / (q * .72)) ** 2; a = d > z; z = np.where(a, d, z); l = np.where(a, .62 - .5 * (Y - by) / q - .2 * (X - bx) / q, l)
            m = (z > .04 + .3 * np.clip(nuage(H, W, 3, 4, s + k) + .3, 0, 1)) & (Y < cy + 5 * e); pose(F, m, nues, c01(l + nuage(H, W, 3, 5, s + 30 + k) * .4))
        monts = ((98, 24, ['#5f82a4', '#7294b2', '#88a8c0', '#a2bccc']), (113, 15, ['#446f74', '#558482', '#6a9a8e', '#86b09a'])) if pr else ((66, 54, ['#4c4a7c', '#64628e', '#807ca2', '#a09ab6', '#c6bcca']), (100, 28, ['#3c4672', '#505c86', '#687498', '#8590aa']))
        for k, (b, a, c) in enumerate(monts):
            o = r.rand() * 9; x1 = np.arange(W) * 1.; pli = np.abs(((x1 * .022 * (k + 1) + o) % 2) - 1); crete = b - a * (.5 * np.sin(x1 * .021 * (k + 1) + o) + .3 * np.sin(x1 * .05 * (k + 1) + o * 2)) - (a * .9 * pli if not pr else 0) + nuage(1, W, 1, 5, s + 60 + k)[0] * (9 if not pr else 4); crete = np.maximum(crete, 7 + nuage(1, W, 1, 6, 77)[0] * 6); m = (Y > crete[None]) & (Y < hz + 6)
            pente = np.sign(np.gradient(cv2.GaussianBlur(crete[None].astype(np.float32), (0, 0), 4)[0]))[None] * -.17; h2 = Y - crete[None]; ar = nuage(H, W + 200, 26, 5, s + 70 + k); ar = ar[Y.astype(int), (X + h2 * np.where(pente > 0, -.5, .5) + 90).astype(int).clip(0, W + 199)]
            pose(F, m, c, c01(.5 + pente + ar * (1.1 if not pr else .8) + nuage(H, W, 5, 4, s + 80 + k) * .4 - h2 / 300)); F[m & (h2 < 1.2)] = hx(c[-1])
            if not pr and k == 0: nei = m & (h2 < 10 + 20 * nuage(H, W, 30, 4, 3) + 8 * pli[None]); pose(F, nei, ['#a8a8cc', '#ccc8de', '#ece6ee', '#ffffff'], c01(.6 + pente * 1.6 + ar * .8))
        if pr:
            q = O.temple().image().resize((46, 34), 3); al = np.array(q); al[..., 3] = (al[..., 3] > 120) * 255; al[..., :3] = (al[..., :3] * .8 + np.array(hx('#b8d0dc')) * .2).astype(np.uint8); im = Image.fromarray(F); q = Image.fromarray(al); im.paste(q, (208, 90), q); F = np.array(im)
        # lisière : houppiers
        V = [['#1f3f34', '#2f5a3e', '#457848', '#649654', '#8cb266'], ['#23443a', '#335c46', '#4a7650', '#668e5c', '#8aaa6e']][not pr]
        for k in range(150): x, q = r.randint(0, W), r.uniform(4, 9); y = hz - 1 - r.rand() * 5; d = ((X - x) / q) ** 2 + ((Y - y) / (q * (.9 if pr else 1.3))) ** 2; m = (d < 1 + nuage(H, W, 2, 2, k) * .9) & (Y < hz + 3); pose(F, m, V, c01(.42 - .3 * (X - x) / q - .4 * (Y - y) / q + nuage(H, W, 2, 2, k + 200) * .8))
        HB = ['#3f7038', '#548640', '#699a4a', '#80b056', '#9cc668'] if pr else ['#3c6250', '#4e765c', '#628a68', '#7a9f78', '#98b68a']; sol = Y >= hz; pz = (Y - hz) / (H - hz)
        pose(F, sol, HB[1:4], c01(.55 + nuage(H, W, 9, 60, s + 7) * .7 + nuage(H, W, 4, 20, s + 8) * .35 - .12 * pz + (1 - np.clip(pz * 6, 0, 1)) * -.25))
        d = ((X - 170) / 178) ** 2 + ((Y - 196) / 47) ** 2 + nuage(H, W, 5, 14, s) * .3; ar = d < 1; terre(F, ar, ['#a88454', '#c29c6a', '#d6b27e', '#e4c594', '#f0d8ac'] if pr else ['#7c6e6c', '#94867e', '#aa9c90', '#beb0a2', '#d2c6b4'], s + 9); frange(F, ar, HB, s + 10, .95, (2, 6)); P = pal(HB)
        for y in sorted(int(hz + 3 + r.rand() ** 1.25 * (H - hz - 6)) for _ in range(2100)):      # touffes, plus hautes au premier plan
            x = r.randint(3, W - 5); k = 1 + (y - hz) / 34.
            if d[y, x] < 1.04: continue
            for t in range(r.randint(2, 4)):
                q = r.choice([-1, 0, 1])
                for j in range(int(k + r.rand())): F[max(hz, y - j), min(W - 1, max(0, x + t * 2 + q * j // 2))] = P[min(4, max(0, (0 if j == 0 else 2 if j < k * .6 else 4) + r.randint(0, 2) - (t == 0)))]
        for _ in range(60 if pr else 24):
            y, x = r.randint(hz + 20, H - 6), r.randint(4, W - 5)
            if d[y, x] > 1.1: a = r.randint(4); F[y, x - 1:x + 2] = F[y - 1:y + 2, x] = hx(['#f0607a', '#f4f0ff', '#8a9af0', '#ffb050'][a]); F[y, x] = hx('#ffe08a')
    else:
        th = {'antre': (['#0c1220', '#16202e', '#213040', '#2e4252', '#415a68', '#5a7680'], ['#26343f', '#33444f', '#425660', '#546a72', '#6a8286', '#869c98'], ['#2f5a48', '#3f7452', '#58925c']), 'laby': (['#180c20', '#281730', '#3c2442', '#54364e', '#6e4a5c', '#8c6470'], ['#3e2f40', '#524052', '#685464', '#806a76', '#988288', '#b29c98'], ['#4a4a34', '#626040', '#7e784e']), 'echo': (['#0a0e2c', '#121a46', '#1c2a64', '#2a4284', '#4266aa', '#6c94d0'], ['#1c2c5c', '#263c74', '#34508e', '#4668a8', '#5e86c2', '#82aadc'], ['#3a6ab0', '#5a90cc', '#8fc0e8'])}[n]
        if n != 'echo':
            L = (Y // 16).astype(int); o = (L % 2) * 17; col = ((X + o) // 34).astype(int); T1 = np.random.RandomState(s).normal(0, 1, (40, 20))[np.clip(L, 0, 39), np.clip(col, 0, 19)]; fx, fy = (X + o) % 34, Y % 16; jt = (fx < 1.5 + nuage(H, W, 4, 4, s + 2) * 2) | (fy < 1.5 + nuage(H, W, 4, 4, s + 3) * 2)
            v = .36 + T1 * .06 + nuage(H, W, 3, 4, s + 4) * .34 + nuage(H, W, 14, 20, s + 5) * .3 - np.abs(X - 170) / 560 + (fy < 3) * .12 - (fy > 13) * .1; pose(F, tout, th[0], c01(np.where(jt, .04, v))); mousse(F, (Y < hz) & (jt | (nuage(H, W, 6, 6, 9) > .15)), s + 6, th[2], .31 if n == 'antre' else .34)
            for x, a, b in ((60, 0, 0), (170, 0, 0), (278, 0, 0)) if n == 'laby' else (): pass
            CR = O.R('#8a9ca4', '#141a2c', n=9) if n == 'antre' else O.R('#c0a088', '#241230', n=9)
            for x, k in ((18, 1.0), (88, .8), (220, .8), (276, 1.0)):          # colonnes dessinées à leur taille
                h = int(150 * k); w = int(46 * k); I = Img(w, h); x0, x1 = w * .17, w * .83
                I.poly([(x0, 12 * k), (x1, 12 * k), (x1 + 1, h - 14 * k), (x0 - 1, h - 14 * k)], CR, .1, (-.62, 0), biseau=0, motif=lambda a, b: np.where((a - x0) % (5 * k) < 1.6, -.42, .06)); I.poly([(1, 1), (w - 1, 1), (w - 2, 7 * k), (x1, 13 * k), (x0, 13 * k), (2, 7 * k)], CR, .3, (-.35, -.25), biseau=.4); I.poly([(x0 - 3, h - 14 * k), (x1 + 3, h - 14 * k), (w - 1, h - 6), (w - 1, h - 1), (1, h - 1), (1, h - 6)], CR, .15, (-.4, 0), biseau=.45)
                I.remue(nuage(h, w, 4, 3, int(x)) * 3.4 + nuage(h, w, 18, 9, int(x) + 1) * 2.4); I.contour(.4); mo = I.a & (nuage(h, w, 14, 9, int(x) + 3) + (I.Y / h - .5) * .3 > .3); I.c[mo] = pal(th[2])[np.random.RandomState(x).randint(0, 3, (h, w))][mo]; im = Image.fromarray(F); q = I.image(); im.paste(q, (x, hz + 14 - h), q); F = np.array(im)
        else:
            pose(F, tout, th[0], c01(.5 + (Y / hz) * .2 - np.abs(X - 170) / 420 + nuage(H, W, 26, 34, s) * .5 + nuage(H, W, 7, 11, s + 1) * .2)); d = np.hypot(X - 170, (Y - 80) * 1.25); an = np.arctan2(Y - 80, X - 170)
            for k in range(1, 15): m = (np.abs(d - k * 13 - 3 * np.sin(an * 6 + k)) < .8) & (np.sin(an * 3 + k * 2.1) > -.55) & (Y < hz + 4); F[m] = hx(['#6c94d0', '#4266aa', '#8fc0e8'][k % 3])
            for _ in range(170): x, y = r.randint(2, W - 2), r.randint(2, hz); F[y, x] = hx(['#ffffff', '#a8d8ff', '#ffe8b0'][r.randint(3)])
            for _ in range(12): x, y = r.randint(4, W - 4), r.randint(4, hz - 6); F[y, x - 1:x + 2] = F[y - 1:y + 2, x] = hx('#a8d8ff'); F[y, x] = 255
        np.seterr(all='ignore'); m = Y >= hz; u = (X - 170) / (Y - hz + 34) * 46; v = 900 / (Y - hz + 24); du = 46 / (Y - hz + 34) ; iu, iv = np.floor(u / 24).astype(int), np.floor(v / 5).astype(int); T1 = np.random.RandomState(s + 1).normal(0, 1, (60, 60))[iu % 60, iv % 60]; jt = ((u % 24) < 1.3 * du + .25) | ((v % 5) < 900 / (Y - hz + 24) - 900 / (Y - hz + 25.4)); hl = (((u % 24) < 2.8 * du + .3) | ((v % 5) > 5 - (900 / (Y - hz + 24) - 900 / (Y - hz + 25.6)))) & ~jt
        q = .38 + (Y - hz) / 420 + T1 * .05 + nuage(H, W, 3, 6, s + 11) * .34 + nuage(H, W, 12, 30, s + 12) * .3 + hl * .15 - np.abs(X - 170) / 900; pose(F, m, th[1], c01(np.where(jt, .02, q))); mousse(F, m & (jt | (nuage(H, W, 3, 6, s + 13) > .2)), s + 14, th[2], .31 if n == 'antre' else .34)
        for k in range(7): F[hz + k] = (F[hz + k] * (.45 + k * .08)).astype(np.uint8)
    return Image.fromarray(F).quantize(200, dither=0)
def range_(L, large):         # petit rangement par étagères
    x = y = h = 0; pos = {}
    for n, i in sorted(L.items(), key=lambda t: -t[1].height):
        if x + i.width > large: x = 0; y += h + 1; h = 0
        pos[n] = [x, y, i.width, i.height]; x += i.width + 1; h = max(h, i.height)
    P_ = Image.new('RGBA', (large, y + h)); [P_.paste(L[n], tuple(pos[n][:2])) for n in L]; return P_, pos
def icone(px):
    n = 128; Y, X = np.mgrid[0:n, 0:n].astype(float); F = np.zeros((n, n, 3), np.uint8); d = np.hypot(X - 64, Y - 52); pal = np.array([hx(c) for c in ('#ffd88a', '#e89a5a', '#b8586a', '#743a72', '#3e2560', '#24184a')], np.uint8); F[:] = pal[np.clip((d / 17 + ((X + Y) % 2 - .5) * .3).astype(int), 0, 5)]
    im = Image.fromarray(F).convert('RGBA'); t = P.perso(P.FICHES['pythie'], 'b', 0).image().crop((0, 0, 24, 36)).resize((96, 144), 0); im.alpha_composite(t.crop((0, 0, 96, 112)), (16, 16)); return im.convert('RGB').resize((px, px), 0 if px >= 256 else 3)
if __name__ == '__main__':
    A = {}
    pers = {n: P.feuille(f) for n, f in P.FICHES.items()}; im, A['persos'] = range_(pers, 217 * 2); im.quantize(255, dither=0).save(IMG + '/persos.png')
    ob = {'%s%d' % (n, i): z.image() for n, l in O.ANIMES.items() for i, z in enumerate(l)}; im, A['objets'] = range_(ob, 256); im.quantize(255, dither=0).save(IMG + '/objets.png')
    mo = {n: MO.monstre(n) for n in MO.M}; mo.update({'dos_' + n: MO.dos(n).image() for n in ('nikias', 'myrto', 'dorion', 'xanthe')}); im, A['monstres'] = range_(mo, 480); im.quantize(255, dither=0).save(IMG + '/monstres.png')
    di = {n: dieu(n).image() for n in ('athena', 'hermes', 'poseidon', 'zeus')}; im, A['dieux'] = range_(di, 610); im.quantize(200, dither=0).save(IMG + '/dieux.png')
    for n in ('prairie', 'montagne', 'antre', 'laby', 'echo'): fond(n).save(IMG + '/f_%s.png' % n)
    for n, s in (('icon-192', 192), ('icon-512', 512), ('apple-touch-icon', 180)): icone(s).save(ICI + '/../icons/%s.png' % n)
    open(ICI + '/../js/atlas.js', 'w').write('/* Fichier produit par outils/atlas.py. */\nvar Atlas = ' + json.dumps(A, separators=(',', ':')) + ';\n')
    Q = Image.new('RGB', (1040, 1100), '#333'); [Q.paste(Image.open(IMG + '/f_%s.png' % n).convert('RGB'), ((i % 3) * 345, (i // 3) * 305)) for i, n in enumerate(('prairie', 'montagne', 'antre', 'laby', 'echo'))]; Q.paste(im, (0, 620), im); Q.paste(icone(192), (820, 640)); Q.save('/tmp/fonds.png')
