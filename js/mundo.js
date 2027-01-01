// El mapa, escrito a mano sala por sala. Unidad de sala: 32x18 casillas.
(function (root) {
  const UW = 32, UH = 18, CO = 8, RO = 6, W = UW * CO, H = UH * RO;
  const Z = ['primavera', 'verano', 'otono', 'invierno', 'corazon'];
  function build() {
    const m = new Uint8Array(W * H).fill(1), rooms = [], ents = [], I = (x, y) => y * W + x;
    const set = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < H) m[I(x, y)] = v; };
    function room(id, ux, uy, uw, uh, z, name, fn) {
      const X = ux * UW, Y = uy * UH, w = uw * UW, h = uh * UH; rooms.push({ id, ux, uy, uw, uh, z: Z.indexOf(z), name, x: X, y: Y, w, h });
      const rect = (x, y, a, b, v) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) set(X + x + i, Y + y + j, v); };
      rect(2, 2, w - 4, h - 4, 0);
      fn({ w, h, f: (x, y, a, b) => rect(x, y, a, b, 1), b: (x, y, a, b) => rect(x, y, a, b, 6), c: (x, y, a, b) => rect(x, y, a, b, 0), p: (x, y, a) => rect(x, y, a, 1, 2), s: (x, y, a, b = 1) => rect(x, y, a, b, 3), t: rect,
        pit: (x, a) => { rect(x, h - 2, a, 1, 3); }, bounce: (x, y, a = 2) => rect(x, y, a, 1, 8), e: (t, x, y, o) => ents.push({ t, x: X + x, y: Y + y, room: id, ...o }) });
    }
    const hl = (X, fy, v = 0, hh = 4) => { for (let y = fy - hh + 1; y <= fy; y++) for (let x = X - 2; x < X + 2; x++) set(x, y, v && x === X ? v : 0); }; // paso lateral
    const vl = (x, Y, kind = 'tabla') => { for (let y = Y - 2; y < Y + 2; y++) for (let i = 0; i < 4; i++) set(x + i, y, 0); if (kind === 'tabla') for (let i = 0; i < 4; i++) { set(x + i, Y - 2, 2); set(x + i, Y + 1, 2); } else if (kind) for (let i = 0; i < 4; i++) set(x + i, Y - 2, kind); };

    // ---------- Primavera
    room('claro', 0, 3, 1, 1, 'primavera', 'Claro del Despertar', r => {
      r.f(2, 2, 6, 3); r.f(22, 2, 8, 3); r.f(14, 14, 7, 2); r.f(17, 13, 3, 1); r.f(2, 13, 2, 3);
      r.e('altar', 8, 15, { id: 0 }); r.e('cartel', 12, 15, { k: 'salto' }); r.e('cartel', 25, 15, { k: 'ataque' }); r.e('recuerdo', 3, 12, { i: 0 });
    });
    room('sendero', 1, 3, 2, 1, 'primavera', 'Sendero de Brotes', r => {
      r.f(8, 14, 9, 2); r.f(11, 13, 5, 1); r.pit(20, 4); r.f(26, 13, 4, 3); r.f(30, 11, 8, 5); r.f(10, 2, 9, 3); r.f(30, 2, 7, 2); r.p(40, 10, 4); r.p(45, 7, 4); r.p(50, 4, 4); r.pit(40, 5); r.f(56, 14, 6, 2);
      r.f(20, 7, 5, 2); r.e('corazon', 22, 6, { i: 0 }); r.e('babosa', 13, 12); r.e('babosa', 34, 10); r.e('abejorro', 27, 7); r.e('abejorro', 48, 9); r.e('babosa', 54, 15); r.e('cartel', 47, 15, { k: 'curar' });
    });
    vl(32 + 52, 54);
    room('copas', 1, 2, 2, 1, 'primavera', 'Copas en Flor', r => {
      r.pit(38, 7); r.p(40, 13, 3); r.f(28, 13, 7, 3); r.f(20, 12, 5, 4); r.f(12, 14, 5, 2); r.f(22, 2, 9, 4); r.f(44, 2, 6, 3); r.p(47, 11, 4); r.p(56, 12, 4); r.p(26, 8, 4); r.p(6, 11, 4);
      r.e('babosa', 31, 12); r.e('abejorro', 41, 8); r.e('abejorro', 18, 8); r.e('babosa', 14, 13); r.e('babosa', 58, 15); r.e('recuerdo', 27, 7, { i: 1 });
    });
    room('nido', 0, 2, 1, 1, 'primavera', 'Nido del Ciervo', r => { r.f(2, 2, 4, 2); r.f(25, 2, 5, 2); r.p(7, 12, 4); r.p(21, 12, 4); r.e('jefe', 9, 15, { k: 'ciervo', ab: 'doble' }); });
    vl(3, 54); hl(32, 51); hl(32, 69); hl(96, 69); hl(96, 51);

    // ---------- Tronco Hueco
    room('tronco', 3, 2, 2, 2, 'corazon', 'Tronco Hueco', r => {
      r.f(2, 16, 12, 2); r.f(46, 29, 3, 5); r.f(36, 30, 8, 4); r.c(37, 31, 6, 3); r.t(36, 31, 1, 3, 4); r.t(43, 31, 1, 3, 4); r.f(50, 16, 12, 2);
      r.p(17, 29, 5); r.p(25, 25, 5); r.p(17, 21, 4); r.p(34, 21, 5); r.p(42, 18, 5); r.p(28, 15, 8); r.f(27, 2, 3, 9); r.f(34, 2, 3, 9); r.f(2, 2, 10, 5); r.f(52, 2, 10, 5);
      r.e('altar', 12, 33, { id: 1 }); r.e('abuela', 27, 33); r.e('recuerdo', 58, 15, { i: 2 }); r.e('savia', 5, 15, { i: 0 });
    });
    vl(96 + 38, 72, 0); hl(160, 69); hl(160, 51, 4);

    // ---------- Verano
    room('puerta', 5, 3, 1, 1, 'verano', 'Puerta Dorada', r => { r.b(12, 11, 7, 5); r.b(19, 14, 4, 2); r.b(9, 2, 3, 4); r.b(20, 2, 3, 4); r.e('altar', 6, 15, { id: 2 }); r.e('escarabajo', 25, 15); r.e('cactus', 15, 10); });
    hl(192, 69);
    room('dunas', 6, 3, 2, 1, 'verano', 'Dunas Colgantes', r => {
      r.pit(9, 7); r.b(16, 12, 4, 4); r.pit(20, 6); r.b(26, 10, 4, 6); r.pit(30, 7); r.p(32, 13, 3); r.b(37, 12, 6, 4); r.f(8, 2, 10, 2); r.f(30, 2, 14, 3); r.p(47, 11, 4); r.p(53, 6, 5); r.b(43, 14, 3, 2);
      r.e('abejorro', 13, 9, { k: 1 }); r.e('cactus', 28, 9); r.e('escarabajo', 40, 11); r.e('escarabajo', 52, 15); r.e('cactus', 60, 15); r.e('recuerdo', 60, 15, { i: 3 });
    });
    vl(192 + 57, 54);
    room('templo', 6, 2, 2, 1, 'verano', 'Templo del Mediodía', r => {
      r.b(47, 12, 4, 4); r.b(40, 8, 4, 8); r.b(44, 15, 3, 1); r.pit(31, 9); r.p(34, 12, 3); r.b(25, 11, 6, 5); r.b(12, 13, 7, 3); r.b(20, 2, 3, 6); r.b(36, 2, 3, 3); r.b(54, 2, 8, 3); r.p(51, 7, 3); r.b(8, 2, 5, 5);
      r.e('escarabajo', 28, 10); r.e('cactus', 42, 7); r.e('abejorro', 35, 6, { k: 1 }); r.e('escarabajo', 15, 12); r.e('cactus', 21, 15); r.e('corazon', 9, 15, { i: 1 });
    });
    room('sol', 5, 2, 1, 1, 'verano', 'Cámara del Sol', r => { r.b(2, 2, 3, 3); r.b(27, 2, 3, 3); r.p(8, 11, 4); r.p(20, 11, 4); r.e('jefe', 22, 15, { k: 'escarabajo', ab: 'impulso' }); });
    hl(192, 51);

    // ---------- Otoño
    room('pozo', 3, 4, 2, 1, 'otono', 'Pozo de Hojas', r => {
      r.f(35, 2, 3, 9); r.f(42, 2, 3, 9); r.pit(7, 12); r.f(20, 13, 6, 3); r.p(46, 12, 4); r.f(8, 2, 12, 4); r.p(23, 8, 4);
      r.e('altar', 31, 15, { id: 3 }); r.e('seta', 23, 12); r.e('murcielago', 13, 6); r.e('murcielago', 48, 3); r.e('recuerdo', 24, 7, { i: 4 });
    });
    vl(96 + 52, 90, 9); hl(96, 87); hl(160, 87, 4);
    room('setas', 1, 4, 2, 1, 'otono', 'Bosque de Setas', r => {
      r.pit(48, 10); r.bounce(52, 15, 2); r.f(42, 12, 6, 4); r.f(36, 8, 4, 8); r.pit(23, 13); r.p(28, 11, 3); r.f(14, 13, 9, 3); r.f(50, 2, 9, 3); r.f(16, 2, 10, 4); r.bounce(40, 15, 2); r.bounce(33, 15, 2); r.f(30, 2, 3, 3);
      r.e('seta', 45, 11); r.e('murcielago', 53, 5); r.e('seta', 18, 12); r.e('murcielago', 27, 5); r.e('seta', 8, 15); r.e('savia', 38, 7, { i: 1 });
    });
    hl(32, 87);
    room('ambar', 0, 4, 1, 2, 'otono', 'Gruta Ámbar', r => {
      r.f(14, 16, 16, 3); r.p(8, 19, 5); r.f(2, 23, 9, 3); r.p(14, 26, 5); r.f(21, 24, 9, 3); r.pit(2, 10); r.f(12, 31, 5, 3); r.f(2, 2, 8, 3); r.p(4, 11, 4); r.f(2, 8, 2, 2);
      r.e('seta', 20, 15); r.e('murcielago', 12, 8); r.e('seta', 6, 22); r.e('murcielago', 20, 27); r.e('seta', 25, 23); r.e('corazon', 3, 7, { i: 2 }); r.e('recuerdo', 27, 23, { i: 5 });
    });
    hl(32, 105);
    room('lago', 1, 5, 2, 1, 'otono', 'Lago de Resina', r => {
      r.pit(8, 12); r.p(13, 13, 2); r.f(20, 13, 4, 3); r.pit(24, 11); r.f(35, 12, 4, 4); r.pit(39, 12); r.bounce(44, 15, 2); r.f(51, 14, 5, 2); r.f(12, 2, 8, 4); r.f(34, 2, 6, 3);
      r.e('murcielago', 17, 7); r.e('murcielago', 30, 4); r.e('seta', 22, 12); r.e('seta', 53, 13); r.e('murcielago', 46, 4); r.e('altar', 59, 15, { id: 4 });
    });
    hl(96, 105);
    room('salon', 3, 5, 2, 1, 'otono', 'Salón de la Madre Seta', r => { r.f(47, 2, 5, 8); r.f(56, 2, 6, 8); r.p(10, 12, 5); r.p(24, 10, 6); r.p(38, 12, 5); r.e('jefe', 30, 15, { k: 'madre', ab: 'garra' }); });
    room('minas', 5, 4, 3, 1, 'verano', 'Minas del Alba', r => {
      r.b(10, 13, 6, 3); r.pit(18, 11); r.p(22, 12, 3); r.b(31, 9, 4, 7); r.b(42, 2, 3, 10); r.pit(46, 12); r.b(58, 7, 4, 9); r.p(68, 12, 5); r.p(76, 8, 5); r.b(84, 10, 10, 2); r.t(84, 12, 1, 4, 5); r.f(20, 2, 8, 3); r.p(48, 11, 3);
      r.e('escarabajo', 13, 12); r.e('cactus', 33, 8); r.e('escarabajo', 40, 15); r.e('abejorro', 52, 7, { k: 1 }); r.e('escarabajo', 70, 15); r.e('cactus', 80, 15); r.e('corazon', 90, 15, { i: 3 }); r.e('recuerdo', 90, 9, { i: 6 });
    });

    // ---------- Invierno
    room('ascenso', 3, 0, 2, 2, 'invierno', 'Ascenso Helado', r => {
      r.f(2, 16, 14, 3); r.f(22, 20, 4, 9); r.f(36, 16, 4, 9); r.f(44, 24, 5, 4); r.f(18, 8, 4, 6); r.p(28, 20, 4); r.p(24, 13, 6); r.f(50, 12, 12, 3); r.p(8, 29, 5); r.p(42, 12, 4);
      r.e('altar', 42, 33, { id: 5 }); r.e('lobo', 14, 33); r.e('copo', 31, 12); r.e('lobo', 54, 11); r.e('copo', 48, 20); r.e('corazon', 59, 11, { i: 4 }); r.e('recuerdo', 20, 7, { i: 7 });
    });
    vl(96 + 30, 36); hl(96, 33); hl(96, 15, 10); hl(160, 33, 5);
    room('puente', 1, 1, 2, 1, 'invierno', 'Puente del Viento', r => {
      r.pit(46, 11); r.f(41, 6, 4, 10); r.f(30, 2, 4, 9); r.pit(30, 11); r.p(34, 13, 3); r.f(25, 7, 4, 9); r.pit(14, 11); r.f(18, 2, 3, 8); r.p(51, 12, 2);
      r.e('copo', 50, 6); r.e('lobo', 38, 2); r.e('copo', 20, 12); r.e('lobo', 8, 15); r.e('copo', 36, 7);
    });
    hl(32, 33);
    room('chimenea', 0, 0, 1, 2, 'invierno', 'Chimenea de Hielo', r => {
      r.f(8, 2, 3, 26); r.f(17, 6, 3, 24); r.f(20, 16, 10, 2); r.t(11, 22, 1, 3, 3); r.t(16, 13, 1, 3, 3); r.p(4, 24, 3); r.p(3, 17, 3); r.p(4, 10, 3);
      r.e('lobo', 25, 33); r.e('copo', 14, 18); r.e('savia', 4, 9, { i: 2 }); r.e('altar', 25, 15, { id: 6 });
    });
    hl(32, 15);
    room('mirador', 1, 0, 2, 1, 'invierno', 'Mirador del Búho', r => { r.f(2, 2, 8, 2); r.f(54, 2, 8, 2); r.p(12, 12, 6); r.p(29, 10, 6); r.p(46, 12, 6); r.e('jefe', 32, 9, { k: 'buho', ab: 'canto' }); });
    room('galeria', 5, 1, 3, 1, 'corazon', 'Galería de Cristal', r => {
      r.pit(10, 11); r.f(21, 10, 4, 6); r.f(25, 2, 2, 5); r.t(40, 2, 2, 14, 5); r.f(40, 2, 2, 9); r.pit(30, 9); r.pit(50, 13); r.p(55, 12, 3); r.f(63, 7, 4, 9); r.f(74, 2, 3, 11); r.f(87, 2, 2, 10); r.f(81, 2, 2, 10);
      r.e('lobo', 27, 15); r.e('copo', 15, 7); r.e('seta', 46, 15); r.e('cactus', 65, 6); r.e('copo', 56, 6); r.e('escarabajo', 70, 15); r.e('altar', 79, 15, { id: 7 });
    });
    vl(160 + 83, 18, 0);
    room('umbral', 7, 0, 1, 1, 'corazon', 'Umbral de la Corona', r => { r.p(19, 16, 4); r.f(24, 12, 6, 4); r.e('recuerdo', 27, 11, { i: 8 }); });
    for (let i = 0; i < 4; i++) set(160 + 83 + i, 16, 2);
    hl(224, 15);
    room('corona', 5, 0, 2, 1, 'corazon', 'La Corona Marchita', r => { r.p(10, 12, 6); r.p(29, 9, 6); r.p(48, 12, 6); r.e('jefe', 24, 9, { k: 'marchita', ab: 'fin' }); });
    return { W, H, UW, UH, CO, RO, m, rooms, ents, start: { x: 6, y: 69 }, roomAt: (tx, ty) => rooms.find(r => tx >= r.x && ty >= r.y && tx < r.x + r.w && ty < r.y + r.h) };
  }
  const api = { build, W, H, UW, UH, CO, RO, Z }; if (typeof module !== 'undefined') module.exports = api; else root.Mundo = api;
})(globalThis);
