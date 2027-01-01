// Lógica: buceadora, linterna, criaturas, jefa y progreso.
(function () {
  const { T, W, H, SEA, ZONES, ARENA } = World, S = Sprites, TAU = Math.PI * 2, KEY = 'farohondo.v1';
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
  const LAMPS = [
    { id: 'blanca', name: 'Blanca', c: '#ffeebc', r: 1, does: 'La que más lejos llega, pero atrae a los depredadores.' },
    { id: 'azul', name: 'Azul', c: '#5ab4ff', r: .85, does: 'Repliega las zarzas, calma a las medusas y reúne sardinas que te protegen de un golpe.' },
    { id: 'roja', name: 'Roja', c: '#ff5a50', r: .68, does: 'Los depredadores no la ven. Duerme a las puertas con ojo.' },
    { id: 'violeta', name: 'Violeta', c: '#be6aff', r: .78, does: 'Deshace la piedra fantasma y consume a las ánimas.' },
  ];
  const UP = [
    { id: 'tanque', name: 'Tanque', does: ['80 s de aire', '110 s de aire', '140 s de aire', '175 s de aire', '215 s de aire'], cost: [{ cobre: 5 }, { cobre: 8, perla: 3 }, { cobre: 6, perla: 9 }, { perla: 10, cristal: 6 }] },
    { id: 'aletas', name: 'Aletas', does: ['Velocidad normal', 'Nadas un 15 % más rápido', 'Nadas un 30 % más rápido', 'Nadas un 45 % más rápido'], cost: [{ cobre: 6 }, { cobre: 8, perla: 6 }, { perla: 9, cristal: 5 }] },
    { id: 'linterna', name: 'Linterna', does: ['Alcance corto', 'Alcance medio', 'Alcance largo', 'Alcance enorme'], cost: [{ cobre: 7 }, { cobre: 5, perla: 7 }, { perla: 6, cristal: 8 }] },
    { id: 'arpon', name: 'Arpón', does: ['Daño 1', 'Daño 1,5', 'Daño 2', 'Daño 3'], cost: [{ cobre: 8 }, { cobre: 8, perla: 7 }, { perla: 8, cristal: 9 }] },
    { id: 'traje', name: 'Traje', does: ['4 corazones', '5 corazones', '6 corazones', '8 corazones'], cost: [{ cobre: 8, perla: 2 }, { perla: 10 }, { perla: 6, cristal: 10 }] },
    { id: 'bolsa', name: 'Bolsa', does: ['Caben 10', 'Caben 16', 'Caben 24', 'Caben 36'], cost: [{ cobre: 6 }, { cobre: 8, perla: 5 }, { perla: 8, cristal: 4 }] },
    { id: 'impulso', name: 'Propulsor', does: ['Sin propulsor', 'Impulso rápido que esquiva golpes', 'El impulso se recarga el doble de rápido'], cost: [{ cobre: 10 }, { perla: 6, cristal: 4 }] },
  ];
  const AIR = [80, 110, 140, 175, 215], SPD = [1.25, 1.44, 1.63, 1.82], RANGE = [100, 128, 156, 190], DMG = [1, 1.5, 2, 3], HP = [4, 5, 6, 8], BAG = [10, 16, 24, 36];
  const FOE = { medusa: { hp: 2, r: 8 }, barracuda: { hp: 3, r: 8 }, globo: { hp: 2, r: 7 }, morena: { hp: 3, r: 7 }, anima: { hp: 60, r: 8 }, rape: { hp: 5, r: 12 }, erizo: { hp: 1, r: 7 }, reina: { hp: 72, r: 32 } };
  const LETTERS = [
    'Día 1. Me dieron las llaves del faro y un pulpo. Del pulpo no me avisaron.',
    'Día 40. Las sardinas siguen la luz azul como si les contara un secreto.',
    'Día 112. Hay sombras grandes bajo el arrecife. De noche suben a mirar la lente.',
    'Día 203. Probé un filtro rojo. Las barracudas pasaron a mi lado sin verme.',
    'Día 260. Octavio dice que las algas esconden a quien se queda quieto. Tiene razón.',
    'Día 301. Encontré una ciudad. Las estatuas sostienen faroles. Todas miran hacia abajo.',
    'Día 344. Las ánimas de la ciudad no atacan si las alumbras. Creo que solo temen a la oscuridad.',
    'Día 390. La gente de aquí también tenía un faro, pero lo construyeron al revés, hacia el fondo.',
    'Día 422. Algo responde desde la Fosa. Tres destellos, pausa, tres destellos.',
    'Día 450. Es una reina, y está sola. Le contesté cada noche durante un mes.',
    'Día 479. Anoche no encendí el faro por la tormenta. Subió a buscar la luz y rompió la lente.',
    'Día 480. No fue rabia. Quería llevarse algo que brillara. Si alguien baja: recupera la lente, pero déjale una luz.',
  ];

  const G = { mode: 'titulo', t: 0, cam: { x: 0, y: 0 }, vw: 320, vh: 180, shake: 0, foes: [], shots: [], items: [], parts: [], fish: [], openT: {}, lights: [], near: null, input: { x: 0, y: 0, aim: null, fire: false, dash: false }, LAMPS, UP, LETTERS };
  const fresh = () => ({ v: 1, mats: { cobre: 0, perla: 0, cristal: 0 }, up: {}, frag: [0, 0, 0, 0], bells: [1, 0, 0, 0, 0], letters: [], chests: [], lost: null, seen: {}, tips: {}, time: 0, deaths: 0, end: 0, bell: 0, tut: 0 });
  let world, D, P, boss = null, saveAt = 0;
  const lv = id => D.up[id] || 0, bagN = () => P.bag.cobre + P.bag.perla + P.bag.cristal;
  const solidT = (x, y) => { if (x < 0 || x >= W || y >= H) return true; if (y < 0) return false; const i = y * W + x, v = world.m[i]; return v === 1 || v === 2 || (v > 2 && !(G.openT[i] > 0)); };
  const solid = (x, y) => solidT(Math.floor(x / T), Math.floor(y / T));
  const say = (m, long) => UI.toast(m, long), tip = (k, m) => { if (!D.tips[k]) { D.tips[k] = 1; say(m, true); } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { /* se juega igual sin guardar */ } };
  const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d?.v === 1 ? { ...fresh(), ...d, tut: d.tut ?? 99 } : null; } catch { return null; } };

  function part(x, y, o = {}) { if (G.parts.length < 260) G.parts.push({ x, y, vx: rnd(-.6, .6), vy: rnd(-.6, .6), life: 30, c: '#fff', s: 1, ...o }); }
  const burst = (x, y, c, n = 10, v = 1.4) => { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), q = rnd(.3, v); part(x, y, { vx: Math.cos(a) * q, vy: Math.sin(a) * q, c: Array.isArray(c) ? c[i % c.length] : c, life: rnd(14, 34), s: 1 + (i % 3 === 0) }); } };
  const bubble = (x, y, s = 0) => part(x, y, { vx: rnd(-.15, .15), vy: rnd(-.9, -.5), life: 90, bub: s });
  const los = (ax, ay, bx, by) => { const d = hyp(bx - ax, by - ay), n = Math.ceil(d / 6); for (let i = 1; i < n; i++) if (solid(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false; return true; };
  const range = () => RANGE[lv('linterna')] * LAMPS[P.lamp].r;
  function lit(x, y, extra = 0) { const dx = x - P.x, dy = y - P.y, d = hyp(dx, dy); if (d > range() + extra) return false; if (d > 14) { const a = Math.atan2(dy, dx) - P.aim; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > .5 + extra / (d + 1)) return false; } return los(P.x, P.y, x, y); }
  const hidden = () => world.hide[(P.y / T | 0) * W + (P.x / T | 0)] === 1;
  const sees = (e, r) => { if (G.mode !== 'juego' || P.lamp === 2 || (hidden() && !P.fast)) return false; const d = hyp(P.x - e.x, P.y - e.y); return d < (P.lamp === 0 && lit(e.x, e.y) ? r * 1.5 : r) && los(e.x, e.y, P.x, P.y); };

  // --- Tutorial: Octavio enseña lo básico en la cala. Cada paso espera a que se haga.
  const at = o => [o.x * T + 8, o.y * T + 8], close = (o, q) => hyp(P.x - o[0], P.y - o[1]) < q;
  const TUT = [
    { say: '¡Hola! Soy Octavio. Cuido el muelle, el taller y esta gorra.' },
    { say: 'La lente del faro se rompió en cuatro pedazos y están allá abajo. No hay prisa: te enseño en la cala, donde nada muerde.' },
    { say: 'Primero, a nadar. Ve hasta la boya.', key: ['WASD', 'nadar'], tap: ['Arrastra el dedo', 'por el agua para nadar'], to: () => at(world.cove.buoy), done: () => close(at(world.cove.buoy), 36) },
    { say: 'Ahora la luz. Hay un caballito tímido ahí delante. Alúmbralo un momento.', key: ['Ratón', 'apuntar la luz'], tap: ['Nada hacia él', 'la luz va contigo'], to: () => [G.horse.x, G.horse.y], start: () => { G.horse.seen = 0; }, done: () => { if (lit(G.horse.x, G.horse.y, 6)) G.horse.seen += 1 / 55; G.horse.seen = Math.min(1, G.horse.seen); return G.horse.seen >= 1; }, prog: () => G.horse.seen },
    { say: 'Le caes bien. Mira lo que brilla en la arena: es cobre. Pícalo con el arpón y recógelo.', key: ['Clic', 'lanzar el arpón'], tap: ['Arpón', 'apunta solo si estás cerca'], start: () => { G.got = 0; }, to: () => { const i = G.items.find(o => o.k === 'cobre'), n = G.nodes.filter(o => o.k === 'cobre').sort((a, b) => hyp(a.X - P.x, a.Y - P.y) - hyp(b.X - P.x, b.Y - P.y))[0]; return i ? [i.x, i.y] : n && [n.X, n.Y]; }, done: () => G.got > 0 },
    { say: 'Abajo se gasta el aire: es la barra azul. Toca una burbuja grande de esa grieta para recuperarlo.', start: () => { G.gulp = 0; P.air = Math.min(P.air, AIR[lv('tanque')] * .5); }, to: () => [world.cove.vent.x * T + 8, world.cove.vent.y * T - 18], done: () => G.gulp > 0 },
    { say: 'Arriba también respiras, y en el muelle se guarda lo que recoges. Vuelve conmigo.', to: () => [25 * T, SEA * T + 8], done: () => G.near?.l === 'Taller' },
    { say: 'Abre el taller y mejora el tanque. Lo que falte de cobre lo pongo yo.', key: ['E', 'abrir el taller'], tap: ['Taller', 'abrir'], to: () => [25 * T, SEA * T + 8], start: () => { if (!lv('tanque')) D.mats.cobre = Math.max(D.mats.cobre, 5); }, done: () => lv('tanque') > 0 },
    { say: 'Más abajo sí hay bichos con dientes. Persiguen la luz blanca, pero si te quedas entre las algas te pierden de vista.' },
    { say: 'Si te pierdes, abre el mapa. Y si algo sale mal, despiertas aquí y tu bolsa te espera donde caíste.', key: ['M', 'mapa'] },
    { say: 'El primer pedazo brilla al fondo del arrecife, al oeste. Baja cuando quieras. Yo cuido el toldo.' },
  ];
  const tut = () => D && D.tut < TUT.length;
  function tutStart(i) { D.tut = i; G.tutT = 0; const s = TUT[i]; s?.start?.(); UI.talk(s ? { ...s, n: i, total: TUT.length, wait: !!s.done } : null); if (!s) { D.tut = 99; const f = G.fish, n = G.nodes; spawnWorld(); G.fish = f; G.nodes = n; save(); UI.sync(true); } }
  function tutNext() { if (tut() && !TUT[D.tut].done) { Snd.play('hecho'); tutStart(D.tut + 1); } }
  function tutSkip() { D.tut = 98; tutStart(TUT.length); }
  function tutTick() { const s = TUT[D.tut], h = G.horse; P.air = Math.max(P.air, AIR[lv('tanque')] * .3); G.tutT++; if (G.tutT > 30 && s.done?.()) { Snd.play('coge'); burst(...(s.to?.() || [P.x, P.y]), ['#ffe9a0', '#8ce0e4', '#fff'], 14, 1.6); tutStart(D.tut + 1); save(); } if (h.seen >= 1) { const g = tut() && TUT[D.tut].to?.() || [P.x, P.y], a = Math.atan2(g[1] - P.y, g[0] - P.x); h.x += (P.x + (Math.cos(a) < 0 ? -36 : 36) - h.x) * .025; h.y += (P.y - 26 - h.y) * .025; if (h.y < SEA * T + 12) h.y = SEA * T + 12; } }
  const tutRedo = () => { D.tut = 0; travel(0); G.horse = horse(); tutStart(0); UI.sync(true); };
  const horse = () => { const [x, y] = at(world.cove.horse); return { x, y, seen: 0 }; };

  function spawnWorld() {
    G.foes = []; G.items = []; G.shots = []; G.fish = []; boss = null; G.boss = null;
    for (const f of world.foes) {
      if (tut() && f.t !== 'sardinas') continue;
      const x = f.x * T + 8, y = f.y * T + 8;
      if (f.t === 'sardinas') { for (let i = 0; i < 7; i++) G.fish.push({ x: x + rnd(-14, 14), y: y + rnd(-10, 10), vx: rnd(-.5, .5), vy: 0, hx: x, hy: y, s: rnd(0, 9), with: 0 }); continue; }
      G.foes.push({ t: f.t, x, y: f.t === 'erizo' ? y + 3 : y, hx: x, hy: y, vx: 0, vy: 0, d: f.d, hp: FOE[f.t].hp, st: 0, ph: rnd(0, 99), hit: 0 });
    }
    G.nodes = world.nodes.map(n => ({ ...n, X: n.x * T + 8, Y: n.y * T + 8, hp: n.k === 'cobre' ? 2 : n.k === 'cristal' ? 4 : 1 }));
    if (!D.frag[3] && !tut()) { boss = { t: 'reina', x: (ARENA.x + 9) * T, y: (ARENA.y + 8) * T, vx: 0, vy: 0, d: 1, hp: 72, st: 'duerme', c: 0, shield: 0, ph: 0, hit: 0, phase: 0 }; G.foes.push(boss); }
  }
  function placeAt(b) { const B = world.bells[b]; P.x = B.x * T + (b ? 0 : 10); P.y = B.y * T + (b ? 2 : 6); P.vx = P.vy = 0; P.aim = b ? 0 : .3; snap(); }
  const snap = () => { G.cam.fx = P.x - G.vw / 2; G.cam.fy = P.y - G.vh / 2; };
  function begin(d) {
    D = G.D = d; P = G.P = { x: 0, y: 0, vx: 0, vy: 0, aim: 0, face: 1, hp: HP[lv('traje')], air: AIR[lv('tanque')], lamp: 0, bag: { cobre: 0, perla: 0, cristal: 0 }, inv: 0, dash: 0, cool: 0, kick: 0, harp: null, tilt: 0, fast: 0, charge: {} };
    G.openT = {}; G.parts = []; const from = G.mode === 'titulo' && !D.bell ? [G.cam.fx, G.cam.fy] : null; spawnWorld(); placeAt(D.bell); if (from) [G.cam.fx, G.cam.fy] = from; G.mode = 'juego'; UI.sync(true);
G.horse = horse(); G.slow = 200; if (tut()) tutStart(0); else UI.talk(null);
  }
  function refill() { P.hp = HP[lv('traje')]; P.air = AIR[lv('tanque')]; }
  function deposit() { const n = bagN(); if (!n) return; for (const k in P.bag) { D.mats[k] += P.bag[k]; P.bag[k] = 0; } Snd.play('coge'); say(`Guardas ${n} ${n === 1 ? 'material' : 'materiales'} en el faro.`); save(); }
  function rest(i) {
    D.bells[i] = 1; D.bell = i; refill(); if (!i) { deposit(); spawnWorld(); } save(); Snd.play('burbuja');
  }
  function travel(i) { const from = D.bell; D.bell = i; placeAt(i); rest(i); if (from !== i) G.fade = 30; }
  function buy(id) {
    const u = UP.find(q => q.id === id), c = u.cost[lv(id)]; if (!c || Object.keys(c).some(k => D.mats[k] < c[k])) { Snd.play('no'); return false; }
    for (const k in c) D.mats[k] -= c[k]; D.up[id] = lv(id) + 1; refill(); Snd.play('mejora'); save();
    if (id === 'impulso' && D.up[id] === 1) tip('impulso', UI.touch ? 'Pulsa Impulso para lanzarte y atravesar golpes.' : 'Pulsa Mayúsculas o espacio para lanzarte y atravesar golpes.');
    return true;
  }

  function hurt(n, x, y) {
    if (P.inv > 0 || G.mode !== 'juego' || tut()) return;
    const a = Math.atan2(P.y - y, P.x - x); P.vx = Math.cos(a) * 3; P.vy = Math.sin(a) * 3; P.inv = 80; G.shake = 8;
    const f = G.fish.find(q => q.with > 0 && hyp(q.x - P.x, q.y - P.y) < 60);
    if (f) { G.fish.splice(G.fish.indexOf(f), 1); burst(f.x, f.y, ['#e6fff0', '#7fd0cf'], 12); Snd.play('golpe'); say('Una sardina recibió el golpe por ti.'); return; }
    P.hp -= n; Snd.play('dano'); burst(P.x, P.y, ['#ff9a6a', '#f0644a'], 12); if (P.hp <= 0) die();
  }
  function die() {
    if (G.mode !== 'juego') return; G.mode = 'muerta'; G.dead = 0; D.deaths++; Snd.play('muere'); Snd.tension(0);
    for (let i = 0; i < 14; i++) bubble(P.x + rnd(-8, 8), P.y + rnd(-8, 8), i % 3);
    if (bagN()) D.lost = { x: P.x, y: P.y, bag: P.bag }; P.bag = { cobre: 0, perla: 0, cristal: 0 }; save();
  }
  function revive() { G.mode = 'juego'; P.inv = 90; P.lamp = 0; P.harp = null; spawnWorld(); travel(D.bell); UI.sync(true); say(D.lost ? 'Perdiste la bolsa donde caíste. Ve a buscarla: está en el mapa.' : 'Te despiertas junto a la campana.', true); }
  function drop(k, x, y, n = 1) { for (let i = 0; i < n; i++) G.items.push({ k, x, y, vx: rnd(-1, 1), vy: rnd(-1.4, .2), t: 0 }); }
  function kill(e) {
    G.foes.splice(G.foes.indexOf(e), 1); burst(e.x, e.y, ['#fff', '#ffd4c8', '#e67ab4'], 16, 2); Snd.play('golpe');
    if (e.t === 'globo' && e.st > 0) for (let i = 0; i < 8; i++) G.shots.push({ x: e.x, y: e.y, vx: Math.cos(i / 8 * TAU) * 1.7, vy: Math.sin(i / 8 * TAU) * 1.7, c: '#ffe08a', life: 80, s: 2 });
    if (e.t === 'reina') { G.boss = boss = null; Snd.tension(0); G.shake = 40; for (let i = 0; i < 6; i++) burst(e.x + rnd(-40, 40), e.y + rnd(-30, 30), ['#fff0a0', '#d85f80', '#fff'], 20, 3); G.items.push({ k: 'frag3', x: e.x, y: e.y, vx: 0, vy: -.5, t: 0 }); say('La Reina se rinde. Entre sus dientes brilla el último fragmento.', true); Snd.play('tesoro'); return; }
    if (e.t === 'erizo') return;
    const z = World.zoneAt(e.y / T | 0); if (Math.random() < .55) drop(['cobre', 'perla', 'perla', 'cristal'][z], e.x, e.y); if (Math.random() < .35) G.items.push({ k: 'aire', x: e.x, y: e.y, vx: 0, vy: -.3, t: 0 }); if (Math.random() < .16) G.items.push({ k: 'vida', x: e.x, y: e.y, vx: 0, vy: 0, t: 0 });
  }
  function strike(e, n) { e.hp -= n; e.hit = 8; Snd.play('golpe'); burst(e.x, e.y, '#fff', 6); if (e.hp <= 0) kill(e); }

  function body(o, r, bounce = 0) { // mueve con choque por ejes
    o.x += o.vx; for (const s of [-1, 1]) if (solid(o.x + s * r, o.y - r + 1) || solid(o.x + s * r, o.y + r - 1) || solid(o.x + s * r, o.y)) { o.x = s > 0 ? Math.floor((o.x + r) / T) * T - r - .01 : Math.ceil((o.x - r) / T) * T + r + .01; o.vx *= -bounce; o.bx = 1; break; }
    o.y += o.vy; for (const s of [-1, 1]) if (solid(o.x - r + 1, o.y + s * r) || solid(o.x + r - 1, o.y + s * r) || solid(o.x, o.y + s * r)) { o.y = s > 0 ? Math.floor((o.y + r) / T) * T - r - .01 : Math.ceil((o.y - r) / T) * T + r + .01; o.vy *= -bounce; o.by = 1; break; }
  }

  function player() {
    const I = G.input, sea = SEA * T, sp = SPD[lv('aletas')];
    let ix = I.x, iy = I.y; const m = hyp(ix, iy); if (m > 1) { ix /= m; iy /= m; }
    const under = P.y > sea + 1;
    if (under) { P.vx += ix * .13; P.vy += iy * .13 + (m < .1 ? .006 : 0); } else { P.vx += ix * .06; P.vy += .14; }
    const v = hyp(P.vx, P.vy), top = P.dash > 0 ? 4.4 : sp; P.fast = v > sp * .55;
    if (under && v > top) { const k = Math.max(top / v, .9); P.vx *= k; P.vy *= k; } const dr = under ? (m > .1 ? .985 : .94) : .99; P.vx *= dr; P.vy *= dr;
    for (const f of world.flows) if (P.x > f.x * T && P.x < (f.x + f.w) * T && P.y > f.y * T && P.y < (f.y + f.h) * T) P.vx += f.d * .1;
    if (!under && P.y < sea - 5 && P.vy < 0) P.vy *= .8;
    const wasOut = !under; body(P, 6); if (wasOut !== !(P.y > sea + 1) && Math.abs(P.vy) > .5) for (let i = 0; i < 8; i++) part(P.x + rnd(-6, 6), sea, { vx: rnd(-1, 1), vy: rnd(-1.8, -.4), g: .1, c: '#e8fff0', life: 24 });
    if (P.dash > 0) { P.dash--; if (G.t % 2) bubble(P.x, P.y, 1); } if (P.cool > 0) P.cool--; if (P.inv > 0) P.inv--;
    if (I.dash && lv('impulso') && !P.cool) { const a = m > .1 ? Math.atan2(iy, ix) : P.aim; P.vx = Math.cos(a) * 4.4; P.vy = Math.sin(a) * 4.4; P.dash = 14; P.inv = Math.max(P.inv, 20); P.cool = lv('impulso') > 1 ? 45 : 90; Snd.play('impulso'); }
    I.dash = false;
    // puntería: ratón, o el rumbo con ayuda hacia lo que haya cerca
    let want = P.aim;
    if (I.aim) want = Math.atan2(I.aim.y + G.cam.y - P.y, I.aim.x + G.cam.x - P.x);
    else { if (m > .15) want = Math.atan2(iy, ix); let b = 105, o = null; for (const e of [...G.foes, ...G.nodes]) { const x = e.X ?? e.x, y = e.Y ?? e.y, d = hyp(x - P.x, y - P.y), da = Math.atan2(y - P.y, x - P.x) - want; if (e.t === 'medusa' && P.lamp !== 1 && d > 60) continue; if (d < b && Math.abs(Math.atan2(Math.sin(da), Math.cos(da))) < 1.1 && los(P.x, P.y, x, y - (e.X ? 4 : 0))) { b = d; o = [x, y]; } } if (o) want = Math.atan2(o[1] - P.y, o[0] - P.x); }
    const da = Math.atan2(Math.sin(want - P.aim), Math.cos(want - P.aim)); P.aim += da * (I.aim ? .35 : .14);
    P.face = I.aim ? (Math.cos(P.aim) < 0 ? -1 : 1) : ix < -.1 ? -1 : ix > .1 ? 1 : P.face;
    P.tilt += (clamp(iy * 2 * (m > .1), -2, 2) - P.tilt) * .15; P.kick += .06 + v * .13;
    // aire
    if (!under || P.y < sea + 10) P.air = Math.min(AIR[lv('tanque')], P.air + 1.2);
    else {
      P.air -= 1 / 60 * (World.zoneAt(P.y / T | 0) === 3 ? 1.25 : 1); if (G.t % 50 === 0) { bubble(P.x + P.face * 8, P.y - 4, 0); if (Math.random() < .5) bubble(P.x + P.face * 7, P.y - 6, 1); }
      if (P.air < 15 && P.air > 0 && G.t % 60 === 0) Snd.play('alarma'); if (P.air < 20) tip('aire', 'Te queda poco aire. Sube, toca burbujas grandes o descansa en una campana.');
      if (P.air <= 0) { P.air = 0; if (G.t % 110 === 0) { P.inv = 0; P.hp--; G.shake = 5; Snd.play('dano'); if (P.hp <= 0) die(); } }
    }
    // arpón
    const h = P.harp;
    if (!h) { if (I.fire) { P.harp = { x: P.x, y: P.y, a: P.aim, d: 0, back: 0, vx: Math.cos(P.aim) * 5.4, vy: Math.sin(P.aim) * 5.4, hits: [] }; Snd.play('disparo'); P.vx -= Math.cos(P.aim) * .5; P.vy -= Math.sin(P.aim) * .5; } }
    else if (!h.back) {
      for (let k = 0; k < 2 && !h.back; k++) {
        h.x += h.vx / 2; h.y += h.vy / 2; h.d += 2.7; if (h.d > 115 || solid(h.x, h.y)) { h.back = 1; if (h.d <= 115) burst(h.x, h.y, '#9caec2', 4, 1); break; }
        for (const n of G.nodes) if (hyp(n.X - h.x, n.Y - h.y) < 11) { if (n.k === 'perla' && !clam(n)) { h.back = 1; say('La almeja está cerrada. Espera a que se abra.'); break; } n.hp -= DMG[lv('arpon')]; Snd.play('mina'); G.shake = 2; burst(n.X, n.Y, Px.R[n.k === 'cristal' ? 'lila' : n.k].slice(2), 9); if (n.hp <= 0) { drop(n.k, n.X, n.Y - 5, n.k === 'cobre' ? 2 : n.k === 'cristal' ? 2 : 1); G.nodes.splice(G.nodes.indexOf(n), 1); } h.back = 1; break; }
        if (!h.back) for (const e of G.foes) { const f = FOE[e.t]; if (hyp(e.x - h.x, e.y - h.y) < f.r + 5) { if (e.t === 'anima') { tip('anima', 'El arpón atraviesa a las ánimas. Alúmbralas para frenarlas.'); continue; } if (e.t === 'morena' && e.ext < 6) continue; if (e.t === 'reina') { if (e.st === 'duerme') wake(); if (e.st !== 'aturdida') { Snd.play('no'); burst(h.x, h.y, LAMPS[e.phase + 1].c, 8); h.back = 1; tip('escudo', 'Su escudo brilla. Alúmbrala con la linterna del mismo color.'); break; } } strike(e, DMG[lv('arpon')]); if (e.t !== 'reina') { e.vx += Math.cos(h.a) * 1.5; e.vy += Math.sin(h.a) * 1.5; } h.back = 1; break; } }
      }
    } else { const a = Math.atan2(P.y - h.y, P.x - h.x); h.x += Math.cos(a) * 8; h.y += Math.sin(a) * 8; if (hyp(P.x - h.x, P.y - h.y) < 10) P.harp = null; }
  }
  const clam = n => (G.t + n.x * 37) % 260 < 150;

  function gatesTick() {
    for (const k in G.openT) if (G.openT[k] > 0 && --G.openT[k] === 0) { const x = k % W, y = k / W | 0; if (Math.abs(P.x - x * T - 8) < 15 && Math.abs(P.y - y * T - 8) < 15) G.openT[k] = 20; }
    if (G.t % 4 || !P.lamp) return;
    const r = Math.ceil(range() / T), cx = P.x / T | 0, cy = P.y / T | 0, want = P.lamp + 2;
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
      const i = y * W + x; if (world.m[i] !== want) continue; const X = x * T + 8, Y = y * T + 8, d = hyp(X - P.x, Y - P.y) || 1;
      if (!lit2(X - (X - P.x) / d * 13, Y - (Y - P.y) / d * 13)) continue;
      if (!(G.openT[i] > 0)) { Snd.play('abre'); burst(X, Y, LAMPS[P.lamp].c, 12); }
      const q = [i], seen = new Set(q); while (q.length) { const j = q.pop(); G.openT[j] = 320; for (const n of [j - 1, j + 1, j - W, j + W]) if (world.m[n] === want && !seen.has(n)) { seen.add(n); q.push(n); } }
    }
  }
  const lit2 = (x, y) => lit(x, y, 8);

  function foes() {
    for (const e of [...G.foes]) {
      const d = hyp(P.x - e.x, P.y - e.y); if (d > 330 && e.t !== 'reina') continue; e.ph++; if (e.hit) e.hit--;
      const a = Math.atan2(P.y - e.y, P.x - e.x); let touch = d < FOE[e.t].r + 6;
      if (e.t === 'medusa') {
        const l = P.lamp === 1 && lit(e.x, e.y, 6); if (l) { e.calm = 200; tip('calma', 'La medusa se calma con la luz azul: ya no pica y te regala aire.'); } if (e.calm) e.calm--;
        e.vy += Math.sin(e.ph / 38) * .02 + (e.hy - e.y) * .0004; e.vx += (e.hx - e.x) * .0004 + Math.sin(e.ph / 90) * .003; e.vx *= .97; e.vy *= .97; body(e, 7, .5);
        if (e.calm && touch) { touch = false; if (!e.gave) { e.gave = 1; P.air = Math.min(AIR[lv('tanque')], P.air + 15); Snd.play('burbuja'); for (let i = 0; i < 6; i++) bubble(e.x, e.y, 1); } }
      } else if (e.t === 'barracuda') {
        if (e.st === 0) { e.vx += e.d * .03; e.vy += Math.sin(e.ph / 40) * .01 + (e.hy - e.y) * .0006; e.vx = clamp(e.vx, -.75, .75); e.bx = 0; body(e, 7); if (e.bx || Math.abs(e.x - e.hx) > 110) { e.d = e.x > e.hx ? -1 : 1; } if (sees(e, 95)) { e.st = 1; e.k = 0; tip('roja', D.frag[1] ? 'Con la luz roja las barracudas no te ven.' : 'Las barracudas embisten a lo que brilla. Escóndete entre las algas.'); } }
        else if (e.st === 1) { e.vx *= .85; e.vy *= .85; body(e, 7); e.d = Math.cos(a) < 0 ? -1 : 1; if (++e.k > 32) { e.st = 2; e.k = 0; e.vx = Math.cos(a) * 3.3; e.vy = Math.sin(a) * 3.3; } }
        else { body(e, 7); e.vx *= .985; e.vy *= .985; if (++e.k > 62) { e.st = 0; } }
      } else if (e.t === 'globo') {
        if (e.st > 0) { e.st--; e.vx *= .95; e.vy *= .95; touch = d < 19; } else { if (d < 38 && P.lamp !== 2) { e.st = 150; Snd.play('burbuja'); } if (sees(e, 90)) { e.vx += Math.cos(a) * .016; e.vy += Math.sin(a) * .016; } else { e.vx += Math.sin(e.ph / 70) * .006; e.vy += Math.cos(e.ph / 50) * .005; } }
        e.vx *= .98; e.vy *= .98; e.d = Math.cos(a) < 0 ? -1 : 1; body(e, 7, .4);
      } else if (e.t === 'morena') {
        e.ext ??= 0; const front = (P.x - e.hx) * e.d > -4 && Math.abs(P.y - e.hy) < 34 && (P.x - e.hx) * e.d < 78;
        if (e.st === 0) { e.ext += (3 - e.ext) * .1; if (front && P.lamp !== 2 && !(hidden() && !P.fast) && d < 82) { e.st = 1; e.k = 0; } } else if (e.st === 1) { e.ext = 6 + Math.sin(e.k) * 1.5; if (++e.k > 24) { e.st = 2; e.k = 0; e.ty = clamp(P.y - e.hy, -26, 26); } } else if (e.st === 2) { e.ext += 5; if (e.ext > 62) { e.st = 3; e.k = 0; } } else { e.ext -= 1.1; if (e.ext < 3) { e.st = 0; } }
        e.x = e.hx + e.d * (e.ext - 8); e.y = e.hy + (e.ty || 0) * clamp(e.ext / 62, 0, 1); touch = e.ext > 8 && hyp(P.x - e.x, P.y - e.y) < 13;
      } else if (e.t === 'anima') {
        const l = lit(e.x, e.y, 6); e.l = l; if (l && P.lamp === 3) { e.hp--; if (e.ph % 5 === 0) burst(e.x, e.y, '#be6aff', 2); if (e.hp <= 0) { kill(e); continue; } }
        if (d < 170 && !l) { e.vx += Math.cos(a) * .022; e.vy += Math.sin(a) * .022; tip('anima2', 'Las ánimas solo avanzan a oscuras. No dejes de alumbrarlas.'); } e.vx *= l ? .85 : .975; e.vy *= l ? .85 : .975; e.x += e.vx; e.y += e.vy; e.d = Math.cos(a) < 0 ? -1 : 1; if (l && P.lamp === 3) touch = false;
      } else if (e.t === 'rape') {
        if (e.st === 0) { e.vx += Math.sin(e.ph / 80) * .004; e.vy += Math.cos(e.ph / 60) * .004; e.d = Math.cos(a) < 0 ? -1 : 1; if (d < 62 && P.lamp !== 2) { e.st = 1; e.k = 0; Snd.play('no'); } }
        else if (e.st === 1) { if (++e.k > 18) { e.st = 2; e.k = 0; e.vx = Math.cos(a) * 3.1; e.vy = Math.sin(a) * 3.1; e.d = Math.cos(a) < 0 ? -1 : 1; } } else if (++e.k > 90) e.st = 0;
        e.vx *= .975; e.vy *= .975; body(e, 9, .3);
      } else if (e.t === 'reina') { queen(e, d, a); touch = d < 34 && e.st !== 'aturdida' && e.st !== 'duerme'; }
      if (touch) hurt(e.t === 'rape' || e.t === 'reina' ? 2 : 1, e.x, e.y);
    }
  }

  function wake() { boss.st = 'mira'; boss.k = 0; G.boss = boss; Snd.play('rugido'); Snd.tension(1); G.shake = 24; say('La Reina de la Fosa', true); }
  function queen(e, d, a) {
    const inA = P.x > ARENA.x * T - 8 && P.x < (ARENA.x + ARENA.w) * T && P.y > ARENA.y * T - 8 && P.y < (ARENA.y + ARENA.h) * T;
    if (e.st === 'duerme') { e.y += Math.sin(e.ph / 50) * .1; if (inA && d < 210) wake(); return; }
    if (!inA && d > 330) { Object.assign(e, { st: 'duerme', hp: 72, phase: 0, shield: 0, x: (ARENA.x + 9) * T, y: (ARENA.y + 8) * T }); G.boss = null; Snd.tension(0); return; }
    e.k++; const lim = () => { const x = clamp(e.x, ARENA.x * T + 40, (ARENA.x + ARENA.w) * T - 40), y = clamp(e.y, ARENA.y * T + 34, (ARENA.y + ARENA.h) * T - 34), hit = x !== e.x || y !== e.y; e.x = x; e.y = y; return hit; };
    if (e.st !== 'aturdida') { if (P.lamp === e.phase + 1 && lit(e.x, e.y, 30)) { e.shield += 1 / 200; if (e.ph % 6 === 0) burst(e.x + rnd(-30, 30), e.y + rnd(-24, 24), LAMPS[P.lamp].c, 3); } else e.shield = Math.max(0, e.shield - .0015); if (e.shield >= 1) { e.st = 'aturdida'; e.k = 0; e.from = e.hp; Snd.play('abre'); G.shake = 14; say('¡Escudo roto! Usa el arpón.'); } }
    if (e.st === 'aturdida') { e.vx *= .9; e.vy *= .9; e.y += Math.sin(e.k / 12) * .4; const ph = e.hp <= 24 ? 2 : e.hp <= 48 ? 1 : 0; if (e.k > 250 || ph > e.phase) { if (ph > e.phase) { Snd.play('rugido'); G.shake = 20; say('El escudo cambia de color.'); } e.phase = ph; e.shield = 0; e.st = 'mira'; e.k = 0; } lim(); return; }
    if (e.st === 'mira') { e.d = Math.cos(a) < 0 ? -1 : 1; const want = d > 120 ? .03 : -.02; e.vx += Math.cos(a) * want; e.vy += Math.sin(a) * want + Math.sin(e.ph / 30) * .02; e.vx *= .96; e.vy *= .96; e.x += e.vx; e.y += e.vy; lim(); if (e.k > 100 - e.phase * 22) { e.st = Math.random() < .55 ? 'carga' : 'escupe'; e.k = 0; e.n = 0; Snd.play('rugido'); } }
    else if (e.st === 'carga') { if (e.k < 38) { e.vx = -Math.cos(a) * .5; e.vy = -Math.sin(a) * .5; e.d = Math.cos(a) < 0 ? -1 : 1; } else if (e.k === 38) { e.vx = Math.cos(a) * (3.4 + e.phase * .5); e.vy = Math.sin(a) * (3.4 + e.phase * .5); } e.x += e.vx; e.y += e.vy; const hit = lim(); if (e.k > 42 && (hit || e.k > 110)) { if (hit) { G.shake = 14; Snd.play('golpe'); for (let i = 0; i < 4 + e.phase * 2; i++) G.shots.push({ x: rnd(ARENA.x + 2, ARENA.x + ARENA.w - 2) * T, y: ARENA.y * T + 6, vx: 0, vy: rnd(.7, 1.3), c: '#9caec2', life: 240, s: 4 }); } e.vx *= .2; e.vy *= .2; if (++e.n <= e.phase && e.phase > 0) { e.k = 10; } else { e.st = 'mira'; e.k = 0; } } }
    else if (e.st === 'escupe') { e.vx *= .9; e.vy *= .9; if (e.k % 24 === 20) { const n = 5 + e.phase * 2; for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2) * .27; G.shots.push({ x: e.x + e.d * 36, y: e.y + 8, vx: Math.cos(q) * 1.6, vy: Math.sin(q) * 1.6, c: LAMPS[e.phase + 1].c, life: 200, s: 3, glow: 1 }); } Snd.play('disparo'); } if (e.k > 40 + e.phase * 24) { e.st = 'mira'; e.k = 0; } }
  }

  function things() {
    for (const s of [...G.shots]) { s.x += s.vx; s.y += s.vy; if (--s.life < 0 || solid(s.x, s.y)) { G.shots.splice(G.shots.indexOf(s), 1); burst(s.x, s.y, s.c, 4, 1); } else if (hyp(s.x - P.x, s.y - P.y) < 6 + s.s) { hurt(1, s.x, s.y); G.shots.splice(G.shots.indexOf(s), 1); } }
    for (const o of [...G.items]) {
      o.t++; const d = hyp(P.x - o.x, P.y - o.y), mat = o.k in P.bag, full = mat && bagN() >= BAG[lv('bolsa')];
      if (d < 46 && !full && o.t > 14) { o.vx += (P.x - o.x) / d * .3; o.vy += (P.y - o.y) / d * .3; } o.vy += o.k === 'aire' || o.k.startsWith('frag') ? 0 : .012; o.vx *= .94; o.vy *= .94;
      if (o.k === 'aire') { o.y -= .35; o.x += Math.sin(o.t / 16) * .2; if (solid(o.x, o.y) || o.y < SEA * T) { G.items.splice(G.items.indexOf(o), 1); bubble(o.x, o.y, 1); continue; } o.x += o.vx; o.y += o.vy; } else body(o, 4);
      if (o.t > 14 && d < 13) {
        if (full) { if (G.t % 90 === 0) { say('Bolsa llena. Vuelve al faro para vaciarla.'); Snd.play('lleno'); } continue; }
        G.items.splice(G.items.indexOf(o), 1);
        if (mat) { P.bag[o.k]++; G.got++; Snd.play('coge'); part(o.x, o.y - 6, { vx: 0, vy: -.5, txt: '+1', c: '#fff', life: 40 }); if (bagN() >= BAG[lv('bolsa')]) say('Bolsa llena. Vuelve al faro para vaciarla.'); }
        else if (o.k === 'aire') { G.gulp++; P.air = Math.min(AIR[lv('tanque')], P.air + 14); Snd.play('burbuja'); for (let i = 0; i < 5; i++) bubble(o.x, o.y, i % 2); }
        else if (o.k === 'vida') { P.hp = Math.min(HP[lv('traje')], P.hp + 1); Snd.play('coge'); }
        else if (o.k === 'frag3') shard(3);
      } else if (o.t > 3600 && !o.k.startsWith('frag')) G.items.splice(G.items.indexOf(o), 1);
    }
    for (const v of world.vents) { const x = v.x * T + 8, y = v.y * T + 4; if (Math.abs(x - P.x) > 320 || Math.abs(y - P.y) > 320) continue; const q = (G.t + v.x * 53) % (tut() ? 100 : 210); if (q === 0) G.items.push({ k: 'aire', x, y, vx: 0, vy: -.4, t: 0 }); if (q % 22 === 0) bubble(x + rnd(-3, 3), y, q % 44 ? 0 : 1); }
    if (G.mode === 'juego' && D.lost && hyp(D.lost.x - P.x, D.lost.y - P.y) < 16) { const r = D.lost.bag; let n = 0; for (const k in r) while (r[k] > 0 && bagN() < BAG[lv('bolsa')]) { r[k]--; P.bag[k]++; n++; } D.lost = null; Snd.play('tesoro'); say(`Recuperas tu bolsa: ${n} ${n === 1 ? 'material' : 'materiales'}.`); save(); }
    // cardumen
    const mates = G.fish.filter(f => f.with > 0).length;
    for (const f of G.fish) {
      const d = hyp(P.x - f.x, P.y - f.y); if (d > 340) { f.with = 0; continue; }
      if (P.lamp === 1 && lit(f.x, f.y, 20) && (f.with || mates < 5)) { if (!f.with) tip('cardumen', 'Las sardinas te siguen mientras uses la luz azul. Cada una te salva de un golpe.'); f.with = 240; } if (f.with) f.with = P.lamp === 1 ? 240 : f.with - 1;
      const tx = f.with ? P.x + Math.cos(G.t / 40 + f.s * 2) * 26 : f.hx + Math.cos(G.t / 130 + f.s) * 30, ty = f.with ? P.y + Math.sin(G.t / 40 + f.s * 2) * 20 : f.hy + Math.sin(G.t / 90 + f.s * 1.7) * 14;
      f.vx += clamp((tx - f.x) * .003, -.09, .09); f.vy += clamp((ty - f.y) * .003, -.09, .09); if (!f.with && d < 34) { f.vx -= (P.x - f.x) / d * .2; f.vy -= (P.y - f.y) / d * .2; } f.vx *= .95; f.vy *= .95; if (solid(f.x + f.vx, f.y) && !f.with) f.vx *= -1; f.x += f.vx; f.y += f.vy; if (f.y < SEA * T + 6) f.y = SEA * T + 6;
    }
  }
  function shard(i) {
    D.frag[i] = 1; Snd.play('tesoro'); G.shake = 6; burst(P.x, P.y, ['#fff', LAMPS[(i + 1) % 4].c], 40, 3); refill(); save(); UI.sync(true);
    if (i < 3) { P.lamp = i + 1; UI.lampCard(LAMPS[i + 1]); } else UI.card('Lente completa', 'Tienes los cuatro fragmentos. La campana de esta zona te lleva de vuelta al faro.', '#fff0a0');
  }
  function goal() {
    if (tut()) return '';
    if (D.end) return 'El faro brilla. El mar es tuyo.';
    if (D.frag.every(Boolean)) return 'Vuelve al faro y monta la lente';
    if (!D.frag[0]) return lv('tanque') || D.mats.cobre + P.bag.cobre > 4 ? 'Busca el fragmento azul al fondo del arrecife, al oeste' : 'Pica cobre con el arpón y mejora el tanque';
    if (!D.bells[1]) return 'Abre las zarzas del este con la luz azul'; if (!D.frag[1]) return 'Busca el fragmento rojo en el bosque, al sureste';
    if (!D.bells[2]) return 'Duerme la puerta con ojo, al oeste, con la luz roja'; if (!D.frag[2]) return 'Busca el fragmento violeta en la base de la ciudad';
    if (!D.bells[3]) return 'Deshaz la piedra fantasma del este con la luz violeta'; return 'Baja a la Fosa y enfrenta a la Reina, al suroeste';
  }
  function nearby() {
    G.near = null; const nr = (x, y, r) => hyp(P.x - x, P.y - y) < r;
    if (P.x < 31 * T && P.y < (SEA + 3) * T) { if (bagN()) deposit(); if (tut() && D.tut < 6) return; G.near = D.frag.every(Boolean) && !D.end ? { l: 'Montar la lente', f: finish } : { l: 'Taller', f: () => { rest(0); UI.shop(); } }; return; }
    world.bells.forEach((b, i) => { if (i && nr(b.x * T + 8, b.y * T, 34)) { if (!D.bells[i]) { rest(i); say('Campana activada. Aquí recuperas aire y vida, y puedes viajar.', true); } if (nr(b.x * T + 8, b.y * T, 24)) P.air = Math.min(AIR[lv('tanque')], P.air + 1); G.near = { l: 'Campana', f: () => { rest(i); UI.travel(); } }; } });
    world.shards.forEach((s, i) => { if (!D.frag[i] && nr(s.x * T + 8, s.y * T - 8, 20)) shard(i); });
    world.chests.forEach((c, i) => { if (!D.chests.includes(i) && nr(c.x * T + 8, c.y * T + 6, 20)) { D.chests.push(i); Snd.play('tesoro'); burst(c.x * T + 8, c.y * T, ['#ffe26a', '#fff'], 20, 2); drop(['cobre', 'perla', 'perla', 'cristal'][c.z], c.x * T + 8, c.y * T, 5); drop(['perla', 'cristal', 'cristal', 'cristal'][c.z], c.x * T + 8, c.y * T, 2); save(); } });
    world.bottles.forEach((b, i) => { if (!D.letters.includes(i) && nr(b.x * T + 8, b.y * T + 6, 15)) { D.letters.push(i); D.letters.sort((a, c) => a - c); Snd.play('hecho'); save(); UI.letter(i); } });
  }
  function finish() { G.mode = 'final'; G.end = 0; D.end = D.end || Math.round(D.time); save(); Snd.play('tesoro'); UI.sync(true); }

  function tick() {
    G.t++; if (G.shake > 0) G.shake--; if (G.fade > 0) G.fade--;
    for (const p of G.parts) { p.x += p.vx; p.y += p.vy; if (p.g) p.vy += p.g; if (p.bub !== undefined) { p.x += Math.sin(p.life / 8) * .2; if (p.y < SEA * T || solid(p.x, p.y)) p.life = 0; } else if (!p.txt) { p.vx *= .97; p.vy *= .97; } p.life--; } G.parts = G.parts.filter(p => p.life > 0);
    if (G.mode === 'juego') {
      D.time += 1 / 60; player(); if (G.mode === 'juego') { gatesTick(); foes(); if (G.mode === 'juego') things(); if (G.mode === 'juego') nearby(); if (tut()) tutTick(); }
      if (G.t % 15 === 0) { const cx = P.x / T | 0, cy = P.y / T | 0; for (let y = -7; y < 8; y++) for (let x = -10; x < 11; x++) if (x * x / 2 + y * y < 48 && cx + x >= 0 && cx + x < W && cy + y >= 0) D.seen[((cy + y) >> 1) * 40 + ((cx + x) >> 1)] = 1; const z = World.zoneAt(cy); if (z !== G.zone) { G.zone = z; Snd.zone(z); if (cy > SEA + 2) UI.zone(ZONES[z].name); } }
      if (G.t - saveAt > 900) { saveAt = G.t; save(); }
    } else if (G.mode === 'muerta' && ++G.dead > 110) revive();
    else if (G.mode === 'final') { if (++G.end === 520) UI.ending(); }
    let tx, ty;
    if (G.mode === 'titulo' || G.mode === 'final') { Snd.sea(1); tx = G.vh > G.vw ? 48 : 0; ty = G.vh > G.vw ? 0 : SEA * T - G.vh * .8; }
    else { Snd.sea(clamp(1 - (P.y / T - SEA) / 14, 0, 1)); tx = P.x - G.vw / 2 + (Math.cos(P.aim) * 22 + P.vx * 10); ty = P.y - G.vh / 2 + (Math.sin(P.aim) * 16 + P.vy * 8); }
    if (G.slow > 0) G.slow--; const ck = G.mode === 'juego' && G.slow ? .018 + (1 - G.slow / 200) * .05 : .07, c = G.cam; c.fx = clamp((c.fx ?? tx) + (tx - (c.fx ?? tx)) * ck, 0, Math.max(0, W * T - G.vw)); c.fy = clamp((c.fy ?? ty) + (ty - (c.fy ?? ty)) * ck, 0, H * T - G.vh);
    const s = UI.calm ? 0 : G.shake * .3; c.x = Math.round(c.fx + rnd(-s, s)); c.y = Math.round(clamp(c.fy + rnd(-s, s), 0, H * T));
    Snd.music();
  }

  function draw(g) {
    const { cam, vw, vh, t } = G, L = G.lights = [], put = (c, x, y, flip) => { const X = Math.round(x - cam.x), Y = Math.round(y - cam.y); if (X < -110 || Y < -110 || X > vw + 110 || Y > vh + 110) return; if (flip) { g.save(); g.translate(X, Y); g.scale(-1, 1); g.drawImage(c, -(c.width >> 1), -(c.height >> 1)); g.restore(); } else g.drawImage(c, X - (c.width >> 1), Y - (c.height >> 1)); };
    const on = (x, y, m) => Render.onScreen(x, y, cam, vw, vh, m), dawn = D?.end && G.mode !== 'final';
    Render.back(g, cam, vw, vh, t, dawn);
    if (cam.y < SEA * T + 20) {
      for (let i = 0; i < 4; i++) { const x = ((t * (.16 + i * .03) + i * 190) % (vw + 200)) + cam.x - 90; put(S.gaviota[(t / 11 + i * 1.3) % 4 | 0], x, 44 + i * 17 + Math.sin(t / 60 + i) * 6); }
      for (let i = 0; i < 9; i++) { const q = (t / 1.6 + i * 22) % 198; g.globalAlpha = Math.max(0, .5 - q / 400); const z = 2 + q / 34 | 0; g.fillStyle = '#ffe0d0'; g.fillRect(9 * T + 3 - q * .22 + Math.sin(q / 16 + i) * 3 - cam.x | 0, 13 * T - 58 - q * .42 - cam.y | 0, z, z); } g.globalAlpha = 1;
      put(S.arbol, 17, 13 * T - 38); put(S.valla, 11 * T - 6, 13 * T - 7); put(S.arbusto[0], 10 * T + 8, 13 * T - 9); put(S.arbusto[1], 2 * T + 4, 13 * T - 8);
      put(S.barca, 33 * T, SEA * T - 19 + Math.round(Math.sin(t / 34) * 1.5));
      put(S.faro, 6 * T, 13 * T - 66); put(S.puesto, 14 * T + 6, 13 * T - 28); put(S.pulpo[t / 14 % 4 | 0], 14 * T + 5, 13 * T - 33 + Math.round(Math.sin(t / 30)));
      g.fillStyle = '#643a3e'; for (let x = 17 * T; x < 25 * T; x += 22) g.fillRect(x + 5 - cam.x, 14 * T - cam.y, 4, 62); // muelle
      for (let x = 16 * T + 8; x < 25 * T; x += 8) { g.fillStyle = (x / 8) % 3 ? '#c4865a' : '#945a44'; g.fillRect(x - cam.x, 14 * T - 4 - cam.y, 7, 5); g.fillStyle = '#e8b884'; g.fillRect(x - cam.x, 14 * T - 4 - cam.y, 7, 1); g.fillStyle = '#643a3e'; g.fillRect(x - cam.x, 14 * T + 1 - cam.y, 8, 1); }
      g.fillStyle = '#3a2038'; g.fillRect(24 * T + 2 - cam.x, 13 * T - 8 - cam.y, 2, 20); g.fillStyle = '#ffd76a'; g.fillRect(24 * T - cam.x, 13 * T - 14 - cam.y, 6, 7);
    }
    Render.decor(g, cam, vw, vh, t, L, false);
    for (const v of world.vents) if (on(v.x * T, v.y * T)) put(S.burbujero, v.x * T + 8, v.y * T + 13);
    Render.terrain(g, cam, vw, vh, t); Render.gates(g, cam, vw, vh, t, G.openT, L);
    for (const f of world.flows) if (on(f.x * T + 60, f.y * T, 160)) for (let i = 0; i < 16; i++) { const q = ((Px.hash(i, f.x) * f.w * T + t * 2.2 * f.d) % (f.w * T) + f.w * T) % (f.w * T), y = f.y * T + Px.hash(i, f.y, 2) * f.h * T; g.fillStyle = '#d8fff44a'; g.fillRect(f.x * T + q - cam.x | 0, y - cam.y | 0, 7 + i % 4 * 3, 1); }
    world.bells.forEach((b, i) => { if (i && on(b.x * T, b.y * T)) { const a = !!D?.bells[i]; put(S.campana[+a], b.x * T + 8, b.y * T - 6); L.push({ x: b.x * T + 8, y: b.y * T - 8, r: a ? 74 : 30, c: '#ffd58a', p: a ? .9 : .4 }); } });
    world.shards.forEach((s, i) => { const x = s.x * T + 8, y = s.y * T; if (!on(x, y)) return; put(S.pedestal, x, y + 24); if (!D?.frag[i]) { const Y = y - 6 + Math.sin(t / 24) * 3; put(S.fragmento[i], x, Y); L.push({ x, y: Y, r: 80, c: LAMPS[i + 1].c, p: .9 }); if (t % 9 === 0) part(x + rnd(-12, 12), Y + rnd(-10, 10), { vy: -.4, vx: 0, c: LAMPS[i + 1].c, life: 40, glow: 1 }); } });
    world.chests.forEach((c, i) => on(c.x * T, c.y * T) && put(S.cofre[+!!D?.chests.includes(i)], c.x * T + 8, c.y * T + 7));
    world.bottles.forEach((b, i) => { if (!D?.letters.includes(i) && on(b.x * T, b.y * T)) { put(S.botella, b.x * T + 8, b.y * T + 5 + Math.round(Math.sin(t / 30) * 1.5)); L.push({ x: b.x * T + 8, y: b.y * T + 5, r: 26, c: '#a8f0a0', p: .5 }); } });
    for (const n of G.nodes || []) if (on(n.X, n.Y)) { put(n.k === 'perla' ? S.perla[+clam(n)] : S[n.k], n.X, n.y * T + (n.k === 'cristal' ? 6 : 9)); if (n.k === 'cristal') L.push({ x: n.X, y: n.Y - 3, r: 34, c: '#a47aff', p: .6 }); else if ((t + n.x * 31) % 130 < 9) { g.fillStyle = '#fff'; const X = n.X - cam.x - 3 | 0, Y = n.Y - cam.y - 4 | 0; g.fillRect(X - 1, Y, 3, 1); g.fillRect(X, Y - 1, 1, 3); } }
    if (D?.lost && on(D.lost.x, D.lost.y)) { put(S.saco, D.lost.x, D.lost.y); L.push({ x: D.lost.x, y: D.lost.y, r: 50, c: '#ffd58a', p: .8 }); }
    for (const f of G.fish) if (on(f.x, f.y, 10)) { put(S.sardina[(t / 5 + f.s) % 4 | 0], f.x, f.y, f.vx < 0); if (f.with) L.push({ x: f.x, y: f.y, r: 14, c: '#5ab4ff', p: .5 }); }
    for (const e of G.foes) {
      if (!on(e.x, e.y, 90)) continue; const fl = e.d < 0, k = e.ph; g.globalAlpha = e.hit && e.hit % 4 > 1 ? .35 : 1;
      if (e.t === 'medusa') { put(S.medusa[k / 9 % 6 | 0], e.x, e.y + 5); L.push({ x: e.x, y: e.y, r: 32, c: e.calm ? '#5ab4ff' : '#ff7ab8', p: .6 }); }
      else if (e.t === 'barracuda') { const s = e.st === 1; put(S.barracuda[k / (e.st ? 3 : 8) % 4 | 0], e.x + (s ? rnd(-1, 1) : 0), e.y, fl); if (s) mark(g, e.x - cam.x, e.y - cam.y - 16); }
      else if (e.t === 'globo') put((e.st > 0 ? S.globoG : S.globo)[k / 7 % 4 | 0], e.x, e.y, fl);
      else if (e.t === 'morena') { const n = Math.ceil((e.ext + 14) / 6); for (let i = n; i > 0; i--) { const q = i / n, x = e.x - e.d * i * 6; if ((x - e.hx) * e.d > -17) put(S.morenaCuerpo, x, e.y - (e.ty || 0) * clamp(e.ext / 62, 0, 1) * q + Math.sin(k / 9 + i) * 1.5); } put(S.morenaCabeza[+(e.st === 1 || e.st === 2)], e.x, e.y, fl); if (e.st === 1) mark(g, e.x - cam.x, e.y - cam.y - 14); }
      else if (e.t === 'anima') { g.globalAlpha = e.l ? .4 + e.hp / 200 : .8; put(S.anima[k / 9 % 6 | 0], e.x, e.y + Math.sin(k / 20) * 2, fl); L.push({ x: e.x, y: e.y, r: 34, c: '#6aa0ff', p: .5 }); }
      else if (e.t === 'erizo') put(S.erizo, e.x, e.y);
      else if (e.t === 'rape') { put(S.rape[+(e.st > 0)][k / 8 % 4 | 0], e.x, e.y, fl); const x = e.x + e.d * 20, y = e.y - 15 + Math.sin(k / 20) * 2; g.strokeStyle = '#76466e'; g.beginPath(); g.moveTo(e.x + e.d * 6 - cam.x, e.y - 10 - cam.y); g.quadraticCurveTo(e.x + e.d * 12 - cam.x, e.y - 24 - cam.y, x - cam.x, y - cam.y); g.stroke(); g.fillStyle = '#e8d4ff'; g.fillRect(x - 2 - cam.x | 0, y - 2 - cam.y | 0, 4, 4); L.push({ x, y, r: 34, c: '#a47aff', p: .7 }); }
      else if (e.t === 'reina') {
        const o = e.st === 'carga' || e.st === 'escupe' || e.st === 'aturdida', x = e.x + e.d * 50, y = e.y - 40 + Math.sin(k / 22) * 4, c = LAMPS[e.phase + 1].c; put(S.reina[+o][k / 9 % 4 | 0], e.x + (e.st === 'carga' && e.k < 38 ? rnd(-2, 2) : 0), e.y, e.d < 0);
        g.strokeStyle = '#983a78'; g.lineWidth = 2; g.beginPath(); g.moveTo(e.x + e.d * 12 - cam.x, e.y - 24 - cam.y); g.quadraticCurveTo(e.x + e.d * 24 - cam.x, e.y - 66 - cam.y, x - cam.x, y - cam.y); g.stroke(); g.lineWidth = 1; g.fillStyle = '#fff'; g.fillRect(x - 4 - cam.x | 0, y - 4 - cam.y | 0, 8, 8);
        L.push({ x, y, r: 90, c: e.st === 'duerme' ? '#ffd58a' : c, p: 1 }); if (e.st !== 'aturdida' && e.st !== 'duerme') { g.fillStyle = c; for (let i = 0; i < 46; i++) { const q = i / 46 * TAU + t / 60; if ((i + (t >> 3)) % 6 > e.shield * 6) g.fillRect(e.x + Math.cos(q) * 60 - cam.x | 0, e.y + Math.sin(q) * 48 - cam.y | 0, 2, 2); } L.push({ x: e.x, y: e.y, r: 84, c, p: .4 }); } else if (e.st === 'aturdida') L.push({ x: e.x, y: e.y, r: 80, c: '#fff0d0', p: .6 });
      }
      g.globalAlpha = 1;
    }
    { const [x, y] = at(world.cove.buoy), Y = SEA * T + 1 + Math.round(Math.sin(t / 30) * 1.5); if (on(x, y)) { g.fillStyle = '#8a6a5a'; for (let q = Y + 10; q < y; q += 3) g.fillRect(x - cam.x + Math.round(Math.sin(t / 50 + q / 14) * 1.5), q - cam.y, 1, 2); put(S.boya, x, y + Math.round(Math.sin(t / 30) * 2)); L.push({ x, y: y - 8, r: 26, c: '#ffe9a0', p: .5 }); } }
    if (G.horse && tut()) { const h = G.horse, Y = h.y + Math.sin(t / 22) * 3; put(S.caballito[t / 8 % 6 | 0], h.x, Y, h.x < P.x === h.seen >= 1 ? false : h.seen < 1); if (h.seen) L.push({ x: h.x, y: Y, r: 20 + h.seen * 16, c: '#ffd58a', p: .7 }); }
    for (const o of G.items) { if (!on(o.x, o.y, 10)) continue; if (o.k === 'aire') put(S.burbuja[3], o.x, o.y); else if (o.k === 'vida') put(S.corazon[1], o.x, o.y); else if (o.k === 'frag3') { put(S.fragmento[3], o.x, o.y); L.push({ x: o.x, y: o.y, r: 90, c: '#fff0a0', p: 1 }); } else { put(S.item[o.k], o.x, o.y); L.push({ x: o.x, y: o.y, r: 16, c: '#fff0d0', p: .5 }); } }
    for (const s of G.shots) { g.fillStyle = s.c; g.fillRect(s.x - s.s / 2 - cam.x | 0, s.y - s.s / 2 - cam.y | 0, s.s + 1, s.s + 1); g.fillStyle = '#fff'; g.fillRect(s.x - cam.x | 0, s.y - cam.y | 0, 1, 1); if (s.glow) L.push({ x: s.x, y: s.y, r: 18, c: s.c, p: .7 }); }
    let beam = null;
    if (P && (G.mode === 'juego' || G.mode === 'muerta')) {
      const h = P.harp; if (h) { g.strokeStyle = '#d2e0dc'; g.beginPath(); g.moveTo(P.x - cam.x, P.y + 4 - cam.y); g.lineTo(h.x - cam.x, h.y - cam.y); g.stroke(); g.save(); g.translate(Math.round(h.x - cam.x), Math.round(h.y - cam.y)); g.rotate(h.a); g.drawImage(S.arpon, -10, -2); g.restore(); }
      if (G.mode === 'muerta') g.globalAlpha = Math.max(0, 1 - G.dead / 70);
      if (!(P.inv > 0 && P.dash <= 0 && P.inv % 8 < 3)) put(S.diver[clamp(Math.round(P.tilt * 1.5), -3, 3) + 3][P.kick * 1.2 % 8 | 0], P.x, P.y, P.face < 0); g.globalAlpha = 1;
      const l = LAMPS[P.lamp]; L.push({ x: P.x, y: P.y, r: 44, c: l.c, p: .6, soft: 1 });
      if (P.y > SEA * T + 6 && G.mode === 'juego') beam = { pts: Render.cone(P.x + P.face * 9, P.y + 6, P.aim, .47, range(), solid), r: range(), c: l.c };
    }
    for (const p of G.parts) { const x = p.x - cam.x | 0, y = p.y - cam.y | 0; if (p.bub !== undefined) g.drawImage(S.burbuja[p.bub], x, y); else if (!p.txt) { g.fillStyle = p.c; g.fillRect(x, y, p.s, p.s); } }
    Render.decor(g, cam, vw, vh, t, L, true);
    // nieve marina
    g.fillStyle = '#d8f4ff'; for (let i = 0; i < 46; i++) { const x = ((Px.hash(i, 1) * 700 - cam.x * (.8 + i % 4 * .15) + t * .06) % vw + vw) % vw | 0, y = ((Px.hash(i, 2) * 700 - cam.y * (.8 + i % 4 * .15) + t * (.08 + i % 3 * .05)) % vh + vh) % vh | 0; if (y + cam.y > SEA * T + 12) { g.globalAlpha = .18 + (i % 4) * .12; g.fillRect(x, y, 1, 1); } } g.globalAlpha = 1;
    Render.lighting(g, cam, vw, vh, L, beam);
    Render.surface(g, cam, vw, vh, t, dawn);
    if (cam.y < 13 * T) lens(g);
    if (P && G.mode === 'juego' && tut()) guide(g);
    if (P && P.air < 15 && G.mode === 'juego') { g.fillStyle = `rgba(200,20,60,${(.12 + .1 * Math.sin(t / 9)) * (1 - P.air / 15)})`; g.fillRect(0, 0, vw, vh); }
    const fade = G.mode === 'muerta' ? clamp((G.dead - 60) / 45, 0, 1) : (G.fade || 0) / 30; if (fade) { g.fillStyle = '#050410'; for (let y = 0; y < vh; y += 4) for (let x = 0; x < vw; x += 4) if (Px.bay(x >> 2, y >> 2) < fade) g.fillRect(x, y, 4, 4); }
  }
  // Flecha hacia el objetivo del tutorial; se pega al borde si queda fuera de la pantalla
  function guide(g) {
    const s = TUT[D.tut], to = s.to?.(); if (!to) return; const m = 26, X = to[0] - G.cam.x, Y = to[1] - G.cam.y - 24, x = clamp(X, m, G.vw - m), y = clamp(Y, m + 40, G.vh - m - 30), out = x !== X || y !== Y, b = Math.round(Math.sin(G.t / 12) * 2);
    const px = (a, c, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x + a), Math.round(y + c), w, h); };
    if (!out) for (const [d, col] of [[1, '#3a2038'], [0, '#ffe26a']]) { px(-2 - d, b - 9 - d, 4 + 2 * d, 7 + 2 * d, col); for (let i = 0; i < 5; i++) px(-5 + i - d, b - 2 + i, 10 - 2 * i + 2 * d, 1 + d, col); }
    else { const a = Math.atan2(Y - y, X - x); for (const [q, col] of [[7, '#3a2038'], [5, '#ffe26a']]) { g.fillStyle = col; g.beginPath(); for (const [k, e] of [[0, 1.6], [2.4, 1], [-2.4, 1]]) g.lineTo(x + Math.cos(a + k) * q * e + b * Math.cos(a), y + Math.sin(a + k) * q * e + b * Math.sin(a)); g.fill(); } }
    const k = s.prog?.(); if (k) { px(-13, 12, 26, 5, '#3a2038'); px(-12, 13, 24 * k, 3, '#8ce0e4'); }
  }
  const mark = (g, x, y) => { g.fillStyle = '#ffe26a'; g.fillRect(x - 1 | 0, y - 5 | 0, 2, 5); g.fillRect(x - 1 | 0, y + 1 | 0, 2, 2); };
  // La lámpara del faro: más viva con cada fragmento
  function lens(g) {
    const n = D ? D.frag.filter(Boolean).length : 0, x = 6 * T - 19 - G.cam.x, y = 13 * T - 111 - G.cam.y, full = D?.end, k = G.mode === 'final' ? Math.min(1, G.end / 200) : full ? 1 : 0;
    g.globalCompositeOperation = 'lighter';
    if (n) { const l = Px.light(12 + n * 7 + k * 40, '#ffe9a0', .3 + n * .15); g.drawImage(l, x - l.width / 2 | 0, y - l.height / 2 | 0); }
    if (k) { const a = Math.sin(G.t / 130) * .5 + .12; for (const s of [0, Math.PI]) for (let i = 3; i > 0; i--) { g.fillStyle = `rgba(255,232,160,${.13 * k})`; const w = .03 + i * .035; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + s - w) * 700 * k, y + Math.sin(a + s - w) * 700 * k); g.lineTo(x + Math.cos(a + s + w) * 700 * k, y + Math.sin(a + s + w) * 700 * k); g.fill(); } }
    if (G.mode === 'final' && G.end > 300) { const q = Math.min(1, (G.end - 300) / 120) * (.6 + .4 * Math.sin(G.end / 14)), l = Px.light(90, '#a47aff', .6); g.globalAlpha = Math.max(0, q); g.drawImage(l, G.vw * .7 - 90 | 0, G.vh - 70); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  function init(seed) { world = G.world = World.generate(seed); Render.init(world); Render.warm(); D = G.D = read(); G.nodes = []; }
  Object.assign(G, { tutNext, tutSkip, tutRedo, tut, TUT, init, tick, draw, begin, fresh, read, save, travel, buy, goal, lv, bagN, max: () => ({ hp: HP[lv('traje')], air: AIR[lv('tanque')], bag: BAG[lv('bolsa')] }), setLamp(i) { if (P && (i === 0 || D.frag[i - 1]) && P.lamp !== i) { P.lamp = i; Snd.play('luz'); UI.sync(true); } }, nextLamp(s) { let i = P.lamp; do i = (i + s + 4) % 4; while (i && !D.frag[i - 1]); G.setLamp(i); }, snap });
  globalThis.G = G;
})();
