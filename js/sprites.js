// Todos los sprites del juego, esculpidos una vez al cargar.
(function () {
  const { R, sculpt, frames, hash } = Px, S = {};
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;

  // Buceadora: [inclinación -3..3][fotograma de patada]
  const PIEL = ['#8a4a4a', '#d88a68', '#f8c08c', '#ffe0b4'], PELO = ['#4a1c30', '#8a3430', '#c85a34'];
  S.diver = [-3, -2, -1, 0, 1, 2, 3].map(t => frames(8, 54, 46, (s, f) => {
    const p = f / 8 * TAU; s.tilt(t * .3, 28, 23);
    for (const q of [-1, 1]) { // pierna lejana y cercana, con aleta que se dobla
      const k = sin(p) * q * 3.2, k2 = sin(p - .9) * q * 5, k3 = sin(p - 1.7) * q * 6.4, near = q > 0, R1 = near ? R.traje : R.traje.slice(0, 3), F = near ? R.azulon : R.azulon.slice(0, 3), hy = near ? 26 : 24;
      s.poly([[8, hy + k2 - 1.5], [2, hy + k3 - 4], [1, hy + k3], [2, hy + k3 + 3.5], [8, hy + k2 + 1.8]], F, .95, .35); s.line(8, hy + k2, 3, hy + k3, F[near ? 3 : 1]);
      s.ell(15.5, hy + k * .5, 4.6, 2.7, R1, k * .07); s.ell(10.8, hy + k2 * .8, 3.6, 2.2, R1, k * .11); s.ell(8, hy + k2, 1.9, 2.1, R.goma);
    }
    s.ell(21, 16.4, 7.4, 3.5, R.tanque); s.rect(17, 13, 1, 7, R.tanque[0]); s.rect(24, 13, 1, 7, R.tanque[0]); s.ell(13.6, 16.4, 1.6, 1.8, R.laton); s.rect(18, 14, 5, 1, '#fff6b8');
    s.ell(22.5, 24, 8, 5.2, R.traje); s.ell(25, 25.6, 4.5, 2.6, R.traje, 0, .1); s.line(17, 20, 18, 28, R.goma[1], 2); s.line(25, 19, 26, 28, R.goma[2]); s.rect(17, 24, 2, 2, '#ffe9a0');
    s.line(28, 15, 25, 14, R.goma[2], 2); // tubo
    s.ell(34, 20, 7.2, 7, R.laton); s.ell(29.4, 25, 3.4, 2, R.laton, .5, -.2); s.ell(36, 20.4, 5.3, 5.3, R.laton[0]); s.ell(36.2, 20.5, 4.6, 4.6, '#1d4a70');
    s.ell(35.4, 21.4, 3.7, 3.4, PIEL); s.poly([[31, 20], [32, 16], [37, 15.6], [40, 18], [37, 18.6], [34, 19], [33, 22]], PELO, .9, .4); s.rect(37, 20, 1, 3, '#2a1430'); s.rect(34, 23, 2, 1, '#f0907c');
    s.put(39, 18, '#d8fff4'); s.put(39, 19, '#d8fff4'); s.put(38, 17, '#d8fff4'); s.rect(33, 12, 4, 1, '#fff6c8'); s.ell(33, 13, 1.5, 1, '#fff6c8');
    s.ell(25.5, 27, 3, 2.3, R.traje, .5, .1); s.line(27, 28, 32, 30, R.traje[3], 3); s.line(27, 29, 32, 31, R.traje[1]); s.ell(33.4, 30, 1.9, 1.9, R.goma);
    s.rect(34, 28, 4, 5, R.laton); s.rect(38, 27, 2, 7, R.laton[2]); s.rect(40, 28, 1, 5, '#fffbd8');
  }));

  // Costa: vecinos tranquilos
  S.caballito = frames(6, 22, 32, (s, f) => { const k = sin(f / 6 * TAU), C = R.naranja;
    for (let i = 0; i < 26; i++) { const a = i * .3, r = 5.4 - i * .17; s.ell(11 - cos(a) * r + 1.6, 23 + sin(a) * r * .9, 1.9 - i * .045, 1.9 - i * .045, C); }
    s.poly([[7, 12], [1, 14 + k], [2, 18 + k], [7, 19]], R.limon, .9, .4); s.ell(10, 16, 4.3, 6.4, C); s.ell(12.2, 16.6, 2, 4.6, C[4]); for (let y = 12; y < 22; y += 2) s.line(10, y, 13, y, C[2]);
    s.ell(11, 7, 4, 4, C); s.poly([[13, 6], [20, 8], [20, 10], [13, 10]], C, .8, .4); s.poly([[6, 6], [7, 1], [9, 3], [11, 0], [12, 4]], R.limon, .9, .4); s.ell(12.6, 6.4, 1.6, 1.8, '#fff'); s.rect(13, 6, 1, 2, '#2a1430'); s.put(11, 9, '#ff94a0'); });
  S.gaviota = frames(4, 22, 14, (s, f) => { const k = [-4, 0, 4, 0][f]; s.poly([[9, 7], [3, 7 + k], [0, 9 + k], [6, 10]], R.cal, .9, .5); s.ell(11, 8.5, 5, 2.4, R.cal); s.poly([[12, 7], [16, 6 + k], [13, 9]], R.cal, 1, .7); s.ell(16, 7, 2, 1.8, R.cal); s.rect(18, 7, 2, 1, '#ffb45c'); s.put(16, 6, '#2a1430'); s.line(0, 9 + k, 2, 8 + k, R.goma[1]); });
  S.barca = sculpt(70, 62, s => { s.rect(33, 4, 2, 44, R.madera); s.poly([[36, 6], [60, 40], [36, 42]], R.cal, .98, .5); s.poly([[31, 10], [31, 40], [14, 40]], R.naranja, .95, .45); s.poly([[36, 26], [51, 27], [55, 33], [36, 34]], R.rojo, .9, .5); s.poly([[35, 3], [44, 5], [35, 8]], R.rojo, .9, .6);
    s.poly([[4, 44], [66, 44], [58, 58], [14, 58]], R.cal, .9, .3); s.poly([[7, 50], [63, 50], [58, 58], [14, 58]], R.azulon, .8, .25); s.rect(3, 43, 65, 2, R.madera); s.ell(22, 47, 2, 2, R.madera[1]); s.ell(34, 47, 2, 2, R.madera[1]); });
  S.arbol = sculpt(64, 78, s => { s.poly([[29, 77], [31, 44], [35, 44], [39, 77]], R.madera, .9, .2, true); s.line(33, 56, 24, 46, R.madera[1], 2); s.line(35, 54, 44, 44, R.madera[1], 2);
    for (const [x, y, r] of [[18, 38, 14], [46, 36, 15], [32, 44, 14], [24, 24, 15], [42, 22, 14], [33, 13, 11]]) s.ell(x, y, r, r * .78, R.hoja); for (let i = 0; i < 46; i++) { const x = 8 + hash(i, 3) * 48, y = 8 + hash(i, 4) * 40; if (((x - 32) / 24) ** 2 + ((y - 27) / 20) ** 2 < 1) { s.put(x, y, R.hoja[4]); s.put(x + 1, y, R.hoja[3]); s.put(x, y + 2, R.hoja[1]); } } for (const [x, y] of [[16, 36], [27, 20], [44, 30], [38, 12], [50, 40], [30, 46]]) { s.ell(x, y, 1.9, 1.9, R.rosa); } });
  S.arbusto = [R.rosa, R.limon].map((p, v) => sculpt(34, 20, s => { for (const [x, y, r] of [[8, 14, 7], [25, 14, 8], [16, 10, 9]]) s.ell(x, y, r, r * .8, R.hoja); for (let i = 0; i < 9; i++) { const x = 5 + hash(i, v) * 24, y = 5 + hash(v, i + 4) * 10; s.ell(x, y, 1.5, 1.5, p[3]); s.put(x, y, '#fff'); } }));
  S.valla = sculpt(50, 16, s => { for (let x = 2; x < 50; x += 9) { s.rect(x, 2, 3, 14, R.cal); s.put(x + 1, 1, '#fff'); } s.rect(0, 5, 50, 2, R.cal[3]); s.rect(0, 10, 50, 2, R.cal[2]); });
  S.boya = sculpt(18, 26, s => { s.rect(8, 0, 2, 7, R.goma[2]); s.ell(9, 3, 3, 3, '#ffe9a0'); s.poly([[5, 8], [13, 8], [17, 20], [1, 20]], R.rojo, .95, .3, true); s.rect(3, 13, 13, 4, R.cal); s.ell(9, 21, 8, 4, R.rojo); });
  // Hojas de alga: [lado][curva]
  S.hoja = [1, -1].map(d => [-1, 0, 1].map(k => sculpt(18, 12, s => { for (let i = 0; i < 15; i++) { const u = i / 14, w = sin(Math.min(1, u * 1.15) * Math.PI) * 2.7 + .5, x = d > 0 ? 1 + i : 16 - i, y = 6 - sin(u * 2.4) * 2.6 + u * u * (3 + k * 3); for (let j = -w; j <= w; j++) s.put(x, y + j, R.hoja[j < -w * .3 ? 4 : j < w * .25 ? 3 : 2]); s.put(x, y, R.hoja[1]); } })));

  // Fauna
  S.sardina = frames(4, 13, 9, (s, f) => { const k = [0, 1, 0, -1][f]; s.poly([[4, 4.5], [0, 1 + k], [1, 4.5 + k], [0, 8 + k]], R.sardina, .6, .3); s.ell(7.5, 4.5, 4.4, 2.3, R.sardina); s.put(10, 4, '#120c24'); s.rect(5, 5, 4, 1, '#e6fff0'); }, null);
  S.medusa = frames(6, 26, 34, (s, f) => {
    const k = sin(f / 6 * TAU), w = 9.5 + k * 1.4, h = 8 - k;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 17 + (i % 2) * 3; j++) s.put(13 + (i - 2) * 3.4 * (1 - j * .012) + sin(j * .42 + i + f / 6 * TAU) * 1.7, 13 + j, R.medusa[j > 11 ? 1 : 2 + (i + (j >> 2)) % 2]);
    s.ell(13, 12, w, h, R.medusa, 0, .08); s.poly([[0, 14], [26, 14], [26, 22], [0, 22]], null); // borde ondulado
    for (let i = 0; i < 5; i++) { s.ell(13 + (i - 2) * w / 2.6, 14, 2.4, 2, R.medusa, 0, -.1); for (let j = 0; j < 16 + (i % 2) * 3; j++) s.put(13 + (i - 2) * 3.4 + sin(j * .42 + i + f / 6 * TAU) * 1.7, 16 + j * .95, R.medusa[j > 11 ? 1 : 2 + (i + (j >> 2)) % 2]); }
    s.ell(9.5, 8.5, 2.2, 1.3, '#fff0ee', -.4); s.ell(13, 11, 4, 2, R.medusa[1]); s.ell(13, 10.6, 3, 1.4, R.medusa[2]);
  }, null);
  S.barracuda = frames(4, 46, 18, (s, f) => {
    const k = [0, 2, 0, -2][f];
    s.poly([[9, 9], [1, 2 + k], [4, 9 + k], [1, 16 + k]], R.barra, .5, .2); s.poly([[15, 5], [20, 1], [24, 5]], R.barra, .5, .3); s.poly([[17, 13], [15, 17], [23, 13]], R.barra, .4, .2);
    s.ell(23, 9, 16, 4.2, R.barra); s.poly([[34, 6], [45, 9], [44, 11], [34, 12]], R.barra, .8, .5);
    s.line(35, 10, 44, 10, '#1c2a4e'); for (let x = 37; x < 44; x += 2) s.put(x, 11, '#ffffff');
    for (let x = 12; x < 32; x += 4) s.line(x, 6, x + 1, 8, R.barra[1]);
    s.ell(35.5, 7.5, 1.7, 1.7, '#ffe26a'); s.put(36, 7, '#120c24');
  });
  const puff = big => frames(4, 34, 34, (s, f) => {
    const r = big ? 12 : 7, k = [0, 1, 0, -1][f];
    if (big) for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; s.line(17 + cos(a) * 10, 17 + sin(a) * 10, 17 + cos(a) * 15.5, 17 + sin(a) * 15.5, i % 2 ? '#ffe08a' : '#b8743a'); }
    s.poly([[17 - r + 2, 17], [17 - r - 5, 13 + k], [17 - r - 4, 21 + k]], R.naranja); s.ell(17, 17, r, r * (big ? .96 : .82), R.globo); s.ell(17 + r * .1, 17 + r * .5, r * .72, r * .34, '#fff8d0');
    for (const [a, b] of [[-.4, -.4], [0, -.6], [-.6, 0], [-.1, -.15]]) s.ell(17 + a * r, 17 + b * r, 1.4, 1.1, R.globo[1]);
    s.ell(17 + r * .5, 17 - r * .22, 2.6, 2.6, '#ffffff'); s.rect(17 + r * .5, 16 - r * .22, 2, 2, '#120c24'); s.rect(17 + r * .85, 18 + r * .1, 2, 2, R.globo[0]);
    s.ell(16, 18 + r * .1, 2.4, 1.8 + k * .5, R.naranja);
  });
  S.globo = puff(false); S.globoG = puff(true);
  S.morenaCabeza = [0, 1].map(o => sculpt(24, 18, s => {
    s.ell(9, 8, 9, 5.5, R.morena); s.poly([[12, 3], [23, 6 - o * 2], [22, 9 - o], [12, 9]], R.morena, .9, .5); s.poly([[11, 9], [21, 10 + o * 3], [19, 12 + o * 3], [10, 13]], R.morena, .5, .2);
    if (o) for (let x = 14; x < 22; x += 2) { s.put(x, 8, '#fff'); s.put(x, 11 + (x - 12) * .22, '#fff'); } else s.line(13, 9, 21, 9, R.morena[0]);
    for (const [x, y] of [[4, 6], [7, 10], [10, 5], [3, 10]]) s.ell(x, y, 1.2, 1, R.morena[1]);
    s.ell(14.5, 5.5, 1.8, 1.8, '#ffd23f'); s.put(15, 5, '#120c24');
  }));
  S.morenaCuerpo = sculpt(12, 12, s => { s.ell(6, 6, 5, 5, R.morena); s.ell(4, 5, 1.3, 1, R.morena[1]); s.put(8, 8, R.morena[1]); }, null);
  S.anima = frames(6, 30, 36, (s, f) => {
    const p = f / 6 * TAU;
    for (let y = 14; y < 35; y++) { const w = 7 - (y - 14) * .16, o = sin(y * .4 + p) * (y - 12) * .11; for (let x = -w; x <= w; x++) if (y < 27 || sin(x * 1.4 + p) * 4 + 31 > y) s.put(15 + x + o, y, R.anima[x < -w * .4 ? 2 : x < w * .4 ? 1 : 0]); }
    s.ell(15, 11, 8, 8, R.anima); s.ell(15, 12, 5.6, 5, '#120c24'); s.ell(12.6, 12, 1.5, 2 + sin(p) * .4, '#d4f0ff'); s.ell(17.6, 12, 1.5, 2 + sin(p) * .4, '#d4f0ff');
    s.line(8, 18, 3, 23 + sin(p) * 2, R.anima[2], 2); s.line(22, 18, 27, 23 - sin(p) * 2, R.anima[1], 2);
  }, null);
  const angler = (w, h, ramp, open, f, q) => sculpt(w, h, s => {
    const k = [0, 1, 0, -1][f] * q, u = q;
    s.poly([[10 * u, 20 * u], [1, 12 * u + k], [4 * u, 20 * u + k], [1, 28 * u + k]], ramp, .6, .3);
    s.poly([[16 * u, 11 * u], [20 * u, 4 * u], [24 * u, 9 * u], [29 * u, 5 * u], [31 * u, 11 * u]], ramp, .6, .3);
    s.ell(23 * u, 20 * u, 15 * u, 11 * u, ramp); s.poly([[20 * u, 24 * u], [13 * u, 31 * u + k], [22 * u, 29 * u]], ramp, .6, .3);
    s.poly([[28 * u, 18 * u - open * 2 * u], [40 * u, 17 * u - open * 4 * u], [39 * u, 23 * u + open * 5 * u], [31 * u, 28 * u + open * 3 * u], [25 * u, 23 * u]], open ? '#3a0c30' : ramp[0]);
    s.poly([[27 * u, 25 * u], [40 * u, 22 * u + open * 5 * u], [38 * u, 27 * u + open * 5 * u], [29 * u, 31 * u + open * 3 * u]], ramp, .7, .3);
    for (let i = 0; i < 6; i++) { const x = (29 + i * 1.9) * u; s.poly([[x, 18 * u - open * (2 + i * .4) * u], [x + 1.7 * u, 18 * u - open * (2 + i * .4) * u], [x + .8 * u, 22 * u - open * i * .3 * u]], '#f4ffe0'); s.poly([[x, (25.5 - i * .4) * u + open * (2 + i * .5) * u], [x + 1.7 * u, (25.5 - i * .4) * u + open * (2 + i * .5) * u], [x + .8 * u, (21.5 - i * .3) * u + open * (2 + i * .5) * u]], '#d8e8c8'); }
    for (const [a, b, r] of [[14, 16, 1.4], [18, 24, 1.8], [21, 13, 1.2], [12, 21, 1]]) s.ell(a * u, b * u, r * u, r * u * .8, ramp[1]);
    s.ell(30 * u, 13.5 * u, 2.9 * u, 2.9 * u, q > 1 ? '#ffd23f' : '#c8f0ff'); s.ell(31 * u, 13.5 * u, 1.2 * u, (q > 1 ? 2.4 : 1.4) * u, '#120c24');
  });
  S.rape = [0, 1].map(o => [0, 1, 2, 3].map(f => angler(44, 38, R.rape, o, f, 1)));
  S.reina = [0, 1].map(o => [0, 1, 2, 3].map(f => angler(104, 92, R.reina, o, f, 2.45)));
  S.erizo = sculpt(20, 16, s => { for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; s.line(10, 13, 10 + cos(a) * 9.5, 13 + sin(a) * 11, R.erizo[i % 2 ? 3 : 2]); } s.ell(10, 13, 5.5, 5, R.erizo); });
  S.pulpo = frames(4, 44, 40, (s, f) => {
    for (let i = 0; i < 6; i++) { let x = 12 + i * 4, y = 27; for (let j = 0; j < 11; j++) { s.ell(x, y, 2.8 - j * .17, 2.4 - j * .13, R.pulpo, 0, -.05); x += (i - 2.5) * .55 + sin(j * .7 + f / 4 * TAU + i) * .6; y += 1 - j * .03; } }
    s.ell(22, 17, 12, 13, R.pulpo); s.ell(16, 10, 3, 2, '#ffd0ac', -.5);
    for (const x of [17.5, 27]) { s.ell(x, 20, 3.6, 4, '#ffffff'); s.ell(x + .6, 20.6, 1.8, 2.4, '#120c24'); s.put(x, 19, '#fff'); }
    s.line(20, 27, 24, 27, R.pulpo[0]); s.ell(22, 5, 11, 2.2, R.azulon); s.ell(22, 2.8, 7, 3, R.azulon); s.rect(21, 2, 3, 2, '#f6de6a');
  });

  // Recursos y objetos
  S.cobre = sculpt(20, 16, s => { s.ell(10, 12, 9, 5, R.piedra); for (const [x, y, r] of [[6, 9, 3], [12, 7, 3.6], [15, 11, 2.4]]) s.ell(x, y, r, r, R.cobre); s.put(11, 5, '#fff'); });
  S.perla = [0, 1].map(o => sculpt(22, 18, s => { s.ell(11, 14, 9, 3.6, R.morado); if (o) s.ell(11, 11.5, 3, 3, R.perla); s.ell(11, o ? 6 : 11, 9, o ? 4 : 5, R.morado); for (let i = -2; i < 3; i++) s.line(11 + i * 3, o ? 3 : 7, 11 + i * 3.6, o ? 8 : 13, R.morado[1]); if (o) s.ell(11, 11.5, 3, 3, R.perla); }));
  S.cristal = sculpt(20, 22, s => { s.poly([[2, 21], [1, 13], [4, 8], [8, 14], [9, 21]], R.lila, .8, .2, true); s.poly([[12, 21], [13, 12], [17, 9], [19, 14], [18, 21]], R.lila, .8, .2, true); s.poly([[6, 21], [6, 7], [10, 1], [14, 7], [14, 21]], R.lila, 1, .2, true); s.line(8, 7, 8, 18, '#fff'); });
  S.item = {
    cobre: sculpt(10, 10, s => { s.ell(5, 5, 4, 3.6, R.cobre); s.put(3, 3, '#fff'); }),
    perla: sculpt(10, 10, s => { s.ell(5, 5, 3.8, 3.8, R.perla); s.put(3, 3, '#fff'); }),
    cristal: sculpt(10, 12, s => s.poly([[5, 0], [9, 4], [8, 9], [5, 12], [2, 9], [1, 4]], R.lila, 1, .1, true)),
  };
  S.cofre = [0, 1].map(o => sculpt(24, 20, s => { s.rect(3, 10, 18, 9, R.madera); if (o) { s.poly([[3, 9], [5, 2], [19, 2], [21, 9]], R.madera, .4, .2); s.ell(12, 10, 7, 2, '#ffe26a'); } else s.poly([[2, 11], [4, 4], [20, 4], [22, 11]], R.madera, .9, .5); s.rect(2, 10, 20, 2, R.laton); s.rect(11, 10, 3, 4, '#ffe9a0'); }));
  S.botella = sculpt(12, 20, s => { s.rect(4, 2, 4, 4, R.madera); s.poly([[4, 5], [8, 5], [11, 10], [11, 18], [1, 18], [1, 10]], R.hoja, 1, .4, true); s.rect(4, 10, 5, 7, '#ffe6c0'); s.line(5, 12, 7, 12, '#945a44'); s.line(5, 14, 7, 14, '#945a44'); s.line(2, 10, 2, 15, '#e8ffe0'); });
  S.fragmento = ['#5ab4ff', '#ff5a50', '#be6aff', '#fff0a0'].map(c => { const q = [Px.mixh(c, '#120c40', .6), Px.mixh(c, '#120c40', .25), c, Px.mixh(c, '#ffffff', .5), '#ffffff']; return sculpt(20, 24, s => { s.poly([[10, 0], [19, 8], [15, 22], [6, 23], [1, 9]], q, 1, .1, true); s.poly([[10, 1], [10, 22], [6, 22], [2, 9]], q, 1, .6, true); s.line(10, 2, 10, 20, '#fff'); s.line(3, 9, 17, 8, q[3]); }); });
  S.campana = [0, 1].map(o => sculpt(38, 46, s => {
    s.rect(18, 0, 2, 8, R.goma[2]); s.ell(19, 19, 15, 15, R.laton); s.rect(4, 19, 30, 16, R.laton); s.rect(2, 34, 34, 4, R.laton); s.rect(3, 23, 32, 1, R.laton[1]);
    s.ell(19, 21, 7, 7, R.goma[0]); s.ell(19, 21, 5.6, 5.6, o ? '#fff0a0' : R.cristal[0]); if (o) s.ell(17, 19, 2, 2, '#fff'); s.line(14, 21, 24, 21, R.goma[1]); s.line(19, 16, 19, 26, R.goma[1]);
    for (let x = 6; x < 34; x += 6) s.put(x, 36, '#ffe9a0'); s.rect(6, 38, 3, 7, R.goma); s.rect(29, 38, 3, 7, R.goma);
  }));
  S.burbujero = sculpt(20, 10, s => { s.ell(10, 9, 9, 5, R.piedra); s.ell(10, 5, 4, 1.8, '#120c24'); });
  S.burbuja = [
    sculpt(3, 3, s => { s.put(1, 0, '#a8eef0'); s.put(0, 1, '#a8eef0'); s.put(2, 1, '#5fb4cc'); s.put(1, 2, '#5fb4cc'); s.put(1, 1, '#e8ffff'); }, null),
    sculpt(5, 5, s => { for (const [x, y] of [[1, 0], [2, 0], [3, 0], [0, 1], [0, 2], [0, 3]]) s.put(x, y, '#c8fbf8'); for (const [x, y] of [[4, 1], [4, 2], [4, 3], [1, 4], [2, 4], [3, 4]]) s.put(x, y, '#5fb4cc'); s.put(1, 1, '#ffffff'); }, null),
    ...[5, 9].map(r => sculpt(r * 2 + 2, r * 2 + 2, s => { const c = r + .5; for (let a = 0; a < TAU; a += .04) { const l = -cos(a) * .5 - sin(a) * .8; s.put(c + cos(a) * r, c + sin(a) * r, l > .35 ? '#e8ffff' : l > -.4 ? '#8ce0e4' : '#4a9cbc'); if (r > 6 && l < -.45) s.put(c + cos(a) * (r - 1.2), c + sin(a) * (r - 1.2), '#6cc4d4'); }
      s.ell(c - r * .36, c - r * .42, r * .2 + .6, r * .13 + .6, '#ffffff', -.7); s.put(c + r * .5, c + r * .45, '#c8fbf8'); }, null)),
  ];
  S.pedestal = sculpt(48, 16, s => { s.rect(0, 0, 48, 4, R.piedra); s.rect(3, 4, 42, 12, R.piedra.slice(0, 4)); for (let x = 7; x < 44; x += 8) s.rect(x, 6, 4, 7, R.piedra[1]); });

  // Plantas y adornos: 8 variantes cada uno
  const pal = [R.rosa, R.naranja, R.morado, R.limon, R.azulon, R.rojo, R.pulpo, R.hoja];
  S.coral = pal.map((p, v) => sculpt(34, 32, s => {
    if (v % 4 === 0) { // ramificado
      const br = (x, y, a, l, d) => { const X = x + cos(a) * l, Y = y + sin(a) * l; s.line(x, y, X, Y, p[Math.min(4, 1 + d)], d < 2 ? 3 : 2); if (d < 3) { br(X, Y, a - .5 - hash(v, d) * .2, l * .76, d + 1); br(X, Y, a + .45 + hash(d, v) * .2, l * .74, d + 1); } else s.ell(X, Y, 1.6, 1.6, p[4]); };
      br(17, 31, -1.57, 9, 0);
    } else if (v % 4 === 1) { // esponjas tubo
      for (const [x, h, w] of [[9, 14, 4], [24, 17, 4], [16, 24, 5]]) { s.rect(x - w, 32 - h, w * 2, h, p); s.ell(x, 32 - h, w, 2.2, p[4]); s.ell(x, 32 - h, w - 1.6, 1.2, p[0]); }
    } else if (v % 4 === 2) { // cerebro
      s.ell(17, 27, 15, 13, p); for (let a = 0; a < 5; a++) for (let x = 5; x < 30; x++) { const y = 18 + a * 3.4 + sin(x * .8 + a * 2) * 1.3; if (((x - 17) / 14) ** 2 + ((y - 27) / 12) ** 2 < 1) s.put(x, y, p[1]); }
    } else { // abanico
      const top = a => 23 + sin(a * 9 + v) * 2.2 + cos(a * 23) * 1.2; for (let a = -2.75; a < -.4; a += .012) for (let r = 3; r < top(a); r += .7) s.put(17 + cos(a) * r * .66, 31 + sin(a) * r, p[r > top(a) - 2.5 ? 4 : a < -1.75 ? 3 : a < -1.2 ? 2 : 1]);
      for (let i = 0; i < 0; i++) { const a = -2.7 + i * .185; for (let r = 4; r < 25 + hash(i, v) * 5; r++) s.put(17 + cos(a + sin(r * .3) * .05) * r * .65, 31 + sin(a) * r, p[r > 22 ? 4 : r > 12 ? 3 : 2]); }
      for (let i = 0; i < 9; i++) { const a = -2.6 + i * .26; for (let r = 4; r < 19; r++) s.put(17 + cos(a + sin(r * .4 + i) * .04) * r * .66, 31 + sin(a) * r, p[i < 4 ? 2 : 0]); } s.rect(16, 27, 3, 5, p[1]);
    }
  }));
  S.hierba = pal.map((_, v) => [0, 1, 2, 3].map(f => sculpt(18, 16, s => { const p = [R.hoja, R.hoja, R.limon, R.rosa][v % 4]; for (let i = 0; i < 6; i++) { const h = 6 + hash(i, v) * 9; for (let j = 0; j < h; j++) s.put(2 + i * 2.7 + sin(f / 4 * TAU + i + j * .2) * j * .16, 15 - j, p[Math.min(4, 1 + (j / h * 3.6 | 0))]); } }, null)));
  S.columna = [0, 1, 2, 3].map(v => { const h = [48, 34, 44, 26][v]; return sculpt(24, h, s => { s.rect(5, 5, 14, h - 10, R.piedra); for (let x = 7; x < 18; x += 3) s.rect(x, 7, 1, h - 13, R.piedra[1]); s.rect(2, h - 5, 20, 5, R.piedra); if (v % 2) s.poly([[0, 0], [24, 0], [24, 7], [16, 4], [10, 10], [5, 6], [0, 9]], null); else { s.rect(2, 0, 20, 5, R.piedra); s.rect(3, 5, 18, 2, R.piedra[1]); } }); });
  S.vasija = [R.teja, R.azulon, R.laton, R.teja].map((p, v) => sculpt(16, 18, s => { s.ell(8, 11, 6, 6, p); s.rect(5, 2, 6, 5, p); s.rect(4, 1, 8, 2, p); s.rect(3, 10, 10, 1, p[4]); s.rect(3, 12, 10, 1, p[0]); if (v === 3) s.poly([[0, 0], [16, 0], [10, 7]], null); }));
  S.estatua = sculpt(30, 46, s => { s.rect(4, 38, 22, 8, R.piedra); s.poly([[9, 38], [11, 18], [19, 18], [22, 38]], R.piedra, .9, .2, true); s.ell(15, 11, 5, 6, R.piedra); s.ell(15, 7.5, 5.8, 4, R.piedra); s.rect(11, 10, 8, 1, R.piedra[1]); s.line(19, 20, 25, 13, R.piedra[3], 3); s.ell(26, 10, 3, 3, R.laton); s.put(13, 12, R.piedra[0]); s.put(17, 12, R.piedra[0]); for (let x = 12; x < 21; x += 3) s.line(x, 24, x - 1, 37, R.piedra[1]); });
  S.seta = pal.map((_, v) => { const p = [R.azulon, R.lila, R.rosa, R.sardina][v % 4]; return sculpt(22, 24, s => { const big = 5 + v % 3; s.rect(10, 10, 2, 14, p[2]); s.ell(11, 10, big + 3, big, p); s.poly([[0, 11], [22, 11], [22, 17], [12, 17], [12, 11], [10, 11], [10, 17], [0, 17]], null); s.ell(8, 7, 1.4, 1, '#fff'); s.rect(4, 16, 1, 8, p[1]); s.ell(4.5, 16, 3, 2, p); s.rect(17, 18, 1, 6, p[1]); s.ell(17.5, 18, 3, 2, p); }); });
  S.tubo = [0, 1, 2, 3].map(v => sculpt(24, 26, s => { for (let i = 0; i < 5; i++) { const h = 8 + hash(i, v) * 13, x = 3 + i * 4; s.rect(x, 26 - h, 3, h, R.cal); s.ell(x + 1.5, 25 - h, 2.6, 3, R.rojo); } }));

  // Faro (dos piezas) y nube
  S.faro = sculpt(92, 134, s => {
    const base = 133;
    s.rect(50, 100, 38, 33, R.cal); s.poly([[45, 101], [54, 86], [86, 86], [92, 101]], R.teja, .95, .35); for (let x = 48; x < 90; x += 4) s.line(x + 3, 88, x, 100, R.teja[1]);
    s.rect(60, 112, 9, 21, R.azulon); s.rect(60, 112, 9, 1, R.goma[0]); s.put(67, 123, '#ffe9a0'); s.rect(75, 110, 8, 9, R.goma[0]); s.rect(76, 111, 6, 7, '#ffd76a'); s.line(79, 111, 79, 117, R.goma[1]); s.rect(74, 119, 10, 2, R.madera);
    s.rect(78, 78, 5, 10, R.rojo);
    for (let y = 34; y < base; y++) { const t = (y - 34) / 99, w = 10 + t * 9, stripe = (y - 34) % 40 >= 20; for (let x = -w; x < w; x++) { const l = .82 - (x + w) / (2 * w) * .72; const p = stripe ? R.rojo : R.cal; s.put(27 + x, y, p[Math.max(0, Math.min(4, Math.floor(l * 5 + Px.bay(x + 40 | 0, y) * .8)))]); } }
    for (const y of [48, 84]) { s.rect(25, y, 5, 8, R.goma[0]); s.rect(26, y + 1, 3, 6, '#ffb45c'); }
    s.rect(22, 116, 10, 17, R.goma[0]); s.rect(23, 117, 8, 16, R.madera); s.put(29, 125, '#ffe9a0');
    s.rect(13, 31, 28, 4, R.goma); for (let x = 13; x < 42; x += 4) s.rect(x, 25, 1, 6, R.goma[2]); s.rect(13, 25, 28, 1, R.goma[3]);
    s.rect(19, 14, 16, 17, '#24304e'); s.rect(21, 15, 12, 15, '#3f6288'); s.rect(23, 15, 1, 15, '#24304e'); s.rect(30, 15, 1, 15, '#24304e'); s.line(21, 25, 28, 16, '#74a5bd');
    s.ell(27, 14, 11, 9, R.rojo); s.poly([[14, 14], [40, 14], [40, 25], [14, 25]], '#3f6288'); s.poly([[14, 14], [19, 14], [19, 25], [14, 25]], null); s.poly([[35, 14], [41, 14], [41, 25], [35, 25]], null);
    for (const x of [19, 23, 30, 34]) s.rect(x, 14, 1, 17, '#24304e'); s.rect(16, 13, 23, 2, R.goma); s.rect(26, 1, 2, 5, R.laton); s.ell(27, 1.5, 1.5, 1.5, '#ffe9a0');
  });
  S.puesto = sculpt(76, 58, s => { // taller de Octavio
    for (const x of [4, 69]) s.rect(x, 12, 4, 46, R.madera); s.rect(2, 40, 72, 5, R.madera); s.rect(6, 45, 64, 13, R.madera.slice(0, 3));
    for (let i = 0; i < 9; i++) s.poly([[i * 8.4, 14], [6 + i * 7.2, 2], [6 + (i + 1) * 7.2, 2], [(i + 1) * 8.4, 14], [(i + .5) * 8.4, 19]], i % 2 ? R.cal : R.rojo, .9, .4);
    s.ell(14, 37, 4, 4, R.laton); s.rect(58, 32, 7, 8, R.tanque); s.rect(52, 36, 4, 4, R.cobre);
  });
  S.nube = [0, 1, 2].map(v => sculpt(110, 30, s => { for (let i = 0; i < 9; i++) s.ell(14 + i * 10.4, 22 - sin(i / 8 * Math.PI) * (8 + hash(i, v) * 6), 13, 6 + hash(v, i) * 5, ['#6a3a78', '#a4507e', '#e07a80', '#ffb48c', '#ffe0ac'], 0, .05); s.poly([[0, 24], [110, 24], [110, 30], [0, 30]], null); }, null));
  S.corazon = [0, 1].map(o => sculpt(13, 12, s => { const p = o ? R.traje : R.goma; s.ell(4, 4.5, 3, 3, p); s.ell(9, 4.5, 3, 3, p); s.poly([[1, 5], [12, 5], [6.5, 11.5]], p, .6, .2); if (o) s.put(3, 3, '#fff'); }));
  S.arpon = sculpt(16, 5, s => { s.rect(0, 2, 11, 1, R.plata[2]); s.poly([[9, 0], [16, 2.5], [9, 5]], R.plata, 1, .5); }, null);
  S.saco = sculpt(16, 18, s => { s.ell(8, 11, 7, 6.5, R.madera); s.rect(5, 2, 6, 4, R.madera); s.rect(4, 5, 8, 1, '#ffe9a0'); });
  globalThis.Sprites = S;
})();
