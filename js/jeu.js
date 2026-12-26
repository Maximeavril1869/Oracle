/* État de la partie, sauvegardes, conditions et scénario. */
var Jeu = (function () {
  'use strict';
  const $ = i => document.getElementById(i), attends = ms => new Promise(r => setTimeout(r, ms / (window.VITESSE || 1)));
  const CLE = 'oracle_partie_', CREG = 'oracle_reglages_v1';
  const R = Object.assign({ cmd: 'croix', musique: true, sons: true, rapide: false }, lis(CREG) || {});
  let G = null, occupe = 0;
  function lis(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function ecris(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function neuf() { return { v: 1, flags: {}, eq: [Combat.heros('nikias', 1)], objets: {}, or: 25, faveur: 0, dieux: [], resolu: {}, salles: {}, coffres: {}, pos: { c: 'atelier', x: 5, y: 6, d: 'h' }, temps: 0, encens: 0, combats: {}, vus: {}, fil: null }; }
  function sauve(n) { if (!G) return false; G.quand = Date.now(); return ecris(CLE + n, G); }
  const charge = n => lis(CLE + n);
  function cond(c) { if (!c) return true; return c.split('&').every(x => x[0] === '!' ? !G.flags[x.slice(1)] : !!G.flags[x]); }
  function donne(o, n = 1) { if (o === 'or') G.or += n; else G.objets[o] = (G.objets[o] || 0) + n; }
  function soinTotal() { G.eq.forEach(h => { const s = Combat.stats(h); h.pv = s.pv; h.pe = s.pe; }); }
  function xp(n) { const r = []; G.eq.forEach(h => { const q = Combat.gagneXp(h, h.pv > 0 ? n : Math.round(n / 2)); if (q.niveaux) r.push([h, q]); }); return r; }
  const phraseNiveau = ([h, q]) => Donnees.HEROS[h.id].nom + ' passe au niveau ' + h.niv + '.' + (q.dons.length ? ' Nouveau don de combat : ' + q.dons.map(d => Donnees.DONS[d].nom).join(', ') + '.' : '');
  const quantite = (o, n) => o === 'or' ? n + ' drachmes' : Donnees.OBJETS[o].nom + (n > 1 ? ' × ' + n : '');

  /* ---- boîte de dialogue ---- */
  let suivant = null, saute = null;
  const NOMS = { garde: 'Garde', ancien: 'Le vieux Démétrios', enfant: 'Gamin', femme: 'Femme', homme: 'Homme', tante: 'Tante Agathe', marchand: 'Marchand', berger: 'Berger', pretresse: 'Prêtresse', pythie: 'La Pythie', echo: 'Écho', python: 'Python', minotaure: 'Minotaure', lion: 'Lion' };
  function portrait(qui) {
    const c = $('portrait'), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 24, 24); const P = Atlas.persos[qui];
    if (P) x.drawImage(Images.persos, P[0], P[1] + (qui === 'dorion' ? 0 : 3), 24, 24, 0, 0, 24, 24);
    else { const M = Atlas.monstres[qui]; if (!M) return false; const z = { python: [32, 4, 54], minotaure: [42, 4, 62], lion: [10, 14, 66], echo: [44, 4, 54] }[qui]; x.imageSmoothingEnabled = true; x.drawImage(Images.monstres, M[0] + z[0], M[1] + z[1], z[2], z[2], 0, 0, 24, 24); }
    return true;
  }
  async function dit(qui, texte, garde) {
    const D = $('dial'); D.hidden = false; const p = qui && portrait(qui); $('portrait').hidden = !p; $('qui').textContent = qui ? (NOMS[qui] || Donnees.HEROS[qui] && Donnees.HEROS[qui].nom || qui) : ''; $('qui').hidden = !qui; $('suite').style.visibility = 'hidden';
    let fini = false; saute = () => { fini = true; }; suivant = null; const e = $('dit'); e.textContent = '';
    const v = document.createElement('span'), c = document.createElement('span'); c.style.opacity = 0; c.textContent = texte; e.append(v, c);
    for (let i = 1; i <= texte.length && !fini; i++) { v.textContent = texte.slice(0, i); c.textContent = texte.slice(i); if (i % 3 === 0) Son.joue('texte'); await attends(R.rapide ? 9 : 19); }
    v.textContent = texte; c.textContent = ''; saute = null; if (garde) return; $('suite').style.visibility = 'visible';
    await new Promise(r => { suivant = r; }); suivant = null; Son.joue('curseur'); D.hidden = true;
  }
  function presse() { if (saute) { saute(); return true; } if (suivant) { suivant(); return true; } return !$('choix').hidden; }
  async function choisit(texte, L, qui) {
    await dit(qui || null, texte, true); const C = $('choix'); C.innerHTML = ''; C.hidden = false; await attends(120);
    const i = await new Promise(r => L.forEach((l, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.onclick = () => r(k); C.append(b); })); Son.joue('valide'); C.hidden = true; $('dial').hidden = true; return i;
  }
  async function fondu(f) { $('noir').className = 'oui'; await attends(270); if (f) await f(); await attends(60); $('noir').className = ''; await attends(200); }

  /* ---- scénario ---- */
  async function joue(L) {
    occupe++;
    try {
      for (const k of L || []) {
        const [t, a, b, c] = k;
        if (t === 'dit') await dit(a, b); else if (t === 'recit') await dit(null, a);
        else if (t === 'flag') { G.flags[a] = 1; Exploration.maj(); }
        else if (t === 'rejoint') { if (!G.eq.some(h => h.id === a)) { G.eq.push(Combat.heros(a, Math.max(...G.eq.map(h => h.niv)))); G.flags[a] = 1; Exploration.maj(); Son.joue('don'); await dit(null, Donnees.HEROS[a].nom + ', ' + Donnees.HEROS[a].titre + ', rejoint l’équipe !'); } }
        else if (t === 'donne') { donne(a, b); Son.joue('coffre'); await dit(null, 'Tu obtiens : ' + quantite(a, b) + '.'); }
        else if (t === 'dieu') { if (!G.dieux.includes(a)) G.dieux.push(a); G.flags[a] = 1; const D = Donnees.DIEUX[a]; await dit(null, D.nom + ' répond à ton appel. En combat, dépense ' + D.cout + ' points de faveur pour l’invoquer. ' + D.texte); if (!G.flags.faveurDite) { G.flags.faveurDite = 1; await dit(null, 'La faveur se gagne en combinant deux dons sur un même ennemi : tremper puis souffler, embourber puis cuire…'); } }
        else if (t === 'xp') { const n = xp(a); await dit(null, 'Chacun gagne ' + a + ' d’expérience.'); for (const q of n) { Son.joue('niveau'); await dit(null, phraseNiveau(q)); } }
        else if (t === 'soin') { soinTotal(); Son.joue('soin'); }
        else if (t === 'paie') { if (G.or >= a) { G.or -= a; Exploration.maj(); await joue(b); } else await joue(c); }
        else if (t === 'si') await joue(cond(a) ? b : c);
        else if (t === 'choix') { const i = await choisit(a, b.map(x => x[0])); await joue(b[i][1]); }
        else if (t === 'boutique') await Menus.boutique(a);
        else if (t === 'boss') { await Bataille.lance(a, { boss: true, musique: c || 'boss' }); await joue(b); sauve('auto'); }
        else if (t === 'script') await joue(Monde.scripts[a]);
        else if (t === 'va') await Exploration.entre(a, b, c, k[4]);
        else if (t === 'fondu') await fondu();
        else if (t === 'secoue') { Exploration.secoue(900); Son.joue('tonnerre'); await attends(700); }
        else if (t === 'eclair') { $('noir').className = 'eclair'; await attends(70); $('noir').className = ''; await attends(330); }
        else if (t === 'son') Son.joue(a); else if (t === 'musique') Son.musique(a);
        else if (t === 'fin') await Menus.fin();
      }
    } finally { occupe--; }
  }
  return { $, attends, R, lis, ecris, neuf, sauve, charge, cond, donne, soinTotal, xp, phraseNiveau, quantite, dit, choisit, fondu, joue, presse, portrait, CLE, CREG, get G() { return G; }, set G(v) { G = v; }, get occupe() { return occupe > 0; }, verrou(d) { occupe += d; } };
})();
var Images = {};
