// Recorre el mapa con la física real. node tools/alcance.js  ·  node tools/alcance.js 1 --mapa sala
const { execFile } = require('child_process'), fs = require('fs'), path = require('path');
for (const f of ['fisica', 'mundo']) (0, eval)(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8'));
const WANT = [['orilla', 'bajio', 'posada', 'gruta', 'jardin', 'cisterna'], ['pecio', 'mirador', 'lonja']], T = 40, fl = Math.floor;
function explora(L) {
  const w = Mundo.build(), seen = new Set(), rooms = new Set(), cel = new Set(), q = []; const bar = {}; for (const r of w.rooms) for (const mar of [0, 1]) { const nv = mar && r.alta ? r.alta : r.seco; bar[r.id + mar] = { nv, f: w.ents.filter(e => e.t === 'barril' && e.room === r.id).map(e => ({ x: (e.x + .5) * T, y: Math.min((e.y + 1) * T - 44, nv - 12), w: 52 })) }; }
  const key = p => p.agua ? `${p.x / 30 | 0},${p.y / 30 | 0},a${p.mar}` : `${p.x / 26 | 0},${p.y / 24 | 0},${Math.round(p.vx / 6)},${Math.round(p.vy / 5)},${p.ground}${p.adash}${p.mar}`, mete = p => { const k = key(p); if (!seen.has(k)) { seen.add(k); q.push(p); } };
  mete({ ...Fis.fresh(w.start[0] * T + 20, w.start[1] * T + T - Fis.HH), mar: 0 });
  const A = []; for (const x of [-1, 0, 1]) for (const jump of [0, 1]) A.push({ x, jump }); for (const x of [-1, 0, 1]) for (const y of [-1, 0]) if (x || y) A.push({ x, y, dash: 1 }); A.push({ x: 0, y: 1, jump: 1 }, { x: 0, y: 1, dash: 1 }, { x: 1, hook: 1 }, { x: -1, hook: 1 }, { x: 0, y: 1 }); if (L) A.push({ mar: 1 });
  while (q.length) {
    const s = q.pop(); for (const a of A) {
      if (a.mar) { if (s.ground || s.agua) mete({ ...s, mar: 1 - s.mar }); continue; } if (a.dash && (s.dash || !s.ground && !s.adash && !s.agua)) continue; if (a.hook && !Fis.argolla({ ...s, face: a.x }, w)) continue;
      const fin = a.hook ? [22, 34, 48, 62] : [a.dash ? 11 : 6], p = { ...s, sog: 0 }; if (a.hook) p.face = a.x; let dead = 0, r = w.roomAt(fl(p.x / T), fl(p.y / T)); const n = fin[fin.length - 1];
      for (let k = 0; k < n && !dead; k++) {
        r = w.roomAt(fl(p.x / T), fl(p.y / T)) || r; { const b = bar[r.id + s.mar]; w.nivel = b.nv; w.flot = b.f; }
        Fis.step(p, { x: a.x || 0, y: a.y || 0, jump: a.jump, jp: k === 0 && a.jump, dp: k === 0 && a.dash, hook: a.hook, hp: k === 0 && a.hook }, w); const cx = fl(p.x / T); for (const yy of [p.y + 30, p.y, p.y - 20]) if (w.at(cx, fl(yy / T)) === 3) dead = 1;
        if (p.x < 30 || p.y < 30 || p.x > w.W * T - 30 || p.y > w.H * T - 30) dead = 1; if (dead) break; rooms.add((w.roomAt(cx, fl(p.y / T)) || r).id); cel.add(fl(p.y / T) * w.W + cx); cel.add(fl((p.y + 30) / T) * w.W + cx); if (fin.includes(k + 1)) { const c = { ...p, ev: 0 }; if (a.hook) { for (const jp of [0, 1]) { const d = { ...c }; Fis.step(d, { x: a.x, y: 0, jump: jp, jp, hook: 0 }, w); d.ev = 0; mete(d); } } else mete(c); }
      }
    }
  }
  return { s: process.uptime() | 0, rooms: [...rooms], n: seen.size, cel: [...cel], ents: w.ents.map(e => [-1, 0, 1].some(d => cel.has(e.y * w.W + e.x + d))), w };
}
if (process.argv[2]) { const R = explora(+process.argv[2]), id = process.argv[4], r = R.w.rooms.find(r => r.id === id); if (r) { const S = new Set(R.cel); for (let y = 0; y < r.h; y++) { let s = String(y).padStart(2) + ' '; for (let x = 0; x < r.w; x++) { const X = r.x + x, Y = r.y + y, v = R.w.at(X, Y), e = R.w.ents.find(e => e.x === X && e.y === Y); s += e ? e.t[0].toUpperCase() : v ? ' #=^%|#~'[v] : S.has(Y * R.w.W + X) ? '.' : ' '; } console.log(s); } } else { delete R.w; delete R.cel; console.log(JSON.stringify(R)); } }
else Promise.all([0, 1].map(l => new Promise(ok => execFile(process.execPath, ['--max-old-space-size=5000', __filename, l], { maxBuffer: 1e8 }, (e, o) => ok(e ? { rooms: [], ents: [], err: String(e).slice(0, 300) } : JSON.parse(o)))))).then(R => {
  const E = Mundo.build().ents; let bad = 0, w = []; R.forEach((r, l) => { w.push(...WANT[l]); const f = w.filter(x => !r.rooms.includes(x)), s = r.rooms.filter(x => !w.includes(x)); if (f.length || s.length || r.err) bad = 1; console.log(`marea ${l}: ${r.rooms.length} salas, ${r.n} estados, ${r.s} s ${f.length ? 'FALTAN ' + f : ''} ${s.length ? 'SOBRAN ' + s : ''} ${r.err || ''}`); });
  const no = E.filter((e, i) => !R[1].ents[i] && !['argolla', 'boya', 'medusa'].includes(e.t)).map(e => `${e.t}@${e.room}`); if (no.length) bad = 1; console.log(bad ? 'MAL ' + no.join(' ') : 'ok: mapa completo y en orden', '|', E.map((e, i) => ['don', 'escama', 'cofre', 'jefe'].includes(e.t) ? `${e.t}@${e.room}:${R.findIndex(r => r.ents[i])}` : '').filter(Boolean).join(' ')); process.exit(bad);
});
