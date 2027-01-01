// Recorre el mapa con la física real. node tools/alcance.js  ·  node tools/alcance.js 1 --mapa sala
const { execFile } = require('child_process'), fs = require('fs'), path = require('path');
for (const f of ['fisica', 'mundo']) (0, eval)(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8'));
const AB = [{}, { garfio: 1 }, { garfio: 1, aferrar: 1 }], WANT = [['orilla', 'bajio', 'posada', 'arrecife', 'buey', 'pozo', 'anclas', 'cueva', 'linternas'], ['linternas', 'simas', 'capilla'], ['torre', 'biblioteca', 'galeria', 'sacristia', 'coro', 'altar']];
function explora(L) {
  const w = Mundo.build(), ab = AB[L], T = 40, seen = new Set(), rooms = new Set(), cel = new Set(), q = []; for (let i = 0; i < w.m.length; i++) if (w.m[i] === 4) w.m[i] = 0;
  const key = p => `${p.x / 26 | 0},${p.y / 24 | 0},${Math.round(p.vx / 5)},${Math.round(p.vy / 5)},${p.ground}${p.adash}${p.sprint}${p.dash ? 1 : 0}`, seenA = p => { const k = key(p); if (seen.has(k)) return; seen.add(k); q.push(p); };
  seenA(Fis.fresh(w.start[0] * T + 20, w.start[1] * T + T - Fis.HH)); const fl = Math.floor, boya = p => w.boyas.some(b => Math.abs(b.x - p.x) < 46 && Math.abs(b.y - p.y - 20) < 52);
  const A = []; for (const x of [-1, 0, 1]) for (const jump of [0, 1]) { A.push({ x, jump }); if (x) A.push({ x, jump, dash: 1 }); } A.push({ x: 1, dive: 1 }, { x: -1, dive: 1 }, { x: 0, y: 1, jump: 1 }); if (ab.garfio) A.push({ x: 1, hook: 1 }, { x: -1, hook: 1 });
  while (q.length) {
    const s = q.pop(); for (const a of A) {
      if (a.dive && (s.ground || s.dive)) continue; if (a.hook && !Fis.argolla({ ...s, face: a.x }, w)) continue; const p = { ...s }; if ((a.dive || a.hook) && a.x) p.face = a.x; let dead = 0; const n = a.dive ? 34 : a.hook ? 32 : 6, hy = a.hook;
      for (let k = 0; k < n; k++) {
        const on = a.jump && !(k === 0 && s.ground && 0); Fis.step(p, { x: a.dive || a.hook ? 0 : a.x, y: a.y || 0, jump: on, jp: k === 0 && a.jump && (p.ground || p.coy || ab.aferrar), dash: a.dash, dp: k === 0 && a.dash && !p.sprint, hook: k === 0 && a.hook, dive: k === 0 && a.dive }, w, ab);
        const cx = fl(p.x / T); for (const yy of [p.y + 30, p.y - 20, p.y + 6]) if (w.at(cx, fl(yy / T)) === 3) dead = 1; if (p.dive && boya(p)) Fis.bote(p); if (dead) break; if (p.x < 30 || p.y < 30 || p.x > w.W * T - 30 || p.y > w.H * T - 30) { dead = 1; break; }
        const r = w.roomAt(cx, fl(p.y / T)); if (r) rooms.add(r.id); cel.add(fl(p.y / T) * w.W + cx); cel.add(fl((p.y + 30) / T) * w.W + cx); if (w.at(cx + 0, fl(p.y / T)) === 7) dead = 1; if ((a.dive && !p.dive || a.hook && !p.hook) && k) break;
        if (w.at(fl((p.x - 20) / T), fl(p.y / T)) === 7) for (let y = 0; y < w.H; y++) for (let x = 0; x < w.W; x++) if (w.m[y * w.W + x] === 7) w.m[y * w.W + x] = 0;
      }
      if (!dead) { p.ev = 0; seenA(p); }
    }
  }
  return { rooms: [...rooms], n: seen.size, cel: [...cel], ents: w.ents.map(e => cel.has(e.y * w.W + e.x) || cel.has(e.y * w.W + e.x - 1) || cel.has(e.y * w.W + e.x + 1)), w };
}
if (process.argv[2]) { const R = explora(+process.argv[2]), id = process.argv[4], r = R.w.rooms.find(r => r.id === id); if (r) { const S = new Set(R.cel); for (let y = 0; y < r.h; y++) { let s = String(y).padStart(2) + ' '; for (let x = 0; x < r.w; x++) { const X = r.x + x, Y = r.y + y, v = R.w.at(X, Y), e = R.w.ents.find(e => e.x === X && e.y === Y); s += e ? e.t[0].toUpperCase() : v ? ' #=^%|#]'[v] : S.has(Y * R.w.W + X) ? '.' : ' '; } console.log(s); } } else console.log(JSON.stringify({ s: process.uptime() | 0, rooms: R.rooms, n: R.n, ents: R.ents })); }
else Promise.all([0, 1, 2].map(l => new Promise(ok => execFile(process.execPath, ['--max-old-space-size=4000', __filename, l], { maxBuffer: 1e8 }, (e, o) => ok(e ? { rooms: [], ents: [], err: String(e).slice(0, 300) } : JSON.parse(o)))))).then(R => {
  const E = Mundo.build().ents; let bad = 0, w = []; R.forEach((r, l) => { w.push(...WANT[l]); const f = w.filter(x => !r.rooms.includes(x)), s = r.rooms.filter(x => !w.includes(x)); if (f.length || s.length || r.err) bad = 1; console.log(`nivel ${l}: ${r.rooms.length} salas, ${r.n} estados ${f.length ? 'FALTAN ' + f : ''} ${r.s} s ${s.length ? 'SOBRAN ' + s : ''} ${r.err || ''}`); });
  const no = E.filter((e, i) => !R[2].ents[i] && !['argolla', 'boya', 'medusa', 'pez'].includes(e.t)).map(e => `${e.t}@${e.room}`); if (no.length) bad = 1; console.log(bad ? 'MAL ' + no.join(' ') : 'ok: mapa completo y en orden', '| dones', E.map((e, i) => ['don', 'reto', 'mascara', 'filo', 'jefe'].includes(e.t) ? `${e.t}@${e.room}:${R.findIndex(r => r.ents[i])}` : '').filter(Boolean).join(' ')); process.exit(bad);
});
