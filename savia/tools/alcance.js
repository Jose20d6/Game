// Explora el mapa con la física real y cada conjunto de habilidades.
//   node tools/alcance.js        todo (en paralelo)      node tools/alcance.js N [--mapa]   solo el nivel N
const F = require('../js/fisica.js'), M = require('../js/mundo.js'), { T } = F;
const ORDER = ['doble', 'impulso', 'garra', 'canto'];
function explore(n) {
  const w = M.build(), { W, H, m } = w, ab = Object.fromEntries(ORDER.map((k, i) => [k, i < n]));
  const open = { 4: ab.impulso, 5: ab.canto, 9: ab.garra, 10: ab.canto, 11: 1, 12: ab.canto };
  const world = { at: (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return 1; const v = m[y * W + x]; return open[v] ? 0 : v; } };
  const seen = new Set(), cells = new Uint8Array(W * H), q = [];
  const push = p => { const k = (((((Math.floor(p.y / 8) * 1024 + Math.floor(p.x / 8)) * 5 + Math.max(0, Math.min(4, Math.floor((p.vy + 6) / 2.6)))) * 2 + p.jumps) * 2 + p.adash) * 2 + p.ground) * 3 + (p.vx > .7 ? 2 : p.vx < -.7 ? 0 : 1); if (seen.has(k)) return; seen.add(k); cells[Math.floor(p.y / T) * W + Math.floor(p.x / T)] |= p.ground ? 3 : 1; q.push(p); };
  push(F.body(w.start.x * T + 8, w.start.y * T + 8));
  const acts = []; for (const x of [-1, 0, 1]) for (const j of [0, 1]) acts.push({ x, j }); if (ab.impulso) for (const x of [-1, 1]) acts.push({ x, j: 0, d: 1 }); acts.push({ x: 0, j: 1, down: 1 });
  while (q.length) {
    const p = q.pop();
    for (const a of acts) {
      if (a.j && !p.ground && !p.coy && !(ab.doble && p.jumps) && !(ab.garra)) continue; if (a.d && (p.dcd || (!p.ground && !p.adash))) { if (!p.dcd) continue; }
      const c = { ...p }; let dead = false, n = a.d ? 11 : 5;
      for (let i = 0; i < n; i++) { F.step(c, { x: a.x, jump: a.j && !i, held: 1, down: a.down, dash: a.d && !i }, world, ab); if (c.spike) { dead = true; break; } cells[Math.floor(c.y / T) * W + Math.floor(c.x / T)] |= 1; }
      if (!dead) push(c);
    }
  }
  return { w, cells, states: seen.size };
}
if (process.argv[2]) {
  const n = +process.argv[2], { w, cells, states } = explore(n), near = e => { for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) if (cells[(e.y + y) * w.W + e.x + x]) return true; return false; };
  const rooms = w.rooms.filter(r => { for (let y = 2; y < r.h - 2; y++) for (let x = 2; x < r.w - 2; x++) if (cells[(r.y + y) * w.W + r.x + x] & 2) return true; return false; }).map(r => r.id);
  const out = { n, states, rooms, ents: w.ents.filter(near).map(e => `${e.t}@${e.room}${e.i ?? e.id ?? ''}`) }; console.log(JSON.stringify(out));
  if (process.argv[3] === '--mapa') { const r0 = w.rooms.find(r => r.id === process.argv[4]); for (let y = r0.y; y < r0.y + r0.h; y++) { let s = String(y - r0.y).padStart(2) + ' '; for (let x = r0.x; x < r0.x + r0.w; x++) { const v = w.m[y * w.W + x], e = w.ents.find(e => e.x === x && e.y === y); s += e ? e.t[0].toUpperCase() : v ? '·#=^%*#Do||?S'[v] : cells[y * w.W + x] & 2 ? '_' : cells[y * w.W + x] ? '.' : ' '; } console.log(s); } }
} else {
  const { execFile } = require('child_process'), assert = require('assert');
  Promise.all([0, 1, 2, 3, 4].map(n => new Promise((ok, no) => execFile('node', [__filename, String(n)], { maxBuffer: 1e7 }, (e, o) => e ? no(e) : ok(JSON.parse(o)))))).then(R => {
    const want = [['claro', 'sendero', 'copas', 'nido', 'tronco', 'puerta', 'jardin', 'panal'], ['dunas', 'templo', 'sol', 'oasis', 'reloj'], ['pozo', 'setas', 'ambar', 'lago', 'salon', 'minas', 'raigambre', 'luciernagas', 'rio', 'pantano'], ['ascenso', 'puente', 'chimenea', 'mirador', 'hormiguero', 'cripta', 'biblioteca', 'cueva', 'glaciar', 'aurora'], ['galeria', 'umbral', 'corona', 'vacio', 'pozosavia', 'hermanos', 'boveda']]; let all = [], bad = 0;
    R.forEach((r, n) => { all = all.concat(want[n]); const miss = all.filter(x => !r.rooms.includes(x)), extra = r.rooms.filter(x => !all.includes(x)); if (miss.length || extra.length) bad++; console.log(`habilidades ${n}: ${r.rooms.length} salas, ${r.states} estados`, miss.length ? 'FALTAN ' + miss : '', extra.length ? 'SOBRAN ' + extra : ''); });
    const ents = M.build().ents.map(e => `${e.t}@${e.room}${e.i ?? e.id ?? ''}`), no = [...new Set(ents.filter(e => !R[4].ents.includes(e)))]; if (no.length) { bad++; console.log('INALCANZABLES', no.join(' ')); }
    for (const k of ['corazon', 'savia', 'recuerdo', 'altar', 'jefe', 'reliquia', 'reto']) console.log(k, ents.filter(e => e.startsWith(k + '@')).map(e => e.split('@')[1] + ':' + R.findIndex(r => r.ents.includes(e))).join(' '));
    assert(!bad, 'el mapa tiene problemas'); console.log('ok: mapa completo y en orden');
  });
}
