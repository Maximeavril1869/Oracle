/* Écran de combat : mise en scène des événements calculés par combat.js. */
var Bataille = (function () {
  'use strict';
  const $ = Jeu.$, X = Exploration, pause = ms => Jeu.attends(Jeu.R.rapide ? ms * .5 : ms); let B = null, enCours = false, opt = {}, fond = null, ordres = {}, qui = -1, resoud = null, visee = null, fx = [], parts = [], dieu = null, temps = 0, W = 1, H = 1, anim = {}, sombre = 0, eti = {}, auto = false, invite = '';
  const G = () => Jeu.G, ref = u => u.camp + u.i, unite = r => (r[0] === 'e' ? B.E : B.H)[+r.slice(1)];
  const ELEM = { argile: 'Argile', onde: 'Onde', souffle: 'Souffle', braise: 'Braise' };
  /* dons craints (> 1) et dons auxquels il résiste (< 1) */
  const affin = s => { const e = Object.entries(s.el || {}); return { craint: e.filter(z => z[1] > 1).map(z => z[0]), resiste: e.filter(z => z[1] < 1).map(z => z[0]) }; };
  const puces = s => { const a = affin(s), p = (el, signe, cl) => '<em class="aff ' + cl + '" style="--c:' + X.COUL[el][1] + '">' + signe + ELEM[el] + '</em>'; return a.craint.map(el => p(el, '+', 'faible')).join('') + a.resiste.map(el => p(el, '−', 'resiste')).join(''); };
  /* bandeau « ordre du tour » ; se garder fait passer en tête */
  function frise(actif) {
    const z = $('ordreTour'); if (!B || !B.liste) { z.hidden = true; return; }
    const g = r => r[0] === 'h' && ordres[+r.slice(1)] && ordres[+r.slice(1)].type === 'defend' ? 1 : 0;
    const L = B.liste.slice().sort((a, b) => g(b) - g(a)).filter(r => v(unite(r)).pv > 0);
    z.hidden = false; z.innerHTML = '<span class="t">Tour</span>' + L.map(r => { const u = unite(r); return '<span class="' + (u.camp === 'h' ? 'ami' : 'ennemi') + (r === actif ? ' joue' : '') + (v(u).etats.gele || v(u).etats.sommeil ? ' inerte' : '') + '">' + u.nom + '</span>'; }).join('');
  }
  /* ce qui est affiché pendant qu'un tour se rejoue : l'état à cet instant, pas le résultat final */
  let vue = null; const v = u => (vue && vue[ref(u)]) || u;
  const ETATS = { boue: 'boue', trempe: 'trempé', gele: 'gelé', cuite: 'cuit', poussiere: 'aveuglé', poison: 'poison', sommeil: 'dort', garde: 'rempart', defend: 'garde', vif: 'vif', ardeur: 'ardeur', egide: 'égide' };
  async function lance(groupe, o) {
    opt = o; const g = G(), av = Son.enCours; let r; Son.joue('rencontre'); $('noir').className = 'eclair'; await Jeu.attends(60); $('noir').className = ''; await Jeu.attends(120); $('noir').className = 'oui'; await Jeu.attends(240);
    const C = X.carte; [fond] = await Promise.all([X.image('img/f_' + (C.fond || 'prairie') + '.png')]);
    for (;;) {
      const copie = JSON.stringify({ eq: g.eq, objets: g.objets, faveur: g.faveur });
      Son.musique(o.musique || 'combat'); r = await mene(groupe); if (r !== 'perdu') break;
      Son.musique(null); Son.joue('defaite'); const k = await new Promise(z => { peint('<p class="invite large">L’équipe est tombée.</p><button class="large fort" data-k="0">Recommencer ce combat</button><button class="large" data-k="1">Recommencer, équipe reposée</button><button class="large" data-k="2">Reprendre la dernière sauvegarde</button>', b => z(+b.dataset.k)); });
      if (k === 2) { ferme(); location.reload(); await new Promise(() => 0); }
      const q = JSON.parse(copie); g.eq = q.eq; g.objets = q.objets; g.faveur = q.faveur; if (k === 1) Jeu.soinTotal();
    }
    $('noir').className = 'oui'; await Jeu.attends(260); ferme(); Son.musique(av); X.maj(); $('noir').className = ''; await Jeu.attends(180); return r;
  }
  function ferme() { enCours = false; $('ordreTour').hidden = true; document.body.classList.remove('enCombat'); $('combat').hidden = true; $('message').hidden = true; $('flottant').innerHTML = ''; X.taille(); }
  async function mene(groupe) {
    const g = G(); g.eq.forEach(h => { if (h.pv <= 0 && !opt.boss) h.pv = 1; }); vue = null; B = Combat.nouveau(g.eq, groupe, g); g.bestiaire = g.bestiaire || {}; groupe.forEach(id => { g.bestiaire[id] = 1; }); $('ordreTour').hidden = true; ordres = {}; fx = []; parts = []; anim = {}; dieu = null; visee = null; auto = false; eti = {}; sombre = 0; $('flottant').innerHTML = '';
    enCours = true; document.body.classList.add('enCombat'); $('combat').hidden = false; X.taille(); $('combat').innerHTML = '<div class="equipe"></div><div class="ordres"></div>'; fiches(); $('noir').className = '';
    message(groupe.length === 1 ? B.E[0].nom + ' surgit !' : 'Des ennemis surgissent !'); await pause(850);
    while (!B.fini) {
      const o = await demande(); if (o === 'fuite') { const s = Math.random() < .8; message(s ? 'Vous prenez la fuite.' : 'Impossible de fuir !'); Son.joue(s ? 'fuite' : 'rate'); await pause(750); if (s) return 'fuite'; }
      $('combat').querySelector('.ordres').innerHTML = ''; qui = -1; invite = ''; vue = Combat.photo(B); await rejoue(Combat.tour(B, o === 'fuite' ? {} : ordres));
      if (Object.keys(ordres).length === 0 && B.tour > 99) break;
    }
    if (B.fini === 'perdu') return 'perdu';
    await victoire(); return 'gagne';
  }
  async function victoire() {
    const g = G(), b = Combat.butin(B); Son.musique(null); Son.joue('victoire'); g.or += b.or; const n = Jeu.xp(b.xp); g.eq.forEach(h => { if (h.pv <= 0) h.pv = 1; }); fiches(); message('Victoire !');
    if (!b.xp) { await pause(1200); return; }
    await new Promise(z => { peint('<p class="invite large">+ ' + b.xp + ' d’expérience, + ' + b.or + ' drachmes</p>' + n.map(q => '<p class="invite large" style="color:var(--texte)">' + Jeu.phraseNiveau(q) + '</p>').join('') + '<button class="large fort">Continuer</button>', z); if (n.length) setTimeout(() => Son.joue('niveau'), 1300); });
  }

  /* ---- choix des ordres ---- */
  function demande() {
    ordres = {}; if (api.pilote) { ordres = api.pilote(B); return pause(20); } B.liste = Combat.ordre(B).map(z => ref(z.u)); frise(); if (auto) { B.H.forEach((h, i) => { if (h.pv > 0) ordres[i] = { type: 'coup', cible: premier() }; }); peint('<button class="large" data-k="stop">Arrêter le combat automatique</button>', () => { auto = false; }); return pause(260); }
    return new Promise(r => { resoud = r; passe(0, 1); });
  }
  const premier = () => B.E.findIndex(e => e.pv > 0);
  function passe(i, s) {
    while (i >= 0 && i < B.H.length && (B.H[i].pv <= 0 || B.H[i].etats.sommeil || B.H[i].etats.gele)) i += s;
    if (i >= B.H.length) { const r = resoud; resoud = null; visee = null; r('ok'); return; } if (i < 0) return passe(0, 1); qui = i; delete ordres[i]; frise(); racine();
  }
  const premierActif = () => B.H.findIndex(h => h.pv > 0 && !h.etats.sommeil && !h.etats.gele);
  function engage(o) { ordres[qui] = o; visee = null; Son.joue('valide'); passe(qui + 1, 1); }
  function racine() {
    visee = null; const h = B.H[qui], f = G().faveur; fiches(); message('Que fait ' + h.nom + ' ?');
    peint('<button data-k="coup">Attaquer</button><button data-k="don">Dons<small>' + h.pe + ' d’énergie</small></button><button data-k="objet">Objets</button><button data-k="garde">Se garder<small>Dégâts de moitié</small></button>' + (G().dieux.length ? '<button class="large" data-k="dieu">Invoquer un dieu <span class="faveur">' + Array.from({ length: Combat.FAVEUR_MAX }, (_, i) => '<i class="' + (i < f ? 'on' : '') + '"></i>').join('') + '</span></button>' : '') + '<div class="trois"><button data-k="retour"' + (qui === premierActif() ? ' disabled' : '') + '>Retour</button><button data-k="auto">Auto</button><button data-k="fuir"' + (opt.boss ? ' disabled' : '') + '>Fuir</button></div>', b => {
      const k = b.dataset.k; if (k === 'coup') vise('e', c => engage({ type: 'coup', cible: c })); else if (k === 'garde') engage({ type: 'defend' }); else if (k === 'don') liste('don'); else if (k === 'objet') liste('objet'); else if (k === 'dieu') liste('dieu'); else if (k === 'retour') { Son.joue('annule'); passe(qui - 1, -1); }
      else if (k === 'auto') { auto = true; B.H.forEach((z, i) => { if (z.pv > 0 && !ordres[i]) ordres[i] = { type: 'coup', cible: premier() }; }); const r = resoud; resoud = null; r('ok'); } else if (k === 'fuir') { const r = resoud; resoud = null; r('fuite'); }
    });
  }
  const COURT = { argile: 'Argile', onde: 'Onde', souffle: 'Souffle', braise: 'Braise', lumiere: 'Lumière' };
  const faibles = el => { const n = [...new Set(B.E.filter(u => u.pv > 0 && u.s.el && u.s.el[el] > 1).map(u => u.s.nom))]; return n.length ? ' Point faible : ' + n.join(', ') + '.' : ''; };
  function liste(t) {
    const h = B.H[qui], g = G(); let L = [];
    if (t === 'don') L = Combat.donsDe(h.h).map(d => { const D = Donnees.DONS[d]; return { id: d, nom: D.nom + ' · ' + D.cout, d: D.texte + (D.p ? faibles(D.el) : ''), off: h.pe < D.cout, cl: 'c-' + D.el, el: D.p ? D.el : null, cible: D.cible }; });
    if (t === 'dieu') L = g.dieux.map(d => { const D = Donnees.DIEUX[d]; return { id: d, nom: D.nom + ' · ' + D.cout + ' de faveur', d: D.texte, off: g.faveur < D.cout, cible: D.cible }; });
    if (t === 'objet') L = Object.keys(g.objets).filter(o => g.objets[o] > 0 && ['soin', 'ranime'].includes(Donnees.OBJETS[o].type)).map(o => ({ id: o, nom: Donnees.OBJETS[o].nom + ' × ' + (g.objets[o] - Object.values(ordres).filter(z => z && z.type === 'objet' && z.id === o).length), off: g.objets[o] - Object.values(ordres).filter(z => z && z.type === 'objet' && z.id === o).length <= 0, d: Donnees.OBJETS[o].texte, cible: Donnees.OBJETS[o].type === 'ranime' ? 'ko' : 'ami' }));
    peint('<div class="invite"><span>' + (t === 'dieu' ? 'La faveur vient des combinaisons de dons.' : t === 'objet' && !L.length ? 'Le sac est vide.' : 'Choisis.') + '</span><button data-k="-1">Retour</button></div>' + L.map((z, i) => '<button class="large ' + (z.cl || '') + '" data-k="' + i + '"' + (z.off ? ' disabled' : '') + '>' + z.nom + '<small>' + z.d + '</small></button>').join(''), b => {
      const k = +b.dataset.k; if (k < 0) { Son.joue('annule'); racine(); return; } const z = L[k], fin = c => engage({ type: t, id: z.id, cible: c }); Son.joue('curseur');
      if (z.cible === 'un') vise('e', fin, z.nom, z.el); else if (z.cible === 'ami') vise('h', fin, z.nom); else if (z.cible === 'ko') vise('ko', fin, z.nom); else fin(0);
    });
  }
  const effet = (u, el) => { if (!el) return puces(u.s); const r = (u.s.el && u.s.el[el]) || 1; return r > 1 ? '<em class="aff faible" style="--c:var(--or)">Point faible</em>' : r < 1 ? '<em class="aff resiste">Résiste</em>' : 'Effet normal'; };
  function vise(camp, f, nom, el) {
    const L = (camp === 'e' ? B.E : B.H).filter(u => camp === 'ko' ? u.pv <= 0 : u.pv > 0); if (camp === 'e' && L.length === 1) { f(L[0].i); return; }
    visee = { camp, f, L: L.map(u => u.i) }; message(camp === 'e' ? 'Touche une cible.' : 'Pour qui ?'); fiches(); etiquettes();
    peint('<div class="invite"><span>' + (nom || 'Attaquer') + (L.length ? '' : ' : personne à relever.') + '</span><button data-k="-1">Retour</button></div>' + L.map(u => '<button data-k="' + u.i + '">' + u.nom + '<small>' + (camp === 'e' ? effet(u, el) : u.pv + ' / ' + u.pvm) + '</small></button>').join(''), b => { const k = +b.dataset.k; if (k < 0) { Son.joue('annule'); racine(); } else f(k); });
  }
  function peint(html, f) { const o = $('combat').querySelector('.ordres'); o.innerHTML = html; o.scrollTop = 0; o.querySelectorAll('button').forEach(b => { b.type = 'button'; b.onclick = () => f(b); }); }
  function touche(e) { if (!visee || visee.camp !== 'e') return; const c = $('ecran').getBoundingClientRect(), x = (e.clientX - c.left) / c.width * W; let m = null, d = 1e9; for (const i of visee.L) { const z = Math.abs(place('e' + i).x - x); if (z < d) { d = z; m = i; } } if (m !== null && d < 60) visee.f(m); }
  const badges = u => Object.keys(u.etats).map(e => ETATS[e]).filter(Boolean);
  function fiches() {
    const z = $('combat').querySelector('.equipe'); if (!z) return; z.innerHTML = B.H.map((h, i) => { const m = h.pvm, p = h.s.pe, q = v(h); return '<button type="button" class="fiche' + (i === qui ? ' actif' : '') + (q.pv <= 0 ? ' ko' : '') + (visee && visee.camp !== 'e' && visee.L.includes(i) ? ' vise' : '') + '" data-i="' + i + '"><b>' + h.nom + '</b>' + q.pv + ' / ' + m + '<span class="jauge' + (q.pv < m * .3 ? ' bas' : '') + '"><i style="width:' + q.pv / m * 100 + '%"></i></span><span class="jauge pe"><i style="width:' + Math.min(100, q.pe / p * 100) + '%"></i></span><em>' + (badges(q).join(' ') || '') + '</em></button>'; }).join('');
    z.querySelectorAll('button').forEach(b => { b.onclick = () => { if (visee && visee.camp !== 'e' && visee.L.includes(+b.dataset.i)) visee.f(+b.dataset.i); }; });
  }
  function message(t) { const m = $('message'); m.hidden = !t; m.textContent = t; }

  /* ---- placement ---- */
  function place(r) {
    const u = unite(r), n = (u.camp === 'e' ? B.E : B.H).length, sol = solDe();
    if (u.camp === 'e') { const l = u.boss ? 0 : n === 1 ? 0 : (u.i - (n - 1) / 2) * Math.min(98, (W - 40) / n), a = Atlas.monstres[u.id]; return { x: Math.round(W / 2 + l), y: Math.round(sol + (u.boss ? 214 : 200 + (n > 2 && u.i % 2 ? -12 : 6))), l: a[2], h: a[3] }; }
    const e = Math.min(80, (W - 14) / n); return { x: Math.round(W / 2 + (u.i - (n - 1) / 2) * e + (n === 1 ? -30 : 0)), y: H + 8 + (u.i % 2 ? 0 : 5) + Math.max(0, 300 - H) * .3, l: 76, h: 84 };
  }
  const solDe = () => H >= 300 ? H - 300 : Math.round(H * .74 - 208);
  const centre = r => { const p = place(r); return { x: p.x, y: p.y - p.h * .55 }; };
  function flotte(r, t, cl) { const p = r === 'tous' ? { x: W / 2, y: H * .45 } : centre(r), s = document.createElement('span'); s.className = 'nb ' + (cl || ''); s.textContent = t; const larg = $('scene').clientWidth; s.style.left = Math.max(56, Math.min(larg - 56, X.versCss(p.x))) + 'px'; s.style.top = X.versCss(p.y - (cl === 'reac' ? 34 : 0)) + 'px'; $('flottant').append(s); setTimeout(() => s.remove(), 1300); }
  function etiquettes() {
    B.E.forEach(u => { let e = eti[u.i]; if (!e) { e = eti[u.i] = document.createElement('div'); e.className = 'etq' + (u.boss ? ' boss' : ''); e.innerHTML = '<div class="jauge"><i></i></div><div class="a">' + puces(u.s) + '</div><div class="b"></div>'; $('flottant').append(e); } const p = place(ref(u)), q = v(u); e.hidden = q.pv <= 0; e.style.left = X.versCss(p.x) + 'px'; e.style.top = Math.max(50, X.versCss(p.y - p.h) - 24) + 'px'; e.querySelector('i').style.width = Math.max(0, q.pv / u.pvm * 100) + '%'; e.querySelector('.b').innerHTML = badges(q).map(b => '<span>' + b + '</span>').join(''); e.classList.toggle('vise', !!(visee && visee.camp === 'e' && visee.L.includes(u.i))); });
  }

  /* ---- mise en scène ---- */
  async function rejoue(L) {
    message('');
    for (const e of L) {
      if (e.vu) vue = e.vu;
      if (e.t === 'debut') { fiches(); frise(e.c); continue; }
      if (e.t === 'dit') { message(e.texte); await pause(620); }
      else if (e.t === 'info') { message(e.texte); await pause(900); }
      else if (e.t === 'coup') { message(e.texte); anim[e.de] = { t: temps, k: 'elan' }; await pause(230); const c = e.c || (e.de[0] === 'e' ? null : 'e0'); if (c) balafre(c); else B.H.forEach(h => h.pv > 0 && balafre(ref(h))); }
      else if (e.t === 'don') { message(e.texte); anim[e.de] = { t: temps, k: 'incante', c: (X.COUL[e.el] || ['#fff', '#fff', '#fff'])[1] }; await pause(260); Son.joue(e.el === 'coup' ? 'coup' : e.el || 'effet'); if (e.el) { const camp = e.c ? null : (e.de[0] === 'e' ? B.H : B.E); (e.c ? [e.c] : camp.filter(u => u.pv > 0 || true).map(ref)).forEach(r => sort(r, e.el)); } await pause(360); }
      else if (e.t === 'dieu') { message(e.texte); sombre = 1; Son.joue('don'); dieu = { id: e.id, t: temps }; await pause(1500); $('noir').className = 'eclair'; await Jeu.attends(60); $('noir').className = ''; Son.joue('tonnerre'); B.E.forEach(u => u.pv > 0 && sort(ref(u), Donnees.DIEUX[e.id].el || 'lumiere')); dieu = null; sombre = 0; X.secoue(400); await pause(300); }
      else if (e.t === 'objet') { message(e.texte); Son.joue('valide'); await pause(380); }
      else if (e.t === 'degats') { const m = e.c[0] === 'h'; anim[e.c] = { t: temps, k: 'touche' }; Son.joue(e.crit ? 'crit' : m ? 'mal' : 'coup'); flotte(e.c, e.v, e.crit ? 'crit' : ''); if (e.faible > 1.15) setTimeout(() => flotte(e.c, 'point faible', 'mot'), 160); else if (e.faible && e.faible < .8) setTimeout(() => flotte(e.c, 'résiste', 'mot'), 160); if (m) secoue = temps + 160; maj(); await pause(e.crit ? 460 : 300); }
      else if (e.t === 'soin') { flotte(e.c, '+' + e.v, 'soin'); Son.joue('soin'); etincelles(e.c, ['#a6f08a', '#e0ffd0', '#ffffff']); maj(); await pause(330); }
      else if (e.t === 'pe') { flotte(e.c, '+' + e.v + ' énergie', 'mot'); maj(); await pause(300); }
      else if (e.t === 'rate') { flotte(e.c, 'raté', 'mot'); Son.joue('rate'); await pause(380); }
      else if (e.t === 'reaction') { flotte(e.c, e.nom + ' !', 'reac'); message(e.texte + '.'); Son.joue('reaction'); await pause(420); }
      else if (e.t === 'etat') { maj(); if (!e.fin && !['defend'].includes(e.e)) { flotte(e.c, ETATS[e.e] || e.e, 'mot'); await pause(240); } }
      else if (e.t === 'ko') { const m = unite(e.c); anim[e.c] = { t: temps, k: 'ko' }; Son.joue('ko'); message(m.nom + (e.c[0] === 'h' ? ' s’effondre.' : ' est vaincu.')); maj(); await pause(520); }
      else if (e.t === 'releve') { delete anim[e.c]; maj(); }
    }
    vue = null; message(''); $('ordreTour').hidden = true; fiches(); etiquettes();
  }
  const maj = () => { fiches(); etiquettes(); }; let secoue = 0;
  function balafre(r) { const c = centre(r); fx.push({ k: 'coupe', x: c.x, y: c.y, t: temps, d: 220, s: Math.random() < .5 ? 1 : -1 }); }
  function etincelles(r, C) { const p = place(r); for (let i = 0; i < 26; i++) parts.push({ x: p.x + (Math.random() - .5) * p.l * .8, y: p.y - Math.random() * p.h * .7, vx: 0, vy: -.05 - Math.random() * .04, v: 420 + Math.random() * 300, n: temps + Math.random() * 180, c: C[i % 3], l: 2 }); }
  function sort(r, el) {
    const p = place(r), c = centre(r), C = X.COUL[el] || ['#ffe08a', '#fff6c8', '#ffffff'], n = 46;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, q = { n: temps + Math.random() * 240, v: 380 + Math.random() * 280, c: C[i % 3], l: 2 + i % 3 };
      if (el === 'argile') Object.assign(q, { x: c.x + (Math.random() - .5) * 50, y: p.y, vx: (Math.random() - .5) * .08, vy: -.1 - Math.random() * .14, g: .00042, l: 3 + i % 3 });
      else if (el === 'onde') Object.assign(q, { x: c.x + (Math.random() - .5) * p.l * .8, y: c.y - 70 + Math.random() * 20, vx: -.02, vy: .16 + Math.random() * .1 });
      else if (el === 'souffle') Object.assign(q, { x: c.x + Math.cos(a) * 30, y: c.y + Math.sin(a) * 26, vx: -Math.sin(a) * .12, vy: Math.cos(a) * .12, l: 3 });
      else if (el === 'braise') Object.assign(q, { x: c.x + (Math.random() - .5) * p.l * .6, y: p.y - Math.random() * 16, vx: (Math.random() - .5) * .04, vy: -.08 - Math.random() * .12 });
      else Object.assign(q, { x: c.x, y: c.y, vx: Math.cos(a) * .16, vy: Math.sin(a) * .16 });
      parts.push(q); }
    if (el === 'lumiere') fx.push({ k: 'foudre', x: c.x, y: p.y, t: temps, d: 300 }); else fx.push({ k: 'halo', x: c.x, y: c.y, t: temps, d: 420, c: C[1] });
  }
  /* silhouettes blanches pour l'éclair de dégâts */
  const blancs = {}; function blanc(n) { if (blancs[n]) return blancs[n]; const a = Atlas.monstres[n], c = document.createElement('canvas'); c.width = a[2]; c.height = a[3]; const x = c.getContext('2d'); x.drawImage(Images.monstres, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, a[2], a[3]); return (blancs[n] = c); }
  function dessine(cx, w, h, t) {
    temps = t; if (w !== W || h !== H) { W = w; H = h; if (B) setTimeout(etiquettes, 0); } if (!fond || !B) return; const sol = solDe(); cx.save(); if (t < secoue) cx.translate(Math.round(Math.sin(t * .1) * 3), 0);
    if (sol > 0) cx.drawImage(fond, 0, 0, 340, 1, 0, 0, W, sol + 1); cx.drawImage(fond, Math.round((W - 340) / 2), sol); if (W > 340) cx.drawImage(fond, 0, 0, 340, 300, 0, sol, W, 300);
    for (const u of [...B.E].sort((a, b) => place(ref(a)).y - place(ref(b)).y)) unDessin(cx, u, u.id);
    if (sombre) { cx.fillStyle = 'rgba(10,6,34,.66)'; cx.fillRect(0, 0, W, H); }
    if (dieu) { const a = Atlas.dieux[dieu.id], q = Math.min(1, (t - dieu.t) / 420), k = 1.5, x = W / 2; for (let i = 0; i < 12; i++) { cx.save(); cx.translate(x, sol + 120); cx.rotate(i * Math.PI / 6 + t * .00025); cx.fillStyle = 'rgba(255,230,160,' + .16 * q + ')'; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(-26, -320); cx.lineTo(26, -320); cx.fill(); cx.restore(); } cx.globalAlpha = q; cx.drawImage(Images.dieux, a[0], a[1], a[2], a[3], Math.round(x - a[2] * k / 2), Math.round(sol + 262 - a[3] * k + (1 - q) * 40), a[2] * k, a[3] * k); cx.globalAlpha = 1; }
    for (const u of B.H) unDessin(cx, u, 'dos_' + u.id);
    fx = fx.filter(f => t - f.t < f.d); for (const f of fx) { const a = (t - f.t) / f.d; if (f.k === 'coupe') { cx.strokeStyle = '#fff'; cx.lineWidth = 4 * (1 - a) + 1; cx.beginPath(); cx.moveTo(f.x - 30 * f.s, f.y - 28); cx.lineTo(f.x - 30 * f.s + 60 * f.s * Math.min(1, a * 2), f.y - 28 + 56 * Math.min(1, a * 2)); cx.stroke(); } else if (f.k === 'halo') { cx.strokeStyle = f.c; cx.globalAlpha = 1 - a; cx.lineWidth = 3; cx.beginPath(); cx.arc(f.x, f.y, 10 + a * 46, 0, 7); cx.stroke(); cx.globalAlpha = 1; } else { cx.strokeStyle = a % .3 < .15 ? '#fff' : '#ffe06a'; cx.lineWidth = 4; cx.beginPath(); let y = -5, x = f.x + 14; cx.moveTo(x, y); while (y < f.y) { y += 18; x = f.x + Math.sin(y * 7.3 + Math.floor(a * 6)) * 14; cx.lineTo(x, Math.min(y, f.y)); } cx.stroke(); } }
    parts = parts.filter(p => t - p.n < p.v); for (const p of parts) { const a = t - p.n; if (a < 0) continue; cx.globalAlpha = Math.min(1, 1.7 * (1 - a / p.v)); cx.fillStyle = p.c; cx.fillRect(Math.round(p.x + p.vx * a), Math.round(p.y + p.vy * a + (p.g || 0) * a * a), p.l, p.l); } cx.globalAlpha = 1; cx.restore();
  }
  function unDessin(cx, u, n) {
    const r = ref(u), p = place(r), a = Atlas.monstres[n], A = anim[r], q = A ? temps - A.t : 1e9; let dx = 0, dy = 0, al = 1, bl = false; if (!a) return; const q0 = v(u);
    if (q0.pv <= 0) { if (u.camp === 'h') { al = .35; dy = 26; } else { if (!A || A.k !== 'ko' || q > 520) return; al = 1 - q / 520; dy = q * .03; bl = q % 120 < 60; } }
    else if (A) { const s = u.camp === 'e' ? 1 : -1; if (A.k === 'elan' && q < 360) dy = s * Math.sin(q / 360 * Math.PI) * 24; if (A.k === 'touche' && q < 300) { dx = Math.sin(q * .09) * 5 * (1 - q / 300); bl = q < 90 || q > 150 && q < 200; } if (A.k === 'incante' && q < 520) { dy = -Math.sin(q / 520 * Math.PI) * 6; cx.fillStyle = A.c; cx.globalAlpha = .4 * (1 - q / 520); cx.beginPath(); cx.ellipse(p.x, p.y - 6, 26 + q * .05, 9 + q * .014, 0, 0, 7); cx.fill(); cx.globalAlpha = 1; } }
    const vol = u.camp === 'e' && ['harpie', 'stymphale', 'ombre', 'echo'].includes(u.id), resp = q0.pv > 0 && !q0.etats.gele ? Math.sin(temps / (u.camp === 'e' ? 460 : 540) + u.i * 1.7) : 0, et = u.camp === 'e' ? resp * 1.6 : resp * .9;
    if (u.camp === 'e') { cx.fillStyle = 'rgba(10,6,30,' + .34 * al + ')'; cx.beginPath(); cx.ellipse(p.x, p.y - 2, p.l * .42, 8, 0, 0, 7); cx.fill(); if (vol) dy -= 10 + resp * 3; }
    cx.globalAlpha = al; const X0 = Math.round(p.x - a[2] / 2 + dx), Y0 = Math.round(p.y - a[3] + dy - et), hh = Math.round(a[3] + et); if (bl) cx.drawImage(blanc(n), X0, Y0, a[2], hh); else cx.drawImage(Images.monstres, a[0], a[1], a[2], a[3], X0, Y0, a[2], hh); cx.globalAlpha = 1;
    if (q0.etats.gele) { cx.fillStyle = 'rgba(150,220,255,.35)'; cx.fillRect(X0, Y0, a[2], hh); }
    if (r === 'h' + qui) { const b = 2 * Math.sin(temps / 160); cx.fillStyle = '#e6bd62'; cx.beginPath(); cx.moveTo(p.x - 6, Y0 - 12 + b); cx.lineTo(p.x + 6, Y0 - 12 + b); cx.lineTo(p.x, Y0 - 4 + b); cx.fill(); }
  }
  const api = { pilote: null, lance, dessine, touche, puces, get enCours() { return enCours; }, get B() { return B; } };
  return api;
})();
