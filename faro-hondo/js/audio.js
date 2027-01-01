// Sonido sintetizado: efectos y una música de fondo que cambia con la zona.
(function () {
  let calm = 1, waves, ac, out, wet, on = true, next = 0, zone = 0, step = 0, tension = 0;
  const SC = [[0, 2, 4, 7, 9, 12, 14], [0, 2, 3, 7, 9, 12, 15], [0, 1, 5, 7, 8, 12, 13], [0, 3, 5, 6, 10, 12, 15]], ROOT = [196, 174.6, 146.8, 110];
  function start() {
    if (ac) { ac.resume(); return; }
    try {
      ac = new AudioContext(); out = ac.createGain(); out.gain.value = on ? .5 : 0; out.connect(ac.destination);
      wet = ac.createDelay(1); wet.delayTime.value = .42; const fb = ac.createGain(), lp = ac.createBiquadFilter(); fb.gain.value = .46; lp.frequency.value = 1500; wet.connect(lp).connect(fb).connect(wet); lp.connect(out);
      const nb = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = nb.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * .97 + (Math.random() * 2 - 1) * .03; d[i] = b * 5; } for (let i = 0; i < 4000; i++) d[d.length - 4000 + i] = d[d.length - 4000 + i] * (1 - i / 4000) + d[i] * (i / 4000);
      const src = ac.createBufferSource(), lp2 = ac.createBiquadFilter(), sw = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(); src.buffer = nb; src.loop = true; lp2.frequency.value = 700; waves = ac.createGain(); waves.gain.value = 0; sw.gain.value = .6; lfo.frequency.value = .13; lg.gain.value = .35; lfo.connect(lg).connect(sw.gain); src.connect(lp2).connect(sw).connect(waves).connect(out); src.start(); lfo.start();
    } catch { ac = null; }
  }
  function tone(f, len, { type = 'triangle', to = f, v = .12, at = 0, echo = 0, attack = .005 } = {}) {
    if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(out); if (echo) { const e = ac.createGain(); e.gain.value = echo; g.connect(e).connect(wet); } o.start(t); o.stop(t + len + .02);
  }
  const seq = (n, gap, o) => n.forEach((f, i) => tone(f, .3, { ...o, at: i * gap, echo: .3 }));
  const FX = {
    disparo: () => tone(500, .12, { type: 'square', to: 140, v: .06 }), golpe: () => tone(220, .1, { type: 'square', to: 80, v: .1 }),
    mina: () => tone(880, .1, { to: 1200, v: .08 }), coge: () => seq([660, 990], .05, { v: .07 }), lleno: () => tone(160, .15, { type: 'square', v: .05 }),
    dano: () => tone(180, .35, { type: 'sawtooth', to: 50, v: .16 }), luz: () => tone(520, .15, { type: 'sine', to: 780, v: .08, echo: .4 }),
    abre: () => seq([392, 523, 659], .07, { type: 'sine', v: .09 }), impulso: () => tone(120, .25, { to: 320, v: .12 }), burbuja: () => tone(400, .12, { type: 'sine', to: 900, v: .08 }),
    alarma: () => tone(740, .1, { type: 'square', v: .04 }), tesoro: () => seq([523, 659, 784, 1047, 1319], .09, { v: .1 }), mejora: () => seq([392, 494, 587, 784], .08, { v: .1 }),
    muere: () => tone(300, 1.1, { to: 40, v: .16, echo: .5 }), rugido: () => { tone(70, .9, { type: 'sawtooth', to: 38, v: .22 }); tone(96, .7, { type: 'square', to: 45, v: .1 }); }, no: () => tone(140, .12, { type: 'square', v: .05 }), hecho: () => tone(600, .06, { v: .05 }),
  };
  function music() {
    if (!ac || !on || ac.currentTime < next) return;
    const s = SC[zone], r = ROOT[zone], n = step++, k = s[(n * 5 + (n >> 2) * 3) % s.length];
    if (tension) { next = ac.currentTime + .2; tone(r / 2 * 2 ** (s[[0, 0, 3, 0, 4, 0, 2, 1][n % 8]] / 12), .22, { type: 'sawtooth', v: .07 }); if (n % 4 === 0) tone(60, .15, { type: 'sine', to: 30, v: .3 }); if (n % 8 === 4) tone(r * 2 * 2 ** (k / 12), .5, { v: .05, echo: .4 }); return; }
    next = ac.currentTime + .55 + calm * .22;
    if (n % 16 === 0) for (const q of [0, 2, 3]) tone(r / 2 * 2 ** (s[(q * 2 + (n / 16 % 3)) % s.length] / 12), 9, { type: 'sine', v: .045, attack: 3, echo: .2 });
    if ([0, 2, 3, 5, 8, 10, 13].includes(n % 16)) tone(r * 2 * 2 ** (k / 12), 1.4, { type: 'sine', v: .05, echo: .6, attack: .02 });
  }
  globalThis.Snd = { sea: v => { if (waves && Math.abs(v - calm) > .01 || (waves && !waves.gain.value)) waves.gain.setTargetAtTime(v * .32 + .0001, ac.currentTime, .5); calm = v; }, start, play: n => FX[n]?.(), music, zone: z => zone = z, tension: v => tension = v, set: v => { on = v; if (out) out.gain.value = v ? .5 : 0; }, get on() { return on; } };
})();
