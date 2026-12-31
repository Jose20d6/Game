// Reglas de Tizne, sin nada de dibujo. Lo usan la página y tools/ (Node).
(function (root) {
  // Fases: 0 mañana (sombra al oeste), 1 mediodía (sur, corta), 2 tarde (este), 3 noche.
  const HEIGHT = { A: 1, C: 2, L: 2, T: 3 };
  const DIRS = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0], W: [0, 0] };

  function parse(rows) {
    const w = rows[0].length, h = rows.length;
    const L = { w, h, rows, solid: new Array(w * h).fill(''), berries: [], lamps: [], start: 0, goal: 0, pots: [] };
    rows.forEach((r, y) => [...r].forEach((c, x) => {
      const i = y * w + x;
      if (HEIGHT[c]) L.solid[i] = c;
      if (c === 'L') L.lamps.push(i);
      if (c === 'M') L.pots.push(i);
      if (c === 'b') L.berries.push(i);
      if (c === 'S') L.start = i;
      if (c === 'G') L.goal = i;
    }));
    L.base = [0, 1, 2, 3].map(p => baseShade(L, p));
    return L;
  }

  function cast(L, out, i, height, phase) {
    const x = i % L.w, y = (i / L.w) | 0;
    if (phase === 1) { if (y + 1 < L.h) out[i + L.w] = 1; return; }
    const d = phase === 0 ? -1 : 1;
    for (let k = 1; k <= height; k++) {
      const nx = x + d * k;
      if (nx < 0 || nx >= L.w) break;
      out[i + d * k] = 1;
    }
  }

  function baseShade(L, phase) {
    const out = new Uint8Array(L.w * L.h);
    if (phase === 3) {
      out.fill(1);
      for (const i of L.lamps) {
        const x = i % L.w, y = (i / L.w) | 0;
        for (let b = Math.max(0, y - 1); b <= Math.min(L.h - 1, y + 1); b++)
          for (let a = Math.max(0, x - 1); a <= Math.min(L.w - 1, x + 1); a++) out[b * L.w + a] = 0;
      }
    } else L.solid.forEach((c, i) => c && cast(L, out, i, HEIGHT[c], phase));
    return out;
  }

  // Casillas a oscuras en una fase, con las macetas donde estén.
  function shade(L, pots, phase) {
    if (phase === 3 || !pots.length) return L.base[phase];
    const out = L.base[phase].slice();
    for (const i of pots) cast(L, out, i, 1, phase);
    return out;
  }

  const initial = L => ({ pos: L.start, phase: 3, mask: 0, pots: L.pots });

  // null si el paso es imposible; si no { st, burn, win, pushed, ate }.
  function step(L, st, dir) {
    const [dx, dy] = DIRS[dir];
    const x = st.pos % L.w + dx, y = ((st.pos / L.w) | 0) + dy;
    if (x < 0 || y < 0 || x >= L.w || y >= L.h) return null;
    const pos = y * L.w + x;
    if (L.solid[pos]) return null;
    let pots = st.pots, pushed = false;
    const k = pots.indexOf(pos);
    if (k >= 0) {
      const a = x + dx, b = y + dy, to = b * L.w + a;
      if (a < 0 || b < 0 || a >= L.w || b >= L.h) return null;
      if (L.solid[to] || pots.includes(to) || to === L.goal || L.berries.includes(to)) return null;
      pots = pots.slice(); pots[k] = to; pushed = true;
    }
    const phase = (st.phase + 1) % 4;
    const b = L.berries.indexOf(pos);
    const ate = b >= 0 && !(st.mask >> b & 1);
    const mask = b >= 0 ? st.mask | 1 << b : st.mask;
    const win = pos === L.goal && mask === (1 << L.berries.length) - 1;
    const burn = !win && !shade(L, pots, phase)[pos];
    return { st: { pos, phase, mask, pots }, burn, win, pushed, ate };
  }

  // Camino más corto (búsqueda en anchura) o null.
  function solve(L, from, limit = 300000) {
    const key = s => s.pos + ',' + s.phase + ',' + s.mask + ',' + s.pots.slice().sort((a, b) => a - b).join('.');
    const first = from || initial(L);
    const seen = new Set([key(first)]);
    const q = [{ st: first, prev: null, dir: '' }];
    for (let i = 0; i < q.length && i < limit; i++) {
      for (const dir of 'RDLUW') {
        const r = step(L, q[i].st, dir);
        if (!r || r.burn) continue;
        const node = { st: r.st, prev: q[i], dir };
        if (r.win) {
          let path = '';
          for (let n = node; n.prev; n = n.prev) path = n.dir + path;
          return path;
        }
        const k = key(r.st);
        if (!seen.has(k)) { seen.add(k); q.push(node); }
      }
    }
    return null;
  }

  function rng(seed) { // mulberry32
    return () => {
      seed = seed + 0x6d2b79f5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // spec: { w, h, A, C, T, L, M, b, min, max }
  function candidate(spec, rand) {
    const cells = new Array(spec.w * spec.h).fill('.');
    const put = c => { let i; do i = rand() * cells.length | 0; while (cells[i] !== '.'); cells[i] = c; };
    for (const c of 'SGACTLMb') for (let n = 'SG'.includes(c) ? 1 : spec[c] || 0; n--;) put(c);
    const rows = [];
    for (let y = 0; y < spec.h; y++) rows.push(cells.slice(y * spec.w, (y + 1) * spec.w).join(''));
    const L = parse(rows);
    if (!L.base[3][L.start]) return null;
    const path = solve(L, null, 60000);
    if (!path || path.length < spec.min || path.length > spec.max) return null;
    // Las esperas y el ir y venir aburren; empujar y dar rodeos divierte.
    let st = initial(L), pushes = 0;
    const visited = new Set([st.pos]);
    for (const d of path) { const r = step(L, st, d); if (r.pushed) pushes++; st = r.st; visited.add(st.pos); }
    if (spec.M && pushes < 2) return null;
    const waits = path.split('W').length - 1;
    return { rows, path, score: path.length + 2 * visited.size + 3 * pushes - 5 * waits };
  }

  // Mejor candidato de `tries`; con `enough`, el primero que llegue a esa nota.
  function generate(spec, seed, tries, enough = Infinity) {
    const rand = rng(seed);
    let best = null;
    for (let i = 0; i < tries; i++) {
      const c = candidate(spec, rand);
      if (c && (!best || c.score > best.score)) best = c;
      if (best && best.score >= enough) break;
    }
    return best;
  }

  const api = { HEIGHT, parse, shade, initial, step, solve, generate };
  if (typeof module !== 'undefined') module.exports = api; else root.Core = api;
})(globalThis);
