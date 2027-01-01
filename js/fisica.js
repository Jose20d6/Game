// Movimiento en seco, colgado y bajo el agua. Lo usan el juego y el comprobador de mapas.
(() => {
  const T = 40, HW = 14, HH = 34, { abs, sign, min, max, floor, hypot, ceil } = Math;
  const K = { run: 5.9, acc: .9, air: .55, g: .76, gh: .46, jump: 14, fall: 15.5, dash: 15.5, dashT: 10, pego: 70, slide: 2.2, wjx: 7.6, wjy: 13, boing: 13.6, soga: 340, nado: 5.6, brinco: 13.2 };
  // 1 roca, 2 tabla, 3 púas, 4 muro quebradizo, 5 reja, 6 madera, 7 roca con limo (las ventosas no agarran)
  const solid = v => v === 1 || v > 3;
  const fresh = (x, y) => ({ x, y, vx: 0, vy: 0, face: 1, ground: 0, coy: 0, buf: 0, dbuf: 0, rise: 0, dash: 0, dx: 0, dy: 0, dcd: 0, adash: 1, wall: 0, pego: K.pego, lock: 0, mant: 0, mx: 0, my: 0, pis: 0, sog: 0, L: 0, hx: 0, hy: 0, drop: 0, agua: 0, flo: -1 });
  const libre = (w, x, y) => { for (const yy of [y - HH + 1, y - 10, y + 12, y + HH - 1]) for (const xx of [x - HW + 1, x + HW - 1]) if (solid(w.at(floor(xx / T), floor(yy / T)))) return false; return true; };
  function mover(p, w) {
    p.hitx = p.hity = 0; p.flo = -1; const n = ceil(max(abs(p.vx), abs(p.vy)) / 12) || 1; let dx = p.vx / n, dy = p.vy / n, m = n;
    while (m--) {
      if (dx) { p.x += dx; const s = sign(dx), tx = floor((p.x + s * HW) / T); for (const yy of [p.y - HH + 1, p.y - 10, p.y + 12, p.y + HH - 1]) if (solid(w.at(tx, floor(yy / T)))) { p.x = s > 0 ? tx * T - HW - .01 : (tx + 1) * T + HW + .01; p.hitx = s; dx = 0; p.vx = 0; break; } }
      if (dy) { const old = p.y + HH; p.y += dy; const s = sign(dy), ty = floor((p.y + s * HH) / T); for (const xx of [p.x - HW + 1, p.x + HW - 1]) { const v = w.at(floor(xx / T), ty); if (solid(v) || v === 2 && s > 0 && !p.drop && old <= ty * T + .5) { p.y = s > 0 ? ty * T - HH : (ty + 1) * T + HH + .01; p.hity = s; dy = 0; p.vy = 0; break; } }
        if (s > 0 && !p.hity && !p.drop) w.flot?.forEach((f, i) => { if (abs(p.x - f.x) < f.w / 2 + HW - 2 && old <= f.y + 9 && p.y + HH >= f.y) { p.y = f.y - HH; p.hity = 1; p.flo = i; dy = 0; p.vy = 0; } }); }
    }
    if (p.vy >= 0 && !p.hity) { const ty = floor((p.y + HH + 1) / T); for (const xx of [p.x - HW + 1, p.x + HW - 1]) { const v = w.at(floor(xx / T), ty); if ((solid(v) || v === 2 && !p.drop) && abs(p.y + HH - ty * T) < 1) p.hity = 1; } }
  }
  function argolla(p, w) { let b = null, bd = K.soga; for (const r of w.rings) { const dx = r.x - p.x, dy = r.y - p.y, d = hypot(dx, dy); if (d < 40 || dy > -10) continue; const q = d + (dx * p.face < -20 ? 130 : 0); if (q < bd) { bd = q; b = r; } } return b; }
  const bote = (p, v = K.boing) => { p.pis = 0; p.vy = -v; p.adash = 1; p.rise = 0; p.ground = 0; p.dash = 0; p.pego = K.pego; };
  // i: {x, y, jump, jp, dp, hook, hp, pis}
  function step(p, i, w, quieto) {
    const ev = p.ev = []; if (p.drop) p.drop--; if (p.dcd) p.dcd--; if (p.lock) p.lock--; if (quieto) i = { x: 0, y: 0, jump: 0 };
    p.buf = i.jp ? 7 : max(0, p.buf - 1); p.dbuf = i.dp ? 6 : max(0, p.dbuf - 1); if (!i.jump) p.rise = 0;
    const was = p.agua, sup = w.nivel ?? 1e9; p.agua = p.y > sup + 4 ? 1 : 0; if (p.agua !== was) ev.push(p.agua ? 'chapuzon' : 'sale');
    if (p.mant) { p.mant--; const k = 1 - p.mant / 9; if (k < .6) p.y += (p.my - p.y) * .5; else { p.y = p.my; p.x += (p.mx - p.x) * .6; } if (!p.mant) { p.x = p.mx; p.y = p.my; p.ground = 1; p.adash = 1; p.pego = K.pego; if (!libre(w, p.x, p.y)) p.x -= p.face * 20; } p.vx = p.vy = 0; return p; }
    // colgado de una argolla: péndulo
    if (i.hp && !p.sog) { const r = argolla(p, w); if (r) { p.sog = 1; p.hx = r.x; p.hy = r.y; p.L = max(95, hypot(r.x - p.x, r.y - p.y)); p.dash = p.pis = 0; p.adash = 1; ev.push('soga'); } }
    if (p.sog) {
      if (!i.hook || p.buf) { p.sog = 0; const s = hypot(p.vx, p.vy); if (p.buf) { p.vy = min(p.vy, 0) - 9; p.rise = 1; } else if (s > 4) { p.vx *= 1.12; p.vy = p.vy * 1.1 - 2; } p.buf = 0; p.adash = 1; p.lock = 3; ev.push('suelta'); }
      else { p.L = max(95, p.L - (p.L > 190 ? 4 : 0) + (i.y || 0) * 3); p.vy += p.agua ? .1 : .62; p.vx += (i.x || 0) * .3; p.vx *= .996; const sp = hypot(p.vx, p.vy); if (sp > 16) { p.vx *= 16 / sp; p.vy *= 16 / sp; } let nx = p.x + p.vx, ny = p.y + p.vy; const dx = nx - p.hx, dy = ny - p.hy, d = hypot(dx, dy) || 1; if (d > p.L) { nx = p.hx + dx / d * p.L; ny = p.hy + dy / d * p.L; } p.vx = nx - p.x; p.vy = ny - p.y; if (i.x) p.face = sign(i.x); mover(p, w); p.ground = p.hity > 0 ? 1 : 0; return p; }
    }
    // pisotón con las botas de plomo
    if (i.pis && !p.ground && !p.pis) { p.pis = 50; p.dash = 0; ev.push('pis'); }
    if (p.pis) { p.pis--; p.vx *= .7; p.vy = p.pis > 43 ? -1.5 : p.agua ? 11 : 20; mover(p, w); if (p.hity > 0) { p.pis = 0; p.ground = 1; p.lock = 6; p.adash = 1; ev.push('golpazo'); } return p; }
    // chorro de tinta en ocho direcciones
    if (p.dbuf && !p.dcd && !p.dash && (p.ground || p.adash || p.agua)) { p.dbuf = 0; let dx = i.x || 0, dy = i.y || 0; if (!dx && !dy) dx = p.wall ? -p.wall : p.face; if (p.ground && dy > 0) dy = 0; if (!dx && !dy) dx = p.face; const d = hypot(dx, dy); p.dx = dx / d; p.dy = dy / d; if (dx) p.face = sign(dx); p.dash = K.dashT; p.dcd = p.agua ? 20 : 24; if (!p.ground || dy < 0) p.adash = 0; if (dy < 0) { p.coy = 0; p.ground = 0; } p.rise = 0; ev.push('dash'); }
    if (p.dash) { p.dash--; if (p.buf && (p.ground || p.coy) && !p.agua) { p.dash = 0; p.vx = p.face * 9.4; p.lock = 4; } else { p.vx = p.dx * K.dash; p.vy = p.dy * K.dash * .92; mover(p, w); if (p.ground && !p.hity) { p.ground = 0; p.coy = 6; } if (!p.dash) { p.vx *= .5; p.vy *= .5; } return p; } }
    const ix = p.lock ? 0 : i.x || 0; if (ix) p.face = sign(ix);
    if (p.agua) { // nado
      const vy = (i.y || 0) + (i.jump && !(i.y > 0) ? -1 : 0), d = hypot(ix, vy) || 1, a = .42; p.wall = 0; p.ground = 0; p.adash = 1; p.pego = K.pego; p.coy = 0; p.vx += max(-a, min(a, ix / d * K.nado - p.vx)); p.vy += max(-a, min(a, max(-1, min(1, vy / d)) * K.nado - .5 - p.vy));
      if (p.y < sup + 34 && p.buf) { p.vy = -K.brinco; p.buf = 0; p.rise = 1; ev.push('brinco'); } mover(p, w); p.ground = p.hity > 0 ? 1 : 0; return trepa(p, ix, w, ev);
    }
    if (!p.lock) { const a = p.ground ? K.acc : K.air, want = ix * K.run; if (!(ix && abs(p.vx) > K.run && sign(p.vx) === ix && !p.ground)) p.vx += max(-a, min(a, want - p.vx)) * (ix ? 1 : p.ground ? 1.4 : .8); else p.vx *= .99; }
    // ventosas
    const pega = v => solid(v) && v !== 7, lado = s => pega(w.at(floor((p.x + s * (HW + 3)) / T), floor((p.y - 14) / T))) && pega(w.at(floor((p.x + s * (HW + 3)) / T), floor((p.y + 14) / T)));
    p.wall = 0; if (!p.ground) { if (ix && p.vy > -3 && lado(ix)) p.wall = ix; else if (p.buf && !p.coy) p.wall = lado(p.face) ? p.face : lado(-p.face) ? -p.face : 0; if (p.wall) p.adash = 1; }
    if (p.ground) { p.coy = 6; p.pego = K.pego; } else if (p.coy) p.coy--;
    if (p.buf) {
      if (i.y > 0 && p.ground && [p.x - HW + 1, p.x + HW - 1].every(x => !solid(w.at(floor(x / T), floor((p.y + HH + 2) / T))))) { p.drop = 9; p.buf = p.coy = p.ground = 0; }
      else if (p.coy) { p.vy = -K.jump; p.buf = p.coy = 0; p.ground = 0; p.rise = 1; ev.push('jump'); }
      else if (p.wall) { p.face = -p.wall; p.vx = p.face * K.wjx; p.vy = -K.wjy; p.lock = 7; p.buf = 0; p.rise = 1; p.wall = 0; ev.push('wjump'); }
    }
    p.vy += p.vy < 0 && p.rise ? K.gh : p.vy < 0 ? K.g * 1.6 : K.g; if (abs(p.vy) < 1.4) p.vy -= K.g * .3; if (p.vy > K.fall) p.vy = K.fall;
    if (p.wall && p.vy > 0) { if (p.pego > 0) { p.pego--; p.vy = 0; } else p.vy = min(p.vy, K.slide); }
    const g0 = p.ground; mover(p, w); p.ground = p.hity > 0 ? 1 : 0; if (p.ground) { p.adash = 1; if (!g0) ev.push('land'); }
    return trepa(p, ix, w, ev);
  }
  function trepa(p, ix, w, ev) {
    if (p.ground && !p.agua || !ix || p.hitx !== ix || p.vy < -7) return p; const s = ix, tx = floor((p.x + s * (HW + 4)) / T), S = (a, b) => solid(w.at(a, b));
    for (let ty = floor((p.y - HH) / T); ty <= floor((p.y + 16) / T); ty++) if (S(tx, ty) && !S(tx, ty - 1) && !S(tx, ty - 2) && !S(tx - s, ty - 1) && !S(tx - s, ty - 2)) { if (w.at(tx, ty - 1) === 3) break; p.mant = 9; p.my = ty * T - HH; p.mx = s > 0 ? tx * T + HW + 4 : (tx + 1) * T - HW - 4; p.vx = p.vy = 0; ev.push('mant'); break; }
    return p;
  }
  globalThis.Fis = { K, HW, HH, solid, fresh, step, bote, libre, argolla };
})();
