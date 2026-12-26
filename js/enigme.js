/* Règles des salles : argile, onde, souffle, braise. Logique pure, sans affichage.
   Terrain (un caractère par case) :
   # mur   . sol   , marbre (l'argile n'y prend pas)   ~ eau profonde   - eau basse   O fosse   ^ flamme
   = pierre de gué   p q r plaques   A B C portes de plaques   F porte des feux   M W portes du moulin
   v vigne sèche   | vigne grimpée   R ronces   m moulin   1-9 sorties
   Z barrière levée par l'histoire
   t feu à allumer   T feu à éteindre   U feu à garder allumé   u feu à garder éteint
   b (carte seulement) bloc de pierre posé sur le sol
   Objets : b bloc de pierre, a argile crue, c terre cuite */
(function (racine) {
  'use strict';
  const DIR = { h: [0, -1], b: [0, 1], g: [-1, 0], d: [1, 0] };
  const PORTEE = 5;
  const FEUX = 'tTuU';
  const MURS = '#~O^vRm' + FEUX;

  function charge(carte) {
    const S = { t: [], o: {}, feu: {}, moulin: false, q: carte.argile || 0, z: false, resolu: false };
    carte.plan.forEach((l, y) => {
      S.t.push(l.split(''));
      for (let x = 0; x < l.length; x++) {
        const c = l[x];
        if (c === 'b') { S.t[y][x] = '.'; S.o[x + ',' + y] = 'b'; }
        if (FEUX.includes(c)) S.feu[x + ',' + y] = c === 'T' || c === 'U';
      }
    });
    (carte.objets || []).forEach(o => { S.o[o[0] + ',' + o[1]] = o[2]; });
    return S;
  }
  const copie = S => ({ t: S.t.map(l => l.slice()), o: Object.assign({}, S.o), feu: Object.assign({}, S.feu), moulin: S.moulin, q: S.q, z: S.z, resolu: S.resolu });
  const terr = (S, x, y) => (S.t[y] && S.t[y][x]) || '#';
  const cle = (x, y) => x + ',' + y;

  function appuyees(S, lettre, h) {
    let n = 0, ok = 0;
    S.t.forEach((l, y) => l.forEach((c, x) => {
      if (c !== lettre) return;
      n++; if (S.o[cle(x, y)] || (h && h.x === x && h.y === y)) ok++;
    }));
    return n > 0 && ok === n;
  }
  function feuxOk(S) {
    return Object.keys(S.feu).every(k => {
      const [x, y] = k.split(',').map(Number), c = S.t[y][x];
      return S.feu[k] === (c === 't' || c === 'U');
    });
  }
  function porteOuverte(S, x, y, h) {
    const c = terr(S, x, y);
    if (S.resolu || S.o[cle(x, y)] || (h && h.x === x && h.y === y)) return true;
    if (c === 'A') return appuyees(S, 'p', h);
    if (c === 'B') return appuyees(S, 'q', h);
    if (c === 'C') return appuyees(S, 'r', h);
    if (c === 'F') return feuxOk(S);
    if (c === 'M') return S.moulin;
    if (c === 'W') return !S.moulin;
    return true;
  }
  const estPorte = c => 'ABCFMW'.includes(c);
  function mur(S, x, y, h) {            // le héros ne peut pas s'y tenir (objets non comptés)
    const c = terr(S, x, y);
    if (MURS.includes(c) || (c === 'Z' && !S.z)) return true;
    return estPorte(c) && !porteOuverte(S, x, y, h);
  }
  function recoit(S, x, y, h, occupe) {        // un objet peut-il entrer ici ?
    const c = terr(S, x, y);
    if (S.o[cle(x, y)] || (h && h.x === x && h.y === y) || (occupe && occupe(x, y))) return false;
    if (c >= '1' && c <= '9') return false;
    if ('~O^'.includes(c)) return true;
    return !mur(S, x, y, h) && c !== '|';
  }
  /* dépose l'objet et applique le terrain ; renvoie l'effet produit */
  function depose(S, x, y, o) {
    const c = terr(S, x, y), k = cle(x, y);
    if (c === 'O') { S.t[y][x] = '='; return { effet: 'comble', x, y, o }; }
    if (c === '~') {
      if (o === 'a') { S.q++; return { effet: 'dissout', x, y, o }; }
      S.t[y][x] = '='; return { effet: 'gue', x, y, o };
    }
    if (c === '-' && o === 'a') { S.q++; return { effet: 'dissout', x, y, o }; }
    if (c === '^' && o === 'a') { S.o[k] = 'c'; return { effet: 'cuit', x, y, o: 'c' }; }
    S.o[k] = o; return { effet: null, x, y, o };
  }
  /* avance d'un pas : renvoie {bouge, pousse} */
  function pas(S, h, dir, occupe) {
    const [dx, dy] = DIR[dir], x = h.x + dx, y = h.y + dy, k = cle(x, y), r = { bouge: false, pousse: null };
    if (occupe && occupe(x, y)) return r;
    if (S.o[k]) {
      const x2 = x + dx, y2 = y + dy;
      if (!recoit(S, x2, y2, h, occupe)) return r;
      const o = S.o[k]; delete S.o[k];
      r.pousse = depose(S, x2, y2, o); r.pousse.de = [x, y]; r.pousse.obj = o;
    }
    if (!mur(S, x, y, h)) { h.x = x; h.y = y; r.bouge = true; }
    return r;
  }
  function argile(S, h, dir, occupe) {
    const [dx, dy] = DIR[dir], x = h.x + dx, y = h.y + dy, k = cle(x, y), c = terr(S, x, y);
    if (S.o[k] === 'a') { delete S.o[k]; S.q++; return { effet: 'reprend', x, y }; }
    if (S.o[k] || (occupe && occupe(x, y))) return { rate: 'occupe', x, y };
    if (S.q <= 0) return { rate: 'vide', x, y };
    if (!'.pqr='.includes(c)) return { rate: 'sol', x, y };
    S.q--; S.o[k] = 'a'; return { effet: 'pose', x, y };
  }
  function ligne(S, h, dir, occupe, voit) {
    const [dx, dy] = DIR[dir]; let x = h.x, y = h.y;
    for (let i = 1; i <= PORTEE; i++) {
      x += dx; y += dy;
      const c = terr(S, x, y), k = cle(x, y);
      if (S.o[k] || voit.includes(c)) return { x, y, c, o: S.o[k] || null, n: i };
      if (c === '#' || (occupe && occupe(x, y)) || FEUX.includes(c) || 'mvR'.includes(c) || (c === 'Z' && !S.z) || (estPorte(c) && !porteOuverte(S, x, y, h))) return { x, y, c: '#', o: null, n: i };
    }
    return { x, y, c: '.', o: null, n: PORTEE, loin: true };
  }
  function onde(S, h, dir, occupe) {
    const r = ligne(S, h, dir, occupe, '^v' + FEUX), k = cle(r.x, r.y);
    if (r.o === 'a') { delete S.o[k]; S.q++; r.effet = 'dissout'; }
    else if (r.o) { /* rien */ }
    else if (r.c === '^') { S.t[r.y][r.x] = '.'; r.effet = 'eteint'; }
    else if (r.c === 'v') { S.t[r.y][r.x] = '|'; r.effet = 'pousse'; }
    else if (FEUX.includes(r.c) && S.feu[k]) { S.feu[k] = false; r.effet = 'eteint'; }
    return r;
  }
  function souffle(S, h, dir, occupe) {
    const [dx, dy] = DIR[dir], r = ligne(S, h, dir, occupe, 'm' + FEUX), k = cle(r.x, r.y);
    if (r.o === 'a') {
      let x = r.x, y = r.y, n = 0;
      while (recoit(S, x + dx, y + dy, h, occupe)) {
        delete S.o[cle(x, y)]; x += dx; y += dy; n++;
        const d = depose(S, x, y, 'a');
        if (d.effet) { r.fin = d; break; }
      }
      if (n) { r.effet = 'glisse'; r.vers = [x, y]; }
    } else if (r.o) { /* trop lourd */ }
    else if (r.c === 'm') { S.moulin = !S.moulin; r.effet = 'tourne'; }
    else if (FEUX.includes(r.c) && S.feu[k]) { S.feu[k] = false; r.effet = 'eteint'; }
    return r;
  }
  function braise(S, h, dir, occupe) {
    const r = ligne(S, h, dir, occupe, 'R|' + FEUX), k = cle(r.x, r.y);
    if (r.o === 'a') { S.o[k] = 'c'; r.effet = 'cuit'; }
    else if (r.o) { /* rien */ }
    else if (r.c === 'R') { S.t[r.y][r.x] = '.'; r.effet = 'brule'; }
    else if (r.c === '|') { S.t[r.y][r.x] = 'v'; r.effet = 'brule'; }
    else if (FEUX.includes(r.c) && !S.feu[k]) { S.feu[k] = true; r.effet = 'allume'; }
    return r;
  }
  const DONS = { argile, onde, souffle, braise };
  const api = { DIR, PORTEE, charge, copie, terr, mur, recoit, porteOuverte, estPorte, appuyees, feuxOk, pas, argile, onde, souffle, braise, DONS, cle };
  if (typeof module !== 'undefined') module.exports = api; else racine.Enigme = api;
})(this);
