/* Source du monde : cartes, personnages, scénario. « node outils/monde.js » écrit js/cartes.js. */
const fs = require('fs'), path = require('path');
const { Trace } = require('./terrain.js');
const SALLES = require('./salles.js');
/* Décors extérieurs → terrain du moteur. Ce qui n'est pas listé garde son sens d'énigme. */
const EXT = { ':': '.', s: '.', f: '.', h: '.', a: '.', '_': '.', '%': '=', o: '#', c: '#', n: '#', y: '#', k: '#', w: '#', l: '#', j: '#', x: '#', g: '#', '@': '#' };
const BATI = { maison: [5, 3, 2], maison2: [5, 3, 2], atelier: [6, 3, 3], auberge: [6, 3, 2], boutique: [5, 3, 2], temple: [9, 5, 4], hospice: [6, 3, 2], halte: [6, 3, 2], puits: [2, 2], fontaine: [3, 2], etal: [3, 1], autel: [1, 1], statue: [1, 1], grande_statue: [2, 1], four: [2, 2], bateau: [4, 2], tente: [3, 2], porche: [3, 2, 1], amphores: [2, 1], lit: [1, 2], table: [2, 1], tour: [1, 1], etagere: [2, 1], comptoir: [3, 1], foyer: [2, 1], tapis: [3, 2, null, 1], trepied: [1, 1], gradin: [3, 1], cage: [3, 2], trone: [1, 1], panneau: [1, 1], bassin: [1, 1], tonneau: [1, 1], vasque: [1, 1] };
const cartes = {};
function carte(id, o) {
  o.id = id; const D = o.decor; o.l = D[0].length; o.h = D.length;
  if (o.type === 'ext') [...(o.coffres || []), ...(o.pnj || [])].forEach(q => { if ('#ocnyk'.includes(D[q.y][q.x])) D[q.y] = D[q.y].slice(0, q.x) + '.' + D[q.y].slice(q.x + 1); });
  D.forEach((l, y) => { if (l.length !== o.l) throw new Error(id + ' ligne ' + y + ' : ' + l.length + ' au lieu de ' + o.l); });
  const g = D.map(l => l.split(''));
  (o.batis || []).forEach(b => { const [t, x, y, ex] = b, K = BATI[t]; if (!K) throw new Error('bâti ' + t); if (K[3]) return; for (let j = 0; j < K[1]; j++) for (let i = 0; i < K[0]; i++) { if (g[y + j][x + i] === undefined) throw new Error(id + ' bâti hors carte ' + t); g[y + j][x + i] = 'x'; } if (ex) g[y + K[1] - 1][x + K[2]] = ex; });
  o.plan = g.map(l => l.map(c => EXT[c] || c).join(''));
  o.sol = D.slice(); delete o.decor;
  cartes[id] = o; return o;
}
const S = {};        // scripts partagés
const HERBE = ['fonds', 'herbe'];

/* ------------------------------------------------------------------ Kalydra */
{
  const T = new Trace(30, 30, '.', 11);
  T.bord('#', 2.2, 1); T.rect(0, 24, 30, 6, '~'); T.rect(3, 22, 24, 3, 's');
  for (let x = 0; x < 30; x++) { const y = 22 + Math.round(Math.sin(x * .8)); for (let j = y; j < 24; j++) if (T.get(x, j) === '.') T.set(x, j, 's'); }
  T.rect(12, 0, 7, 4, '#'); T.ligne([[15, 0], [15, 12], [15, 21]], 2, ':', true);
  T.rect(12, 11, 8, 5, 'a', true); T.ligne([[8, 9], [8, 12], [12, 12]], 1, ':', true); T.ligne([[22, 9], [22, 12], [19, 12]], 1, ':', true); T.ligne([[7, 19], [7, 20], [15, 20]], 1, ':', true); T.ligne([[23, 18], [23, 20], [16, 20]], 1, ':', true);
  T.rect(13, 24, 3, 4, '%', true);
  T.pose(12, 3, ['##A1##'.replace('1', 'A')]); T.set(14, 3, '#', true); T.set(17, 3, '#', true); T.set(15, 3, 'A', true); T.set(16, 3, 'A', true); T.rect(15, 0, 2, 3, ':', true); T.set(15, 0, '1', true); T.set(16, 0, '1', true);
  T.set(18, 5, 'p', true); T.set(17, 5, '.', true); T.set(18, 6, '.', true); T.set(19, 5, '.', true); T.set(13, 5, '.', true); for (let j = 4; j < 10; j++) for (let i = 17; i < 21; i++) if (T.get(i, j) !== '#') T.fixe.add(i + ',' + j); T.set(12, 5, '.', true); T.set(12, 6, '.', true);
  const B = [['atelier', 5, 6, '2'], ['auberge', 20, 6, '3'], ['boutique', 21, 15, '4'], ['maison', 5, 16, '5'], ['fontaine', 14, 13], ['four', 3, 10], ['etal', 19, 13 + 1], ['autel', 11, 4], ['amphores', 11, 8], ['bateau', 21, 25], ['panneau', 13, 9]];
  B.forEach(b => { const K = BATI[b[0]]; for (let j = -1; j <= K[1]; j++) for (let i = -1; i <= K[0]; i++) T.fixe.add((b[1] + i) + ',' + (b[2] + j)); });
  for (const [x, y] of [[10, 5], [10, 4], [11, 5], [11, 6], [12, 4]]) if (T.get(x, y) === '#') T.set(x, y, '.', true);
  T.seme('o', 9, '.', 1).seme('c', 7, '.', 1).seme('f', 22, '.', 0).seme('h', 16, '.', 0).seme('y', 4, '.', 1);
  carte('kalydra', {
    nom: 'Kalydra', type: 'ext', musique: 'village', decor: T.lignes(), argile: 2, batis: B,
    sorties: { 1: ['route', '1'], 2: ['atelier', '1'], 3: ['auberge', '1'], 4: ['boutique', '1'], 5: ['maison', '1'] },
    choses: [
      { x: 11, y: 4, nom: 'autel', dire: [['!argile', [['recit', 'L’autel de Prométhée. On raconte qu’il façonna les premiers humains dans la glaise de ce village.'], ['recit', 'Une braise rouge couve au creux de la pierre. Tu tends la main…'], ['son', 'don'], ['eclair'], ['recit', 'L’argile séchée sur tes doigts se met à bouger toute seule.'], ['flag', 'argile'], ['dit', 'nikias', 'Elle… elle m’obéit ?'], ['recit', 'Tu as reçu le DON DE L’ARGILE. Tourne-toi vers une case libre et touche le bouton brun : une motte se forme. Elle pèse assez pour enfoncer une dalle.'], ['recit', 'Refais le geste face à une motte crue pour la reprendre. Le nombre sur le bouton indique l’argile qu’il te reste ici.']]], ['', [['recit', 'La braise de Prométhée couve toujours. Elle semble te regarder.']]]] },
      { x: 13, y: 9, nom: 'panneau', dire: [['', [['recit', 'KALYDRA — au nord, la route de Delphes. Au sud, la mer. Fermez la porte derrière vous : les sangliers ne savent pas la fermer.']]]] },
    ],
    pnj: [
      { id: 'garde', f: 'garde', x: 14, y: 5, d: 'b', dire: [['!argile', [['dit', 'garde', 'La porte nord ? Coincée. Le contrepoids a roulé dans la mer cette nuit, pendant l’orage.'], ['dit', 'garde', 'Il faudrait quelque chose de lourd sur la dalle, là. Et qui y reste. Moi, j’ai déjà essayé de m’y asseoir : je ne peux pas garder la porte en même temps.'], ['dit', 'garde', 'Va donc prier Prométhée, à côté. C’est le patron des potiers, non ?']]], ['', [['dit', 'garde', 'De l’argile qui sort de nulle part… Je n’ai rien vu. Je suis de garde, je ne vois jamais rien.']]]] },
      { id: 'vieux', f: 'ancien', x: 17, y: 16, d: 'b', dire: [['fin', [['dit', 'ancien', 'La Pythie a reparlé ! Elle m’a prédit de la pluie. Il a plu sur moi seul.']]], ['', [['dit', 'ancien', 'Tu montes au sanctuaire ? Demande à la Pythie si ma chèvre reviendra.'], ['dit', 'ancien', 'Voilà trois jours que personne n’a de réponse, là-haut. On dit qu’elle boude.']]]] },
      { id: 'gamin', f: 'enfant', x: 18, y: 19, d: 'b', bouge: true, dire: [['', [['dit', 'enfant', 'Tu savais que si tu cries au-dessus du puits, quelqu’un te répond ?'], ['dit', 'enfant', 'Sauf que depuis l’orage, ça ne répond plus. J’ai crié tout le matin.']]]] },
      { id: 'femme', f: 'femme', x: 12, y: 18, d: 'd', dire: [['', [['dit', 'femme', 'Si tu te bats, mouille ton adversaire avant de souffler dessus, disait mon grand-père. Il gèle sur place.'], ['dit', 'femme', 'Et la boue ? Un bon coup de feu, et ça casse comme un pot. Mais il était fou, mon grand-père.']]]] },
    ],
    coffres: [{ x: 25, y: 22, o: 'figues', n: 2 }, { x: 14, y: 27, o: 'myrrhe', n: 2 }],
    indices: ['La dalle ronde près de la porte doit rester enfoncée.', 'Place-toi à côté de la dalle, tourne-toi vers elle, puis façonne une motte dessus.'],
  });
}
const interieur = (l, h) => { const T = new Trace(l, h, '#', 1); T.rect(1, 2, l - 2, h - 3, '_'); T.set(Math.floor(l / 2), h - 1, '1'); return T.lignes(); };
carte('atelier', {
  nom: 'Atelier de poterie', type: 'int', musique: 'village', decor: interieur(11, 9), sorties: { 1: ['kalydra', '2'] },
  batis: [['lit', 1, 2], ['etagere', 3, 1], ['etagere', 7, 1], ['tour', 7, 4], ['amphores', 8, 6], ['table', 2, 5], ['tapis', 4, 4], ['foyer', 5, 1]],
  pnj: [{ id: 'tante', f: 'tante', x: 6, y: 4, d: 'b', dire: [
    ['!depart', [['dit', 'tante', 'Nikias ! Debout depuis cinq minutes et déjà de la glaise plein les mains.'], ['dit', 'tante', 'Cette amphore est pour la Pythie, à Delphes. Livre-la avant midi, et ne la casse pas, celle-là.'], ['flag', 'depart'], ['donne', 'figues', 3], ['dit', 'tante', 'La route du nord. Et si une bête t’embête, tu as ta massue.']]],
    ['fin', [['dit', 'tante', 'Un potier qui fait parler les dieux… et qui ne range toujours pas son tour.'], ['soin']]],
    ['', [['dit', 'tante', 'Assieds-toi un instant, mange quelque chose.'], ['soin'], ['recit', 'Toute l’équipe a récupéré.']]]] }],
  choses: [{ x: 7, y: 4, nom: 'tour', dire: [['', [['recit', 'Ton tour de potier. La glaise y est encore fraîche.']]]] }],
});
carte('auberge', {
  nom: 'Auberge du Poulpe', type: 'int', musique: 'village', decor: interieur(10, 9), sorties: { 1: ['kalydra', '3'] },
  batis: [['lit', 1, 2], ['lit', 3, 2], ['comptoir', 6, 3], ['table', 2, 6], ['tonneau', 8, 6]],
  pnj: [{ id: 'aub', f: 'homme', x: 7, y: 2, d: 'b', auComptoir: true, dire: [['', [['choix', 'Une nuit au Poulpe, c’est 5 drachmes. Le poulpe est en supplément.', [['Dormir (5)', [['paie', 5, [['fondu'], ['soin'], ['recit', 'Toute l’équipe a récupéré.']], [['dit', 'homme', 'Pas de drachmes ? Allez, prends la paillasse, je n’ai rien vu.'], ['fondu'], ['soin']]]]], ['Non merci', []]]]]]] }],
});
carte('boutique', {
  nom: 'Boutique', type: 'int', musique: 'village', decor: interieur(9, 8), sorties: { 1: ['kalydra', '4'] },
  batis: [['etagere', 1, 1], ['etagere', 6, 1], ['comptoir', 3, 3], ['tonneau', 7, 5], ['amphores', 1, 5]],
  pnj: [{ id: 'march', f: 'marchand', x: 4, y: 2, d: 'b', auComptoir: true, dire: [['', [['dit', 'marchand', 'Tout est frais, tout est solide, rien n’est volé.'], ['boutique', ['figues', 'myrrhe', 'encens', 'maillet', 'linothorax']]]]] }],
});
carte('maison', {
  nom: 'Maison des pêcheurs', type: 'int', musique: 'village', decor: interieur(9, 8), sorties: { 1: ['kalydra', '5'] },
  batis: [['lit', 1, 2], ['foyer', 4, 1], ['table', 5, 4], ['tonneau', 7, 2]],
  pnj: [{ id: 'pecheur', f: 'homme', x: 3, y: 4, d: 'b', dire: [['', [['dit', 'homme', 'La nuit de l’orage, j’ai entendu une femme chanter vers la montagne. Le lendemain, plus un écho sur toute la côte.'], ['dit', 'homme', 'Mon filet, mes rames, ma barbe : tout y est. Mais l’écho, plus rien.']]]] }],
  coffres: [{ x: 7, y: 5, o: 'figues', n: 2 }],
});

/* ------------------------------------------------------------------ Route de Delphes */
{
  const T = new Trace(32, 46, '.', 5);
  T.bord('#', 2.6, 1.6);
  T.ligne([[0, 20], [9, 20], [9, 23], [22, 23], [22, 27], [31, 27]], 2, '~');
  T.ligne([[15, 45], [15, 36], [8, 36], [8, 28], [13, 28], [13, 18], [21, 18], [21, 9], [15, 9], [15, 0]], 2, ':', true);
  T.rect(13, 23, 2, 2, '%', true);
  T.set(15, 45, '1', true).set(16, 45, '1', true).set(15, 0, '2', true).set(16, 0, '2', true);
  T.rect(23, 33, 5, 5, '.', true); T.ligne([[17, 36], [24, 36]], 1, '.', true); T.rect(3, 9, 6, 5, '.', true); T.ligne([[8, 11], [15, 11]], 1, '.', true);
  T.rect(24, 7, 4, 5, '.', true); T.ligne([[22, 9], [25, 9]], 1, '.', true);
  const B = [['porche', 4, 8, '3'], ['panneau', 14, 38], ['statue', 12, 16], ['tente', 24, 33]];
  B.forEach(b => { const K = BATI[b[0]]; for (let j = -1; j <= K[1]; j++) for (let i = -1; i <= K[0]; i++) T.fixe.add((b[1] + i) + ',' + (b[2] + j)); });
  T.ile(25, 14, 3, 2, '#'); T.ile(5, 32, 2, 3, '#');
  T.seme('o', 34, '.', 1).seme('c', 12, '.', 1).seme('n', 16, '.', 1).seme('k', 9, '.', 1).seme('h', 60, '.', 0).seme('f', 34, '.', 0);
  carte('route', {
    nom: 'Route de Delphes', type: 'ext', musique: 'route', fond: 'prairie', decor: T.lignes(), argile: 2, batis: B,
    sorties: { 1: ['kalydra', '1'], 2: ['sanctuaire', '1'], 3: ['autel_athena', '1'] },
    rencontres: { taux: 20, groupes: [['vipere', 4], ['sanglier', 3], ['harpie', 2, 3], ['vipere,vipere', 2, 2], ['harpie,vipere', 2, 4], ['sanglier,sanglier', 1, 4], ['harpie,harpie', 1, 5]] },
    choses: [{ x: 14, y: 38, nom: 'panneau', dire: [['', [['recit', 'DELPHES — suivre la route, passer le pont, garder l’espoir.'], ['recit', 'Ajouté au couteau : « On peut sauvegarder partout, depuis le menu. »']]]] },
      { x: 12, y: 16, nom: 'statue', dire: [['', [['recit', 'Une statue d’Hermès, protecteur des voyageurs. « Celui qui fuit un combat inutile ne perd rien. »']]]] }],
    pnj: [{ id: 'berger', f: 'berger', x: 23, y: 36, d: 'b', dire: [['', [['dit', 'berger', 'Repose-toi, la soupe est chaude.'], ['soin'], ['recit', 'Toute l’équipe a récupéré.'], ['dit', 'berger', 'Plus tu chasses au même endroit, moins les bêtes se montrent. Elles ne sont pas idiotes, elles.'], ['dit', 'berger', 'Et à l’ouest, avant le sanctuaire, il y a une grotte avec une chouette gravée. Personne n’a jamais su l’ouvrir.']]]] }],
    coffres: [{ x: 27, y: 37, o: 'or', n: 40 }, { x: 26, y: 8, o: 'linothorax', n: 1 }, { x: 4, y: 12, o: 'encens', n: 2 }],
  });
}
carte('autel_athena', Object.assign({
  nom: 'Grotte de la Chouette', type: 'antre', musique: 'antre', sorties: { 1: ['route', '3'] }, autel: 'athena', besoin: 'myrto',
}, SALLES.C1));

/* ------------------------------------------------------------------ Sanctuaire de Delphes */
{
  const T = new Trace(32, 32, '.', 23);
  T.bord('#', 2.4, 1.4); T.rect(8, 13, 16, 7, 'a', true); T.ligne([[15, 31], [15, 20]], 2, 'a', true); T.rect(14, 12, 4, 2, 'a', true);
  T.rect(24, 0, 2, 12, ':', true); T.ligne([[24, 11], [24, 16]], 2, ':', true); T.rect(23, 3, 4, 1, '#', true);
  T.set(24, 3, 'z', true).set(25, 3, 'z', true); T.set(24, 0, '2', true).set(25, 0, '2', true); T.set(15, 31, '1', true).set(16, 31, '1', true);
  T.ligne([[7, 17], [7, 24]], 1, ':', true); T.ligne([[24, 19], [24, 24], [17, 24]], 1, ':', true);
  // l'autel d'Hermès : deux fosses à combler
  T.pose(2, 3, ['#######', '#.....#', '#.....#', '###O###', '  .O.  ', '  ...  ']);
  T.ligne([[5, 9], [5, 13], [8, 13]], 1, '.', true);
  for (const x of [9, 12, 19, 22]) { T.set(x, 14, 'l', true); T.set(x, 18, 'l', true); }
  const B = [['temple', 11, 7, '3'], ['hospice', 5, 21, '4'], ['grande_statue', 15, 16], ['autel', 5, 4], ['panneau', 14, 27], ['trepied', 13, 13], ['trepied', 18, 13]];
  B.forEach(b => { const K = BATI[b[0]]; for (let j = -1; j <= K[1]; j++) for (let i = -1; i <= K[0]; i++) T.fixe.add((b[1] + i) + ',' + (b[2] + j)); });
  T.seme('c', 14, '.', 1).seme('o', 12, '.', 1).seme('f', 26, '.', 0).seme('h', 24, '.', 0).seme('k', 4, '.', 1);
  carte('sanctuaire', {
    nom: 'Sanctuaire de Delphes', type: 'ext', musique: 'sanctuaire', decor: T.lignes().map(l => l.replace(/z/g, 'Z')), argile: 2, batis: B,
    barrieres: { Z: 'python_vaincu' },
    sorties: { 1: ['route', '2'], 2: ['arcadie', '1'], 3: ['temple', '1'], 4: ['hospice', '1'] },
    choses: [{ x: 5, y: 4, nom: 'autel', dire: [['!hermes', [['recit', 'Un petit autel couvert de cailloux, un par voyageur. Tu ajoutes le tien.'], ['son', 'don'], ['eclair'], ['dieu', 'hermes'], ['xp', 60]]], ['', [['recit', 'Les cailloux des voyageurs. Le tien est encore en haut.']]]] },
      { x: 14, y: 27, nom: 'panneau', dire: [['', [['recit', '« Connais-toi toi-même. » Dessous, plus petit : « Les offrandes se déposent avant la question, pas après. »']]]] },
      { x: 15, y: 16, nom: 'statue', dire: [['', [['recit', 'Apollon, terrassant le serpent Python. Le sculpteur a donné au serpent un regard étrangement triste.']]]] }, { x: 16, y: 16, nom: 'statue', dire: [['', [['recit', 'Apollon, terrassant le serpent Python. Le sculpteur a donné au serpent un regard étrangement triste.']]]] }],
    pnj: [
      { id: 'portier', f: 'garde', x: 23, y: 5, d: 'b', dire: [['!python_vaincu', [['dit', 'garde', 'Le col d’Arcadie est fermé. Ordre des prêtresses : personne ne passe tant que l’Oracle se tait.']]], ['', [['dit', 'garde', 'Le col est ouvert. Il y a un lion, là-haut. Un vrai. Ne lui parle pas de moi.']]]] },
      { id: 'pelerin', f: 'femme', x: 19, y: 21, d: 'g', dire: [['!python_vaincu', [['dit', 'femme', 'J’ai marché onze jours pour poser une question. Elle a ouvert la bouche, et rien. Pas un souffle.']]], ['', [['dit', 'femme', 'Le sol a tremblé, puis tu es sorti du temple. Je ne pose pas de question. J’en avais une, pourtant.']]]] },
      { id: 'pretre', f: 'pretresse', x: 13, y: 21, d: 'd', dire: [['', [['dit', 'pretresse', 'Dans l’antre, si tu t’égares dans une salle, appelle l’Oracle depuis le menu. Muette ou non, elle envoie encore des visions.']]]] }],
    coffres: [{ x: 28, y: 20, o: 'nectar', n: 1 }, { x: 4, y: 28, o: 'asphodele', n: 1 }],
    indices: ['Une fosse se comble avec une motte crue.', 'On ne façonne que sur un sol ferme : fais naître la motte devant la fosse, puis pousse-la dedans.'],
  });
}
{
  const T = new Trace(13, 14, '#', 2); T.rect(1, 2, 11, 11, 'a'); T.set(6, 13, '1'); T.set(6, 2, 'a'); T.pose(1, 2, ['l..aaaaa..l'.replace(/\./g, 'a')]);
  for (const y of [5, 8, 11]) { T.set(2, y, 'l'); T.set(10, y, 'l'); }
  T.set(6, 1, 'Z').set(6, 0, '2');
  carte('temple', {
    nom: 'Temple d’Apollon', type: 'temple', musique: 'sanctuaire', decor: T.lignes(), batis: [['trepied', 4, 4], ['trepied', 8, 4], ['tapis', 5, 9]],
    barrieres: { Z: 'myrto' }, sorties: { 1: ['sanctuaire', '3'], 2: ['a_entree', '1'] },
    pnj: [
      { id: 'pythie', f: 'pythie', x: 6, y: 4, d: 'b', dire: [
        ['!livre', [['recit', 'La Pythie se lève. Ses lèvres bougent. Aucun son n’en sort.'], ['flag', 'livre'], ['dit', 'myrto', 'Ne la force pas. Trois jours qu’elle essaie.'], ['dit', 'nikias', 'Je… j’apportais une amphore.'], ['recit', 'La Pythie pose la main sur l’amphore. La terre cuite frémit et une image s’y dessine : un serpent, enroulé sous le temple.'], ['dit', 'myrto', 'Python ! Il dort sous nos pieds depuis qu’Apollon l’a vaincu. S’il s’est réveillé…'], ['dit', 'myrto', 'Je suis Myrto, je garde la source. Et toi, tu as de la glaise vivante au bout des doigts. Ne fais pas l’innocent.'], ['dit', 'nikias', 'Ça date de ce matin.'], ['dit', 'myrto', 'Alors on descend. L’onde et l’argile, ça s’entend bien.'], ['rejoint', 'myrto'], ['flag', 'myrto'], ['recit', 'Le DON DE L’ONDE éteint les flammes, fait grimper les vignes sèches et dissout l’argile crue à distance. Tu récupères alors cette argile.'], ['recit', 'Derrière la Pythie, le passage de l’antre s’est ouvert.']]],
        ['!python_vaincu', [['recit', 'La Pythie désigne le passage, derrière elle. Elle ferme les yeux. Tu te sens mieux.'], ['soin']]],
        ['echo_vaincue&!fin', [['script', 'epilogue']]],
        ['fin', [['dit', 'pythie', 'Au sud, le sable a recouvert une énigme. Quand tu seras prêt, il faudra la lui rendre.'], ['soin']]],
        ['', [['recit', 'La Pythie montre le nord : la montagne d’Arcadie. Elle ferme les yeux. Tu te sens mieux.'], ['soin']]]] },
      { id: 'myrto_pnj', f: 'myrto', x: 8, y: 6, d: 'g', si: '!myrto', dire: [['', [['dit', 'myrto', 'La Pythie est devant toi. Approche doucement.']]]] }],
  });
}
carte('hospice', {
  nom: 'Hospice des pèlerins', type: 'int', musique: 'sanctuaire', decor: interieur(12, 9), sorties: { 1: ['sanctuaire', '4'] },
  batis: [['lit', 1, 2], ['lit', 3, 2], ['comptoir', 8, 3], ['etagere', 5, 1], ['table', 2, 6], ['tonneau', 10, 6]],
  pnj: [{ id: 'hosp', f: 'pretresse', x: 5, y: 4, d: 'b', dire: [['', [['choix', 'Une paillasse pour la nuit ? L’offrande est de 10 drachmes.', [['Dormir (10)', [['paie', 10, [['fondu'], ['soin'], ['recit', 'Toute l’équipe a récupéré.']], [['dit', 'pretresse', 'Garde tes drachmes. Dors.'], ['fondu'], ['soin']]]]], ['Plus tard', []]]]]]] },
    { id: 'vend', f: 'marchand', x: 9, y: 2, d: 'b', auComptoir: true, dire: [['', [['dit', 'marchand', 'Souvenirs, onguents, armes bénites. Surtout des souvenirs.'], ['boutique', ['figues', 'myrrhe', 'nectar', 'asphodele', 'encens', 'maillet', 'thyrse', 'aulos', 'linothorax', 'himation']]]]] }],
});

/* ------------------------------------------------------------------ Antre de Python */
function galerie(id, l, h, s, f) { const T = new Trace(l, h, '#', s); f(T); return T.lignes(); }
carte('a_entree', {
  nom: 'Antre de Python', type: 'antre', musique: 'antre', fond: 'antre', argile: 1, sorties: { 1: ['temple', '2'], 2: ['s1', '1'] },
  decor: galerie('a', 15, 20, 3, T => { T.rect(5, 14, 5, 4, '.').rect(2, 8, 5, 4, '.').rect(8, 3, 5, 5, '.').ligne([[7, 18], [7, 10], [4, 10]], 1, '.').ligne([[6, 9], [10, 9], [10, 6]], 1, '.').ligne([[10, 3], [10, 1]], 1, '.').rect(10, 12, 3, 3, '.').ligne([[8, 15], [11, 15], [11, 13]], 1, '.').set(7, 19, '1').set(10, 0, '2').set(3, 8, '~').set(2, 8, '~').set(2, 9, '~').set(6, 14, 'l').set(9, 14, 'l'); }),
  rencontres: { taux: 19, groupes: [['ombre', 3], ['carcinos', 2], ['ombre,ombre', 2], ['ombre,carcinos', 2]] }, coffres: [{ x: 12, y: 12, o: 'maillet', n: 1 }, { x: 2, y: 11, o: 'figues', n: 2 }],
  choses: [],
});
const passe = (id, nom, type, avant, apres, s, plus) => carte(id, Object.assign({ nom, type, musique: type === 'laby' ? 'laby' : 'antre', fond: type, enigme: true, sorties: { 1: avant, 2: apres } }, s, plus));
passe('s1', 'Salle des fosses', 'antre', ['a_entree', '2'], ['s2', '1'], SALLES.A2, { xp: 50, intro: ['salle', 'Les blocs de pierre se poussent, mais ne se tirent pas. Si tu te bloques, ouvre le menu, onglet Oracle : tu peux y remettre la salle en place et demander des indices.'] });
passe('s2', 'Salle des flammes', 'antre', ['s1', '2'], ['a_galerie', '1'], SALLES.A3, { xp: 60 });
carte('a_galerie', {
  nom: 'Galerie des colonnes', type: 'antre', musique: 'antre', fond: 'antre', argile: 1, sorties: { 1: ['s2', '2'], 2: ['s3', '1'] },
  decor: galerie('a', 17, 17, 8, T => { T.rect(6, 11, 5, 4, '.').rect(1, 5, 6, 5, '.').rect(10, 5, 6, 5, '.').ligne([[8, 15], [8, 7], [4, 7]], 1, '.').ligne([[8, 7], [12, 7]], 1, '.').ligne([[8, 7], [8, 1]], 1, '.').set(8, 16, '1').set(8, 0, '2').set(3, 5, 'l').set(5, 9, 'l').set(11, 5, 'l').set(14, 9, 'l').set(1, 8, '~').set(1, 9, '~').set(2, 9, '~').rect(7, 2, 3, 2, '.'); }),
  rencontres: { taux: 19, groupes: [['ombre,ombre', 3], ['carcinos,ombre', 3], ['sparte', 2], ['carcinos,carcinos', 1], ['ombre,ombre,ombre', 1, 5]] }, coffres: [{ x: 1, y: 5, o: 'thyrse', n: 1 }, { x: 15, y: 5, o: 'or', n: 70 }, { x: 15, y: 9, o: 'nectar', n: 1 }],
  choses: [],
});
passe('s3', 'Salle des vignes', 'antre', ['a_galerie', '2'], ['a_geole', '1'], SALLES.A4, { xp: 80 });
carte('a_geole', {
  nom: 'Geôle oubliée', type: 'antre', musique: 'antre', fond: 'antre', argile: 1, sorties: { 1: ['s3', '2'], 2: ['s4', '1'] },
  decor: galerie('a', 13, 13, 4, T => { T.rect(1, 3, 11, 7, '.').ligne([[6, 11], [6, 10]], 1, '.').ligne([[6, 2], [6, 1]], 1, '.').set(6, 12, '1').set(6, 0, '2').set(6, 2, 'Z').set(3, 9, 'l').set(9, 9, 'l'); }),
  batis: [['bassin', 10, 6]], barrieres: { Z: 'dorion' }, coffres: [{ x: 1, y: 3, o: 'aulos', n: 1 }, { x: 11, y: 3, o: 'asphodele', n: 1 }],
  choses: [{ x: 10, y: 6, nom: 'bassin', dire: [['', [['recit', 'Une source tiède coule dans la pierre. Tu bois.'], ['soin'], ['recit', 'Toute l’équipe a récupéré.']]]] }],
  pnj: [{ id: 'dorion_pnj', f: 'dorion', x: 6, y: 5, d: 'b', si: '!dorion', dire: [['', [
    ['dit', 'dorion', 'Des vivants ! Enfin ! Vous n’auriez pas du fromage ?'], ['dit', 'myrto', 'Un satyre. Évidemment.'], ['dit', 'dorion', 'Dorion, musicien. J’étais venu jouer pour le serpent. Ça l’endort, d’habitude. Mais là, il n’entend plus rien : on lui a volé les oreilles, ou quelque chose du genre.'], ['dit', 'nikias', 'Et la porte derrière toi ?'], ['dit', 'dorion', 'Elle s’ouvre au vent. J’aurais pu partir. Seulement, tout seul, dans le noir… Bref. Je vous accompagne, pour VOUS rassurer.'],
    ['rejoint', 'dorion'], ['flag', 'dorion'], ['recit', 'Le DON DU SOUFFLE fait glisser une motte crue en ligne droite jusqu’au premier obstacle. Il fait aussi tourner les moulins et éteint les feux.']]]] }],
});
passe('s4', 'Salle des courants', 'antre', ['a_geole', '2'], ['s5', '1'], SALLES.A5, { xp: 90, intro: ['marbre', 'Le sol de marbre, plus clair, refuse l’argile : on ne peut pas y façonner de motte. Mais une motte y glisse très bien.'] });
passe('s5', 'Salle du moulin', 'antre', ['s4', '2'], ['a_python', '1'], SALLES.A6, { xp: 100 });
carte('a_python', {
  nom: 'Nid de Python', type: 'antre', musique: 'antre', fond: 'antre', sorties: { 1: ['s5', '2'], 2: ['temple', '2'] },
  decor: galerie('a', 15, 15, 4, T => { T.ile(7, 6, 6, 4.4, '.').ligne([[7, 13], [7, 8]], 1, '.').set(7, 14, '1').set(7, 1, 'Z').set(7, 0, '2').set(7, 2, '.').rect(1, 1, 2, 2, '#'); }), barrieres: { Z: 'python_vaincu' },
  decors: [{ img: 'python', x: 7, y: 5, si: '!python_vaincu' }],
  declics: [{ x: 5, y: 9, l: 5, h: 3, si: '!python_vaincu', script: [
    ['secoue'], ['recit', 'Une masse d’écailles se déroule dans l’ombre. Python ouvre un œil, puis l’autre.'], ['dit', 'python', '…QUI… VOLE… ENCORE… ?'], ['dit', 'dorion', 'Il croit que c’est nous. Il croit que c’est NOUS !'],
    ['boss', ['python'], [['flag', 'python_vaincu'], ['donne', 'serpentine', 1], ['dit', 'python', 'Assez… Vos mains sentent la terre et la source. Pas le vol.'], ['dit', 'myrto', 'Quel vol ? Que garde-t-on, ici ?'], ['dit', 'python', 'La Voix. Je la gardais, petite. Apollon ne m’a pas tué : il m’a donné un travail.'], ['dit', 'python', 'La nuit de l’orage, quelqu’un est venu. Quelqu’un qui parlait avec MA voix. J’ai cru rêver. La Voix est partie vers le nord, sous la montagne, dans la maison sans issue.'], ['dit', 'nikias', 'Le Labyrinthe…'], ['dit', 'python', 'Rapportez-la. Sans elle, les dieux n’ont plus de bouche. Et ceux qui n’ont plus de bouche, on les oublie.'], ['recit', 'Au fond du nid, un escalier remonte droit vers le temple. Au sanctuaire, le col d’Arcadie est désormais ouvert.']]]] }],
});

/* ------------------------------------------------------------------ Arcadie */
{
  const T = new Trace(34, 48, '.', 41);
  T.bord('#', 2.8, 1.8); T.ile(8, 20, 3, 4, '#'); T.ile(25, 30, 4, 3, '#'); T.ile(16, 14, 3, 2, '#'); T.ile(5, 40, 2, 3, '#');
  T.ligne([[33, 21], [22, 21], [22, 18], [12, 18], [12, 24], [0, 24]], 2, '~');
  T.ligne([[24, 47], [24, 40], [14, 40], [14, 30], [17, 30], [17, 12], [22, 12], [22, 7], [16, 7], [16, 3]], 2, ':', true);
  T.rect(17, 18, 2, 2, '%', true); T.set(24, 47, '1', true).set(25, 47, '1', true);
  T.rect(16, 4, 2, 2, ':', true); T.rect(12, 8, 1, 1, '.');
  T.rect(17, 34, 11, 5, '.', true); T.ligne([[16, 36], [22, 36], [22, 38]], 1, ':', true); T.rect(3, 29, 7, 6, '.', true); T.ligne([[9, 32], [14, 32]], 1, '.', true); T.rect(25, 10, 6, 6, '.', true); T.ligne([[23, 12], [26, 12]], 1, '.', true); T.rect(4, 9, 7, 6, '.', true); T.ligne([[10, 11], [17, 11]], 1, '.', true); T.set(11, 11, 'R', true); for (const y of [9, 10, 12, 13]) T.set(11, y, '#', true);
  // le col : passage obligé vers le lion
  for (let x = 0; x < 34; x++) if (x !== 22 && x !== 23) T.set(x, 8, '#', true); T.rect(22, 8, 2, 1, ':', true);
  const B = [['halte', 20, 34, '3'], ['porche', 15, 1, '2'], ['porche', 5, 28, '4'], ['puits', 27, 36], ['panneau', 23, 42], ['statue', 14, 5], ['statue', 19, 5]];
  T.set(16, 3, 'R', true); T.set(17, 3, '#', true); T.set(15, 3, '#', true);
  B.forEach(b => { const K = BATI[b[0]]; for (let j = -1; j <= K[1]; j++) for (let i = -1; i <= K[0]; i++) T.fixe.add((b[1] + i) + ',' + (b[2] + j)); });
  T.seme('n', 44, '.', 1).seme('c', 14, '.', 1).seme('k', 20, '.', 1).seme('h', 60, '.', 0).seme('f', 20, '.', 0);
  carte('arcadie', {
    nom: 'Monts d’Arcadie', type: 'ext', teinte: 'montagne', musique: 'arcadie', fond: 'montagne', decor: T.lignes(), argile: 2, batis: B,
    sorties: { 1: ['sanctuaire', '2'], 2: ['l_entree', '1'], 3: ['halte', '1'], 4: ['autel_poseidon', '1'] },
    rencontres: { taux: 20, groupes: [['loup,loup', 3], ['stymphale', 2], ['stymphale,loup', 3], ['centaure', 2], ['centaure,loup', 2, 8], ['stymphale,stymphale,loup', 1, 8]] },
    decors: [{ img: 'lion', x: 23, y: 9, si: '!lion_vaincu' }],
    declics: [{ x: 21, y: 10, l: 5, h: 2, si: '!lion_vaincu', script: [
      ['dit', 'xanthe', 'Reculez ! Il est à moi !'], ['recit', 'Une Amazone fait face au plus gros lion que tu aies jamais vu. Sa lance est brisée. Son sourire, non.'], ['dit', 'xanthe', 'Trois jours que je le frappe. Sa peau arrête tout. Vous avez une idée, les bergers ?'], ['dit', 'nikias', 'Potier. Et oui : la boue, puis le feu. Tout ce qui cuit finit par casser.'], ['dit', 'xanthe', 'Ça me plaît. Je fournis le feu.'],
      ['rejoint', 'xanthe'], ['flag', 'xanthe'], ['recit', 'Le DON DE LA BRAISE cuit une motte crue : elle devient une terre cuite, trop lourde pour le vent, mais solide dans l’eau. Il allume aussi les feux et brûle les ronces.'],
      ['boss', ['lion'], [['flag', 'lion_vaincu'], ['donne', 'peaulion', 1], ['dit', 'xanthe', 'Xanthe, fille de personne. Mes sœurs m’ont envoyée chercher pourquoi nos prières ne reçoivent plus de réponse.'], ['dit', 'dorion', 'Chez nous aussi. Même Pan ne râle plus. C’est très inquiétant.'], ['dit', 'myrto', 'Alors nous cherchons la même voix. Le Labyrinthe est juste là-haut.'], ['dit', 'xanthe', 'Des ronces en bouchent l’entrée. Enfin. Pour l’instant.']]]] }],
    choses: [{ x: 23, y: 42, nom: 'panneau', dire: [['', [['recit', 'ARCADIE — altitude : beaucoup. La Halte des bergers est au premier embranchement.']]]] },
      { x: 14, y: 5, nom: 'statue', dire: [['', [['recit', 'Dédale, architecte. Il tient un plan. Le plan est vierge.']]]] }, { x: 19, y: 5, nom: 'statue', dire: [['', [['recit', 'Icare. La statue n’a plus d’ailes. En a-t-elle déjà eu ?']]]] }],
    pnj: [{ id: 'chevrier', f: 'berger', x: 25, y: 38, d: 'g', dire: [['', [['dit', 'berger', 'Avant, je chantais et la montagne reprenait le refrain. On faisait une bonne équipe.'], ['dit', 'berger', 'À l’ouest du chemin, il y a une grotte où l’on entend la mer. En pleine montagne. Je n’y vais pas.']]]] }],
    coffres: [{ x: 29, y: 14, o: 'nectar', n: 2 }, { x: 5, y: 13, o: 'sandales', n: 1 }, { x: 26, y: 35, o: 'ambroisie', n: 1 }],
  });
}
carte('halte', {
  nom: 'Halte des bergers', type: 'int', musique: 'arcadie', decor: interieur(12, 9), sorties: { 1: ['arcadie', '3'] },
  batis: [['lit', 1, 2], ['lit', 3, 2], ['foyer', 5, 1], ['comptoir', 8, 3], ['table', 2, 6], ['tonneau', 10, 6]],
  pnj: [{ id: 'hal', f: 'femme', x: 5, y: 4, d: 'b', dire: [['', [['choix', 'Le lit est à 15 drachmes, le feu est gratuit.', [['Dormir (15)', [['paie', 15, [['fondu'], ['soin'], ['recit', 'Toute l’équipe a récupéré.']], [['dit', 'femme', 'Près du feu, alors. C’est gratuit, je l’ai dit.'], ['fondu'], ['soin']]]]], ['Plus tard', []]]]]]] },
    { id: 'vend2', f: 'marchand', x: 9, y: 2, d: 'b', auComptoir: true, dire: [['', [['dit', 'marchand', 'Mon cousin de Delphes vend des souvenirs. Moi, je vends de quoi en revenir.'], ['boutique', ['figues', 'ambroisie', 'nectar', 'asphodele', 'myrrhe', 'encens', 'marteau', 'trident', 'lyre', 'sarisse', 'bronze', 'gorgoneion']]]]] }],
});
carte('autel_poseidon', Object.assign({ nom: 'Grotte de la Houle', type: 'antre', musique: 'antre', sorties: { 1: ['arcadie', '4'] }, autel: 'poseidon', besoin: 'xanthe', intro: ['feux', 'Deux signes sont gravés au pied des torches. Un SOLEIL : le feu doit brûler. Une LUNE : le feu doit s’éteindre. La porte au sceau de flamme attend que toutes soient justes.'] }, SALLES.C2));

/* ------------------------------------------------------------------ Labyrinthe */
const RL = [['gorgone', 2], ['sparte,sparte', 3], ['automate', 2], ['gorgone,sparte', 3], ['automate,automate', 2, 9], ['gorgone,gorgone,sparte', 1, 10]];
carte('l_entree', {
  nom: 'Labyrinthe', type: 'laby', musique: 'laby', fond: 'laby', argile: 1, sorties: { 1: ['arcadie', '2'], 2: ['s6', '1'] },
  decor: ['########2########', '#.......,.......#', '#.#####.,.#####.#', '#.#...#...#...#.#', '#.#.#.#####.#.#.#', '#...#.......#...#', '###.#.#####.#.###', '#...#.#...#.#...#', '#.###.#.#.#.###.#', '#.....#.#.#.....#', '#####.#.#.#.#####', '#.....#.#.#.....#', '#.#####.#.#####.#', '#.......#.......#', '#######.,.#######', '########1########'].map((l, y) => y === 13 ? '#.......,.......#' : y === 12 ? '#.#####.#.#####.#' : l),
  rencontres: { taux: 20, groupes: RL }, coffres: [{ x: 7, y: 7, o: 'or', n: 120 }, { x: 4, y: 3, o: 'ambroisie', n: 2 }, { x: 12, y: 3, o: 'asphodele', n: 1 }], choses: [],
});
passe('s6', 'Salle des torches', 'laby', ['l_entree', '2'], ['s7', '1'], SALLES.B1, { xp: 140, intro: ['feux', 'Deux signes sont gravés au pied des torches. Un SOLEIL : le feu doit brûler. Une LUNE : le feu doit s’éteindre. La porte au sceau de flamme attend que toutes soient justes.'] });
passe('s7', 'Salle du gué', 'laby', ['s6', '2'], ['l_galerie', '1'], SALLES.B2, { xp: 150 });
carte('l_galerie', {
  nom: 'Couloirs de Dédale', type: 'laby', musique: 'laby', fond: 'laby', argile: 1, sorties: { 1: ['s7', '2'], 2: ['s8', '1'] },
  decor: ['########2########', '#.....#.,.#.....#', '#.###.#...#.###.#', '#.#...###.#...#.#', '#.#.#.....#.#.#.#', '#.#.#######.#.#.#', '#.#.........#.#.#', '#.###.#####.###.#', '#...#.#...#.#...#', '###.#.#.#.#.#.###', '#...#...#...#...#', '#.#####.#.#####.#', '#.......#.......#', '#######.,.#######', '########1########'].map((l, y) => y === 12 ? '#.......,.......#' : l),
  rencontres: { taux: 20, groupes: RL }, batis: [['bassin', 9, 8]], coffres: [{ x: 3, y: 4, o: 'marteau', n: 1 }, { x: 13, y: 4, o: 'lyre', n: 1 }, { x: 7, y: 8, o: 'nectar', n: 2 }], choses: [{ x: 9, y: 8, nom: 'bassin', dire: [['', [['recit', 'Une source tiède coule dans la pierre. Tu bois.'], ['soin'], ['recit', 'Toute l’équipe a récupéré.']]]] }],
});
passe('s8', 'Salle des vents', 'laby', ['l_galerie', '2'], ['s9', '1'], SALLES.B3, { xp: 170 });
passe('s9', 'Salle des moulins', 'laby', ['s8', '2'], ['l_minotaure', '1'], SALLES.B4, { xp: 180 });
carte('l_minotaure', {
  nom: 'Cœur du Labyrinthe', type: 'laby', musique: 'laby', fond: 'laby', sorties: { 1: ['s9', '2'], 2: ['s10', '1'] }, barrieres: { Z: 'minotaure_vaincu' },
  decor: ['#######2#######', '#######Z#######', '#.............#', '#.l.........l.#', '#.............#', '#.............#', '#......,......#', '#.............#', '#.............#', '#.l.........l.#', '#.............#', '#######.#######', '#######1#######'],
  decors: [{ img: 'minotaure', x: 7, y: 4, si: '!minotaure_vaincu' }], coffres: [{ x: 1, y: 2, o: 'trident', n: 1 }, { x: 13, y: 2, o: 'ambroisie', n: 2 }],
  choses: [],
  declics: [{ x: 1, y: 7, l: 13, h: 2, si: '!minotaure_vaincu', script: [
    ['secoue'], ['dit', 'minotaure', 'DEHORS. ELLE DORT. PERSONNE NE LA RÉVEILLE.'], ['dit', 'xanthe', 'Il parle, celui-là ?'], ['dit', 'dorion', 'Pire. Il protège quelqu’un.'],
    ['boss', ['minotaure'], [['flag', 'minotaure_vaincu'], ['dit', 'minotaure', 'Elle… me parlait. La nuit. Avec toutes les voix. Personne ne m’avait jamais parlé.'], ['dit', 'myrto', 'Qui, elle ?'], ['dit', 'minotaure', 'Celle qui n’a jamais eu la sienne. Ne lui faites pas de mal.'], ['recit', 'Le Minotaure s’écarte. Au creux de sa main brille un éclat de foudre pétrifiée.'], ['son', 'don'], ['eclair'], ['dieu', 'zeus'], ['soin'], ['recit', 'Un peu de paix : toute l’équipe a récupéré.']]]] }],
});
passe('s10', 'Dernière salle de Dédale', 'laby', ['l_minotaure', '2'], ['l_echo', '1'], SALLES.B5, { xp: 260 });
carte('l_echo', {
  nom: 'Chambre d’Écho', type: 'laby', musique: 'silence', fond: 'echo', sorties: { 1: ['s10', '2'] },
  decor: ['###############', '#####.....#####', '###.........###', '##...........##', '##...........##', '#.............#', '#......,......#', '#......,......#', '##.....,.....##', '##.....,.....##', '###....,....###', '#####..,..#####', '#######,#######', '#######1#######'],
  decors: [{ img: 'echo', x: 7, y: 4, si: '!echo_vaincue' }], choses: [],
  declics: [{ x: 5, y: 7, l: 5, h: 2, si: '!echo_vaincue', script: [
    ['recit', 'Une nymphe flotte au centre de la salle. Autour d’elle tournent des milliers de voix : des prières, des berceuses, des disputes. La Voix de Delphes est au milieu.'],
    ['dit', 'nikias', 'Rends la Voix à la Pythie !'], ['dit', 'echo', '…à la Pythie… la Pythie…'], ['dit', 'myrto', 'C’est Écho. Héra l’a condamnée à ne répéter que la fin des phrases des autres.'], ['dit', 'dorion', 'Jusqu’à ce qu’elle trouve une voix pour parler la première. Oh.'],
    ['dit', 'echo', 'PENDANT MILLE ANS, J’AI DIT LES MOTS DES AUTRES. MAINTENANT, VOUS ALLEZ ÉCOUTER LES MIENS.'], ['recit', 'Écho retient le dernier don employé contre elle et n’en craint presque plus rien. Varie tes attaques.'],
    ['boss', ['echo'], [['flag', 'echo_vaincue'], ['script', 'apres_echo']], 'final']] }],
});
S.apres_echo = [
  ['recit', 'Les voix volées s’envolent une à une par les fissures du plafond. Il n’en reste qu’une, posée dans les mains d’Écho.'],
  ['dit', 'echo', '…les miens… les miens…'], ['dit', 'xanthe', 'Elle ne peut déjà plus. On la reprend et on s’en va ?'],
  ['choix', 'Que fais-tu ?', [
    ['Façonner une voix d’argile', [['flag', 'don_echo'], ['recit', 'Tu façonnes une petite flûte ronde, comme celles des enfants de Kalydra. Myrto l’humecte, Xanthe la cuit, Dorion y souffle la première note.'], ['recit', 'Écho la porte à ses lèvres. Le son qui en sort n’a jamais été entendu par personne.'], ['dit', 'echo', '…Merci.'], ['dit', 'dorion', 'Ce n’est pas une répétition, ça. Ça vient d’elle.']]],
    ['Reprendre la Voix sans un mot', [['recit', 'Écho ouvre les doigts et laisse partir la Voix. Elle te regarde t’éloigner. Personne ne dit rien, et la salle ne répond pas.']]]]],
  ['recit', 'La Voix de Delphes tient dans ta main, tiède comme un oiseau. Elle vous ramène d’elle-même vers le temple.'], ['fondu'], ['va', 'temple', 6, 6, 'h'], ['script', 'epilogue']];
S.epilogue = [
  ['musique', 'sanctuaire'], ['recit', 'Tu ouvres la main. La Voix traverse le temple et se pose sur la gorge de la Pythie.'], ['eclair'], ['dit', 'pythie', 'Ah. Que c’est long, trois jours, quand on connaît la fin.'],
  ['si', 'don_echo', [['dit', 'pythie', 'Tu as donné une voix à celle qui l’avait volée. Cela, je ne l’avais pas vu venir. Cela n’arrive jamais.']], [['dit', 'pythie', 'Tu as rendu ce qui était volé. La montagne, elle, restera muette. Il faudra vivre avec.']]],
  ['dit', 'pythie', 'Mais écoute, potier. Écho n’a pas eu cette idée seule. Un silence est venu lui souffler à l’oreille.'], ['dit', 'pythie', 'Il avance. Au sud, au bord du grand fleuve, le Sphinx vient d’oublier sa propre énigme.'], ['dit', 'xanthe', 'Un voyage en bateau ?'], ['dit', 'dorion', 'Un voyage en bateau. Je vomis en bateau.'], ['dit', 'myrto', 'La source gardera Delphes. Moi, je viens.'], ['dit', 'nikias', 'Il me faut juste le temps de prévenir ma tante.'],
  ['flag', 'fin'], ['fin']];
S.ouverture = [['recit', 'On raconte que tout ce que les dieux avaient à dire, ils le disaient à Delphes, par la bouche d’une seule femme.'], ['recit', 'Un soir d’orage, elle ouvrit les lèvres, et rien n’en sortit.'], ['recit', 'À une demi-journée de marche de là, un potier dormait encore.'], ['fondu']];
S.autel_athena = [['recit', 'La chouette de pierre tourne la tête vers toi. Elle a l’air d’approuver.'], ['son', 'don'], ['eclair'], ['dieu', 'athena'], ['donne', 'chouette', 1], ['xp', 70]];
S.autel_poseidon = [['recit', 'De l’eau salée coule de la roche. Au loin, très loin dessous, quelque chose de grand se retourne.'], ['son', 'don'], ['eclair'], ['dieu', 'poseidon'], ['xp', 220]];

/* autels des grottes : posés sur la sortie du haut */
for (const id of ['autel_athena', 'autel_poseidon']) {
  const c = cartes[id], g = c.autel; let x, y; c.plan.forEach((l, j) => { const i = l.indexOf('2'); if (i >= 0) { x = i; y = j; } });
  c.enigme = true; c.xp = 0;
  for (const k of ['plan', 'sol']) c[k] = c[k].map((l, j) => j === y ? l.replace('2', k === 'plan' ? '#' : '@') : l);
  c.but = [x, y + 1]; c.choses = [{ x, y, nom: 'autel', dire: [['!' + g, [['script', c.id]]], ['', [['recit', 'L’autel est tiède. Le dieu t’a déjà répondu.']]]] }];
}
/* poteries visibles près des salles de passage */
module.exports = { cartes, scripts: S, BATI };
if (require.main === module) {
  const dep = path.join(__dirname, '../js/cartes.js');
  fs.writeFileSync(dep, '/* Fichier produit par outils/monde.js : ne pas modifier à la main. */\n(function (r) {\n  var api = ' + JSON.stringify({ cartes, scripts: S, BATI }).replace(/\},"/g, '},\n"') + ';\n  if (typeof module !== "undefined") module.exports = api; else r.Monde = api;\n})(this);\n');
  console.log(Object.keys(cartes).length + ' cartes écrites');
}
