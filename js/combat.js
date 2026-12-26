/* Combat au tour par tour. Logique pure : chaque action renvoie une liste d'événements que l'écran rejoue. */
(function (racine) {
  'use strict';
  const D = typeof module !== 'undefined' ? require('./donnees.js') : racine.Donnees;
  const FAVEUR_MAX = 6, NIVMAX = 20;
  const xpPour = n => Math.round(14 * Math.pow(n, 1.9) + 10 * n);      // pour passer du niveau n au suivant

  function heros(id, niv) {
    const F = D.HEROS[id], h = { id, niv: 1, xp: 0, eq: { arme: F.arme, habit: F.habit, bijou: null }, etats: {} };
    h.pv = 1; h.pe = 0; if (niv > 1) h.niv = niv; const s = stats(h); h.pv = s.pv; h.pe = s.pe; return h;
  }
  function stats(h) {
    const F = D.HEROS[h.id], s = {};
    for (const k in F.base) s[k] = Math.round(F.base[k] + F.pas[k] * (h.niv - 1));
    for (const e of Object.values(h.eq)) if (e) for (const k of ['fo', 'de', 'ma', 'vi']) s[k] += D.OBJETS[e][k] || 0;
    return s;
  }
  function donsDe(h) { const r = [], F = D.HEROS[h.id].dons; for (const n in F) if (+n <= h.niv) r.push(...F[n]); return r; }
  function gagneXp(h, n) {
    const r = { niveaux: 0, dons: [] }; if (h.niv >= NIVMAX) return r;
    h.xp += n;
    while (h.niv < NIVMAX && h.xp >= xpPour(h.niv)) {
      h.xp -= xpPour(h.niv); const a = stats(h), av = donsDe(h); h.niv++; r.niveaux++; const b = stats(h);
      h.pv = h.pv > 0 ? h.pv + b.pv - a.pv : h.pv; h.pe += b.pe - a.pe; r.dons.push(...donsDe(h).filter(x => !av.includes(x)));
    }
    return r;
  }
  /* equipe : héros (modifiés en direct) ; groupe : identifiants de monstres ; ctx : {objets, faveur, dieux} */
  function nouveau(equipe, groupe, ctx, alea) {
    const compte = {}; groupe.forEach(g => { compte[g] = (compte[g] || 0) + 1; }); const vu = {};
    const E = groupe.map((g, i) => {
      const M = D.MONSTRES[g]; vu[g] = (vu[g] || 0) + 1;
      return { camp: 'e', i, id: g, nom: M.nom + (compte[g] > 1 ? ' ' + 'ABCDE'[vu[g] - 1] : ''), pv: M.pv, pvm: M.pv, s: M, etats: {}, boss: !!M.boss };
    });
    const H = equipe.map((h, i) => ({ camp: 'h', i, id: h.id, nom: D.HEROS[h.id].nom, h, get pv() { return h.pv; }, set pv(v) { h.pv = v; }, get pe() { return h.pe; }, set pe(v) { h.pe = v; }, get s() { return stats(h); }, get pvm() { return stats(h).pv; }, etats: {} }));
    return { E, H, ctx, alea: alea || Math.random, tour: 0, fini: null, dernier: null };
  }
  const vivants = l => l.filter(x => x.pv > 0);
  /* Le tour est calculé d'un coup puis rejoué à l'écran : chaque événement emporte l'état au moment où il se produit. */
  const photo = C => { const p = {}; for (const u of [...C.H, ...C.E]) p[u.camp + u.i] = { pv: u.pv, pe: u.pe, pvm: u.pvm, etats: Object.assign({}, u.etats) }; return p; };
  function journal(C) {
    const a = [];
    Object.defineProperty(a, 'push', { value: (...x) => { for (const e of x) if (!e.vu) e.vu = photo(C); return Array.prototype.push.apply(a, x); } });
    return a;
  }
  const va = (C, a, b) => a + (b - a) * C.alea();
  function touche(C, src, cib, base, el, ev, o = {}) {
    let v = base;
    if (cib.etats.egide) v *= .5;
    if (cib.etats.garde) v *= .68;
    if (cib.etats.defend) v *= .5;
    v = Math.max(1, Math.round(v * va(C, .9, 1.1)));
    cib.pv = Math.max(0, cib.pv - v);
    ev.push({ t: 'degats', c: ref(cib), v, el, crit: !!o.crit, faible: o.faible || 0 });
    if (cib.etats.sommeil && cib.pv > 0) { delete cib.etats.sommeil; ev.push({ t: 'etat', c: ref(cib), e: 'sommeil', fin: true }); }
    if (cib.pv <= 0) { cib.etats = {}; ev.push({ t: 'ko', c: ref(cib) }); }
    return v;
  }
  const ref = x => x.camp + x.i;
  function pose(C, cib, e, n, ev) {
    if (cib.pv <= 0) return;
    if (cib.boss && (e === 'sommeil' || e === 'gele')) return;
    cib.etats[e] = Math.max(cib.etats[e] || 0, n); ev.push({ t: 'etat', c: ref(cib), e });
  }
  function reaction(C, src, cib, nom, texte, ev) {
    ev.push({ t: 'reaction', c: ref(cib), nom, texte });
    if (src.camp === 'h') { const a = C.ctx.faveur || 0; C.ctx.faveur = Math.min(FAVEUR_MAX, a + 1); if (C.ctx.faveur > a) ev.push({ t: 'faveur', v: C.ctx.faveur }); }
  }
  function physique(C, src, cib, m, ev, o = {}) {
    let p = o.precision || .96;
    if (src.etats.boue) p -= .18; if (src.etats.poussiere) p -= .35; if (cib.etats.vif) p -= .22;
    if (cib.etats.gele || cib.etats.sommeil) p = 1;
    if (C.alea() > p) { ev.push({ t: 'rate', c: ref(cib) }); return; }
    let a = src.s.fo * (src.etats.ardeur ? 1.4 : 1), d = cib.s.de, b = a * a / (a + d) * m, crit = false;
    if (cib.etats.cuite) { delete cib.etats.cuite; b *= 2.2; crit = true; reaction(C, src, cib, 'Brisure', 'La terre cuite éclate', ev); }
    else if (C.alea() < .06) { b *= 1.6; crit = true; }
    touche(C, src, cib, b, 'coup', ev, { crit });
    if (o.etat && cib.pv > 0 && C.alea() < .6) pose(C, cib, o.etat, 4, ev);
  }
  function magique(C, src, cib, p, el, ev, o = {}) {
    let b = p * (1 + src.s.ma / 26) * (src.camp === 'e' ? .82 : 1), r = (cib.s.el && cib.s.el[el]) || 1;
    if (cib.s.reflet && C.dernier && C.dernier === el) { r = .35; ev.push({ t: 'info', texte: 'Écho a appris ce don : il ne lui fait presque rien !' }); }
    if (src.camp === 'e') b *= 26 / (26 + cib.s.ma * .5);
    b *= r;
    const E = cib.etats;
    if (el === 'souffle' && E.trempe) { delete E.trempe; b *= 1.25; if (cib.boss) b *= 1.25; reaction(C, src, cib, 'Gel', 'Trempé et soufflé : gelé', ev); touche(C, src, cib, b, el, ev, { faible: r }); pose(C, cib, 'gele', 1, ev); return; }
    if (el === 'souffle' && E.boue) { delete E.boue; reaction(C, src, cib, 'Poussière', 'La boue sèche l’aveugle', ev); touche(C, src, cib, b, el, ev, { faible: r }); pose(C, cib, 'poussiere', 2, ev); return; }
    if (el === 'braise' && E.boue) { delete E.boue; reaction(C, src, cib, 'Cuisson', 'La boue cuit : prochain coup dévastateur', ev); touche(C, src, cib, b, el, ev, { faible: r }); pose(C, cib, 'cuite', 3, ev); return; }
    if (el === 'braise' && E.trempe) { delete E.trempe; b *= 1.5; reaction(C, src, cib, 'Vapeur', 'L’eau bout', ev); }
    if (el === 'onde' && E.boue) { delete E.boue; b *= 1.3; reaction(C, src, cib, 'Coulée', 'La boue l’emporte', ev); }
    touche(C, src, cib, b, el, ev, { faible: r });
    if (o.etat && cib.pv > 0) pose(C, cib, o.etat, 3, ev);
  }
  function soigne(C, cib, v, ev) { const a = cib.pv; cib.pv = Math.min(cib.pvm, cib.pv + Math.round(v)); ev.push({ t: 'soin', c: ref(cib), v: cib.pv - a }); }
  function cibleVive(C, camp, i) { const L = camp === 'e' ? C.E : C.H; return L[i] && L[i].pv > 0 ? L[i] : vivants(L)[0]; }

  /* action héros : {type:'coup'|'don'|'dieu'|'objet'|'defend', id, cible} */
  function agitHeros(C, u, A) {
    const ev = journal(C);
    if (A.type === 'defend') { u.etats.defend = 1; ev.push({ t: 'dit', texte: u.nom + ' se met en garde.' }); return ev; }
    if (A.type === 'coup') { const c = cibleVive(C, 'e', A.cible); if (!c) return ev; ev.push({ t: 'coup', de: ref(u), c: ref(c), texte: u.nom + ' attaque !' }); physique(C, u, c, 1, ev); return ev; }
    if (A.type === 'objet') {
      const o = D.OBJETS[A.id]; if (!(C.ctx.objets[A.id] > 0)) return [{ t: 'dit', texte: 'Il n’y en a plus.' }];
      C.ctx.objets[A.id]--; const c = C.H[A.cible]; ev.push({ t: 'objet', de: ref(u), c: ref(c), id: A.id, texte: u.nom + ' utilise : ' + o.nom + '.' });
      if (o.ranime) { if (c.pv <= 0) { c.pv = 1; soigne(C, c, c.pvm * o.ranime, ev); ev.push({ t: 'releve', c: ref(c) }); } }
      else if (c.pv > 0) { if (o.soin) soigne(C, c, o.soin, ev); if (o.pe) { c.pe = Math.min(c.s.pe, c.pe + o.pe); ev.push({ t: 'pe', c: ref(c), v: o.pe }); } if (o.guerit) { for (const e of ['poison', 'sommeil', 'boue']) if (c.etats[e]) { delete c.etats[e]; ev.push({ t: 'etat', c: ref(c), e, fin: true }); } } }
      return ev;
    }
    const dieu = A.type === 'dieu', G = dieu ? D.DIEUX[A.id] : D.DONS[A.id];
    if (dieu) { if ((C.ctx.faveur || 0) < G.cout) return [{ t: 'dit', texte: 'La faveur manque.' }]; C.ctx.faveur -= G.cout; ev.push({ t: 'dieu', id: A.id, texte: u.nom + ' invoque ' + G.nom + ' !' }, { t: 'faveur', v: C.ctx.faveur }); }
    else { if (u.pe < G.cout) return [{ t: 'dit', texte: u.nom + ' n’a plus assez d’énergie.' }]; u.pe -= G.cout; ev.push({ t: 'don', de: ref(u), id: A.id, el: G.el, tous: G.cible === 'tous' || G.cible === 'equipe', c: G.cible === 'un' ? ref(cibleVive(C, 'e', A.cible)) : G.cible === 'ami' || G.cible === 'ko' ? ref(C.H[A.cible]) : null, texte: u.nom + ' : ' + G.nom + ' !' }); }
    if (G.p) { const L = G.cible === 'tous' ? vivants(C.E) : [cibleVive(C, 'e', A.cible)]; for (const c of L) if (c) magique(C, u, c, G.p, G.el, ev, { etat: G.etat }); if (!dieu) C.dernier = G.el; }
    if (G.soin) { const L = G.cible === 'equipe' ? vivants(C.H) : [C.H[A.cible]].filter(c => c.pv > 0); L.forEach(c => soigne(C, c, G.soin * (1 + u.s.ma / 24), ev)); }
    if (G.ranime) { const c = C.H[A.cible]; if (c.pv <= 0) { c.pv = 1; soigne(C, c, c.pvm * G.ranime, ev); ev.push({ t: 'releve', c: ref(c) }); } }
    if (G.soinpc) vivants(C.H).forEach(c => { soigne(C, c, c.pvm * G.soinpc, ev); c.pe = Math.min(c.s.pe, c.pe + G.pe); });
    if (G.effet) {
      if (G.effet === 'sommeil') { const c = cibleVive(C, 'e', A.cible); if (c.boss) ev.push({ t: 'dit', texte: c.nom + ' résiste.' }); else if (C.alea() < .85) pose(C, c, 'sommeil', 3, ev); else ev.push({ t: 'rate', c: ref(c) }); }
      else (G.cible === 'ami' ? [C.H[A.cible]] : vivants(C.H)).forEach(c => pose(C, c, G.effet, 3, ev));
    }
    return ev;
  }
  function agitMonstre(C, u) {
    const ev = journal(C), H = vivants(C.H); if (!H.length) return ev;
    let l = u.s.coups.filter(c => !(COUP(c[0]).effet && u.etats.ardeur)), T = l.reduce((a, c) => a + c[1], 0), r = C.alea() * T, id = l[0][0];
    for (const c of l) { r -= c[1]; if (r <= 0) { id = c[0]; break; } }
    const K = COUP(id), c = H[Math.floor(C.alea() * H.length)];
    ev.push({ t: K.p ? 'don' : 'coup', de: ref(u), c: K.tous ? null : ref(c), el: K.el || 'coup', tous: !!K.tous, texte: u.nom + ' ' + K.nom + ' !' });
    if (K.effet) { pose(C, u, K.effet, 3, ev); return ev; }
    for (const x of K.tous ? H : [c]) {
      if (K.m) physique(C, u, x, K.m, ev, K);
      else if (K.p) magique(C, u, x, K.p * (K.k || 1), K.el, ev, { etat: K.etat });
      else if (K.etat) { if (C.alea() < (K.chance || 1) && !x.etats.sommeil) pose(C, x, K.etat, 2, ev); else ev.push({ t: 'rate', c: ref(x) }); }
    }
    return ev;
  }
  const COUP = id => D.COUPS[id];
  /* tire l'ordre du tour : vitesse, à 15 % près ; la boue la divise par deux, Air vif l'augmente de 30 %. */
  function ordre(C) {
    C.roll = [...vivants(C.H), ...vivants(C.E)].map(u => ({ u, v: u.s.vi * (u.etats.boue ? .5 : 1) * (u.etats.vif ? 1.3 : 1) * va(C, .85, 1.15) })).sort((a, b) => b.v - a.v);
    return C.roll;
  }
  /* joue un tour complet ; ordres[i] = action du héros i. Renvoie la suite des événements. */
  function tour(C, ordres) {
    const suite = journal(C); C.tour++;
    C.H.forEach((h, i) => { if (h.pv > 0 && ordres[i] && ordres[i].type === 'defend') h.etats.defend = 1; });
    // Se garder fait passer devant tout le monde ; sinon l'ordre est celui annoncé au début du tour.
    const garde = u => u.camp === 'h' && ordres[u.i] && ordres[u.i].type === 'defend' ? 99 : 0;
    const O = (C.roll || ordre(C)).filter(z => z.u.pv > 0).map(z => ({ u: z.u, v: z.v + garde(z.u) })).sort((a, b) => b.v - a.v); C.roll = null;
    for (const { u } of O) {
      if (C.fini) break; if (u.pv <= 0) continue;
      let ev = journal(C); ev.push({ t: 'debut', c: ref(u) });
      if (u.etats.gele) { delete u.etats.gele; ev.push({ t: 'dit', texte: u.nom + ' est gelé.' }, { t: 'etat', c: ref(u), e: 'gele', fin: true }); }
      else if (u.etats.sommeil) { ev.push({ t: 'dit', texte: u.nom + ' dort.' }); }
      else if (u.camp === 'h') { if (ordres[u.i]) ev = ev.concat(agitHeros(C, u, ordres[u.i])); }
      else { ev = ev.concat(agitMonstre(C, u)); if (u.boss && C.alea() < (u.pv < u.pvm * .5 ? .85 : .45)) ev = ev.concat(agitMonstre(C, u)); }
      if (!vivants(C.E).length) C.fini = 'gagne'; else if (!vivants(C.H).length) C.fini = 'perdu';
      suite.push(...ev);
    }
    if (!C.fini) for (const u of [...C.H, ...C.E]) {
      if (u.pv <= 0) continue;
      if (u.etats.poison) { const v = Math.max(1, Math.round(u.pvm * (u.boss ? .02 : .07))); u.pv = Math.max(u.camp === 'h' ? 1 : 0, u.pv - v); suite.push({ t: 'degats', c: ref(u), v, el: 'poison' }); if (u.pv <= 0) { suite.push({ t: 'ko', c: ref(u) }); u.etats = {}; continue; } }
      for (const e of Object.keys(u.etats)) { if (e === 'gele') continue; if (--u.etats[e] <= 0) { delete u.etats[e]; if (e !== 'defend') suite.push({ t: 'etat', c: ref(u), e, fin: true }); } }
    }
    if (!C.fini && !vivants(C.E).length) C.fini = 'gagne';
    return suite;
  }
  function butin(C) { return { xp: C.E.reduce((a, e) => a + e.s.xp, 0), or: C.E.reduce((a, e) => a + e.s.or, 0) }; }
  const api = { FAVEUR_MAX, NIVMAX, xpPour, heros, stats, donsDe, gagneXp, nouveau, ordre, photo, tour, butin, vivants };
  if (typeof module !== 'undefined') module.exports = api; else racine.Combat = api;
})(this);
