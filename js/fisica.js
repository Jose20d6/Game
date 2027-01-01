// Física de los guardianes. Pura: la usan el juego y el comprobador del mapa.
(function (root) {
  const T = 16, HW = 5, HH = 7; // medio ancho y medio alto del cuerpo
  const K = { g: .32, fall: 5.6, run: 1.95, acc: .32, jump: 6.15, jump2: 5.5, dash: 5.3, dashT: 10, dashCd: 26, slide: 1.1, wjx: 2.7, wjy: 5.7, bounce: 8.6, coy: 7, buf: 7 };
  // Casillas: 1 roca, 2 tabla, 3 espinas, 4 agrietada, 5 cristal, 6 sillería, 7 puerta de jefe, 8 seta elástica, 9 y 10 raíces, 11 pared falsa, 12 puerta de los sellos
  const hard = v => v === 1 || (v >= 4 && v <= 12);
  const body = (x, y) => ({ x, y, vx: 0, vy: 0, face: 1, ground: 0, coy: 0, buf: 0, jumps: 1, dash: 0, dcd: 0, adash: 1, wall: 0, lock: 0, drop: 0, spike: 0, held: 0 });

  // w.at(tx, ty) da la casilla; in: { x, jump, held, down, dash }; ab: { doble, impulso, garra }
  function step(p, inp, w, ab) {
    const at = (px, py) => w.at(Math.floor(px / T), Math.floor(py / T)); let ev = 0; // 1 salto, 2 doble, 4 impulso, 8 aterriza, 16 pared, 32 rebote
    if (p.dcd > 0) p.dcd--; if (p.lock > 0) p.lock--; if (p.drop > 0) p.drop--; if (p.buf > 0) p.buf--; if (p.coy > 0) p.coy--;
    if (inp.jump) p.buf = K.buf; if (inp.x && !p.dash && !p.lock) p.face = inp.x > 0 ? 1 : -1;
    if (inp.dash && ab.impulso && !p.dash && !p.dcd && (p.ground || p.adash)) { if (p.wall && !p.ground) p.face = -p.wall; p.dash = K.dashT; p.dcd = K.dashCd; if (!p.ground) p.adash = 0; ev |= 4; }
    if (p.dash) { p.dash--; p.vx = p.face * K.dash; p.vy = 0; if (!p.dash) p.vx = p.face * K.run; }
    else {
      const want = inp.x * K.run, a = p.ground ? K.acc : K.acc * .8; if (!p.lock) p.vx += Math.max(-a, Math.min(a, want - p.vx));
      p.vy = Math.min(K.fall, p.vy + (Math.abs(p.vy) < .9 && inp.held ? K.g * .6 : K.g));
      if (!inp.held && p.held && p.vy < -2) p.vy *= .5;
      // pared
      p.wall = 0;
      if (ab.garra && !p.ground) for (const s of [-1, 1]) if (hard(at(p.x + s * (HW + 2), p.y)) && hard(at(p.x + s * (HW + 2), p.y - HH + 2)) && inp.x === s) p.wall = s;
      if (p.wall && p.vy > K.slide) { p.vy = K.slide; }
      if (p.wall) { p.adash = 1; p.jumps = 1; }
      if (p.buf) {
        if (p.ground && inp.down && onPlat(p, at)) { p.drop = 10; p.buf = 0; p.ground = 0; p.coy = 0; p.y += 1; }
        else if (p.ground || p.coy) { p.vy = -K.jump; p.buf = 0; p.coy = 0; p.ground = 0; p.held = 1; ev |= 1; }
        else if (p.wall) { p.vy = -K.wjy; p.vx = -p.wall * K.wjx; p.lock = 7; p.face = -p.wall; p.wall = 0; p.buf = 0; p.held = 1; ev |= 17; }
        else if (ab.doble && p.jumps) { p.jumps = 0; p.vy = -K.jump2; p.buf = 0; p.held = 1; ev |= 2; }
      }
    }
    if (p.vy > 0) p.held = 0;
    // horizontal
    let nx = p.x + p.vx; const s = Math.sign(p.vx);
    if (s) for (const oy of [-HH + 1, 0, HH - 1]) { const tx = Math.floor((nx + s * HW) / T), ty = Math.floor((p.y + oy) / T), v = w.at(tx, ty); if (v === 4 && p.dash && w.smash) { w.smash(tx, ty); continue; } if (hard(v)) { nx = s > 0 ? tx * T - HW - .01 : (tx + 1) * T + HW + .01; p.vx = 0; if (p.dash) p.dash = 0; } }
    p.x = nx;
    // vertical
    const was = p.ground, fy = p.y + HH; let ny = p.y + p.vy; p.ground = 0;
    if (p.vy >= 0) {
      const ty = Math.floor((ny + HH) / T);
      for (const ox of [-HW + 1, HW - 1]) { const v = w.at(Math.floor((p.x + ox) / T), ty); if (hard(v) || (v === 2 && !p.drop && fy <= ty * T + .02)) { if (v === 8 && p.vy > 1) { ny = ty * T - HH - .01; p.vy = -K.bounce; p.jumps = 1; p.adash = 1; ev |= 32; break; } ny = ty * T - HH - .001; if (!was && p.vy > 2) ev |= 8; p.vy = 0; p.ground = 1; } }
    } else { const ty = Math.floor((ny - HH) / T); let l = hard(w.at(Math.floor((p.x - HW + 1) / T), ty)), r = hard(w.at(Math.floor((p.x + HW - 1) / T), ty)); if (l !== r) { const m = l ? 1 : -1, edge = l ? (Math.floor((p.x - HW + 1) / T) + 1) * T + HW : Math.floor((p.x + HW - 1) / T) * T - HW; if (Math.abs(edge - p.x) < 6 && !hard(at(edge + m * 0, p.y))) { p.x = edge - m * .0; l = r = false; } } if (l || r) { ny = (ty + 1) * T + HH + .01; p.vy = 0; } }
    p.y = ny;
    if (p.ground) { p.coy = K.coy; p.jumps = 1; p.adash = 1; p.wall = 0; } else if (was && p.vy < 0) p.coy = 0;
    p.spike = 0; for (const ox of [-3, 3]) for (const oy of [-5, 5]) if (at(p.x + ox, p.y + oy) === 3) p.spike = 1;
    return ev;
  }
  const onPlat = (p, at) => { const y = p.y + HH + 2, a = at(p.x - HW + 1, y), b = at(p.x + HW - 1, y); return (a === 2 || b === 2) && !hard(a) && !hard(b); };
  const api = { T, HW, HH, K, hard, body, step }; if (typeof module !== 'undefined') module.exports = api; else root.Fis = api;
})(globalThis);
