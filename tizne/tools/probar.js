// Comprueba reglas y niveles:  node tools/probar.js
const assert = require('assert');
const { parse, shade, initial, step, solve } = require('../js/core.js');
require('../js/levels.js');
const on = (L, p) => [...shade(L, L.pots, p)].map((v, i) => v ? i : -1).filter(i => i >= 0);
const T = parse(['S...G', '...T.', '.....']);
assert.deepEqual(on(T, 0), [5, 6, 7]);     // mañana: 3 al oeste
assert.deepEqual(on(T, 1), [13]);          // mediodía: 1 al sur
assert.deepEqual(on(T, 2), [9]);           // tarde: al este, corta en el borde
assert.equal(on(T, 3).length, 15);         // noche: todo
const F = parse(['S...', '..L.', '...G']);
assert.deepEqual(on(F, 3), [0, 4, 8]);     // el farol ilumina 3x3
const M = parse(['SM..G']);
let r = step(M, initial(M), 'R');          // empujar al este al amanecer da sombra
assert(r.pushed && !r.burn && r.st.pots[0] === 2 && r.st.pos === 1);
assert.equal(step(parse(['SMA.G']), initial(M), 'R'), null);
LEVELS.forEach((lv, i) => {
  const L = parse(lv.rows), p = solve(L);
  assert(p, 'nivel ' + (i + 1) + ' sin solución');
  assert.equal(p.length, lv.par);
  let st = initial(L), res;
  for (const d of p) { res = step(L, st, d); assert(res && !res.burn); st = res.st; }
  assert(res.win);
});
console.log('ok: reglas y', LEVELS.length, 'niveles');
