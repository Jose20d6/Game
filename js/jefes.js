// Los cinco jefes. Cada uno avisa antes de golpear.
(function () {
  const { sin, cos, abs, max, min, floor, hypot, atan2, sign, PI } = Math, TAU = PI * 2, T = 16, R = Px.R, S = Arte;
  const B = {
    ciervo: { n: 'El Ciervo de los Brotes', hp: 40, w: 34, h: 26, c: R.petalo }, escarabajo: { n: 'El Escarabajo que guardó el sol', hp: 46, w: 32, h: 24, c: R.sol }, madre: { n: 'La Madre Seta', hp: 68, w: 34, h: 40, c: R.seta },
    buho: { n: 'El Búho sin Canción', hp: 72, w: 24, h: 32, c: R.hielo, fly: 1 }, marchita: { n: 'La Quinta Hermana', hp: 94, w: 20, h: 38, c: R.ambar, fly: 1 },
  };
  const C = { brote: ['#8a2f63', '#ff8fa0', '#fff0e4'], sol: ['#c46a2a', '#ffcf55', '#fffbe0'], raiz: ['#3f2740', '#a1372f', '#ffb060'], hielo: ['#3f78bd', '#bdeaff', '#ffffff'] };
  function make(a, k) { const b = B[a.k], r = G.room, fl = (r.y + r.h - 2) * T, e = { boss: 1, k: a.k, ab: a.ab, b, n: b.n, x: a.x, y: b.fly ? fl - 130 : fl - b.h - .1, w: b.w, h: b.h, vx: 0, vy: 0, hp: b.hp * k, max: b.hp * k, lag: b.hp * k, fly: b.fly, face: -1, st: 'entra', tm: 100, t0: 0, fl: 0, floor: fl, L: (r.x + 2) * T, Rr: (r.x + r.w - 2) * T, top: (r.y + 2) * T, hist: [] }; e.cx = (e.L + e.Rr) / 2; e.armor = () => e.st === 'entra'; UI.boss(b.n); Snd.play('rugido'); G.quake(5); Snd.boss(1 + ['ciervo', 'escarabajo', 'madre', 'buho', 'marchita'].indexOf(a.k)); return e; }
  const go = (e, st, tm) => { e.st = st; e.tm = e.t1 = tm; e.n0 = 0; }, hard2 = e => e.hp < e.max * .5, choose = (e, list) => { let s; do s = G.pick(list); while (s === e.hist[0] && list.length > 1); e.hist = [s]; return s; };
  const waves = (e, c, v = 2.5) => { for (const q of [-1, 1]) G.haz.push({ t: 'onda', x: e.x + q * 18, y: e.floor, vx: q * v, life: 150, c }); G.quake(7); Snd.play('pisa'); };
  const ray = (x, c, w = 42, r = 11, d = 20) => { const q = G.room; G.haz.push({ t: 'columna', x, y0: (q.y + 2) * T, y: (q.y + q.h - 2) * T, h: (q.h - 4) * T, w, r, d, c }); };
  const spike = (x, e, c, w = 40, h = 56) => G.haz.push({ t: 'columna', up: 1, x: G.clamp(x, e.L + 8, e.Rr - 8), y: e.floor, h, w, r: 11, d: 22, c });
  const rain = (e, c, v = 1.6) => { const p = G.near(e.x, e.y), x = Math.random() < .4 && p ? p.x + G.rnd(-30, 30) : G.rnd(max(e.L, G.cam.x), min(e.Rr, G.cam.x + 512)); G.shot(x, e.top + 4, G.rnd(-.3, .3), v, c, { ghost: 1, life: 200, rain: e.floor }); };
  const fan = (e, n, sp, v, c, o) => { const p = G.near(e.x, e.y); if (!p) return; const a = atan2(p.y - e.y, p.x - e.x); for (let i = 0; i < n; i++) { const q = a + (i - (n - 1) / 2) * sp; G.shot(e.x, e.y, cos(q) * v, sin(q) * v, c, o); } Snd.play('disparo'); };
  const fly = (e, x, y, k = .03, m = 3) => { e.vx += (G.clamp((x - e.x) * k, -m, m) - e.vx) * .1; e.vy += (G.clamp((y - e.y) * k, -m, m) - e.vy) * .1; e.x += e.vx; e.y += e.vy; };

  const AI = {
    ciervo(e, p, h) {
      const s = h ? 1.25 : 1;
      if (e.st === 'quieto') { e.face = p.x > e.x ? 1 : -1; e.vx = e.face * .7; if (abs(p.x - e.x) < 60) e.vx = 0; if (!e.tm) go(e, choose(e, ['aviso', 'agacha', 'lluvia']), e.hist[0] === 'aviso' ? 38 : e.hist[0] === 'agacha' ? 26 : 130); }
      else if (e.st === 'aviso') { e.vx = -e.face * .3; if (e.tm === 30) Snd.play('aviso'); if (!e.tm) { go(e, 'carga', 200); Snd.play('impulso'); } }
      else if (e.st === 'carga') { e.vx = e.face * 4.3 * s; if (e.t0 % 3 === 0) G.part(e.x - e.face * 30, e.floor - 3, -e.face, -1, '#69bd55', 20, { g: .05 }); if (e.hitw || e.x < e.L + 40 && e.face < 0 || e.x > e.Rr - 40 && e.face > 0) { e.vx = 0; G.quake(8); Snd.play('pisa'); go(e, 'caido', h ? 58 : 80); } }
      else if (e.st === 'agacha') { e.vx = 0; if (!e.tm) { go(e, 'salta', 200); e.vy = -7.6; e.vx = G.clamp((p.x - e.x) / 48, -4, 4); } }
      else if (e.st === 'salta') { if (e.gr && e.tm < 190) { e.vx = 0; waves(e, C.brote, 2.3 * s); go(e, 'quieto', h ? 32 : 46); if (h && Math.random() < .5) go(e, 'agacha', 18); } }
      else if (e.st === 'lluvia') { e.vx = 0; if (e.tm % (h ? 7 : 10) === 0 && e.tm > 20) rain(e, '#ff8fa0', 1.9); if (!e.tm) go(e, 'quieto', 40); }
      else if (e.st === 'caido') { e.vx = 0; if (!e.tm) go(e, 'quieto', 30); }
    },
    escarabajo(e, p, h) {
      if (e.st === 'quieto') { e.fly = 0; e.face = p.x > e.x ? 1 : -1; e.vx = e.face * .8; if (abs(p.x - e.x) < 50) e.vx = 0; if (!e.tm) { const s = choose(e, ['enrolla', 'sube', 'rayos']); go(e, s, { enrolla: 34, sube: 190, rayos: h ? 170 : 140 }[s]); } }
      else if (e.st === 'enrolla') { e.vx = -e.face * .5; if (e.tm === 26) Snd.play('aviso'); if (!e.tm) { go(e, 'rueda', h ? 330 : 250); } }
      else if (e.st === 'rueda') { e.vx = e.face * (h ? 4.4 : 3.7); e.sp = (e.sp || 0) + e.face * .3; if (e.hitw || e.x < e.L + 36 || e.x > e.Rr - 36) { e.face = e.x < e.cx ? 1 : -1; e.vx = e.face * 3; e.vy = -5.4; G.quake(5); Snd.play('pisa'); for (let i = 0; i < 3; i++) G.shot(e.x, e.y - 20, e.face * G.rnd(.5, 2.4), G.rnd(-3.6, -2), '#ffcf55', { g: .09 }); } if (e.tm < 1 && e.gr) go(e, 'mareo', 80); if (e.tm < 1) e.tm = 1; }
      else if (e.st === 'mareo') { e.vx = 0; if (!e.tm) go(e, 'quieto', 30); }
      else if (e.st === 'sube') { e.fly = 1; fly(e, e.tm > 40 ? p.x : e.x, e.tm > 40 ? e.top + 46 : e.top + 30, .05, 2.6); if (e.tm > 50 && e.tm % (h ? 22 : 30) === 0) { G.shot(e.x, e.y + 20, 0, 1.4, '#ffcf55', { g: .05 }); Snd.play('disparo'); } if (!e.tm) { e.fly = 0; e.vx = 0; e.vy = 6; go(e, 'baja', 200); } return true; }
      else if (e.st === 'baja') { e.vx = 0; if (e.gr) { waves(e, C.sol, 2.8); go(e, 'mareo', h ? 46 : 64); } }
      else if (e.st === 'rayos') { e.vx = 0; if (e.tm % (h ? 26 : 32) === 0 && e.tm > 20) { ray(p.x + p.vx * 12, C.sol); if (h) ray(G.rnd(e.L + 20, e.Rr - 20), C.sol); Snd.play('aviso'); } if (!e.tm) go(e, 'quieto', 50); }
    },
    madre(e, p, h) {
      if (e.st === 'quieto') { e.vx = 0; e.face = p.x > e.x ? 1 : -1; if (!e.tm) { const n = G.foes.filter(f => !f.boss && !f.dead).length, s = choose(e, n < 2 + G.P.length ? ['aplasta', 'aplasta2', 'raices', 'hijas', 'esporas'] : ['aplasta', 'raices', 'esporas']); go(e, s === 'aplasta2' ? 'aplasta' : s, { raices: 150, hijas: 50, esporas: 110 }[s] || 26); e.left = h ? 3 : 2; } }
      else if (e.st === 'aplasta') { e.vx = 0; if (!e.tm) { go(e, 'salta', 200); e.vy = -7.4; e.vx = G.clamp((p.x - e.x) / 46, -4.2, 4.2); } }
      else if (e.st === 'salta') { if (e.gr && e.tm < 190) { e.vx = 0; waves(e, C.raiz, h ? 2.9 : 2.4); if (--e.left > 0) go(e, 'aplasta', 24); else go(e, 'quieto', h ? 50 : 70); } }
      else if (e.st === 'raices') { if (e.tm % (h ? 22 : 30) === 0 && e.tm > 30) { for (const q of G.alive()) spike(q.x + q.vx * 10, e, C.raiz, 38); Snd.play('aviso'); } if (!e.tm) go(e, 'quieto', 50); }
      else if (e.st === 'hijas') { if (e.tm === 20) { for (const q of [-1, 1]) { const f = G.spawn('seta', e.x + q * 50, e.floor); f.hp = 3; f.tm = 40; G.burst(f.x, f.y, R.seta.slice(2), 14, 2); } Snd.play('rebota'); } if (!e.tm) go(e, 'quieto', 40); }
      else if (e.st === 'esporas') { if (e.tm % 18 === 0 && e.tm > 20) { for (let i = 0; i < (h ? 5 : 4); i++) G.shot(e.x + G.rnd(-40, 40), e.y - 30, G.rnd(-2.6, 2.6), G.rnd(-4.2, -2.6), '#ffb060', { g: .075 }); Snd.play('disparo'); } if (!e.tm) go(e, 'quieto', 40); }
    },
    buho(e, p, h) {
      const hy = e.top + 66;
      if (e.st === 'quieto') { e.face = p.x > e.x ? 1 : -1; fly(e, G.clamp(p.x - e.face * 110, e.L + 60, e.Rr - 60), hy + sin(e.t0 / 26) * 14, .03, 2.6); if (!e.tm) { const s = choose(e, ['mira', 'mira', 'plumas', 'viento', 'hielo']); go(e, s, { mira: 30, plumas: h ? 130 : 100, viento: 210, hielo: 120 }[s]); } }
      else if (e.st === 'mira') { e.vx *= .8; e.vy *= .8; e.y -= .5; if (e.tm === 24) Snd.play('aviso'); if (!e.tm) { go(e, 'pica', 64); e.a = { x0: e.x, y0: e.y, x1: G.clamp(p.x, e.L + 30, e.Rr - 30), y1: min(p.y, e.floor - 30) }; e.face = e.a.x1 > e.x ? 1 : -1; Snd.play('impulso'); } }
      else if (e.st === 'pica') { const q = 1 - e.tm / e.t1, a = e.a; e.x = G.clamp(a.x0 + (a.x1 - a.x0) * 2 * q, e.L + 30, e.Rr - 30); e.y = a.y0 + (a.y1 - a.y0) * (1 - (2 * q - 1) ** 2); if (e.tm % 4 === 0) G.part(e.x, e.y, 0, .4, '#dcf0fa', 30); if (!e.tm) { e.vx = e.vy = 0; if (!e.again && h) { e.again = 1; go(e, 'mira', 16); } else { e.again = 0; go(e, 'posa', h ? 60 : 84); } } }
      else if (e.st === 'posa') { fly(e, e.x, e.floor - 34, .06, 4); if (!e.tm) go(e, 'quieto', 46); }
      else if (e.st === 'plumas') { fly(e, e.cx, hy - 8, .03, 3); if (e.tm % 30 === 0) fan(e, h ? 7 : 5, .24, 2.3, '#cfdcf0'); if (!e.tm) go(e, 'posa', 50); }
      else if (e.st === 'viento') { const s = e.wd ||= Math.random() < .5 ? 1 : -1; fly(e, s > 0 ? e.L + 60 : e.Rr - 60, hy + 20, .04, 4); e.face = s; G.wind = e.tm < 180 && e.tm > 10 ? s * 1.15 : 0; if (e.tm % (h ? 13 : 18) === 0 && e.tm < 180) G.shot(s > 0 ? e.L + 6 : e.Rr - 6, G.rnd(e.top + 90, e.floor - 10), s * 2.7, 0, '#bdeaff'); if (!e.tm) { e.wd = 0; G.wind = 0; go(e, 'posa', 66); } }
      else if (e.st === 'hielo') { fly(e, e.cx, hy, .03, 3); if (e.tm % (h ? 16 : 22) === 0 && e.tm > 10) { ray(p.x + G.rnd(-14, 14), C.hielo, 44, 9, 14); ray(p.x + G.rnd(-130, 130), C.hielo, 44, 9, 14); } if (!e.tm) go(e, 'quieto', 50); }
      return true;
    },
    marchita(e, p, h) {
      const spots = [[e.L + 90, 0], [e.cx, -36], [e.Rr - 90, 0], [e.cx - 140, 20], [e.cx + 140, 20]], hy = e.floor - 86;
      if (e.st === 'quieto') { e.ghost = 0; e.face = p.x > e.x ? 1 : -1; fly(e, e.sx ?? e.cx, (e.sy ?? hy) + sin(e.t0 / 24) * 9, .05, 2); if (!e.tm) { const s = choose(e, ['brotes', 'sol', 'raices', 'hielo', 'lanza', 'lanza']); go(e, s, { brotes: 140, sol: 140, raices: 140, hielo: 120, lanza: 34 }[s]); } }
      else if (e.st === 'va') { e.ghost = 1; if (e.tm === 14) { const a = G.pick(spots.filter(s => abs(s[0] - e.x) > 60)); e.x = e.sx = a[0]; e.y = e.sy = hy + a[1]; G.burst(e.x, e.y, ['#b39084', '#ffb060'], 20, 2.4); } if (!e.tm) { e.ghost = 0; go(e, 'quieto', h ? 22 : 40); } }
      else if (e.st === 'lanza') { e.vx *= .8; if (e.tm === 28) Snd.play('aviso'); e.y += (min(p.y, e.floor - 40) - e.y) * .08; if (!e.tm) { go(e, 'corre', 70); e.face = p.x > e.x ? 1 : -1; Snd.play('impulso'); } }
      else if (e.st === 'corre') { e.x += e.face * (h ? 6 : 5); if (e.tm % 3 === 0) G.part(e.x, e.y + G.rnd(-20, 30), -e.face, 0, G.pick(['#b39084', '#ffb060']), 26); if (e.tm % 12 === 0 && h) G.shot(e.x, e.y, 0, -2.2, '#ff8fa0', { g: .07 }); if (!e.tm || e.x < e.L + 30 || e.x > e.Rr - 30) { e.x = G.clamp(e.x, e.L + 30, e.Rr - 30); go(e, 'cansa', h ? 44 : 62); } }
      else if (e.st === 'cansa') { fly(e, e.x, e.floor - 46, .06, 3); if (!e.tm) go(e, 'va', 28); }
      else {
        fly(e, e.sx ?? e.x, (e.sy ?? hy) + sin(e.t0 / 12) * 4, .05, 2); const s = e.st, t = e.tm;
        if (s === 'brotes' && t % (h ? 6 : 9) === 0 && t > 20) rain(e, '#ff8fa0', 1.9); if (s === 'sol' && t % 30 === 0 && t > 20) { ray(p.x + p.vx * 10, C.sol); ray(p.x + G.pick([-90, 90]), C.sol); Snd.play('aviso'); } if (s === 'raices' && t % 30 === 0 && t > 20) { for (const q of G.alive()) for (const d of h ? [-44, 0, 44] : [0, 40 * sign(q.vx || 1)]) spike(q.x + d, e, C.raiz, 38); Snd.play('aviso'); } if (s === 'hielo' && t % 30 === 0) { const n = h ? 12 : 9, o = t / 30 * .2; for (let i = 0; i < n; i++) G.shot(e.x, e.y, cos(i / n * TAU + o) * 1.9, sin(i / n * TAU + o) * 1.9, '#bdeaff', { ghost: 1, life: 190 }); Snd.play('disparo'); }
        if (h && t === 60) { if (s !== 'brotes') for (let i = 0; i < 6; i++) rain(e, '#ff8fa0', 1.7); else for (let i = -1; i < 2; i++) spike(p.x + i * 60, e, C.raiz, 40); } if (!t) go(e, 'va', 28);
      }
      return true;
    },
  };
  function tick(e) {
    e.t0++; if (e.fl) e.fl--; e.lag += (e.hp - e.lag) * .05; if (e.tm > 0) e.tm--; const p = G.near(e.x, e.y); if (!p) return;
    if (e.dead) { e.dt++; e.vx = 0; if (e.dt % 7 === 0) { G.burst(e.x + G.rnd(-e.w, e.w), e.y + G.rnd(-e.h, e.h), [...e.b.c.slice(2), '#fff'], 14, 3); Snd.play('muere'); G.quake(4); } if (e.dt > 110) finish(e); return; }
    if (e.st === 'entra') { if (e.t0 === 20) G.quake(6); if (!e.tm) go(e, 'quieto', 30); if (!e.fly) G.move(e); return; }
    const own = AI[e.k](e, p, hard2(e)); if (!own) { G.move(e, e.k === 'ciervo' || e.k === 'madre' ? .3 : .28); e.x = G.clamp(e.x, e.L + e.w, e.Rr - e.w); }
    for (const s of G.shots) if (s.rain && s.y > s.rain - 6) { s.dead = 1; G.burst(s.x, s.y, [s.c], 4, 1); }
    if (!e.ghost && e.st !== 'caido' && e.st !== 'mareo' && e.st !== 'posa' && e.st !== 'cansa') G.touch(e, e.w - 8, e.h - 8);
  }
  function die(e) { e.dt = 0; G.stop = 26; G.haz = []; G.shots = []; G.wind = 0; G.foes = G.foes.filter(f => f.boss); Snd.play('rugido'); Snd.boss(0); G.quake(10); for (const p of G.P) p.inv = 200; }
  function finish(e) { e.gone = 1; G.D.bosses.push(e.k); G.lock(false); G.burst(e.x, e.y, [...e.b.c.slice(1), '#fff', '#c8ffc0'], 90, 5); for (const p of G.P) if (p.down) { p.down = 0; p.hp = 2; } G.save(); if (e.ab === 'fin') { G.D.end = 1; G.save(); UI.ending(); } else G.things.push({ t: 'don', k: e.ab, x: G.clamp(e.x, e.L + 30, e.Rr - 30), y: e.floor - 6, age: 0 }); }
  function draw(e, L, spr, g) {
    const t = e.t0, o = { w: e.fl > 4 || e.dead && e.dt % 8 < 3, feet: 1 }; let c, y = e.y + e.h + 1, f = e.face < 0;
    if (e.k === 'ciervo') { const A = S.ciervo; c = e.st === 'carga' ? A.carga[t / 3 % 6 | 0] : e.st === 'aviso' || e.st === 'agacha' ? A.aviso[t >> 2 & 1] : e.st === 'salta' ? A.salta[0] : e.st === 'caido' || e.dead ? A.caido[0] : A.anda[abs(e.vx) > .2 ? t / 6 % 8 | 0 : 0]; y += 6; }
    if (e.k === 'escarabajo') { const A = S.solar; if (e.st === 'rueda') { c = A.rueda[(floor(e.sp * 1.4) % 8 + 8) % 8]; y += 3; } else c = e.fly ? A.vuela[t & 3] : A.anda[abs(e.vx) > .2 ? t / 4 % 6 | 0 : 0]; if (e.st === 'mareo') o.rot = sin(t / 6) * .06; if (e.st === 'enrolla') o.rot = (f ? 1 : -1) * .2; }
    if (e.k === 'madre') { c = e.st === 'aplasta' ? S.madre.aplasta[0] : e.st === 'salta' && !e.gr ? S.madre.salta[0] : S.madre.quieta[t / 9 % 6 | 0]; y += 2; }
    if (e.k === 'buho') { o.feet = 0; y = e.y; c = e.st === 'pica' ? S.buho.pica[0] : e.st === 'posa' ? S.buho.posa[t / 14 % 4 | 0] : S.buho.vuela[t / (e.st === 'viento' ? 3 : 6) % 6 | 0]; }
    if (e.k === 'marchita') { o.feet = 0; y = e.y + 8; c = ['brotes', 'sol', 'raices', 'hielo', 'lanza', 'corre'].includes(e.st) ? S.marchita.ataca[t >> 3 & 3] : S.marchita.flota[t >> 3 & 7]; if (e.st === 'va') { const q = e.tm > 14 ? (e.tm - 14) / 14 : 1 - e.tm / 14; o.sx = max(.05, q); } if (e.st === 'cansa') o.rot = sin(t / 9) * .05; if (e.st === 'corre') o.rot = e.face * .3; if (t % 5 === 0) G.part(e.x + G.rnd(-20, 20), e.y + 50, 0, .5, G.pick(['#7d5860', '#b39084', '#ffb060']), 34); }
    if (e.st === 'entra') { const k = min(1, e.t0 / 50); g.globalAlpha = k; }
    spr(c, e.x, y, f, o); g.globalAlpha = 1; L.push({ x: e.x, y: e.y, r: 120, c: e.b.c[3], p: .8 });
  }
  globalThis.Jefes = { make, tick, draw, die, B };
})();
