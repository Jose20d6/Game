// El mapa, escrito a mano sala por sala. Unidad de sala: 32x18 casillas.
(function (root) {
  const UW = 32, UH = 18, CO = 12, RO = 8, OX = 64, OY = 18, W = UW * CO, H = UH * RO;
  const Z = ['primavera', 'verano', 'otono', 'invierno', 'corazon'];
  function build() {
    const m = new Uint8Array(W * H).fill(1), rooms = [], ents = [], I = (x, y) => y * W + x;
    const raw = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < H) m[I(x, y)] = v; }, set = (x, y, v) => raw(x + OX, y + OY, v); // las coordenadas de abajo son las del mapa original
    function room(id, ux, uy, uw, uh, z, name, fn) {
      const X = ux * UW, Y = uy * UH, w = uw * UW, h = uh * UH; rooms.push({ id, uw, uh, z: Z.indexOf(z), name, x: X + OX, y: Y + OY, w, h });
      const rect = (x, y, a, b, v) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) set(X + x + i, Y + y + j, v); };
      rect(2, 2, w - 4, h - 4, 0);
      fn({ w, h, f: (x, y, a, b) => rect(x, y, a, b, 1), b: (x, y, a, b) => rect(x, y, a, b, 6), c: (x, y, a, b) => rect(x, y, a, b, 0), p: (x, y, a) => rect(x, y, a, 1, 2), s: (x, y, a, b = 1) => rect(x, y, a, b, 3), t: rect,
        pit: (x, a) => { rect(x, h - 2, a, 1, 3); }, bounce: (x, y, a = 2) => rect(x, y, a, 1, 8), e: (t, x, y, o) => ents.push({ t, x: X + x + OX, y: Y + y + OY, room: id, ...o }) });
    }
    const hl = (X, fy, v = 0, hh = 4) => { for (let y = fy - hh + 1; y <= fy; y++) for (let x = X - 2; x < X + 2; x++) set(x, y, v && x === X ? v : 0); }; // paso lateral
    const vl = (x, Y, kind = 'tabla') => { for (let y = Y - 2; y < Y + 2; y++) for (let i = 0; i < 4; i++) set(x + i, y, 0); if (kind === 'tabla') for (let i = 0; i < 4; i++) { set(x + i, Y - 2, 2); set(x + i, Y + 1, 2); } else if (kind) for (let i = 0; i < 4; i++) set(x + i, Y - 2, kind); };

    // ---------- Primavera
    room('claro', 0, 3, 1, 1, 'primavera', 'Claro del Despertar', r => {
      r.f(2, 2, 6, 3); r.f(22, 2, 8, 3); r.f(14, 14, 7, 2); r.f(17, 13, 3, 1); r.f(2, 13, 2, 3);
      r.e('altar', 8, 15, { id: 0 }); r.e('cartel', 12, 15, { k: 'salto' }); r.e('cartel', 25, 15, { k: 'ataque' }); r.e('recuerdo', 3, 12, { i: 0 });
    });
    room('sendero', 1, 3, 2, 1, 'primavera', 'Sendero de Brotes', r => {
      r.f(8, 14, 9, 2); r.f(11, 13, 5, 1); r.pit(20, 4); r.f(26, 13, 4, 3); r.f(30, 11, 8, 5); r.f(10, 2, 9, 3); r.f(30, 2, 7, 2); r.p(40, 10, 4); r.p(45, 7, 4); r.p(50, 4, 4); r.pit(40, 5); r.f(56, 14, 6, 2); r.c(32, 13, 4, 3); r.t(36, 13, 2, 3, 11); r.e('recuerdo', 33, 15, { i: 9, s: 1 });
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
      r.b(47, 12, 4, 4); r.b(40, 8, 4, 8); r.b(44, 15, 3, 1); r.pit(31, 9); r.p(34, 12, 3); r.b(25, 11, 6, 5); r.b(12, 13, 7, 3); r.b(20, 2, 3, 6); r.b(36, 2, 3, 3); r.b(54, 2, 8, 3); r.p(51, 7, 3); r.b(8, 2, 5, 5); r.c(26, 13, 4, 3); r.t(25, 13, 1, 3, 11); r.e('savia', 28, 15, { i: 3, s: 1 });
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
      r.pit(48, 10); r.bounce(52, 15, 2); r.f(42, 12, 6, 4); r.f(36, 8, 4, 8); r.pit(23, 13); r.p(28, 11, 3); r.f(14, 13, 9, 3); r.f(50, 2, 9, 3); r.f(16, 2, 10, 4); r.bounce(40, 15, 2); r.bounce(33, 15, 2); r.f(30, 2, 3, 3); r.c(37, 13, 2, 3); r.t(39, 13, 1, 3, 11); r.e('recuerdo', 37, 15, { i: 10, s: 1 });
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
      r.b(10, 13, 6, 3); r.pit(18, 11); r.p(22, 12, 3); r.b(31, 9, 4, 7); r.b(42, 2, 3, 10); r.pit(46, 12); r.b(58, 7, 4, 9); r.p(68, 12, 5); r.p(76, 8, 5); r.b(84, 10, 10, 2); r.t(84, 12, 1, 4, 5); r.f(20, 2, 8, 3); r.p(48, 11, 3); r.c(59, 12, 2, 4); r.t(61, 13, 1, 3, 11); r.e('corazon', 59, 15, { i: 5, s: 1 });
      r.e('escarabajo', 13, 12); r.e('cactus', 33, 8); r.e('escarabajo', 40, 15); r.e('abejorro', 52, 7, { k: 1 }); r.e('escarabajo', 70, 15); r.e('cactus', 80, 15); r.e('corazon', 90, 15, { i: 3 }); r.e('recuerdo', 90, 9, { i: 6 });
    });

    // ---------- Invierno
    room('ascenso', 3, 0, 2, 2, 'invierno', 'Ascenso Helado', r => {
      r.f(2, 16, 14, 3); r.f(22, 20, 4, 9); r.f(36, 16, 4, 9); r.f(44, 24, 5, 4); r.f(18, 8, 4, 6); r.p(28, 20, 4); r.p(24, 13, 6); r.f(50, 12, 12, 3); r.p(8, 29, 5); r.p(42, 12, 4);
      r.e('altar', 42, 33, { id: 5 }); r.e('lobo', 14, 33); r.e('copo', 31, 12); r.e('lobo', 54, 11); r.e('copo', 48, 20); r.e('corazon', 59, 11, { i: 4 }); r.e('recuerdo', 20, 7, { i: 7 });
    });
    vl(96 + 30, 36); hl(96, 33); hl(96, 15, 10); hl(160, 33, 5);
    room('puente', 1, 1, 2, 1, 'invierno', 'Puente del Viento', r => {
      r.pit(46, 11); r.f(41, 6, 4, 10); r.f(30, 2, 4, 9); r.pit(30, 11); r.p(34, 13, 3); r.f(25, 7, 4, 9); r.pit(14, 11); r.f(18, 2, 3, 8); r.p(51, 12, 2); r.c(42, 12, 2, 4); r.t(44, 13, 1, 3, 11); r.e('recuerdo', 42, 15, { i: 11, s: 1 });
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
      r.pit(10, 11); r.f(21, 10, 4, 6); r.f(25, 2, 2, 5); r.t(40, 2, 2, 14, 5); r.f(40, 2, 2, 9); r.pit(30, 9); r.pit(50, 13); r.p(55, 12, 3); r.f(63, 7, 4, 9); r.f(74, 2, 3, 11); r.f(87, 2, 2, 10); r.f(81, 2, 2, 10); r.c(64, 12, 2, 4); r.t(66, 13, 1, 3, 11); r.e('recuerdo', 64, 15, { i: 12, s: 1 });
      r.e('lobo', 27, 15); r.e('copo', 15, 7); r.e('seta', 46, 15); r.e('cactus', 65, 6); r.e('copo', 56, 6); r.e('escarabajo', 70, 15); r.e('altar', 79, 15, { id: 7 });
    });
    vl(160 + 83, 18, 0);
    room('umbral', 7, 0, 1, 1, 'corazon', 'Umbral de la Corona', r => { r.p(19, 16, 4); r.f(24, 12, 6, 4); r.e('recuerdo', 27, 11, { i: 8 }); });
    for (let i = 0; i < 4; i++) set(160 + 83 + i, 16, 2);
    hl(224, 15, 12);
    room('corona', 5, 0, 2, 1, 'corazon', 'La Corona Marchita', r => { r.p(10, 12, 6); r.p(29, 9, 6); r.p(48, 12, 6); r.e('jefe', 24, 9, { k: 'marchita', ab: 'fin' }); });

    // ========== Segunda vuelta: ramas nuevas de cada zona ==========
    // ---------- Primavera: al oeste del claro
    room('jardin', -2, 3, 2, 1, 'primavera', 'Jardín Olvidado', r => {
      r.f(57, 13, 5, 3); r.f(44, 12, 8, 4); r.pit(35, 9); r.p(38, 11, 3); r.f(22, 11, 12, 5); r.f(13, 13, 6, 3); r.p(18, 8, 4); r.p(12, 5, 4); r.f(2, 8, 8, 2); r.t(9, 10, 1, 6, 4); r.f(48, 2, 9, 4); r.f(26, 2, 8, 3);
      r.c(25, 13, 6, 3); r.t(22, 13, 3, 3, 11); r.e('reliquia', 29, 15, { i: 0, s: 1 }); r.e('altar', 31, 10, { id: 8 }); r.e('babosa', 47, 11); r.e('abejorro', 40, 7); r.e('babosa', 54, 15); r.e('abejorro', 24, 6); r.e('babosa', 16, 12);
    });
    hl(0, 66); vl(-64 + 12, 54); vl(-64 + 3, 72, 0);
    room('panal', -2, 2, 2, 1, 'primavera', 'Panal Dormido', r => {
      r.f(18, 13, 7, 3); r.pit(25, 12); r.p(28, 11, 3); r.p(33, 8, 3); r.f(37, 10, 6, 6); r.p(46, 12, 4); r.pit(43, 9); r.f(2, 11, 5, 5); r.p(8, 8, 4); r.f(2, 2, 9, 3); r.f(40, 2, 12, 3); r.f(20, 2, 8, 4);
      r.c(38, 12, 3, 4); r.t(41, 13, 2, 3, 11); r.e('recuerdo', 38, 15, { i: 13, s: 1 }); r.e('reliquia', 4, 10, { i: 1 }); r.e('avispero', 40, 9); r.e('avispero', 22, 12); r.e('abejorro', 30, 6); r.e('babosa', 56, 15); r.e('abejorro', 48, 7);
    });
    hl(0, 51);
    room('raigambre', -2, 4, 2, 1, 'primavera', 'Raigambre', r => {
      r.p(8, 12, 4); r.p(3, 9, 4); r.p(8, 6, 3); r.p(3, 3, 4); r.pit(15, 11); r.p(18, 11, 4); r.f(26, 12, 5, 4); r.f(14, 2, 10, 4); r.f(31, 2, 3, 8);
      r.e('babosa', 28, 11); r.e('avispero', 29, 11); r.e('abejorro', 20, 8); r.e('reto', 47, 15, { i: 0, sello: 0, o: [['babosa', 'babosa', 'abejorro'], ['abejorro', 'abejorro', 'abejorro'], ['avispero', 'babosa', 'abejorro', 'abejorro']] });
    });
    vl(-64 + 9, 90, 9);

    // ---------- Verano: más allá de las dunas
    room('oasis', 8, 3, 2, 1, 'verano', 'Oasis Espejado', r => {
      r.pit(10, 9); r.p(13, 12, 3); r.b(19, 11, 7, 5); r.pit(26, 11); r.p(30, 9, 3); r.b(37, 12, 6, 4); r.p(46, 9, 4); r.p(52, 6, 4); r.f(8, 2, 12, 3); r.b(33, 2, 4, 4); r.b(57, 10, 5, 6);
      r.c(20, 13, 4, 3); r.t(24, 13, 2, 3, 11); r.e('recuerdo', 21, 15, { i: 14, s: 1 }); r.e('altar', 48, 15, { id: 9 }); r.e('escorpion', 23, 10); r.e('abejorro', 32, 5, { k: 1 }); r.e('cactus', 40, 11); r.e('escorpion', 54, 15);
    });
    hl(256, 69); vl(256 + 54, 54);
    room('reloj', 8, 2, 2, 1, 'verano', 'Reloj de Arena', r => {
      r.b(12, 12, 6, 4); r.pit(18, 8); r.p(21, 9, 3); r.b(26, 7, 5, 9); r.pit(31, 10); r.p(34, 10, 3); r.b(41, 12, 5, 4); r.b(26, 2, 2, 2); r.b(50, 2, 3, 9); r.p(46, 6, 4); r.b(4, 2, 6, 5);
      r.c(27, 12, 3, 4); r.t(26, 13, 1, 3, 11); r.e('reliquia', 60, 15, { i: 2 }); r.e('escorpion', 15, 11); r.e('cactus', 29, 6); r.e('abejorro', 36, 6, { k: 1 }); r.e('escorpion', 43, 11); r.e('savia', 29, 15, { i: 4, s: 1 });
    });
    hl(256, 51);
    room('hormiguero', 8, 4, 2, 2, 'verano', 'El Gran Hormiguero', r => {
      r.b(2, 16, 22, 3); r.b(30, 12, 8, 4); r.b(44, 9, 16, 3); r.p(39, 12, 4); r.b(28, 19, 20, 3); r.p(24, 18, 4); r.b(54, 16, 8, 3); r.p(49, 15, 4); r.b(12, 25, 20, 3); r.b(40, 26, 14, 3); r.p(33, 27, 5); r.b(56, 23, 6, 3); r.pit(34, 12); r.p(38, 31, 3); r.b(2, 2, 14, 5); r.b(24, 2, 5, 4); r.p(6, 30, 4); r.p(8, 22, 3);
      r.b(2, 10, 7, 1); r.p(10, 12, 3); r.e('escorpion', 20, 15); r.e('escarabajo', 34, 11); r.e('cactus', 52, 8); r.e('escorpion', 40, 18); r.e('escarabajo', 22, 24); r.e('escorpion', 47, 25); r.e('escarabajo', 14, 33); r.e('abejorro', 36, 23, { k: 1 }); r.e('reliquia', 60, 22, { i: 4 }); r.e('recuerdo', 58, 8, { i: 15 }); r.e('altar', 58, 33, { id: 10 });
    });
    hl(256, 87); hl(256, 105);
    room('cripta', 5, 5, 3, 1, 'verano', 'Cripta del Sol', r => {
      r.b(84, 12, 4, 4); r.pit(72, 12); r.p(76, 11, 4); r.b(66, 9, 6, 7); r.b(54, 4, 4, 12); r.pit(58, 8); r.b(46, 13, 4, 3); r.b(80, 2, 9, 3); r.b(60, 2, 3, 2);
      r.c(67, 12, 3, 4); r.t(70, 13, 2, 3, 11); r.e('recuerdo', 67, 15, { i: 20, s: 1 }); r.e('escorpion', 69, 8); r.e('abejorro', 78, 7, { k: 1 }); r.e('escorpion', 90, 15); r.e('cactus', 48, 12); r.e('reto', 20, 15, { i: 1, sello: 1, o: [['escorpion', 'escarabajo'], ['cactus', 'abejorro', 'abejorro', 'escarabajo'], ['escorpion', 'escorpion', 'abejorro', 'escarabajo']] });
    });
    vl(160 + 36, 90, 9);

    // ---------- Otoño: debajo de todo
    room('luciernagas', -2, 5, 2, 1, 'otono', 'Cueva de las Luciérnagas', r => {
      r.f(56, 5, 6, 11); r.p(50, 8, 4); r.p(45, 12, 3); r.pit(38, 12); r.p(39, 11, 3); r.f(28, 11, 10, 5); r.f(14, 13, 8, 3); r.pit(22, 6); r.p(8, 10, 4); r.p(13, 6, 4); r.f(2, 2, 6, 3); r.f(30, 2, 10, 3); r.p(7, 3, 4);
      r.c(30, 13, 5, 3); r.t(28, 13, 2, 3, 11); r.e('reliquia', 33, 15, { i: 3, s: 1 }); r.e('raiz', 33, 10); r.e('murcielago', 42, 4); r.e('seta', 18, 12); r.e('raiz', 16, 12); r.e('murcielago', 24, 4);
    });
    hl(0, 94); vl(-64 + 4, 108);
    room('rio', -2, 6, 3, 1, 'otono', 'Río de Hojarasca', r => {
      r.pit(12, 10); r.p(15, 12, 3); r.f(22, 11, 6, 5); r.pit(28, 14); r.bounce(34, 15, 2); r.f(42, 8, 5, 8); r.pit(47, 9); r.p(50, 10, 3); r.f(56, 12, 8, 4); r.pit(64, 12); r.p(68, 12, 3); r.f(76, 13, 7, 3); r.f(14, 2, 12, 4); r.f(52, 2, 14, 4);
      r.c(58, 13, 4, 3); r.t(62, 13, 2, 3, 11); r.t(64, 15, 2, 1, 0); r.t(64, 16, 2, 1, 1); r.e('reliquia', 59, 15, { i: 6, s: 1 }); r.e('seta', 25, 10); r.e('murcielago', 32, 4); r.e('raiz', 60, 11); r.e('murcielago', 72, 5); r.e('seta', 79, 12); r.e('raiz', 90, 15);
    });
    hl(32, 123);
    room('pantano', 1, 6, 3, 1, 'otono', 'Pantano Hundido', r => {
      r.p(9, 12, 4); r.p(4, 8, 4); r.p(9, 5, 3); r.f(18, 12, 6, 4); r.pit(24, 14); r.p(29, 11, 3); r.f(38, 10, 6, 6); r.pit(44, 12); r.bounce(49, 15, 2); r.f(56, 12, 7, 4); r.f(74, 5, 4, 11); r.f(20, 2, 9, 4); r.f(46, 2, 9, 3); r.p(84, 9, 4);
      r.e('altar', 67, 15, { id: 11 }); r.e('seta', 21, 11); r.e('raiz', 41, 9); r.e('murcielago', 31, 4); r.e('raiz', 59, 11); r.e('seta', 82, 15); r.e('murcielago', 88, 4); r.e('recuerdo', 76, 4, { i: 16 });
    });
    vl(32 + 3, 108); hl(128, 123);
    room('biblioteca', 4, 6, 2, 1, 'otono', 'Biblioteca de las Esporas', r => {
      r.p(10, 12, 5); r.p(48, 12, 5); r.p(16, 8, 5); r.p(42, 8, 5); r.f(2, 2, 6, 4); r.f(56, 2, 6, 4); r.e('reto', 31, 15, { i: 2, sello: 2, o: [['seta', 'seta', 'murcielago'], ['murcielago', 'murcielago', 'murcielago', 'raiz'], ['seta', 'seta', 'raiz', 'raiz', 'murcielago']] });
    });

    // ---------- Invierno: el techo del mundo
    room('cueva', -2, 1, 2, 1, 'invierno', 'Cueva del Aliento', r => {
      r.f(46, 11, 6, 5); r.pit(36, 10); r.p(40, 12, 3); r.f(28, 7, 3, 9); r.f(24, 2, 1, 7); r.pit(15, 9); r.p(18, 11, 3); r.f(8, 12, 6, 4); r.p(31, 5, 4); r.f(40, 2, 9, 4);
      r.c(47, 13, 4, 3); r.t(51, 13, 1, 3, 11); r.e('recuerdo', 48, 15, { i: 21, s: 1 }); r.e('lobo', 55, 15); r.e('copo', 41, 7); r.e('lobo', 11, 11); r.e('copo', 20, 6); r.e('altar', 4, 15, { id: 12 });
    });
    hl(0, 33); vl(-64 + 32, 18);
    room('glaciar', -2, -1, 2, 2, 'invierno', 'Glaciar Colgante', r => {
      r.f(36, 26, 8, 3); r.p(28, 29, 4); r.f(46, 20, 4, 14); r.f(56, 16, 6, 18); r.f(20, 22, 10, 3); r.p(14, 27, 4); r.f(2, 24, 8, 3); r.f(6, 14, 4, 6); r.p(13, 17, 4); r.f(20, 12, 10, 3); r.p(36, 14, 5); r.p(46, 12, 4); r.f(2, 2, 10, 4); r.f(34, 2, 12, 4); r.p(50, 24, 3);
      r.c(57, 27, 4, 4); r.t(56, 28, 1, 3, 11); r.p(51, 31, 5); r.e('reliquia', 59, 30, { i: 5, s: 1 }); r.e('lobo', 40, 25); r.e('copo', 52, 17); r.e('lobo', 25, 21); r.e('copo', 12, 11); r.e('lobo', 25, 11); r.e('copo', 40, 9); r.e('recuerdo', 4, 23, { i: 17 }); r.e('corazon', 8, 13, { i: 6 });
    });
    hl(0, -3);
    room('aurora', 0, -1, 3, 1, 'invierno', 'Cornisa de la Aurora', r => {
      r.pit(10, 13); r.p(14, 11, 3); r.f(23, 9, 4, 7); r.pit(27, 14); r.f(33, 2, 3, 8); r.p(32, 13, 4); r.f(41, 6, 4, 10); r.pit(45, 15); r.p(50, 9, 3); r.f(60, 11, 6, 5); r.pit(66, 12); r.f(71, 2, 3, 9); r.p(70, 13, 3); r.f(78, 8, 4, 8);
      r.e('copo', 18, 7); r.e('lobo', 63, 10); r.e('copo', 52, 5); r.e('copo', 75, 6); r.e('lobo', 88, 15); r.e('altar', 90, 15, { id: 13 });
    });
    hl(96, -3, 10);
    room('vacio', 3, -1, 2, 1, 'invierno', 'El Nido Vacío', r => {
      r.p(20, 12, 5); r.p(40, 12, 5); r.p(29, 8, 6); r.f(2, 2, 8, 3); r.f(54, 2, 8, 3); r.e('reto', 32, 15, { i: 3, sello: 3, o: [['lobo', 'copo'], ['copo', 'copo', 'copo'], ['lobo', 'lobo', 'copo', 'copo']] });
    });
    vl(96 + 8, 0, 10);

    // ---------- Corazón: lo que la hermana guardó
    room('pozosavia', 8, 0, 2, 2, 'corazon', 'Pozo de Savia', r => {
      r.f(12, 29, 8, 5); r.pit(20, 14); r.p(25, 28, 4); r.f(34, 24, 5, 10); r.f(44, 2, 3, 20); r.pit(39, 12); r.f(51, 26, 11, 8); r.p(55, 21, 4); r.f(50, 15, 6, 3); r.p(38, 17, 5); r.f(26, 13, 9, 3); r.p(18, 16, 4); r.f(8, 11, 7, 4); r.p(17, 7, 4); r.p(24, 4, 4); r.p(41, 27, 3);
      r.e('sombra', 30, 20); r.e('sombra', 54, 12); r.e('copo', 40, 12); r.e('sombra', 12, 8); r.e('lobo', 30, 12); r.e('escorpion', 16, 28); r.e('recuerdo', 52, 14, { i: 18 }); r.e('recuerdo', 59, 25, { i: 22 });
    });
    hl(256, 33); vl(256 + 24, 0);
    room('hermanos', 7, -1, 3, 1, 'corazon', 'Sala de los Hermanos', r => {
      r.p(50, 12, 4); r.f(36, 12, 7, 4); r.pit(26, 10); r.p(29, 10, 3); r.f(18, 11, 6, 5); r.pit(64, 12); r.p(68, 11, 4); r.f(78, 12, 6, 4); r.f(40, 2, 10, 4); r.f(70, 2, 12, 3);
      r.e('sombra', 30, 6); r.e('sombra', 70, 6); r.e('seta', 39, 11); r.e('cactus', 81, 11); r.e('recuerdo', 91, 15, { i: 19 }); r.e('altar', 12, 15, { id: 14 }); r.e('sombra', 8, 8);
    });
    hl(224, -3, 11);
    room('boveda', 5, -1, 2, 1, 'corazon', 'Bóveda de la Hermana', r => {
      r.p(12, 12, 5); r.p(47, 12, 5); r.p(29, 9, 6); r.e('reto', 32, 15, { i: 4, rel: 7, s: 1, o: [['sombra', 'sombra', 'lobo'], ['escorpion', 'seta', 'abejorro', 'abejorro'], ['copo', 'copo', 'lobo', 'sombra'], ['sombra', 'sombra', 'sombra', 'escorpion', 'murcielago']] });
    });
    return { W, H, UW, UH, CO, RO, m, rooms, ents, OX, OY, start: { x: 6 + OX, y: 69 + OY }, roomAt: (tx, ty) => rooms.find(r => tx >= r.x && ty >= r.y && tx < r.x + r.w && ty < r.y + r.h) };
  }
  const api = { build, W, H, UW, UH, CO, RO, OX, OY, Z }; if (typeof module !== 'undefined') module.exports = api; else root.Mundo = api;
})(globalThis);
