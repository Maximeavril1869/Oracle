/* Cherche la plus courte solution d'une salle (nombre de poussées + dons). */
const E = require('../js/enigme.js');
const DS = ['h', 'b', 'g', 'd'];
function atteint(S, h) {            // cases accessibles à pied sans pousser
  const vu = new Set([h.x + ',' + h.y]), f = [[h.x, h.y]];
  while (f.length) {
    const [x, y] = f.pop();
    for (const d of DS) {
      const X = x + E.DIR[d][0], Y = y + E.DIR[d][1], k = X + ',' + Y;
      if (vu.has(k) || S.o[k]) continue;
      if (E.mur(S, X, Y, { x, y })) continue;
      vu.add(k); f.push([X, Y]);
    }
  }
  return vu;
}
const cles = (S, r) => S.t.map(l => l.join('')).join('') + '|' + Object.keys(S.o).sort().map(k => k + S.o[k]).join(';') + '|' + Object.keys(S.feu).map(k => +S.feu[k]).join('') + +S.moulin + S.q + '|' + r;
function resout(carte, dep, but, dons, max = 400000) {
  const S0 = E.charge(carte), vus = new Set(); let front = [{ S: S0, h: dep, p: null, a: '' }], prof = 0, n = 0;
  while (front.length) {
    const suite = [];
    for (const N of front) {
      const r = atteint(N.S, N.h), cl = cles(N.S, [...r].sort()[0]);
      if (vus.has(cl)) continue;
      vus.add(cl); n++;
      if (r.has(but.x + ',' + but.y)) { const ch = []; for (let m = N; m; m = m.p) if (m.a) ch.unshift(m.a); return { prof, ch, n }; }
      if (n > max) return { prof, ch: null, n, trop: true };
      for (const c of r) {
        const [x, y] = c.split(',').map(Number);
        for (const d of DS) {
          const k = (x + E.DIR[d][0]) + ',' + (y + E.DIR[d][1]);
          if (N.S.o[k]) { const S = E.copie(N.S), h = { x, y }; const q = E.pas(S, h, d); if (q.pousse) suite.push({ S, h, p: N, a: `pousse ${x},${y} ${d}` }); }
          for (const don of dons) {
            const S = E.copie(N.S), q = E.DONS[don](S, { x, y }, d);
            if (q.effet) suite.push({ S, h: { x, y }, p: N, a: `${don} ${x},${y} ${d}` });
          }
        }
      }
    }
    front = suite; prof++;
  }
  return { prof: -1, ch: null, n };
}
module.exports = { resout, atteint };
