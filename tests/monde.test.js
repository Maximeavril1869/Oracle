/* node --test tests/*.test.js */
const test = require('node:test'), A = require('node:assert');
const E = require('../js/enigme.js'), M = require('../js/cartes.js'), D = require('../js/donnees.js'), C = require('../js/combat.js'), { graine, combat } = require('./robot.js');
const { cartes, scripts } = M, DS = ['h', 'b', 'g', 'd'];
/* cases accessibles avec ces drapeaux ; mode « énigmes faites » : portes et fosses franchissables */
function atteint(id, dep, flags, libre) {
  const c = cartes[id], S = E.charge(c); S.resolu = true; S.z = !c.barrieres || flags.includes(c.barrieres.Z);
  const occ = (x, y) => (c.pnj || []).some(p => p.x === x && p.y === y && !p.bouge && !p.si) || (c.coffres || []).some(p => p.x === x && p.y === y) || (libre && libre(x, y));
  const vu = new Set([dep.join()]), f = [dep]; while (f.length) { const [x, y] = f.pop(); for (const d of DS) { const X = x + E.DIR[d][0], Y = y + E.DIR[d][1], k = X + ',' + Y; if (vu.has(k) || X < 0 || Y < 0 || X >= c.l || Y >= c.h || occ(X, Y)) continue; const t = E.terr(S, X, Y); if (E.mur(S, X, Y) && !('O~^vR'.includes(t) && c.enigme) && !(t === 'O' && !c.enigme) && !(t === 'R' && flags.includes('braise'))) continue; vu.add(k); f.push([X, Y]); } } return vu;
}
const trouve = (id, z) => { const r = []; cartes[id].plan.forEach((l, y) => { for (let x = 0; x < l.length; x++) if (l[x] === z) r.push([x, y]); }); return r; };
const depart = id => trouve(id, '1')[0];
test('combat : chaque événement porte l’état de son instant, pas celui de la fin du tour', () => {
  const eq = [C.heros('nikias', 1)], f = C.nouveau(eq, ['sanglier'], { objets: {}, faveur: 0, dieux: [] }, () => .5), avant = eq[0].pv;
  const L = C.tour(f, { 0: { type: 'coup', cible: 0 } }), coup = L.find(e => e.t === 'degats' && e.c === 'h0');
  A.ok(eq[0].pv < avant); A.strictEqual(L[0].vu.h0.pv, avant); A.strictEqual(coup.vu.h0.pv, avant - coup.v);
  A.ok(L.slice(0, L.indexOf(coup)).every(e => e.vu.h0.pv === avant));
});

test('combat : l’ordre annoncé est celui joué, et se garder passe devant', () => {
  const eq = [C.heros('nikias', 1)], f = C.nouveau(eq, ['vipere', 'sanglier'], { objets: {}, faveur: 0, dieux: [] }, () => .5);
  const annonce = C.ordre(f).map(z => z.u.camp + z.u.i), joue = C.tour(f, { 0: { type: 'coup', cible: 0 } }).filter(e => e.t === 'debut').map(e => e.c);
  A.deepStrictEqual(joue, annonce.filter(r => joue.includes(r)));
  C.ordre(f); A.strictEqual(C.tour(f, { 0: { type: 'defend' } }).find(e => e.t === 'debut').c, 'h0');
});

test('les sorties mènent à une carte et à une porte qui existent', () => { for (const c of Object.values(cartes)) for (const z in c.sorties) { const [v, n] = c.sorties[z]; A.ok(trouve(c.id, z).length, c.id + ' ' + z); A.ok(cartes[v], v); A.ok(trouve(v, n).length || cartes[v].but, c.id + ' → ' + v + ' ' + n); } });
test('tout est accessible : sorties, coffres, personnages, autels', () => { for (const c of Object.values(cartes)) { const T = ['myrto', 'python_vaincu', 'dorion', 'minotaure_vaincu', 'braise'], v = atteint(c.id, depart(c.id), T); for (const z in c.sorties) A.ok(trouve(c.id, z).some(p => v.has(p.join())), c.id + ' sortie ' + z); for (const q of [...(c.coffres || []), ...(c.pnj || []), ...(c.choses || [])]) A.ok(DS.some(d => v.has((q.x + E.DIR[d][0]) + ',' + (q.y + E.DIR[d][1])) || (q.auComptoir && v.has((q.x + 2 * E.DIR[d][0]) + ',' + (q.y + 2 * E.DIR[d][1])))), c.id + ' : ' + JSON.stringify([q.x, q.y, q.o || q.id || q.nom])); } });
test('rien n’est posé dans un mur', () => { for (const c of Object.values(cartes)) for (const q of [...(c.coffres || []), ...(c.pnj || [])]) if (!q.auComptoir) A.ok(!E.mur(E.charge(c), q.x, q.y), c.id + ' ' + JSON.stringify([q.x, q.y, q.o || q.id])); });
test('les verrous de l’histoire tiennent', () => {
  A.ok(!trouve('temple', '2').some(p => atteint('temple', depart('temple'), []).has(p.join())), 'antre fermé sans Myrto');
  A.ok(!trouve('sanctuaire', '2').some(p => atteint('sanctuaire', depart('sanctuaire'), []).has(p.join())), 'col fermé avant Python');
  for (const [id, but] of [['arcadie', '2'], ['a_python', '2'], ['l_minotaure', '2']]) { const z = cartes[id].declics[0]; A.ok(!trouve(id, but).some(p => atteint(id, depart(id), ['python_vaincu', 'minotaure_vaincu', 'braise'], (x, y) => x >= z.x && x < z.x + z.l && y >= z.y && y < z.y + z.h || (cartes[id].decors || []).some(q => Math.abs(x - q.x) <= 1 && y <= q.y && y >= q.y - 1)).has(p.join())), id + ' : le combat est inévitable'); }
  const S = E.charge(cartes.kalydra); A.ok(!E.porteOuverte(S, 15, 3)); A.ok(!E.porteOuverte(S, 15, 3, { x: 18, y: 4 }));
});
test('objets, monstres, dieux et scripts cités existent', () => {
  const v = L => (L || []).forEach(k => { const [t, a, b, c] = k; if (t === 'donne') A.ok(D.OBJETS[a], a); if (t === 'boss') { a.forEach(m => A.ok(D.MONSTRES[m], m)); v(b); } if (t === 'script') A.ok(scripts[a], a); if (t === 'dieu') A.ok(D.DIEUX[a], a); if (t === 'boutique') a.forEach(o => A.ok(D.OBJETS[o], o)); if (t === 'choix') b.forEach(x => v(x[1])); if (t === 'si') { v(b); v(c); } if (t === 'paie') { v(b); v(c); } if (t === 'rejoint') A.ok(D.HEROS[a]); });
  Object.values(scripts).forEach(v); for (const c of Object.values(cartes)) { (c.coffres || []).forEach(q => A.ok(q.o === 'or' || D.OBJETS[q.o], q.o)); [...(c.pnj || []), ...(c.choses || [])].forEach(p => p.dire.forEach(d => v(d[1]))); (c.declics || []).forEach(d => v(d.script)); if (c.rencontres) c.rencontres.groupes.forEach(g => g[0].split(',').forEach(m => A.ok(D.MONSTRES[m], m))); }
});
test('chaque énigme se résout avec la solution enregistrée, et ses dons sont nécessaires', () => {
  const { resout } = require('../outils/solveur.js'); let n = 0;
  for (const c of Object.values(cartes)) {
    if (!c.enigme) continue; n++; A.ok(c.vision && c.vision.length > 1, c.id + ' vision'); A.equal((c.indices || []).length, 2, c.id + ' indices');
    const S = E.charge(c), h = { x: depart(c.id)[0], y: depart(c.id)[1] }, { atteint: va } = require('../outils/solveur.js');
    for (const [a, x, y, d] of c.vision) { A.ok(va(S, h).has(x + ',' + y), c.id + ' geste impossible ' + [a, x, y, d]); h.x = x; h.y = y; if (a === 'P') A.ok(E.pas(S, h, d).pousse, c.id); else A.ok(E.DONS[{ A: 'argile', O: 'onde', S: 'souffle', B: 'braise' }[a]](S, h, d).effet, c.id + ' ' + [a, x, y, d]); }
    const but = c.but || trouve(c.id, '2')[0]; A.ok(va(S, h).has(but.join()), c.id + ' non résolue');
    A.ok(!va(E.charge(c), { x: depart(c.id)[0], y: depart(c.id)[1] }).has(but.join()), c.id + ' ouverte d’avance');
  } A.equal(n, 12);
});
test('règles : l’argile se dissout, cuit, comble et se reprend', () => {
  const S = E.charge({ plan: ['#######', '#.~.^O#', '#######'], argile: 3 }), h = { x: 1, y: 1 };
  const T = E.charge({ plan: ['######', '#..~.#', '#..O.#', '#..^.#', '######'], argile: 3 }); let p = { x: 1, y: 1 };
  A.equal(E.argile(T, p, 'd').effet, 'pose'); A.equal(T.q, 2); A.equal(E.argile(T, p, 'd').effet, 'reprend'); E.argile(T, p, 'd'); A.equal(E.pas(T, p, 'd').pousse.effet, 'dissout'); A.equal(T.q, 3); A.equal(E.terr(T, 3, 1), '~');
  p = { x: 1, y: 2 }; E.argile(T, p, 'd'); A.equal(E.souffle(T, p, 'd').fin.effet, 'comble'); A.equal(E.terr(T, 3, 2), '=');
  p = { x: 1, y: 3 }; E.argile(T, p, 'd'); E.pas(T, p, 'd'); A.equal(T.o['3,3'], 'c'); A.equal(E.souffle(T, p, 'd').effet, undefined);
  A.equal(E.argile(S, h, 'd').rate, 'sol');
});
test('combinaisons de dons et faveur', () => {
  const eq = ['nikias', 'myrto', 'dorion', 'xanthe'].map(i => C.heros(i, 9)), ctx = { objets: {}, faveur: 0, dieux: [] };
  let B = C.nouveau(eq, ['automate'], ctx, graine(3)); C.tour(B, { 0: { type: 'don', id: 'motte', cible: 0 } }); A.ok(B.E[0].etats.boue); let ev = C.tour(B, { 3: { type: 'don', id: 'brandon', cible: 0 } }); A.ok(ev.some(e => e.nom === 'Cuisson')); A.equal(ctx.faveur, 1); ev = C.tour(B, { 0: { type: 'coup', cible: 0 } }); A.ok(ev.some(e => e.nom === 'Brisure') || ev.some(e => e.t === 'rate'));
  B = C.nouveau(eq, ['centaure'], ctx, graine(5)); C.tour(B, { 1: { type: 'don', id: 'jet', cible: 0 } }); ev = C.tour(B, { 2: { type: 'don', id: 'rafale', cible: 0 } }); A.ok(ev.some(e => e.nom === 'Gel'));
});
test('niveaux : les dons arrivent et la vie suit', () => { const h = C.heros('nikias', 1); C.gagneXp(h, 700); A.ok(h.niv >= 5); A.equal(h.pv, C.stats(h).pv); A.ok(C.donsDe(h).includes('rempart')); });
test('équilibre : combats ordinaires sûrs, gardiens exigeants mais battables', () => {
  const eq = (n, q) => q.map(i => { const h = C.heros(i, n); Object.assign(h.eq, { nikias: { arme: 'maillet', habit: 'linothorax' }, myrto: { arme: 'thyrse' }, dorion: { arme: 'aulos' } }[i] || {}); const s = C.stats(h); h.pv = s.pv; h.pe = s.pe; return h; });
  const taux = (n, q, g, o, d, f) => { let w = 0; for (let s = 0; s < 80; s++) if (combat(eq(n, q), g, { objets: { ...o }, faveur: f, dieux: d }, graine(s * 13 + 1), !d.length).fini === 'gagne') w++; return w / 80; };
  A.ok(taux(5, ['nikias', 'myrto', 'dorion'], ['sparte', 'ombre'], { figues: 4 }, [], 0) > .97); A.ok(taux(6, ['nikias', 'myrto', 'dorion'], ['python'], { figues: 6, asphodele: 1 }, ['athena'], 2) > .8); A.ok(taux(8, ['nikias', 'myrto', 'dorion', 'xanthe'], ['lion'], { figues: 6, ambroisie: 2, asphodele: 1 }, ['athena', 'hermes'], 2) > .65);
});
