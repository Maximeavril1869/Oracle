"""Arbres, bâtiments, mobilier et éléments animés (24 pixels par case)."""
from pix import *
R = lambda c, o='#1b1436', l='#fff3cf', k=.62, m=.5, n=6: rampe(c, o, l, n, k, m)
TUILE, MUR, BLEU, BOIS, PIERRE, MARBRE, BRONZE, TERRE = R('#cf6a45'), R('#efe6d4', '#5a4a72', m=.7), R('#3f74b8'), R('#8a5a36'), R('#a39c92', '#2a2440'), R('#ddd8d0', '#4a4470', '#ffffff', m=.7), R('#c08a3c', m=.7), R('#c4683c')
rnd = np.random.RandomState(7)

def olivier(v=0):
    I = Img(46, 46); T = R('#7a6450'); F = R(['#8aa257', '#7f9a5e', '#97a852'][v % 3], '#23304a', '#f2f0b8')
    I.tube([(20, 44, 5), (23, 36, 3.6), (18 + v, 28, 3), (13, 22, 2)], T); I.tube([(23, 36, 3), (28, 29, 2.6), (33, 22, 2)], T)
    r = np.random.RandomState(v)
    P = [(12, 22, 9), (33, 21, 10), (22, 26, 9), (17, 13, 10), (29, 12, 10), (23, 8, 8), (38, 26, 6), (8, 27, 6)]
    for x, y, q in P: I.ell(x, y, q, q * .78, F, bruit=.22, amb=(20 - y) * .012)
    for _ in range(46):
        x, y = r.randint(4, 42), r.randint(3, 30)
        if I.a[y, x] and I.a[min(45, y + 2), x]: I.px([(x, y), (x + 1, y)], F[4 if r.rand() < .6 else 1])
    return I.contour(.7)
def cypres(v=0):
    I = Img(24, 60); F = R(['#3f7a4e', '#478052'][v % 2], '#142040', '#d8f0a0', m=.4)
    I.cap(12, 50, 12, 57, 2.6, 2.6, R('#6a4a34')); I.tube([(12, 5, 1.5), (12, 16, 5), (12, 34, 8.6), (12, 48, 7.6)], F, motif=lambda T, Q: .4 * np.sin(T * 1.25 + np.abs(Q) * 5) * .7)
    return I.contour(.72)
def pin(v=0):
    I = Img(40, 58); F = R(['#4f8a5c', '#5a9458'][v % 2], '#16204a', '#e8f5b0', m=.4); I.tube([(20, 56, 3.6), (20, 40, 3)], R('#7a4f38'))
    for k, (y, w) in enumerate(((44, 18), (33, 15), (22, 11.5), (12, 7.5))): I.poly([(20 - w, y), (20 - w * .5, y - 3), (20, y - 17), (20 + w * .5, y - 3), (20 + w, y), (20 + w * .4, y + 3), (20 - w * .3, y + 3)], F, .1, (-.5, .05), motif=lambda X, Y: .22 * np.sin(X * 1.3 + Y * .9))
    return I.contour(.72)
def buisson(v=0):
    I = Img(26, 24); F = R(['#6a9a4a', '#7a9a44'][v % 2], '#1c2c48', '#f0f0b0')
    for x, y, q in ((8, 15, 7), (18, 15, 7), (13, 10, 8), (13, 17, 7)): I.ell(x, y, q, q * .85, F, bruit=.2)
    if v == 1: I.px([(8, 12), (15, 8), (19, 14), (12, 16)], '#f06a7a')
    return I.contour(.7)
def rocher(v=0):
    I = Img(28, 26); C = R(['#a89c8c', '#9a94a0', '#b09a80'][v % 3], '#2a2440')
    I.ell(14, 15, 12, 9.6, C); I.poly([(5, 14), (11, 5), (18, 4), (23, 12), (17, 18), (9, 18)], C, .25, (-.5, -.2)); I.trait(17, 5, 15, 12, C[1]); I.trait(15, 12, 18, 17, C[1])
    if v == 0: [I.px([(x, 22 - (x % 3))], '#6f9a45') for x in range(5, 23, 2)]
    return I.contour(.7)
def touffe(v=0):
    I = Img(22, 14)
    for k in range(7): x = 3 + k * 2.6; I.trait(x, 13, x + (k - 3) * .8, 4 + abs(k - 3) * 1.2, ['#5a8a3c', '#86b04c', '#6f9a45'][(k + v) % 3])
    return I

def toit(I, x, y, w, h, deb, C=TUILE):
    I.poly([(x + deb, y), (x + w - deb, y), (x + w, y + h), (x, y + h)], C, .1, (-.1, -.25), motif=lambda X, Y: np.where((Y - y) % 6 < 1.2, -.55, 0) + np.where((X + ((Y - y) // 6 % 2) * 3) % 6 < 1, -.3, .05))
    I.rect(x + deb, y - 1, w - 2 * deb, 3, C[4]); I.rect(x + deb, y + 1, w - 2 * deb, 1, C[1])
def fenetre(I, x, y, B=BLEU):
    I.rect(x - 1, y - 1, 12, 14, MUR[1]); I.rect(x, y, 10, 12, '#2a2348'); I.rect(x, y, 4, 12, B[3]); I.rect(x + 6, y, 4, 12, B[3]); I.rect(x, y, 1, 12, B[4]); I.rect(x + 6, y, 1, 12, B[4]); [I.rect(x, y + k, 4, 1, B[1]) or I.rect(x + 6, y + k, 4, 1, B[1]) for k in (3, 6, 9)]; I.rect(x + 4, y + 1, 2, 10, '#ffd98a')
def porte(I, x, y, B=BLEU):      # 24 x 30, posée sur la case d'entrée
    I.rect(x + 2, y, 20, 30, MUR[1]); I.rect(x + 4, y + 2, 16, 28, '#2a1a34'); I.rect(x + 5, y + 3, 14, 27, B[2]); I.rect(x + 5, y + 3, 1, 27, B[4]); I.rect(x + 12, y + 3, 1, 27, B[0]); [I.rect(x + 5, y + k, 14, 1, B[1]) for k in (9, 17, 24)]; I.rect(x + 14, y + 17, 2, 2, '#ffd36a')
def maison(w, d, C=TUILE, B=BLEU, ens=None, extra=None):
    W, H = w * 24, 3 * 24 + 26; I = Img(W, H)
    I.poly([(4, 40), (W - 4, 40), (W - 4, H - 1), (4, H - 1)], MUR, .55, (-.25, .1), biseau=.3)
    r = np.random.RandomState(w * d); [I.rect(r.randint(8, W - 14), r.randint(48, H - 8), r.randint(3, 7), 1, MUR[3]) for _ in range(16)]
    I.rect(4, H - 7, W - 8, 6, PIERRE[3]); [I.rect(4 + k * 9 + (k % 2), H - 7, 1, 6, PIERRE[1]) for k in range(w * 3)]; I.rect(4, H - 7, W - 8, 1, PIERRE[4])
    I.rect(4, 48, W - 8, 4, MUR[2]); toit(I, 0, 6, W, 43, 13, C)
    for k in range(w):
        if k != d and (k != d - 1 or w < 6) and abs(k - d) >= 1: fenetre(I, k * 24 + 7, H - 38, B)
    porte(I, d * 24, H - 30, B)
    I.poly([(W - 34, 14), (W - 22, 14), (W - 22, -1), (W - 34, -1)], MUR, .3, (-.4, 0)); I.rect(W - 35, 0, 14, 3, TUILE[3])
    if ens: I.rect(d * 24 + 25, H - 36, 18, 14, BOIS[1]); I.rect(d * 24 + 26, H - 35, 16, 12, BOIS[4]); ens(I, d * 24 + 34, H - 29)
    if extra: extra(I, W, H)
    return I.contour(.7)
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
    return I.contour(.7)
BATIS = {
 'maison': lambda: maison(5, 2), 'atelier': lambda: maison(6, 3, ens=lambda I, x, y: amphore(I, x, y + 5, .6)), 'auberge': lambda: maison(6, 2, R('#4f7fae'), R('#a84a3a'), ens=lambda I, x, y: (I.ell(x, y, 4, 3, R('#b05a8a')), [I.trait(x + k, y + 2, x + k * 1.6, y + 5, '#b05a8a') for k in (-3, -1, 1, 3)])),
 'boutique': lambda: maison(5, 2, R('#b58a3c'), R('#5a8a4a'), ens=lambda I, x, y: I.ell(x, y, 3.6, 3.6, BRONZE)), 'hospice': lambda: maison(6, 2, R('#8a6ab0'), R('#7a5a9a')), 'halte': lambda: maison(6, 2, R('#8a6a4a'), R('#7a4a34')),
 'temple': temple, 'porche': porche, 'puits': puits, 'fontaine': fontaine, 'etal': etal, 'autel': autel, 'statue': statue, 'grande_statue': lambda: statue(48, True), 'four': four, 'bateau': bateau, 'tente': tente, 'amphores': amphores, 'lit': lit, 'table': table, 'tour': tour, 'etagere': etagere, 'comptoir': comptoir, 'foyer': foyer, 'tapis': tapis, 'trepied': trepied, 'panneau': panneau, 'tonneau': tonneau, 'bassin': bassin,
}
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
