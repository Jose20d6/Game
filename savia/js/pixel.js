// Herramientas de pixel art: rampas, tramado y un escultor que dibuja formas en una rejilla.
(function () {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  const bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
  const rgb = h => h.length === 4 ? rgb('#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]) : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const cache = new Map();
  const u32 = h => { let v = cache.get(h); if (v === undefined) { const [r, g, b] = rgb(h); v = (255 << 24 | b << 16 | g << 8 | r) >>> 0; cache.set(h, v); } return v; };
  const mixh = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // Rampas de oscuro a claro, con el tono girando hacia azul en la sombra.
  const R = {
    laton: ['#4a2538', '#8a4a34', '#c8803a', '#f0b84c', '#ffe9a0'],
    traje: ['#4a1838', '#8a2540', '#c93a44', '#f0644a', '#ff9a6a'],
    cristal: ['#1a3a6a', '#2f7fb0', '#6fd0dc', '#d8fff4'],
    goma: ['#1a1430', '#2c2648', '#454068', '#6c6a92'],
    tanque: ['#3a3050', '#7a6a3a', '#c8a83a', '#f6de6a'],
    plata: ['#24304e', '#3f6288', '#74a5bd', '#b9dfe0', '#f4fff4'],
    sardina: ['#1f4470', '#3b86a8', '#7fd0cf', '#e6fff0'],
    barra: ['#1c2a4e', '#33527c', '#5b86a4', '#a0c6ca', '#e4f4e6'],
    medusa: ['#5a2a7a', '#a4489c', '#e67ab4', '#ffb8cc', '#fff0ee'],
    globo: ['#6a3a3a', '#b8743a', '#ecb04a', '#ffe08a', '#fff8d0'],
    morena: ['#173a38', '#2a6650', '#5a9a52', '#a4cc5c', '#e6ee98'],
    anima: ['#2a3a7a', '#4a72b8', '#8ab8e6', '#d4f0ff'],
    rape: ['#140f28', '#2a1c44', '#4a2c5e', '#76466e', '#a8687a'],
    reina: ['#160c2c', '#32164c', '#5e2468', '#983a78', '#d85f80'],
    erizo: ['#1e1436', '#3c2260', '#6a3a90', '#a262c0'],
    pulpo: ['#6a2458', '#a83a6a', '#e0607a', '#ff9688', '#ffd0ac'],
    cal: ['#6a5a86', '#a596b4', '#dccdd2', '#fff2e2', '#ffffff'],
    rojo: ['#541c40', '#8c2844', '#cc3c44', '#ee6a4c', '#ff9c70'],
    teja: ['#4a2044', '#843448', '#bc5448', '#e88454', '#ffb878'],
    madera: ['#3a2038', '#643a3e', '#945a44', '#c4865a', '#e8b884'],
    piedra: ['#24284e', '#424a78', '#6a78a0', '#9caec2', '#d2e0dc'],
    cobre: ['#5a2438', '#a0443a', '#e07a48', '#ffb478', '#ffe6c0'],
    perla: ['#7a5a94', '#c0a0c8', '#f0dce8', '#ffffff'],
    lila: ['#3a2080', '#6a40cc', '#a47aff', '#dcc4ff', '#ffffff'],
    hoja: ['#0e3a40', '#176050', '#2f8a54', '#6ab858', '#b8e070'],
    rosa: ['#5c1f58', '#a8346e', '#ee5a80', '#ff94a0', '#ffd4c8'],
    naranja: ['#6a2440', '#b84440', '#f47c44', '#ffb45c', '#ffe6a0'],
    morado: ['#32206a', '#5c389c', '#9460d0', '#c896f0', '#f2d4ff'],
    limon: ['#3a5040', '#7a8a3c', '#c8c848', '#f4ee80', '#ffffd0'],
    azulon: ['#1c2468', '#2c50b0', '#4a90e8', '#8cd0ff', '#e0f8ff'],
  };

  function sculpt(w, h, draw, outline = '#120c24') {
    const buf = new Uint32Array(w * h);
    let ca = 1, sa = 0, ox = 0, oy = 0;
    const tr = (x, y) => [ox + (x - ox) * ca - (y - oy) * sa, oy + (x - ox) * sa + (y - oy) * ca];
    const put = (x, y, c) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < w && y < h) buf[y * w + x] = c ? u32(c) : 0; };
    // poco tramado en formas chicas: los grupos de píxeles quedan limpios
    const shade = (ramp, l, x, y, k = .22) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(l * ramp.length + (bay(x, y) - .5) * k)))];
    const s = {
      w, h, put: (x, y, c) => put(...tr(x, y), c),
      tilt(a, x, y) { ca = Math.cos(a); sa = Math.sin(a); ox = x; oy = y; return s; },
      ell(cx, cy, rx, ry, ramp, rot = 0, lift = 0) {
        const [X, Y] = tr(cx, cy), a = Math.atan2(sa, ca) + rot, c = Math.cos(a), n = Math.sin(a), m = Math.max(rx, ry) + 1;
        for (let y = Math.floor(Y - m); y <= Y + m; y++) for (let x = Math.floor(X - m); x <= X + m; x++) {
          const dx = x + .5 - X, dy = y + .5 - Y, u = (dx * c + dy * n) / rx, v = (-dx * n + dy * c) / ry, d = u * u + v * v;
          if (d > 1) continue;
          const nx = u * c - v * n, ny = u * n + v * c, nz = Math.sqrt(1 - d);
          put(x, y, Array.isArray(ramp) ? shade(ramp, .42 + lift - nx * .24 - ny * .42 + nz * .16, x, y, m > 16 ? .5 : m > 9 ? .3 : .08) : ramp);
        }
        return s;
      },
      poly(pts, ramp, l0 = .75, l1 = .3, horiz = false) {
        const P = pts.map(p => tr(...p)), xs = P.map(p => p[0]), ys = P.map(p => p[1]);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
          let ins = false; const px = x + .5, py = y + .5;
          for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > py) !== (P[j][1] > py) && px < (P[j][0] - P[i][0]) * (py - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) ins = !ins;
          if (!ins) continue;
          const t = horiz ? (px - x0) / (x1 - x0 || 1) : (py - y0) / (y1 - y0 || 1);
          put(x, y, Array.isArray(ramp) ? shade(ramp, l0 + (l1 - l0) * t, x, y) : ramp);
        }
        return s;
      },
      line(ax, ay, bx, by, c, th = 1) {
        const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 1.5) || 1;
        for (let i = 0; i <= n; i++) { const [x, y] = tr(ax + (bx - ax) * i / n, ay + (by - ay) * i / n); for (let a = 0; a < th; a++) for (let b = 0; b < th; b++) put(x + a - (th >> 1), y + b - (th >> 1), c); }
        return s;
      },
      rect(x, y, rw, rh, c) { for (let b = 0; b < rh; b++) for (let a = 0; a < rw; a++) put(x + a, y + b, Array.isArray(c) ? shade(c, .9 - .6 * a / rw, x + a, y + b) : c); return s; },
    };
    draw(s);
    const out = buf.slice();
    if (outline) {
      // contorno selectivo: oscurece el color vecino, más claro donde da la luz
      const [or, og, ob] = rgb(outline);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (buf[i]) continue;
        const d = y < h - 1 && buf[i + w], r = x < w - 1 && buf[i + 1], l = x && buf[i - 1], u = y && buf[i - w], n = d || r || l || u; if (!n) continue;
        const k = d && !u ? .6 : r && !u ? .7 : .84, q = (c, a) => Math.round(c + (a - c) * k);
        out[i] = (255 << 24 | q(n >> 16 & 255, ob) << 16 | q(n >> 8 & 255, og) << 8 | q(n & 255, or)) >>> 0;
      }
    }
    const cv = canvas(w, h), g = cv.getContext('2d'), im = g.createImageData(w, h);
    new Uint32Array(im.data.buffer).set(out); g.putImageData(im, 0, 0);
    return cv;
  }
  const frames = (n, w, h, f, o) => Array.from({ length: n }, (_, i) => sculpt(w, h, s => f(s, i), o));

  // Ruido de valor, periódico si se indica
  const hash = (x, y, k = 0) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(k, 982451653) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  function noise(x, y, k = 0, px = 0, py = 0) {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
    const q = (p, r) => hash(px ? ((p % px) + px) % px : p, py ? ((r % py) + py) % py : r, k);
    return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
  }

  // Luz circular con anillos tramados
  const lights = new Map();
  function light(r, color, power = 1) {
    r = Math.max(2, Math.round(r / 2) * 2); power = Math.round(power * 8) / 8;
    const key = r + color + power; let c = lights.get(key); if (c) return c;
    c = canvas(r * 2, r * 2); const g = c.getContext('2d'), im = g.createImageData(r * 2, r * 2), p = rgb(color), L = 7;
    for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) {
      const d = Math.hypot(x + .5 - r, y + .5 - r) / r; if (d >= 1) continue;
      const f = Math.min(1, Math.floor((1 - d) ** 1.15 * 1.25 * L + bay(x, y)) / L) * power, i = (y * r * 2 + x) * 4;
      im.data[i] = p[0] * f; im.data[i + 1] = p[1] * f; im.data[i + 2] = p[2] * f; im.data[i + 3] = 255;
    }
    g.putImageData(im, 0, 0); if (lights.size > 160) lights.clear(); lights.set(key, c); return c;
  }
  globalThis.Px = { R, bay, rgb, u32, mixh, canvas, sculpt, frames, hash, noise, light };
})();
