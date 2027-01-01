// Comprueba que el mundo se puede completar:  node tools/probar.js [semilla] [--mapa]
const assert = require('assert'), Wd = require('../js/world.js');
const seed = +process.argv[2] || 7, w = Wd.generate(seed), { W, H, m } = w;
const reach = keys => w.flood(40, w.SEA + 1, (x, y) => y >= w.SEA - 2 && (m[y * W + x] === 0 || keys.includes(m[y * W + x])));
const has = (r, o) => r[o.y * W + o.x] === 1;
const steps = [[], [3], [3, 4], [3, 4, 5]], r = steps.map(reach);
w.shards.forEach((s, i) => { assert(has(r[i], s), 'fragmento ' + i); if (i) assert(!has(r[i - 1], s), 'atajo al fragmento ' + i); });
const jefa = { x: w.ARENA.x + 9, y: w.ARENA.y + 8 };
assert(has(r[3], jefa) && !has(r[2], jefa), 'arena');
w.bells.forEach((b, i) => assert(has(r[Math.max(0, b.z)], b), 'campana ' + i));
for (const k of ['bottles', 'vents', 'nodes', 'chests']) for (const o of w[k]) assert(has(r[3], o), k + ' inalcanzable ' + JSON.stringify(o));
w.chests.forEach(c => assert(!has(reach([3, 4, 5].filter(t => t !== c.t)), c), 'cofre sin su color'));
assert.equal(w.bottles.length, 12);
assert(w.chests.length >= 8, 'pocos cofres: ' + w.chests.length);
console.log('ok semilla', seed, Object.fromEntries(['chests', 'bottles', 'vents', 'nodes', 'foes', 'flows', 'decor'].map(k => [k, w[k].length])));
if (process.argv.includes('--mapa')) for (let y = 0; y < H; y++) console.log(String(y).padStart(3), [...m.slice(y * W, y * W + W)].map(v => ' #%zoF'[v]).join(''));
