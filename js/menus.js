/* Titre, menu, boutiques, fin ; démarrage de l'application. */
var Menus = (function () {
  'use strict';
  const $ = Jeu.$, P = $('plein'), D = Donnees; let onglet = 'equipe', fini = null;
  const G = () => Jeu.G, montre = html => { P.innerHTML = html; P.hidden = false; P.scrollTop = 0; P.querySelectorAll('canvas[data-tete]').forEach(tete); P.querySelectorAll('button').forEach(b => { b.type = 'button'; }); };
  const sur = (s, f) => P.querySelectorAll(s).forEach(b => { b.onclick = () => f(b); });
  function tete(c) { c.width = c.height = 24; const a = Atlas.persos[c.dataset.tete], x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(Images.persos, a[0], a[1] + (c.dataset.tete === 'dorion' ? 0 : 3), 24, 24, 0, 0, 24, 24); }
  const duree = ms => { const m = Math.floor(ms / 60000); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
  function resume(n) { const g = Jeu.charge(n); return g ? (Monde.cartes[g.pos.c] || {}).nom + '<br><span class="doux">Niveau ' + g.eq[0].niv + ' · ' + duree(g.temps) + ' de jeu</span>' : '<span class="doux">Vide</span>'; }

  /* ---- titre ---- */
  function titre() {
    const a = ['auto', 1, 2, 3].filter(n => Jeu.charge(n)); Exploration.actif = false; $('bas').hidden = true;
    montre('<div id="titre"><canvas></canvas><h1>ORACLE</h1><p>Chapitre I · La voix volée</p><div class="pied">' + (a.includes('auto') ? '<button class="fort" data-n="auto">Continuer</button>' : '') + '<button data-k="neuf"' + (a.length ? '' : ' class="fort"') + '>Nouvelle partie</button>' + (a.some(n => n !== 'auto') ? '<button data-k="charger">Charger une sauvegarde</button>' : '') + '<p class="doux" style="margin:6px 0 0">Version ' + APP_VERSION + '</p></div></div>');
    peintTitre(P.querySelector('canvas')); Son.musique('sanctuaire');
    sur('[data-n]', b => ouvrePartie(b.dataset.n)); sur('[data-k=charger]', () => { montre('<h1>Charger</h1>' + [1, 2, 3].map(n => '<button class="ligne" data-n="' + n + '"' + (Jeu.charge(n) ? '' : ' disabled') + '><div>' + resume(n) + '</div></button>').join('') + '<div class="pied"><button data-r>Retour</button></div>'); sur('[data-n]', b => ouvrePartie(b.dataset.n)); sur('[data-r]', titre); });
    sur('[data-k=neuf]', async () => { Son.init(); if (a.includes('auto')) { montre('<h1>Nouvelle partie</h1><p>La sauvegarde automatique sera remplacée. Tes emplacements 1, 2 et 3 restent intacts.</p><div class="pied"><button class="fort" data-o>Commencer</button><button data-r>Retour</button></div>'); sur('[data-r]', titre); sur('[data-o]', commence); } else commence(); });
  }
  function peintTitre(c) {
    const w = 260, h = 420, x = c.getContext('2d'); c.width = w; c.height = h; const pal = ['#1c1440', '#2e1d58', '#4a2768', '#743a72', '#a84e6e', '#d8705e', '#f0a060', '#ffd08a'];
    for (let y = 0; y < h; y++) for (let k = 0; k < 2; k++) { x.fillStyle = pal[Math.max(0, Math.min(7, Math.floor(y / 262 * 8 + (y + k) % 2 * .5 - .2)))]; for (let i = k; i < w; i += 2) x.fillRect(i, y, 1, 1); }
    x.fillStyle = '#ffe9b0'; x.beginPath(); x.arc(130, 196, 44, 0, 7); x.fill(); x.fillStyle = '#fff'; for (let i = 0; i < 70; i++) x.fillRect(Math.floor(Math.abs(Math.sin(i * 12.9) * 43758) % 1 * w), Math.floor(Math.abs(Math.sin(i * 78.2) * 12543) % 1 * 120), 1, 1);
    const mont = (b, a, s, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 2) x.lineTo(i, Math.round(b - a * (Math.sin(i * s) * .5 + Math.sin(i * s * 2.7 + 2) * .3 + Math.abs((i * s * .6) % 2 - 1) * .7))); x.lineTo(w, h); x.fill(); };
    mont(236, 34, .03, '#6a3a78'); mont(262, 26, .045, '#432a62'); mont(284, 14, .07, '#2a1c4c'); x.fillStyle = '#1a1238'; x.fillRect(0, 290, w, 200);
    const o = (n, X, Y, k) => { const a = Atlas.persos[n]; x.imageSmoothingEnabled = false; x.drawImage(Images.persos, a[0], a[1], 24, 36, X, Y, 24 * k, 36 * k); };
    x.fillStyle = '#22184a'; for (const i of [38, 72, 164, 198]) { x.fillRect(i, 158, 22, 130); x.fillRect(i - 4, 150, 30, 9); } x.fillRect(22, 138, 216, 13); x.beginPath(); x.moveTo(16, 138); x.lineTo(130, 96); x.lineTo(244, 138); x.fill(); x.fillStyle = '#f0a060'; for (const i of [38, 72, 164, 198]) x.fillRect(i, 158, 2, 130);
    o('pythie', 94, 172, 3); x.fillStyle = '#2a1e52'; x.fillRect(70, 280, 120, 8);
  }
  async function commence() { Son.init(); Son.joue('valide'); Jeu.G = Jeu.neuf(); P.hidden = true; $('bas').hidden = false; Exploration.mode(); Exploration.actif = false; Son.musique('silence'); $('noir').className = 'oui'; await Jeu.attends(100); Exploration.taille(); Jeu.verrou(1); const s = Monde.scripts.ouverture; await Jeu.joue(s.slice(0, -1)); await Exploration.entre('atelier', 5, 6, 'h'); Exploration.actif = true; $('noir').className = ''; await Jeu.attends(300); await Jeu.dit('nikias', 'Encore ce rêve. Une femme qui parle, et moi qui n’entends rien.'); Jeu.verrou(-1); Exploration.annonce('Touche où aller, ou garde le doigt posé. Touche un personnage pour lui parler.'); }
  async function ouvrePartie(n) { Son.init(); Son.joue('valide'); Jeu.G = Jeu.charge(n); P.hidden = true; $('bas').hidden = false; Exploration.mode(); $('noir').className = 'oui'; Exploration.taille(); await Exploration.reprendPartie(); await Jeu.attends(80); $('noir').className = ''; }

  /* ---- menu ---- */
  const ONG = [['equipe', 'Équipe'], ['sac', 'Sac'], ['bestiaire', 'Bestiaire'], ['aide', 'Aide'], ['oracle', 'Oracle'], ['sauver', 'Sauver'], ['options', 'Options']];
  function ouvre(o) { if (Jeu.occupe || Bataille.enCours) return; if (o) onglet = o; Son.joue('curseur'); Exploration.actif = false; page(); }
  function ferme() { P.hidden = true; Exploration.actif = true; Exploration.maj(); Exploration.taille(); }
  function page() {
    montre('<div class="onglets">' + ONG.map(([k, n]) => '<button data-o="' + k + '" class="' + (k === onglet ? 'ici' : '') + '">' + n + '</button>').join('') + '</div><div id="corps"></div><div class="pied"><button class="fort" data-f>Reprendre la partie</button></div>');
    sur('[data-o]', b => { onglet = b.dataset.o; Son.joue('curseur'); page(); }); sur('[data-f]', ferme); PAGES[onglet]($('corps')); P.querySelectorAll('canvas[data-tete]').forEach(tete); P.querySelectorAll('canvas[data-bete]').forEach(bete);
  }
  function bete(c) { const a = Atlas.monstres[c.dataset.bete], x = c.getContext('2d'); c.width = a[2]; c.height = a[3]; x.drawImage(Images.monstres, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); }
  const barre = (v, m, c = '') => '<span class="jauge ' + c + '"><i style="width:' + Math.min(100, v / m * 100) + '%"></i></span>';
  const bonus = o => { const O = D.OBJETS[o]; return [['fo', 'force'], ['de', 'défense'], ['ma', 'pouvoir'], ['vi', 'vitesse']].filter(z => O[z[0]]).map(z => z[1] + ' +' + O[z[0]]).join(', ') || 'sans bonus'; };
  function but() {
    const f = G().flags;
    if (f.fin) return 'Chapitre I terminé. Le monde reste ouvert : autels cachés, coffres, monstres.'; if (f.echo_vaincue) return 'Rapporter la Voix à la Pythie, au temple de Delphes.'; if (f.minotaure_vaincu) return 'Franchir la dernière salle de Dédale.'; if (f.lion_vaincu) return 'Trouver le cœur du Labyrinthe, tout au nord de l’Arcadie. Des ronces en bouchent l’entrée.'; if (f.python_vaincu) return 'Passer le col au nord-est du sanctuaire et monter en Arcadie.'; if (f.dorion) return 'Atteindre le nid de Python.'; if (f.myrto) return 'Descendre dans l’antre, derrière la Pythie.'; if (f.argile) return f.depart ? 'Ouvrir la porte nord de Kalydra, puis livrer l’amphore au temple de Delphes.' : 'Parler à tante Agathe.'; if (f.depart) return 'Sortir du village par le nord. Le garde a l’air embêté.'; return 'Parler à tante Agathe.';
  }
  /* monstres déjà affrontés ; les gardiens vaincus avant la version 4 sont retrouvés par les drapeaux */
  function connus() {
    const g = G(), b = g.bestiaire = g.bestiaire || {};
    for (const [d, id] of [['python_vaincu', 'python'], ['lion_vaincu', 'lion'], ['minotaure_vaincu', 'minotaure'], ['echo_vaincue', 'echo']]) if (g.flags[d]) b[id] = 1;
    return Object.keys(D.MONSTRES).filter(id => b[id]);
  }
  const PAGES = {
    bestiaire(z) {
      const L = connus(), tous = Object.keys(D.MONSTRES).length;
      z.innerHTML = '<p>' + L.length + ' sur ' + tous + ' créatures rencontrées.</p><p class="doux">+ : il craint ce don. − : il y résiste.</p>' + L.map(id => {
        const M = D.MONSTRES[id], aff = Bataille.puces(M), coups = M.coups.map(c => c[0]).filter(c => c !== 'mord').map(c => D.COUPS[c].nom);
        const notes = [M.boss ? 'Gardien : ne peut être ni endormi ni gelé, peut frapper deux fois.' : '', M.reflet ? 'Apprend le dernier don utilisé contre lui : change de don à chaque fois.' : ''].filter(Boolean).join(' ');
        return '<div class="ligne bete"><canvas data-bete="' + id + '"></canvas><div><b>' + M.nom + '</b><br><span class="doux">Vie ' + M.pv + ' · Vitesse ' + M.vi + '</span><br>' + (aff || '<span class="doux">Aucune affinité</span>') + (coups.length ? '<br><span class="doux">En plus d’attaquer : ' + coups.join(', ') + '.</span>' : '') + (notes ? '<br><span class="doux">' + notes + '</span>' : '') + '</div></div>';
      }).join('');
    },
    aide(z) {
      const bloc = (t, L) => '<h2>' + t + '</h2>' + L.map(([n, d]) => '<p><b>' + n + '</b> : ' + d + '</p>').join('');
      z.innerHTML = bloc('Se déplacer et agir', [['Marcher', 'touche où aller, ou garde le doigt posé : Nikias le suit.'], ['Parler, ouvrir, lire', 'touche le personnage, le coffre ou le panneau.'], ['Pousser', 'touche le bloc quand tu es à côté. Garder le doigt posé ne pousse jamais.'], ['Un don', 'touche son bouton, puis la direction. Touche à nouveau le bouton pour annuler.']]) + bloc('Qui attaque en premier ?', [['Vitesse', 'le plus rapide agit d’abord, héros et monstres mélangés. Chaque tour, la vitesse varie de 15 % en plus ou en moins.'], ['Ordre du tour', 'il est affiché en haut de l’écran de combat.'], ['Se garder', 'passe avant tout le monde.'], ['Gardiens', 'peuvent frapper deux fois, surtout quand ils sont blessés.']])
        + bloc('Affinités', [['Point faible', 'un don craint fait plus de dégâts.'], ['Résistance', 'un don contré en fait moins.']])
        + bloc('Combinaisons de dons', [['Onde puis Souffle', 'gèle : la cible perd son tour (pas les gardiens).'], ['Argile puis Souffle', 'aveugle : la cible rate plus souvent.'], ['Argile puis Braise', 'cuit : le prochain coup d’arme fait plus du double.'], ['Onde puis Braise', 'vapeur : dégâts augmentés de moitié.'], ['Argile puis Onde', 'coulée : dégâts augmentés.']])
        + '<p class="doux">Chaque combinaison donne un point de faveur, pour invoquer un dieu.</p>'
        + bloc('États', [['Boue', 'vitesse divisée par deux, vise moins bien.'], ['Poison', 'perd de la vie à chaque tour.'], ['Sommeil', 'ne joue pas, jusqu’à être frappé.']]);
    },
    equipe(z) {
      z.innerHTML = '<p>' + but() + '</p>' + G().eq.map((h, i) => { const s = Combat.stats(h); return '<button class="ligne" data-h="' + i + '"><canvas data-tete="' + h.id + '"></canvas><div><b>' + D.HEROS[h.id].nom + '</b> <span class="doux">niveau ' + h.niv + '</span><br><span class="doux">Vie ' + h.pv + ' / ' + s.pv + ' · Énergie ' + h.pe + ' / ' + s.pe + '</span>' + barre(h.pv, s.pv) + barre(h.pe, s.pe, 'pe') + '</div></button>'; }).join('') + (G().dieux.length ? '<p class="doux">Faveur : ' + G().faveur + ' / ' + Combat.FAVEUR_MAX + ' · ' + G().dieux.map(d => D.DIEUX[d].nom).join(', ') + '</p>' : '');
      sur('[data-h]', b => heros(+b.dataset.h));
    },
    sac(z) {
      const g = G(), L = Object.keys(g.objets).filter(o => g.objets[o] > 0);
      const RUB = [['Soins', ['soin', 'ranime', 'calme']], ['Armes', ['arme']], ['Tenues', ['habit']], ['Bijoux', ['bijou']]];
      const ligne = o => { const O = D.OBJETS[o], u = ['soin', 'ranime', 'calme'].includes(O.type); return '<div class="ligne"><div><b>' + O.nom + '</b> × ' + g.objets[o] + '<br><span class="doux">' + (O.texte || bonus(o)) + (O.qui ? ' · ' + D.HEROS[O.qui].nom : '') + '</span></div>' + (u ? '<button data-u="' + o + '">Utiliser</button>' : '') + '</div>'; };
      // Une rubrique par sorte d’objet ; les rubriques vides ne s’affichent pas.
      z.innerHTML = '<p>' + g.or + ' drachmes' + (g.encens > 0 ? ' · encens : ' + g.encens + ' pas' : '') + '</p>' + (L.length ? RUB.map(([nom, types]) => { const R = L.filter(o => types.includes(D.OBJETS[o].type)); return R.length ? '<h2>' + nom + '</h2>' + R.map(ligne).join('') : ''; }).join('') : '<p class="doux">Rien pour le moment.</p>');
      sur('[data-u]', b => { const o = b.dataset.u, O = D.OBJETS[o]; if (O.type === 'calme') { g.objets[o]--; g.encens = (g.encens || 0) + O.pas; Son.joue('soin'); page(); } else cible(O.nom, h => { const s = Combat.stats(h); if (O.ranime ? h.pv > 0 : h.pv <= 0 || (O.soin && h.pv >= s.pv) || (O.pe && h.pe >= s.pe) || O.guerit) { Son.joue('rate'); return; } g.objets[o]--; if (O.ranime) h.pv = Math.round(s.pv * O.ranime); if (O.soin) h.pv = Math.min(s.pv, h.pv + O.soin); if (O.pe) h.pe = Math.min(s.pe, h.pe + O.pe); Son.joue('soin'); }, () => g.objets[o] > 0); });
    },
    oracle(z) {
      const c = Exploration.carte, g = G(), I = c.indices || [], n = (g.vus[c.id] || 0), res = g.resolu[c.id], V = c.vision || [], donjon = ['antre', 'laby'].includes(c.type), p2 = Math.ceil(V.length / 2);
      let t = '';
      if (c.enigme && res) t = '<p>Cette salle est résolue.</p>'; else if (I.length || c.enigme) { t = '<p>Ferme les yeux et écoute. Chaque murmure en dit un peu plus.</p>' + I.slice(0, n).map((x, i) => '<div class="ligne"><div><span class="doux">Murmure ' + (i + 1) + '</span><br>' + x + '</div></div>').join('') + (n < I.length ? '<button class="ligne" data-i>Écouter le murmure ' + (n + 1) + ' sur ' + I.length + '</button>' : V.length ? '<button class="ligne" data-v="' + p2 + '"><div><b>Vision partielle</b><br><span class="doux">La salle recommence et la première moitié se joue sous tes yeux.</span></div></button>' + (n > I.length ? '<button class="ligne" data-v="' + V.length + '"><div><b>Vision complète</b><br><span class="doux">Toute la solution.</span></div></button>' : '') : ''); } else t = '<p>Pas d’énigme ici.</p>';
      t += (c.argile || c.enigme ? '<h2>Salle bloquée ?</h2><button class="ligne" data-r><div>Remettre ' + (c.enigme ? 'la salle' : 'le lieu') + ' en place<br><span class="doux">Blocs, argile, feux et portes reviennent au départ.</span></div></button>' : '');
      if (donjon) t += '<h2>Fil d’Ariane</h2><button class="ligne" data-fil><div>Ressortir du donjon<br><span class="doux">Tu pourras revenir ici d’un geste, depuis ce menu.</span></div></button>'; else if (g.fil && ['ext', 'temple', 'int'].includes(c.type)) t += '<h2>Fil d’Ariane</h2><button class="ligne" data-ret><div>Revenir au donjon<br><span class="doux">' + Monde.cartes[g.fil.c].nom + '</span></div></button>';
      z.innerHTML = t; sur('[data-i]', () => { g.vus[c.id] = n + 1; Son.joue('texte'); page(); }); sur('[data-v]', async b => { g.vus[c.id] = Math.max(n, I.length + 1); ferme(); await Exploration.vision(V.slice(0, +b.dataset.v)); Jeu.verrou(1); await Jeu.dit(null, +b.dataset.v < V.length ? 'La vision s’efface. À toi de finir.' : 'La vision s’efface.'); Jeu.verrou(-1); }); sur('[data-r]', () => { ferme(); Exploration.recommence(); });
      sur('[data-fil]', async () => { g.fil = { c: c.id, x: g.pos.x, y: g.pos.y, d: g.pos.d }; ferme(); Jeu.verrou(1); await Jeu.fondu(() => c.type === 'laby' ? Exploration.entre('arcadie', '3') : c.id === 'autel_athena' ? Exploration.entre('route', '3') : c.id === 'autel_poseidon' ? Exploration.entre('arcadie', '4') : Exploration.entre('sanctuaire', '4')); Jeu.verrou(-1); });
      sur('[data-ret]', async () => { const f = g.fil; g.fil = null; ferme(); Jeu.verrou(1); const q = Monde.cartes[f.c]; await Jeu.fondu(() => q.enigme && !g.resolu[f.c] ? Exploration.entre(f.c, '1') : Exploration.entre(f.c, f.x, f.y, f.d)); Jeu.verrou(-1); });
    },
    sauver(z) { z.innerHTML = '<p>Le jeu sauvegarde seul à chaque changement de lieu et après chaque combat. Ces trois emplacements sont à toi.</p>' + [1, 2, 3].map(n => '<div class="ligne"><div><b>Emplacement ' + n + '</b><br>' + resume(n) + '</div><button data-s="' + n + '">Sauver</button></div>').join('') + '<button class="ligne" data-t>Revenir à l’écran titre</button>'; sur('[data-s]', b => { const ok = Jeu.sauve(b.dataset.s); Son.joue(ok ? 'valide' : 'rate'); page(); if (!ok) $('corps').insertAdjacentHTML('afterbegin', '<p>La sauvegarde a échoué : le stockage de cet appareil est plein ou bloqué.</p>'); }); sur('[data-t]', () => { Jeu.sauve('auto'); titre(); }); },
    options(z) {
      const R = Jeu.R, seg = (k, L) => '<div class="segments">' + L.map(([v, n]) => '<button data-k="' + k + '" data-v="' + v + '" class="' + (String(R[k]) === String(v) ? 'ici' : '') + '">' + n + '</button>').join('') + '</div>';
      z.innerHTML = '<h2>Musique</h2>' + seg('musique', [[true, 'Oui'], [false, 'Non']]) + '<h2>Bruitages</h2>' + seg('sons', [[true, 'Oui'], [false, 'Non']]) + '<h2>Textes et combats</h2>' + seg('rapide', [[false, 'Normal'], [true, 'Rapide']]) + '<p class="doux" style="margin-top:18px">Oracle, version ' + APP_VERSION + '. Jeu original : monde, dessins, textes et musiques créés pour lui. Tout reste sur ton appareil.</p>';
      sur('[data-k]', b => { const v = b.dataset.v; R[b.dataset.k] = v === 'true' ? true : v === 'false' ? false : v; Jeu.ecris(Jeu.CREG, R); Son.regle(R.musique, R.sons); Exploration.mode(); Son.joue('curseur'); page(); });
    },
  };
  function cible(t, f, encore) { montre('<h1>' + t + '</h1>' + G().eq.map((h, i) => { const s = Combat.stats(h); return '<button class="ligne" data-h="' + i + '"><canvas data-tete="' + h.id + '"></canvas><div><b>' + D.HEROS[h.id].nom + '</b><br><span class="doux">Vie ' + h.pv + ' / ' + s.pv + ' · Énergie ' + h.pe + ' / ' + s.pe + '</span>' + barre(h.pv, s.pv) + '</div></button>'; }).join('') + '<div class="pied"><button data-r>Retour</button></div>'); sur('[data-r]', page); sur('[data-h]', b => { f(G().eq[+b.dataset.h]); if (encore()) cible(t, f, encore); else page(); }); }
  function heros(i) {
    const h = G().eq[i], H = D.HEROS[h.id], s = Combat.stats(h), dons = Combat.donsDe(h);
    montre('<div class="ligne" style="border:0;background:none;padding:0"><canvas data-tete="' + h.id + '"></canvas><div><h1 style="margin:0">' + H.nom + '</h1><span class="doux">' + H.titre + ', niveau ' + h.niv + (h.niv < Combat.NIVMAX ? ' · encore ' + (Combat.xpPour(h.niv) - h.xp) + ' d’expérience' : '') + '</span></div></div><p>Force ' + s.fo + ' · Défense ' + s.de + ' · Pouvoir ' + s.ma + ' · Vitesse ' + s.vi + '</p><h2>Équipement</h2>' + [['arme', 'Arme'], ['habit', 'Tenue'], ['bijou', 'Bijou']].map(([k, n]) => '<button class="ligne" data-e="' + k + '"><div><span class="doux">' + n + '</span><br>' + (h.eq[k] ? D.OBJETS[h.eq[k]].nom + ' <span class="doux">' + bonus(h.eq[k]) + '</span>' : 'Rien') + '</div></button>').join('') + '<h2>Dons de combat</h2>' + dons.map(d => { const O = D.DONS[d], u = O.soin || O.ranime; return '<div class="ligne c-' + O.el + '"><div><b>' + O.nom + '</b> · ' + O.cout + '<br><span class="doux">' + O.texte + '</span></div>' + (u ? '<button data-d="' + d + '"' + (h.pe < O.cout ? ' disabled' : '') + '>Lancer</button>' : '') + '</div>'; }).join('') + '<div class="pied"><button data-r>Retour</button></div>');
    sur('[data-r]', page); sur('[data-e]', b => equipe(i, b.dataset.e));
    sur('[data-d]', b => { const O = D.DONS[b.dataset.d], v = O.soin * (1 + s.ma / 24), soin = q => { const z = Combat.stats(q); q.pv = Math.min(z.pv, q.pv + Math.round(v)); }; if (O.cible === 'equipe') { h.pe -= O.cout; G().eq.forEach(q => q.pv > 0 && soin(q)); Son.joue('soin'); heros(i); } else cible(O.nom, q => { const z = Combat.stats(q); if (h.pe < O.cout || (O.ranime ? q.pv > 0 : q.pv <= 0 || q.pv >= z.pv)) { Son.joue('rate'); return; } h.pe -= O.cout; if (O.ranime) q.pv = Math.round(z.pv * O.ranime); else soin(q); Son.joue('soin'); }, () => h.pe >= O.cout); });
  }
  function equipe(i, k) {
    const g = G(), h = g.eq[i], L = Object.keys(g.objets).filter(o => g.objets[o] > 0 && D.OBJETS[o].type === k && (!D.OBJETS[o].qui || D.OBJETS[o].qui === h.id));
    montre('<h1>' + { arme: 'Arme', habit: 'Tenue', bijou: 'Bijou' }[k] + ' de ' + D.HEROS[h.id].nom + '</h1><p class="doux">Porté : ' + (h.eq[k] ? D.OBJETS[h.eq[k]].nom + ', ' + bonus(h.eq[k]) : 'rien') + '</p>' + (L.length ? L.map(o => '<button class="ligne" data-o="' + o + '"><div><b>' + D.OBJETS[o].nom + '</b><br><span class="doux">' + bonus(o) + '</span></div></button>').join('') : '<p>Rien d’autre dans le sac.</p>') + '<div class="pied"><button data-r>Retour</button></div>');
    sur('[data-r]', () => heros(i)); sur('[data-o]', b => { met(h, b.dataset.o); Son.joue('valide'); heros(i); });
  }
  function met(h, o) { const k = D.OBJETS[o].type, a = h.eq[k]; if (a) Jeu.donne(a); Jeu.G.objets[o]--; h.eq[k] = o; const s = Combat.stats(h); h.pv = Math.min(h.pv, s.pv); h.pe = Math.min(h.pe, s.pe); }

  /* ---- boutique ---- */
  function boutique(L) {
    let vend = false, info = '';
    return new Promise(fin => {
      const p = () => {
        const g = G(), M = vend ? Object.keys(g.objets).filter(o => g.objets[o] > 0) : L;
        montre('<h1>Boutique</h1><p>' + g.or + ' drachmes' + (info ? ' · ' + info : '') + '</p><div class="segments"><button data-m="0" class="' + (vend ? '' : 'ici') + '">Acheter</button><button data-m="1" class="' + (vend ? 'ici' : '') + '">Vendre</button></div>' + (M.length ? M.map(o => { const O = D.OBJETS[o], px = vend ? Math.floor(O.prix / 2) : O.prix, eq = g.eq.filter(h => h.eq[O.type] && (!O.qui || O.qui === h.id)); let c = ''; if (!vend && eq.length && O.type !== 'bijou') c = eq.map(h => { const a = D.OBJETS[h.eq[O.type]], k = O.type === 'arme' ? 'fo' : 'de', d = (O[k] || 0) - (a[k] || 0); return D.HEROS[h.id].nom + ' ' + (d > 0 ? '+' + d : d); }).join(', '); return '<div class="ligne"><div><b>' + O.nom + '</b>' + (g.objets[o] ? ' <span class="doux">en sac : ' + g.objets[o] + '</span>' : '') + '<br><span class="doux">' + (O.texte || bonus(o)) + (O.qui && !g.eq.some(h => h.id === O.qui) ? ' · personne ne peut s’en servir pour l’instant' : c ? ' · ' + c : '') + '</span></div><button data-o="' + o + '"' + (!vend && g.or < px ? ' disabled' : '') + '>' + px + '</button></div>'; }).join('') : '<p class="doux">Rien à vendre.</p>') + '<div class="pied"><button class="fort" data-f>Sortir</button></div>');
        sur('[data-m]', b => { vend = b.dataset.m === '1'; info = ''; p(); }); sur('[data-f]', () => { P.hidden = true; Exploration.maj(); fin(); });
        sur('[data-o]', b => { const o = b.dataset.o, O = D.OBJETS[o], y = P.scrollTop; if (vend) { g.or += Math.floor(O.prix / 2); g.objets[o]--; info = O.nom + ' vendu'; } else { g.or -= O.prix; const h = ['arme', 'habit'].includes(O.type) && g.eq.filter(q => !O.qui || O.qui === q.id).map(q => [q, (O.fo || 0) + (O.de || 0) - (D.OBJETS[q.eq[O.type]].fo || 0) - (D.OBJETS[q.eq[O.type]].de || 0)]).sort((a, c) => c[1] - a[1])[0]; Jeu.donne(o); if (h && h[1] > 0) { met(h[0], o); info = O.nom + ' : ' + D.HEROS[h[0].id].nom + ' le porte'; } else info = O.nom + ' dans le sac'; } Son.joue('coffre'); p(); P.scrollTop = y; });
      }; p();
    });
  }
  async function fin_() {
    Son.musique('fin'); const g = G(); g.quand = Date.now(); Jeu.sauve('auto');
    montre('<div id="titre"><canvas></canvas><h1 style="font-size:40px">Fin du chapitre I</h1><p>La voix volée</p><p>' + duree(g.temps) + ' de jeu · niveau ' + g.eq[0].niv + ' · ' + g.dieux.length + ' dieux sur 4 · ' + Object.keys(g.coffres).length + ' coffres sur ' + Object.values(Monde.cartes).reduce((a, c) => a + (c.coffres || []).length, 0) + '</p><p>Le voyage continuera au bord du Nil.</p><div class="pied"><button class="fort">Continuer à explorer</button></div></div>'); peintTitre(P.querySelector('canvas'));
    await new Promise(r => sur('button', r)); P.hidden = true; Son.musique(Exploration.carte.musique);
  }

  /* ---- démarrage ---- */
  async function demarre() {
    Son.regle(Jeu.R.musique, Jeu.R.sons); for (const n of ['persos', 'objets', 'monstres', 'dieux']) Images[n] = await Exploration.image('img/' + n + '.png');
    Exploration.branche(); Exploration.mode(); $('bMenu').onclick = () => ouvre(); addEventListener('resize', () => setTimeout(Exploration.taille, 60)); new ResizeObserver(() => Exploration.taille()).observe($('scene'));
    const son = () => Son.init(); addEventListener('pointerdown', son); addEventListener('touchend', son); addEventListener('keydown', son); addEventListener('contextmenu', e => e.preventDefault());
    // Zoom au double appui et au pincement : bloqué aussi ici, hors des boutons pour ne pas perdre leurs clics.
    document.addEventListener('touchend', e => { if (e.cancelable && !e.target.closest('button,input,label,select,textarea,a')) e.preventDefault(); }, { passive: false });
    for (const t of ['dblclick', 'gesturestart']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Jeu.G && Exploration.actif && !Jeu.occupe) Jeu.sauve('auto'); Son.pause(); } else Son.reprend(); });
    requestAnimationFrame(Exploration.tic); titre(); if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
  }
  demarre().catch(e => { document.body.insertAdjacentHTML('beforeend', '<p style="position:fixed;inset:auto 16px 40px;color:#fff">Le jeu n’a pas pu se charger (' + e.message + '). Vérifie la connexion puis relance.</p>'); });
  return { ouvre, boutique, fin: fin_, titre };
})();
