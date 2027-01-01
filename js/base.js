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

  // Entrada: teclado (uno o dos jugadores) y mandos estándar
  const SOLO = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd', KeyZ: 'jump', Space: 'jump', KeyK: 'jump', KeyX: 'atk', KeyJ: 'atk', KeyC: 'dash', KeyL: 'dash', ShiftLeft: 'dash', KeyV: 'hook', KeyI: 'hook', KeyF: 'heal', KeyO: 'heal', KeyG: 'mar', KeyU: 'mar' };
  const DUO = [{ KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd', Space: 'jump', KeyF: 'atk', KeyG: 'dash', KeyH: 'hook', KeyR: 'heal', KeyT: 'mar' }, { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyM: 'jump', Numpad0: 'jump', Comma: 'atk', Numpad1: 'atk', Period: 'dash', Numpad2: 'dash', Slash: 'hook', Numpad3: 'hook', KeyL: 'heal', Numpad4: 'heal', KeyK: 'mar', Numpad5: 'mar' }];
  const GEN = { Escape: 'pause', KeyP: 'pause', Tab: 'map', Enter: 'ok' }, PAD = { 0: 'jump', 1: 'heal', 2: 'atk', 3: 'mar', 4: 'hook', 5: 'hook', 6: 'dash', 7: 'dash', 8: 'map', 9: 'pause', 12: 'u', 13: 'd', 14: 'l', 15: 'r' };
  const key = {}, pulso = {}, Ent = { duo: 0, mando: [0, 0], p: [{ now: {}, was: {} }, { now: {}, was: {} }], bot: [null, null] };
  const uso = c => SOLO[c] || DUO[0][c] || DUO[1][c] || GEN[c];
  addEventListener('keydown', e => { if (!uso(e.code) || e.target.tagName === 'INPUT') return; if (e.code !== 'Enter' || Ent.juego) e.preventDefault(); if (!e.repeat) pulso[e.code] = 1; key[e.code] = 1; });
  addEventListener('keyup', e => { delete key[e.code]; }); addEventListener('blur', () => { for (const k in key) delete key[k]; });
  Ent.poll = () => {
    const N = [{}, {}], C = { ...key, ...pulso }; for (const k in pulso) delete pulso[k]; for (const c in C) { if (GEN[c]) N[0][GEN[c]] = 1; if (!Ent.duo) { if (SOLO[c]) N[0][SOLO[c]] = 1; } else DUO.forEach((M, i) => { if (M[c]) N[i][M[c]] = 1; }); }
    let gp = []; try { gp = [...(navigator.getGamepads?.() || [])].filter(p => p?.connected); } catch { /* visor sin permiso de mando */ } Ent.mandos = gp.length;
    gp.slice(0, 2).forEach((p, i) => { const n = N[Ent.duo ? (gp.length > 1 ? i : 1) : 0], k = Ent.duo ? (gp.length > 1 ? i : 1) : 0; for (const b in PAD) if (p.buttons[b]?.pressed) { n[PAD[b]] = 1; Ent.mando[k] = 1; } const [x, y] = p.axes; if (x < -.4) n.l = 1; if (x > .4) n.r = 1; if (y < -.45) n.u = 1; if (y > .45) n.d = 1; if (p.buttons[0]?.pressed) N[0].ok = 1; });
    N.forEach((n, i) => { if (Ent.bot[i]) Object.assign(n, Ent.bot[i]); const p = Ent.p[i]; p.was = p.now; p.now = n; });
  };
  Ent.on = (k, i = 0) => !!Ent.p[i].now[k]; Ent.hit = (k, i = 0) => !!Ent.p[i].now[k] && !Ent.p[i].was[k];
  Object.assign(globalThis, { Ent, B: { VW, VH, T, TAU, clamp, mix, rnd, pick, rng, hash, hex, rgba, mixc, canvas, trazo, tinta, pincel, elip, luz, brillo, TINTA } });
})();
