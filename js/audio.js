// Sonido sintetizado: efectos y música que cambia con la estación y con los jefes.
(function () {
  let ac, out, wet, on = true, next = 0, zone = 0, step = 0, boss = 0, mel = 0;
  const SC = [[0, 2, 4, 7, 9], [0, 2, 5, 7, 10], [0, 2, 3, 7, 8], [0, 3, 5, 7, 10], [0, 2, 3, 7, 9]], ROOT = [220, 196, 174.6, 164.8, 146.8], BEAT = [.29, .25, .34, .38, .36], CH = [[0, 3, 4, 2], [0, 2, 4, 3], [0, 3, 1, 4], [0, 4, 2, 3], [0, 2, 1, 3]];
  function start() {
    if (ac) { ac.resume(); return; }
    try { ac = new AudioContext(); out = ac.createGain(); out.gain.value = on ? .5 : 0; const cp = ac.createDynamicsCompressor(); out.connect(cp).connect(ac.destination); wet = ac.createDelay(1); wet.delayTime.value = .36; const fb = ac.createGain(), lp = ac.createBiquadFilter(); fb.gain.value = .42; lp.frequency.value = 1900; wet.connect(lp).connect(fb).connect(wet); lp.connect(out); } catch { ac = null; }
  }
  function tone(f, len, { type = 'triangle', to = f, v = .12, at = 0, echo = 0, attack = .005 } = {}) {
    if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g); g.connect(out); if (echo) { const e = ac.createGain(); e.gain.value = echo; g.connect(e).connect(wet); } o.start(t); o.stop(t + len + .02);
  }
  let nb; function hiss(len, f, v, at = 0, to = f) { if (!ac) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = nb; s.loop = true; b.type = 'bandpass'; b.Q.value = .8; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .5); s.stop(t + len); }
  const seq = (n, gap, o) => n.forEach((f, i) => tone(f, .35, { ...o, at: i * gap, echo: .4 }));
  const FX = {
    salto: () => tone(260, .14, { type: 'sine', to: 520, v: .07 }), doble: () => { tone(420, .18, { type: 'sine', to: 840, v: .07, echo: .3 }); hiss(.12, 3000, .05); }, aterriza: () => hiss(.07, 400, .1), tajo: () => hiss(.11, 2600, .13, 0, 900), golpe: () => { hiss(.07, 1200, .22); tone(190, .09, { type: 'square', to: 80, v: .07 }); }, rebota: () => tone(330, .14, { type: 'sine', to: 760, v: .1, echo: .3 }),
    impulso: () => { hiss(.2, 900, .16, 0, 3200); tone(150, .18, { to: 320, v: .07 }); }, dano: () => { tone(200, .3, { type: 'sawtooth', to: 60, v: .13 }); hiss(.15, 700, .2); }, cae: () => tone(420, 1, { to: 60, v: .13, echo: .5 }), cura: () => seq([523, 659, 784], .06, { type: 'sine', v: .09 }), muere: () => { hiss(.22, 800, .18, 0, 200); tone(300, .2, { to: 90, v: .08 }); },
    coge: () => seq([659, 988], .05, { v: .07 }), tesoro: () => seq([523, 659, 784, 1047, 1319], .1, { type: 'sine', v: .11 }), don: () => seq([262, 392, 523, 659, 784, 1047, 1568], .13, { type: 'sine', v: .11 }), altar: () => seq([392, 587, 784], .12, { type: 'sine', v: .1 }), rompe: () => { hiss(.35, 500, .3, 0, 160); tone(90, .25, { type: 'square', to: 40, v: .1 }); },
    canto: () => { for (const [f, a] of [[523, 0], [659, .04], [988, .08]]) tone(f, .9, { type: 'sine', v: .09, at: a, echo: .6, attack: .05 }); }, disparo: () => tone(620, .13, { type: 'square', to: 240, v: .035 }), aviso: () => tone(880, .12, { type: 'square', v: .03 }), rugido: () => { tone(80, .9, { type: 'sawtooth', to: 40, v: .2 }); hiss(.8, 300, .2, 0, 120); }, pisa: () => { tone(70, .35, { type: 'sine', to: 28, v: .4 }); hiss(.2, 300, .25); }, menu: () => tone(620, .05, { v: .05 }), ok: () => seq([523, 784], .05, { v: .07 }), no: () => tone(150, .12, { type: 'square', v: .04 }),
  };
  const note = (z, i) => ROOT[z] * 2 ** ((SC[z][(i % 5 + 5) % 5] + 12 * Math.floor(i / 5)) / 12);
  function music() {
    if (!ac || !on) return; if (next < ac.currentTime - 1) next = ac.currentTime + .05;
    while (next < ac.currentTime + .12) {
      const z = zone, n = step++, at = Math.max(0, next - ac.currentTime), bar = (n >> 4) % 4, c = CH[z][bar], q = n % 16;
      if (boss) { const dt = .145 - boss * .008; next += dt; if (q % 4 === 0) { tone(75, .14, { type: 'sine', to: 32, v: .34, at }); } if (q % 8 === 4) hiss(.1, 1800, .15, at); if (q % 2) hiss(.03, 7000, .05, at); tone(note(z, c - 5 + [0, 0, 5, 0, 2, 0, 5, 3][q % 8]) / 2, .15, { type: 'sawtooth', v: .06, at }); if ([0, 3, 6, 8, 11, 14].includes(q)) tone(note(z, c + [5, 7, 6, 9, 7, 8][[0, 3, 6, 8, 11, 14].indexOf(q)] - (bar & 1)), .3, { type: 'square', v: .03, echo: .5, at }); continue; }
      next += BEAT[z]; if (q === 0) { for (const k of [0, 2, 4]) tone(note(z, c + k) / 2, BEAT[z] * 16.5, { type: 'sine', v: .038, attack: 1.2, at, echo: .2 }); tone(note(z, c) / 4, BEAT[z] * 12, { type: 'triangle', v: .08, attack: .1, at }); }
      if (q % 2 === 0 && (n * 7 + bar) % 5 !== 1) tone(note(z, c + [0, 2, 4, 5, 4, 2, 7, 4][q / 2]), .9, { type: 'sine', v: .035, echo: .5, at });
      if ((n >> 6) % 3 !== 2 && [0, 3, 6, 10, 12].includes(q)) { mel = Math.max(3, Math.min(11, mel + [1, -1, 2, -2, 1, 0, -1][(n * 13 + (n >> 4) * 5) % 7])); tone(note(z, q ? mel : c + 5), 1.3, { type: 'triangle', v: .05, echo: .7, at, attack: .012 }); }
      if (z === 1 && q % 4 === 2) hiss(.04, 5200, .035, at); if (z === 3 && q === 8) tone(note(z, c + 12), 2, { type: 'sine', v: .025, echo: .9, at });
    }
  }
  globalThis.Snd = { start, play: n => FX[n]?.(), music, zone: z => zone = z, boss: v => { if (!!v !== !!boss) step = 0; boss = v; }, set: v => { on = v; if (out) out.gain.value = v ? .5 : 0; if (ac) v ? ac.resume() : ac.suspend(); }, get on() { return on; }, rest: v => { if (ac && on) v ? ac.suspend() : ac.resume(); } };
})();
