// Todo el dibujo. Draw.frame(ctx, W, vista) pinta un cuadro completo.
(function () {
  const TAU = Math.PI * 2, SKY = 0.27;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], t)).toString(16).padStart(2, '0')).join(''); };
  const ease = t => t * t * (3 - 2 * t);
  // Por fase: mañana, mediodía, tarde, noche
  const top = ['#7fc4e8', '#36a5e6', '#c8547a', '#0f1240'], low = ['#ffd9b0', '#c9ecff', '#ffb45e', '#3b3f94'];
  const tileA = ['#f0ab84', '#ffcf96', '#ea8455', '#e08a63'], tileB = ['#e99d75', '#f9c183', '#df7547', '#d67d57'];
  const SUN = [48, 90, 132, 270];
  let night = 0;
  const c = h => mix(h, '#1a1d52', night * 0.55); // color de un objeto según la luz

  const geom = (L, W) => { const s = W / (L.w + 0.8), sky = W * SKY; return { s, sky, x0: s * 0.4, y0: sky + s * 0.45, H: sky + (L.h + 0.85) * s }; };

  function shape(g, fill, f) { g.fillStyle = fill; g.beginPath(); f(g); g.fill(); }
  const oval = (g, fill, x, y, a, b) => shape(g, fill, g => g.ellipse(x, y, a, b, 0, 0, TAU));
  const box = (g, fill, x, y, w, h, r = 0) => shape(g, fill, g => g.roundRect(x, y, w, h, r));

  function sky(g, W, G, from, to, t, now) {
    const h = G.sky, gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, mix(top[from], top[to], t)); gr.addColorStop(1, mix(low[from], low[to], t));
    g.fillStyle = gr; g.fillRect(0, 0, W, h);
    if (night > 0.05) {
      g.fillStyle = '#fff';
      for (let i = 0; i < 40; i++) {
        g.globalAlpha = night * (0.45 + 0.4 * Math.sin(now / 700 + i * 2));
        g.fillRect((i * 0.6180339 % 1) * W, (i * 0.381966 * 1.7 % 1) * h * 0.8, W / 300, W / 300);
      }
      g.globalAlpha = 1;
    }
    let a = SUN[from], b = SUN[to]; if (b < a) b += 360;
    const at = d => [W / 2 + Math.cos(d * Math.PI / 180) * W * 0.4, h * 0.98 - Math.sin(d * Math.PI / 180) * h * 0.72];
    const ang = lerp(a, b, t), r = h * 0.13, [sx, sy] = at(ang), [mx, my] = at(ang + 180);
    g.globalAlpha = 0.25; oval(g, '#fff3b8', sx, sy, r * 1.7, r * 1.7); g.globalAlpha = 1;
    oval(g, '#fff0a0', sx, sy, r, r);
    if (night > 0) {
      oval(g, '#f7f0ff', mx, my, r, r);
      oval(g, '#d5cdf0', mx - r * 0.3, my - r * 0.2, r * 0.22, r * 0.22);
      oval(g, '#d5cdf0', mx + r * 0.35, my + r * 0.3, r * 0.15, r * 0.15);
    }
    // sierra, pueblo y tapia
    shape(g, c(mix('#8fa9c9', low[to], 0.35)), g => { g.moveTo(0, h); g.lineTo(0, h * 0.68); g.bezierCurveTo(W * 0.2, h * 0.38, W * 0.32, h * 0.72, W * 0.5, h * 0.66); g.bezierCurveTo(W * 0.7, h * 0.58, W * 0.8, h * 0.42, W, h * 0.62); g.lineTo(W, h); });
    const wall = c('#fff6ea'), side = c('#e3cdd0'), roof = c('#c65a3c');
    [[.04, .1, .2], [.13, .08, .28], [.2, .12, .18], [.62, .09, .2], [.7, .07, .36], [.76, .13, .22], [.88, .08, .27]].forEach(([x, w, k], i) => {
      const X = x * W, w1 = w * W, y = h * (0.9 - k);
      g.fillStyle = wall; g.fillRect(X, y, w1, h);
      g.fillStyle = side; g.fillRect(X, y, w1 * 0.3, h);
      shape(g, roof, g => { g.moveTo(X - W * 0.008, y); g.lineTo(X + w1 / 2, y - h * 0.09); g.lineTo(X + w1 + W * 0.008, y); });
      g.fillStyle = night > 0.5 && i % 2 ? '#ffd76a' : c('#5b4a78'); g.fillRect(X + w1 * 0.55, y + h * 0.05, w1 * 0.16, h * 0.07);
    });
    g.fillStyle = c('#fbe8d6'); g.fillRect(0, h * 0.86, W, h * 0.2);
    for (let i = 0; i < 26; i++) oval(g, c(i % 2 ? '#c65a3c' : '#d76c48'), (i + 0.5) * W / 26, h * 0.86, W / 50, h * 0.035);
  }

  // Área en sombra durante el giro: la vieja se encoge y la nueva crece.
  function shadowPath(L, pots, phase, k, G) {
    const p = new Path2D(), { s, x0, y0 } = G;
    const add = (px, py, height) => {
      const x = x0 + px * s, y = y0 + py * s;
      if (phase === 1) { if (py < L.h - 1) p.rect(x, y + s * 0.5, s, s * (0.5 + k)); return; }
      const n = Math.min(height, phase === 0 ? px : L.w - 1 - px);
      const len = s * (0.5 + n * k);
      p.rect(phase === 0 ? x + s * 0.5 - len : x + s * 0.5, y, len, s);
    };
    L.solid.forEach((o, i) => o && add(i % L.w, i / L.w | 0, Core.HEIGHT[o]));
    pots.forEach(([px, py]) => add(px, py, 1));
    return p;
  }

  function object(g, o, x, y, s, now, i) { // (x, y) = centro de la casilla
    const b = y + s * 0.34;
    if (o === 'A') {
      oval(g, c('#2f6b46'), x, y + s * 0.08, s * 0.42, s * 0.33);
      oval(g, c('#478f54'), x + s * 0.02, y - s * 0.02, s * 0.36, s * 0.28);
      oval(g, c('#69b062'), x + s * 0.06, y - s * 0.1, s * 0.22, s * 0.14);
      for (const [a, d] of [[-.22, .02], [.2, .1], [-.02, .16], [.1, -.14], [-.12, -.14]]) oval(g, c('#ff8a1f'), x + a * s, y + d * s, s * 0.055, s * 0.055);
    } else if (o === 'C') {
      box(g, c('#b9a3b4'), x - s * 0.34, b - s * 0.16, s * 0.68, s * 0.2, s * 0.04);
      box(g, c('#fff6ea'), x - s * 0.24, y - s * 0.62, s * 0.48, s * 0.84);
      box(g, c('#dcc6cc'), x - s * 0.24, y - s * 0.62, s * 0.15, s * 0.84);
      box(g, c('#2f78b7'), x - s * 0.24, y - s * 0.3, s * 0.48, s * 0.16);
      for (let k = 0; k < 3; k++) oval(g, c('#ffd15c'), x - s * 0.16 + k * s * 0.16, y - s * 0.22, s * 0.045, s * 0.045);
      box(g, c('#fffaf2'), x - s * 0.33, y - s * 0.76, s * 0.66, s * 0.17, s * 0.04);
    } else if (o === 'T') {
      box(g, c('#7a4a35'), x - s * 0.06, y + s * 0.1, s * 0.12, s * 0.26);
      const leaf = k => g => { g.moveTo(x, y - s * 1.12); g.bezierCurveTo(x + s * 0.34 * k, y - s * 0.55, x + s * 0.42 * k, y + s * 0.24, x, y + s * 0.26); g.bezierCurveTo(x - s * 0.42, y + s * 0.24, x - s * 0.34, y - s * 0.55, x, y - s * 1.12); };
      shape(g, c('#2c7a5a'), leaf(1)); shape(g, c('#1e5a49'), leaf(-0.1));
    } else if (o === 'L') {
      box(g, c('#2b2540'), x - s * 0.2, b - s * 0.1, s * 0.4, s * 0.12, s * 0.04);
      box(g, c('#3b3357'), x - s * 0.045, y - s * 0.35, s * 0.09, s * 0.64);
      if (night > 0) { g.globalAlpha = night * 0.35; oval(g, '#ffe28a', x, y - s * 0.52, s * 0.42, s * 0.42); g.globalAlpha = 1; }
      shape(g, mix('#d9eef2', '#ffe06a', night), g => { g.moveTo(x - s * 0.18, y - s * 0.7); g.lineTo(x + s * 0.18, y - s * 0.7); g.lineTo(x + s * 0.12, y - s * 0.34); g.lineTo(x - s * 0.12, y - s * 0.34); });
      shape(g, c('#2b2540'), g => { g.moveTo(x - s * 0.24, y - s * 0.68); g.lineTo(x, y - s * 0.88); g.lineTo(x + s * 0.24, y - s * 0.68); });
    } else if (o === 'M') {
      oval(g, c('#2f7d4d'), x, y - s * 0.16, s * 0.34, s * 0.2);
      for (const [a, d] of [[-.24, -.2], [.22, -.22], [0, -.3], [-.1, -.12], [.13, -.1]]) oval(g, c('#e8336d'), x + a * s, y + d * s, s * 0.085, s * 0.075);
      shape(g, c('#2f78b7'), g => { g.moveTo(x - s * 0.3, y - s * 0.04); g.lineTo(x + s * 0.3, y - s * 0.04); g.lineTo(x + s * 0.2, b); g.lineTo(x - s * 0.2, b); });
      box(g, c('#fff6ea'), x - s * 0.33, y - s * 0.08, s * 0.66, s * 0.11, s * 0.03);
    } else if (o === 'b') {
      const f = Math.sin(now / 400 + i) * s * 0.03;
      for (const [a, d] of [[-.09, .04], [.1, .05], [0, .15]]) { oval(g, '#6d1f7c', x + a * s, y + d * s + f, s * 0.115, s * 0.115); oval(g, '#e79bf0', x + (a - .03) * s, y + (d - .04) * s + f, s * 0.03, s * 0.03); }
      oval(g, c('#4c9a50'), x + s * 0.06, y - s * 0.1 + f, s * 0.12, s * 0.05);
    }
  }

  function burrow(g, x, y, s, open) {
    oval(g, c('#9a5338'), x, y + s * 0.03, s * 0.43, s * 0.36);
    oval(g, c('#c47a50'), x, y - s * 0.02, s * 0.4, s * 0.32);
    oval(g, '#170d1f', x, y + s * 0.02, s * 0.29, s * 0.22);
    if (!open) for (let k = -1; k < 2; k++) box(g, c('#e6bd86'), x - s * 0.3, y + k * s * 0.13 - s * 0.035, s * 0.6, s * 0.08, s * 0.03);
  }

  function critter(g, v, x, y, s, now) {
    const hop = v.moving ? Math.sin(v.t * Math.PI) * s * 0.2 : 0, br = v.still ? 0 : Math.sin(now / 350) * 0.02;
    const r = s * 0.27, cy = y - hop;
    oval(g, '#0006', x, y + s * 0.24, r * (1 - hop / s), r * 0.3);
    const fur = (R, col) => shape(g, col, g => {
      for (let i = 0; i <= 44; i++) {
        const a = i / 44 * TAU, q = R * (i % 2 ? 1.17 : 0.97);
        g.lineTo(x + Math.cos(a) * q * (1 - br), cy + Math.sin(a) * q * (1 + br * 2));
      }
    });
    fur(r * 1.16, v.burn ? '#ff7a2e' : '#d9c7f5'); fur(r, v.burn ? '#6b2a1c' : '#1a1024');
    const blink = !v.burn && !v.still && now % 3400 < 120, [lx, ly] = v.look;
    for (const e of [-1, 1]) {
      oval(g, '#fff', x + e * r * 0.4 + lx * r * 0.12, cy - r * 0.1, r * 0.33, blink ? r * 0.05 : r * (v.burn ? 0.48 : 0.38));
      if (!blink) oval(g, '#1a1024', x + e * r * 0.4 + lx * r * 0.26, cy - r * 0.08 + ly * r * 0.14, r * 0.15, r * (v.burn ? 0.1 : 0.19));
    }
    if (v.burn) for (let i = 0; i < 7; i++) {
      const a = i / 7 * TAU, d = r * (1.2 + v.burn * 1.1);
      oval(g, i % 2 ? '#ffd23f' : '#ff6a2b', x + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.18 * (1 - v.burn), r * 0.18 * (1 - v.burn));
    }
  }

  /* v: { L, from, to, t, pots:[[x,y]], x, y, look, moving, burn, mask, dots, hint, now, still } */
  function frame(g, W, v) {
    const { L } = v, G = geom(L, W), { s, x0, y0, H } = G, t = ease(v.t);
    night = v.from === v.to ? +(v.to === 3) : v.to === 3 ? t : v.from === 3 ? 1 - t : 0;
    sky(g, W, G, v.from, v.to, t, v.now);
    g.fillStyle = c('#b5533a'); g.fillRect(0, G.sky, W, H - G.sky);
    const A = mix(tileA[v.from], tileA[v.to], t), B = mix(tileB[v.from], tileB[v.to], t), gap = s * 0.02;
    for (let i = 0; i < L.w * L.h; i++) {
      const x = i % L.w, y = i / L.w | 0;
      box(g, (x + y) % 2 ? A : B, x0 + x * s + gap, y0 + y * s + gap, s - 2 * gap, s - 2 * gap, s * 0.05);
    }
    g.save();
    g.beginPath(); g.rect(x0, y0, L.w * s, L.h * s); g.clip();
    const half = v.from === v.to ? 1 : t < 0.5 ? 1 - t * 2 : t * 2 - 1, ph = v.from === v.to || t >= 0.5 ? v.to : v.from;
    if (ph !== 3) { g.fillStyle = '#3d1c52a8'; g.fill(shadowPath(L, v.pots, ph, half, G)); }
    if (night > 0) {
      const dark = new Path2D();
      L.base[3].forEach((ok, i) => ok && dark.rect(x0 + (i % L.w) * s, y0 + (i / L.w | 0) * s, s, s));
      g.globalAlpha = night * 0.74; g.fillStyle = '#1a1d55'; g.fill(dark);
      g.globalAlpha = night * 0.45; g.fillStyle = '#ffd95e';
      L.base[3].forEach((ok, i) => ok || g.fillRect(x0 + (i % L.w) * s, y0 + (i / L.w | 0) * s, s, s));
      g.globalAlpha = 1;
    }
    g.restore();
    const at = i => [x0 + (i % L.w + 0.5) * s, y0 + ((i / L.w | 0) + 0.5) * s];
    burrow(g, ...at(L.goal), s, v.mask === (1 << L.berries.length) - 1);
    if (v.dots) v.dots.forEach((ok, i) => {
      if (!ok || L.solid[i] || i === L.goal) return;
      const [x, y] = at(i); oval(g, '#fffc', x, y + s * 0.34, s * 0.1, s * 0.1); oval(g, '#24103a', x, y + s * 0.34, s * 0.07, s * 0.07);
    });
    if (v.hint) {
      const [hx, hy] = at(v.hint.pos);
      g.strokeStyle = '#fff'; g.lineWidth = s * 0.07; g.beginPath(); g.roundRect(hx - s * 0.43, hy - s * 0.43, s * 0.86, s * 0.86, s * 0.12); g.stroke();
    }
    // de atrás hacia delante
    const list = [];
    L.solid.forEach((o, i) => { if (o) { const [x, y] = at(i); list.push([y, () => object(g, o, x, y, s, v.now, i)]); } });
    L.berries.forEach((i, k) => { if (!(v.mask >> k & 1)) { const [x, y] = at(i); list.push([y - 1, () => object(g, 'b', x, y, s, v.still ? 0 : v.now, i)]); } });
    v.pots.forEach(([px, py]) => { const y = y0 + (py + 0.5) * s; list.push([y, () => object(g, 'M', x0 + (px + 0.5) * s, y, s)]); });
    const cy = y0 + (v.y + 0.5) * s;
    list.push([cy + 0.5, () => critter(g, v, x0 + (v.x + 0.5) * s, cy, s, v.now)]);
    list.sort((a, b) => a[0] - b[0]).forEach(e => e[1]());
  }
  globalThis.Draw = { frame, geom };
})();
