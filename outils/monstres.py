"""Bestiaire du chapitre grec et héros vus de dos pendant les combats."""
from pix import *
from persos import FICHES, PEAU
from matiere import *
import pix
R = lambda c, o='#1b1436', l='#fff3cf', k=.62, m=.5: rampe(c, o, l, 7, k, m)
def oeil(I, x, y, c='#ffd23a', w=3, h=3, p='#1a0a1a'):
    I.rect(x, y, w, h, c); I.rect(x + w // 2, y, 1, h, p); I.px([(x, y)], '#ffffff')
def crocs(I, x, y, n, d=2, h=3, c='#fff6e0', bas=True):
    for i in range(n):
        for j in range(h): I.rect(x + i * d * 2 + j // 2, y + (j if bas else -j), max(1, d - j // 1 + 1 if d > 1 else 1), 1, c)
def ecailles(f=1.1, a=.35): return lambda T, Q: a * np.sin(T * f) * np.cos(Q * 7)
def aile(I, x, y, s, C, n=5, lon=34, ang=-60, ouv=22, larg=5):
    """aile de plumes ; s = -1 gauche, 1 droite"""
    for i in range(n):
        a = np.deg2rad(ang + i * ouv); l = lon * (1 - i * .11)
        ex, ey = x + s * np.cos(a) * l, y + np.sin(a) * l
        I.tube([(x + s * 2, y, larg * .8), ((x + ex) / 2 + s * 2, (y + ey) / 2 - 1, larg), (ex, ey, 1.6)], C)
    I.ell(x + s * 3, y, larg * 1.3, larg * 1.4, C)

def vipere():
    I = Img(72, 64); C = R('#6f9a3c'); V = R('#e6d58a')
    I.tube([(62, 55, 2), (52, 58, 5), (30, 57, 7), (14, 50, 7), (18, 42, 7), (38, 42, 8), (54, 46, 7), (52, 36, 7), (38, 30, 7), (30, 20, 7)], C, motif=lambda T, Q: -.55 * (np.sin(T * .42) > .55) * (np.abs(Q) < .75))
    I.tube([(36, 32, 3.5), (28, 24, 4), (25, 17, 4)], V, sep=False, motif=lambda T, Q: -.4 * (np.sin(T * 1.8) > .6))
    I.ell(26, 13, 12, 8.5, C, rot=12); I.ell(19, 16, 7, 4.5, C, rot=12, sep=False)
    I.poly([(12, 17), (27, 19), (24, 24), (15, 23)], R('#a8324a'), -.2)
    for x in (14, 22): I.poly([(x, 17), (x + 3, 17.5), (x + 1.5, 23)], R('#fff6e0'), .5, biseau=0)
    oeil(I, 20, 9, '#ffcf30', 4, 4); I.trait(18, 8, 25, 7, C[0])
    I.trait(14, 23, 8, 27, '#d8304a'); I.trait(8, 27, 5, 26, '#d8304a'); I.trait(8, 27, 6, 30, '#d8304a')
    return I.contour()
def sanglier():
    I = Img(88, 68); C = R('#7a5238'); P = R('#4a3028'); D = R('#f3e6c4')
    for x, y in ((66, 50), (40, 52)): I.cap(x, y - 8, x - 1, y + 7, 5, 3.4, C, amb=-.2); I.ell(x - 2, y + 9, 4, 3, P)
    I.ell(52, 32, 30, 21, C, bruit=.12)
    for i in range(12): x = 26 + i * 4.4; y = 14 - 5 * np.sin(i / 11 * 3.1); I.poly([(x, y + 9), (x + 6, y + 9), (x + 5 + i * .4, y - 4)], P, .1, sep=False)
    for x, y in ((72, 52), (32, 54)): I.cap(x, y - 12, x, y + 6, 6.4, 4, C); I.ell(x - 1, y + 9, 5, 3.4, P)
    I.ell(24, 34, 17, 15, C, bruit=.1); I.ell(11, 42, 9, 7.5, R('#a87a5c')); I.ell(6, 41, 4.5, 5.5, R('#d89a84')); I.px([(4, 40), (4, 41), (7, 40), (7, 41)], '#3a1a22')
    I.poly([(24, 20), (34, 12), (33, 25)], C, .1); I.poly([(14, 22), (14, 12), (22, 19)], C, -.1)
    I.tube([(14, 47, 2.6), (9, 48, 2.4), (5, 38 - 6, 1)], D); I.tube([(21, 48, 2.6), (17, 50, 2.4), (14, 36, 1)], D)
    oeil(I, 16, 29, '#ff5a3a', 4, 3); I.trait(14, 27, 21, 29, P[0], 2)
    I.tube([(81, 28, 2), (86, 32, 1.4), (84, 38, 1.6)], P)
    return I.contour()
def harpie():
    I = Img(100, 84); P = R('#e0a67c'); F = R('#8a5f9e'); H = R('#3e6a72')
    aile(I, 60, 36, 1, F, 6, 40, -68, 21, 5.6); aile(I, 40, 36, -1, F, 6, 40, -68, 21, 5.6)
    for s in (-1, 1): I.cap(50 + s * 5, 58, 50 + s * 8, 70, 4, 2.4, F); [I.cap(50 + s * 8, 71, 50 + s * 8 + k, 78, 1.8, .8, R('#e8b23c')) for k in (-5, 0, 5)]
    I.tube([(50, 58, 7), (50, 70, 5), (50, 80, 1.5)], F, amb=-.2)
    I.tube([(50, 38, 9), (50, 50, 8), (50, 58, 9.5)], F, motif=lambda T, Q: .3 * np.sin(T * 1.6 + np.abs(Q) * 3))
    I.ell(50, 35, 8.5, 6, P); I.cap(50, 30, 50, 34, 3, 3, P, amb=-.2)
    I.ell(50, 18, 13, 13, H, amb=-.15)
    for x, y in ((-12, 6), (-10, 13), (12, 6), (11, 13), (-9, -8), (9, -8), (0, -13)): I.tube([(50 + x * .6, 18 + y * .6, 4), (50 + x * 1.2, 18 + y * 1.25, 1)], H)
    I.ell(50, 21, 9, 9.5, P); I.ell(50, 12, 10, 5, H, clip=lambda X, Y: Y < 14)
    for s in (-1, 1): I.rect(50 + s * 4 - 1.5, 19, 3, 3, '#ffe04a'); I.px([(50 + s * 4, 20), (50 + s * 4, 21)], '#2a0a1a'); I.trait(50 + s * 7, 16, 50 + s * 2, 18, '#4a2030')
    I.poly([(46, 25), (54, 25), (52, 29), (48, 29)], R('#8a1f3a'), -.3, biseau=0); I.px([(47, 25), (49, 25), (51, 25), (53, 25)], '#fff')
    return I.contour()
def carcinos():
    I = Img(92, 66); C = R('#cf5a3c'); B = R('#f0b27a'); O = R('#f3e2bd')
    for s in (-1, 1):
        for k in range(3): x = 46 + s * (18 + k * 5); I.tube([(46 + s * 16, 42 + k * 3, 3.4), (x + s * 8, 36 + k * 6, 3), (x + s * 10, 54 + k * 3, 1.2)], C, amb=-.15)
    I.ell(46, 40, 27, 18, C); I.ell(46, 48, 21, 9, B, clip=lambda X, Y: Y > 45)
    for x, y in ((-14, -8), (-5, -12), (6, -12), (15, -8), (0, -5), (-10, -2), (11, -2)): I.ell(46 + x, 40 + y, 3, 2.4, C, amb=.2)
    for s in (-1, 1):
        I.cap(46 + s * 7, 26, 46 + s * 8, 17, 2, 2, C); I.ell(46 + s * 8, 14, 4, 4, R('#fff4d8')); I.rect(46 + s * 8 - 1, 13, 2, 3, '#1a0a1a')
        I.tube([(46 + s * 22, 36, 4.5), (46 + s * 33, 30, 4.5), (46 + s * 35, 22, 4)], C)
        I.ell(46 + s * 34, 15, 9, 11, C, rot=s * 14); I.poly([(46 + s * 33, 2), (46 + s * 37, 2), (46 + s * 35, 15)], R('#1b1436'), -1, biseau=0, sep=False); I.gomme(I.masque([(46 + s * 33.4, 1), (46 + s * 36.8, 1), (46 + s * 35, 12)]))
    for x in range(40, 53, 4): I.trait(x, 48, x, 51, '#5a1a22')
    return I.contour()
def ombre():
    I = Img(72, 84); C = rampe('#5b4aa0', '#0c0820', '#b8a8ff', 7, .75, .5)
    for k in range(5): x = 14 + k * 11; I.tube([(36 + (x - 36) * .5, 52, 8), (x, 68, 5), (x + 3 * np.sin(k * 2), 81, 1)], C, amb=-.2)
    I.tube([(36, 24, 13), (36, 42, 16), (36, 58, 17)], C, motif=lambda T, Q: .22 * np.sin(Q * 9))
    for s in (-1, 1): I.tube([(36 + s * 13, 36, 6), (36 + s * 24, 44, 5), (36 + s * 28, 34, 3)], C); [I.cap(36 + s * 28, 33, 36 + s * (28 + k), 24, 1.6, .7, C) for k in (-4, 0, 4)]
    I.ell(36, 21, 14, 15, C); I.ell(36, 24, 9, 10.5, rampe('#140c2c', '#060312', '#2a2050', 7)); 
    for s in (-1, 1): I.ell(36 + s * 4, 22, 2.6, 3.4, ['#7ff0ff'] * 3 + ['#e8ffff'] * 2, sep=False)
    I.ell(36, 30, 2.4, 3, ['#7ff0ff'] * 2, sep=False)
    return I.contour(.85)
def sparte():
    I = Img(84, 92); O = R('#e6dcc0', '#3a2a4a'); B = R('#c08a3c', m=.7); K = R('#a83440')
    for s in (-1, 1):
        x = 42 + s * 7; I.cap(x, 60, x + s * 3, 72, 3, 2.4, O); I.ell(x + s * 3, 73, 3, 3, O); I.cap(x + s * 3, 75, x + s * 3, 85, 2.6, 2, O); I.ell(x + s * 5, 87, 5, 2.6, O); I.poly([(x + s * 3 - 4, 74), (x + s * 3 + 4, 74), (x + s * 3 + 3, 84), (x + s * 3 - 3, 84)], B)
    I.poly([(31, 54), (53, 54), (56, 67), (28, 67)], K, 0, (-.4, 0)); [I.trait(x, 55, x - 1 + (x - 42) * .15, 66, K[1]) for x in range(33, 54, 4)]
    I.cap(42, 34, 42, 54, 2.6, 2.6, O)
    for k in range(5): w = 11 - abs(k - 1.5) * 1.6; I.tube([(42 - w, 37 + k * 3.6, 1.4), (42, 35.4 + k * 3.6, 1.8), (42 + w, 37 + k * 3.6, 1.4)], O)
    I.tube([(54, 34, 3), (64, 42, 2.4), (68, 32, 2.4)], O)
    I.poly([(66, 32), (70, 32), (73, 4), (70, 0), (66, 5)], R('#a9b6c4', m=.7), .1, (-.5, 0)); I.rect(62, 31, 13, 3, B[4]); I.rect(67, 34, 3, 6, '#5a3820')
    I.tube([(30, 34, 3), (22, 44, 2.4)], O); I.ell(20, 47, 16, 17, B); I.ell(20, 47, 12.5, 13.5, B, amb=-.1); I.ell(20, 47, 4, 4.4, B)
    for a in range(0, 360, 45): I.ell(20 + 9 * np.cos(np.deg2rad(a)), 47 + 9.8 * np.sin(np.deg2rad(a)), 1.4, 1.5, K, sep=False)
    I.ell(42, 20, 10.5, 11, O); I.rect(37, 28, 10, 5, O[4]); [I.trait(x, 28, x, 32, O[1]) for x in (39, 41, 43, 45)]
    I.ell(38, 21, 3, 3.4, ['#1a0a1e'] * 2); I.ell(46, 21, 3, 3.4, ['#1a0a1e'] * 2); I.px([(38, 21), (46, 21), (37, 21), (45, 21)], '#ff6a3a'); I.poly([(42, 23), (40, 27), (44, 27)], ['#1a0a1e'] * 2, 0, biseau=0)
    I.ell(42, 15, 12.5, 11, B, clip=lambda X, Y: (Y < 16) | (np.abs(X - 42) > 8.6)); I.rect(41, 14, 3, 8, B[4])
    I.tube([(30, 12, 3), (36, 4, 4.4), (46, 3, 4.6), (55, 9, 3.4), (58, 18, 2)], K, motif=lambda T, Q: .3 * np.sin(T * 1.7))
    return I.contour()
def python_():
    I = Img(150, 124); C = R('#3f8f78', '#101a3a', '#d8ffd0'); V = R('#d8c070'); G = R('#7a2f62')
    mo = lambda T, Q: .3 * np.sin(T * .75) * np.cos(Q * 6) - .3 * (np.cos(T * .16) > .7) * (np.abs(Q) < .6)
    I.tube([(146, 112, 3), (128, 116, 8), (92, 114, 13), (40, 112, 14), (16, 98, 13), (28, 84, 13), (74, 88, 14), (118, 94, 13), (134, 80, 12), (116, 66, 12)], C, motif=mo)
    I.tube([(118, 68, 12), (88, 74, 14), (54, 72, 14), (44, 54, 13), (56, 38, 12)], C, motif=mo)
    I.tube([(50, 72, 7), (39, 56, 7.5), (48, 40, 7)], V, sep=False, motif=lambda T, Q: -.45 * (np.sin(T * .95) > .55))
    for s in (-1, 1): I.poly([(56, 34), (56 + s * 34, 12), (56 + s * 31, 30), (56 + s * 26, 46), (56, 44)], G, .05, (-.3, 0)); [I.trait(56 + s * 8, 34 + k * 3, 56 + s * (31 - k * 2), 15 + k * 12, G[1]) for k in range(3)]
    I.ell(56, 25, 21, 16, C, motif=None) if False else I.ell(56, 25, 21, 16, C)
    I.ell(53, 34, 16, 10, C); I.poly([(40, 34), (68, 34), (64, 48), (54, 52), (44, 48)], R('#8a1f3a'), -.3); I.ell(54, 48, 7, 3, R('#e0607a'))
    for x in (43, 63): I.poly([(x - 2.5, 33), (x + 2.5, 33), (x, 44)], R('#fff6e0'), .5, biseau=.2)
    for x in (49, 57): I.poly([(x - 1.5, 34), (x + 1.5, 34), (x, 38)], R('#fff6e0'), .5, biseau=0)
    for s in (-1, 1): I.poly([(56 + s * 4, 23), (56 + s * 14, 17), (56 + s * 13, 25), (56 + s * 6, 26)], ['#ffb020', '#ffe45a', '#fff6b0'], .2, biseau=0); I.rect(56 + s * 9 - 1, 19, 2, 6, '#1a0a1a'); I.tube([(56 + s * 3, 20, 2), (56 + s * 17, 13, 2)], C)
    for s in (-1, 1): I.tube([(56 + s * 12, 13, 3), (56 + s * 17, 5, 2.4), (56 + s * 14, 0, 1)], R('#f0dca0'))
    I.px([(52, 30), (59, 30)], '#0a1a1a')
    return I.contour(.8)
def stymphale():
    I = Img(96, 80); B = R('#b87a34', m=.75); A = R('#8fa2b8', m=.7); N = R('#4a3a52')
    aile(I, 58, 34, 1, A, 6, 36, -75, 22, 4.8); aile(I, 38, 34, -1, A, 6, 36, -75, 22, 4.8)
    for s in (-1, 1): I.cap(48 + s * 5, 56, 48 + s * 6, 68, 3, 2, B); [I.cap(48 + s * 6, 69, 48 + s * 6 + k, 76, 1.8, .8, N) for k in (-5, 0, 5)]
    I.poly([(42, 56), (54, 56), (56, 74), (48, 70), (40, 74)], A, 0)
    I.ell(48, 42, 14, 18, B); 
    for r in range(4): [I.ell(48 + (c - 1.5) * 6 + (r % 2) * 3 - 1.5, 34 + r * 6, 3.6, 4, B, amb=.05) for c in range(4)]
    I.ell(48, 19, 10, 10, B); I.poly([(43, 21), (53, 21), (49, 38), (46, 36)], R('#e8c060', m=.7), .1, (-.4, 0)); I.trait(48, 24, 48, 33, '#5a3010')
    for s in (-1, 1): I.rect(48 + s * 6 - 1.5, 17, 3, 3, '#ff4a3a'); I.px([(48 + s * 6, 18)], '#fff'); I.tube([(48 + s * 2, 16, 1.6), (48 + s * 9, 12, 1.2)], B)
    for k in range(-2, 3): I.tube([(48 + k * 3, 11, 2), (48 + k * 6, 1 + abs(k) * 2, .8)], A)
    return I.contour()
def loup():
    I = Img(92, 72); C = R('#6a7088'); V = R('#c8ccd8'); 
    I.tube([(78, 34, 5), (88, 26, 5), (89, 14, 2)], C)
    for x in (68, 40): I.tube([(x, 40, 6), (x + 4, 52, 4), (x, 64, 3)], C, amb=-.2); I.ell(x - 2, 66, 5, 2.8, C, amb=-.2)
    I.tube([(74, 36, 12), (54, 32, 12), (34, 32, 15)], C, motif=lambda T, Q: .2 * np.sin(T * 1.5 + Q * 5))
    for x in (76, 34): I.tube([(x, 42, 7), (x + 3, 54, 4.4), (x - 1, 65, 3.4)], C); I.ell(x - 3, 67, 5.6, 3, C)
    I.ell(28, 40, 9, 12, V); 
    for k in range(6): I.poly([(20 + k * 5, 18 - (k % 2) * 2), (27 + k * 5, 20), (27 + k * 5.5, 8 + k)], C, -.1, sep=False)
    I.poly([(12, 16), (11, 0), (22, 11)], C, .1); I.poly([(26, 12), (33, 0), (35, 16)], C, 0); I.poly([(14, 13), (13, 4), (19, 11)], R('#d08a8a'), -.2, biseau=0)
    I.ell(23, 21, 13.5, 12, C); I.ell(14, 28, 9, 6.4, V); I.ell(7, 25, 3.2, 2.6, R('#2a1a2a')); I.poly([(8, 31), (22, 31), (18, 38), (11, 37)], R('#8a1f3a'), -.3, biseau=0)
    for x in (9, 14, 19): I.poly([(x - 1.5, 30), (x + 1.5, 30), (x, 35)], R('#fff6e0'), .6, biseau=0)
    I.poly([(14, 19), (21, 17), (20, 22)], ['#ffcf30', '#fff0a0'], .2, biseau=0); I.rect(17, 18, 1, 4, '#1a0a1a'); I.poly([(27, 17), (32, 18), (28, 22)], ['#ffcf30', '#fff0a0'], .2, biseau=0); I.trait(12, 17, 21, 15, C[0]); I.trait(26, 15, 33, 16, C[0])
    return I.contour()
def centaure():
    I = Img(104, 108); C = R('#8a5a36'); P = R('#cf9468'); N = R('#33241f'); B = R('#c08a3c', m=.7)
    I.tube([(92, 62, 4), (101, 70, 5), (99, 90, 2)], N)
    for x in (80, 48): I.tube([(x, 74, 6), (x + 3, 88, 4), (x, 100, 3)], C, amb=-.25); I.ell(x - 1, 103, 4.6, 3, N)
    I.tube([(82, 66, 14), (62, 66, 13), (44, 64, 14)], C)
    for x in (90, 38): I.tube([(x, 74, 7), (x + 2, 89, 4.4), (x - 1, 101, 3.4)], C); I.ell(x - 2, 104, 5.2, 3.2, N)
    I.tube([(42, 62, 11), (41, 50, 10), (41, 38, 13)], P); I.trait(41, 40, 41, 56, P[2]); I.tube([(32, 41, 1), (38, 44, 1.2)], P, amb=-.3, sep=False); I.tube([(44, 44, 1.2), (50, 41, 1)], P, amb=-.3, sep=False)
    I.tube([(30, 34, 2.4), (52, 56, 2.4)], R('#6a3a24'))
    I.tube([(54, 34, 5), (64, 42, 4.4), (66, 30, 4)], P); I.tube([(66, 72, 1.6), (66, 2, 1.6)], R('#7a5230')); I.poly([(62, 10), (66, -2), (70, 10), (66, 14)], R('#c4ced8', m=.7), .1, (-.5, 0)); I.ell(66, 29, 4, 4, P)
    I.tube([(28, 35, 5), (18, 44, 4.6), (14, 34, 4)], P); I.ell(14, 32, 4, 4, P)
    I.ell(41, 16, 12, 12, N, amb=.05); I.ell(41, 19, 8.6, 9, P); I.ell(41, 27, 8, 6.4, N, clip=lambda X, Y: Y > 23); I.ell(41, 11, 10, 5.4, N, clip=lambda X, Y: Y < 13)
    for s in (-1, 1): I.rect(41 + s * 4 - 1, 17, 3, 2, '#ffffff'); I.px([(41 + s * 4, 17), (41 + s * 4, 18)], '#6a1a1a'); I.trait(41 + s * 7, 14, 41 + s * 2, 16, N[1], 2)
    I.poly([(38, 26), (44, 26), (43, 28), (39, 28)], ['#7a1f2a'] * 2, 0, biseau=0)
    return I.contour()
def automate():
    I = Img(92, 100); B = R('#b9782f', '#2a1030', '#fff0b0', m=.8); S = R('#5a4a5a'); F = ['#ff8a2a', '#ffc04a', '#fff0a0']
    for s in (-1, 1): x = 46 + s * 12; I.cap(x, 64, x + s * 2, 78, 7, 6, B); I.ell(x + s * 2, 79, 6, 5, S); I.cap(x + s * 2, 82, x + s * 2, 90, 7.4, 8, B); I.ell(x + s * 3, 94, 9.4, 4.6, B)
    I.poly([(28, 26), (64, 26), (70, 40), (62, 66), (30, 66), (22, 40)], B, .1, (-.45, -.15)); I.ell(46, 46, 11, 11, S); I.ell(46, 46, 8, 8, F, sep=False); [I.trait(x, 39, x, 53, S[1]) for x in (42, 46, 50)]
    for x, y in ((29, 31), (62, 31), (33, 61), (58, 61), (26, 42), (65, 42)): I.ell(x, y, 1.6, 1.6, B, amb=.4)
    for s in (-1, 1): I.ell(46 + s * 25, 31, 10, 9, B); I.ell(46 + s * 30, 44, 5, 5, S); I.cap(46 + s * 31, 47, 46 + s * 33, 60, 7, 9, B); I.ell(46 + s * 33, 67, 8, 7, B); [I.rect(46 + s * 33 - 5 + k * 4, 70, 2, 4, B[1]) for k in range(3)]
    I.rect(40, 22, 12, 5, S[3]); I.poly([(34, 8), (40, 3), (52, 3), (58, 8), (57, 24), (35, 24)], B, .1, (-.45, 0)); I.rect(36, 12, 20, 5, '#1a0a1a'); I.rect(38, 13, 5, 3, '#ffb03a'); I.rect(49, 13, 5, 3, '#ffb03a'); I.px([(39, 13), (50, 13)], '#fff')
    [I.trait(x, 19, x, 23, B[1]) for x in (42, 46, 50)]; I.rect(45, 8, 2, 12, B[5]); I.tube([(46, 4, 3), (46, 1, 2)], B)
    return I.contour()
def gorgone():
    I = Img(96, 100); P = R('#8fb87a', '#1a2040'); C = R('#4f8a4a'); H = R('#6a3a7a'); B = R('#d9a94e', m=.7)
    I.tube([(84, 90, 2), (70, 94, 6), (44, 92, 9), (28, 84, 9), (40, 74, 10), (50, 64, 9)], C, motif=lambda T, Q: .3 * np.sin(T * .9) * np.cos(Q * 6))
    for a in range(-170, 0, 19):
        t = np.deg2rad(a); q = 25 + 4 * (a % 2); x, y = 48 + np.cos(t) * q, 24 + np.sin(t) * q * .85
        I.tube([(48 + np.cos(t) * 9, 24 + np.sin(t) * 9, 3), (48 + np.cos(t + .3) * 17, 24 + np.sin(t + .3) * 15, 2.8), (x, y, 2.2), (x + np.sign(np.cos(t)) * 3, y + 3, 2.4)], C, motif=lambda T, Q: .25 * np.sin(T * 1.4)); I.px([(x + np.sign(np.cos(t)) * 3, y + 2)], '#ff5a3a')
    I.tube([(48, 40, 9), (48, 52, 7.6), (49, 64, 10)], H); I.ell(48, 40, 9, 6, P); I.poly([(39, 57), (59, 57), (60, 61), (38, 61)], B, .2)
    I.tube([(57, 40, 4), (68, 48, 3.4), (74, 38, 3)], P); I.tube([(39, 40, 4), (28, 48, 3.4), (22, 38, 3)], P)
    for s in (-1, 1): [I.cap(48 + s * 26, 37, 48 + s * (26 + k), 28, 1.6, .7, P) for k in (-4, 0, 4)]
    I.ell(48, 24, 11, 12, P)
    for s in (-1, 1): I.poly([(48 + s * 2, 23), (48 + s * 8, 20), (48 + s * 8, 25)], ['#ffe04a', '#fff6b0'], .2, biseau=0); I.rect(48 + s * 5.4, 21, 1, 4, '#8a1010'); I.trait(48 + s * 9, 18, 48 + s * 2, 21, P[1])
    I.poly([(43, 29), (53, 29), (51, 33), (45, 33)], ['#6a1020'] * 2, 0, biseau=0); I.px([(44, 30), (44, 31), (52, 30), (52, 31)], '#fff')
    return I.contour()
def lion():
    I = Img(140, 116); C = R('#d9a441', m=.6); M = R('#8a4a1f'); V = R('#f0d49a')
    I.tube([(118, 60, 4), (134, 50, 3.6), (132, 30, 3)], C); I.ell(132, 26, 6, 8, M)
    for x in (106, 66): I.tube([(x, 72, 11), (x + 5, 90, 7), (x, 106, 6)], C, amb=-.22); I.ell(x - 4, 109, 9, 4.6, C, amb=-.2)
    I.tube([(108, 60, 20), (80, 58, 19), (54, 60, 24)], C)
    for x in (116, 52): I.tube([(x, 74, 13), (x + 4, 92, 8), (x - 2, 107, 7)], C); I.ell(x - 6, 110, 11, 5, C); [I.poly([(x - 14 + k * 5, 110), (x - 11 + k * 5, 110), (x - 14 + k * 5, 115)], R('#fff6e0'), .4, biseau=0) for k in range(3)]
    for q, am in ((40, -.2), (31, .02)):
        for a in range(0, 360, 20): t = np.deg2rad(a + q); I.tube([(42 + np.cos(t) * q * .5, 46 + np.sin(t) * q * .5, 7), (42 + np.cos(t + .2) * q, 44 + np.sin(t + .2) * q, 1.6)], M, amb=am)
    for s in (-1, 1): I.ell(42 + s * 17, 25, 6, 6, C); I.ell(42 + s * 17, 26, 3, 3, M)
    I.ell(42, 44, 21, 21, C); I.ell(42, 56, 14, 10, V); I.poly([(30, 58), (54, 58), (50, 74), (42, 77), (34, 74)], R('#7a1428'), -.3); I.ell(42, 72, 6, 3.4, R('#e0607a'))
    for x in (32.5, 51.5): I.poly([(x - 3, 57), (x + 3, 57), (x, 68)], R('#fff6e0'), .5, biseau=.2)
    for x in (37, 47): I.poly([(x - 2, 75), (x + 2, 75), (x, 69)], R('#fff6e0'), .5, biseau=0)
    I.ell(36, 55, 7.4, 5, V); I.ell(48, 55, 7.4, 5, V); I.poly([(37, 47), (47, 47), (42, 53)], R('#4a2028'), 0)
    for s in (-1, 1): I.poly([(42 + s * 5, 41), (42 + s * 14, 36), (42 + s * 13, 43)], ['#ff9a20', '#ffe45a'], .2, biseau=0); I.rect(42 + s * 9.5, 38, 2, 5, '#1a0a1a'); I.tube([(42 + s * 3, 39, 2.4), (42 + s * 16, 33, 2.2)], C)
    return I.contour(.8)
def minotaure():
    I = Img(140, 132); C = R('#7a4632'); P = R('#a8694a'); N = R('#2f1f26'); K = R('#e8d8b0'); B = R('#c08a3c', m=.7); F = R('#aab4c4', m=.7)
    for s in (-1, 1): x = 70 + s * 17; I.tube([(x, 86, 13), (x + s * 5, 104, 9), (x + s * 1, 120, 7)], C); I.ell(x, 126, 10, 5, N)
    I.poly([(48, 76), (92, 76), (98, 100), (84, 94), (70, 106), (56, 94), (42, 100)], R('#8a2f3a'), 0, (-.4, 0)); I.rect(47, 74, 46, 5, B[3]); I.ell(70, 77, 6, 5, B)
    I.tube([(70, 74, 18), (70, 62, 19), (70, 48, 26)], P); I.trait(70, 46, 70, 72, P[2]); [I.trait(60, y, 80, y, P[2]) for y in (60, 67)]; I.ell(58, 48, 12, 9, P); I.ell(82, 48, 12, 9, P)
    I.tube([(26, 118, 2.4), (116, 16, 2.4)], R('#6a4226'))
    for a in (-1, 1): I.poly([(108, 28), (108 + (18 if a > 0 else -14), 28 + (12 if a > 0 else -18)), (108 + (26 if a > 0 else 2), 28 + (-6 if a > 0 else -28)), (113, 20)], F, .1, (-.4, 0))
    I.tube([(44, 42, 12), (28, 60, 9.4), (40, 84, 8)], P); I.ell(43, 92, 8, 8, P); I.tube([(96, 42, 12), (114, 54, 9.4), (102, 36, 8)], P); I.ell(99, 33, 8, 8, P)
    for s in (-1, 1): I.tube([(70 + s * 14, 18, 6), (70 + s * 32, 14, 5), (70 + s * 38, -1, 1.4)], K, motif=lambda T, Q: -.25 * (np.sin(T * 1.1) > .7)); I.poly([(70 + s * 14, 24), (70 + s * 30, 27), (70 + s * 16, 32)], C, -.1)
    for k in range(7): a = np.deg2rad(200 + k * 23); I.tube([(70 + np.cos(a) * 10, 24 + np.sin(a) * 8, 6), (70 + np.cos(a) * 20, 24 + np.sin(a) * 19, 1.6)], N)
    I.ell(70, 28, 17, 17, C); I.ell(70, 43, 13, 10, R('#c08a6a')); I.ell(64, 43, 2.6, 2.2, N); I.ell(76, 43, 2.6, 2.2, N); I.tube([(66, 47, 1.2), (67, 53, 1.2), (73, 53, 1.2), (74, 47, 1.2)], B)
    for s in (-1, 1): I.poly([(70 + s * 5, 29), (70 + s * 13, 25), (70 + s * 12, 31)], ['#ff3a2a', '#ff9a5a'], .2, biseau=0); I.px([(70 + s * 9, 28), (70 + s * 9, 29)], '#fff'); I.tube([(70 + s * 3, 27, 2.4), (70 + s * 15, 21, 2)], C)
    return I.contour(.8)
def echo():
    I = Img(140, 132); C = rampe('#8fc0ea', '#241a5a', '#ffffff', 8, .6, .75); P = rampe('#cfdcf4', '#4a4a98', '#ffffff', 8, .5, .7); H = rampe('#5fb8d0', '#1a2460', '#e8ffff', 8, .6, .7)
    for k in range(7): x = 16 + k * 18; I.tube([(70 + (x - 70) * .35, 84, 11), (x + 6 * np.sin(k), 110, 7), (x + 8 * np.sin(k * 1.7), 129, 1.6)], C, amb=-.2 + .05 * (k % 3))
    for s in (-1, 1):
        for k in range(4): I.tube([(70 + s * 9, 26 + k * 3, 6), (70 + s * (24 + k * 6), 38 + k * 12, 5), (70 + s * (36 + k * 5 - k * k), 48 + k * 20, 1.4)], H, amb=-.12)
    I.tube([(70, 48, 13), (70, 64, 10.5), (70, 84, 19)], C, motif=lambda T, Q: .22 * np.sin(Q * 8 + T * .1))
    I.ell(70, 46, 13, 8, P); I.cap(70, 36, 70, 44, 4, 4, P, amb=-.25); I.tube([(56, 50, 2.4), (70, 57, 2.4), (84, 50, 2.4)], R('#f0dca0', m=.8)); I.rect(60, 66, 20, 3, '#f0dca0')
    for s in (-1, 1): I.tube([(70 + s * 13, 46, 5.4), (70 + s * 30, 56, 4.4), (70 + s * 42, 40, 3.4)], P); [I.cap(70 + s * 42, 38, 70 + s * (42 + k), 28, 1.8, .9, P) for k in (-5, -1, 3)]
    I.ell(70, 22, 18, 18, H, amb=-.1); I.ell(70, 25, 12, 13, P); I.ell(70, 13, 15, 8.4, H, clip=lambda X, Y: Y < 16 + np.abs(X - 70) * .25)
    for s in (-1, 1): I.poly([(70 + s * 2, 26), (70 + s * 8, 23), (70 + s * 8, 28), (70 + s * 5, 29)], ['#3a3aa0', '#7ff0ff'], .4, biseau=0); I.trait(70 + s * 9, 21, 70 + s * 3, 22, P[1])
    I.ell(70, 33, 3.4, 3.6, ['#241a5a'] * 2); 
    for q in (24, 30): [I.px([(70 + np.cos(t) * q, 33 + np.sin(t) * q)], '#e8ffff') for t in np.linspace(.5, 2.6, q)]
    for k in range(-2, 3): I.tube([(70 + k * 5, 7 + abs(k), 1.8), (70 + k * 7, -1 + abs(k) * 2, .8)], R('#f0dca0', m=.8))
    return I.contour(.7)

def dos(nom):
    """héros vu de trois quarts dos"""
    f = FICHES[nom]; I = Img(76, 84); q = lambda c: c
    P = R({'hale': '#d99a6c', 'clair': '#eeb890', 'brun': '#a5663f'}[f['peau']]); c = {'nikias': ('#6b3b24', '#c24a2a'), 'myrto': ('#2c2440', '#e9e6f2'), 'dorion': ('#8a4a22', '#4f9a54'), 'xanthe': ('#e0a23c', '#b8323f')}[nom]
    C, H = R(c[0], m=.35 if nom == 'myrto' else .5), R(c[1]); S = R('#7a4a2c'); lo = f.get('longue'); cx = 38
    J = R('#7a4c2a') if f.get('bouc') else P
    for s, y in ((1, 76), (-1, 79)):
        I.tube([(cx + s * 6, 58, 5), (cx + s * 8, 68, 4), (cx + s * 8, y, 3.2)], J); I.ell(cx + s * 9, y + 1.5, 5, 2.8, S)
        if not f.get('bouc') and not lo: [I.trait(cx + s * 8 - 3, y - k * 4, cx + s * 8 + 3, y - 2 - k * 4, S[3]) for k in range(1, 3)]
    # bras droit et arme
    if nom == 'nikias': I.tube([(60, 50, 2.4), (66, 18, 3), (67, 10, 4.6)], R('#8a5a34'))
    if nom == 'myrto': I.tube([(61, 70, 1.6), (63, 8, 1.6)], R('#a87a4a')); I.ell(63, 7, 5, 5, R('#6ac0f0', m=.8))
    if nom == 'xanthe': I.tube([(60, 76, 1.6), (65, 8, 1.6)], R('#7a5230')); I.poly([(62, 12), (66, -1), (70, 12), (66, 16)], R('#d8dee8', m=.7), .1, (-.5, 0))
    bas = 74 if lo else 62
    I.tube([(cx, 34, 11), (cx, 46, 9), (cx, bas - 8, 13 if lo else 12)], H, motif=lambda T, Q: -.22 * (np.sin(Q * 9) > .5) * (T > 12)); I.gomme((I.Y > bas) & (I.id == I.n))
    if nom == 'xanthe': I.tube([(cx, 34, 11), (cx, 44, 9.4)], R('#d9a94e', m=.7)); I.trait(cx, 28, cx, 50, '#7a4a1c')
    if nom == 'dorion': I.tube([(28, 30, 2), (48, 48, 2)], R('#c9a24a'))
    I.rect(cx - 10, 48, 20, 3, f['ceint']); I.rect(cx - 10, 48, 20, 1, mix(f['ceint'], '#ffffff', .35))
    pl = R('#d9a94e', m=.7) if nom == 'xanthe' else H
    I.tube([(cx + 11, 32, 4.6), (cx + 19, 40, 3.8), (cx + 23, 36, 3.2)], P); I.ell(cx + 24, 35, 3.6, 3.6, P); I.ell(cx + 10, 31, 6, 5.4, pl)
    I.tube([(cx - 11, 32, 4.6), (cx - 17, 43, 3.8), (cx - 14, 51, 3.2)], P); I.ell(cx - 10, 31, 6, 5.4, pl)
    if nom == 'xanthe': I.ell(cx - 19, 48, 11, 13, R('#d9a94e', m=.7)); I.ell(cx - 19, 48, 7.6, 9.4, R('#b8323f')); I.ell(cx - 19, 48, 3, 3.6, R('#d9a94e', m=.7))
    if nom == 'dorion': [I.cap(cx + 19 + k * 3.2, 25, cx + 19 + k * 3.2, 43 - k * 2.6, 1.7, 1.7, R('#d8bd74')) for k in range(4)]; I.trait(cx + 17, 30, cx + 30, 30, '#8a3a2a', 2)
    I.cap(cx, 24, cx, 29, 4.4, 4.4, P, amb=-.2); hy = 16
    for s in (-1, 1): I.ell(cx + s * 11.5, hy + 2, 2.4, 3, P)
    if f.get('cornes'): [I.tube([(cx + s * 7, hy - 8, 3), (cx + s * 11, hy - 12, 2.4), (cx + s * 10, hy - 17, 1)], R('#e8d8b0')) for s in (-1, 1)]
    I.ell(cx, hy, 12.5, 12.5, C, bruit=.05)
    if f['coupe'] == 'boucle':
        for k in range(26): a = k * 2.4; q = 1.9 * k ** .55; I.ell(cx + np.cos(a) * q * 1.12, hy - 1 + np.sin(a) * q * 1.1, 4, 3.7, C, amb=-.05)
    if f['coupe'] == 'long': I.tube([(cx, hy + 4, 11), (cx, hy + 20, 10), (cx, hy + 32, 5)], C, motif=lambda T, Q: .22 * np.sin(Q * 10))
    if f['coupe'] == 'tresse': I.tube([(cx, hy + 8, 4.4), (cx - 1, hy + 20, 4), (cx + 1, hy + 34, 2)], C, motif=lambda T, Q: .4 * np.sin(T * .95 + np.abs(Q) * 2)); I.rect(cx - 2, hy + 32, 6, 2, '#b8323f')
    if f['coupe'] == 'court': [I.tube([(cx + k * 4, hy - 4, 4), (cx + k * 5, hy + 10, 1.8)], C, amb=-.05) for k in (-2, -1, 0, 1, 2)]
    if f.get('bande'):
        for x in range(int(cx - 12), int(cx + 13)): y = hy - 4 + int(3 * (1 - abs(x - cx) / 13)); I.rect(x, y, 1, 2, f['bande'])
    q = grands(I, 30); I.remue(fibres(I, .85, 8, 1.4, len(nom)), None, q); return I.contour(.4)
def monstre(n):
    pix.MARGE[:] = [6, 10]
    try:
        I = M[n]()
        g = grands(I, 50); k = {'loup': (1.15, 5, 1.2, -.5), 'lion': (1.05, 5, 1.2, -.4), 'sanglier': (1.25, 5, 1.2, -.5), 'minotaure': (.9, 4, 1.2, .2), 'centaure': (.8, 5, 1.3, .3), 'harpie': (1, 7, 1.4, .3), 'stymphale': (.9, 6, 1.4, .2), 'ombre': (1.1, 16, 1.8, .1), 'echo': (.9, 14, 1.6, .1), 'automate': (.75, 2.5, 2.5, 0), 'carcinos': (.9, 2, 2.4, 0), 'sparte': (.6, 3, 2, 0), 'vipere': (.8, 2, 2, .6), 'python': (.8, 2, 2, .6), 'gorgone': (.8, 2.4, 1.8, .4)}[n]
        q = nuage(I.h, I.w, 9, 9, 5) * 1.3; I.remue(fibres(I, k[0], k[1], k[2], len(n), k[3]) + q, None, g); im = I.image()
    finally: pix.MARGE[:] = [0, 0]
    return im.crop(im.getbbox())
M = dict(vipere=vipere, sanglier=sanglier, harpie=harpie, carcinos=carcinos, ombre=ombre, sparte=sparte, python=python_, stymphale=stymphale, loup=loup, centaure=centaure, automate=automate, gorgone=gorgone, lion=lion, minotaure=minotaure, echo=echo)
if __name__ == '__main__':
    planche([monstre(n) for n in M], 5, 2, '#6a8a9a').save('/tmp/monstres.png')
    planche([dos(n).image() for n in ('nikias', 'myrto', 'dorion', 'xanthe')], 4, 4, '#6a8a9a').save('/tmp/dos.png')
