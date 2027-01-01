// Bajamar, primera zona. Pantallas de 32×18 casillas en una rejilla de 10×3
(() => {
  const UW = 32, UH = 18, CO = 10, RO = 3, W = CO * UW, H = RO * UH, T = 40, Z = ['arrecife', 'pecio', 'gruta'];
  function build() {
    const m = new Uint8Array(W * H).fill(1), rooms = [], ents = [], cola = [], set = (x, y, v) => { if (x >= 0 && y >= 0 && x < W && y < H) m[y * W + x] = v; };
    const fill = (x, y, w, h, v) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, v); };
    // seco / alta: fila de la superficie del agua con la marea baja y alta (0 = sin agua / no sube)
    function room(id, ux, uy, uw, uh, z, name, seco, alta, f) {
      const X = ux * UW, Y = uy * UH, w = uw * UW, h = uh * UH, zi = Z.indexOf(z), roca = zi === 1 ? 6 : 1; if (roca === 6) fill(X, Y, w, h, 6); fill(X + 2, Y + 2, w - 4, h - 4, 0);
      rooms.push({ id, ux, uy, uw, uh, x: X, y: Y, w, h, z: zi, name, seco: seco ? (Y + seco) * T : 1e6, alta: alta ? (Y + alta) * T : 0 });
      f({ f: (x, y, a, b) => fill(X + x, Y + y, a, b, roca), c: (x, y, a, b) => fill(X + x, Y + y, a, b, 0), t: (x, y, a, b, v) => fill(X + x, Y + y, a, b, v), p: (x, y, a) => fill(X + x, Y + y, a, 1, 2), pit: (x, a) => fill(X + x, Y + h - 2, a, 1, 3), e: (t, x, y, o) => ents.push({ t, x: X + x, y: Y + y, room: id, n: ents.length, ...o }) });
    }
    const hl = (X, fy, hh = 4) => cola.push(() => fill(X - 2, fy - hh + 1, 4, hh, 0)), vl = (x, Y) => cola.push(() => { fill(x, Y - 2, 4, 4, 0); fill(x, Y - 2, 4, 1, 2); });

    room('orilla', 0, 1, 2, 1, 'arrecife', 'La Orilla Muerta', 0, 0, r => {
      r.f(2, 2, 5, 5); r.f(20, 14, 8, 2); r.f(28, 11, 7, 5); r.p(39, 12, 4); r.p(36, 7, 4); r.f(45, 7, 5, 2); r.f(54, 2, 8, 4); r.p(12, 12, 4);
      r.e('losa', 13, 15, { s: 'mover' }); r.e('losa', 25, 13, { s: 'saltar' }); r.e('losa', 43, 15, { s: 'atacar' }); r.e('anfora', 47, 6); r.e('cofre', 49, 6, { i: 0, v: 20 }); r.e('anfora', 14, 11); r.e('cangrejo', 50, 15); r.e('cangrejo', 57, 15);
    });
    hl(64, 33);
    room('bajio', 2, 1, 2, 1, 'arrecife', 'Bajío de las Costillas', 0, 9, r => {
      r.f(12, 12, 8, 4); r.pit(20, 18); r.e('argolla', 25, 5); r.e('argolla', 33, 5); r.f(38, 12, 6, 4); r.f(51, 7, 3, 9); r.p(44, 5, 4); r.p(4, 11, 4);
      r.e('losa', 16, 11, { s: 'colgar' }); r.e('losa', 47, 15, { s: 'ventosas' }); r.e('cangrejo', 8, 15); r.e('medusa', 41, 8); r.e('cangrejo', 46, 15); r.e('cangrejo', 57, 15); r.e('anfora', 5, 10); r.e('cofre', 45, 4, { i: 1, v: 25 }); r.e('anfora', 52, 6);
    });
    hl(128, 33);
    room('posada', 4, 1, 1, 1, 'arrecife', 'Posada del Ermitaño', 0, 0, r => { r.f(2, 2, 6, 4); r.f(24, 2, 6, 5); r.e('banco', 15, 15, { id: 0 }); r.e('npc', 23, 15, { s: 'ermitano' }); r.e('anfora', 27, 15); r.e('losa', 11, 15, { s: 'bajar' }); });
    vl(128 + 5, 36); hl(160, 33);
    room('gruta', 3, 2, 2, 1, 'gruta', 'Gruta de la Caracola', 0, 4, r => {
      r.t(1, 6, 1, 10, 7); r.f(48, 13, 8, 3); r.p(44, 14, 3); r.f(16, 13, 8, 3); r.f(16, 2, 8, 4); r.p(24, 14, 3); r.f(56, 2, 6, 6);
      r.e('don', 7, 15, { k: 'caracola' }); r.e('pez', 30, 15); r.e('cangrejo', 27, 15); r.e('pez', 12, 15); r.e('losa', 35, 15, { s: 'hondo' }); r.e('cofre', 53, 12, { i: 2, v: 40 }); r.e('anfora', 50, 12); r.e('medusa', 20, 9); r.e('barril', 44, 15);
    });
    hl(96, 40, 3);
    room('cisterna', 1, 2, 2, 1, 'gruta', 'Cisterna Callada', 5, 5, r => {
      r.f(44, 2, 4, 9); r.f(30, 7, 4, 9); r.f(18, 2, 4, 9); r.f(10, 13, 4, 3); r.f(52, 13, 6, 3); r.pit(34, 10);
      r.e('pez', 38, 8); r.e('pez', 25, 11); r.e('medusa', 50, 9); r.e('boya', 27, 8); r.e('boya', 40, 13); r.e('escama', 5, 15, { i: 0 }); r.e('cofre', 11, 12, { i: 3, v: 60 }); r.e('anfora', 55, 12);
    });
    room('jardin', 5, 1, 2, 1, 'arrecife', 'Jardín de Coral', 0, 5, r => {
      r.t(12, 4, 7, 2, 7); r.t(15, 6, 4, 10, 7); r.t(1, 2, 1, 10, 7); r.f(28, 10, 6, 6); r.pit(34, 13); r.e('argolla', 40, 5); r.e('boya', 37, 11); r.f(47, 11, 7, 5); r.p(22, 13, 3); r.f(54, 2, 8, 4);
      r.e('losa', 8, 15, { s: 'marea' }); r.e('anemona', 30, 9); r.e('medusa', 24, 7); r.e('pez', 23, 15); r.e('guardia', 51, 10); r.e('pez', 57, 15); r.e('anfora', 13, 3); r.e('anfora', 26, 15); r.e('cangrejo', 58, 15);
    });
    hl(224, 33);
    room('pecio', 7, 0, 1, 2, 'pecio', 'Tripas del Galeón', 0, 20, r => {
      r.p(13, 17, 6); r.f(2, 16, 7, 2); r.f(23, 16, 7, 2); r.p(3, 28, 5); r.p(24, 26, 5); r.f(12, 26, 7, 2); r.e('argolla', 16, 9); r.p(13, 11, 6); r.f(2, 2, 6, 5); r.f(24, 2, 6, 6);
      r.e('barril', 9, 33); r.e('barril', 22, 33); r.e('cangrejo', 15, 25); r.e('pez', 20, 33); r.e('pez', 26, 25); r.e('medusa', 21, 13); r.e('guardia', 14, 33); r.e('banco', 26, 15, { id: 1 }); r.e('anfora', 4, 27); r.e('anfora', 16, 10);
    });
    hl(224, 15); hl(256, 15);
    room('mirador', 5, 0, 2, 1, 'arrecife', 'Mirador de los Mástiles', 0, 0, r => {
      r.f(48, 11, 5, 5); r.pit(16, 32); r.e('argolla', 42, 4); r.e('argolla', 33, 4); r.e('argolla', 24, 4); r.e('boya', 37, 11); r.e('boya', 29, 11); r.f(12, 11, 4, 5); r.e('escama', 5, 15, { i: 1 }); r.e('npc', 9, 15, { s: 'vigia' }); r.e('cofre', 13, 10, { i: 4, v: 60 }); r.e('medusa', 30, 8); r.e('cangrejo', 56, 15);
    });
    room('lonja', 8, 0, 2, 1, 'arrecife', 'La Lonja Vacía', 0, 8, r => { r.p(15, 11, 5); r.p(34, 11, 5); r.f(50, 2, 3, 9); r.e('argolla', 27, 5); r.e('jefe', 38, 15, { k: 'buey', a: 5, b: 50 }); r.e('don', 57, 15, { k: 'compuerta' }); });
    cola.forEach(f => f());
    const at = (x, y) => x < 0 || y < 0 || x >= W || y >= H ? 1 : m[y * W + x], px = k => ents.filter(e => e.t === k).map(e => ({ x: (e.x + .5) * T, y: (e.y + .5) * T, room: e.room }));
    return { m, W, H, rooms, ents, at, rings: px('argolla'), boyas: px('boya'), flot: [], nivel: 1e6, roomAt: (x, y) => rooms.find(r => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h), start: [6, 33] };
  }
  globalThis.Mundo = { build, W, H, UW, UH, CO, RO, Z };
})();
