// Escenario: fondos por capas, terreno de cada sala, vegetación que se mueve y luz.
(function () {
  const { sculpt, canvas, noise, hash, rgb, bay, u32, mixh } = Px, R = Px.R, T = 16, { sin, cos, abs, max, min, floor, round } = Math, TAU = Math.PI * 2;
  const BIO = [
    { sky: ['#4f9fc9', '#8fd0d8', '#d9efd6', '#ffe4c4', '#ffc9c4'], hojas: ['#b8567c', '#e88a98', '#ffbcb4', '#ffe2d4'], hojas2: ['#2f7a62', '#5cae66', '#a3d676', '#e2f5a0'], tronco: ['#5a4160', '#85606c', '#b38a7e'], roca: ['#1f1a38', '#35284c', '#57405a', '#80605f', '#b08d70'], pasto: ['#1c5048', '#2f8351', '#69bd55', '#b5e268', '#f0ffae'], amb: '#ffffff', luz: '#fff0c0', sol: ['#fff6d8', 355, 92, 30] },
    { sky: ['#d9644e', '#f08a50', '#ffb45c', '#ffd886', '#fff0b8'], hojas: ['#a8622c', '#d8963a', '#f2c552', '#fff09a'], hojas2: ['#5a7a3a', '#8faa40', '#cccf58', '#f6ef94'], tronco: ['#8a4444', '#b5664a', '#dd9458'], roca: ['#2c1a34', '#542c40', '#8a4a46', '#bd7650', '#eab26c'], pasto: ['#5a4a2c', '#94852f', '#cfbd42', '#f2e26c', '#fffcb8'], amb: '#fff4e0', luz: '#ffdc80', sol: ['#fffbe0', 150, 74, 42] },
    { sky: ['#2b1a42', '#53264f', '#933a4c', '#d86a45', '#ffac58'], hojas: ['#8a2c38', '#cc4a34', '#f5843c', '#ffc868'], hojas2: ['#5c2450', '#8d3458', '#c94f58', '#ff8a68'], tronco: ['#331f42', '#50304e', '#76485a'], roca: ['#1a1230', '#2f1e42', '#4f304e', '#794a54', '#ad7258'], pasto: ['#5e2436', '#a33d30', '#e0702f', '#ffad48', '#ffe590'], amb: '#d8b8c8', luz: '#ffb060', sol: ['#ffe2a0', 390, 176, 26] },
    { sky: ['#17224f', '#2c4c8c', '#5b8cc0', '#a5d0e4', '#e6f6f6'], hojas: ['#3a6aa0', '#78aed4', '#c0e4f2', '#ffffff'], hojas2: ['#24507a', '#3a7c98', '#74b4bc', '#d8f4ee'], tronco: ['#2e3c70', '#4a6296', '#7c9abe'], roca: ['#141a3c', '#26305e', '#415288', '#6b84b0', '#a3c0d8'], pasto: ['#5f8cc0', '#a0c8e6', '#dcf0fa', '#ffffff', '#ffffff'], amb: '#dfe8ff', luz: '#cfeaff', sol: ['#f6fbff', 120, 62, 20] },
    { sky: ['#0d1230', '#152748', '#1f4a62', '#35807a', '#8fd8a0'], hojas: ['#1d5a62', '#2f8c78', '#62c890', '#c4f8b0'], hojas2: ['#3a2a68', '#5a4494', '#8f74c8', '#d4bcf4'], tronco: ['#141c3c', '#1f3050', '#2f4e66'], roca: ['#120e28', '#211a3e', '#382a54', '#58446a', '#8c7480'], pasto: ['#174a50', '#237a68', '#48b57c', '#96ea94', '#e8ffc0'], amb: '#b4bcdc', luz: '#a0ffc0', sol: ['#e0ffd0', 256, 150, 34] },
  ];
  const LW = 768, LH = 330, cacheB = [];

  // mata de hojas: borde irregular y racimos de luz
  function leafy(s, cx, cy, rx, ry, ramp, k = 0, W = 0) {
    for (let y = floor(cy - ry - 3); y < cy + ry + 3; y++) for (let x = floor(cx - rx - 3); x < cx + rx + 3; x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry, n = noise(x / 3.2, y / 2.6, k), m = noise(x / 9, y / 8, k + 9), d = u * u + v * v; if (d > .72 + n * .42) continue;
      const l = .46 - u * .2 - v * .42 + (n - .5) * .62 + (m - .5) * .4; s.put(W ? (x % W + W) % W : x, y, ramp[max(0, min(ramp.length - 1, floor(l * ramp.length)))]);
    }
  }
  function trunk(s, x, y0, y1, w, ramp, k, W = 0, lean = 0) {
    for (let y = floor(y0); y < y1; y++) { const t = (y - y0) / (y1 - y0), ww = w * (.62 + .38 * t + max(0, t - .82) * 3.2), c = x + lean * (1 - t) * (1 - t) + (noise(y / 30, k, 3) - .5) * w * .4; for (let i = floor(-ww); i < ww; i++) { const q = i / ww, g = noise((i + c) / 2.4, y / 15, k), l = .62 - q * .5 + (g - .5) * .75, X = floor(c + i); s.put(W ? (X % W + W) % W : X, y, ramp[max(0, min(ramp.length - 1, floor(l * ramp.length)))]); } }
  }
  const limb = (s, x0, y0, x1, y1, w, c, W) => { const n = Math.hypot(x1 - x0, y1 - y0) | 0; for (let i = 0; i <= n; i++) { const t = i / n, r = w * (1 - t * .7), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t - sin(t * 3.1) * n * .12; for (let a = -r; a < r; a++) s.put(W ? ((x % W) + W) % W : x, y + a, a < -r * .3 ? c[c.length - 1] : c[a > r * .3 ? 0 : 1]); } };

  function bg(z) {
    if (cacheB[z]) return cacheB[z]; const b = BIO[z];
    // cielo tramado
    const sky = canvas(512, 288), g = sky.getContext('2d'), im = g.createImageData(512, 288), d = new Uint32Array(im.data.buffer), cols = []; for (let i = 0; i < 21; i++) { const p = i / 20 * (b.sky.length - 1), j = min(b.sky.length - 2, floor(p)); cols.push(mixh(b.sky[j], b.sky[j + 1], p - j)); }
    const [sc, sx, sy, sr] = b.sol;
    for (let y = 0; y < 288; y++) for (let x = 0; x < 512; x++) {
      let p = y / 288 * 20; const q = Math.hypot(x - sx, (y - sy) * 1.1); if (z !== 4) p += max(0, 1 - q / 210) ** 2 * 7; else p = 20 * max(0, 1 - Math.hypot((x - sx) * .7, y - sy) / 230) ** 1.5;
      if (z === 3) { const a = noise(x / 90, 1, 5) * 60 + 50 + sin(x / 40) * 12, e = y - a; if (e > 0 && e < 70) p += (1 - e / 70) * 5 * noise(x / 7, y / 90, 8); }
      let c = cols[max(0, min(20, floor(p + bay(x, y) * .9)))]; if (z !== 4 && q < sr) c = q < sr - 2 ? sc : mixh(sc, b.sky[3], .4); if ((z === 2 || z === 3) && y < 130 && hash(x, y, 4) > .9985) c = '#fff6e0'; d[y * 512 + x] = u32(c);
    }
    g.putImageData(im, 0, 0);
    if (z < 2 || z === 3) { const cl = sculpt(512, 200, s => { for (let i = 0; i < 9; i++) { const X = hash(i, 1, z) * 512, Y = 30 + hash(i, 2, z) * 130, ramp = [mixh(b.sky[3], b.sky[1], .25), mixh(b.sky[4], '#ffffff', .25), mixh(b.sky[4], '#ffffff', .7)]; for (let j = 0; j < 7; j++) leafy(s, X + (j - 3) * 12, Y - (3 - abs(j - 3)) * 3, 14, 5 + (3 - abs(j - 3)) * 2, ramp, i); } }, null); g.globalAlpha = .75; g.drawImage(cl, 0, 0); g.globalAlpha = 1; }
    const fade = (c, t) => b[c].map(h => mixh(h, b.sky[z === 4 ? 2 : 3], t)), tone = (c, t, dk) => b[c].map(h => mixh(h, dk, t));
    const layers = [[.12, .72, 4], [.28, .46, 5], [.5, .16, 5]].map(([par, hz, n], li) => {
      const tr = fade('tronco', hz), h1 = fade('hojas', hz), h2 = fade('hojas2', hz), rk = fade('roca', hz).slice(1), cv = sculpt(LW, LH, s => {
        const e = (x, y, rx, ry, r) => { leafy(s, x, y, rx, ry, r, li * 7 + z, LW); }, ground = 250 + li * 14;
        for (let x = 0; x < LW; x++) { const a = x / LW * TAU, y0 = ground - sin(a * 2 + li) * 14 - sin(a * 5 + li * 2) * 7 - noise(x / 5, li, z, LW / 5 | 0) * 5; for (let y = y0 | 0; y < LH; y++) s.put(x, y, (y - y0 < 4 ? h2[2] : y - y0 < 10 + noise(x / 4, y / 4) * 8 ? h2[1] : h2[0])); }
        for (let i = 0; i < n; i++) {
          const x = (i + .5 + (hash(i, li, z) - .5) * .6) * LW / n, h = hash(i, li, z + 20), base = ground + 12, wr = (X, Y, rx, ry, rmp) => e(X, Y, rx, ry, rmp);
          if (z === 0 || (z === 2 && i % 2)) { const w = 9 + li * 5 + h * 7, top = 50 + h * 60; trunk(s, x, top, base, w, tr, i + li * 9, LW, (h - .5) * 60); for (const q of [-1, 1]) limb(s, x + q * w * .4, top + 70, x + q * (50 + li * 8), top + 26, w * .4, tr, LW); const H = z ? h1 : i % 3 ? h1 : h2; for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; wr(x + cos(a) * (46 + li * 8) + (h - .5) * 40, top + 12 + sin(a) * 26, 30 + hash(j, i, li) * 16, 20 + hash(j, i, 3) * 10, H); } wr(x + (h - .5) * 40, top - 4, 48, 26, H); }
          else if (z === 1) { // mesas, arcos y palmeras de piedra
            const w = 34 + h * 34, top = 110 + h * 60; for (let y = top | 0; y < base; y++) { const ww = w * (1 + (y - top) / 260) + (noise(y / 7, i, li) - .5) * 9 + (y - top < 9 ? 7 : 0); for (let a = -ww | 0; a < ww; a++) { if (i % 2 === 0 && (a / (w * .55)) ** 2 + ((y - base) / (base - top - 30)) ** 2 < 1) continue; const l = .7 - a / ww * .45 + (noise(a / 9, y / 3, i) - .5) * .5; s.put(((x + a | 0) % LW + LW) % LW, y, tr[max(0, min(2, floor(l * 3)))]); } }
            for (let j = -2; j < 3; j++) wr(x + j * w * .42, top - 1, 15, 6, h2); const px = x + w + 46; trunk(s, px, top + 20, base, 4 + li * 2, tr, i, LW, 22); for (let j = 0; j < 8; j++) { const a = -2.9 + j * .4; for (let q = 0; q < 34 + li * 8; q++) { const X = px + 22 + cos(a) * q, Y = top + 20 + sin(a) * q * .6 + q * q * .016; for (let v = 0; v < 3; v++) s.put((X % LW + LW) % LW, Y + v, h2[v ? 1 : 2]); } } }
          else if (z === 2) { const w = 8 + li * 5, top = 120 + h * 60; trunk(s, x, top, base, w, tr, i, LW, 14); const rx = 56 + li * 14; for (let y = -rx * .55 | 0; y < 6; y++) for (let a = -rx; a < rx; a++) { const q = (a / rx) ** 2 + (y / (rx * .55)) ** 2; if (y < 0 ? q > 1 : abs(a) > rx * (1 - y / 9)) continue; const l = y >= 1 ? .1 : .5 - a / rx * .25 - y / rx * .9 + (noise(a / 8, y / 6, i) - .5) * .25; s.put(((x + 14 + a | 0) % LW + LW) % LW, top + y, h1[max(0, min(3, floor(l * 4)))]); } for (let j = 0; j < 6; j++) e(x + 14 + (j - 2.5) * rx * .3, top - rx * .3 - (2.5 - abs(j - 2.5)) * 5, 6, 3.5, [h1[3]]); }
          else if (z === 3) { const P = (X, top, H, w) => { for (let t = 0; t < 7; t++) { const y0 = top + t * H / 7.6, ww = w * (.24 + t * .125); for (let y = 0; y < H / 4.6; y++) { const q = ww * (y / (H / 4.6)) + 1; for (let a = -q | 0; a < q; a++) { const n2 = noise((a + X) / 3, (y + y0) / 3, i), sn = y < (H / 4.6) * (.36 + n2 * .4) - abs(a) * .1; s.put(((X + a | 0) % LW + LW) % LW, y0 + y, sn ? h1[a < 0 ? 3 : 2] : h2[a < -q * .2 + n2 * 6 ? 1 : 0]); } } } }; trunk(s, x, 200, base, 5 + li * 2, tr, i, LW); P(x, 70 + h * 50, 190 - h * 40, 62 + li * 14); P(x + 74, 140 + h * 30, 120, 40 + li * 8); }
          else { const w = 24 + li * 10 + h * 16; for (let y = 0; y < LH; y++) { const c = x + sin(y / 60 + i * 2) * 22, ww = w * (.7 + abs(y - 165) / 260); for (let a = -ww | 0; a < ww; a++) { const g2 = noise((a + sin(y / 22) * 4) / 4, y / 26, i), l = .66 - a / ww * .5 + (g2 - .5) * .8; s.put(((c + a | 0) % LW + LW) % LW, y, g2 > .47 && g2 < .5 && li ? h1[2] : tr[max(0, min(2, floor(l * 3)))]); } } limb(s, x, 120 + h * 70, x + 130, 60 + h * 60, 12 + li * 4, tr, LW); for (let j = 0; j < 4; j++) e(x + 40 + j * 26, 92 + h * 60 - j * 10, 15, 6, h1); for (let j = 0; j < 7; j++) { const X = x + 30 + j * 17, L = 30 + hash(j, i, 7) * 60; for (let y = 0; y < L; y++) if (y % 5 < 4) s.put((X + sin(y / 9) * 2) % LW, 100 + h * 60 + y, h1[y > L - 6 ? 3 : 1]); } }
        }
      }, null), c2 = cv.getContext('2d'); c2.globalCompositeOperation = 'source-atop'; const gr = c2.createLinearGradient(0, 120, 0, LH); gr.addColorStop(0, 'rgba(0,0,0,0)'); const hc = rgb(mixh(b.sky[z === 4 ? 2 : 3], b.sky[z === 4 ? 1 : 2], li * .3)); gr.addColorStop(1, `rgba(${hc},${.6 - li * .12})`); c2.fillStyle = gr; c2.fillRect(0, 0, LW, LH); return { cv, par };
    });
    return cacheB[z] = { sky, layers };
  }

  // --- Árboles y adornos cercanos, por bioma (pies en el borde inferior)
  const deco = {}; function prop(z, k) {
    const id = z * 10 + k; if (deco[id]) return deco[id]; const b = BIO[z], t = R.corteza, H = b.hojas, H2 = b.hojas2, d = h => h.map(c => mixh(c, b.roca[1], .2)), A = d(H), B = d(H2), tr = d(z === 3 ? ['#3a3a66', '#5d5f8c', '#8c94b4'] : z === 4 ? ['#1d2444', '#33405e', '#56707c'] : [t[1], t[2], t[3]]);
    const tree = (w, h, r) => sculpt(w, h, s => { trunk(s, w / 2, h * .4, h, w * .05 + 2, tr, k, 0, (k - .5) * 16); limb(s, w / 2, h * .62, w * .24, h * .42, 4, tr); limb(s, w / 2, h * .56, w * .78, h * .36, 4, tr); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; leafy(s, w / 2 + cos(a) * w * .27, h * .3 + sin(a) * h * .13, w * .17, h * .11, r, i + id); } leafy(s, w / 2, h * .24, w * .26, h * .15, r, id); });
    const fern = r => sculpt(54, 34, s => { for (let i = 0; i < 9; i++) { const a = -2.75 + i * .3; for (let q = 0; q < 25; q++) { const x = 27 + cos(a) * q, y = 33 + sin(a) * q * 1.15 + q * q * .02, l = max(0, sin(q / 25 * 3.1)) * 4; for (let v = -l; v <= l; v++) s.put(x + v * sin(a) * .6, y + abs(v) * .6, r[v < 0 ? 2 : 1 + (q % 3 ? 0 : 1)]); s.put(x, y, r[3]); } } });
    const pillar = () => sculpt(40, 96, s => { s.poly([[10, 10 + k * 14], [30, 4 + k * 20], [31, 92], [9, 92]], b.roca, .9, .45); for (const x of [14, 20, 26]) s.line(x, 20, x, 88, b.roca[2]); s.rect(6, 88, 28, 7, b.roca[3]); s.rect(6, 88, 28, 1, b.roca[4]); if (!k) { s.rect(5, 5, 30, 7, b.roca[3]); s.rect(5, 5, 30, 1, b.roca[4]); } leafy(s, 12, 86, 9, 7, B, id); leafy(s, 28, 30, 6, 12, B, id); });
    const shroom = (w, h, r) => sculpt(w, h, s => { s.poly([[w * .42, h * .4], [w * .58, h * .4], [w * .64, h], [w * .36, h]], R.hueso, .8, .35); s.ell(w / 2, h * .42, w * .46, h * .38, r); for (let y = h * .46 | 0; y < h * .66; y++) for (let x = 0; x < w; x++) if (abs(x - w / 2) > w * .1) s.put(x, y, null); s.ell(w / 2, h * .46, w * .43, h * .05, r[0]); for (let i = 0; i < 5; i++) s.ell(w * (.2 + i * .15), h * (.3 - (2 - abs(i - 2)) * .07), w * .05, h * .035, R.hueso[3]); });
    const pine = () => sculpt(84, 128, s => { s.rect(39, 100, 7, 28, tr[1]); for (let t2 = 0; t2 < 6; t2++) { const y0 = 4 + t2 * 17, w = 13 + t2 * 5.4; for (let y = 0; y < 28; y++) for (let a = -w * y / 28 | 0; a <= w * y / 28; a++) { const n = noise((a + 90) / 3, (y + y0) / 3, t2); if (y > 24 + n * 5 - 2) continue; s.put(42 + a, y0 + y, y < 9 + n * 9 - abs(a) * .12 ? (a < 1 ? '#ffffff' : '#c8e2f4') : B[a < -w * .1 ? 1 : 0]); } } });
    const crystal = r => sculpt(44, 50, s => { for (const [x, h, w, a] of [[14, 26, 5, -.3], [30, 30, 6, .28], [22, 44, 7, 0]]) { const tx = x + a * h; s.poly([[x - w, 49], [tx - w * .8, 54 - h], [tx, 49 - h], [tx + w * .1, 49]], r, .95, .55); s.poly([[x, 49], [tx, 49 - h], [tx + w * .8, 54 - h], [x + w, 49]], r, .55, .1); } });
    const flower = () => sculpt(40, 72, s => { s.line(20, 71, 21, 24, B[1], 3); s.ell(11, 50, 9, 4, B, .5); s.ell(30, 42, 9, 4, B, -.5); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; s.ell(21 + cos(a) * 11, 17 + sin(a) * 11, 6, 3, R.sol, a, .1); } s.ell(21, 17, 7.5, 7.5, R.corteza); });
    const root = () => sculpt(74, 70, s => { for (let i = 0; i < 4; i++) { const x = 8 + i * 17, h = 34 + hash(i, k, 4) * 30; for (let q = 0; q < h; q++) { const w = 4 * (1 - q / h) + 1; for (let a = -w; a < w; a++) s.put(x + sin(q / 9 + i) * 5 + a, 69 - q, tr[a < 0 ? 2 : 1]); if (q > h - 3) s.ell(x + sin(q / 9 + i) * 5, 69 - q, 2.6, 2.6, R.savia); } } });
    const list = [[() => tree(128, 138, A), () => tree(104, 120, B), () => fern(B)], [() => pillar(), () => flower(), () => fern(B)], [() => tree(120, 132, A), () => shroom(70, 78, R.seta), () => shroom(46, 52, R.ambar)], [() => pine(), () => crystal(R.hielo), () => pine()], [() => root(), () => crystal(R.savia), () => shroom(48, 56, R.morado)]];
    return deco[id] = list[z][k]();
  }
  const BUSH = z => deco['b' + z] ||= sculpt(200, 64, s => { for (let i = 0; i < 12; i++) leafy(s, i * 18, 52 - hash(i, z, 2) * 22, 22, 18, ['#0c0a1c', '#131028', '#1a1636'].map(c => mixh(c, BIO[z].roca[0], .5)), i); }, null);

  // --- Terreno de una sala, ya dibujado
  const roomC = new Map();
  function room(w, r) {
    const key = r.id, old = roomC.get(key); if (old && old.ver === w.ver) return old;
    const b = BIO[r.z], X0 = r.x, Y0 = r.y, W = r.w * T, H = r.h * T, front = canvas(W, H), back = canvas(W, H), g = front.getContext('2d'), gb = back.getContext('2d'), im = g.createImageData(W, H), px = new Uint32Array(im.data.buffer);
    const at = (x, y) => x < 0 || y < 0 || x >= w.W || y >= w.H ? 1 : w.hid?.[y * w.W + x] || w.m[y * w.W + x], sol = (x, y) => { const v = at(X0 + x, Y0 + y); return v === 1 || v === 6 || v === 11; }, rk = b.roca.map(u32), gr = b.pasto.map(u32);
    const SM = new Uint8Array(W * H), D = new Uint8Array(W * H);
    for (let ty = 0; ty < r.h; ty++) for (let tx = 0; tx < r.w; tx++) if (sol(tx, ty)) { const u = !sol(tx, ty - 1), d = !sol(tx, ty + 1), l = !sol(tx - 1, ty), q = !sol(tx + 1, ty), br = at(X0 + tx, Y0 + ty) === 6; for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { const gx = tx * T + x, gy = ty * T + y, n = br ? 0 : noise(gx / 5, gy / 5, 2) * 2.4; let air = false; if (!br) { const c = (ax, ay, R2) => ax < R2 && ay < R2 && Math.hypot(R2 - ax, R2 - ay) > R2; if (u && l && c(x, y, 5) || u && q && c(15 - x, y, 5) || d && l && c(x, 15 - y, 8) || d && q && c(15 - x, 15 - y, 8)) air = true; if (d && 15 - y < n) air = true; if (l && x < n * .6 || q && 15 - x < n * .6) air = true; } if (!air) SM[gy * W + gx] = 1; } }
    // distancia al aire
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; D[i] = SM[i] ? min(60, 2 + min(x ? D[i - 1] : 60, y ? D[i - W] : 60), 3 + min(x && y ? D[i - W - 1] : 60, y && x < W - 1 ? D[i - W + 1] : 60)) : 0; }
    for (let y = H - 1; y >= 0; y--) for (let x = W - 1; x >= 0; x--) { const i = y * W + x; if (D[i]) D[i] = min(D[i], 2 + min(x < W - 1 ? D[i + 1] : 60, y < H - 1 ? D[i + W] : 60), 3 + min(x < W - 1 && y < H - 1 ? D[i + W + 1] : 60, y < H - 1 && x ? D[i + W - 1] : 60)); }
    const up = new Uint8Array(W);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x; if (!SM[i]) { up[x] = 0; continue; } up[x] = min(250, up[x] + 1); const u0 = y < up[x] ? 99 : up[x], d = D[i] / 2, wx = x + X0 * T, wy = y + Y0 * T, br = at(wx >> 4, wy >> 4) === 6; let l;
      if (br) { const row = wy >> 3, bx = (wx + (row & 1) * 8) & 15, by = wy & 7; l = bx === 0 || by === 7 ? .8 : 2.3 + hash((wx + (row & 1) * 8) >> 4, row, 3) * .9 + (by === 0 ? .8 : 0) - (bx > 13 ? .5 : 0); l *= max(.3, 1 - d / 34); if (u0 < 3) l = 4; }
      else { // bloques redondeados con luz arriba a la izquierda
        const s = 13, qx = wx / s + (noise(wx / 14, wy / 14, 6) - .5) * .7, qy = wy / (s * .74) + (noise(wx / 14, wy / 14, 7) - .5) * .7; let a = 9, a2 = 9, cx = 0, cy = 0; const fx = floor(qx), fy = floor(qy); for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const ex = fx + k + .2 + hash(fx + k, fy + j, 1) * .6, ey = fy + j + .2 + hash(fx + k, fy + j, 2) * .6, e = (ex - qx) ** 2 + (ey - qy) ** 2; if (e < a) { a2 = a; a = e; cx = ex; cy = ey; } else if (e < a2) a2 = e; }
        const edge = Math.sqrt(a2) - Math.sqrt(a); l = edge < .12 ? .7 : 2.2 + (cx - qx) * 1.2 + (cy - qy) * 1.9; l = l * max(.12, 1 - d / 25) + (d < 2.5 ? .6 : 0); }
      let c = rk[max(0, min(4, floor(l + (bay(x, y) - .5) * .45)))];
      const cap = 5 + noise(wx / 3, 0, 4) * 6 + noise(wx / 11, 0, 5) * 4; if (u0 < cap && !br || br && u0 < cap * .4) { const q = u0 / cap; c = gr[u0 < 2 ? 4 : q < .38 ? 3 : q < .68 ? 2 : q < .9 ? 1 : 0]; } else if (u0 < cap + 2 && !br) c = rk[0];
      if (d <= 1 && u0 > 3) c = l > 2.4 ? rk[3] : rk[1]; px[i] = c;
    }
    g.putImageData(im, 0, 0);
    // tablas, espinas, setas
    const tufts = [], ceil = [], glow = [], rnd = (x, y, k) => hash(x + X0, y + Y0, k);
    for (let ty = 0; ty < r.h; ty++) for (let tx = 0; tx < r.w; tx++) {
      const v = at(X0 + tx, Y0 + ty), X = tx * T, Y = ty * T;
      if (v === 2) { const L = at(X0 + tx - 1, Y0 + ty) !== 2, Q = at(X0 + tx + 1, Y0 + ty) !== 2; g.drawImage(plank(r.z, L ? 0 : Q ? 2 : 1), X, Y - 2); if (!L && !Q && rnd(tx, ty, 5) > .5) ceil.push([X + 8, Y + 6, 8 + rnd(tx, ty, 6) * 16]); }
      if (w.m[(Y0 + ty) * w.W + X0 + tx] === 11 && [[1, 0], [-1, 0], [0, -1], [0, 1]].some(([a, c]) => { const q = at(X0 + tx + a, Y0 + ty + c); return q === 0 || q === 2; })) { g.fillStyle = b.roca[4]; let qx = X + 4 + rnd(tx, ty, 3) * 8; for (let q = 1; q < 15; q++) { g.fillRect(qx | 0, Y + q, 1, 1); qx += (hash(tx, q, 9) - .5) * 3.4; } }
      if (v === 3) { const dn = sol(tx, ty - 1) && !sol(tx, ty + 1); g.save(); g.translate(X + 8, Y + 8); const side = !sol(tx, ty + 1) && at(X0 + tx, Y0 + ty + 1) !== 3 || (sol(tx - 1, ty) !== sol(tx + 1, ty) && !(sol(tx, ty + 1))); if (side && sol(tx - 1, ty)) g.rotate(Math.PI / 2); else if (side && sol(tx + 1, ty)) g.rotate(-Math.PI / 2); else if (dn) g.rotate(Math.PI); g.drawImage(thorn(r.z, (rnd(tx, ty, 2) * 3) | 0), -8, -10); g.restore(); }
      if (v === 0 && sol(tx, ty + 1)) { const q = rnd(tx, ty, 1), br = at(X0 + tx, Y0 + ty + 1) === 6; for (let i = 0; i < (br ? 1 : 3); i++) tufts.push([X + 2 + rnd(tx, ty, 11 + i) * 12, Y + T + 1, (rnd(tx, ty, 21 + i) * 6) | 0]); let n = 0; while (n < 7 && v === 0 && at(X0 + tx, Y0 + ty - n) === 0) n++; const edge = !sol(tx - 1, ty + 1) || !sol(tx + 1, ty + 1); if (q > .8 && !edge) { const p = prop(r.z, n > 6 ? (rnd(tx, ty, 8) * 3) | 0 : 2); if (p.height < n * 16 + 40) { gb.save(); gb.translate(X + 8, Y + T + 3); if (rnd(tx, ty, 9) > .5) gb.scale(-1, 1); gb.drawImage(p, -p.width >> 1, -p.height); gb.restore(); } } }
      if (v === 0 && sol(tx, ty - 1) && rnd(tx, ty, 3) > .45) ceil.push([X + rnd(tx, ty, 4) * 14, Y - 2, 10 + rnd(tx, ty, 7) ** 2 * 46]);
    }
    // sombra suave detrás de la roca para separar planos
    const sh = canvas(W, H), gs = sh.getContext('2d'); gs.globalAlpha = .2; for (const [dx, dy] of [[3, 4], [0, 7], [6, 6], [-3, 5]]) gs.drawImage(front, dx, dy); gs.globalCompositeOperation = 'source-in'; gs.globalAlpha = 1; gs.fillStyle = b.roca[0]; gs.fillRect(0, 0, W, H); gb.drawImage(sh, 0, 0);
    const o = { front, back, tufts, ceil, ver: w.ver }; roomC.set(key, o); if (roomC.size > 5) roomC.delete(roomC.keys().next().value); return o;
  }
  const plank = (z, k) => deco['p' + z + k] ||= sculpt(16, 14, s => { const b = BIO[z], c = z === 1 ? R.oro : z === 3 ? R.hielo : R.corteza; s.rect(0, 3, 16, 5, c[2]); s.rect(0, 3, 16, 1, c[4]); s.rect(0, 6, 16, 2, c[1]); s.line(4, 5, 11, 5, c[1]); for (let x = 0; x < 16; x++) { const n = 1 + noise(x / 2, z, k) * 3; for (let y = 0; y < n; y++) s.put(x, 1 + y, b.pasto[y ? 2 : 4]); } if (k === 0) s.rect(0, 3, 1, 5, c[1]); if (k === 2) s.rect(15, 3, 1, 5, c[0]); }, null);
  const thorn = (z, k) => deco['t' + z + k] ||= sculpt(16, 18, s => { const c = [R.morado, R.ambar, ['#3c1238', '#7c2048', '#d03c50', '#ff8c6c'], R.hielo, R.morado][z]; for (const [x, h, l] of [[3, 9 + k * 2, -2], [8, 15 - k, 1], [13, 11 - k, 3]]) { s.poly([[x - 3, 18], [x + l, 18 - h], [x + 3, 18]], c, .98, .1); s.line(x - 1, 16, x + l, 19 - h, c[3]); } });
  const tuft = (z, k, bend) => deco['g' + z + k + '_' + bend] ||= sculpt(26, 26, s => { const b = BIO[z]; for (let i = 0; i < 4; i++) { const h = 6 + hash(i, k, z) * 9, a = (hash(i, k, 5) - .5) * 5 + bend * h * .3; for (let q = 0; q < h; q++) s.put(10 + i * 2 + a * (q / h) ** 2, 25 - q, b.pasto[min(4, 1 + floor(q / h * 3.6))]); } if (k < 2 && z !== 3) { const x = 12 + bend * 3.4, y = 9 + k * 3; for (let q = y; q < 25; q++) s.put(13 + (x - 13) * (1 - (q - y) / (25 - y)) ** 2, q, b.pasto[1]); const P = [R.petalo, R.sol, R.seta, R.hielo, R.savia][z]; for (let i = 0; i < 5; i++) s.ell(x + .5 + cos(i * 1.26) * 2.4, y + sin(i * 1.26) * 2.2, 1.6, 1.5, P, 0, .15); s.put(x, y, z ? '#fff' : '#ffe27a'); } }, null);

  // Hojas de primer plano, oscuras, a mayor velocidad que la cámara
  function foreground(g, z, cam, vw, vh, r) { const B = BUSH(z), y = (r.y + r.h) * T - cam.y - 20; for (let i = 0; i < 9; i++) { const X = r.x * T + i * 310 + hash(i, r.x, 3) * 90; if (X > (r.x + r.w) * T * 1.1) break; const sx = X - cam.x * 1.25 + r.x * T * .25; if (sx > -200 && sx < vw) g.drawImage(B, sx | 0, y | 0); } }

  function draw(g, w, r, cam, vw, vh, t, movers) {
    const b = bg(r.z); g.drawImage(b.sky, 0, 0, vw, vh); const rx = cam.x - r.x * T, ry = cam.y - r.y * T, hy = max(1, r.h * T - vh);
    for (const l of b.layers) { const x = -(((cam.x * l.par) % LW + LW) % LW), y = vh - LH + 26 - (hy > 1 ? min(1, max(0, ry / hy)) - .5 : 0) * l.par * 50; for (let X = x; X < vw; X += LW) g.drawImage(l.cv, X | 0, y | 0); }
    // rayos de luz
    if (r.z !== 2) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const a = .05 + .035 * sin(t / 110 + i * 2), x = ((i * 190 - cam.x * .4) % 900 + 900) % 900 - 190; g.fillStyle = `rgba(${rgb(BIO[r.z].luz)},${a})`; g.beginPath(); g.moveTo(x + 120, 0); g.lineTo(x + 165 + i * 7, 0); g.lineTo(x + 30 + i * 7, vh); g.lineTo(x - 50, vh); g.fill(); } g.globalCompositeOperation = 'source-over'; }
    const o = room(w, r), sx = max(0, rx | 0), sy = max(0, ry | 0), ox = r.x * T - cam.x, oy = r.y * T - cam.y; g.fillStyle = BIO[r.z].roca[0];
    g.drawImage(o.back, ox | 0, oy | 0);
    for (const [x, y, L] of o.ceil) { const X = x + ox, Y = y + oy; if (X < -9 || X > vw + 9 || Y > vh || Y + L < 0) continue; const P = BIO[r.z].pasto; for (let q = 0; q < L; q += 2) { g.fillStyle = P[q > L - 5 ? 4 : q % 6 < 2 ? 3 : 1]; g.fillRect((X + sin(t / 50 + x + q / 12) * q * .07) | 0, (Y + q) | 0, q % 6 === 2 ? 3 : 1, 2); } }
    g.drawImage(o.front, ox | 0, oy | 0); g.fillStyle = BIO[r.z].roca[0]; const ex = ox + r.w * T, ey = oy + r.h * T; if (oy > 0) g.fillRect(0, 0, vw, oy); if (ey < vh) g.fillRect(0, ey, vw, vh - ey); if (ox > 0) g.fillRect(0, 0, ox, vh); if (ex < vw) g.fillRect(ex, 0, vw - ex, vh); // la sacudida no enseña lo de fuera
    return o;
  }
  function over(g, o, r, cam, vw, vh, t, movers) {
    const ox = r.x * T - cam.x, oy = r.y * T - cam.y; 
    for (const [x, y, k] of o.tufts) { const X = x + ox, Y = y + oy; if (X < -14 || X > vw + 14 || Y < -4 || Y > vh + 24) continue; let bend = round(sin(t / 42 + x * .03) * 1.2); for (const m of movers) if (abs(m.y - (y + r.y * T)) < 20 && abs(m.x - x - r.x * T) < 14) bend = m.x < x + r.x * T ? 3 : -3; g.drawImage(tuft(r.z, k, bend), (X - 13) | 0, (Y - 25) | 0); }
  }
  // Luz: penumbra de la sala multiplicada por las luces
  let buf; function lights(g, r, L, vw, vh, cam) { if (!buf || buf.width !== vw) buf = canvas(vw, vh); const q = buf.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.fillStyle = BIO[r.z].amb; q.fillRect(0, 0, vw, vh); q.globalCompositeOperation = 'lighter'; for (const l of L) { const c = Px.light(l.r, l.c, l.p ?? .6), x = l.x - cam.x - c.width / 2, y = l.y - cam.y - c.width / 2; if (x < vw && y < vh && x > -c.width && y > -c.width) q.drawImage(c, x | 0, y | 0); } g.globalCompositeOperation = 'multiply'; g.drawImage(buf, 0, 0); g.globalCompositeOperation = 'lighter'; for (const l of L) if (l.g) { const c = Px.light(l.r * .6, l.c, l.g); g.drawImage(c, (l.x - cam.x - c.width / 2) | 0, (l.y - cam.y - c.width / 2) | 0); } g.globalCompositeOperation = 'source-over'; }
  globalThis.Escena = { forget: id => roomC.delete(id), BIO, bg, room, draw, over, foreground, lights, prop };
})();
