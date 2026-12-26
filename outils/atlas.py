"""Assemble personnages, objets animés, monstres, dieux, fonds de combat et icônes ; écrit js/atlas.js."""
import json, os
import cv2
from pix import *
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
    return I.contour(.8, '#1a1a5a')
def fond(n):
    W, H = 340, 300; F = np.zeros((H, W, 3), np.uint8); Y, X = np.mgrid[0:H, 0:W].astype(float); s = {'prairie': 1, 'montagne': 2, 'antre': 3, 'laby': 4, 'echo': 5}[n]; hz = 128; r = np.random.RandomState(s)
    def bande(m, pal, v): Q = np.array([hx(z) for z in pal], np.uint8); F[m] = Q[np.clip((v * len(pal)).astype(int), 0, len(pal) - 1)][m]
    tr = (np.indices((H, W)).sum(0) % 2 - .5)
    if n in ('prairie', 'montagne'):
        ciel = ['#4a86c8', '#5e9ad2', '#76aedb', '#92c2e2', '#b2d6e8', '#d6e8e4', '#f4eed4'] if n == 'prairie' else ['#5a5f9e', '#6f74ac', '#8a8bb8', '#a8a3c2', '#c8bac8', '#e4d0c8', '#f6e2c8']
        bande(np.ones((H, W), bool), ciel, Y / hz + tr * .09)
        nu = bruit(H, W, 34, s) + bruit(H, W, 12, s + 1) * .5 + bruit(H, W, 60, s + 5) * .5 - np.abs(Y - 46) / 90; m = nu > .02; bande(m, ['#e8f0f4', '#f8fbfa'] if n == 'prairie' else ['#d8c8d4', '#f0dcd8'], .3 + (nu > .12) * .5)
        for k, (b, a, c) in enumerate(((96, 26, ('#7a9ab8', '#8aaac4')), (112, 16, ('#5f8a86', '#6f9a8e')), (122, 9, ('#4f7f58', '#5f9060'))) if n == 'prairie' else ((70, 52, ('#6a6a98', '#8482a8')), (100, 30, ('#55608a', '#66749a')), (120, 12, ('#456a66', '#527a70')))):
            o = r.rand() * 9; crete = b - a * (.5 * np.sin(X * .021 * (k + 1) + o) + .3 * np.sin(X * .05 * (k + 1) + o * 2)) - (np.abs(((X * .03 * (k + 1) + o) % 2) - 1) * a * .9 if n == 'montagne' and k < 2 else 0); m = (Y > crete) & (Y < hz + 6); bande(m, c, .5 + bruit(H, W, 9, s + k) + (Y - crete < 3) * .5)
            if n == 'montagne' and k == 0: m = (Y > crete) & (Y < crete + 9 + 8 * bruit(H, W, 8, 3)); F[m] = hx('#eae4ea')
        if n == 'prairie':
            for k in range(3): x = 212 + k * 11; F[86:104, x:x + 5] = hx('#e8e0d4'); F[86:104, x + 4] = hx('#a8a0b4')
            F[82:86, 208:243] = hx('#f4ecdc'); [F.__setitem__((slice(72 + k, 73 + k), slice(225 - k * 2, 226 + k * 2)), hx('#f4ecdc')) for k in range(10)]
        pal = ['#4f7f42', '#5f8f48', '#6f9f4e', '#82b058', '#98c066'] if n == 'prairie' else ['#4a6e60', '#587e68', '#688e70', '#7a9e7a', '#90b088']
        m = Y >= hz; p = (Y - hz + 6) / 60; bande(m, pal, .5 + bruit(H, W, 40, s + 7) * .5 + .22 * np.sin((Y - hz) ** .62 * 2.2 + np.sin(X * .02) * 1.5) + (Y - hz) / 700)
        for _ in range(420): y = int(hz + 4 + r.rand() ** 1.3 * (H - hz - 8)); x = r.randint(3, W - 4); k = 1 + (y - hz) // 60; F[y - k:y, x] = hx(pal[r.choice([0, 4])]); F[y - k - 1:y - 1, x + 1] = hx(pal[r.choice([0, 4])])
        d = ((X - 170) / 175) ** 2 + ((Y - 196) / 46) ** 2 + bruit(H, W, 10, s) * .22; ch = ['#b89460', '#caa674', '#dab888'] if n == 'prairie' else ['#8a7c7a', '#9c8e88', '#b0a298']; bande(d < 1, ch, .5 + bruit(H, W, 16, s + 9) + (d > .93) * -.5)
    else:
        th = {'antre': (['#0e1420', '#16202e', '#1e2c3c', '#28394a', '#33485a'], ['#2e3c4e', '#38485c', '#42546a', '#4e6278', '#5c7288'], '#1c2636'), 'laby': (['#1a0e22', '#2a1830', '#3c2440', '#50324c', '#664258'], ['#4a3a4c', '#5a485a', '#6a5668', '#7c6676', '#907886'], '#32223a'), 'echo': (['#0c1030', '#141c4a', '#1e2c66', '#2c4284', '#4262a4'], ['#263a70', '#304a84', '#3c5c98', '#4c72ae', '#6490c6'], '#182450')}[n]
        bande(np.ones((H, W), bool), th[0], .45 + (Y / hz) * .28 - np.abs(X - 170) / 420 + bruit(H, W, 26, s) * .18)
        if n != 'echo':
            b = (Y % 16 < 1) | ((X + (Y // 16 % 2) * 16) % 32 < 1); F[b & (Y < hz)] = hx(th[0][0])
            C = O.colonne(C=R('#7f929c', '#141a2c') if n == 'antre' else R('#b8947a', '#241230')).image()
            for x, k in ((14, 2.5), (84, 2), (216, 2), (274, 2.5)): q = C.resize((int(26 * k), int(60 * k)), 0); im = Image.fromarray(F); im.paste(q, (x, hz + 14 - q.height), q); F = np.array(im)
        else:
            for k in range(1, 13): d = np.hypot(X - 170, (Y - 80) * 1.25); m = np.abs(d - k * 15 - 3 * np.sin(np.arctan2(Y - 80, X - 170) * 6 + k)) < .8; F[m & (Y < hz + 4)] = hx(th[0][4] if k % 2 else th[1][2])
            for _ in range(130): x, y = r.randint(2, W - 2), r.randint(2, hz); F[y, x] = hx(['#ffffff', '#a8d8ff', '#ffe8b0'][r.randint(3)])
        m = Y >= hz; u = (X - 170) / (Y - hz + 34) * 46; v = 900 / (Y - hz + 24); bande(m, th[1], .25 + (Y - hz) / 330 + ((np.floor(u / 24) + np.floor(v / 5)) % 2) * .14 + bruit(H, W, 20, s) * .12); F[m & ((np.abs(u % 24) < .9) | (np.abs(v % 5) < .16))] = hx(th[2]); F[hz:hz + 3] = hx(th[0][0])
    return Image.fromarray(F).quantize(128, dither=0)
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
