// El mapa de Bajamar: pantallas de 32×18 casillas en una rejilla de 9×5
(() => {
  const UW = 32, UH = 18, CO = 9, RO = 5, W = CO * UW, H = RO * UH, T = 40, Z = ['arrecife', 'catedral', 'fosa'];
  function build() {
    const m = new Uint8Array(W * H).fill(1), rooms = [], ents = [], set = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < H) m[y * W + x] = v; };
    const fill = (x, y, w, h, v) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, v); };
    function room(id, ux, uy, uw, uh, z, name, f) {
      const X = ux * UW, Y = uy * UH, w = uw * UW, h = uh * UH, zi = Z.indexOf(z), roca = zi === 1 ? 6 : 1; if (roca === 6) fill(X, Y, w, h, 6); fill(X + 2, Y + 2, w - 4, h - 4, 0);
      const r = { id, ux, uy, uw, uh, x: X, y: Y, w, h, z: zi, name }; rooms.push(r);
      f({ w, h, f: (x, y, a, b) => fill(X + x, Y + y, a, b, roca), c: (x, y, a, b) => fill(X + x, Y + y, a, b, 0), t: (x, y, a, b, v) => fill(X + x, Y + y, a, b, v), p: (x, y, a) => fill(X + x, Y + y, a, 1, 2), pit: (x, a) => fill(X + x, Y + h - 2, a, 1, 3), e: (t, x, y, o) => ents.push({ t, x: X + x, y: Y + y, room: id, n: ents.length, ...o }) });
    }
    const cola = [], hl = (...a) => cola.push(() => HL(...a)), vl = (...a) => cola.push(() => VL(...a));
    const HL = (X, fy, v = 0, hh = 4) => { fill(X - 2, fy - hh + 1, 4, hh, 0); if (v) fill(X - 1, fy - hh + 1, 2, hh, v); };
    const VL = (x, Y) => { fill(x, Y - 2, 4, 4, 0); fill(x, Y - 2, 4, 1, 2); };

    // ---------- Arrecife Seco
    room('orilla', 0, 2, 2, 1, 'arrecife', 'La Orilla Muerta', r => {
      r.f(2, 2, 5, 5); r.f(20, 14, 8, 2); r.f(28, 12, 7, 4); r.f(35, 14, 4, 2); r.p(40, 12, 4); r.p(36, 8, 4); r.f(45, 8, 6, 2); r.f(54, 2, 8, 4); r.p(12, 12, 4);
      r.e('losa', 14, 15, { s: 'mover' }); r.e('losa', 24, 13, { s: 'saltar' }); r.e('losa', 42, 15, { s: 'atacar' }); r.e('anfora', 47, 7); r.e('cofre', 49, 7, { i: 0, v: 20 }); r.e('anfora', 13, 11); r.e('cangrejo', 50, 15); r.e('cangrejo', 57, 15);
    });
    hl(64, 51);
    room('bajio', 2, 2, 2, 1, 'arrecife', 'Bajío de las Costillas', r => {
      r.f(12, 13, 6, 3); r.pit(18, 15); r.e('boya', 22, 11); r.e('boya', 27, 11); r.f(33, 13, 5, 3); r.f(44, 2, 2, 7); r.f(50, 2, 2, 7); r.f(46, 13, 4, 3); r.f(56, 14, 4, 2); r.f(22, 2, 12, 3); r.p(3, 11, 4);
      r.e('losa', 14, 12, { s: 'clavado' }); r.e('cangrejo', 8, 15); r.e('cangrejo', 41, 15); r.e('medusa', 36, 8); r.e('cangrejo', 54, 15); r.e('anfora', 4, 10); r.e('anfora', 47, 12);
    });
    hl(128, 51);
    room('posada', 4, 2, 1, 1, 'arrecife', 'Posada del Ermitaño', r => { r.f(2, 2, 6, 4); r.f(24, 2, 6, 5); r.e('banco', 15, 15, { id: 0 }); r.e('npc', 23, 15, { s: 'ermitano' }); r.e('anfora', 27, 15); });
    vl(128 + 5, 54); hl(160, 51);
    room('arrecife', 5, 2, 2, 1, 'arrecife', 'Jardín de Coral', r => {
      r.f(10, 13, 6, 3); r.p(18, 10, 4); r.f(24, 8, 8, 2); r.f(24, 2, 3, 6); r.t(27, 3, 1, 5, 4); r.pit(20, 14); r.e('boya', 25, 13); r.f(34, 12, 5, 4); r.pit(39, 9); r.e('boya', 43, 11); r.f(48, 13, 6, 3); r.p(44, 7, 4); r.f(50, 2, 8, 4); r.f(2, 2, 7, 4);
      r.c(25, 4, 2, 4); r.e('mascara', 25, 7, { i: 0 }); r.e('anemona', 36, 11); r.e('medusa', 29, 5); r.e('pez', 46, 9); r.e('cangrejo', 51, 12); r.e('anemona', 57, 15); r.e('cofre', 46, 6, { i: 1, v: 35 }); r.e('medusa', 14, 7); r.e('anfora', 12, 12);
    });
    hl(224, 51);
    room('buey', 7, 2, 2, 1, 'arrecife', 'Lonja Vacía', r => { r.f(2, 2, 4, 9); r.t(5, 11, 1, 5, 0); r.f(50, 2, 3, 9); r.p(16, 11, 5); r.p(36, 11, 5); r.e('jefe', 38, 15, { k: 'buey', a: 6, b: 50 }); r.e('don', 57, 15, { k: 'garfio' }); r.e('banco', 60, 15, { id: 1 }); });

    // ---------- Fosa de las Linternas
    room('pozo', 4, 3, 1, 2, 'fosa', 'Pozo de Amarre', r => {
      r.p(5, 4, 4); r.p(11, 7, 4); r.p(4, 10, 5); r.p(11, 13, 4); r.f(2, 16, 8, 2); r.f(22, 16, 8, 2); r.p(14, 16, 4); r.p(12, 20, 4); r.p(18, 24, 4); r.p(11, 28, 4); r.f(20, 30, 4, 4); r.f(2, 20, 5, 4);
      r.e('medusa', 20, 9); r.e('medusa', 9, 22); r.e('pez', 22, 22); r.e('anfora', 25, 15); r.e('losa', 27, 15, { s: 'argolla' });
    });
    hl(160, 69); hl(128, 69); hl(128, 87); hl(160, 87, 7);
    room('linternas', 5, 3, 3, 1, 'fosa', 'Fosa de las Linternas', r => {
      r.pit(9, 23); r.e('argolla', 16, 7); r.e('argolla', 26, 6); r.f(32, 8, 6, 8); r.p(40, 9, 4); r.e('medusa', 42, 5); r.f(44, 13, 5, 3); r.f(56, 13, 5, 3); r.pit(61, 17); r.e('argolla', 67, 7); r.f(78, 12, 4, 4); r.f(36, 2, 10, 3); r.f(84, 2, 8, 6);
      r.e('pez', 42, 11); r.e('anemona', 46, 12); r.e('centinela', 53, 15); r.e('pez', 70, 9); r.e('cofre', 92, 15, { i: 2, v: 60 }); r.e('medusa', 87, 11); r.f(74, 2, 2, 7);
    });
    vl(160 + 50, 72); 
    room('simas', 5, 4, 2, 1, 'fosa', 'Simas del Silencio', r => {
      r.p(50, 5, 4); r.p(45, 9, 4); r.p(51, 12, 3); r.f(34, 11, 8, 5); r.pit(20, 14); r.e('boya', 25, 11); r.e('argolla', 27, 5); r.f(12, 12, 8, 4); r.f(2, 2, 8, 5); r.f(28, 2, 10, 2);
      r.e('pez', 30, 8); r.e('anemona', 38, 10); r.e('centinela', 16, 11); r.e('medusa', 56, 9); r.e('anfora', 59, 15); r.e('anfora', 4, 15);
    });
    hl(224, 87);
    room('capilla', 7, 4, 1, 1, 'fosa', 'Capilla de los Ahogados', r => { r.f(4, 2, 2, 8); r.f(10, 2, 2, 8); r.f(6, 13, 4, 3); r.e('reto', 19, 15, { i: 0, a: 1, b: 30, o: [['pez', 'pez'], ['centinela', 'medusa'], ['centinela', 'pez', 'pez']], don: 'aferrar' }); });
    vl(224 + 6, 72);
    room('anclas', 2, 3, 2, 1, 'fosa', 'Cementerio de Anclas', r => {
      r.f(54, 13, 5, 3); r.pit(38, 16); r.e('argolla', 47, 6); r.e('boya', 42, 11); r.f(32, 13, 6, 3); r.p(26, 10, 4); r.p(4, 11, 4); r.e('reto', 15, 15, { i: 1, a: 1, b: 31, o: [['medusa', 'medusa', 'cangrejo'], ['pez', 'pez', 'medusa'], ['centinela', 'pez'], ['centinela', 'centinela']], don: 'mascara1' }); r.e('pez', 50, 8); r.e('anfora', 5, 10);
    });
    room('cueva', 2, 4, 2, 1, 'fosa', 'Cueva del Farero', r => { r.f(50, 13, 6, 3); r.f(38, 12, 6, 4); r.pit(44, 6); r.p(28, 11, 5); r.pit(20, 14); r.e('argolla', 24, 6); r.e('banco', 12, 15, { id: 2 }); r.e('npc', 6, 15, { s: 'farero' }); r.e('cofre', 30, 10, { i: 3, v: 50 }); r.e('anemona', 52, 12); r.e('medusa', 40, 7); });

    // ---------- Catedral Hundida
    room('torre', 3, 0, 1, 2, 'catedral', 'Torre de la Marea', r => {
      r.f(2, 31, 9, 3); r.f(20, 28, 10, 2); r.c(20, 30, 10, 4); r.f(8, 24, 4, 2); r.p(13, 30, 4); r.f(12, 14, 3, 12); r.f(20, 10, 3, 14); r.p(15, 24, 5); r.f(23, 16, 7, 2); r.p(3, 20, 4); r.p(8, 16, 4); r.f(2, 2, 6, 5); r.p(15, 9, 5);
      r.e('centinela', 25, 33); r.e('medusa', 6, 12); r.e('pez', 26, 12); r.e('anfora', 27, 15); r.e('anfora', 4, 30); r.e('losa', 5, 30, { s: 'pared' });
    });
    vl(96 + 14, 36); hl(128, 33); hl(128, 15); hl(96, 30);
    room('biblioteca', 1, 1, 2, 1, 'catedral', 'Biblioteca Salobre', r => {
      r.f(56, 13, 6, 3); r.f(42, 10, 6, 6); r.pit(48, 8); r.e('boya', 51, 11); r.f(30, 6, 3, 10); r.p(33, 12, 4); r.p(37, 8, 3); r.f(18, 12, 6, 4); r.pit(24, 6); r.p(8, 9, 5); r.f(10, 2, 8, 4);
      r.e('centinela', 21, 11); r.e('pez', 38, 5); r.e('centinela', 45, 9); r.e('mascara', 5, 15, { i: 2 }); r.e('npc', 10, 15, { s: 'copista' }); r.e('cofre', 10, 8, { i: 4, v: 80 });
    });
    room('galeria', 4, 1, 3, 1, 'catedral', 'Galería de las Velas', r => {
      r.f(12, 12, 6, 4); r.pit(18, 12); r.e('argolla', 24, 6); r.f(30, 12, 6, 4); r.f(44, 9, 4, 7); r.p(38, 11, 4); r.p(48, 11, 4); r.pit(60, 18); r.e('boya', 64, 11); r.e('argolla', 70, 6); r.f(78, 12, 5, 4); r.f(54, 2, 4, 6); r.f(26, 2, 6, 2);
      r.e('centinela', 8, 15); r.e('pez', 32, 8); r.e('centinela', 40, 15); r.e('centinela', 54, 15); r.e('pez', 72, 9); r.e('anemona', 46, 8); r.e('centinela', 88, 15); r.e('anfora', 91, 15);
    });
    hl(224, 33);
    room('sacristia', 7, 1, 1, 1, 'catedral', 'Sacristía', r => { r.p(14, 4, 4); r.p(9, 8, 4); r.p(14, 12, 4); r.f(20, 2, 10, 6); r.e('banco', 24, 15, { id: 3 }); r.e('npc', 28, 15, { s: 'novicia' }); });
    vl(224 + 14, 18);
    room('coro', 4, 0, 3, 1, 'catedral', 'Coro sin Voz', r => {
      r.pit(8, 20); r.f(16, 7, 3, 9); r.e('boya', 12, 10); r.e('argolla', 24, 5); r.f(28, 11, 5, 5); r.pit(33, 20); r.e('boya', 37, 9); r.e('argolla', 44, 5); r.f(53, 9, 4, 7); r.f(62, 2, 3, 8); r.f(70, 6, 3, 10); r.p(65, 12, 4); r.pit(57, 13); r.p(58, 13, 3);
      r.e('centinela', 30, 10); r.e('medusa', 40, 6); r.e('pez', 60, 6); r.e('filo', 84, 15, { i: 0 }); r.e('cofre', 89, 15, { i: 5, v: 120 }); r.e('banco', 79, 15, { id: 4 });
    });
    room('altar', 7, 0, 2, 1, 'catedral', 'Altar de la Última Ola', r => { r.f(2, 2, 6, 14); r.f(56, 2, 6, 14); r.e('jefe', 42, 15, { k: 'marea', a: 8, b: 56 }); });
    cola.forEach(f => f()); // pasos entre salas
    const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 1 : m[y * W + x];
    const px = k => ents.filter(e => e.t === k).map(e => ({ x: (e.x + .5) * T, y: (e.y + .5) * T, room: e.room }));
    return { m, W, H, rooms, ents, at, rings: px('argolla'), boyas: px('boya'), roomAt: (x, y) => rooms.find(r => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h), start: [6, 51] };
  }
  globalThis.Mundo = { build, W, H, UW, UH, CO, RO, Z };
})();
