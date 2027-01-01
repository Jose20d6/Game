// Movimiento de Nácar. Función pura: la usan el juego y el comprobador de mapas.
(() => {
  const T = 40, HW = 13, HH = 34, { abs, sign, min, max, floor, hypot } = Math;
  const K = { run: 5.6, acc: .85, air: .6, sprint: 9.2, g: .74, gh: .46, jump: 14.2, fall: 15, dash: 16.5, dashT: 10, slide: 2.4, wjx: 8, wjy: 13.6, diveX: 10.5, diveY: 12.5, boing: 13.8, hookR: 430, hookV: 21 };
  // 1 roca, 2 tabla, 3 púas, 4 muro quebradizo, 5 reja, 6 sillería, 7 muro que solo cede desde la derecha
  const solid = v => v === 1 || v > 3;
  const fresh = (x, y) => ({ x, y, vx: 0, vy: 0, face: 1, ground: 0, coy: 0, buf: 0, rise: 0, dash: 0, dcd: 0, adash: 1, sprint: 0, wall: 0, lock: 0, mant: 0, mx: 0, my: 0, dive: 0, hook: 0, hx: 0, hy: 0, drop: 0, dbuf: 0 });
  const libre = (w, x, y) => { for (const yy of [y - HH + 1, y - 10, y + 12, y + HH - 1]) if (solid(w.at(floor((x - HW + 1) / T), floor(yy / T))) || solid(w.at(floor((x + HW - 1) / T), floor(yy / T)))) return false; return true; };
  function mover(p, w) {
    p.hitx = 0; p.hity = 0; let n = Math.ceil(max(abs(p.vx), abs(p.vy)) / 12) || 1, dx = p.vx / n, dy = p.vy / n;
    while (n--) {
      if (dx) { p.x += dx; const s = sign(dx), tx = floor((p.x + s * HW) / T); for (const yy of [p.y - HH + 1, p.y - 10, p.y + 12, p.y + HH - 1]) if (solid(w.at(tx, floor(yy / T)))) { p.x = s > 0 ? tx * T - HW - .01 : (tx + 1) * T + HW + .01; p.hitx = s; dx = 0; p.vx = 0; break; } }
      if (dy) {
        const old = p.y + HH; p.y += dy; const s = sign(dy), ty = floor((p.y + s * HH) / T);
        for (const xx of [p.x - HW + 1, p.x + HW - 1]) { const v = w.at(floor(xx / T), ty); if (solid(v) || v === 2 && s > 0 && !p.drop && old <= ty * T + .5) { p.y = s > 0 ? ty * T - HH : (ty + 1) * T + HH + .01; p.hity = s; dy = 0; p.vy = 0; break; } }
      }
    }
    if (p.vy >= 0 && !p.hity) { const ty = floor((p.y + HH + 1) / T); for (const xx of [p.x - HW + 1, p.x + HW - 1]) { const v = w.at(floor(xx / T), ty); if ((solid(v) || v === 2 && !p.drop) && abs(p.y + HH - ty * T) < 1) p.hity = 1; } }
  }
  // La argolla más cercana hacia donde miras
  function argolla(p, w, up) { let b = null, bd = K.hookR; for (const r of w.rings) { const dx = r.x - p.x, dy = r.y - p.y, d = hypot(dx, dy); if (d < 46 || d > bd || dx * p.face < -30 || dy > 120) continue; bd = d; b = r; } return b; }
  function bote(p) { p.dive = 0; p.vy = -K.boing; p.vx = p.face * 4.6; p.adash = 1; p.rise = 0; p.ground = 0; p.dash = 0; p.sprint = 0; }
  // i: {x, y, jump, jp, dash, dp, hook, dive}
  function step(p, i, w, ab, quieto) {
    const ev = p.ev = []; if (p.drop) p.drop--; if (p.dcd) p.dcd--; if (p.lock) p.lock--;
    p.buf = i.jp ? 7 : max(0, p.buf - 1); p.dbuf = i.dp ? 6 : max(0, p.dbuf - 1); if (!i.jump) p.rise = 0;
    if (p.mant) { p.mant--; const k = 1 - p.mant / 9; if (k < .6) p.y += (p.my - p.y) * .5; else { p.y = p.my; p.x += (p.mx - p.x) * .6; } if (!p.mant) { p.x = p.mx; p.y = p.my; p.ground = 1; p.adash = 1; if (!libre(w, p.x, p.y)) p.x = p.mx - p.face * 20; } p.vx = p.vy = 0; return p; }
    if (i.hook && ab.garfio && !p.hook && !quieto) { const r = argolla(p, w); if (r) { p.hook = 30; p.hx = r.x; p.hy = r.y; p.dive = p.dash = 0; ev.push('hook'); } else ev.push('hookno'); }
    if (p.hook) { p.hook--; const dx = p.hx - p.x, dy = p.hy - p.y, d = hypot(dx, dy); if (abs(dx) > 8) p.face = sign(dx); if (d < K.hookV + 6 || !p.hook) { p.hook = 0; p.vx = p.face * 8.4; p.vy = -11.5; p.adash = 1; p.lock = 6; p.rise = 0; ev.push('suelta'); } else { p.vx = dx / d * K.hookV; p.vy = dy / d * K.hookV; } mover(p, w); if (p.hitx || p.hity) { p.hook = 0; p.vy = -10; } p.ground = 0; return p; }
    if (i.dive && !p.ground && !p.dive && !quieto) { p.dive = 30; p.dash = 0; ev.push('dive'); }
    if (p.dive) { p.dive--; p.vx = p.face * K.diveX; p.vy = K.diveY; mover(p, w); if (p.hity > 0) { p.dive = 0; p.ground = 1; p.lock = 5; p.adash = 1; ev.push('land'); } else if (p.hitx) { p.dive = 0; } if (!p.dive) { p.vx *= .4; p.vy *= .3; } return p; }
    if (p.dbuf && !p.dcd && !p.dash && (p.ground || p.adash) && !quieto) { p.dbuf = 0; if (p.wall) p.face = -p.wall; else if (i.x) p.face = sign(i.x); p.dash = K.dashT; p.dcd = 24; if (!p.ground) p.adash = 0; p.rise = 0; ev.push('dash'); }
    if (p.dash) {
      p.dash--; p.vx = p.face * K.dash; p.vy = 0; if (p.buf && (p.ground || p.coy)) { p.dash = 0; p.sprint = 1; p.vx = p.face * K.sprint; } else { mover(p, w); if (!p.hity && p.ground) { p.ground = 0; p.coy = 6; } if (!p.dash) { p.sprint = i.dash ? 1 : 0; p.vx = p.face * (i.dash ? K.sprint : K.run); } return p; }
    }
    if (!i.dash && p.ground) p.sprint = 0; if (p.sprint && (!i.x && p.ground || i.x && sign(i.x) !== p.face)) p.sprint = 0;
    const top = p.sprint ? K.sprint : K.run, ix = quieto || p.lock ? 0 : i.x; if (ix) p.face = sign(ix);
    if (!p.lock) { const a = p.ground ? K.acc : K.air, want = ix * top; p.vx += Math.max(-a, Math.min(a, want - p.vx)) * (ix ? 1 : p.ground ? 1.5 : 1); }
    // pared
    const side = s => solid(w.at(floor((p.x + s * (HW + 3)) / T), floor((p.y - 14) / T))) && solid(w.at(floor((p.x + s * (HW + 3)) / T), floor((p.y + 14) / T)));
    p.wall = 0; if (!p.ground && ab.aferrar) { if (ix && side(sign(ix)) && p.vy > -3) p.wall = sign(ix); else if (p.buf && side(p.face)) p.wall = p.face; else if (p.buf && side(-p.face)) p.wall = -p.face; if (p.wall) p.adash = 1; }
    if (p.ground) p.coy = 6; else if (p.coy) p.coy--;
    if (p.buf && !quieto) {
      if (i.y > 0 && p.ground && [p.x - HW + 1, p.x + HW - 1].every(x => !solid(w.at(floor(x / T), floor((p.y + HH + 2) / T))))) { p.drop = 8; p.buf = 0; p.ground = 0; p.coy = 0; }
      else if (p.coy) { p.vy = -K.jump; p.buf = p.coy = 0; p.ground = 0; p.rise = 1; ev.push('jump'); }
      else if (p.wall) { p.face = -p.wall; p.vx = p.face * K.wjx; p.vy = -K.wjy; p.lock = 7; p.buf = 0; p.rise = 1; p.wall = 0; ev.push('wjump'); }
    }
    p.vy += p.vy < 0 && p.rise ? K.gh : p.vy < 0 ? K.g * 1.7 : K.g; if (p.vy > -1.5 && p.vy < 1.5) p.vy -= K.g * .25; if (p.vy > K.fall) p.vy = K.fall; if (p.wall && p.vy > K.slide) p.vy = K.slide;
    const was = p.ground; mover(p, w); p.ground = p.hity > 0 ? 1 : 0; if (p.ground) { p.adash = 1; if (!was) ev.push('land'); }
    // trepar cornisas
    if (!p.ground && ix && p.hitx === sign(ix) && p.vy > -6) { const s = sign(ix), tx = floor((p.x + s * (HW + 4)) / T); for (let ty = floor((p.y - HH) / T); ty <= floor((p.y + 16) / T); ty++) if (solid(w.at(tx, ty)) && !solid(w.at(tx, ty - 1)) && !solid(w.at(tx, ty - 2)) && !solid(w.at(tx - s, ty - 1)) && !solid(w.at(tx - s, ty - 2))) { if (w.at(tx, ty - 1) === 3) break; p.mant = 9; p.my = ty * T - HH; p.mx = s > 0 ? tx * T + HW + 4 : (tx + 1) * T - HW - 4; p.vx = p.vy = 0; ev.push('mant'); break; } }
    return p;
  }
  globalThis.Fis = { K, HW, HH, solid, fresh, step, bote, libre, argolla };
})();
