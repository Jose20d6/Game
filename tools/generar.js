// Regenera js/levels.js:  node tools/generar.js
const fs = require('fs'), path = require('path');
const { generate } = require('../js/core.js');
const s = (w, h, A, C, T, L, M, b, min, max) => ({ w, h, A, C, T, L, M, b, min, max });
const specs = [
  s(5, 4, 1, 2, 1, 0, 0, 0, 5, 5), s(5, 5, 2, 2, 1, 0, 0, 0, 6, 8), s(5, 5, 2, 3, 1, 0, 0, 0, 8, 11),
  s(5, 5, 2, 3, 1, 0, 0, 1, 8, 11), s(6, 5, 2, 3, 1, 0, 0, 2, 11, 15), s(6, 6, 2, 4, 2, 0, 0, 2, 14, 20),
  s(5, 5, 1, 2, 1, 1, 0, 0, 7, 10), s(6, 5, 2, 2, 1, 1, 0, 1, 10, 15), s(6, 6, 2, 3, 2, 2, 0, 1, 13, 19), s(6, 6, 2, 3, 2, 2, 0, 2, 16, 24),
  s(5, 5, 1, 2, 1, 0, 1, 0, 6, 9), s(5, 5, 1, 2, 1, 0, 1, 1, 9, 13), s(6, 5, 1, 2, 1, 1, 1, 1, 12, 17), s(6, 6, 1, 3, 2, 1, 1, 1, 14, 20),
  s(6, 6, 1, 2, 2, 1, 2, 1, 16, 23), s(6, 6, 1, 2, 2, 2, 2, 1, 17, 25), s(7, 6, 2, 3, 2, 2, 1, 2, 20, 29), s(7, 7, 2, 4, 2, 2, 1, 2, 22, 32),
  s(7, 7, 2, 3, 2, 2, 2, 2, 24, 38), s(7, 7, 2, 3, 3, 2, 2, 2, 28, 50),
];
const out = specs.map((sp, i) => {
  const g = generate(sp, 1000 + i, 500000);
  if (!g) throw Error('sin nivel ' + (i + 1));
  console.log(i + 1, g.path.length, g.path); console.log(g.rows.join('\n'));
  return { par: g.path.length, rows: g.rows };
});
fs.writeFileSync(path.join(__dirname, '../js/levels.js'),
  '// Generado por tools/generar.js. par = mínimo de pasos posible.\nglobalThis.LEVELS = [\n' +
  out.map(l => '  ' + JSON.stringify(l)).join(',\n') + '\n];\n');
