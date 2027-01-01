// Generación del mundo (sin dibujo, también corre en Node).
(function (root) {
  const T = 16, W = 80, H = 228, SEA = 16;
  // 0 agua, 1 roca, 2 sillería, 3 zarza (azul), 4 ojo (rojo), 5 piedra fantasma (violeta)
  const ZONES = [
    { id: 'arrecife', name: 'Arrecife', a: 16, b: 62 },
    { id: 'kelp', name: 'Bosque de algas', a: 66, b: 112 },
    { id: 'ruinas', name: 'Ciudad hundida', a: 116, b: 164 },
    { id: 'fosa', name: 'La Fosa', a: 168, b: 222 },
  ];
  const ARENA = { x: 8, y: 200, w: 36, h: 17 };

  function rng(seed) {
    return () => {
      seed = seed + 0x6d2b79f5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const zoneAt = ty => ty < 64 ? 0 : ty < 114 ? 1 : ty < 166 ? 2 : 3;

  function generate(seed = 7) {
    const R = rng(seed), ri = (a, b) => a + Math.floor(R() * (b - a + 1));
    const m = new Uint8Array(W * H).fill(1);
    const I = (x, y) => y * W + x, get = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 1 : m[I(x, y)];
    const set = (x, y, v) => { if (x > 1 && x < W - 2 && y >= 0 && y < H - 3) m[I(x, y)] = v; };
    const rect = (x, y, w, h, v) => { for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) set(a, b, v); };
    const blob = (x, y, r) => { for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + 1) set(x + a, y + b, 0); };

    // cielo e isla
    for (let y = 0; y < SEA; y++) for (let x = 0; x < W; x++) m[I(x, y)] = 0;
    // cuevas con autómata celular
    for (const [z, fill] of [[0, .43], [1, .455], [3, .46]]) {
      const { a, b } = ZONES[z];
      let c = new Uint8Array(W * H).fill(1);
      for (let y = a; y < b; y++) for (let x = 3; x < W - 3; x++) {
        const k = z === 0 ? Math.min(1, (y - a - 4) / 22) : 1;
        c[I(x, y)] = R() < fill * Math.max(0, k) + (z === 0 && y > a + 26 ? .03 : 0) ? 1 : 0;
      }
      for (let it = 0; it < 5; it++) {
        const n = c.slice();
        for (let y = a; y < b; y++) for (let x = 3; x < W - 3; x++) {
          let s = 0;
          for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (i || j) s += y + j < SEA ? 0 : c[I(x + i, y + j)];
          n[I(x, y)] = s > 4 ? 1 : s < 4 ? 0 : c[I(x, y)];
        }
        c = n;
      }
      for (let y = a; y < b; y++) for (let x = 3; x < W - 3; x++) m[I(x, y)] = c[I(x, y)];
    }
    // ciudad hundida: salas de sillería
    {
      const { a, b } = ZONES[2], cw = 15, ch = 12, nx = 5, ny = 4, ox = 3;
      rect(ox, a, nx * cw, b - a, 2);
      const rooms = [];
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const x = ox + i * cw + 1, y = a + j * ch + 1; rect(x, y, cw - 2, ch - 2, 0); rooms.push([i, j]);
      }
      const seen = new Set(['0,0']), st = [[0, 0]];
      const door = (i, j, d) => {
        if (d === 0) { const y = a + j * ch + ri(3, 6); rect(ox + (i + 1) * cw - 1, y, 2, 4, 0); }
        else { const x = ox + i * cw + ri(3, 8); rect(x, a + (j + 1) * ch - 1, 4, 2, 0); }
      };
      while (st.length) {
        const [i, j] = st[st.length - 1];
        const o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([p, q]) => [i + p, j + q]).filter(([p, q]) => p >= 0 && q >= 0 && p < nx && q < ny && !seen.has(p + ',' + q));
        if (!o.length) { st.pop(); continue; }
        const n = o[ri(0, o.length - 1)]; seen.add(n + ''); st.push(n);
        door(Math.min(i, n[0]), Math.min(j, n[1]), n[1] === j ? 0 : 1);
      }
      for (let k = 0; k < 7; k++) { const d = ri(0, 1); door(ri(0, nx - 2 + d), ri(0, ny - 1 - d), d); }
      // derrumbes y plataformas
      for (const [i, j] of rooms) {
        const x = ox + i * cw, y = a + j * ch;
        if (R() < .55) rect(x + ri(3, 7), y + ri(4, 6), ri(3, 5), 1, 2);
        for (let k = 0; k < 3; k++) { const c = R() < .5 ? x + 1 : x + cw - 2 - ri(0, 2), h = ri(1, 2); rect(c, y + ch - 1 - h, ri(1, 3), h, 1); }
      }
    }
    // pasos entre zonas
    const gates = [{ x: 63, y: 62, t: 3 }, { x: 11, y: 112, t: 4 }, { x: 65, y: 164, t: 5 }];
    for (const g of gates) {
      rect(2, g.y, W - 4, 4, 1);
      rect(g.x - 2, g.y - 4, 7, 4, 0); rect(g.x - 3, g.y + 4, 9, 6, 0);
      rect(g.x, g.y, 3, 4, 0); rect(g.x, g.y + 1, 3, 2, g.t);
      rect(g.x - 3, g.y + 10, 9, 1, g.t === 4 ? 2 : 1);
    }
    // cámaras de los fragmentos
    const shards = [{ x: 9, y: 53 }, { x: 66, y: 103 }, { x: 40, y: 157 }];
    shards.forEach((s, i) => { rect(s.x - 4, s.y - 4, 9, 6, 0); rect(s.x - 4, s.y + 2, 9, 1, i === 2 ? 2 : 1); rect(s.x - 1, s.y + 1, 3, 1, 2); });
    rect(ARENA.x - 1, ARENA.y - 1, ARENA.w + 2, ARENA.h + 2, 1); rect(ARENA.x, ARENA.y, ARENA.w, ARENA.h, 0);
    rect(ARENA.x + ARENA.w - 1, ARENA.y + 4, 6, 4, 0);

    // orilla y muelle
    for (let y = 0; y < H; y++) for (const x of [0, 1, W - 2, W - 1]) m[I(x, y)] = y < SEA - 1 ? 0 : 1;
    for (let x = 0; x < 19; x++) for (let y = 13; y < 30; y++) {
      const edge = 18 - Math.max(0, y - 17) * .9 + Math.sin(y * 1.7) * 1.2;
      m[I(x, y)] = x < edge ? 1 : m[I(x, y)];
    }
    // cala del tutorial: una repisa de arena bajo el muelle
    for (let y = SEA; y < 33; y++) for (let x = 17; x < 50; x++) if (y > 20 || x > 18) m[I(x, y)] = 0;
    for (let x = 10; x < 42; x++) { const top = x < 22 ? 24 : x > 37 ? 27 : 26, deep = top + 3 + Math.round(Math.sin(x * .7) + Math.sin(x * .31) * 1.5) - (x > 38 ? 2 : 0); for (let y = top; y < deep; y++) m[I(x, y)] = 1; }
    const cove = { vent: { x: 35, y: 25 }, nodes: [{ x: 27, y: 25 }, { x: 31, y: 25 }, { x: 40, y: 26 }], horse: { x: 37, y: 22 }, buoy: { x: 30, y: 20 } };
    for (let y = SEA; y < SEA + 6; y++) for (let x = 19; x < W - 2; x++) m[I(x, y)] = 0;

    // unir bolsas sueltas de cada zona con la principal
    for (let z = 0; z < 4; z++) {
      const lo = z ? ZONES[z].a : 0, hi = ZONES[z].b;
      const start = z ? [gates[z - 1].x + 1, ZONES[z].a + 1] : [40, SEA + 2];
      for (let guard = 0; guard < 200; guard++) {
        const main = flood(start[0], start[1], (x, y) => y >= lo && y < hi && m[I(x, y)] === 0);
        let found = null;
        for (let y = lo; y < hi && !found; y++) for (let x = 2; x < W - 2; x++) if (m[I(x, y)] === 0 && !main[I(x, y)]) { found = [x, y]; break; }
        if (!found) break;
        const part = flood(found[0], found[1], (x, y) => y >= lo && y < hi && m[I(x, y)] === 0), cells = [];
        part.forEach((v, i) => v && cells.push(i));
        if (cells.length < 14) { cells.forEach(i => m[i] = 1); continue; }
        let best = [1e9];
        for (const i of cells) for (let k = 0; k < 40; k++) {
          const x = ri(3, W - 4), y = ri(lo, hi - 1);
          if (main[I(x, y)]) { const d = Math.hypot(x - i % W, y - (i / W | 0)); if (d < best[0]) best = [d, i % W, i / W | 0, x, y]; }
        }
        const [d, x0, y0, x1, y1] = best;
        for (let k = 0; k <= d * 2; k++) {
          const px = Math.round(x0 + (x1 - x0) * k / (d * 2)), py = Math.round(y0 + (y1 - y0) * k / (d * 2));
          for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) if (py + b < hi && py + b >= lo) set(px + a, py + b, 0);
        }
      }
    }

    function flood(x, y, ok) {
      const seen = new Uint8Array(W * H), q = [I(x, y)]; seen[q[0]] = 1;
      while (q.length) {
        const i = q.pop(), cx = i % W, cy = i / W | 0;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = cx + a, ny = cy + b, n = I(nx, ny);
          if (nx >= 0 && ny >= 0 && nx < W && ny < H && !seen[n] && ok(nx, ny)) { seen[n] = 1; q.push(n); }
        }
      }
      return seen;
    }

    // escondites con cofre tras un bloque de color
    const chests = [], taken = [];
    const far = (x, y, d) => taken.every(p => Math.hypot(p[0] - x, p[1] - y) > d);
    gates.forEach(g => taken.push([g.x, g.y + 2])); shards.forEach(s => taken.push([s.x, s.y]));
    taken.push([ARENA.x + 18, ARENA.y + 8]); [cove.vent, ...cove.nodes].forEach(c => taken.push([c.x, c.y]));
    const plan = [[3, 0], [4, 0], [5, 0], [3, 1], [4, 1], [5, 1], [3, 2], [4, 2], [5, 2], [4, 3], [5, 3]];
    for (const [t, z] of plan) {
      const o = [];
      for (let y = ZONES[z].a + (z ? 4 : 10); y < ZONES[z].b - 3; y++) for (let x = 4; x < W - 4; x++) for (const s of [1, -1]) {
        if (get(x, y) || get(x, y - 1) || !far(x, y, 9) || (z !== 2 && (x + 5 * s < 3 || x + 5 * s > W - 4))) continue;
        let ok = true;
        if (z === 2) { // en la ciudad se levanta una caseta contra la pared
          for (let a = 0; a < 5 && ok; a++) { for (let b = -4; b < 1; b++) if (get(x + a * s, y + b)) ok = false; if (!get(x + a * s, y + 1)) ok = false; }
          for (let b = -3; b < 1; b++) if (!get(x + 5 * s, y + b)) ok = false;
        } else for (let a = 1; a < 6 && ok; a++) for (let b = -3; b < 2; b++) if (get(x + a * s, y + b) !== 1) { ok = false; break; }
        if (ok) o.push([x, y, s]);
      }
      if (!o.length) continue;
      const [x, y, s] = o[ri(0, o.length - 1)];
      if (z === 2) for (let a = 1; a < 5; a++) set(x + a * s, y - 3, 2);
      if (z === 2) set(x + s, y - 2, 2);
      for (let a = 2; a < 5; a++) for (let b = -2; b < 1; b++) set(x + a * s, y + b, 0);
      set(x + s, y, t); set(x + s, y - 1, t);
      chests.push({ x: x + 3 * s, y, t, z }); taken.push([x, y]);
    }

    const open = (x, y) => y >= SEA && get(x, y) === 0;
    const floor = (x, y) => open(x, y) && [1, 2].includes(get(x, y + 1));
    const cells = [0, 1, 2, 3].map(z => {
      const o = { floor: [], roof: [], open: [], wall: [] };
      for (let y = ZONES[z].a; y < ZONES[z].b; y++) for (let x = 3; x < W - 3; x++) if (open(x, y)) {
        if (floor(x, y)) o.floor.push([x, y]);
        if (get(x, y - 1) === 1 || get(x, y - 1) === 2) o.roof.push([x, y]);
        if (open(x + 1, y) && open(x - 1, y) && open(x, y + 1) && open(x, y - 1)) o.open.push([x, y]);
        for (const d of [1, -1]) if (get(x - d, y) === 1 && get(x - 2 * d, y) === 1 && open(x + d, y) && open(x + 2 * d, y) && open(x + 3 * d, y)) o.wall.push([x, y, d]);
      }
      return o;
    });
    const pick = (list, d = 0, cond) => {
      for (let k = 0; k < 400; k++) { const c = list[ri(0, list.length - 1)]; if (c && far(c[0], c[1], d) && (!cond || cond(c))) { taken.push(c); return c; } }
      return null;
    };
    const inChest = (x, y) => chests.some(c => Math.abs(c.x - x) < 3 && Math.abs(c.y - y) < 4);

    // campanas de buceo
    const bells = [{ x: 24, y: SEA, z: -1 }];
    gates.forEach((g, i) => bells.push({ x: g.x + (i === 1 ? 4 : -1), y: g.y + 9, z: i + 1 }));
    bells.push({ x: ARENA.x + ARENA.w + 6, y: ARENA.y + 7, z: 3 });
    rect(ARENA.x + ARENA.w + 4, ARENA.y + 4, 6, 4, 0); rect(ARENA.x + ARENA.w + 4, ARENA.y + 8, 6, 1, 1);
    bells.slice(1).forEach(b => taken.push([b.x, b.y]));

    // botellas, burbujeros, recursos y criaturas
    const bottles = [];
    for (const [z, n] of [[0, 3], [1, 3], [2, 3], [3, 3]]) for (let k = 0; k < n; k++) { const c = pick(cells[z].floor, 8, c => !inChest(...c)); if (c) bottles.push({ x: c[0], y: c[1] }); }
    const vents = [{ ...cove.vent }];
    for (const [z, n] of [[0, 4], [1, 6], [2, 7], [3, 9]]) for (let k = 0; k < n; k++) { const c = pick(cells[z].floor, 6, c => open(c[0], c[1] - 1) && open(c[0], c[1] - 2) && !inChest(...c)); if (c) vents.push({ x: c[0], y: c[1] }); }
    const nodes = cove.nodes.map(c => ({ ...c, k: 'cobre' }));
    for (const [z, k, n] of [[0, 'cobre', 24], [1, 'cobre', 14], [1, 'perla', 13], [2, 'cobre', 6], [2, 'perla', 14], [2, 'cristal', 8], [3, 'perla', 8], [3, 'cristal', 20]])
      for (let j = 0; j < n; j++) { const c = pick(cells[z].floor, 2.5, c => !inChest(...c)); if (c) nodes.push({ x: c[0], y: c[1], k }); }
    const foes = [];
    const spawn = (z, t, n, list, d) => { for (let k = 0; k < n; k++) { const c = pick(cells[z][list], d, c => !inChest(c[0], c[1]) && c[1] > (z ? 0 : { sardinas: SEA + 5, erizo: 36, medusa: 37 }[t] || 44) && !(z === 3 && c[1] >= ARENA.y - 1 && c[0] < ARENA.x + ARENA.w + 5) && bells.every(b => Math.hypot(b.x - c[0], b.y - c[1]) > 9)); if (c) foes.push({ t, x: c[0], y: c[1], d: c[2] || 1 }); } };
    spawn(0, 'medusa', 7, 'open', 4); spawn(0, 'barracuda', 3, 'open', 6); spawn(0, 'erizo', 7, 'floor', 3); spawn(0, 'sardinas', 6, 'open', 3);
    spawn(1, 'medusa', 7, 'open', 4); spawn(1, 'morena', 9, 'wall', 4); spawn(1, 'globo', 6, 'open', 4); spawn(1, 'barracuda', 4, 'open', 5); spawn(1, 'erizo', 5, 'floor', 3); spawn(1, 'sardinas', 4, 'open', 3);
    spawn(2, 'anima', 9, 'open', 5); spawn(2, 'barracuda', 6, 'open', 5); spawn(2, 'globo', 5, 'open', 4); spawn(2, 'erizo', 6, 'floor', 3); spawn(2, 'sardinas', 3, 'open', 3);
    spawn(3, 'rape', 11, 'open', 5); spawn(3, 'morena', 7, 'wall', 4); spawn(3, 'medusa', 8, 'open', 4); spawn(3, 'anima', 4, 'open', 5);

    // corrientes: tramos horizontales despejados
    const flows = [];
    for (const [z, n] of [[1, 4], [3, 5]]) for (let k = 0; k < 900 && flows.filter(f => f.z === z).length < n; k++) {
      const x = ri(5, W - 20), y = ri(ZONES[z].a + 6, ZONES[z].b - 6); let w = 0;
      while (w < 14 && open(x + w, y) && open(x + w, y + 1) && open(x + w, y + 2)) w++;
      if (w > 7 && !(y > ARENA.y - 3 && x < ARENA.x + ARENA.w + 9) && flows.every(f => Math.abs(f.y - y) > 5 || Math.abs(f.x - x) > 15)) flows.push({ z, x, y, w, h: 3, d: R() < .5 ? 1 : -1 });
    }

    // plantas y adornos
    const decor = [], hide = new Uint8Array(W * H), busy = new Set([...bells, ...bottles, ...vents, ...nodes, ...chests].map(o => o.x + ',' + o.y));
    for (let z = 0; z < 4; z++) for (const [x, y] of cells[z].floor) {
      if (busy.has(x + ',' + y) || shards.some(s => Math.abs(s.x - x) < 3 && Math.abs(s.y - y) < 3)) continue;
      const r = R(), v = ri(0, 7);
      if (z === 0) { if (r < .5) decor.push({ k: 'coral', x, y, v }); else if (r < .75) decor.push({ k: 'hierba', x, y, v }); }
      if (z === 1) {
        if (r < .42) { let h = 0; while (h < 9 && open(x, y - h)) h++; h = Math.min(h, ri(3, 9)); if (h > 2) { decor.push({ k: 'alga', x, y, h, v }); for (let j = 0; j < h; j++) hide[I(x, y - j)] = 1; } }
        else if (r < .62) decor.push({ k: 'coral', x, y, v }); else if (r < .85) decor.push({ k: 'hierba', x, y, v });
      }
      if (z === 2) { if (r < .1) { if (open(x, y - 1) && open(x, y - 2)) decor.push({ k: 'columna', x, y, v }); } else if (r < .2) decor.push({ k: 'vasija', x, y, v }); else if (r < .24) decor.push({ k: 'estatua', x, y, v }); else if (r < .4) decor.push({ k: 'hierba', x, y, v }); else if (r < .47) decor.push({ k: 'coral', x, y, v }); }
      if (z === 3) { if (r < .3) decor.push({ k: 'seta', x, y, v }); else if (r < .45) decor.push({ k: 'tubo', x, y, v }); }
    }
    for (let z = 0; z < 4; z++) for (const [x, y] of cells[z].roof) if (R() < [.08, .3, .12, .2][z]) decor.push({ k: z === 3 ? 'hilo' : 'liana', x, y, v: ri(0, 7) });
    return { T, W, H, SEA, ZONES, ARENA, m, cove, gates, shards, chests, bells, bottles, vents, nodes, foes, flows, decor, hide, flood };
  }
  const api = { T, W, H, SEA, ZONES, ARENA, zoneAt, rng, generate };
  if (typeof module !== 'undefined') module.exports = api; else root.World = api;
})(globalThis);
