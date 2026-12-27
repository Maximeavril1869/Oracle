"""Toucher, doigt gardé posé, dons, sauvegarde et reprise, avec de vrais gestes. usage : python3 tests/e2e/commandes.py"""
import http.server, threading, os
from playwright.sync_api import sync_playwright
RAC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=RAC, **k)
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); c = b.new_context(viewport={'width': 390, 'height': 797}, device_scale_factor=3, service_workers='block', has_touch=True); pg = c.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e) + (e.stack or '')))
    pg.goto('http://127.0.0.1:%d/' % srv.server_address[1]); pg.wait_for_selector('#titre'); pg.click('[data-k=neuf]')
    for _ in range(80):
        if pg.evaluate("Exploration.actif && !Jeu.occupe"): break
        pg.wait_for_timeout(150)
        if pg.is_visible('#dial'): pg.touchscreen.tap(195, 480)
    P = lambda: pg.evaluate("[Exploration.carte.id,Exploration.heros.x,Exploration.heros.y,Exploration.heros.d]")
    def case(x, y): return pg.evaluate("([x,y])=>{const c=document.getElementById('ecran').getBoundingClientRect(),h=Exploration.heros,C=Exploration.carte,W=document.getElementById('ecran').width,H=document.getElementById('ecran').height,T=24,L=C.l*T,M=C.h*T;const vx=L<=W?(L-W)/2:Math.max(0,Math.min(L-W,h.x*T+12-W/2)),vy=M<=H?(M-H)/2:Math.max(0,Math.min(M-H,h.y*T+12-H/2)),z=c.width/W;return[c.left+(x*T+12-vx)*z,c.top+(y*T+12-vy)*z]}", [x, y])
    def tape(x, y): pg.wait_for_timeout(200); pg.touchscreen.tap(*case(x, y))
    cl = c.new_cdp_session(pg); T = lambda t, L: cl.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [{'x': x, 'y': y} for x, y in L]})
    assert not pg.locator('#croix, #bA, #bB').count()
    a = P(); q = case(a[1] - 3, a[2]); T('touchStart', [q]); pg.wait_for_timeout(1300); z = P(); T('touchEnd', []); pg.wait_for_timeout(300); assert z[1] < a[1], ('doigt posé', a, z)
    z = P(); pg.wait_for_timeout(500); assert P() == z, 'il marche encore'; print('doigt gardé posé', a, z)
    tape(6, 4); pg.wait_for_selector('#dial:not([hidden])', timeout=6000); print('toucher un personnage : dialogue', repr(pg.inner_text('#qui')))
    for _ in range(40):
        pg.wait_for_timeout(150)
        if not pg.evaluate("Jeu.occupe"): break
        pg.locator('#dial').dispatch_event('pointerdown')
    assert pg.evaluate("Jeu.G.flags.depart") == 1
    tape(5, 8); pg.wait_for_function("Exploration.carte.id==='kalydra' && !Jeu.occupe", timeout=8000); print('sortie au toucher', P())
    pg.evaluate("(async()=>{Jeu.G.flags.argile=1;Jeu.G.flags.i_salle=1;await Exploration.entre('kalydra',18,7,'h')})()"); pg.wait_for_timeout(500)
    pg.locator('#dons .c-argile').tap(); tape(18, 6); pg.wait_for_timeout(500); assert pg.evaluate("Exploration.etat.o['18,6']") == 'a'
    # garder le doigt au-delà de la motte ne la pousse jamais ; la toucher la pousse d'une case
    T('touchStart', [case(18, 4)]); pg.wait_for_timeout(200); T('touchEnd', []); pg.wait_for_timeout(1500); pg.evaluate("Exploration.entre('kalydra',18,7,'h')"); pg.wait_for_timeout(500); o = pg.evaluate("JSON.stringify(Exploration.etat.o)"); w = case(17, 7); T('touchStart', [w]); T('touchMove', [case(18, 5)]); pg.wait_for_timeout(1200); T('touchEnd', []); pg.wait_for_timeout(300); assert pg.evaluate("JSON.stringify(Exploration.etat.o)") == o, 'poussée involontaire'
    pg.evaluate("Exploration.entre('kalydra',18,7,'h')"); pg.wait_for_timeout(500); tape(18, 6); pg.wait_for_timeout(700); assert pg.evaluate("Exploration.etat.o['18,5']") == 'a', pg.evaluate("JSON.stringify([Exploration.etat.o,Exploration.heros])"); print('motte façonnée, jamais poussée doigt posé, poussée au toucher : porte ouverte', pg.evaluate("Enigme.porteOuverte(Exploration.etat,15,3,Exploration.heros)"))
    pg.click('#bMenu'); pg.click('[data-o=options]'); pg.click('[data-o=sauver]'); pg.click('[data-s="2"]'); pg.click('[data-f]'); pg.wait_for_timeout(300)
    pg.evaluate("Exploration.entre('kalydra',15,8,'b')"); pg.wait_for_timeout(500); pg.locator('#dons .c-argile').tap(); pg.wait_for_timeout(100); tape(16, 8); pg.wait_for_timeout(400); assert pg.evaluate("Exploration.etat.o['16,8']") == 'a'; print('don visé à droite')
    # don visé pendant un pas : il part à la fin du pas
    pg.evaluate("Exploration.entre('kalydra',15,8,'b')"); pg.wait_for_timeout(500); m = pg.evaluate("Exploration.heros.don||0"); pg.evaluate("Exploration.avance('g')"); pg.locator('#dons .c-argile').tap(); pg.touchscreen.tap(*case(P()[1] - 1, P()[2])); pg.wait_for_timeout(800); assert pg.evaluate("Exploration.heros.don") != m and pg.evaluate("Exploration.heros.d") == 'g', 'don perdu pendant le pas'
    pg.screenshot(path='/tmp/oracle6.png')
    pg.reload(); pg.wait_for_selector('#titre'); pg.click('[data-n=auto]'); pg.wait_for_timeout(700); assert P()[0] == 'kalydra'; assert pg.evaluate("Exploration.etat.o['18,5']") == 'a'; print('reprise après fermeture', P())
    # un combat entier aux boutons
    pg.evaluate("window.fini=null;void Bataille.lance(['vipere','vipere'],{}).then(r=>{window.fini=r})"); pg.wait_for_timeout(1800); n = 0
    while pg.evaluate("window.fini") is None and n < 600:
        n += 1
        for s in ('[data-k="1"].large:has-text("reposée")', '#combat .fort', '[data-k=coup]', '.ordres button:has-text("Vipère")'):
            if pg.locator(s).first.is_visible(): pg.locator(s).first.click(); break
        pg.wait_for_timeout(200)
    print('combat aux boutons :', pg.evaluate("window.fini")); assert pg.evaluate("window.fini") == 'gagne'
    print('erreurs', errs); assert not errs; b.close()
