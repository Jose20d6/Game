// Un bot juega la partida entera con la física real (necesita Playwright):  node tools/jugar.js
// No recibe golpes de criaturas, pero sí gasta aire y puede ahogarse; la jefa se pelea aparte, con daño.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 640, height: 380 } });
  p.on('pageerror', e => console.log('ERROR', e.message)); await p.route(/googleapis|gstatic/, r => r.abort());
  await p.goto('file://' + path.join(__dirname, '../index.html')); await p.waitForTimeout(400);
  const log = await p.evaluate(() => {
    const out = [], { W, H, SEA, T, ARENA } = World, w = G.world, m = w.m, I = G.input; let naked = false, ticks = 0, low = 999, dead = 0;
    window.requestAnimationFrame = () => 0;
    G.begin(G.fresh());
    const tutorial = () => { for (let k = 0; k < 9000 && G.tut(); k++) { const s = G.TUT[G.D.tut]; if (!s.done) { step(); G.tutNext(); continue; } const to = s.to(), d = Math.hypot(to[0] - G.P.x, to[1] - G.P.y) || 1, n = G.D.tut; I.aim = { x: to[0] - G.cam.x, y: to[1] - G.cam.y }; const far = d > (n === 4 && !G.items.some(i => i.k === 'cobre') ? 45 : 6); I.x = far ? (to[0] - G.P.x) / d : 0; I.y = far ? (to[1] - G.P.y) / d : 0; I.fire = n === 4; step(); if (n === 7) G.buy('tanque'); } I.aim = null; I.fire = false; I.x = I.y = 0; note('tutorial: ' + (G.tut() ? 'atascado en ' + G.D.tut : 'completo')); };
    const note = s => out.push(`${(ticks / 3600).toFixed(1).padStart(5)} min  ${s}  (aire mín. ${Math.round(low)}, ahogos ${dead})`) && (low = 999);
    const step = shield => { if (shield && !naked) G.P.inv = 50; const d = G.D.deaths; G.tick(); ticks++; if (G.P.y > (SEA + 2) * T) low = Math.min(low, G.P.air); if (G.D.deaths > d) dead++; const x = document.querySelector('#panel'); if (!x.hidden) document.querySelector('#box .main')?.click(); };
    const pass = (x, y) => { const v = m[y * W + x]; return y >= SEA && (v === 0 || (v > 2 && G.D.frag[v - 3])); };
    function route(tx, ty) {
      const s = (G.P.y / T | 0) * W + (G.P.x / T | 0), e = ty * W + tx, prev = new Int32Array(W * H).fill(-1), q = [s]; prev[s] = s;
      for (let i = 0; i < q.length && prev[e] < 0; i++) { const c = q[i], x = c % W, y = c / W | 0; for (const [a, b] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) { const n = (y + b) * W + x + a; if (prev[n] < 0 && pass(x + a, y + b)) { prev[n] = c; q.push(n); } } }
      if (prev[e] < 0) return null; const r = []; for (let c = e; c !== s; c = prev[c]) r.push([c % W, c / W | 0]); return r.reverse();
    }
    function go(tx, ty, done = () => false, max = 9000) {
      let r = route(tx, ty); if (!r) return 'sin ruta'; let stuck = 0, d0 = G.D.deaths;
      for (let k = 0; k < max; k++) {
        if (G.D.deaths > d0) return 'ahogo'; if (done()) return 'ok'; if (!r.length) return 'ok';
        const [x, y] = r[0], dx = x * T + 8 - G.P.x, dy = y * T + 8 - G.P.y, v = m[y * W + x]; const near = r.slice(0, 6).map(c => m[c[1] * W + c[0]]).find(v => v > 2); G.P.lamp = near ? near - 2 : 0;
        if (Math.hypot(dx, dy) < 6) { r.shift(); stuck = 0; continue; } if (++stuck > 260) { r = route(tx, ty) || []; stuck = 0; }
        const q = Math.hypot(dx, dy); I.x = dx / q; I.y = dy / q; I.fire = false; step(true);
      } return 'tiempo';
    }
    const home = () => { const i = G.near?.l === 'Campana' ? 1 : 0; if (i) { G.travel(0); step(true); return 'campana'; } return go(26, SEA + 1); };
    function mine(k, n, zones) { // recoge y vuelve
      let got = 0, trips = 0;
      while (G.D.mats[k] < n && trips++ < 12) {
        const b = zones && [1, 2, 3].filter(i => G.D.bells[i] && zones.includes(i)).pop(); if (b) G.travel(b); let c = 0;
        while (G.bagN() < G.max().bag && G.P.air > G.max().air * .5 && c++ < 14) {
          const l = G.nodes.filter(o => o.k === k && (!zones || zones.includes(World.zoneAt(o.y)))).map(o => [route(o.x, o.y)?.length ?? 1e9, o]).sort((a, b) => a[0] - b[0])[0]; if (!l || l[0] > 1e8) break; const o = l[1];
          if (go(o.x, o.y, () => Math.hypot(G.P.x - o.X, G.P.y - o.Y) < 40) !== 'ok') break;
          for (let t = 0; t < 700 && G.nodes.includes(o); t++) { I.x = I.y = 0; G.P.aim = Math.atan2(o.Y - G.P.y, o.X - G.P.x); I.aim = { x: o.X - G.cam.x, y: o.Y - G.cam.y }; I.fire = true; step(true); } I.fire = false; I.aim = null;
          go(o.x, o.y, () => !G.items.some(i => i.k === k && Math.hypot(i.x - G.P.x, i.y - G.P.y) < 90), 200);
        }
        if (b) { const B = w.bells[b]; if (go(B.x, B.y) === 'ok') { step(true); G.travel(0); } } else go(26, SEA + 1); for (let t = 0; t < 30; t++) step(true); got++;
      } return got;
    }
    const buy = id => { const ok = G.buy(id); out.push(`           compra ${id}: ${ok}`); };
    tutorial();
    for (let i = 0; i < 3; i++) {
      const s = w.shards[i], b = G.D.bells.lastIndexOf(1); if (b > 0) G.travel(b);
      note(`fragmento ${i + 1}: ${go(s.x, s.y, () => G.D.frag[i])} -> ${G.D.frag[i]}`);
      const g = w.bells[i + 1]; note(`campana ${i + 1}: ${go(g.x, g.y)} -> ${G.D.bells[i + 1]}`); for (let t = 0; t < 90; t++) step(true);
      const k = ['perla', 'perla', 'cristal'][i]; G.travel(0); note(`viajes por ${k}: ` + mine(k, [3, 9, 6][i], [i + 1]));
      note('viajes por cobre: ' + (i < 2 ? mine('cobre', 8) : 0)); buy(['tanque', 'tanque', 'linterna'][i]); if (i) buy('arpon');
    }
    G.travel(3); const g = w.bells[4]; note(`campana de la Reina: ${go(g.x, g.y)} -> ${G.D.bells[4]}`);
    // pelea: con daño real, mejoras medias y esquiva sencilla
    const save = JSON.parse(JSON.stringify(G.D)); save.tut = 99;
    for (const traje of [0, 1, 2]) for (let n = 0, win = 0, tm = 0, hp = 0; n < 6; n++) {
      G.begin({ ...JSON.parse(JSON.stringify(save)), up: { tanque: 3, arpon: 1, linterna: 1, aletas: 1, traje, impulso: 1 }, bell: 4 }); let t = 0; const d0 = G.D.deaths; G.P.inv = 0;
      go(ARENA.x + ARENA.w - 3, ARENA.y + 6); G.P.inv = 0;
      for (; t < 14000 && G.D.deaths === d0 && !G.D.frag[3]; t++) {
        const e = G.boss || G.foes.find(f => f.t === 'reina'), P = G.P, it = G.items.find(o => o.k === 'frag3'), air = G.items.find(o => o.k === 'aire');
        const o = it || e; if (!o) { step(); continue; }
        const dx = o.x - P.x, dy = o.y - P.y, d = Math.hypot(dx, dy); I.aim = { x: o.x - G.cam.x, y: o.y - G.cam.y }; if (e) P.lamp = e.phase + 1;
        let ax = 0, ay = 0; const want = it ? 0 : e?.st === 'aturdida' ? 62 : 84; const s = d > want ? 1 : -1; ax = dx / d * s; ay = dy / d * s;
        if (e?.st === 'carga') { ax = -dy / d; ay = dx / d; if (e.k > 38 && d < 90) I.dash = true; } for (const q of G.shots) { const r = Math.hypot(q.x - P.x, q.y - P.y); if (r < 34) { ax += (P.x - q.x) / r * 1.5; ay += (P.y - q.y) / r * 1.5; } }
        I.x = ax; I.y = ay; I.fire = e?.st === 'aturdida' || e?.st === 'duerme'; step();
      }
      if (G.D.frag[3]) { win++; hp += G.P.hp; } tm += t; window.r = window.r || {}; const q = window.r[traje] ||= { gana: 0, seg: 0 }; q.gana += +!!G.D.frag[3]; q.seg += Math.round(t / 60 / 6); I.aim = null; I.fire = false;
    }
    out.push('jefa por nivel de traje (6 intentos): ' + JSON.stringify(window.r));
    G.begin({ ...save, frag: [1, 1, 1, 1], bell: 0 }); for (let i = 0; i < 20; i++) step(true); out.push('en el faro: ' + G.near?.l); G.near?.f(); for (let i = 0; i < 530; i++) { G.tick(); } out.push('final: ' + document.querySelector('#box h2')?.textContent);
    // muerte y bolsa perdida
    document.querySelector('#box .main')?.click(); G.begin(JSON.parse(JSON.stringify({ ...save, lost: null, bell: 0 })));
    Object.assign(G.P, { x: 40 * T, y: 24 * T, air: 0, hp: 1 }); G.P.bag.cobre = 4; I.x = I.y = 0; let saw = null; for (let i = 0; i < 400; i++) { step(); saw ||= G.D.lost; }
    out.push(`tras ahogarse: modo ${G.mode}, bolsa perdida ${JSON.stringify(saw?.bag)}, en ${JSON.stringify(saw && [saw.x / T | 0, saw.y / T | 0])}`);
    if (saw) { go(saw.x / T | 0, saw.y / T | 0); out.push('bolsa recuperada: ' + (G.D.lost === null && G.P.bag.cobre)); }
    // daño que recibe quien nada en línea recta sin esquivar ni disparar
    const legs = [[0, w.shards[0]], [0, w.bells[1]], [1, w.shards[1]], [1, w.bells[2]], [2, w.shards[2]], [2, w.bells[3]], [3, w.bells[4]]], real = step;
    out.push('golpes sin esquivar: ' + legs.map(([b, o]) => { let s = 0; for (let n = 0; n < 5; n++) { G.begin({ ...JSON.parse(JSON.stringify(save)), bell: b, up: { tanque: 4, traje: 3 }, lost: null }); const h0 = G.P.hp; naked = true; go(o.x, o.y, () => { s += Math.max(0, (G.lastHp ?? h0) - G.P.hp); G.lastHp = G.P.hp; G.P.hp = Math.max(G.P.hp, 1); return G.P.x === 0; }); G.lastHp = undefined; naked = false; } return (s / 5).toFixed(1); }).join(', '));
    return out;
  });
  console.log(log.join('\n')); await b.close();
})();
