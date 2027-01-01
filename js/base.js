// Utilidades, entrada y dibujo a tinta
(() => {
  const VW = 1280, VH = 720, T = 40, TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = (x, y = 0, z = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const hex = c => c.length < 5 ? [1, 2, 3].map(i => parseInt(c[i] + c[i], 16)) : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), rgba = (c, a) => `rgba(${hex(c)},${a})`, mixc = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(mix(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  // Curva suave que pasa por los puntos medios: el trazo base de todo el dibujo
  function trazo(g, P, cerrado = 1) { const n = P.length; g.beginPath(); if (cerrado) { g.moveTo((P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2); for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); } else { g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); g.lineTo(P[n - 1][0], P[n - 1][1]); } }
  const TINTA = '#05070c';
  function tinta(g, P, fill, lw = 3, col = TINTA) { trazo(g, P); if (lw) { g.lineWidth = lw * 2; g.strokeStyle = col; g.lineJoin = 'round'; g.stroke(); } g.fillStyle = fill; g.fill(); }
  // Línea de grosor variable, como de pincel
  function pincel(g, P, w0, w1, col) { const n = P.length, L = [], R = []; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = mix(w0, w1, i / (n - 1)) / 2; L.push([P[i][0] - dy / d * w, P[i][1] + dx / d * w]); R.unshift([P[i][0] + dy / d * w, P[i][1] - dx / d * w]); } g.beginPath(); [...L, ...R].forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = col; g.fill(); }
  const elip = (g, x, y, a, b, fill, lw = 0, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); if (lw) { g.lineWidth = lw * 2; g.strokeStyle = TINTA; g.stroke(); } g.fillStyle = fill; g.fill(); };
  const luces = {}; function luz(c) { if (luces[c]) return luces[c]; const k = canvas(128, 128), g = k.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, rgba(c, 1)); q.addColorStop(.25, rgba(c, .45)); q.addColorStop(.6, rgba(c, .12)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return luces[c] = k; }
  const brillo = (g, x, y, r, c, a = 1) => { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= a; g.drawImage(luz(c), x - r, y - r, r * 2, r * 2); g.restore(); };

  // Entrada: dos distribuciones de teclado y mando estándar
  const KEYS = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd', KeyZ: 'jump', Space: 'jump', KeyK: 'jump', KeyX: 'atk', KeyJ: 'atk', KeyC: 'dash', KeyL: 'dash', ShiftLeft: 'dash', KeyV: 'heal', KeyI: 'heal', KeyF: 'hook', KeyO: 'hook', KeyG: 'skill', KeyU: 'skill', KeyR: 'tool', KeyY: 'tool', KeyM: 'map', Tab: 'map', Escape: 'pause', KeyP: 'pause', Enter: 'ok' };
  const PAD = { 0: 'jump', 1: 'heal', 2: 'atk', 3: 'tool', 4: 'hook', 5: 'skill', 7: 'dash', 6: 'dash', 8: 'map', 9: 'pause', 12: 'u', 13: 'd', 14: 'l', 15: 'r' };
  const key = {}, pad = {}, Ent = { now: {}, was: {}, bot: null, mando: 0 };
  const hit = {}; // pulsaciones entre fotogramas: ninguna se pierde
  addEventListener('keydown', e => { const k = KEYS[e.code]; if (!k) return; e.preventDefault(); if (!e.repeat) hit[k] = 1; key[e.code] = 1; Ent.mando = 0; });
  addEventListener('keyup', e => { delete key[e.code]; }); addEventListener('blur', () => { for (const k in key) delete key[k]; });
  Ent.poll = () => {
    const n = {}; for (const c in key) n[KEYS[c]] = 1; for (const k in hit) { n[k] = 1; delete hit[k]; }
    let gp = []; try { gp = navigator.getGamepads?.() || []; } catch { /* visor sin permiso de mando */ }
    for (const p of gp) { if (!p?.connected) continue; for (const b in PAD) if (p.buttons[b]?.pressed) { n[PAD[b]] = 1; Ent.mando = 1; } const [x, y] = p.axes; if (x < -.4) n.l = 1; if (x > .4) n.r = 1; if (y < -.5) n.u = 1; if (y > .5) n.d = 1; if (p.buttons[0]?.pressed) n.ok = 1; }
    if (Ent.bot) Object.assign(n, Ent.bot); Ent.was = Ent.now; Ent.now = n;
  };
  Ent.on = k => !!Ent.now[k]; Ent.hit = k => !!Ent.now[k] && !Ent.was[k];
  Object.assign(globalThis, { Ent, B: { VW, VH, T, TAU, clamp, mix, rnd, pick, rng, hash, hex, rgba, mixc, canvas, trazo, tinta, pincel, elip, luz, brillo, TINTA } });
})();
