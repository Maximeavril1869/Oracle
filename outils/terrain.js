/* Petit outil de tracé des cartes extérieures et des galeries. */
function graine(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
class Trace {
  constructor(l, h, fond, s = 1) { this.l = l; this.h = h; this.r = graine(s); this.g = Array.from({ length: h }, () => Array(l).fill(fond)); this.fixe = new Set(); }
  dans(x, y) { return x >= 0 && y >= 0 && x < this.l && y < this.h; }
  get(x, y) { return this.dans(x, y) ? this.g[y][x] : '#'; }
  set(x, y, c, f) { if (this.dans(x, y)) { this.g[y][x] = c; if (f) this.fixe.add(x + ',' + y); } return this; }
  rect(x, y, l, h, c, f) { for (let j = 0; j < h; j++) for (let i = 0; i < l; i++) this.set(x + i, y + j, c, f); return this; }
  bord(c, n, amp = 1.6) {            // bordure irrégulière
    const o = [0, 0, 0, 0].map(() => this.r() * 9), v = (t, k) => Math.round(n + amp * (Math.sin(t * .7 + o[k]) * .6 + Math.sin(t * .31 + o[k] * 2) * .5));
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.l; x++) if (x < Math.max(1, v(y, 0)) || x >= this.l - Math.max(1, v(y, 1)) || y < Math.max(1, v(x, 2)) || y >= this.h - Math.max(1, v(x, 3))) this.g[y][x] = c;
    return this;
  }
  ile(cx, cy, rx, ry, c) { const o = this.r() * 9; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.l; x++) { const a = Math.atan2(y - cy, x - cx), k = 1 + .16 * Math.sin(a * 3 + o) + .1 * Math.sin(a * 5 + o * 2); if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= k) this.set(x, y, c); } return this; }
  ligne(pts, l, c, f) {
    for (let i = 0; i + 1 < pts.length; i++) {
      let [x, y] = pts[i]; const [X, Y] = pts[i + 1]; const p = (a, b) => { for (let j = 0; j < l; j++) for (let k = 0; k < l; k++) this.set(a + k, b + j, c, f); };
      p(x, y); while (x !== X) { x += Math.sign(X - x); p(x, y); } while (y !== Y) { y += Math.sign(Y - y); p(x, y); }
    } return this;
  }
  seme(c, n, sur = '.', dist = 1) {        // disperse sans toucher aux cases réservées
    let e = 0; while (n > 0 && e++ < 4000) {
      const x = 1 + Math.floor(this.r() * (this.l - 2)), y = 1 + Math.floor(this.r() * (this.h - 2)); if (!sur.includes(this.g[y][x]) || this.fixe.has(x + ',' + y)) continue;
      let ok = true; for (let j = -dist; j <= dist && ok; j++) for (let i = -dist; i <= dist; i++) { const q = this.get(x + i, y + j); if ((i || j) && 'ocnkyw123456789'.includes(q) || (i || j) && this.fixe.has((x + i) + ',' + (y + j)) && ':a'.includes(q) && dist > 0 && Math.abs(i) + Math.abs(j) === 1 && 'ocnky'.includes(c)) { ok = false; break; } }
      if (!ok) continue; this.g[y][x] = c; n--;
    } return this;
  }
  pose(x, y, L, f = true) { L.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] !== ' ') this.set(x + i, y + j, l[i], f); }); return this; }
  lignes() { return this.g.map(l => l.join('')); }
}
module.exports = { Trace, graine };
