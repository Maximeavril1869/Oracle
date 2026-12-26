/* Joueur automatique de combat : raisonnable sans être optimal. */
const C = require('../js/combat.js'), D = require('../js/donnees.js');
function graine(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function ordres(B, econome) {
  const O = {}, ob = B.ctx.objets, prevu = {}; let faveur = B.ctx.faveur || 0;
  B.H.forEach((h, i) => {
    if (h.pv <= 0) return; const dons = C.donsDe(h.h), peut = d => dons.includes(d) && h.pe >= D.DONS[d].cout;
    const cible = C.vivants(B.E).sort((a, b) => a.pv - b.pv)[0]; let o = { type: 'coup', cible: cible.i };
    const ko = B.H.find(x => x.pv <= 0), bas = B.H.filter(x => x.pv > 0 && x.pv < x.pvm * .45 && !prevu[x.i]).sort((a, b) => a.pv / a.pvm - b.pv / b.pvm)[0], dur = cible.boss || C.vivants(B.E).length > 2;
    const nbas = B.H.filter(x => x.pv > 0 && x.pv < x.pvm * .55).length;
    if (!econome && B.ctx.dieux.length && dur) { const d = B.ctx.dieux.filter(z => D.DIEUX[z].cout <= faveur && (z !== 'hermes' || nbas > 1)).sort((a, b) => D.DIEUX[b].cout - D.DIEUX[a].cout)[0]; if (d) { faveur -= D.DIEUX[d].cout; O[i] = { type: 'dieu', id: d }; return; } }
    if (ko && !prevu['k' + ko.i] && peut('rappel')) { o = { type: 'don', id: 'rappel', cible: ko.i }; prevu['k' + ko.i] = 1; }
    else if (ko && !prevu['k' + ko.i] && ob.asphodele > 0) { o = { type: 'objet', id: 'asphodele', cible: ko.i }; prevu['k' + ko.i] = 1; }
    else if (nbas > 2 && peut('source')) { o = { type: 'don', id: 'source' }; B.H.forEach(x => { prevu[x.i] = 1; }); }
    else if (bas && peut('rosee')) { o = { type: 'don', id: 'rosee', cible: bas.i }; prevu[bas.i] = 1; }
    else if (bas && !C.donsDe(h.h).includes('rosee') && (ob.ambroisie > 0 || ob.figues > 0) && !(B.H.find(x => x.id === 'myrto' && x.pv > 0 && x.pe >= 4))) { o = { type: 'objet', id: ob.ambroisie > 0 && bas.pvm > 90 ? 'ambroisie' : ob.figues > 0 ? 'figues' : 'ambroisie', cible: bas.i }; prevu[bas.i] = 1; }
    else if (dur && !econome) {
      if (h.id === 'nikias' && !cible.etats.boue && !cible.etats.cuite && peut('motte')) o = { type: 'don', id: 'motte', cible: cible.i };
      else if (h.id === 'dorion' && (cible.etats.boue || cible.etats.trempe) && peut('rafale') && !B.H.some(x => x.id === 'xanthe' && x.pv > 0)) o = { type: 'don', id: 'rafale', cible: cible.i };
      else if (h.id === 'dorion' && cible.etats.trempe && peut('rafale')) o = { type: 'don', id: 'rafale', cible: cible.i };
      else if (h.id === 'xanthe' && cible.etats.boue && peut('brandon')) o = { type: 'don', id: 'brandon', cible: cible.i };
      else if (h.id === 'myrto' && peut('jet') && h.pe > 12) o = { type: 'don', id: 'jet', cible: cible.i };
    }
    if (o.type === 'coup' && h.id === 'myrto' && peut('jet') && h.pe > 14 && !cible.boss) o = { type: 'don', id: 'jet', cible: cible.i };
    O[i] = o;
  });
  return O;
}
function combat(equipe, groupe, ctx, alea, econome) {
  const B = C.nouveau(equipe, groupe, ctx, alea); let n = 0;
  while (!B.fini && n++ < 80) C.tour(B, ordres(B, econome));
  return { B, n, fini: B.fini || 'long' };
}
module.exports = { graine, ordres, combat };
if (require.main === module) {
  const essai = (nom, eq, groupe, objets, dieux, faveur = 0, equip = {}) => {
    let g = 0, T = 0, pv = 0, ko = 0; const N = 300;
    for (let s = 0; s < N; s++) {
      const H = eq.map(([i, n]) => { const h = C.heros(i, n); Object.assign(h.eq, equip[i] || {}); const S = C.stats(h); h.pv = S.pv; h.pe = S.pe; return h; });
      const r = combat(H, groupe, { objets: Object.assign({}, objets), faveur, dieux: dieux || [] }, graine(s * 7 + 1), !groupe.some(x => D.MONSTRES[x].boss));
      if (r.fini === 'gagne') g++; T += r.n; pv += H.reduce((a, h) => a + h.pv / C.stats(h).pv, 0) / H.length; ko += H.filter(h => h.pv <= 0).length;
    }
    console.log(nom.padEnd(26), (g / N * 100).toFixed(0).padStart(4) + ' % gagnés |', (T / N).toFixed(1), 'tours | vie', (pv / N * 100).toFixed(0) + ' % | ko', (ko / N).toFixed(2));
  };
  const F = { figues: 4 }, G = { figues: 6, ambroisie: 2, asphodele: 1 }, K = { ambroisie: 6, asphodele: 3 };
  essai('route N1 1 vipère', [['nikias', 1]], ['vipere'], F);
  essai('route N1 2 vipères', [['nikias', 1]], ['vipere', 'vipere'], F);
  essai('route N2 sanglier', [['nikias', 2]], ['sanglier'], F);
  essai('route N3 vip+sang', [['nikias', 3]], ['vipere', 'sanglier'], F);
  const e2 = [['nikias', 4], ['myrto', 4]];
  essai('antre N4 ombre+carc', e2, ['ombre', 'carcinos'], F); essai('antre N4 3 ombres', e2, ['ombre', 'ombre', 'ombre'], F);
  const e3 = n => [['nikias', n], ['myrto', n], ['dorion', n]];
  essai('antre N5 2 spartes', e3(5), ['sparte', 'sparte'], F); essai('antre N6 3 mixtes', e3(6), ['sparte', 'carcinos', 'ombre'], F);
  const q1 = { nikias: { arme: 'maillet', habit: 'linothorax' }, myrto: { arme: 'thyrse' }, dorion: { arme: 'aulos' } };
  for (const n of [5, 6, 7, 8]) essai('PYTHON N' + n, e3(n), ['python'], G, ['athena'], 2, q1);
  const q2 = { nikias: { arme: 'maillet', habit: 'cuirasse' }, myrto: { arme: 'thyrse', habit: 'himation' }, dorion: { arme: 'aulos', habit: 'linothorax' } };
  essai('arcadie N7 2 loups', e3(7), ['loup', 'loup'], F, [], 0, q2); essai('arcadie N8 styx3', e3(8), ['stymphale', 'stymphale', 'loup'], F, [], 0, q2); essai('arcadie N8 cent+loup', e3(8), ['centaure', 'loup'], F, [], 0, q2);
  const e4 = n => [...e3(n), ['xanthe', n]];
  for (const n of [7, 8, 9]) essai('LION N' + n, e4(n), ['lion'], G, ['athena', 'hermes'], 2, q2);
  const q3 = { nikias: { arme: 'marteau', habit: 'bronze' }, myrto: { arme: 'trident', habit: 'himation' }, dorion: { arme: 'lyre', habit: 'cuirasse' }, xanthe: { arme: 'sarisse', habit: 'peaulion' } };
  essai('laby N9 2 autom', e4(9), ['automate', 'automate'], F, [], 0, q2); essai('laby N9 gorg+sp+sp', e4(9), ['gorgone', 'sparte', 'sparte'], F, [], 0, q2); essai('laby N10 gorg gorg aut', e4(10), ['gorgone', 'gorgone', 'automate'], F, [], 0, q3);
  for (const n of [9, 10, 11]) essai('MINOTAURE N' + n, e4(n), ['minotaure'], K, ['athena', 'hermes', 'poseidon'], 2, q3);
  for (const n of [10, 11, 12]) essai('ECHO N' + n, e4(n), ['echo'], K, ['athena', 'hermes', 'poseidon', 'zeus'], 3, q3);
}
