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
  const full = (x, y) => x < 0 || x >= W || y >= H ? 1 : y < 0 ? 0 : w.m[y * W + x] ? 1 : 0;
  // Ocupación suavizada entre centros de casilla: 0,5 es la superficie. Da curvas en vez de escalones.
  function field(gx, gy) { const fx = gx / T - .5, fy = gy / T - .5, x = Math.floor(fx), y = Math.floor(fy), u = fx - x, v = fy - y; return (full(x, y) * (1 - u) + full(x + 1, y) * u) * (1 - v) + (full(x, y + 1) * (1 - u) + full(x + 1, y + 1) * u) * v; }
  function brick(gx, gy, d, up) {
    const row = gy >> 3, off = (row & 1) * 8, bx = (gx + off) % 16, by = gy & 7, b = hash((gx + off) >> 4, row, 3);
    if (d < 2 && hash(gx >> 1, gy >> 1, 9) < .3) return null;
    let l = 1.7 + b * 1.3 - (d > 9 ? 1.1 : 0); if (!bx || !by) l = .2; else if (by === 1 || (bx === 1 && by < 7)) l += 1; else if (by === 7 || bx === 15) l -= .8;
    if (d < 3 && up) l += 1.3; if (b > .82 && Math.abs(bx - 7 - Math.round(noise(gy / 2, row, 4) * 4 - 2)) < 1) l = .4; // grieta
    if (up && d < 2 + noise(gx / 3, 1, 4) * 6 && noise(gx / 9, gy / 40, 6) > .46) return CREST[2][d < 2.5 ? 1 : 0];
    return BRICK[Math.max(0, Math.min(4, Math.floor(l + (noise(gx / 6, gy / 6, 2) - .5) * .8)))];
  }
  function chunk(cx, cy) {
    const key = cx + cy * 100; let c = chunks.get(key); if (c) return c;
    c = canvas(CP, CP); const g = c.getContext('2d'), im = g.createImageData(CP, CP), out = new Uint32Array(im.data.buffer);
    for (let ty = 0; ty < CH; ty++) for (let tx = 0; tx < CH; tx++) {
      const X = cx * CH + tx, Y = cy * CH + ty, kind = solid(X, Y); if (Y >= H || X >= W) continue;
      const open = []; let rock = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (i || j) { const v = solid(X + i, Y + j); if (!v) open.push([i, j]); if (v === 1) rock++; }
      if (!kind && !rock) continue; if (!kind && w.m[Y * W + X] > 2) continue;
      for (let py = 0; py < T; py++) for (let px = 0; px < T; px++) {
        const gx = X * T + px, gy = Y * T + py, at = (ty * T + py) * CP + tx * T + px; let d = 20, up = false, col = null;
        if (kind) for (const [i, j] of open) { const q = Math.hypot(i < 0 ? px + 1 : i > 0 ? T - px : 0, j < 0 ? py + 1 : j > 0 ? T - py : 0); if (q < d) { d = q; up = j < 0 && !i; } }
        if (kind === 2) { col = brick(gx, gy, d, up); if (col) out[at] = Px.u32(col); continue; }
        const f = field(gx + .5, gy + .5), rough = (noise(gx / 5, gy / 5, 1) - .5) * .17, e0 = (f + rough - .5) * 16;
        if (!kind && f < .2) continue;
        const ny = field(gx + .5, gy + 4) - field(gx + .5, gy - 3), nx = field(gx + 4, gy + .5) - field(gx - 3, gy + .5), top = ny > Math.abs(nx) * .7 + .06;
        const zf = World.zoneAt(Y + (noise(gx / 22, gy / 22, 5) - .5) * 8), land = X < 24 && gy < (SEA + .4) * T + noise(gx / 9, 3, 15) * 26 + bay(gx, gy) * 7;
        const crest = land ? ['#3f8a4c', '#74bc54', '#c4e67a'] : [mixh(CREST[zf][0], ROCK[zf][1], .35), ...CREST[zf]], ramp = land ? ['#4a2c48', '#74444e', '#a0665a', '#cc9670', '#f0c890'] : ROCK[zf];
        if (e0 < 0) { // briznas y guijarros que asoman
          if (top && -e0 < hash(gx, 5, zf) * (land || zf === 1 ? 4.5 : zf === 0 ? 1.4 : 2) - .6) out[at] = Px.u32(crest[hash(gx, 6) > .5 ? 2 : 1]);
          continue;
        }
        const e = e0 < 6 ? e0 : Math.max(e0, d), th = (land ? 5.5 : 3.6) + noise(gx / 3, 7, 8) * 4;
        if (top && e < th) col = crest[e < 1.6 + noise(gx / 4, 2, 3) * 1.6 ? 2 : e < th - 1.6 ? 1 : 0];
        else {
          // bloques de roca con cara iluminada arriba a la izquierda y junta oscura
          let m1 = 9, m2 = 9, hx0 = 0, hy0 = 0, id = 0; const sx = gx / 13 + noise(gx / 19, gy / 19, 31) * .7, sy = gy / 9 + noise(gx / 17, gy / 17, 32) * .7, ix = Math.floor(sx), iy = Math.floor(sy);
          for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const hx = ix + i + .15 + hash(ix + i, iy + j, 11) * .7, hy = iy + j + .15 + hash(ix + i, iy + j, 12) * .7, q = (sx - hx) ** 2 + (sy - hy) ** 2; if (q < m1) { m2 = m1; m1 = q; hx0 = hx; hy0 = hy; id = hash(ix + i, iy + j, 13); } else if (q < m2) m2 = q; }
          const edge = Math.sqrt(m2) - Math.sqrt(m1), lit = (hy0 - sy) * .9 + (hx0 - sx) * .55;
          let l = 1.25 + id * .7 + (lit > .2 ? 1 : lit < -.28 ? -.75 : 0) + (edge < .2 && lit > 0 ? .5 : 0); if (edge < .09) l = Math.min(l, .6);
          const depth = Math.min(1, Math.max(0, (e - 7) / 11)); l = l * (1 - depth * .62) + .25 * depth;
          if (e < 4) l += nx > .1 && ny > -.1 ? 1 : ny < -.12 ? -.8 : .4;
          col = ramp[Math.max(0, Math.min(4, Math.floor(l + (bay(gx, gy) - .5) * .3)))];
        }
        if (e < 1.1 && !top) col = mixh(ramp[0], '#080616', .35);
        out[at] = Px.u32(col);
      }
    }
    g.putImageData(im, 0, 0); chunks.set(key, c); return c;
  }
  // Adelanta trabajo en los ratos libres para que no haya tirones al explorar
  function warm() { const q = []; for (let y = 0; y * CH < H; y++) for (let x = 0; x * CH < W; x++) q.push([x, y]); const go = () => { const c = q.shift(); if (!c) return; chunk(...c); setTimeout(go, 70); }; setTimeout(go, 600); }

  const stops = (list, y) => { for (let i = 1; i < list.length; i++) if (y <= list[i][0]) { const [a, c] = list[i - 1], [b, d] = list[i]; return mixh(c, d, Math.max(0, Math.min(1, (y - a) / (b - a)))); } return list[list.length - 1][1]; };
  const WATER = [[16, '#4fc4c0'], [24, '#2f9cc0'], [42, '#2272ac'], [62, '#1b4f8c'], [68, '#17606c'], [90, '#114a5c'], [112, '#103448'], [120, '#26296a'], [150, '#1c1c54'], [164, '#14123e'], [172, '#130f38'], [222, '#0b0926']];
  const AMB = [[16, '#ffffff'], [36, '#d8ecf6'], [62, '#90b8dc'], [68, '#90c4b4'], [112, '#548a84'], [120, '#7c86c8'], [164, '#4c4e94'], [172, '#6a6ab8'], [222, '#5450a0']];
  let water, wall, caust, pilars, sky, lay, lg;

  function init(world) {
    w = world;
    // degradado del agua, tramado
    water = canvas(8, H * T); let g = water.getContext('2d');
    for (let y = SEA * T; y < H * T; y += 1) for (let x = 0; x < 8; x++) { g.fillStyle = stops(WATER, Math.floor((y + bay(x, y) * 26) / 26) * 26 / T); g.fillRect(x, y, 1, 1); }
    // siluetas lejanas por zona, en dos planos que se repiten sin costura
    wall = [0, 1, 2, 3].map(z => [0, 1].map(k => {
      const q = 384, c = canvas(q, q), a = c.getContext('2d'), im = a.createImageData(q, q), dark = [[8, 30, 84], [2, 30, 42], [10, 10, 54], [26, 16, 74]][z], al = k ? 120 : 62;
      const f = (x, y) => noise(x / 48, y / 128, k + z * 9, 8, 3) * .68 + noise(x / 16, y / 32, k + 3 + z, 24, 12) * .24 + noise(x / 6, y / 8, 7, 64, 48) * .08, cut = .53 + k * .03;
      for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) { const v = f(x, y); if (v < cut) continue; const rim = f(x - 3, y - 2) < cut, s = v > cut + .09 + bay(x, y) * .05; im.data.set(rim ? [...dark.map(n => n + 46 + k * 10), al] : [...dark.map(n => s ? n * .55 : n), al + (s ? 26 : 0)], (y * q + x) * 4); }
      a.putImageData(im, 0, 0);
      if (z === 1) for (let i = 0; i < 9 + k * 4; i++) { const x0 = hash(i, k, 41) * q; for (let y = 0; y < q; y++) { const x = x0 + Math.sin(y / q * TAU * 2 + i) * 7, lf = (y + i * 7) % 16; a.fillStyle = k ? '#04303acc' : '#0a4a4e88'; a.fillRect(x | 0, y, 2 + k, 1); if (lf < 7) { const n = (3 - Math.abs(lf - 3)) * (2 + k); a.fillRect(((y + i * 7) / 16 | 0) % 2 ? x + 2 | 0 : x - n | 0, y, n, 1); } } }
      if (z === 3) for (let i = 0; i < 26; i++) { a.fillStyle = ['#5a7aff66', '#a070ff66', '#5ae0d055'][i % 3]; const x = hash(i, k, 51) * q | 0, y = hash(i, k, 52) * q | 0; a.fillRect(x, y, 1 + i % 2, 1 + i % 2); }
      return c;
    }));
    // red de luz que baila cerca de la superficie
    caust = [0, 1, 2, 3, 4, 5, 6, 7].map(f => { const c = canvas(128, 128), a = c.getContext('2d'), im = a.createImageData(128, 128), A = f / 8 * TAU; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const n = Math.abs(noise(x / 16 + Math.cos(A) * .35, y / 16 + Math.sin(A) * .35, 61, 8, 8) - noise(x / 16 - Math.sin(A) * .35, y / 16 + Math.cos(A) * .35, 62, 8, 8)); if (n < .05) im.data.set([190, 255, 235, n < .025 ? 120 : 60], (y * 128 + x) * 4); } a.putImageData(im, 0, 0); return c; });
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
    const mixz = [0, 0, 0, 0], zc = World.zoneAt(row), lim = [64, 114, 166]; mixz[zc] = 1;
    lim.forEach((y, i) => { const q = (row - y + 7) / 14; if (q > 0 && q < 1) { mixz[i] = 1 - q; mixz[i + 1] = q; } });
    for (let i = 0; i < 2; i++) {
      const p = [.28, .52][i], q = 384, ox = -(Math.floor(cam.x * p) % q), oy = -(Math.floor(cam.y * p) % q);
      mixz.forEach((m, z) => { if (!m) return; g.globalAlpha = m * Math.min(1, Math.max(0, (row - 16.5 - vh / T / 2) / 11)); for (let y = oy; y < vh; y += q) for (let x = ox; x < vw; x += q) g.drawImage(wall[z][i], x, y); });
      if (!i && row > 112 && row < 172) { g.globalAlpha = Math.min(.8, (row - 112) / 6, (172 - row) / 6); for (let y = -(Math.floor(cam.y * .45) % 220); y < vh; y += 220) for (let x = -(Math.floor(cam.x * .45) % 300); x < vw; x += 300) g.drawImage(pilars, x, y); }
    }
    g.restore(); g.globalAlpha = 1;
    if (row < 50) for (let i = 0; i < 7; i++) { // rayos de sol
      const x = ((i * 83 + 40 - cam.x * .5) % (vw + 160) + vw + 160) % (vw + 160) - 60, a = (.05 + .035 * Math.sin(t / 90 + i * 2)) * Math.max(0, 1 - (cam.y + vh * .5 - 256) / 560), wd = 12 + i % 3 * 10;
      if (a <= 0) continue; g.fillStyle = `rgba(200,255,230,${a})`; g.beginPath(); g.moveTo(x, top); g.lineTo(x + wd, top); g.lineTo(x + wd - 130, top + 360); g.lineTo(x - 160, top + 360); g.fill();
    }
  }

  function terrain(g, cam, vw, vh, t) {
    for (let cy = Math.max(0, Math.floor(cam.y / CP)); cy * CP < cam.y + vh; cy++) for (let cx = Math.max(0, Math.floor(cam.x / CP)); cx * CP < cam.x + vw && cx * CH < W; cx++) if (cy * CH < H) g.drawImage(chunk(cx, cy), cx * CP - cam.x, cy * CP - cam.y);
    const y0 = SEA * T + 4 - cam.y, y1 = 46 * T - cam.y; if (y1 < 0 || y0 > vh) return;
    g.save(); g.beginPath(); const x0 = Math.max(0, 18 * T - cam.x); g.rect(x0, y0, vw - x0, y1 - y0); g.clip(); g.globalCompositeOperation = 'lighter';
    const c = caust[(t / 11 | 0) % 8];
    for (let y = -(cam.y % 128); y < vh; y += 128) { const k = 1 - (cam.y + y + 64 - SEA * T) / (30 * T); if (k <= 0) continue; g.globalAlpha = Math.min(.3, k * .3); for (let x = -(cam.x % 128); x < vw; x += 128) g.drawImage(c, x, y); }
    g.restore();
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
        const n = d.h * T - 4, C = Px.R.hoja, o = j => Math.round(Math.sin(t / 62 + d.x + j * .04) * j * .07), curl = Math.round(Math.sin(t / 50 + d.x * 2));
        for (let j = 6 + d.v; j < n - 4; j += 9) { const s = ((j / 9) + d.v | 0) % 2, c = S.hoja[s][1 + Math.round(Math.sin(t / 50 + d.x * 2 + j * .05))]; g.drawImage(c, X + o(j) + (s ? -17 : 0), Y - j - 7); }
        for (let j = 0; j < n; j++) { const q = X + o(j); g.fillStyle = '#0a2c38'; g.fillRect(q - 2, Y - j, 4, 1); g.fillStyle = C[2]; g.fillRect(q - 1, Y - j, 2, 1); g.fillStyle = C[j % 9 === 0 ? 4 : 3]; g.fillRect(q - 1, Y - j, 1, 1); }
        g.drawImage(S.hoja[d.v % 2][1 + curl], X + o(n) + (d.v % 2 ? -17 : 0), Y - n - 5);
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
    for (let i = 0; i < 26; i++) { const x = Math.floor(vw * .62 - cam.x * .1 + (hash(i, 5) - .5) * (30 + i * 4)); g.fillStyle = dawn ? '#fff0c0aa' : '#ffb870aa'; if (Math.sin(t / 16 + i * 2) > -.3 && x + cam.x > 20 * T) g.fillRect(x, y + 5 + i, 5 + hash(i, 6) * 14, 1); }
  }
  const ambientDark = ty => { const c = rgb(stops(AMB, ty)); return 1 - (c[0] + c[1] + c[2]) / 765; };
  globalThis.Render = { init, resize, back, terrain, decor, gates, cone, lighting, surface, onScreen, ambientDark, chunk, warm };
})();
