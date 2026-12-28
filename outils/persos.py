"""Personnages du monde : 24 x 36, trois directions (bas, haut, profil), trois poses."""
from pix import *
from matiere import fibres
PEAU = {'hale': rampe('#d99a6c', '#5b2438', '#ffe9c4', 7, .5, .55), 'clair': rampe('#eeb890', '#7a3448', '#fff0d8', 7, .45, .5), 'brun': rampe('#a5663f', '#3a1730', '#ffd9a0', 7, .5, .45), 'pale': rampe('#cfd6e6', '#4a4a80', '#ffffff', 7, .5, .6)}
def r(c, **k): return rampe(c, n=7, k=k.get('k', .55), m=k.get('m', .45))
FICHES = {
 'nikias': dict(peau='hale', chev=r('#6b3b24'), coupe='boucle', habit=r('#c24a2a', m=.3), bande='#f3e2bd', ceint='#5c3a2a', sand=r('#7a4a2c')),
 'myrto': dict(peau='clair', chev=r('#2c2440', m=.3), coupe='long', habit=r('#e9e6f2', k=.45), longue=True, ceint='#3f7fd0', bande='#3f7fd0', sand=r('#8a6a4a')),
 'dorion': dict(peau='brun', chev=r('#8a4a22'), coupe='court', habit=r('#4f9a54'), cornes=True, bouc=True, barbe=True, ceint='#c9a24a', sand=r('#5a3820')),
 'xanthe': dict(peau='hale', chev=r('#e0a23c'), coupe='tresse', habit=r('#b8323f'), plastron=r('#d9a94e', m=.6), ceint='#5a2430', sand=r('#8a5a2c'), bande='#d9a94e'),
 'pythie': dict(peau='clair', chev=r('#b9b4c8'), coupe='long', habit=r('#8a5fc0'), longue=True, voile=r('#cdb8ee', k=.45), ceint='#e8c75a', sand=r('#8a6a4a'), laurier=True),
 'ancien': dict(peau='hale', chev=r('#dcdce4'), coupe='chauve', habit=r('#8d8f7a'), longue=True, barbe=True, ceint='#5a4a3a', sand=r('#6a4a2c'), canne=True),
 'tante': dict(peau='hale', chev=r('#8f8791'), coupe='chignon', habit=r('#3f8a8a'), longue=True, ceint='#e0b15a', sand=r('#6a4a2c')),
 'homme': dict(peau='brun', chev=r('#33262a'), coupe='court', habit=r('#c9b27c'), barbe=True, ceint='#7a4a2c', sand=r('#6a4a2c')),
 'femme': dict(peau='hale', chev=r('#7a4428'), coupe='chignon', habit=r('#c96a86'), longue=True, ceint='#f0dcae', sand=r('#6a4a2c')),
 'enfant': dict(peau='clair', chev=r('#a8612c'), coupe='boucle', habit=r('#e2c04e'), petit=True, ceint='#8a5a2c', sand=r('#6a4a2c')),
 'berger': dict(peau='brun', chev=r('#5a4030'), coupe='court', habit=r('#b7a58c'), cape=r('#8c6b46'), ceint='#4a3424', sand=r('#5a3820'), chapeau=r('#d8bd74')),
 'marchand': dict(peau='hale', chev=r('#2b2230'), coupe='court', habit=r('#7a4fa8'), longue=True, barbe=True, ceint='#e8c75a', sand=r('#6a4a2c'), chapeau=r('#a83f4a')),
 'garde': dict(peau='hale', chev=r('#3a2a24'), coupe='court', habit=r('#4a6aa8'), plastron=r('#c08a3c', m=.6), casque=r('#d9a94e', m=.6), ceint='#5a3a2a', sand=r('#8a5a2c')),
 'pretresse': dict(peau='brun', chev=r('#2a2030'), coupe='long', habit=r('#e8dcc0', k=.45), longue=True, ceint='#b8323f', sand=r('#8a6a4a'), laurier=True),
 'echo': dict(peau='pale', chev=r('#7fc8d8', m=.6), coupe='long', habit=r('#8fb4e0', m=.6), longue=True, ceint='#e6f6ff', sand=r('#9ab8e0')),
}
def perso(f, d, p):
    """d : b (face), h (dos), d (profil droit) ; p : 0 repos, 1 et 2 marche"""
    I = Img(24, 36); P = PEAU[f['peau']]; H = f['habit']; C = f['chev']; S = f['sand']
    dy = 3 if f.get('petit') else 0; bob = 1 if p else 0; cx = 12
    pas = {0: (0, 0), 1: (-1, 2), 2: (2, -1)}[p]
    ty = 24 + dy - bob          # haut du torse ~ ty-4
    jambe = r('#7a4c2a') if f.get('bouc') else P
    # jambes
    if d in 'bh':
        for k, x in enumerate((9.3, 14.7)):
            l = max(0, pas[k]); I.cap(x, 28, x, 33 - l, 1.9, 1.6, jambe); I.ell(x, 33.6 - l, 2.3, 1.5, S)
    else:
        a = {0: 0, 1: 3, 2: -3}[p]
        for o, k in ((-a, .0), (a, .0)):
            I.cap(12, 28, 12 + o, 33 - abs(o) * .25, 1.9, 1.6, jambe); I.ell(12.7 + o, 33.7 - abs(o) * .25, 2.5, 1.5, S)
    if f.get('cape') and d != 'h': I.poly([(6, ty - 4), (18, ty - 4), (19.5, 31), (4.5, 31)], f['cape'], -.2, (0, -.2))
    # bras arrière (profil)
    bal = {0: 0, 1: 2, 2: -2}[p]
    if d == 'd': I.cap(12, ty - 2, 12 + bal * 1.3, ty + 4, 1.7, 1.5, P, amb=-.12)
    # chevelure ou voile derrière les épaules
    hy = 12.5 + dy - bob
    if d == 'b' and f['coupe'] == 'long': I.ell(cx, hy + 4, 7.6, 8, C, amb=-.18)
    if d == 'b' and f.get('voile'): I.ell(cx, hy + 4.5, 8.4, 9, f['voile'], amb=-.12)
    # robe / tunique
    bas = 33 if f.get('longue') else 29.5
    if d in 'bh':
        lg = 6.2 if f.get('longue') else 5.8
        I.tube([(cx, ty - 2.2, 4.6), (cx, ty + 2, 4.4), (cx, bas - 3, lg)], H)
        I.gomme((I.Y > bas + .5) & (np.abs(I.X - cx) < 9) & (I.id == I.n))
    else:
        lg = 5.2 if f.get('longue') else 4.8
        I.tube([(cx, ty - 2.2, 3.7), (cx, ty + 2, 3.6), (cx - .3, bas - 3, lg)], H)
        I.gomme((I.Y > bas + .5) & (I.id == I.n))
    if f.get('longue'):
        I.trait(cx - 2, ty + 5, cx - 3, bas - 1, H[1]); I.trait(cx + 2, ty + 5, cx + 2, bas - 1, H[1])
    if f.get('plastron'):
        q = 4.7 if d != 'd' else 3.8; I.ell(cx, ty - .6, q, 4.2, f['plastron'])
        if d == 'b': I.trait(cx - 2, ty + .5, cx + 1, ty + .5, f['plastron'][1])
    w = 4 if d == 'd' else 5; I.rect(cx - w, ty + 3, w * 2, 1, f['ceint'])
    if f.get('cape') and d == 'h': I.poly([(6, ty - 4), (18, ty - 4), (19, 30), (5, 30)], f['cape'], 0, (0, -.2))
    # bras
    if d in 'bh':
        for k, sx in enumerate((-1, 1)):
            o = pas[k] * .6; I.cap(cx + sx * 5.2, ty - 2, cx + sx * 6.2, ty + 4 - o, 1.9, 1.5, P); I.ell(cx + sx * 5, ty - 2.2, 2.2, 2.2, f.get('plastron', H), sep=False)
    else:
        I.cap(12, ty - 1.5, 12 - bal * 1.3, ty + 4.4, 1.9, 1.6, P); I.ell(12, ty - 2, 2.3, 2.4, f.get('plastron', H))
    # tête
    hy = 12.5 + dy - bob; hx_ = cx + (0 if d != 'd' else .5)
    I.ell(hx_, hy, 6.6, 6.4, P, amb=.06)
    if d == 'b':
        for sx in (-1, 1): I.ell(cx + sx * 6.4, hy + 1.2, 1.3, 1.6, P)
        oe = '#2a1a2e'
        I.rect(cx - 4, hy + .5, 2, 3, oe); I.rect(cx + 2, hy + .5, 2, 3, oe); I.px([(cx - 4, hy + .5), (cx + 2, hy + .5)], '#ffffff')
        I.px([(cx - 1, hy + 4.6), (cx, hy + 4.6)], mix(P[1], '#a02a3a', .4))
        I.px([(cx - 5, hy + 3.6), (cx + 4, hy + 3.6)], mix(P[3], '#e0605a', .35))
    if d == 'd':
        I.ell(hx_ + 6, hy + 2, 1.4, 1.2, P, sep=False); I.rect(hx_ + 3, hy + .5, 2, 3, '#2a1a2e'); I.px([(hx_ + 3, hy + .5)], '#ffffff')
        I.ell(hx_ - 1, hy + 1.6, 1.4, 1.8, P)
    if f.get('barbe'):
        if d == 'b': I.ell(cx, hy + 5.2, 4.6, 3.2, C, clip=lambda X, Y: Y > hy + 4.4); 
        if d == 'd': I.ell(hx_ + 3, hy + 5, 3.4, 3, C, clip=lambda X, Y: Y > hy + 4)
    co = f['coupe']
    if co == 'chauve':
        for sx in ((-1, 1) if d != 'd' else (-1,)): I.ell(hx_ + sx * 5.6, hy + .5, 1.9, 3, C)
        if d == 'h': I.ell(cx, hy + 2, 6.6, 4, C, clip=lambda X, Y: Y > hy)
    elif d == 'b':
        I.ell(cx, hy - 2, 7.3, 6, C, clip=lambda X, Y: (Y < hy - 1.2) | ((np.abs(X - cx) > 5) & (Y < hy + 2.5)))
        if co == 'boucle':
            for x, y in ((-6, -3), (-4, -6.6), (0, -7.6), (4, -6.6), (6, -3), (-3, -1.8), (1, -2.2), (4, -1.8)): I.ell(cx + x, hy + y, 2.3, 2.1, C, sep=False)
        else: I.poly([(cx - 5, hy - 2), (cx - 1, hy - 3), (cx - 3, hy + .8)], C, .2, biseau=0, sep=False); I.poly([(cx - 1, hy - 3), (cx + 5.5, hy - 2), (cx + 4, hy + .6)], C, 0, biseau=0, sep=False)
        if co == 'long':
            for sx in (-1, 1): I.cap(cx + sx * 6.2, hy, cx + sx * 6.4, hy + 9, 1.7, 1.3, C)
        if co == 'tresse': I.cap(cx + 6, hy + 2, cx + 6.5, hy + 11, 1.9, 1.2, C)
        if co == 'chignon': I.ell(cx, hy - 8, 3, 2.6, C)
    elif d == 'h':
        I.ell(cx, hy - .6, 7.2, 7.2, C)
        if co == 'boucle':
            for x, y in ((-6, -3), (-4, -6.6), (0, -7.6), (4, -6.6), (6, -3), (-5, 2), (5, 2), (-2, 4.5), (2, 4.5), (0, 0), (-3, -1), (3, -2)): I.ell(cx + x, hy + y, 2.3, 2.1, C, sep=False)
        if co == 'long': I.tube([(cx, hy + 2, 6.4), (cx, hy + 11, 4.6)], C)
        if co == 'tresse': I.tube([(cx, hy + 4, 2.8), (cx, hy + 9, 2.4), (cx, hy + 15, 1.5)], C, motif=lambda T, Q: .35 * np.sign(np.sin(T * 1.6)))
        if co == 'chignon': I.ell(cx, hy - 5, 3.4, 3, C)
    else:
        I.ell(hx_ - 1, hy - 1.4, 7, 6.6, C, clip=lambda X, Y: (Y < hy - 1) | (X < hx_ - 1.6))
        I.ell(hx_ - 1, hy + 1.8, 1.4, 1.8, P)
        if co == 'boucle':
            for x, y in ((-7, -1), (-5.5, -5), (-2, -7.4), (2, -6.8), (5, -4), (-6, 3), (3.5, -2.2)): I.ell(hx_ + x, hy + y, 2.3, 2.1, C, sep=False)
        if co == 'long': I.tube([(hx_ - 4, hy + 1, 3.6), (hx_ - 5, hy + 11, 2.6)], C)
        if co == 'tresse': I.tube([(hx_ - 5, hy + 3, 2.4), (hx_ - 7 - bal * .4, hy + 9, 2), (hx_ - 7 - bal, hy + 14, 1.2)], C, motif=lambda T, Q: .35 * np.sign(np.sin(T * 1.6)))
        if co == 'chignon': I.ell(hx_ - 5.6, hy - 5, 3, 2.8, C)
    if f.get('voile') and d != 'b':
        if d == 'h': I.tube([(cx, hy - 1, 7.4), (cx, hy + 10, 7)], f['voile'])
        else: I.ell(hx_ - 2, hy - 1, 7, 7.4, f['voile'], clip=lambda X, Y: X < hx_ + 1); I.tube([(hx_ - 4, hy + 2, 4), (hx_ - 5, hy + 12, 3)], f['voile'])
    if f.get('voile') and d == 'b': I.ell(cx, hy - 3, 7.8, 5.6, f['voile'], clip=lambda X, Y: Y < hy - 4)
    if f.get('bande'):
        for x in range(int(cx - 6), int(cx + 6)):
            y = hy - 3 + (abs(x + .5 - cx) > 5); I.px([(x, y)], f['bande'])
    if f.get('laurier'):
        for x in range(-6, 7, 2): I.px([(cx + x, hy - 4 + abs(x) // 3), (cx + x, hy - 5 + abs(x) // 3)], '#7fb04a' if x % 4 else '#a8d060')
    if f.get('cornes'):
        K = r('#e8d8b0')
        if d == 'd': I.tube([(hx_ + 1, hy - 6, 1.6), (hx_ - 1, hy - 10, 1)], K)
        else:
            for sx in (-1, 1): I.tube([(cx + sx * 4, hy - 5.5, 1.7), (cx + sx * 5.5, hy - 9.5, 1)], K)
    if f.get('chapeau'):
        I.ell(hx_, hy - 3.6, 9.4, 2.5, f['chapeau']); I.ell(hx_, hy - 6, 5.6, 4, f['chapeau'], clip=lambda X, Y: Y < hy - 3.6)
    if f.get('casque'):
        K = f['casque']
        if d == 'b': I.ell(cx, hy - 1.5, 7.6, 7.2, K, clip=lambda X, Y: (Y < hy - 1) | (np.abs(X - cx) > 4.6))
        else: I.ell(hx_ - (.8 if d == 'd' else 0), hy - 1, 7.6, 7.4, K, clip=lambda X, Y: (Y < hy - 1) | (X < hx_ + 2) if d == 'd' else Y > -9)
        I.tube([(hx_ - (4 if d == 'd' else 0), hy - 6, 1.8), (hx_ + (2 if d == 'd' else 0), hy - 8.4, 1.8)], r('#c03a3a'))
    if f.get('canne') and d != 'h': I.trait(21, 16, 21, 34, '#7a5230'); I.px([(20, 16), (19, 17)], '#7a5230')
    s = d == 'h'
    if co != 'boucle': I.remue(fibres(I, .8, 7, 1.1, 3 + s), [C])          # mèches
    else: I.remue(fibres(I, .55, 2, 1.6, 5), [C])
    I.remue(fibres(I, .75, 9, 1.5, 8) * np.clip((I.Y - ty) / 5, 0, 1), [H] + [f[k] for k in ('cape',) if f.get(k)])      # plis
    if f.get('voile'): I.remue(fibres(I, .9, 12, 1.7, 4), [f['voile']])
    b = (I.id > 0) & (I.Y > bas - 2) & (I.Y < bas) & (np.abs(I.X - cx) < 9)      # liseré du vêtement
    for n, (k_, R) in I.rid.items():
        if k_ == cle(H): I.c[b & (I.id == n)] = mix(f['ceint'], '#ffffff', .12)
    if d == 'b' and not f.get('barbe'): I.px([(cx - 1, hy + 2.8)], P[1])
    if d == 'b': I.px([(cx - 4, hy - .6), (cx - 3, hy - .6), (cx + 2, hy - .6), (cx + 3, hy - .6)], mix(C[0], P[1], .35)) if co != 'boucle' and not f.get('casque') else None
    return I.contour(.4)
def feuille(f):
    P = Image.new('RGBA', (24 * 9, 36))
    for i, d in enumerate('bhd'):
        for p in range(3): P.paste(perso(f, d, p).image(), ((i * 3 + p) * 24, 0))
    return P
if __name__ == '__main__':
    planche([feuille(f) for f in FICHES.values()], 2, 3).save('/tmp/persos.png')
