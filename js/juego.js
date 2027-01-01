// Savia: guardianes, criaturas, mundo persistente y cámara compartida.
(function () {
  const { T, HW, HH, K, hard, body, step } = Fis, S = Arte, { sin, cos, abs, max, min, floor, round, hypot, atan2 } = Math, TAU = Math.PI * 2, VW = 512, VH = 288;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const DON = {
    doble: { n: 'Flor de viento', d: 'Salta otra vez en el aire.', k: 1 }, impulso: { n: 'Impulso solar', d: 'Avanza como un rayo, también en el aire. Rompe la roca agrietada.', k: 3 },
    garra: { n: 'Zarpa de hoja', d: 'Agárrate a las paredes y salta de una a otra. Tu tajo ya corta las raíces verdes.', k: 1 }, canto: { n: 'Canto del búho', d: 'Un eco que golpea a tu alrededor. Rompe el cristal morado y las raíces negras.', k: 2 },
  };
  const MEM = ['El árbol no siempre tuvo jardineros. Primero tuvo cuatro hermanos.', 'La quinta hermana regaba de noche, cuando nadie miraba.', 'Aquí dormía la tortuga, antes de que le creciera un cerezo encima.', 'El escarabajo empujaba el sol cada mañana. Un día no quiso soltarlo.', 'Las hojas caen para que las raíces tengan manta.', 'La madre de las setas recuerda el nombre de todo lo que ha caído.', 'Dimos tres golpes en la roca y la roca contestó.', 'El búho voló hasta la corona y volvió sin canción.', 'La quinta hermana se quedó sola para que el invierno terminara. Nadie le avisó de que había terminado.'];
  const SIGN = { salto: k => `${k[0]} para moverte. ${k[1]} para saltar: mantenlo y subes más.`, ataque: k => `${k[2]} para atacar. Arriba o abajo, y el tajo va hacia allí. Golpear hacia abajo en el aire te hace rebotar.`, curar: k => `Cada golpe te da savia. Quédate en el suelo y mantén abajo para curarte.` };
  const TILE = { 4: ['Una roca agrietada. Pide un golpe muy fuerte.', 'impulso', 'Atraviésala con el impulso.'], 5: ['Cristal morado. Vibra con cada sonido.', 'canto', 'Mantén el ataque y suéltalo para cantar.'], 9: ['Raíces verdes, demasiado duras para tu hoja.', 'garra', ''], 10: ['Raíces negras. El ruido las encoge.', 'canto', 'Mantén el ataque y suéltalo para cantar.'] };
  const G = { mode: 'titulo', t: 0, P: [], foes: [], shots: [], parts: [], things: [], haz: [], cam: { x: 0, y: 0 }, shake: 0, stop: 0, fade: 0, S, DON, MEM, VW, VH };
  let W, D, cv, g, amb = [];
  const fresh = () => ({ v: 1, ab: {}, hearts: [], savia: [], mem: [], altars: [0], at: 0, rooms: [], broke: [], bosses: [], tips: {}, time: 0, deaths: 0, end: 0, met: 0, blade: 0 });
  const KEY = 'savia.v1', read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d?.v === 1 ? { ...fresh(), ...d } : null; } catch { return null; } }, save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch {} };
  const hpMax = () => 5 + D.hearts.length, sapMax = () => 6 + 3 * D.savia.length, dmg = () => 1 + D.blade * .5, alive = () => G.P.filter(p => !p.down);
  const at = (x, y) => x < 0 || y < 0 || x >= W.W || y >= W.H ? 1 : W.m[y * W.W + x], atp = (x, y) => at(floor(x / T), floor(y / T));
  const near = (x, y) => alive().reduce((b, p) => !b || hypot(p.x - x, p.y - y) < hypot(b.x - x, b.y - y) ? p : b, null);

  // --- partículas
  const part = (x, y, vx, vy, c, life = 30, o = {}) => { if (G.parts.length < 420) G.parts.push({ x, y, vx, vy, c, life, l0: life, s: 2, g: 0, ...o }); };
  const burst = (x, y, cs, n = 10, v = 2, o = {}) => { for (let i = 0; i < n; i++) { const a = rnd(TAU), q = rnd(.3, 1) * v; part(x, y, cos(a) * q, sin(a) * q, pick(cs), rnd(16, 40), { s: rnd() < .4 ? 3 : 2, ...o }); } };
  const ROCK = () => Escena.BIO[G.room.z].roca.slice(2), quake = v => { G.shake = max(G.shake, v); };
  const toast = s => UI.toast(s);

  // --- mundo
  function build() { W = Mundo.build(); W.ver = 0; W.at = at; W.smash = (x, y) => breakT(x, y); for (const i of D.broke) W.m[i] = 0; G.W = W; }
  function breakT(x, y) { const v = at(x, y); if (v < 4 || v === 6 || v === 7 || v === 8) return; const q = [[x, y]]; let n = 0; while (q.length) { const [a, b] = q.pop(); if (at(a, b) !== v) continue; W.m[b * W.W + a] = 0; D.broke.push(b * W.W + a); n++; burst(a * T + 8, b * T + 8, v === 4 ? ROCK() : v === 5 ? Px.R.morado.slice(2) : Px.R.verde.slice(1), 8, 2.6, { g: .12 }); q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } if (n) { Snd.play('rompe'); quake(6); save(); } }
  function lock(on) { const r = G.room; if (on) { G.locked = []; const f = (x, y) => { if (!hard(at(x, y))) { G.locked.push([y * W.W + x, at(x, y)]); W.m[y * W.W + x] = 7; } }; for (let y = r.y; y < r.y + r.h; y++) { f(r.x, y); f(r.x + r.w - 1, y); } for (let x = r.x + 1; x < r.x + r.w - 1; x++) { f(x, r.y); f(x, r.y + r.h - 1); } } else { for (const [i, v] of G.locked || []) W.m[i] = v; G.locked = null; } }

  function enter(r, who) {
    lock(false); const old = G.room; G.room = r; G.foes = []; G.shots = []; G.haz = []; G.things = []; G.boss = null; G.wind = 0; G.fade = 16; amb = [];
    if (!D.rooms.includes(r.id)) D.rooms.push(r.id);
    for (const e of W.ents) if (e.room === r.id) {
      const x = e.x * T + 8, y = e.y * T + T;
      if (e.t === 'jefe') { if (!D.bosses.includes(e.k)) G.bossAt = { ...e, x, y }; continue; }
      if (ENE[e.t]) { spawn(e.t, x, y, e.k); continue; } if ({ corazon: D.hearts, savia: D.savia, recuerdo: D.mem }[e.t]?.includes(e.i)) continue; G.things.push({ ...e, x, y });
    }
    if (!W.ents.some(e => e.room === r.id && e.t === 'jefe' && !D.bosses.includes(e.k))) G.bossAt = null;
    if (who) gather(who, old); Snd.zone(r.z); Snd.boss(0); if (old?.z !== r.z || G.mode === 'titulo') UI.zone(['Primavera', 'Verano', 'Otoño', 'Invierno', 'El corazón del árbol'][r.z], r.name); else UI.zone('', r.name); snap();
  }
  const gather = (who, all) => { G.P.forEach((p, i) => { if (p === who || (p.down && !all)) return; for (let k = 0; k < 8; k++) part(p.x + rnd(-8, 8), p.y + rnd(-8, 8), 0, -.5, p.g.luz, 26); const X = [0, -13, 13, -25, 25].slice(i).concat(0).map(d => who.x + d).find(x => [-HW, HW].every(o => [-HH, 0, HH - 1].every(q => { const v = atp(x + o, who.y + q); return !hard(v) && v !== 3; }) && atp(x + o, who.y + HH + 6) !== 3)) ?? who.x; Object.assign(p, { x: X, y: who.y, vx: 0, vy: who.vy, dash: 0, ground: 0, out: 0, warp: 14 }); p.safe = { ...who.safe }; }); };
  const snap = () => { const c = aim(); G.cam.fx = c[0]; G.cam.fy = c[1]; };
  function aim() { const a = alive(), r = G.room, l = G.lead && !G.lead.down ? G.lead : a[0] || G.P[0]; if (!l) return [G.cam.fx || 0, G.cam.fy || 0]; let x = 0, y = 0, n = 0; for (const p of a.length ? a : [l]) if (abs(p.x - l.x) < VW - 70 && abs(p.y - l.y) < VH - 50) { x += p.x; y += p.y; n++; } x = n ? x / n : l.x; y = n ? y / n : l.y; if (a.length === 1) x += l.face * 26; return [clamp(x - VW / 2, r.x * T, (r.x + r.w) * T - VW), clamp(y - VH * .56, r.y * T, (r.y + r.h) * T - VH)]; }

  // --- guardianes
  const mk = (u, dev, x, y) => ({ ...body(x, y), u, g: S.GU[u], dev, hp: hpMax(), sap: 0, inv: 0, at: 0, adir: 0, combo: 0, heal: 0, ch: 0, hurt: 0, down: 0, rev: 0, t: 0, act: 0, out: 0, warp: 0, safe: { x, y } });
  const altar = id => { const e = W.ents.find(e => e.t === 'altar' && e.id === id); return [e.x * T + 8, e.y * T + T - HH - 1, e]; };
  function begin(d, slots) { D = G.D = d; build(); const [x, y] = d.rooms.length ? altar(D.at) : [W.start.x * T + 8, W.start.y * T + 8]; G.slots = slots; G.P = slots.map((s, i) => mk(s.u, s.dev, x + i * 12 - slots.length * 5, y)); G.lead = G.P[0]; G.room = null; G.mode = 'juego'; G.parts = []; enter(W.roomAt(floor(x / T), floor(y / T))); save(); UI.sync(); }
  function party(slots) { G.slots = slots; const l = G.lead; G.P = slots.map(s => { const o = G.P.find(p => p.u === s.u); if (o) { o.dev = s.dev; return o; } return mk(s.u, s.dev, l.x, l.y - 2); }); if (!G.P.includes(l)) G.lead = G.P[0]; }
  function rest(id, heal = true) { D.at = id; if (!D.altars.includes(id)) D.altars.push(id); for (const p of G.P) { p.hp = hpMax(); if (heal) p.sap = max(p.sap, 3); if (p.down) { p.down = 0; Object.assign(p, { x: G.lead.x, y: G.lead.y }); } p.inv = 60; } save(); }
  function travel(id) { const [x, y] = altar(id); G.P.forEach((p, i) => Object.assign(p, { x: x + i * 10 - G.P.length * 5 + 5, y, vx: 0, vy: 0, dash: 0, down: 0 })); rest(id); enter(W.roomAt(floor(x / T), floor(y / T))); G.mode = 'juego'; UI.sync(); }

  function hurt(p, x, o = {}) {
    if (p.inv > 0 || p.down || G.mode !== 'juego' || (p.dash && o.dodge !== false && p.dash > 2)) return; p.hp--; p.inv = 90; p.hurt = 16; p.heal = p.ch = 0; p.dash = 0; if (!o.spike) { p.vx = (p.x < x ? -1 : 1) * 3.2; p.vy = -3; p.lock = 9; } G.stop = 7; quake(5); Snd.play('dano'); Ctl.rumble(p.dev, 160, .7); burst(p.x, p.y, ['#fff', p.g.luz, '#ff5a6a'], 12, 2.6);
    if (p.hp <= 0) { p.down = 1; p.rev = 0; p.vx = p.vy = 0; Snd.play('cae'); if (G.P.length > 1 && alive().length) { toast(`${p.g.n} vuelve a ser semilla. Acércate y mantén abajo para despertarlo.`.replace('despertarlo', 'traer de vuelta')); } if (!alive().length) { G.mode = 'muerte'; G.dt = 0; D.deaths++; save(); } }
  }
  function heal(p, n) { p.hp = min(hpMax(), p.hp + n); }

  function player(p) {
    const I = Ctl.read(p.dev); p.I = I; p.t++; if (p.warp) p.warp--; if (p.inv) p.inv--; if (p.hurt) p.hurt--;
    if (p.down) { const q = alive().find(o => hypot(o.x - p.x, o.y - p.y) < 26 && o.I?.down && o.ground); p.rev = q ? p.rev + 1 : max(0, p.rev - 2); if (q && p.t % 4 === 0) part(p.x + rnd(-9, 9), p.y + 8, 0, -1, q.g.luz, 24); if (p.rev > 55) { p.down = 0; p.hp = 2; p.inv = 90; p.rev = 0; Snd.play('cura'); burst(p.x, p.y, [p.g.luz, '#fff'], 22, 2.4); } if (hypot(p.x - G.lead.x, p.y - G.lead.y) > 330) { p.x = G.lead.x; p.y = G.lead.y - 8; } return; }
    p.act = p.act * .97 + (I.x ? .03 : 0); const healing = I.down && p.ground && !I.x && !p.at && p.hp < hpMax() && p.sap >= 3 && !alive().some(o => 0);
    if (healing && !I.jump) { p.heal++; if (p.heal > 8 && p.t % 3 === 0) { const a = rnd(TAU); part(p.x + cos(a) * 20, p.y + sin(a) * 16, -cos(a) * .9, -sin(a) * .7, p.g.luz, 20); } if (p.heal >= 52) { p.heal = 0; p.sap -= 3; heal(p, 1); Snd.play('cura'); burst(p.x, p.y, ['#63e0a0', '#c8ffc0', '#fff'], 16, 2); } } else p.heal = 0;
    const wind = G.wind && !p.ground ? G.wind * 1 : G.wind * .55, ev = step(p, { x: p.heal > 8 ? 0 : I.x, jump: I.jump, held: I.held, down: I.down, dash: I.dash }, W, D.ab); if (wind) { const nx = p.x + wind; if (!hard(atp(nx + Math.sign(wind) * HW, p.y)) && !hard(atp(nx + Math.sign(wind) * HW, p.y + HH - 1)) && !hard(atp(nx + Math.sign(wind) * HW, p.y - HH + 1))) p.x = nx; }
    const grass = () => Escena.BIO[G.room.z].pasto.slice(2);
    if (ev & 1) { Snd.play('salto'); for (let i = 0; i < 5; i++) part(p.x + rnd(-5, 5), p.y + HH, rnd(-.8, .8), rnd(-.6, 0), pick(grass()), 18); } if (ev & 2) { Snd.play('doble'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; part(p.x + cos(a) * 7, p.y + HH + sin(a) * 2, cos(a) * 1.6, .5 + sin(a) * .4, i % 2 ? '#ffc2bd' : '#fff', 24); } } if (ev & 4) { Snd.play('impulso'); burst(p.x, p.y, [p.g.luz, '#fff'], 10, 1.6); } if (ev & 8) { Snd.play('aterriza'); p.sq = 7; for (let i = 0; i < 6; i++) part(p.x + rnd(-6, 6), p.y + HH, rnd(-1.3, 1.3), rnd(-.7, 0), pick(grass()), 18, { g: .05 }); } if (ev & 32) { Snd.play('rebota'); burst(p.x, p.y + 8, ['#ffd0a0', '#ff8a5c'], 10, 2); } if (p.sq) p.sq--;
    if (p.dash) part(p.x, p.y, 0, 0, p.g.luz, 10, { ghost: [p.g, p.face], u: p.u }); if (p.wall && p.t % 5 === 0) part(p.x + p.wall * 6, p.y + 4, -p.wall * .3, .4, pick(grass()), 20);
    if (p.ground && !p.spike && p.t % 6 === 0 && !p.inv && at(floor(p.x / T), floor((p.y + HH + 3) / T)) !== 0 && atp(p.x - 14, p.y + 4) !== 3 && atp(p.x + 14, p.y + 4) !== 3) p.safe = { x: p.x, y: p.y };
    if (p.spike && !p.warp) { const had = p.inv; p.inv = 0; hurt(p, p.x, { spike: 1, dodge: false }); if (p.hp <= 0) { p.x = p.safe.x; p.y = p.safe.y; } else { p.inv = max(70, had); Object.assign(p, { x: p.safe.x, y: p.safe.y, vx: 0, vy: 0, dash: 0, warp: 20, lock: 14 }); burst(p.x, p.y, [p.g.luz], 12, 1.5); } }
    // ataque
    if (p.at) p.at--; if (I.atk && p.at < 4 && !p.hurt) { p.at = 17; p.hits = new Set(); p.combo ^= 1; p.heal = 0; p.adir = I.up ? -1 : I.down && !p.ground ? 1 : 0; p.aface = p.wall ? -p.wall : p.face; Snd.play('tajo'); }
    if (p.at > 7) swing(p);
    if (I.atkH && D.ab.canto) { p.ch++; if (p.ch === 34) Snd.play('aviso'); if (p.ch > 12 && p.t % 3 === 0) { const a = rnd(TAU), q = p.ch > 34 ? 14 : 24; part(p.x + cos(a) * q, p.y + sin(a) * q, -cos(a) * .8, -sin(a) * .8, p.ch > 34 ? '#fff' : '#dcc4ff', 16); } } else { if (p.ch > 34) { G.haz.push({ t: 'canto', x: p.x, y: p.y, r: 6, p, hit: new Set() }); Snd.play('canto'); } p.ch = 0; }
    if (I.e.u && p.ground) use(p);
  }
  function swing(p) {
    const d = p.adir, f = p.aface, cx = p.x + (d ? 0 : f * 19), cy = p.y + (d ? d * 21 : -2), w = d ? 17 : 20, h = d ? 19 : 15, box = (x, y, a, b) => abs(x - cx) < w + a && abs(y - cy) < h + b;
    const bounce = () => { if (d > 0) { p.vy = -5.3; p.jumps = 1; p.adash = 1; p.held = 0; } else if (!d && !p.hits.kb) { p.hits.kb = 1; p.vx = -f * 1.6; } };
    for (const e of G.foes) if (!p.hits.has(e) && !e.ghost && box(e.x, e.y, e.w, e.h)) { p.hits.add(e); strike(e, dmg(), p.x, p); bounce(); p.sap = min(sapMax(), p.sap + 1); }
    for (const s of G.shots) if (!s.dead && !s.mine && box(s.x, s.y, 5, 5)) { s.dead = 1; burst(s.x, s.y, [s.c, '#fff'], 8, 1.8); Snd.play('golpe'); bounce(); }
    for (let y = floor((cy - h) / T); y <= floor((cy + h) / T); y++) for (let x = floor((cx - w) / T); x <= floor((cx + w) / T); x++) { const v = at(x, y), q = TILE[v]; if (!q) continue; if (v === 9 && D.ab.garra) { breakT(x, y); continue; } if (!p.hits.wall) { p.hits.wall = 1; Snd.play('no'); burst(cx, cy, ROCK(), 4, 1.4); toast(D.ab[q[1]] ? q[2] : q[0]); } }
  }
  function strike(e, n, x, p) { if (e.armor?.()) { Snd.play('no'); burst(e.x, e.y, ['#fff'], 4, 1.5); return; } e.hp -= n; e.fl = 7; Snd.play('golpe'); G.stop = max(G.stop, e.boss ? 2 : 4); const s = e.x < x ? -1 : 1; if (!e.boss && !e.fix) { e.vx = s * 2.2; e.kb = 8; } burst(p ? (e.x + p.x) / 2 : e.x, e.boss && p ? p.y : e.y, ['#fff', '#c8ffc0', '#63e0a0'], 7, 2.2); if (e.hp <= 0 && !e.dead) { e.dead = 1; if (e.boss) Jefes.die(e); else { Snd.play('muere'); burst(e.x, e.y, [...ENE[e.t].c, '#fff'], 18, 2.6, { g: .04 }); for (let i = 0; i < 3; i++) G.things.push({ t: 'mota', x: e.x, y: e.y, vx: rnd(-1.6, 1.6), vy: rnd(-2.6, -1), life: 400 }); if (rnd() < .14) G.things.push({ t: 'petalo', x: e.x, y: e.y, vx: 0, vy: -2, life: 600 }); } } }
  function use(p) { const o = G.things.find(o => (o.t === 'altar' || o.t === 'abuela') && abs(o.x - p.x) < 26 && abs(o.y - p.y) < 30); if (!o) return; if (o.t === 'altar') { const isNew = !D.altars.includes(o.id); G.lead = p; rest(o.id); Snd.play('altar'); burst(o.x, o.y - 26, ['#ffc2bd', '#fff0e4', '#63e0a0'], 30, 2.4); for (const e of G.foes) if (!e.boss) e.dead = 1; const r = G.room; const keep = G.things; enter(r); G.things = keep; if (isNew) toast('El altar florece. Volverás aquí si caes.'); else UI.map(o.id); } else UI.say(talk()); }

  function talk() {
    const a = D.ab, n = D.mem.length, out = []; if (!D.met) { D.met = 1; out.push('Despacio, brote. Cuando una lleva un cerezo encima, las noticias llegan tarde.', 'Las cuatro estaciones se quedaron quietas. Sus guardianes enfermaron y el árbol se seca de arriba abajo.'); }
    const lv = [3, 6, 9].filter(v => n >= v).length; if (lv > D.blade) { D.blade = lv; out.push('Traes recuerdos de este sitio. Trae acá esa hoja, que te la afilo con ellos.', 'Ahora tu tajo corta más hondo.'); Snd.play('tesoro'); } else if (n < 9) out.push(`Las mariposas verdes guardan recuerdos. Llevas ${n}. Con ${[3, 6, 9].find(v => v > n)} puedo afilar tu hoja.`);
    out.push(D.end ? 'Mira qué alboroto de hojas. Hacía años que no me picaba el cerezo.' : !a.doble ? 'El Ciervo está en su nido, al oeste y arriba. Era manso. Devuélvele el aliento.' : !a.impulso ? 'Con ese salto llegas a la Puerta Dorada, al este. El Escarabajo no suelta el sol.' : !a.garra ? 'Hay una losa agrietada en el suelo de este mismo tronco. Debajo está el otoño. El impulso la parte.' : !a.canto ? 'Sube por el tronco, hasta la nieve. El Búho perdió su canción en la cima.' : 'Al este del Ascenso Helado hay raíces negras. Cántales. Detrás espera la corona, y quien la lleva.'); save(); return out;
  }

  // --- criaturas
  const Q = Px.R, ENE = {
    babosa: { hp: 3, w: 11, h: 8, c: Q.petalo }, abejorro: { hp: 3, w: 10, h: 8, c: Q.oro, fly: 1 }, cactus: { hp: 5, w: 9, h: 14, c: Q.verde, fix: 1 }, escarabajo: { hp: 7, w: 14, h: 10, c: Q.oro }, seta: { hp: 6, w: 10, h: 13, c: Q.seta }, murcielago: { hp: 4, w: 9, h: 7, c: Q.ambar, fly: 1 }, lobo: { hp: 9, w: 17, h: 12, c: Q.lobo }, copo: { hp: 6, w: 10, h: 10, c: Q.hielo, fly: 1 },
  };
  const coop = k => 1 + k * (G.P.length - 1);
  function spawn(t, x, y, k) { const b = ENE[t], e = { t, x, y: y - b.h - .1, vx: 0, vy: 0, w: b.w, h: b.h, hp: (b.hp + (k ? 2 : 0)) * coop(.3), fix: b.fix, fly: b.fly, face: rnd() < .5 ? 1 : -1, st: 0, tm: rnd(40) | 0, t0: rnd(90) | 0, k: k ? 1 : 0, hx: x, hy: y - b.h }; if (b.fly) { if (t === 'murcielago') { let yy = floor((e.y) / T); while (yy > 1 && !hard(at(floor(x / T), yy - 1))) yy--; e.y = e.hy = yy * T + 9; } e.hy = e.y; } G.foes.push(e); return e; }
  function move(e, grav = .3) {
    if (!e.fly || e.fall) e.vy = min(5.5, e.vy + grav); let nx = e.x + e.vx; e.hitw = 0; const s = Math.sign(e.vx); if (s) for (const oy of [-e.h + 2, 0, e.h - 3]) if (hard(atp(nx + s * e.w, e.y + oy))) { const tx = floor((nx + s * e.w) / T); nx = s > 0 ? tx * T - e.w - .01 : (tx + 1) * T + e.w + .01; e.vx = 0; e.hitw = 1; }
    e.x = clamp(nx, G.room.x * T + 12, (G.room.x + G.room.w) * T - 12); let ny = e.y + e.vy; e.gr = 0; if (e.vy >= 0) { const ty = floor((ny + e.h) / T); for (const ox of [-e.w + 2, 0, e.w - 2]) { const v = atp(e.x + ox, ty * T + 1); if (hard(v) || v === 2 && !e.fly && e.y + e.h <= ty * T + .5) { ny = ty * T - e.h - .01; e.vy = 0; e.gr = 1; break; } } } else for (const ox of [-e.w + 2, e.w - 2]) if (hard(atp(e.x + ox, ny - e.h))) { ny = (floor((ny - e.h) / T) + 1) * T + e.h + .01; e.vy = 0; }
    e.y = ny;
  }
  const edge = e => { const x = e.x + e.face * (e.w + 3), a = atp(x, e.y + e.h + 4), b = atp(x, e.y + e.h - 5); return (!hard(a) && a !== 2) || b === 3; };
  const shot = (x, y, vx, vy, c, o = {}) => { G.shots.push({ x, y, vx, vy, c, r: 4, g: 0, life: 260, ...o }); };
  function foe(e) {
    if (e.boss) { Jefes.tick(e); return; } const p = near(e.x, e.y); if (!p) return; const dx = p.x - e.x, dy = p.y - e.y, d = hypot(dx, dy); e.t0++; if (e.fl) e.fl--; if (e.kb) { e.kb--; e.vx *= .86; move(e); return; } if (e.tm > 0) e.tm--;
    if (d > 420) return;
    switch (e.t) {
      case 'babosa': e.vx = e.face * .5; move(e); if (e.hitw || e.gr && edge(e)) e.face *= -1; break;
      case 'abejorro': if (!e.st) { const tx = d < 150 ? p.x - Math.sign(dx) * 62 : e.hx, ty = (d < 150 ? p.y - 40 : e.hy) + sin(e.t0 / 18) * 10; e.vx += clamp((tx - e.x) * .004, -.06, .06); e.vy += clamp((ty - e.y) * .005, -.07, .07); e.vx *= .96; e.vy *= .95; e.face = dx > 0 ? 1 : -1; if (d < 120 && !e.tm) { e.st = 1; e.tm = 26; } } else if (e.st === 1) { e.vx *= .85; e.vy *= .85; if (!e.tm) { if (e.k) { shot(e.x, e.y, dx / d * 2.3, dy / d * 2.3, '#bdeaff'); Snd.play('disparo'); } e.vx = dx / d * (e.k ? -1.4 : 3.4); e.vy = dy / d * (e.k ? -1 : 3.4); e.st = 2; e.tm = 26; } } else if (!e.tm) { e.st = 0; e.tm = 70; } move(e); break;
      case 'cactus': e.face = dx > 0 ? 1 : -1; move(e); if (!e.tm && d < 200) { if (!e.st) { e.st = 1; e.tm = 22; } else { e.st = 0; e.tm = 110; Snd.play('disparo'); for (const v of [1.1, 1.8, 2.6]) shot(e.x, e.y - 12, e.face * v, -3.6 + v * .3, '#ffc2bd', { g: .1 }); } } break;
      case 'escarabajo': if (!e.st) { e.vx = e.face * .6; if (abs(dy) < 30 && abs(dx) < 130 && !e.tm && dx * e.face > 0) { e.st = 1; e.tm = 24; } } else if (e.st === 1) { e.vx = -e.face * .25; if (!e.tm) { e.st = 2; e.tm = 70; Snd.play('impulso'); } } else { e.vx = e.face * 2.9; if (e.t0 % 4 === 0) part(e.x - e.face * 12, e.y + 8, -e.face, -.5, pick(ROCK()), 18); if (!e.tm || e.hitw) { e.st = 0; e.tm = 60; if (e.hitw) quake(2); } } move(e); if (e.hitw || e.gr && edge(e)) { if (e.st === 2) { e.st = 0; e.tm = 60; } e.face *= -1; e.vx = 0; } break;
      case 'seta': if (e.gr) { e.vx *= .7; if (e.air) { e.air = 0; e.tm = 52; for (const s of [-1, 1]) shot(e.x + s * 8, e.y + 4, s * 1.1, -1.4, '#ffd0a0', { g: .035, life: 70 }); } if (!e.tm) { e.face = dx > 0 ? 1 : -1; e.vx = d < 190 ? e.face * 1.5 : e.face * .8; if (edge(e)) e.vx *= .2; e.vy = -4.4; e.air = 1; } } move(e); break;
      case 'murcielago': if (!e.st) { if (abs(dx) < 90 && dy > -10 && dy < 210) { e.st = 1; e.tm = 14; } } else { const q = e.st === 1; e.face = dx > 0 ? 1 : -1; if (q) { if (!e.tm) { e.vx += clamp(dx * .01, -.12, .12); e.vy += clamp((dy - 4) * .01, -.12, .12); e.vx = clamp(e.vx, -2.2, 2.2); e.vy = clamp(e.vy, -2.3, 2.3); if (d < 18) { e.st = 2; e.tm = 55; } } } else { e.vx += clamp((p.x - e.face * 70 - e.x) * .004, -.08, .08); e.vy += clamp((p.y - 70 - e.y) * .006, -.1, .1); e.vx *= .97; e.vy *= .97; if (!e.tm) { e.st = 1; e.tm = 2; } } move(e); } break;
      case 'lobo': if (e.gr) { if (d < 170 && abs(dy) < 70) { if (!e.st && !e.tm) { e.st = 1; e.tm = 20; e.face = dx > 0 ? 1 : -1; } else if (e.st === 1 && !e.tm) { e.st = 0; e.tm = 62; e.vx = clamp(dx * .045, -3.6, 3.6); e.vy = -4.6; } else if (!e.st && e.tm < 50) { e.face = dx > 0 ? 1 : -1; e.vx = e.face * 1.2; if (edge(e)) e.vx = 0; } else e.vx *= .8; } else { e.vx = e.face * .8; if (edge(e)) { e.face *= -1; e.vx = 0; } } } move(e); if (e.hitw) e.face *= -1; break;
      case 'copo': e.vx = cos(e.t0 / 50) * .7; e.vy = sin(e.t0 / 35) * .5; if (d < 150) { e.vx += clamp(dx * .004, -.35, .35); e.vy += clamp(dy * .004, -.35, .35); } move(e); if (d < 220 && !e.tm) { e.tm = 130; Snd.play('disparo'); const a0 = atan2(dy, dx); for (const q of [-.5, 0, .5]) shot(e.x, e.y, cos(a0 + q) * 1.9, sin(a0 + q) * 1.9, '#bdeaff'); } break;
    }
    touch(e);
  }
  function touch(e, w = e.w - 2, h = e.h - 2) { for (const p of G.P) if (!p.down && abs(p.x - e.x) < w + HW - 1 && abs(p.y - e.y) < h + HH - 1) hurt(p, e.x); }

  function things() {
    for (const o of G.things) {
      if (o.t === 'mota' || o.t === 'petalo') { o.life--; o.age = (o.age || 0) + 1; const p = near(o.x, o.y); if (o.age < 18) { o.vy += .14; } else if (p) { const d = hypot(p.x - o.x, p.y - o.y) || 1; if (o.t === 'mota' || d < 90) { const v = min(5, .6 + o.age * .05); o.vx += ((p.x - o.x) / d * v - o.vx) * .2; o.vy += ((p.y - o.y) / d * v - o.vy) * .2; } else { o.vx *= .9; o.vy = sin(o.age / 14) * .3; } if (d < 12) { o.dead = 1; Snd.play('coge'); if (o.t === 'mota') p.sap = min(sapMax(), p.sap + .5); else heal(p, 1); burst(o.x, o.y, o.t === 'mota' ? ['#c8ffc0'] : ['#ffc2bd'], 5, 1.2); } } o.x += o.vx; o.y += o.vy; if (o.life < 0) o.dead = 1; continue; }
      const p = alive().find(p => abs(p.x - o.x) < (o.t === 'cartel' ? 34 : 15) && abs(p.y - (o.y - 10)) < 24); if (o.t === 'cartel') { o.by = p || null; continue; } if (!p) continue;
      if (o.t === 'don') { if (o.age++ < 40) continue; o.dead = 1; Object.assign(D.ab, { [o.k]: 1 }); for (const q of G.P) q.hp = hpMax(); save(); Snd.play('don'); burst(o.x, o.y - 10, ['#fff', '#ffe27a', '#c8ffc0'], 50, 4); UI.gift(o.k, p); }
      if (o.t === 'corazon') { o.dead = 1; D.hearts.push(o.i); for (const q of G.P) q.hp = hpMax(); got(o, 'Corazón de semilla', 'Todos tienen un pétalo de vida más.'); }
      if (o.t === 'savia') { o.dead = 1; D.savia.push(o.i); for (const q of G.P) q.sap = sapMax(); got(o, 'Gota antigua', 'Ahora puedes guardar más savia.'); }
      if (o.t === 'recuerdo') { o.dead = 1; D.mem.push(o.i); got(o, `Recuerdo ${D.mem.length} de 9`, MEM[o.i]); }
    }
    G.things = G.things.filter(o => !o.dead);
  }
  const got = (o, a, b) => { save(); Snd.play('tesoro'); burst(o.x, o.y - 10, ['#fff', '#ffe27a', '#63e0a0'], 30, 3); UI.found(a, b); };

  function hazards() {
    for (const h of G.haz) { h.a = (h.a || 0) + 1;
      if (h.t === 'canto') { h.r += 6; if (h.r > 104) h.dead = 1; for (const e of G.foes) if (!h.hit.has(e) && !e.ghost && hypot(e.x - h.x, e.y - h.y) < h.r + e.w) { h.hit.add(e); strike(e, 1.5 + D.blade * .5, h.x); } for (const s of G.shots) if (!s.mine && hypot(s.x - h.x, s.y - h.y) < h.r) s.dead = 1; const q = ceilT(h.r); for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) { const X = floor(h.x / T) + x, Y = floor(h.y / T) + y, v = at(X, Y); if ((v === 5 || v === 10) && hypot(X * T + 8 - h.x, Y * T + 8 - h.y) < h.r + 8) breakT(X, Y); } }
      if (h.t === 'onda') { h.x += h.vx; h.life--; if (h.a % 2 === 0) part(h.x, h.y - 2, rnd(-.5, .5), rnd(-2.4, -.8), pick(h.c), 20, { g: .08, s: 3 }); if (h.life < 0 || hard(atp(h.x, h.y - 8))) h.dead = 1; for (const p of alive()) if (abs(p.x - h.x) < 11 && p.y + HH > h.y - 20 && p.y < h.y) hurt(p, h.x); }
      if (h.t === 'columna') { if (h.a === h.w) { Snd.play('pisa'); quake(2); } if (h.a >= h.w && h.a < h.w + h.d) { if (h.a % 2 === 0) part(h.x + rnd(-h.r, h.r), h.up ? h.y - rnd(h.h) : h.y0 + rnd(h.h), 0, h.up ? -1.5 : 1.5, pick(h.c), 16); for (const p of alive()) if (abs(p.x - h.x) < h.r + 2 && (!h.up || p.y > h.y - h.h)) hurt(p, h.x + .1); } if (h.a > h.w + h.d + 12) h.dead = 1; }
    }
    G.haz = G.haz.filter(h => !h.dead);
    for (const s of G.shots) { s.vy += s.g; s.x += s.vx; s.y += s.vy; s.life--; if (s.hom && s.life > 120) { const p = near(s.x, s.y); if (p) { const a = atan2(p.y - s.y, p.x - s.x); s.vx += cos(a) * .035; s.vy += sin(a) * .035; } } if (G.t % 3 === 0) part(s.x, s.y, 0, 0, s.c, 12, { s: 2 }); if (s.life < 0 || (!s.ghost && hard(atp(s.x, s.y)))) { s.dead = 1; burst(s.x, s.y, [s.c], 5, 1.2); } else for (const p of alive()) if (abs(p.x - s.x) < HW + s.r - 1 && abs(p.y - s.y) < HH + s.r - 1) { if (!p.inv && !p.dash) s.dead = 1; hurt(p, s.x); } }
    G.shots = G.shots.filter(s => !s.dead);
  }
  const ceilT = r => Math.ceil(r / T) + 1;

  function tick() {
    G.t++; if (G.shake > 0) G.shake *= .86; if (G.fade) G.fade--; if (G.stop > 0) { G.stop--; if (G.mode === 'juego') return; }
    if (G.mode === 'juego') {
      D.time++; for (const p of G.P) player(p); let b = G.lead; for (const p of alive()) if (b.down || p.act > b.act + .22) b = p; G.lead = b;
      for (const p of alive()) { const r = W.roomAt(floor(p.x / T), floor(p.y / T)); if (r && r !== G.room) { G.lead = p; enter(r, p); break; } }
      for (const p of alive()) { if (p === G.lead) continue; const sx = p.x - G.cam.x, sy = p.y - G.cam.y; p.out = sx < -14 || sx > VW + 14 || sy < -30 || sy > VH + 24 ? p.out + 1 : 0; if (p.out > 40) { const l = G.lead; burst(p.x, p.y, [p.g.luz], 8, 1.5); Object.assign(p, { x: l.x, y: l.y, vx: 0, vy: 0, dash: 0, out: 0, warp: 16, inv: max(p.inv, 40) }); burst(p.x, p.y, [p.g.luz], 14, 2); } }
      if (G.bossAt && G.lead.x > (G.room.x + 4) * T && G.lead.x < (G.room.x + G.room.w - 4) * T && G.lead.y > (G.room.y + 2) * T && G.lead.y < (G.room.y + G.room.h - 2.2) * T) { const r = G.room; gather(G.lead, 1); lock(true); G.foes = [Jefes.make(G.bossAt, coop(.42))]; G.bossAt = null; }
      for (const e of G.foes) if (!e.dead || e.boss) foe(e); G.foes = G.foes.filter(e => !e.dead || e.boss && !e.gone); hazards(); things();
    } else if (G.mode === 'muerte') { G.dt++; if (G.dt === 100) { lock(false); travel(D.at); } }
    else if (G.mode === 'titulo') G.cam.fx = G.room.x * T;
    for (const p of G.parts) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .97; p.life--; } G.parts = G.parts.filter(p => p.life > 0);
    if (G.mode !== 'titulo') { const [x, y] = aim(), c = G.cam; c.fx += (x - c.fx) * .1; c.fy += (y - c.fy) * .12; } G.cam.x = round(G.cam.fx + (G.shake > .4 ? rnd(-G.shake, G.shake) : 0)); G.cam.y = round(G.cam.fy + (G.shake > .4 ? rnd(-G.shake, G.shake) : 0));
  }
  // aire vivo de cada estación
  const AMB = [['#ffc2bd', '#ff8fa0', '#fff0e4'], ['#ffe27a', '#fff6b8'], ['#ff9f45', '#e0652c', '#ffdc8c'], ['#ffffff', '#dcf0fa'], ['#c8ffc0', '#63e0a0']];
  function air() { const z = G.room.z; while (amb.length < 54) amb.push({ x: rnd(VW), y: rnd(VH), v: rnd(.3, 1), c: pick(AMB[z]), k: rnd(TAU) }); for (const a of amb) { const q = G.t / 40 + a.k, up = z === 1 || z === 4; a.x += [-.5, .15, -.35, -.7, .05][z] * a.v + sin(q) * .3 + (G.wind || 0) * 1.5; a.y += up ? -.22 * a.v : [.45, 0, .5, .8][z] * a.v; const X = ((a.x - G.cam.x * a.v * .6) % VW + VW) % VW, Y = ((a.y - G.cam.y * a.v * .6) % VH + VH) % VH; g.globalAlpha = up ? .35 + .5 * sin(q * 1.7) ** 2 : .85; g.fillStyle = a.c; const w = a.v > .7 ? 3 : 2; z === 0 || z === 2 ? g.fillRect(X | 0, Y | 0, abs(sin(q * 2)) * w + 1 | 0, 2) : g.fillRect(X | 0, Y | 0, w - 1, w - 1); } g.globalAlpha = 1; }

  // --- dibujo
  function spr(c, x, y, flip, o = {}) { const X = round(x - G.cam.x), Y = round(y - G.cam.y); if (X < -160 || X > VW + 160 || Y < -160 || Y > VH + 170) return; if (o.w) c = S.blanco(c); g.save(); g.translate(X, Y); if (o.rot) g.rotate(o.rot); g.scale((flip ? -1 : 1) * (o.sx || 1), o.sy || 1); g.drawImage(c, -(c.width >> 1), o.feet ? -c.height : -(c.height >> 1)); g.restore(); }
  function pose(p) { const A = S.guardian[p.u]; if (p.hurt) return A.dano[0]; if (p.dash) return A.impulso[p.dash >> 2 & 1]; if (p.at > 6) return A.ataca[min(2, (17 - p.at) >> 2)]; if (p.heal > 8) return A.cura[p.t >> 3 & 3]; if (p.wall) return A.pared[0]; if (!p.ground && !p.coy) return p.vy < 0 ? A.sube[p.t >> 3 & 1] : A.cae[p.t >> 2 & 1]; if (abs(p.vx) > .5) return A.corre[floor(p.t * .28) % 8]; return A.quieto[(p.t >> 3) % 6]; }
  function drawP(p, L) {
    if (p.down) { spr(S.semilla[p.u][p.t >> 3 & 3], p.x, p.y + 2 + sin(p.t / 20) * 2); L.push({ x: p.x, y: p.y, r: 34, c: p.g.luz, g: .3 }); if (p.rev) { g.fillStyle = '#1b1230'; g.fillRect(p.x - G.cam.x - 13 | 0, p.y - G.cam.y - 20 | 0, 26, 4); g.fillStyle = p.g.luz; g.fillRect(p.x - G.cam.x - 12 | 0, p.y - G.cam.y - 19 | 0, 24 * p.rev / 55, 2); } return; }
    if (p.inv && !p.hurt && G.t >> 2 & 1 && G.mode === 'juego') return; const f = p.wall ? -p.wall : p.at > 6 ? p.aface : p.face, q = p.sq || 0; spr(pose(p), p.x, p.y + HH + 2, f < 0, { feet: 1, w: p.hurt > 11, sx: 1 + q * .025, sy: 1 - q * .03 });
    if (p.at > 5) { const c = S.tajo[p.u][min(3, (17 - p.at) >> 2)], X = round(p.x - G.cam.x), Y = round(p.y - G.cam.y - 2); g.save(); g.translate(X, Y); if (p.adir) g.rotate(p.adir * Math.PI / 2); else if (p.aface < 0) g.scale(-1, 1); if (p.combo) g.scale(1, -1); g.drawImage(c, -6, -22); g.restore(); }
    L.push({ x: p.x, y: p.y, r: 84, c: p.g.luz, p: .5 }); if (p.ch > 34) { g.strokeStyle = '#dcc4ff'; g.beginPath(); g.arc(p.x - G.cam.x, p.y - G.cam.y, 15 + sin(G.t / 4) * 2, 0, TAU); g.stroke(); }
    if (G.P.length > 1) { const X = round(p.x - G.cam.x), Y = round(p.y - G.cam.y - 29); g.fillStyle = '#1b1230'; g.fillRect(X - 4, Y - 1, 8, 5); g.fillStyle = p.g.luz; g.fillRect(X - 3, Y, 6, 2); g.fillRect(X - 1, Y + 2, 2, 1); }
  }
  function drawFoe(e, L) {
    const t = e.t0, w = e.fl > 3, f = e.face < 0; let c, o = { w, feet: 1 }, y = e.y + e.h + 1;
    if (e.t === 'babosa') c = S.babosa[t / 9 % 6 | 0]; if (e.t === 'abejorro') { c = S.abejorro[e.k][t >> 1 & 3]; o.feet = 0; y = e.y; if (e.st === 1) o.rot = sin(t) * .12; } if (e.t === 'cactus') c = S.cactus[e.st ? 3 : (t / 12 | 0) % 3]; if (e.t === 'escarabajo') { c = S.escarabajo[t / (e.st === 2 ? 2 : 6) % 6 | 0]; if (e.st === 1) o.rot = f ? .15 : -.15; } if (e.t === 'seta') c = S.seta[e.gr ? e.tm < 10 ? 2 : (t / 14 | 0) % 2 : 3]; if (e.t === 'murcielago') { o.feet = 0; y = e.y; if (e.st) c = S.murcielago[t / 3 % 6 | 0]; else { c = S.murcielago[4]; o.sy = -1; o.sx = .6; } } if (e.t === 'lobo') c = S.lobo[!e.gr ? 6 : e.st ? 0 : abs(e.vx) > .3 ? t / 5 % 6 | 0 : 0]; if (e.t === 'copo') { c = S.copo[t / 6 % 6 | 0]; o.feet = 0; y = e.y; L.push({ x: e.x, y: e.y, r: 40, c: '#bdeaff', g: .25 }); }
    spr(c, e.x, y, f, o);
  }
  function drawThing(o, L) {
    const t = G.t, b = sin(t / 22 + o.x) * 2;
    if (o.t === 'altar') { const on = D.altars.includes(o.id) ? 1 : 0; spr(S.altar[on][t / 9 % 6 | 0], o.x, o.y + 1, 0, { feet: 1 }); if (on) { L.push({ x: o.x, y: o.y - 28, r: 74, c: '#c8ffc0', g: .3, p: .8 }); if (t % 14 === 0) part(o.x + rnd(-10, 10), o.y - 26, rnd(-.2, .2), -.5, '#c8ffc0', 50, { s: 1 }); } }
    if (o.t === 'cartel') spr(S.cartel, o.x, o.y + 1, 0, { feet: 1 }); if (o.t === 'abuela') { const p = near(o.x, o.y); spr(S.abuela[t / 12 % 6 | 0], o.x, o.y + 4, p && p.x < o.x, { feet: 1 }); L.push({ x: o.x, y: o.y - 50, r: 70, c: '#ffc2bd', p: .5 }); if (t % 30 === 0) part(o.x + rnd(-20, 10), o.y - 56, -.3, .4, '#ff8fa0', 80, { s: 2 }); }
    const IT = { recuerdo: [S.recuerdo, '#63e0a0', 5], corazon: [S.corazon, '#ff8fa0', 10], savia: [S.gota, '#63e0a0', 10] }[o.t]; if (IT) { spr(IT[0][t / IT[2] % IT[0].length | 0], o.x, o.y - 12 + b); L.push({ x: o.x, y: o.y - 12, r: 46, c: IT[1], g: .4 }); if (t % 9 === 0) part(o.x + rnd(-10, 10), o.y - 12 + rnd(-10, 10), 0, -.3, '#fff', 20, { s: 1 }); }
    if (o.t === 'mota') { g.fillStyle = '#eaffe0'; g.fillRect(o.x - G.cam.x - 1 | 0, o.y - G.cam.y - 1 | 0, 3, 3); L.push({ x: o.x, y: o.y, r: 16, c: '#63e0a0', g: .6 }); } if (o.t === 'petalo') { spr(S.petalo[1], o.x, o.y); L.push({ x: o.x, y: o.y, r: 22, c: '#ff8fa0', g: .4 }); }
    if (o.t === 'don') { const c = { doble: '#ffc2bd', impulso: '#ffe27a', garra: '#ffb060', canto: '#dcc4ff' }[o.k], y = o.y - 14 + b * 1.5; for (let i = 0; i < 6; i++) { const a = t / 30 + i * TAU / 6; g.fillStyle = i % 2 ? '#fff' : c; g.fillRect(o.x - G.cam.x + cos(a) * 14 | 0, y - G.cam.y + sin(a) * 14 | 0, 3, 3); } spr(S.gota[t >> 3 & 3], o.x, y); L.push({ x: o.x, y, r: 90, c, g: .7, p: 1 }); }
    if ((o.t === 'altar' || o.t === 'abuela') && G.mode === 'juego' && alive().some(p => abs(p.x - o.x) < 26 && abs(p.y - o.y) < 34)) { const X = o.x - G.cam.x | 0, Y = o.y - G.cam.y - (o.t === 'altar' ? 62 : 86) + b | 0; g.fillStyle = '#1b1230'; g.fillRect(X - 7, Y - 6, 14, 13); g.fillStyle = '#fff6e0'; for (let i = 0; i < 4; i++) g.fillRect(X - 1 - i, Y - 4 + i, 2 + i * 2, 1); g.fillRect(X - 1, Y, 2, 5); }
  }
  function tiles() { const x0 = floor(G.cam.x / T), y0 = floor(G.cam.y / T); for (let y = y0; y <= y0 + 18; y++) for (let x = x0; x <= x0 + 32; x++) { const v = at(x, y), c = v > 3 && v !== 6 && S.casilla[v]; if (c) g.drawImage(c, x * T - G.cam.x, y * T - G.cam.y - (v === 8 ? 1 : 0)); } }
  function hazDraw(L) {
    for (const h of G.haz) { const X = h.x - G.cam.x, Y = h.y - G.cam.y; if (h.t === 'canto') { for (const [q, c] of [[0, '#fff'], [5, '#dcc4ff'], [11, '#9460d0']]) { const r = h.r - q; if (r < 1) continue; g.fillStyle = c; const n = r * 5 | 0; g.globalAlpha = 1 - h.r / 120; for (let i = 0; i < n; i++) { const a = i / n * TAU; g.fillRect(X + cos(a) * r | 0, Y + sin(a) * r | 0, 2, 2); } } g.globalAlpha = 1; L.push({ x: h.x, y: h.y, r: h.r + 20, c: '#dcc4ff', g: .3 }); }
      if (h.t === 'onda') { const k = sin(h.a / 3) * 3; g.fillStyle = h.c[0]; g.fillRect(X - 9 | 0, Y - 9 | 0, 18, 9); g.fillStyle = h.c[1]; g.fillRect(X - 6 | 0, Y - 15 - k | 0, 12, 15 + k); g.fillStyle = h.c[2]; g.fillRect(X - 3 | 0, Y - 20 + k | 0, 6, 20 - k); L.push({ x: h.x, y: h.y - 8, r: 40, c: h.c[1], g: .4 }); }
      if (h.t === 'columna') { const y0 = h.up ? Y - h.h : h.y0 - G.cam.y, H = h.h; if (h.a < h.w) { g.globalAlpha = .25 + .25 * sin(h.a / 2.5); g.fillStyle = h.c[1]; if (h.up) { g.fillRect(X - h.r | 0, Y - 4 | 0, h.r * 2, 4); g.globalAlpha *= .4; } g.fillRect(X - h.r | 0, y0 | 0, h.r * 2, H); g.globalAlpha = 1; } else { const a = h.a - h.w, k = a < 4 ? a / 4 : a > h.d ? max(0, 1 - (a - h.d) / 12) : 1; if (h.up) { const HH2 = H * k; for (let i = 0; i < 3; i++) { const x = X + (i - 1) * h.r * .7; for (let q = 0; q < HH2; q += 2) { const w = max(1, (h.r * .55) * (1 - q / HH2)); g.fillStyle = h.c[q < HH2 * .5 ? 0 : q < HH2 * .85 ? 1 : 2]; g.fillRect(x - w + sin(q / 7 + i) * 2 | 0, Y - q | 0, w * 2, 2); } } } else { const w = h.r * k; g.fillStyle = h.c[0]; g.fillRect(X - w | 0, y0, w * 2, H); g.fillStyle = h.c[1]; g.fillRect(X - w * .7 | 0, y0, w * 1.4, H); g.fillStyle = h.c[2]; g.fillRect(X - w * .35 | 0, y0, w * .7, H); } L.push({ x: h.x, y: h.up ? h.y - 20 : h.y0 + H - 20, r: 60, c: h.c[1], g: .5 * k }); } }
    }
    for (const s of G.shots) { const X = s.x - G.cam.x | 0, Y = s.y - G.cam.y | 0; g.fillStyle = '#1b1230'; g.fillRect(X - 5, Y - 3, 10, 6); g.fillRect(X - 3, Y - 5, 6, 10); g.fillStyle = s.c; g.fillRect(X - 4, Y - 2, 8, 4); g.fillRect(X - 2, Y - 4, 4, 8); g.fillStyle = '#fff'; g.fillRect(X - 2, Y - 2, 2, 2); L.push({ x: s.x, y: s.y, r: 26, c: s.c, g: .5 }); }
  }
  function hud() {
    if (G.mode === 'titulo') return; const mx = hpMax(), sm = sapMax(), n = G.P.length;
    G.P.forEach((p, i) => { const x = 6 + i * 126, y = 6, per = mx > 8 ? 9 : 11; g.globalAlpha = p.down ? .55 : 1; g.fillStyle = '#1b1230'; g.fillRect(x, y, 22, 22); g.fillStyle = p.g.capa[1]; g.fillRect(x + 1, y + 1, 20, 20); g.drawImage(S.guardian[p.u].quieto[0], 7, 0, 20, 20, x + 1, y + 1, 20, 20); for (let h = 0; h < mx; h++) g.drawImage(S.petalo[h < p.hp ? 1 : 0], x + 22 + h * per, y - 2); const w = 36 + sm * 3; g.fillStyle = '#1b1230'; g.fillRect(x + 25, y + 14, w, 7); g.fillStyle = '#241a40'; g.fillRect(x + 26, y + 15, w - 2, 5); const q = (w - 2) * p.sap / sm; g.fillStyle = p.sap >= 3 ? '#2ba08a' : '#1b5b62'; g.fillRect(x + 26, y + 15, q, 5); g.fillStyle = p.sap >= 3 ? '#c8ffc0' : '#2ba08a'; g.fillRect(x + 26, y + 15, q, 1); g.fillStyle = '#1b1230'; for (let k = 3; k < sm; k += 3) g.fillRect(x + 26 + (w - 2) * k / sm | 0, y + 15, 1, 5); g.globalAlpha = 1; });
    const b = G.foes.find(e => e.boss); if (b && !b.dead && b.st !== 'entra') { const w = 300, x = (VW - w) / 2; g.fillStyle = '#1b1230'; g.fillRect(x - 2, VH - 16, w + 4, 9); g.fillStyle = '#503448'; g.fillRect(x, VH - 14, w, 5); g.fillStyle = '#ffdc8c'; g.fillRect(x, VH - 14, w * max(0, b.lag / b.max), 5); g.fillStyle = '#dc4f42'; g.fillRect(x, VH - 14, w * max(0, b.hp / b.max), 5); g.fillStyle = '#ff8a5c'; g.fillRect(x, VH - 14, w * max(0, b.hp / b.max), 1); }
  }
  function draw() {
    const r = G.room, L = []; if (!r) return; const mv = G.P; const o = Escena.draw(g, W, r, G.cam, VW, VH, G.t, mv); tiles();
    for (const q of G.things) drawThing(q, L); for (const e of G.foes) e.boss ? Jefes.draw(e, L, spr, g) : drawFoe(e, L);
    for (const p of G.parts) if (p.ghost) { g.globalAlpha = p.life / 22; spr(S.blanco(S.guardian[p.u].impulso[0]), p.x, p.y + HH + 2, p.ghost[1] < 0, { feet: 1 }); g.globalAlpha = 1; }
    if (G.mode === 'titulo') title(L); else [...G.P].reverse().forEach(p => drawP(p, L)); hazDraw(L); Escena.over(g, o, r, G.cam, VW, VH, G.t, mv);
    for (const p of G.parts) if (!p.ghost) { g.globalAlpha = min(1, p.life / 10); g.fillStyle = p.c; g.fillRect(p.x - G.cam.x | 0, p.y - G.cam.y | 0, p.s, p.s); } g.globalAlpha = 1; air(); Escena.lights(g, r, L, VW, VH, G.cam); Escena.foreground(g, r.z, G.cam, VW, VH, r); hud();
    if (G.fade) { g.globalAlpha = G.fade / 16; g.fillStyle = '#0d0a1c'; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1; } if (G.mode === 'muerte') { const k = clamp((G.dt - 30) / 60, 0, 1); g.fillStyle = '#0d0a1c'; for (let y = 0; y < VH; y += 16) for (let x = 0; x < VW; x += 16) { const s = clamp(k * 2.4 - (x + y) / 800, 0, 1) * 16; if (s > 0) g.fillRect(x + 8 - s / 2, y + 8 - s / 2, s, s); } }
  }
  function title(L) { const r = G.room, y = (r.y + 16) * T + 1; S.GU.forEach((u, i) => { const x = G.cam.x + 150 + i * 46 + (i > 1 ? 74 : 0); let fy = y; spr(S.guardian[i].quieto[(G.t / 8 + i * 2) % 6 | 0], x, fy, i > 1, { feet: 1 }); L.push({ x, y: fy - 16, r: 60, c: u.luz, p: .6 }); }); }
  function toTitle() { D = G.D = fresh(); build(); G.P = []; G.mode = 'titulo'; G.room = null; G.cam = { x: 0, y: 0, fx: 0, fy: 0 }; enter(W.rooms.find(r => r.id === 'nido')); G.bossAt = null; G.cam.fy = G.room.y * T; G.cam.fx = G.room.x * T; }
  function init(canvas) { cv = canvas; cv.width = VW; cv.height = VH; g = cv.getContext('2d'); g.imageSmoothingEnabled = false; toTitle(); }

  // --- mapa: 2 píxeles por casilla
  function map(c, sel) {
    const M = W.W * 2, N = W.H * 2; c.width = M; c.height = N; const q = c.getContext('2d'); for (const r of W.rooms) { const seen = D.rooms.includes(r.id), b = Escena.BIO[r.z]; if (!seen) continue; q.fillStyle = b.roca[1]; q.fillRect(r.x * 2, r.y * 2, r.w * 2, r.h * 2); for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) { const v = at(x, y); if (v === 0 || v === 2 || v === 3) { q.fillStyle = v === 2 ? b.pasto[2] : v === 3 ? b.roca[3] : Px.mixh(b.sky[1], b.sky[0], .3); q.fillRect(x * 2, y * 2, 2, 2); } else if (v > 3 && v !== 6) { q.fillStyle = { 4: '#ffb060', 5: '#c896f0', 8: '#ff8a5c', 9: '#a9dc62', 10: '#62518c' }[v] || '#fff'; q.fillRect(x * 2, y * 2, 2, 2); } else if (!hard(at(x, y - 1)) ) { q.fillStyle = b.pasto[2]; q.fillRect(x * 2, y * 2, 2, 1); } } }
    const dot = (x, y, cs) => { q.fillStyle = '#1b1230'; q.fillRect(x - 4, y - 4, 8, 8); q.fillStyle = cs; q.fillRect(x - 3, y - 3, 6, 6); q.fillStyle = '#fff'; q.fillRect(x - 2, y - 2, 2, 2); };
    for (const e of W.ents) { if (!D.rooms.includes(e.room)) continue; const x = e.x * 2, y = e.y * 2; if (e.t === 'altar') dot(x, y, D.altars.includes(e.id) ? '#63e0a0' : '#62518c'); if (e.t === 'corazon' && !D.hearts.includes(e.i)) dot(x, y, '#ff5a8a'); if (e.t === 'savia' && !D.savia.includes(e.i)) dot(x, y, '#35c8d8'); if (e.t === 'recuerdo' && !D.mem.includes(e.i)) dot(x, y, '#ffe27a'); if (e.t === 'jefe' && !D.bosses.includes(e.k)) dot(x, y, '#dc4f42'); if (e.t === 'abuela') dot(x, y, '#ffc2bd'); if (e.t === 'altar' && sel === e.id) { q.strokeStyle = '#fff'; q.lineWidth = 2; q.strokeRect(x - 8, y - 8, 16, 16); } }
    for (const p of G.P) { q.fillStyle = '#1b1230'; q.fillRect(p.x / 8 - 3, p.y / 8 - 5, 7, 9); q.fillStyle = p.g.luz; q.fillRect(p.x / 8 - 2, p.y / 8 - 4, 5, 7); }
  }
  const pct = () => round(100 * (D.hearts.length + D.savia.length + D.mem.length + D.bosses.length * 2 + D.altars.length) / (5 + 3 + 9 + 10 + 8));
  Object.assign(G, { init, tick, draw, begin, party, read, save, fresh, travel, toTitle, map, pct, altar, enter, lock, hurt, strike, shot, spawn, near, part, burst, quake, touch, move, alive, clamp, rnd, pick, hard, atp, hpMax, sapMax, SIGN, T });
  globalThis.G = G;
})();
