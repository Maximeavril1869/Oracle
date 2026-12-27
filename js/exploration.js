/* Déplacement sur les cartes : dessin, commandes, dons, rencontres. */
var Exploration = (function () {
  'use strict';
  const T = 24, $ = Jeu.$, E = Enigme, DIRS = ['h', 'b', 'g', 'd'], OPP = { h: 'b', b: 'h', g: 'd', d: 'g' };
  const cv = $('ecran'), cx = cv.getContext('2d'); let ech = 2, W = 290, H = 320;
  let C = null, S = null, fond = null, dessus = null, h = { x: 0, y: 0, d: 'b', a: null, p: 0 }, pnj = [], anims = [], parts = [], tenu = null, tenuT = 0, chemin = null, but = null, vise = null, temps = 0, tremble = 0, marche = 0, actif = false, gele = 0, moulinT = 0, pasDepuis = 0, dernier = 0, joueurAuto = null;
  const G = () => Jeu.G, k = (x, y) => x + ',' + y;
  const DUREE = 158;

  /* ---- taille de l'écran : un pixel du jeu = un nombre entier de pixels réels ---- */
  function taille() {
    const s = $('scene'), d = window.devicePixelRatio || 1; ech = Math.max(1, Math.round(32 * d / T * Math.min(1.35, Math.max(1, s.clientWidth / 400)))); W = Math.ceil(s.clientWidth * d / ech); H = Math.ceil(s.clientHeight * d / ech);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } cv.style.width = W * ech / d + 'px'; cv.style.height = H * ech / d + 'px'; cx.imageSmoothingEnabled = false;
  }
  const versCss = v => v * ech / (window.devicePixelRatio || 1);
  /* ---- images ---- */
  const cache = {};
  function image(src) { return cache[src] || (cache[src] = new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete cache[src]; non(new Error(src)); }; i.src = src + '?v=' + APP_VERSION; })); }
  const DESSUS = new Set(Dessus);
  /* ---- entrée dans une carte ---- */
  async function charge(id) {
    const g = G(), im = await Promise.all([image('img/c_' + id + '.png'), DESSUS.has(id) ? image('img/d_' + id + '.png') : null]);
    C = Monde.cartes[id]; [fond, dessus] = im;
    const sv = g.salles[id]; S = E.charge(C); if (sv && (!C.enigme || g.resolu[id])) { S = E.copie(sv); }
    if (g.resolu[id]) S.resolu = true; if (!C.enigme) g.salles[id] = S;
    anims = []; parts = []; chemin = but = vise = null; h.a = null; placePnj(); barrieres(); maj(); Son.musique(C.musique);
  }
  function barrieres() { S.z = C.barrieres ? Jeu.cond(C.barrieres.Z) : false; }
  function placePnj() { pnj = (C.pnj || []).filter(p => Jeu.cond(p.si)).map(p => ({ p, x: p.x, y: p.y, d: p.d, a: null, t: Math.random() * 3000 })); }
  function face(id, chiffre) {          // case devant la sortie
    const c = Monde.cartes[id]; let L = []; c.plan.forEach((l, y) => { for (let x = 0; x < l.length; x++) if (l[x] === chiffre) L.push([x, y]); });
    if (!L.length) { const [x, y] = c.but || [1, 1]; return [x, y, 'b']; }
    const t = E.charge(c); t.z = true; t.resolu = true;
    for (const [x, y] of L) for (const d of ['b', 'h', 'd', 'g']) { const X = x + E.DIR[d][0], Y = y + E.DIR[d][1], z = E.terr(t, X, Y); if (Y >= 0 && Y < c.h && X >= 0 && X < c.l && !(z >= '1' && z <= '9') && !E.mur(t, X, Y)) return [X, Y, d]; }
    const [x, y] = L[0]; return [x, y, y === 0 ? 'b' : 'h'];       // le passage est gardé : on reste sur le seuil
  }
  async function entre(id, a, b, d) {
    const g = G(); if (b === undefined) [a, b, d] = face(id, a); if (id !== g.pos.c) g.avant = g.pos.c;
    await charge(id); h.x = a; h.y = b; h.d = d || 'b'; note(); Jeu.sauve('auto'); if (C.type !== 'int') banniere(C.nom); $('lieu').textContent = C.nom; pasDepuis = 0;
    if (C.besoin && !Jeu.cond(C.besoin)) { setTimeout(async () => { Jeu.verrou(1); await Jeu.dit(null, 'Il manque encore un don à ton équipe pour venir à bout de cette grotte. Mieux vaut revenir plus tard.'); Jeu.verrou(-1); }, 500); }
    else if (C.intro && !g.flags['i_' + C.intro[0]]) { g.flags['i_' + C.intro[0]] = 1; const t = C.intro[1]; setTimeout(async () => { Jeu.verrou(1); await Jeu.dit(null, t); Jeu.verrou(-1); }, 500); }
  }
  function note() { G().pos = { c: C.id, x: h.x, y: h.y, d: h.d }; }
  let bT; function banniere(t) { const b = $('banniere'); b.hidden = true; void b.offsetWidth; b.textContent = t; b.hidden = false; clearTimeout(bT); bT = setTimeout(() => { b.hidden = true; }, 2200); }

  /* ---- obstacles ---- */
  const chose = (x, y) => (C.choses || []).find(c => c.x === x && c.y === y);
  const coffre = (x, y) => (C.coffres || []).find(c => c.x === x && c.y === y);
  const quelquun = (x, y) => pnj.find(p => p.x === x && p.y === y || p.a && p.a.x === x && p.a.y === y);
  const decor = (x, y) => (C.decors || []).find(q => Jeu.cond(q.si) && Math.abs(x - q.x) <= 1 && y <= q.y && y >= q.y - 1);
  const occupe = (x, y) => !!(quelquun(x, y) || coffre(x, y) || decor(x, y) || y < 0 || x < 0 || y >= C.h || x >= C.l);
  const libre = (x, y, de) => !occupe(x, y) && !S.o[k(x, y)] && !E.mur(S, x, y, de || h);

  /* ---- un pas ---- */
  function avance(d) {
    h.d = d; const z = E.terr(S, h.x, h.y), Y = h.y + E.DIR[d][1]; if (z >= '1' && z <= '9' && (Y < 0 || Y >= C.h)) { arrive(); return true; }
    const av = { x: h.x, y: h.y }, r = E.pas(S, h, d, occupe);
    if (r.pousse) { const q = r.pousse; Son.joue('pousse'); mobile(q.obj, q.de, [q.x, q.y], DUREE, q.effet); h.pousse = temps; }
    if (r.bouge) { h.a = { x: av.x, y: av.y, t: temps }; marche++; if (marche % 2) Son.joue('pas'); setTimeout(() => arrive(), 0); return true; }
    if (r.pousse) { gele = temps + DUREE; plaques(); return true; }
    if (!h.bute || temps - h.bute > 420) { h.bute = temps; Son.joue('bute'); } return false;
  }
  let etatPortes = '';
  function plaques() { const e = signature(); if (e !== etatPortes) { if (etatPortes.split('|')[0] !== e.split('|')[0]) Son.joue('plaque'); if (etatPortes.split('|')[1] !== e.split('|')[1]) setTimeout(() => Son.joue('porte'), 140); etatPortes = e; } }
  function signature() { let a = '', b = ''; S.t.forEach((l, y) => l.forEach((c, x) => { if ('pqr'.includes(c)) a += S.o[k(x, y)] || h.x === x && h.y === y ? 1 : 0; if (E.estPorte(c)) b += E.porteOuverte(S, x, y, h) ? 1 : 0; })); return a + '|' + b; }
  async function arrive() {
    plaques(); note(); const g = G(), c = E.terr(S, h.x, h.y); if (joueurAuto) return;
    if (g.encens > 0 && --g.encens === 0) annonce('L’encens est consumé.');
    if (C.enigme && !g.resolu[C.id] && (C.but ? h.x === C.but[0] && h.y === C.but[1] : c === '2')) { g.resolu[C.id] = 1; S.resolu = true; g.salles[C.id] = S; Son.joue('enigme'); if (C.xp) { Jeu.verrou(1); chemin = null; await finPas(); await Jeu.joue([['recit', 'Énigme résolue !'], ['xp', C.xp]]); Jeu.verrou(-1); } }
    if (c >= '1' && c <= '9' && C.sorties[c]) { Jeu.verrou(1); chemin = null; await finPas(); const s = C.sorties[c]; Son.joue(C.type === 'int' || Monde.cartes[s[0]].type === 'int' ? 'porte' : 'pas'); await Jeu.fondu(() => entre(s[0], s[1])); Jeu.verrou(-1); return; }
    const D = (C.declics || []).find(z => Jeu.cond(z.si) && h.x >= z.x && h.x < z.x + z.l && h.y >= z.y && h.y < z.y + z.h);
    if (D) { chemin = null; Jeu.verrou(1); await finPas(); h.d = 'h'; await Jeu.joue(D.script); Jeu.verrou(-1); placePnj(); barrieres(); return; }
    rencontre();
  }
  const finPas = () => Jeu.attends(DUREE);
  async function rencontre() {
    const R = C.rencontres, g = G(); if (!R || g.encens > 0 || Jeu.occupe) return; pasDepuis++; if (pasDepuis < 7) return;
    const n = g.combats[C.id] || 0, f = n >= 12 ? .2 : n >= 6 ? .5 : 1; if (Math.random() > f / R.taux * 1.3) return;
    pasDepuis = 0; const niv = g.eq[0].niv, L = R.groupes.filter(q => (q[2] || 0) <= niv); let t = L.reduce((a, q) => a + q[1], 0) * Math.random(), q = L[0]; for (const z of L) { t -= z[1]; if (t <= 0) { q = z; break; } }
    Jeu.verrou(1); chemin = null; tenu = null; await finPas(); g.combats[C.id] = n + 1; await Bataille.lance(q[0].split(','), {}); Jeu.verrou(-1); Jeu.sauve('auto');
  }

  /* ---- agir devant soi ---- */
  async function agit() {
    if (Jeu.presse() || Jeu.occupe || h.a || !actif) return;
    let x = h.x + E.DIR[h.d][0], y = h.y + E.DIR[h.d][1], p = quelquun(x, y);
    if (!p && !libre(x, y)) { const q = quelquun(x + E.DIR[h.d][0], y + E.DIR[h.d][1]); if (q && q.p.auComptoir) p = q; }
    const D = decor(x, y), o = chose(x, y) || coffre(x, y) || p; if (!o) { if (D) { const z = (C.declics || []).find(q => Jeu.cond(q.si)); if (z) { Jeu.verrou(1); await Jeu.joue(z.script); Jeu.verrou(-1); placePnj(); barrieres(); } } return; }
    Jeu.verrou(1); chemin = null;
    try {
      if (p) { if (!p.a) p.d = OPP[h.d]; const s = p.p.dire.find(z => Jeu.cond(z[0])); if (s) await Jeu.joue(s[1]); }
      else if (chose(x, y)) { const s = o.dire.find(z => Jeu.cond(z[0])); if (s) await Jeu.joue(s[1]); }
      else { const id = C.id + ':' + o.x + ',' + o.y; if (!G().coffres[id]) { G().coffres[id] = 1; await Jeu.joue([['donne', o.o, o.n]]); } else await Jeu.dit(null, 'Le coffre est vide.'); }
    } finally { Jeu.verrou(-1); placePnj(); if (S) barrieres(); maj(); }
  }

  /* ---- dons ---- */
  const COUL = { argile: ['#8a4a30', '#c4704a', '#e8a070'], onde: ['#3f7fd0', '#7cc0f0', '#e0f6ff'], souffle: ['#8fd0a8', '#d0f0d8', '#ffffff'], braise: ['#d8402a', '#ff9a3a', '#ffe08a'] };
  const QUI = { argile: 'nikias', onde: 'myrto', souffle: 'dorion', braise: 'xanthe' };
  function dispo(d) { return d === 'argile' ? !!G().flags.argile : G().eq.some(q => q.id === QUI[d]); }
  function don(d, dir) {
    if (Jeu.occupe && !joueurAuto || h.a || temps < gele || !dispo(d) && !joueurAuto) return false;
    if (dir) h.d = dir; const r = E.DONS[d](S, h, h.d, occupe), [dx, dy] = E.DIR[h.d], c = COUL[d]; gele = temps + 300; h.don = temps; h.donC = c[1];
    Son.joue(r.effet || d !== 'argile' ? d : 'rate');
    if (d === 'argile') {
      if (r.effet) nuage(r.x, r.y, c, 16); else { nuage(h.x + dx * .6, h.y + dy * .6, c, 4); annonce(r.rate === 'vide' ? (C.argile ? 'Tu n’as plus d’argile ici. Reprends une motte crue.' : 'Pas d’argile à puiser ici.') : r.rate === 'sol' ? 'L’argile ne prend pas sur ce sol.' : 'Il y a déjà quelque chose ici.'); }
    } else {
      const n = r.n || 5; for (let i = 0; i < n * 9; i++) { const t = i / 9; parts.push({ x: (h.x + .5 + dx * (.4 + t)) * T + (Math.random() - .5) * (d === 'souffle' ? 16 : 8), y: (h.y + .4 + dy * (.4 + t)) * T + (Math.random() - .5) * (d === 'souffle' ? 14 : 8), vx: dx * (d === 'souffle' ? .09 : .02) + (Math.random() - .5) * .02, vy: dy * (d === 'souffle' ? .09 : .02) + (d === 'braise' ? -.03 : d === 'onde' ? .01 : 0), v: 260 + Math.random() * 200, n: temps + t * 28, c: c[Math.floor(Math.random() * 3)], l: d === 'souffle' ? 3 : 2 }); }
      if (r.effet) {
        const fin = temps + n * 28;
        if (r.effet === 'glisse') { mobile('a', [r.x, r.y], r.vers, Math.max(120, 62 * (Math.abs(r.vers[0] - r.x) + Math.abs(r.vers[1] - r.y))), r.fin && r.fin.effet); gele = temps + 420; }
        else { nuage(r.x, r.y, r.effet === 'eteint' ? ['#8a8aa0', '#c0c0d0', '#e8e8f0'] : r.effet === 'pousse' ? ['#4a8a3a', '#8ac05a', '#c0e08a'] : c, 14, fin); setTimeout(() => Son.joue(r.effet === 'dissout' ? 'argile' : 'effet'), 120); }
        if (r.effet === 'tourne') moulinT = temps;
      }
    }
    plaques(); maj(); return !!r.effet;
  }
  function mobile(o, de, vers, dur, effet) { anims = anims.filter(a => a.k !== k(vers[0], vers[1])); anims.push({ o, de, vers, t: temps, dur, effet, k: k(vers[0], vers[1]) }); }
  function nuage(x, y, c, n, quand = temps) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = .02 + Math.random() * .05; parts.push({ x: (x + .5) * T + Math.cos(a) * 5, y: (y + .5) * T + Math.sin(a) * 5, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .02, v: 300 + Math.random() * 250, n: quand, c: c[i % c.length], l: 2 + (i % 2) }); } }
  let aT; function annonce(t) { const m = $('message'); m.textContent = t; m.hidden = false; clearTimeout(aT); aT = setTimeout(() => { if (!Bataille.enCours) m.hidden = true; }, 1900); }

  /* ---- toucher : aller, parler, pousser ---- */
  function trouve(tx, ty) {
    const cible = libre(tx, ty) || E.estPorte(E.terr(S, tx, ty)) ? null : [tx, ty], vu = { [k(h.x, h.y)]: null }, f = [[h.x, h.y]]; let fin = null, mieux = 1e9;
    while (f.length) { const [x, y] = f.shift(), di = Math.abs(x - tx) + Math.abs(y - ty); if (cible ? di === 1 : di === 0) { fin = [x, y]; break; } if (!cible && di < mieux) mieux = di;
      const t = E.terr(S, x, y); if (t >= '1' && t <= '9' && !(x === h.x && y === h.y)) continue;
      for (const d of DIRS) { const X = x + E.DIR[d][0], Y = y + E.DIR[d][1], q = k(X, Y); if (q in vu || !libre(X, Y, { x, y })) continue; vu[q] = [x, y, d]; f.push([X, Y]); } }
    if (!fin) return null; const L = []; let c = k(fin[0], fin[1]); while (vu[c]) { L.unshift(vu[c][2]); c = k(vu[c][0], vu[c][1]); } return { L, cible };
  }
  const dirVers = (x, y) => { const dx = x - h.x, dy = y - h.y; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'd' : 'g') : (dy > 0 ? 'b' : 'h'); };
  function touche(x, y) {
    if (vise) { if (h.a || temps < gele) { but = [x, y]; return; } const d = vise; vise = null; maj(); if (x !== h.x || y !== h.y) don(d, dirVers(x, y)); return; }
    if (h.a) { but = [x, y]; chemin = chemin ? [] : null; return; }
    if (x === h.x && y === h.y) { agit(); return; }
    if (Math.abs(x - h.x) + Math.abs(y - h.y) === 1 && !libre(x, y)) { h.d = dirVers(x, y); if (S.o[k(x, y)]) avance(h.d); else agit(); return; }
    let r = trouve(x, y); if (!r && E.terr(S, x, y) === '#') for (const [i, j] of [[0, 1], [0, 2], [0, -1]]) if (libre(x + i, y + j)) { r = trouve(x + i, y + j); break; }
    if (!r) { Son.joue('bute'); return; } chemin = r.L; chemin.cible = r.cible; repere = { x, y, t: temps };
    if (!chemin.length && r.cible) { h.d = dirVers(...r.cible); chemin = null; }
  }
  let repere = null;

  /* ---- boucle ---- */
  function tic(ms) {
    requestAnimationFrame(tic); const dt = Math.min(60, ms - (dernier || ms)); dernier = ms; temps += dt * (window.VITESSE || 1); if (Bataille.enCours) { Bataille.dessine(cx, W, H, temps, dt); return; } if (!C || !S || !actif) return;
    G().temps += dt; if (h.a && temps - h.a.t >= DUREE) h.a = null;
    for (const p of pnj) { if (p.a && temps - p.a.t > 380) p.a = null; if (p.p.bouge && !p.a && !Jeu.occupe && temps > p.t) { p.t = temps + 1300 + Math.random() * 2200; const d = DIRS[Math.floor(Math.random() * 4)], X = p.x + E.DIR[d][0], Y = p.y + E.DIR[d][1]; p.d = d; if (Math.abs(X - p.p.x) < 3 && Math.abs(Y - p.p.y) < 3 && libre(X, Y) && !(X === h.x && Y === h.y) && E.terr(S, X, Y) === '.') { p.a = { x: p.x, y: p.y, t: temps }; p.x = X; p.y = Y; } } }
    if (doigt) { if (Jeu.occupe) doigt = null; else if (!doigt.va && performance.now() - doigt.t > 280) doigt.va = true; }
    if (vise && but && !h.a && temps >= gele && !Jeu.occupe) { const b = but; but = null; touche(b[0], b[1]); }
    if (!h.a && temps >= gele && !Jeu.occupe && !vise) {
      if (doigt && doigt.va) { chemin = but = null; suit(); }
      else if (tenu) { chemin = null; if (tenu !== h.d && !marcheur) { h.d = tenu; tenuT = temps; } if (marcheur || temps - tenuT > 85) { marcheur = true; avance(tenu); } }
      else { marcheur = false; if (but) { const b = but; but = null; touche(b[0], b[1]); } else if (chemin) { if (chemin.length) { const d = chemin.shift(), c = chemin; if (!libre(h.x + E.DIR[d][0], h.y + E.DIR[d][1])) chemin = null; else { avance(d); if (chemin) chemin.cible = c.cible; } } else { const c = chemin.cible; chemin = null; if (c) { h.d = dirVers(...c); if (!S.o[k(...c)]) agit(); } } } }
    }
    dessine();
  }
  let marcheur = false;
  const spr = (n, x, y) => { const a = Atlas.objets[n]; cx.drawImage(Images.objets, a[0], a[1], a[2], a[3], Math.round(x + T / 2 - a[2] / 2), Math.round(y + T - a[3]), a[2], a[3]); };
  const COL = { b: 0, h: 3, d: 6, g: 6 };
  function perso(f, d, p, x, y, al) { const a = Atlas.persos[f]; if (!a) return; const sx = a[0] + (COL[d] + p) * T; x = Math.round(x); y = Math.round(y - 14); if (al) cx.globalAlpha = al; if (d === 'g') { cx.save(); cx.translate(x + T, y); cx.scale(-1, 1); cx.drawImage(Images.persos, sx, a[1], T, 36, 0, 0, T, 36); cx.restore(); } else cx.drawImage(Images.persos, sx, a[1], T, 36, x, y, T, 36); if (al) cx.globalAlpha = 1; }
  const ombre = (x, y, r) => { cx.fillStyle = 'rgba(20,14,40,.32)'; cx.beginPath(); cx.ellipse(Math.round(x + T / 2), Math.round(y + T - 3), r || 8, 3.4, 0, 0, 7); cx.fill(); };
  const lerp = (a, b, t) => a + (b - a) * t;
  let voile = null;
  function dessine() {
    const t = h.a ? Math.min(1, (temps - h.a.t) / DUREE) : 1, px = (h.a ? lerp(h.a.x, h.x, t) : h.x) * T, py = (h.a ? lerp(h.a.y, h.y, t) : h.y) * T, L = C.l * T, Hh = C.h * T;
    let vx = L <= W ? (L - W) / 2 : Math.max(0, Math.min(L - W, px + T / 2 - W / 2)), vy = Hh <= H ? (Hh - H) / 2 : Math.max(0, Math.min(Hh - H, py + T / 2 - H / 2)); vx = Math.round(vx); vy = Math.round(vy);
    if (temps < tremble) { vx += Math.round(Math.sin(temps * .07) * 3); vy += Math.round(Math.cos(temps * .09) * 2); } vue.x = vx; vue.y = vy;
    cx.fillStyle = C.type === 'laby' ? '#140c1e' : C.type === 'antre' ? '#0f1220' : C.type === 'temple' ? '#2a2446' : '#2c1c24'; cx.fillRect(0, 0, W, H); cx.save(); cx.translate(-vx, -vy); cx.drawImage(fond, 0, 0);
    const x0 = Math.max(0, Math.floor(vx / T) - 1), x1 = Math.min(C.l - 1, Math.ceil((vx + W) / T) + 1), y0 = Math.max(0, Math.floor(vy / T) - 1), y1 = Math.min(C.h - 1, Math.ceil((vy + H) / T) + 2), D = [], im = Math.floor(temps / 130) % 3, lum = [];
    const cache_ = {}; anims = anims.filter(a => temps - a.t < a.dur || (a.effet && nuage(a.vers[0], a.vers[1], a.effet === 'cuit' ? COUL.braise : a.effet === 'comble' ? COUL.argile : COUL.onde, 14), a.effet && Son.joue(a.effet === 'cuit' ? 'braise' : a.effet === 'comble' ? 'comble' : a.effet === 'gue' ? 'comble' : 'onde'), false)); anims.forEach(a => { cache_[a.k] = a; });
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const c = S.t[y][x], X = x * T, Y = y * T, q = k(x, y), o = S.o[q], an = cache_[q];
      if (c === '~' || C.sol[y][x] === '~') { const f = (temps / 1500 + (x * 7 + y * 13) % 10 / 10 * 3) % 3; if (f < .8 && c === '~') { cx.fillStyle = 'rgba(214,240,255,' + (.55 * Math.sin(f / .8 * 3.14)).toFixed(2) + ')'; const w = 4 + (x * 5 + y * 3) % 6; cx.fillRect(X + (x * 11 + y * 5) % 14, Y + (x * 3 + y * 7) % 18 + Math.round(f * 2), w, 1); } }
      if (c === '=' && !(C.sol[y][x] === '%') && !(an && an.effet)) spr('gue0', X, Y);
      if ('pqr'.includes(c)) spr('p' + c + (o && !an || h.x === x && h.y === y && !h.a ? 1 : 0), X, Y);
      if (c === '|') D.push([Y - 8, () => spr('vigne1', X, Y)]); if (c === 'v') D.push([Y, () => spr('vigne0', X, Y)]);
      if (c === 'R') D.push([Y, () => spr('ronces0', X, Y)]);
      if (c === '^') { D.push([Y, () => spr('jet' + (im + x) % 3, X, Y)]); lum.push([X + 12, Y + 8, 46, '255,140,50']); }
      if ('tTuU'.includes(c)) { const on = S.feu[q]; D.push([Y, () => { ombre(X, Y); spr(('Tu'.includes(c) ? 'lune' : 'torche') + (on ? 1 + (im + x) % 3 : 0), X, Y); }]); if (on) lum.push([X + 12, Y - 4, 60, '255,160,70']); }
      if (c === 'm') { const r = temps - moulinT < 900; D.push([Y, () => spr('moulin' + ((S.moulin ? 3 : 0) + (r || S.moulin ? Math.floor(temps / (r ? 60 : 200)) % 3 : 0)), X, Y)]); }
      if (E.estPorte(c) && !E.porteOuverte(S, x, y, h)) D.push([Y, () => spr('p' + c + 0, X, Y)]);
      if (c === 'Z' && !S.z) D.push([Y, () => spr('barriere0', X, Y)]);
      if (o && !an) D.push([Y, () => objet(o, X, Y)]);
    }
    anims.forEach(a => { const u = Math.min(1, (temps - a.t) / a.dur), X = lerp(a.de[0], a.vers[0], u) * T, Y = lerp(a.de[1], a.vers[1], u) * T; D.push([Y, () => objet(a.o, X, Y)]); });
    (C.coffres || []).forEach(c => { const X = c.x * T, Y = c.y * T; D.push([Y, () => { ombre(X, Y, 11); spr('coffre' + (G().coffres[C.id + ':' + c.x + ',' + c.y] ? 1 : 0), X, Y); }]); });
    (C.choses || []).forEach(c => { if (C.autel) { D.push([c.y * T, () => spr('autel' + (G().flags[C.autel] ? 1 : 0), c.x * T, c.y * T)]); lum.push([c.x * T + 12, c.y * T, 60, '255,170,90']); } });
    (C.decors || []).forEach(q => { if (!Jeu.cond(q.si)) return; const a = Atlas.monstres[q.img], X = q.x * T + 12 - a[2] / 2, b = Math.sin(temps / 620) * 1.6; lum.push([q.x * T + 12, q.y * T - 34, 118, q.img === 'echo' ? '120,170,255' : '220,150,90']); D.push([q.y * T, () => { cx.fillStyle = 'rgba(12,8,30,.4)'; cx.beginPath(); cx.ellipse(q.x * T + 12, (q.y + 1) * T - 4, a[2] * .42, 11, 0, 0, 7); cx.fill(); cx.drawImage(Images.monstres, a[0], a[1], a[2], a[3], Math.round(X), Math.round((q.y + 1) * T - a[3] - b), a[2], Math.round(a[3] + b)); }]); });
    pnj.forEach(p => { const u = p.a ? Math.min(1, (temps - p.a.t) / 380) : 1, X = (p.a ? lerp(p.a.x, p.x, u) : p.x) * T, Y = (p.a ? lerp(p.a.y, p.y, u) : p.y) * T; D.push([Y, () => { ombre(X, Y); perso(p.p.f, p.d, p.a ? 1 + Math.floor(u * 2) % 2 : 0, X, Y); }]); });
    D.push([py + .5, () => { ombre(px, py); const pas = h.a ? (t < .5 ? 1 + marche % 2 : 0) : temps - (h.pousse || -999) < 140 ? 1 : 0, f = temps - (h.don || -999); if (f < 300) { cx.strokeStyle = h.donC; cx.lineWidth = 2; cx.globalAlpha = 1 - f / 300; cx.beginPath(); cx.ellipse(px + 12, py + 10, 6 + f * .06, 4 + f * .045, 0, 0, 7); cx.stroke(); cx.globalAlpha = 1; } perso('nikias', h.d, pas, px, py); }]);
    D.sort((a, b) => a[0] - b[0]).forEach(z => z[1]());
    if (dessus) cx.drawImage(dessus, 0, 0);
    if (C.type === 'antre' || C.type === 'laby') {
      (C.sol || []).forEach(() => 0);
      if (!voile || voile.width !== W || voile.height !== H) { voile = document.createElement('canvas'); voile.width = W; voile.height = H; }
      const v = voile.getContext('2d'); v.globalCompositeOperation = 'source-over'; v.clearRect(0, 0, W, H); v.fillStyle = C.enigme ? 'rgba(8,6,24,.3)' : 'rgba(8,6,24,.62)'; v.fillRect(0, 0, W, H); v.globalCompositeOperation = 'destination-out';
      for (const [a, b, r] of [[px + 12, py + 6, C.enigme ? 190 : 120], ...lum]) { const g = v.createRadialGradient(a - vx, b - vy, 4, a - vx, b - vy, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.45, 'rgba(0,0,0,.72)'); g.addColorStop(1, 'rgba(0,0,0,0)'); v.fillStyle = g; v.fillRect(a - vx - r, b - vy - r, 2 * r, 2 * r); } cx.drawImage(voile, vx, vy);
    }
    if (lum.length) { cx.globalCompositeOperation = 'lighter'; lum.forEach(([a, b, r, c]) => { r *= .8 + .03 * Math.sin(temps * .013 + a); const g = cx.createRadialGradient(a, b, 2, a, b, r); g.addColorStop(0, 'rgba(' + c + ',.26)'); g.addColorStop(1, 'rgba(' + c + ',0)'); cx.fillStyle = g; cx.fillRect(a - r, b - r, 2 * r, 2 * r); }); cx.globalCompositeOperation = 'source-over'; }
    particules(cx);
    if (repere && temps - repere.t < 420 && chemin) { const a = 1 - (temps - repere.t) / 420; cx.strokeStyle = 'rgba(255,240,200,' + a.toFixed(2) + ')'; cx.lineWidth = 1; cx.strokeRect(repere.x * T + 3.5, repere.y * T + 3.5, 17, 17); }
    if (vise) for (const d of DIRS) { const X = px + 12 + E.DIR[d][0] * 23, Y = py + 12 + E.DIR[d][1] * 23, b = 2 * Math.sin(temps / 120); cx.fillStyle = COUL[vise][1]; cx.strokeStyle = '#1a1030'; cx.beginPath(); const [u, w] = E.DIR[d]; cx.moveTo(X + u * (8 + b), Y + w * (8 + b)); cx.lineTo(X - w * 7 - u * 3, Y - u * 7 - w * 3); cx.lineTo(X + w * 7 - u * 3, Y + u * 7 - w * 3); cx.closePath(); cx.fill(); cx.stroke(); }
    cx.restore();
  }
  function objet(o, X, Y) { ombre(X, Y, 10); spr(o === 'b' ? 'bloc0' : o === 'a' ? 'motte0' : 'cuite0', X, Y - 2); }
  const vue = { x: 0, y: 0 };
  function particules(c) { parts = parts.filter(p => temps - p.n < p.v); for (const p of parts) { const a = temps - p.n; if (a < 0) continue; c.globalAlpha = Math.min(1, 1.6 * (1 - a / p.v)); c.fillStyle = p.c; c.fillRect(Math.round(p.x + p.vx * a), Math.round(p.y + p.vy * a), p.l, p.l); } c.globalAlpha = 1; }

  /* ---- commandes ---- */
  function tient(d) { if (d === tenu) return; tenu = d; tenuT = temps; if (!d) marcheur = false; }
  /* case (à virgule) sous un point de l'écran */
  function sous(X, Y) { const r = cv.getBoundingClientRect(), z = r.width / W; return [((X - r.left) / z + vue.x) / T, ((Y - r.top) / z + vue.y) / T]; }
  /* doigt gardé posé : on marche vers lui, sans jamais pousser un bloc ni agir */
  let doigt = null; const lache = () => { doigt = null; };
  function suit() {
    const [fx, fy] = sous(doigt.x, doigt.y), dx = fx - h.x - .5, dy = fy - h.y - .5, A = Math.abs(dx), B = Math.abs(dy); if (Math.max(A, B) < .6) return;
    const H = dx > 0 ? 'd' : 'g', V = dy > 0 ? 'b' : 'h', horiz = h.d === H ? A > B * .6 : h.d === V ? A * .6 > B : A > B, L = horiz ? [[H, A], [V, B]] : [[V, B], [H, A]];
    for (const [d, n] of L) { if (n < .6) continue; const X = h.x + E.DIR[d][0], Y = h.y + E.DIR[d][1], z = E.terr(S, h.x, h.y); if (libre(X, Y) || z >= '1' && z <= '9' && (Y < 0 || Y >= C.h)) { avance(d); return; } }
    h.d = L[0][0];
  }
  function branche() {
    cv.addEventListener('pointerdown', e => {
      if (Bataille.enCours) { Bataille.touche(e); return; } if (Jeu.presse() || Jeu.occupe || !actif || doigt) return; e.preventDefault(); const [a, b] = sous(e.clientX, e.clientY).map(Math.floor), visait = vise; touche(a, b);
      if (!visait && (chemin || but)) { doigt = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), va: false }; try { cv.setPointerCapture(e.pointerId); } catch (z) { /* rien */ } }
    });
    cv.addEventListener('pointermove', e => { if (doigt && e.pointerId === doigt.id) { doigt.x = e.clientX; doigt.y = e.clientY; if (Math.hypot(doigt.x - doigt.x0, doigt.y - doigt.y0) > 16) doigt.va = true; } });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => cv.addEventListener(t, e => { if (doigt && e.pointerId === doigt.id) lache(); })); addEventListener('blur', lache); document.addEventListener('visibilitychange', lache);
    $('dial').addEventListener('pointerdown', e => { e.preventDefault(); Jeu.presse(); });
    const TO = { ArrowUp: 'h', ArrowDown: 'b', ArrowLeft: 'g', ArrowRight: 'd' };
    addEventListener('keydown', e => { if (!$('plein').hidden || Bataille.enCours && !Jeu.presse()) return; if (TO[e.key] && vise) { e.preventDefault(); const [u, w] = E.DIR[TO[e.key]]; touche(h.x + u, h.y + w); } else if (TO[e.key]) { e.preventDefault(); tient(TO[e.key]); } else if (e.repeat) return; else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); agit(); } else if (e.key === 'Escape') { if (!Jeu.occupe && actif) Menus.ouvre(); } else if ('1234'.includes(e.key)) utilise(['argile', 'onde', 'souffle', 'braise'][+e.key - 1]); });
    addEventListener('keyup', e => { if (TO[e.key] === tenu) tient(null); });
  }
  function utilise(d) { if (!dispo(d) || Jeu.occupe) return; chemin = but = null; vise = vise === d ? null : d; if (vise) annonce('Touche une direction.'); maj(); }
  const NOMD = { argile: 'Argile', onde: 'Onde', souffle: 'Souffle', braise: 'Braise' };
  function maj() {
    const g = G(); if (!g) return; $('bourse').textContent = g.or + ' dr.'; const z = $('dons'); z.innerHTML = '';
    if (!S || !C) return; for (const d of ['argile', 'onde', 'souffle', 'braise']) { if (!dispo(d)) continue; const b = document.createElement('button'); b.type = 'button'; b.className = 'c-' + d + (vise === d ? ' arme' : ''); b.textContent = NOMD[d]; if (d === 'argile') { const s = document.createElement('small'); s.textContent = S.q; b.append(s); } b.addEventListener('pointerdown', e => { e.preventDefault(); utilise(d); }); z.append(b); }
    $('commandes').hidden = !z.children.length;
  }
  function mode() { vise = null; setTimeout(taille, 0); }

  /* ---- vision de l'Oracle : le jeu rejoue lui-même les premiers gestes ---- */
  const repos = async () => { do await Jeu.attends(30); while (h.a || temps < gele); };
  async function vision(gestes) {
    Jeu.verrou(1); joueurAuto = true;
    try {
      recommence(false); await Jeu.attends(500);
      for (const [a, x, y, d] of gestes) {
        const r = trouve(x, y); if (!r) break; for (const q of r.L) { avance(q); await repos(); }
        h.d = d; await Jeu.attends(200); await repos(); if (a === 'P') avance(d); else don({ A: 'argile', O: 'onde', S: 'souffle', B: 'braise' }[a], d); await Jeu.attends(560);
      }
    } finally { joueurAuto = null; Jeu.verrou(-1); note(); }
  }
  function recommence(effet = true) { const [x, y, d] = face(C.id, '1'); const res = G().resolu[C.id]; S = E.charge(C); S.resolu = !!res; if (!C.enigme || res) G().salles[C.id] = S; if (C.enigme) { h.x = x; h.y = y; h.d = d; } else if (E.mur(S, h.x, h.y) || S.o[k(h.x, h.y)]) { h.x = x; h.y = y; } h.a = null; anims = []; barrieres(); note(); maj(); etatPortes = signature(); if (effet) Son.joue('argile'); }
  async function reprendPartie() { const p = G().pos; actif = false; await charge(p.c); h.x = p.x; h.y = p.y; h.d = p.d; $('lieu').textContent = C.nom; actif = true; }
  return { taille, entre, charge, reprendPartie, agit, don, maj, mode, branche, tic, annonce, vision, recommence, image, versCss, face, trouve, avance, secoue(ms) { tremble = temps + ms; }, get carte() { return C; }, get etat() { return S; }, get heros() { return h; }, get actif() { return actif; }, set actif(v) { actif = v; if (v) dernier = 0; }, get ech() { return ech; }, COUL, get temps() { return temps; } };
})();
