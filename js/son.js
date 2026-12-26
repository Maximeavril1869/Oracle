/* Musique et bruitages synthétisés (mélodies originales, aucun fichier audio). */
var Son = (function () {
  'use strict';
  let ctx, gM, gS, maitre, cour = null, minuteur, prochain = 0, pos = 0, on = { m: true, s: true }, bruitB;
  const DEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const freq = n => { if (n === '-') return 0; const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 440 * Math.pow(2, (DEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12 - 69) / 12); };
  /* voix : t type d'onde, v volume, n notes « hauteur:durée » en croches ; b basse/arpège sur accords */
  const M = {
    village: { bpm: 104, a: 'D3 A3 D4 F#4|G2 D3 B3 G3|A2 E3 C#4 A3|D3 A3 F#4 A3|B2 F#3 D4 F#3|G2 D3 B3 D4|A2 E3 C#4 E4|D3 A3 D4 A3', n: 'F#5:2 E5:1 D5:1 A4:2 D5:2 B4:3 D5:1 G5:2 F#5:2 E5:2 C#5:1 E5:1 A5:2 G5:1 E5:1 F#5:6 -:2 D5:2 F#5:1 A5:1 B5:2 A5:1 F#5:1 G5:3 F#5:1 E5:2 D5:2 E5:1 F#5:1 E5:1 C#5:1 A4:2 C#5:2 D5:6 -:2' },
    route: { bpm: 126, a: 'E3 B3 E4 B3|D3 A3 D4 A3|C3 G3 E4 G3|B2 F#3 D4 F#3|E3 B3 G4 B3|D3 A3 F#4 A3|C3 G3 E4 G3|D3 A3 D4 F#4', n: 'E5:3 F#5:1 G5:2 B5:2 A5:3 G5:1 F#5:2 D5:2 E5:2 G5:1 E5:1 C5:2 E5:2 D5:4 B4:2 D5:2 E5:1 -:1 E5:1 F#5:1 G5:2 E5:2 F#5:3 A5:1 D6:2 A5:2 G5:2 E5:1 G5:1 C6:2 B5:2 A5:4 F#5:2 -:2' },
    sanctuaire: { bpm: 76, a: 'A2 E3 A3 C4|F2 C3 A3 C4|G2 D3 B3 D4|E2 B2 G3 B3|A2 E3 C4 E4|D3 A3 F4 A3|E2 B2 G#3 B3|A2 E3 A3 E3', n: 'E5:4 C5:2 D5:2 A4:6 C5:2 D5:4 B4:2 G4:2 B4:8 C5:3 D5:1 E5:4 F5:3 E5:1 D5:4 B4:3 C5:1 D5:2 B4:2 A4:8' },
    antre: { bpm: 84, a: 'D2 A2 D3 Eb3|D2 A2 D3 F3|C2 G2 C3 Eb3|D2 A2 D3 A2|Bb1 F2 Bb2 D3|C2 G2 Eb3 G2|A1 E2 A2 C#3|D2 A2 F3 D3', n: '-:4 D4:2 Eb4:2 F4:3 Eb4:1 D4:4 C4:2 Eb4:2 G4:4 F4:2 Eb4:1 F4:1 D4:4 -:2 F4:2 Bb4:2 A4:2 G4:3 F4:1 Eb4:4 C#4:2 E4:2 G4:2 F4:2 D4:8', t: 'triangle' },
    arcadie: { bpm: 112, a: 'G2 D3 G3 B3|F2 C3 A3 C4|C3 G3 E4 G3|G2 D3 B3 D3|E2 B2 G3 B3|F2 C3 A3 C4|D3 A3 F4 A3|G2 D3 G3 D4', n: 'G4:1 B4:1 D5:2 G5:3 F5:1 E5:2 C5:2 A4:4 C5:1 E5:1 G5:2 E5:2 C5:2 D5:6 -:2 E5:2 G5:2 B5:3 A5:1 A5:2 F5:2 C5:2 F5:2 F5:1 E5:1 D5:2 A4:2 C5:2 B4:2 A4:1 B4:1 G4:4' },
    laby: { bpm: 92, a: 'E2 B2 E3 F3|E2 B2 G3 E3|F2 C3 A3 F3|E2 B2 G#3 B3|A2 E3 C4 E3|F2 C3 A3 C4|D2 A2 F3 A2|E2 B2 G#3 E3', n: 'E4:2 F4:1 E4:1 G#4:2 B4:2 -:2 B4:2 A4:2 G#4:2 A4:3 F4:1 C5:2 A4:2 G#4:6 -:2 C5:2 B4:1 A4:1 E5:2 C5:2 A4:2 F4:2 C5:4 D5:2 C5:1 B4:1 A4:2 F4:2 G#4:4 E4:4', t: 'triangle' },
    combat: { bpm: 156, a: 'A2 A3 E3 A3|A2 A3 E3 C4|F2 F3 C3 A3|G2 G3 D3 B3|A2 A3 E3 A3|D3 D4 A3 F4|E2 E3 B2 G#3|E2 E3 G#3 B3', n: 'A4:1 C5:1 E5:2 D5:1 C5:1 B4:2 C5:1 B4:1 A4:2 E4:2 A4:2 F5:2 E5:1 C5:1 A4:2 C5:2 D5:2 B4:1 D5:1 G5:2 F5:2 E5:1 -:1 E5:1 F5:1 E5:2 C5:2 D5:1 F5:1 A5:2 G5:1 F5:1 D5:2 E5:3 D5:1 B4:2 G#4:2 B4:2 E5:2 G#5:2 B5:2', p: 1 },
    boss: { bpm: 168, a: 'D2 D3 A2 D3|D2 Eb3 A2 Eb3|Bb1 Bb2 F2 Bb2|A1 A2 E2 C#3|D2 D3 A2 F3|G2 G3 D3 Bb3|Eb2 Eb3 Bb2 G3|A1 A2 C#3 E3', n: 'D5:1 D5:1 -:1 D5:1 F5:2 E5:1 D5:1 Eb5:3 D5:1 C5:2 A4:2 Bb4:1 D5:1 F5:2 Bb5:2 A5:2 A5:1 G5:1 E5:1 C#5:1 A4:4 D5:1 F5:1 A5:2 F5:1 A5:1 D6:2 Bb5:3 A5:1 G5:2 D5:2 Eb5:1 G5:1 Bb5:2 G5:2 Eb5:2 C#5:2 E5:2 G5:2 A5:2', p: 1 },
    final: { bpm: 148, a: 'C#2 G#2 E3 G#3|A1 E2 C#3 E3|B1 F#2 D#3 F#3|G#1 D#2 C3 D#3|C#2 G#2 E3 C#4|F#2 C#3 A3 C#4|D2 A2 F#3 A3|G#1 D#2 C3 F#3', n: 'G#5:4 E5:2 C#5:2 E5:3 D#5:1 C#5:4 D#5:2 F#5:2 B5:3 A5:1 G#5:8 C#6:3 B5:1 G#5:2 E5:2 A5:2 G#5:1 F#5:1 C#5:4 D5:2 F#5:2 A5:2 F#5:2 G#5:4 D#5:2 C5:2', p: 1, echo: 1 },
    silence: { bpm: 50, a: 'C#2 G#2 - -|A1 E2 - -', n: '-:4 G#5:1 -:3 -:4 E5:1 -:3', t: 'sine' },
    fin: { bpm: 88, a: 'D3 A3 D4 F#4|A2 E3 C#4 E4|B2 F#3 D4 F#4|G2 D3 B3 D4|D3 A3 F#4 A3|G2 D3 B3 D4|A2 E3 C#4 G4|D3 A3 D4 A3', n: 'A5:3 F#5:1 D5:4 E5:3 C#5:1 A4:4 D5:2 F#5:2 B5:3 A5:1 G5:4 F#5:2 E5:2 F#5:2 A5:2 D6:4 B5:2 G5:2 D5:2 G5:2 F#5:2 E5:1 D5:1 E5:4 D5:8' },
  };
  for (const k in M) {
    const m = M[k]; m.mel = m.n.split(' ').map(x => { const [n, d] = x.split(':'); return [freq(n), +d]; }); let t = 0; m.ev = {};
    m.mel.forEach(([f, d]) => { (m.ev[t] = m.ev[t] || []).push([f, d]); t += d; }); m.arp = m.a.split('|').map(b => b.trim().split(' ').map(freq)); m.long = m.arp.length * 8;
  }
  function init() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ctx = new A(); maitre = ctx.createDynamicsCompressor(); maitre.connect(ctx.destination); gM = ctx.createGain(); gS = ctx.createGain(); gM.connect(maitre); gS.connect(maitre); gM.gain.value = on.m ? .5 : 0; gS.gain.value = on.s ? .7 : 0;
    bruitB = ctx.createBuffer(1, ctx.sampleRate * .6, ctx.sampleRate); const d = bruitB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    if (ctx.state !== 'running') ctx.resume(); prochain = ctx.currentTime + .08; clearInterval(minuteur); minuteur = setInterval(avance, 60);
  }
  function note(f, t, d, type, v, dest, f2) { if (!f) return; const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.setValueAtTime(v * .8, t + d * .6); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + .02); }
  function souffle(t, d, v, f, dest, q = 1, f2) { const s = ctx.createBufferSource(), g = ctx.createGain(), b = ctx.createBiquadFilter(); s.buffer = bruitB; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b); b.connect(g); g.connect(dest); s.start(t); s.stop(t + d); }
  function avance() {
    if (!ctx || ctx.state !== 'running' || !cour) return; const m = M[cour], c = 30 / m.bpm; if (prochain < ctx.currentTime - .5) prochain = ctx.currentTime + .05;
    while (prochain < ctx.currentTime + .22) {
      const p = pos % m.long, b = m.arp[Math.floor(p / 8)], q = p % 8, ref2 = Math.floor(pos / m.long) % 2;
      const f = b[q % 4]; if (f && (q % 2 === 0 || m.bpm > 80 || q % 4 === 0)) note(f, prochain, c * (q === 0 ? 1.8 : .95), 'triangle', q === 0 ? .16 : .085, gM);
      if (q === 0 && b[0]) note(b[0], prochain, c * 3.4, 'sine', .12, gM);
      (m.ev[p] || []).forEach(([h, d]) => { note(h, prochain, c * d * .94, m.t || 'square', m.t ? .13 : .048, gM); if (ref2 || m.echo) note(h / (m.echo ? 1 : 2), prochain + (m.echo ? c * 1.5 : 0), c * d * .9, m.echo ? 'sine' : 'triangle', .05, gM); });
      if (m.p) { if (q % 4 === 0) note(120, prochain, .1, 'sine', .22, gM, 45); if (q % 4 === 2) souffle(prochain, .09, .13, 1900, gM); souffle(prochain, .03, .035, 7000, gM); }
      prochain += c; pos++;
    }
  }
  const S = {
    pas: t => souffle(t, .04, .05, 500, gS), valide: t => { note(660, t, .06, 'square', .06, gS); note(990, t + .05, .09, 'square', .06, gS); }, annule: t => note(330, t, .1, 'square', .06, gS, 220), curseur: t => note(780, t, .035, 'square', .04, gS), bute: t => note(110, t, .07, 'triangle', .15, gS, 80),
    texte: t => note(420 + Math.random() * 60, t, .02, 'triangle', .035, gS), pousse: t => souffle(t, .22, .22, 240, gS, 1.4, 160), argile: t => { souffle(t, .16, .22, 380, gS, 2, 150); note(150, t, .16, 'sine', .2, gS, 90); }, onde: t => { souffle(t, .45, .16, 700, gS, 1.5, 2600); note(520, t, .3, 'sine', .08, gS, 1100); }, souffle: t => souffle(t, .5, .24, 900, gS, 3, 2600), braise: t => { souffle(t, .45, .25, 1200, gS, .7, 300); note(180, t, .3, 'sawtooth', .05, gS, 60); }, lumiere: t => { [0, .05, .1, .15].forEach((d, i) => note(880 * [1, 1.25, 1.5, 2][i], t + d, .3, 'sine', .09, gS)); souffle(t + .1, .5, .3, 300, gS, .5, 80); },
    effet: t => { note(220, t, .18, 'triangle', .14, gS, 440); }, plaque: t => { note(200, t, .06, 'square', .08, gS); note(300, t + .06, .1, 'square', .07, gS); }, porte: t => { souffle(t, .4, .22, 200, gS, 1.5, 420); note(392, t + .12, .12, 'square', .06, gS); note(587, t + .24, .22, 'square', .06, gS); }, comble: t => { note(140, t, .2, 'sine', .3, gS, 60); souffle(t, .2, .18, 300, gS); }, rate: t => souffle(t, .16, .1, 1500, gS, 2, 700),
    coffre: t => ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => note(freq(n), t + i * .09, i === 3 ? .4 : .1, 'square', .07, gS)), don: t => ['D4', 'A4', 'D5', 'F#5', 'A5', 'D6'].forEach((n, i) => { note(freq(n), t + i * .11, .5, 'square', .05, gS); note(freq(n) / 2, t + i * .11, .5, 'triangle', .09, gS); }), enigme: t => ['G4', 'B4', 'D5', 'G5', 'B5', 'D6', 'G6'].forEach((n, i) => note(freq(n), t + i * .065, .24, 'square', .055, gS)),
    coup: t => { souffle(t, .12, .35, 900, gS, .8, 200); note(170, t, .12, 'square', .1, gS, 60); }, crit: t => { souffle(t, .26, .45, 1500, gS, .6, 150); note(240, t, .26, 'sawtooth', .13, gS, 45); }, mal: t => { souffle(t, .16, .3, 500, gS, .8, 120); note(120, t, .16, 'square', .1, gS, 50); }, soin: t => ['E5', 'G5', 'B5', 'E6'].forEach((n, i) => note(freq(n), t + i * .07, .22, 'sine', .11, gS)), ko: t => note(320, t, .5, 'square', .08, gS, 50), rencontre: t => [0, .08, .16, .24, .32].forEach((d, i) => note(300 + i * 120, t + d, .09, 'square', .08, gS)), reaction: t => { note(740, t, .1, 'square', .07, gS); note(1108, t + .07, .24, 'square', .07, gS); }, tonnerre: t => { souffle(t, .58, .6, 140, gS, .4, 50); souffle(t + .05, .3, .3, 2400, gS, .5, 300); }, fuite: t => [0, .06, .12, .18].forEach((d, i) => souffle(t + d, .04, .14, 700 + i * 150, gS)),
    victoire: t => [['A4', 0, .12], ['A4', .13, .12], ['A4', .26, .12], ['D5', .39, .3], ['C#5', .7, .14], ['D5', .85, .14], ['F#5', 1, .7]].forEach(([n, d, l]) => { note(freq(n), t + d, l, 'square', .075, gS); note(freq(n) / 2, t + d, l, 'triangle', .13, gS); }), niveau: t => ['D5', 'F#5', 'A5', 'D6'].forEach((n, i) => note(freq(n), t + i * .1, .3, 'square', .07, gS)), defaite: t => ['D4', 'C4', 'Bb3', 'A3'].forEach((n, i) => note(freq(n), t + i * .32, .5, 'triangle', .18, gS)),
  };
  return {
    init, musique(n) { if (n === cour) return; cour = n && M[n] ? n : null; pos = 0; if (ctx) prochain = ctx.currentTime + .12; }, get enCours() { return cour; },
    joue(n) { if (ctx && ctx.state === 'running' && on.s && S[n]) S[n](ctx.currentTime + .005); },
    regle(m, s) { on = { m, s }; if (gM) { gM.gain.value = m ? .5 : 0; gS.gain.value = s ? .7 : 0; } },
    pause() { if (ctx && ctx.state === 'running') ctx.suspend(); }, reprend() { if (ctx) { ctx.resume(); prochain = ctx.currentTime + .1; } }, pistes: M,
  };
})();
