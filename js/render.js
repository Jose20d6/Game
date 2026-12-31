// Terreno, agua, luz y adornos.
(function () {
  const { T, W, H, SEA } = World, { bay, rgb, mixh, canvas, hash, noise, light } = Px, S = Sprites, TAU = Math.PI * 2;
  const CH = 16, CP = CH * T;
  const ROCK = [
    ['#1a1c4a', '#2c2f6a', '#474a8c', '#7269a6', '#ab8cb6'], ['#0b2234', '#123a46', '#205650', '#3a7a58', '#6aa460'],
    ['#161a40', '#242c5c', '#38487a', '#547094', '#7ea4a8'], ['#0c0a22', '#17133a', '#262055', '#3b3278', '#5a52a8'],
  ];
  const CREST = [['#e0986a', '#ffd796'], ['#5fae52', '#b6e06c'], ['#5aa898', '#a8e4c4'], ['#4a5ad0', '#7ab4ff']];
  const BRICK = ['#141a3c', '#2a3560', '#43547f', '#6480a0', '#98bcbc'];
  const chunks = new Map();
  let w; // mundo

  const solid = (x, y) => { if (x < 0 || x >= W || y >= H) return 1; if (y < 0) return 0; const v = w.m[y * W + x]; return v === 1 || v === 2 ? v : 0; };
  function chunk(cx, cy) {
    const key = cx + cy * 100; let c = chunks.get(key); if (c) return c;
    c = canvas(CP, CP); const g = c.getContext('2d'), im = g.createImageData(CP, CP), out = new Uint32Array(im.data.buffer);
    for (let ty = 0; ty < CH; ty++) for (let tx = 0; tx < CH; tx++) {
      const X = cx * CH + tx, Y = cy * CH + ty, kind = solid(X, Y); if (!kind) continue;
      const open = []; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if ((i || j) && !solid(X + i, Y + j)) open.push([i, j]);
      for (let py = 0; py < T; py++) for (let px = 0; px < T; px++) {
        const gx = X * T + px, gy = Y * T + py; let d = 20, up = false;
        for (const [i, j] of open) {
          const dx = i < 0 ? px + 1 : i > 0 ? T - px : 0, dy = j < 0 ? py + 1 : j > 0 ? T - py : 0, q = Math.hypot(dx, dy);
          if (q < d) { d = q; up = j < 0 && !i; } else if (q === d && j < 0 && !i) up = true;
        }
        const zf = World.zoneAt(Y + (noise(gx / 22, gy / 22, 5) - .5) * 8), out1 = (ty * T + py) * CP + tx * T + px;
        let col;
        if (kind === 2) {
          const row = gy >> 3, off = (row & 1) * 8, bx = (gx + off) % 16, by = gy & 7, b = hash((gx + off) >> 4, row, 3);
          if (d < 2 && hash(gx >> 1, gy >> 1, 9) < .35) continue;
          let l = 1.5 + b * 1.4 - (d > 9 ? 1.2 : 0); if (!bx || !by) l = .3; else if (by === 1 || bx === 1) l += 1; else if (by === 7 || bx === 15) l -= .7;
          if (d < 3 && up) l += 1.3;
          l += (noise(gx / 5, gy / 5, 2) - .5) * 1.2; col = BRICK[Math.max(0, Math.min(4, Math.floor(l + bay(gx, gy) * .7)))];
          if (up && d < 2 + noise(gx / 3, 1, 4) * 5 && noise(gx / 9, gy / 40, 6) > .5) col = CREST[2][bay(gx, gy) > .4 && d < 3 ? 1 : 0];
        } else {
          const land = X < 24 && gy < (SEA + .4) * T + noise(gx / 9, 3, 15) * 26 + bay(gx, gy) * 7, n = noise(gx / 4, gy / 4, 1), e = d + (n - .5) * 3.4;
          if (e < 1.3 && !land) continue;
          const crest = land ? ['#4f9a4e', '#a6d860'] : CREST[zf], ramp = land ? ['#4a2c48', '#7a4850', '#a86e5c', '#d09a70', '#f0c890'] : ROCK[zf];
          if (up && e < (land ? 5 : 3.4) + noise(gx / 3, 7, 8) * 3) col = crest[e < 3 + bay(gx, gy) ? 1 : 0];
          else {
            // facetas de roca: celdas de Worley alargadas
            let m1 = 9, m2 = 9, id = 0; const sx = gx / 11, sy = gy / 8, ix = Math.floor(sx), iy = Math.floor(sy);
            for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const hx = ix + i + hash(ix + i, iy + j, 11), hy = iy + j + hash(ix + i, iy + j, 12), q = (sx - hx) ** 2 + (sy - hy) ** 2; if (q < m1) { m2 = m1; m1 = q; id = hash(ix + i, iy + j, 13) + (hy - sy) * .9 + (hx - sx) * .3; } else if (q < m2) m2 = q; }
            let l = 1 + id * 1.5 + Math.max(0, 5 - e) * .34 - Math.min(1.5, Math.max(0, d - 7) * .16);
            if (m2 - m1 < .09) l -= 1.1;
            col = ramp[Math.max(0, Math.min(4, Math.floor(l + (bay(gx, gy) - .5) * .8)))];
          }
          if (e < 2.1 && !up) col = ramp[0];
        }
        out[out1] = Px.u32(col);
      }
    }
    g.putImageData(im, 0, 0); chunks.set(key, c); return c;
  }

  const stops = (list, y) => { for (let i = 1; i < list.length; i++) if (y <= list[i][0]) { const [a, c] = list[i - 1], [b, d] = list[i]; return mixh(c, d, Math.max(0, Math.min(1, (y - a) / (b - a)))); } return list[list.length - 1][1]; };
  const WATER = [[16, '#4fc4c0'], [24, '#2f9cc0'], [42, '#2272ac'], [62, '#1b4f8c'], [68, '#17606c'], [90, '#114a5c'], [112, '#103448'], [120, '#26296a'], [150, '#1c1c54'], [164, '#14123e'], [172, '#130f38'], [222, '#0b0926']];
  const AMB = [[16, '#ffffff'], [36, '#d8ecf6'], [62, '#90b8dc'], [68, '#90c4b4'], [112, '#548a84'], [120, '#7c86c8'], [164, '#4c4e94'], [172, '#6a6ab8'], [222, '#5450a0']];
  let water, wall, pilars, sky, lay, lg;

  function init(world) {
    w = world;
    // degradado del agua, tramado
    water = canvas(8, H * T); let g = water.getContext('2d');
    for (let y = SEA * T; y < H * T; y += 1) for (let x = 0; x < 8; x++) { g.fillStyle = stops(WATER, Math.floor((y + bay(x, y) * 26) / 26) * 26 / T); g.fillRect(x, y, 1, 1); }
    // pared de fondo con ruido periódico
    wall = [0, 1].map(k => {
      const q = 384, c = canvas(q, q), a = c.getContext('2d'), im = a.createImageData(q, q), f = (x, y) => noise(x / 48, y / 32, k, 8, 12) * .62 + noise(x / 16, y / 12, k + 3, 24, 32) * .38;
      for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) { const v = f(x, y), i = (y * q + x) * 4; if (v < .5 + k * .035) continue; const rim = f(x, y - 3) < .5 + k * .035; im.data.set(rim ? [170, 210, 255, k ? 34 : 20] : [6, 6, 34, k ? 92 : 52], i); }
      a.putImageData(im, 0, 0); return c;
    });
    pilars = Px.sculpt(300, 220, s => { for (let i = 0; i < 5; i++) { const x = 14 + i * 60, h = [180, 150, 200, 120, 170][i]; s.rect(x, 220 - h, 18, h, '#0a0c34'); s.rect(x - 4, 220 - h, 26, 8, '#0a0c34'); for (let j = 4; j < 16; j += 5) s.rect(x + j, 230 - h, 1, h, '#141a4c'); if (i % 2 === 0) for (let a = 0; a < Math.PI; a += .01) for (let r = 20; r < 26; r++) s.put(x + 39 + Math.cos(a) * r * 1.3, 224 - h - Math.sin(a) * r + 6, '#0a0c34'); } }, null);
    // cielo del atardecer
    const SK = [[0, '#231a4e'], [60, '#4a2a6e'], [120, '#94407c'], [165, '#dc6470'], [205, '#ff9c62'], [240, '#ffd68c'], [256, '#ffe9ac']], SD = [[0, '#1c3a78'], [90, '#3c78b4'], [170, '#7cc0d8'], [225, '#ffd8b8'], [256, '#fff0cc']];
    sky = [SK, SD].map((st, k) => {
      const c = canvas(640, SEA * T), a = c.getContext('2d');
      for (let y = 0; y < SEA * T; y++) for (let x = 0; x < 4; x++) { a.fillStyle = stops(st, Math.floor((y + bay(x, y) * 14) / 14) * 14); a.fillRect(x, y, 1, 1); }
      for (let x = 4; x < 640; x *= 2) a.drawImage(c, 0, 0, x, 256, x, 0, x, 256);
      if (!k) for (let i = 0; i < 70; i++) { a.fillStyle = i % 5 ? '#c8a8e0' : '#fff'; const x = hash(i, 1) * 640 | 0, y = hash(i, 2) ** 1.6 * 130 | 0; a.fillRect(x, y, 1, 1); if (i % 17 === 0) { a.fillRect(x - 1, y, 3, 1); a.fillRect(x, y - 1, 1, 3); } }
      const sx = 430, sy = 226, l = light(74, k ? '#ffe8b0' : '#ff9a50', .5); a.globalCompositeOperation = 'lighter'; a.drawImage(l, sx - 74, sy - 74); a.globalCompositeOperation = 'source-over';
      for (let y = -26; y < 27; y++) for (let x = -26; x < 27; x++) if (x * x + y * y < 26 * 26 && !(y > 2 && (y % 6) < y / 9)) { a.fillStyle = y + bay(x + 40, y + 40) * 14 < 0 ? '#fff4c0' : '#ffd070'; a.fillRect(sx + x, sy + y, 1, 1); }
      for (let x = 0; x < 640; x++) { const h = Math.max(0, noise(x / 60, 3, 9, 0) * 40 - 17); a.fillStyle = k ? '#5c94b4' : '#a4506c'; a.fillRect(x, 256 - h, 1, h); const q = Math.max(0, noise(x / 34, 8, 9) * 34 - 20); a.fillStyle = k ? '#3f7898' : '#6c3464'; a.fillRect(x, 256 - q, 1, q); }
      return c;
    });
  }
  function resize(vw, vh) { lay = canvas(vw, vh); lg = lay.getContext('2d'); }

  function back(g, cam, vw, vh, t, dawn) {
    const top = SEA * T - cam.y;
    if (top > 0) {
      const o = Math.floor(cam.x * .25) - Math.max(0, (vw - 520) >> 1);
      g.drawImage(sky[+!!dawn], 0, 0, 640, 256, -Math.max(0, Math.min(640 - vw, 170 + o)), -cam.y, Math.max(640, vw + 200), 256);
      S.nube.forEach((n, i) => { for (let k = 0; k < 2; k++) { g.globalAlpha = .85; g.drawImage(n, Math.floor(((i * 190 + k * 330 + t * (.02 + i * .012)) % (vw + 260)) - 120 - cam.x * .1), Math.floor(52 + i * 40 + k * 14 - cam.y)); } }); g.globalAlpha = 1;
    }
    const y0 = Math.max(0, top); if (y0 >= vh) return;
    for (let x = -(cam.x & 7); x < vw; x += 8) g.drawImage(water, 0, y0 + cam.y, 8, vh - y0, x, y0, 8, vh - y0);
    g.save(); g.beginPath(); g.rect(0, Math.max(0, top + 40), vw, vh); g.clip();
    const row = (cam.y + vh / 2) / T;
    [[wall[0], .3], [wall[1], .55]].forEach(([c, p], i) => {
      const q = 384, ox = -(Math.floor(cam.x * p) % q), oy = -(Math.floor(cam.y * p) % q);
      g.globalAlpha = Math.min(1, Math.max(0, (row - 20) / 18));
      for (let y = oy; y < vh; y += q) for (let x = ox; x < vw; x += q) g.drawImage(c, x, y);
      if (!i && row > 112 && row < 172) { g.globalAlpha = Math.min(.8, (row - 112) / 6, (172 - row) / 6); for (let y = -(Math.floor(cam.y * .45) % 220); y < vh; y += 220) for (let x = -(Math.floor(cam.x * .45) % 300); x < vw; x += 300) g.drawImage(pilars, x, y); }
    });
    g.restore(); g.globalAlpha = 1;
    if (row < 50) for (let i = 0; i < 7; i++) { // rayos de sol
      const x = ((i * 83 + 40 - cam.x * .5) % (vw + 160) + vw + 160) % (vw + 160) - 60, a = (.05 + .035 * Math.sin(t / 90 + i * 2)) * Math.max(0, 1 - (cam.y + vh * .5 - 256) / 560), wd = 12 + i % 3 * 10;
      if (a <= 0) continue; g.fillStyle = `rgba(200,255,230,${a})`; g.beginPath(); g.moveTo(x, top); g.lineTo(x + wd, top); g.lineTo(x + wd - 130, top + 360); g.lineTo(x - 160, top + 360); g.fill();
    }
  }

  function terrain(g, cam, vw, vh) {
    for (let cy = Math.max(0, Math.floor(cam.y / CP)); cy * CP < cam.y + vh; cy++) for (let cx = Math.max(0, Math.floor(cam.x / CP)); cx * CP < cam.x + vw && cx * CH < W; cx++) if (cy * CH < H) g.drawImage(chunk(cx, cy), cx * CP - cam.x, cy * CP - cam.y);
  }

  const onScreen = (x, y, cam, vw, vh, m = 60) => x > cam.x - m && x < cam.x + vw + m && y > cam.y - m && y < cam.y + vh + m + 90;
  function decor(g, cam, vw, vh, t, lights, front) {
    for (const d of w.decor) {
      const x = d.x * T + 8, y = d.y * T + 17; if (!onScreen(x, y, cam, vw, vh)) continue;
      if ((d.k === 'alga' && d.v % 3 === 0) !== front) continue;
      const X = x - cam.x, Y = y - cam.y, put = c => g.drawImage(c, Math.round(X - c.width / 2), Y - c.height);
      if (d.k === 'coral') put(S.coral[d.v]);
      else if (d.k === 'hierba') put(S.hierba[d.v][(t / 14 + d.x) % 4 | 0]);
      else if (d.k === 'alga') {
        const n = d.h * T - 4, C = Px.R.hoja;
        for (let j = 0; j < n; j++) {
          const o = Math.round(Math.sin(t / 55 + d.x + j * .045) * j * .075), leaf = (j + d.v * 3) % 11;
          g.fillStyle = C[1]; g.fillRect(X + o - 1, Y - j, 3, 1); g.fillStyle = C[2]; g.fillRect(X + o, Y - j, 1, 1);
          if (leaf < 6 && j > 5) { const s = ((j + d.v * 3) / 11 | 0) % 2 ? 1 : -1, q = 3 + (leaf < 3 ? leaf : 5 - leaf) * 2; g.fillStyle = C[leaf > 3 ? 3 : 2]; g.fillRect(s > 0 ? X + o + 1 : X + o - q, Y - j - (leaf >> 1), q, 1); }
        }
      } else if (d.k === 'liana' || d.k === 'hilo') {
        const n = 10 + d.v * 4, C = d.k === 'liana' ? ['#176050', '#6ab858'] : ['#2a3a90', '#7ae0ff'];
        for (let j = 0; j < n; j++) { const o = Math.round(Math.sin(t / 60 + d.x * 2 + j * .1) * j * .08); g.fillStyle = C[j > n - 3 || j % 6 === 0 ? 1 : 0]; g.fillRect(X + o + (j % 6 === 0 ? -1 : 0), d.y * T - 2 + j - cam.y, j % 6 === 0 ? 3 : 1, 1); if (d.k === 'hilo' && j === n - 1) lights.push({ x: x + o, y: d.y * T + n, r: 18, c: '#4ab8ff', p: .5 + .2 * Math.sin(t / 30 + d.x) }); }
      } else if (d.k === 'seta') { put(S.seta[d.v]); lights.push({ x, y: y - 15, r: 34, c: ['#4a8aff', '#a070ff', '#ff6a9a', '#5ae0d0'][d.v % 4], p: .6 + .12 * Math.sin(t / 40 + d.x) }); }
      else if (d.k === 'columna') put(S.columna[d.v % 4]); else if (d.k === 'vasija') put(S.vasija[d.v % 4]); else if (d.k === 'estatua') put(S.estatua); else if (d.k === 'tubo') put(S.tubo[d.v % 4]);
    }
  }

  // Bloques que reaccionan a un color
  function gates(g, cam, vw, vh, t, openT, lights) {
    for (let y = Math.max(0, cam.y / T | 0); y <= (cam.y + vh) / T && y < H; y++) for (let x = Math.max(0, cam.x / T | 0); x <= (cam.x + vw) / T && x < W; x++) {
      const i = y * W + x, v = w.m[i]; if (v < 3) continue;
      const X = x * T - cam.x, Y = y * T - cam.y, o = Math.min(1, (openT[i] || 0) / 30);
      if (v === 3) { g.globalAlpha = 1 - o * .8; for (let k = 0; k < 4; k++) { const r = 8 - o * 5; for (let a = 0; a < 16 - o * 8; a++) { const q = a * .42 + k * 1.6, px = X + 8 + Math.cos(q + x) * r * (.4 + a * .045), py = Y + 8 + Math.sin(q * 1.1 + y) * r * (.4 + a * .045); g.fillStyle = a % 5 === 0 ? '#9fe0ff' : ['#1c2468', '#2c50b0', '#4a90e8'][k % 3]; g.fillRect(px | 0, py | 0, a % 5 ? 3 : 1, 2); } } if ((x + y) % 2) lights.push({ x: x * T + 8, y: y * T + 8, r: 22, c: '#3a80ff', p: .4 }); }
      else if (v === 4) { g.globalAlpha = 1 - o * .85; g.fillStyle = '#541c40'; g.fillRect(X, Y, 16, 16); g.fillStyle = '#8c2844'; g.fillRect(X + 1, Y + 1, 14, 13); g.fillStyle = '#cc3c44'; g.fillRect(X + 1, Y + 1, 14, 1); const s = Math.sin(t / 50 + x * 2 + y) > .97 || o > 0; g.fillStyle = '#ffe9a0'; if (s) g.fillRect(X + 3, Y + 8, 10, 1); else { g.fillRect(X + 3, Y + 6, 10, 5); g.fillRect(X + 5, Y + 5, 6, 7); g.fillStyle = '#120c24'; g.fillRect(X + 7, Y + 5, 2, 7); lights.push({ x: x * T + 8, y: y * T + 8, r: 20, c: '#ff4a40', p: .35 }); } }
      else { g.globalAlpha = (1 - o) * (.72 + .12 * Math.sin(t / 30 + x + y)); for (let b = 0; b < 16; b += 2) for (let a = 0; a < 16; a += 2) { const n = noise((x * 16 + a) / 7 + t / 80, (y * 16 + b) / 7, 21); g.fillStyle = n > .62 ? '#dcc4ff' : n > .45 ? '#8a5ae0' : '#3a2080'; g.fillRect(X + a, Y + b, 2, 2); } lights.push({ x: x * T + 8, y: y * T + 8, r: 20, c: '#9a60ff', p: .35 * (1 - o) }); }
      g.globalAlpha = 1;
    }
  }

  // Haz de la linterna recortado por las paredes
  function cone(x, y, a, spread, range, block) {
    const pts = [[x, y]], n = 44;
    for (let i = 0; i <= n; i++) { const q = a - spread + 2 * spread * i / n, c = Math.cos(q), s = Math.sin(q); let d = 4; while (d < range && !block(x + c * d, y + s * d)) d += 4; pts.push([x + c * (d + 7), y + s * (d + 7)]); }
    return pts;
  }
  function lighting(g, cam, vw, vh, lights, beam) {
    const row0 = cam.y / T, row1 = (cam.y + vh) / T;
    lg.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 12; i++) { lg.fillStyle = stops(AMB, row0 + (row1 - row0) * i / 12); lg.fillRect(0, Math.floor(vh * i / 12), vw, Math.ceil(vh / 12) + 1); }
    lg.globalCompositeOperation = 'lighter';
    const put = l => { const c = light(l.r, l.c, l.p); lg.drawImage(c, Math.round(l.x - cam.x - c.width / 2), Math.round(l.y - cam.y - c.height / 2)); };
    lights.forEach(put);
    if (beam) { lg.save(); lg.beginPath(); beam.pts.forEach(([x, y]) => lg.lineTo(Math.round(x - cam.x), Math.round(y - cam.y))); lg.clip(); put({ x: beam.pts[0][0], y: beam.pts[0][1], r: beam.r * 1.12, c: beam.c, p: 1 }); lg.restore(); }
    const sea = SEA * T - cam.y; if (sea > 0) { lg.globalCompositeOperation = 'source-over'; lg.fillStyle = '#fff'; lg.fillRect(0, 0, vw, sea); }
    g.globalCompositeOperation = 'multiply'; g.drawImage(lay, 0, 0);
    g.globalCompositeOperation = 'lighter';
    if (beam) { g.save(); g.beginPath(); beam.pts.forEach(([x, y]) => g.lineTo(Math.round(x - cam.x), Math.round(y - cam.y))); g.clip(); g.globalAlpha = .17; const c = light(beam.r * 1.12, beam.c, 1); g.drawImage(c, Math.round(beam.pts[0][0] - cam.x - c.width / 2), Math.round(beam.pts[0][1] - cam.y - c.height / 2)); g.restore(); }
    g.globalAlpha = .3; for (const l of lights) if (!l.soft) { const c = light(l.r * .6, l.c, l.p); g.drawImage(c, Math.round(l.x - cam.x - c.width / 2), Math.round(l.y - cam.y - c.height / 2)); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }

  function surface(g, cam, vw, vh, t, dawn) {
    const y = SEA * T - cam.y; if (y < -8 || y > vh + 8) return;
    for (let x = 0; x < vw; x++) {
      const q = x + cam.x; if (solid(q >> 4, SEA)) continue;
      const h = Math.round(Math.sin(q * .06 + t / 28) * 1.6 + Math.sin(q * .021 - t / 41) * 1.6);
      g.fillStyle = '#4fc4c0'; g.fillRect(x, y + h, 1, 4 - h); g.fillStyle = (q + (t >> 3)) % 19 < 12 ? '#e8fff0' : '#9ff0dc'; g.fillRect(x, y + h, 1, 1); g.fillStyle = '#7fe0d0'; g.fillRect(x, y + h + 2, 1, 1);
    }
    for (let i = 0; i < 26; i++) { const x = Math.floor(vw * .62 - cam.x * .1 + (hash(i, 5) - .5) * (30 + i * 4)); g.fillStyle = dawn ? '#fff0c0aa' : '#ffb870aa'; if (Math.sin(t / 16 + i * 2) > -.3) g.fillRect(x, y + 5 + i, 5 + hash(i, 6) * 14, 1); }
  }
  const ambientDark = ty => { const c = rgb(stops(AMB, ty)); return 1 - (c[0] + c[1] + c[2]) / 765; };
  globalThis.Render = { init, resize, back, terrain, decor, gates, cone, lighting, surface, onScreen, ambientDark, chunk };
})();
