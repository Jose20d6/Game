// Estado de la partida, controles, sonido y progreso.
{
  const $ = id => document.getElementById(id);
  const cv = $('board'), g = cv.getContext('2d');
  const NAMES = ['Mañana', 'Mediodía', 'Tarde', 'Noche'];
  const TIPS = {
    0: 'Desliza el dedo o usa las flechas. Pisa donde haya un punto oscuro: ahí habrá sombra cuando avance el día.',
    1: 'Por la mañana la sombra cae a la izquierda, a mediodía abajo y por la tarde a la derecha. De noche todo está oscuro.',
    2: 'Cuanto más alto es algo, más larga es su sombra: el naranjo cubre una casilla, la columna dos y el ciprés tres.',
    3: 'La madriguera está tapada. Cómete todas las moras para abrirla.',
    6: 'De noche el farol ilumina las casillas que lo rodean, y su luz también quema.',
    10: 'Las macetas se empujan y dan una casilla de sombra. Llévate la tuya.',
  };
  const DAILY = { w: 6, h: 6, A: 1, C: 3, T: 2, L: 1, M: 1, b: 1, min: 11, max: 30 };
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento se juega igual */ } };

  let best = read('tizne.best', {}), sound = read('tizne.sound', true);
  let cur, L, hist, moves, won, anim = null, queued = null, peek = null, hint = null, tipText = '', look = [0, 0];
  const st = () => hist[hist.length - 1];
  const moons = (n, par) => n <= par ? 3 : n <= par + 4 ? 2 : 1;
  const moonHTML = k => [1, 2, 3].map(i => `<i class="${i <= k ? 'on' : ''}"></i>`).join('');

  // --- sonido
  let ac;
  function tone(f, len = 0.09, type = 'triangle', to = f, delay = 0) {
    if (!sound) return;
    try {
      ac ||= new AudioContext(); ac.resume();
      const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
      v.gain.setValueAtTime(0.12, t); v.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len);
    } catch { /* sin audio */ }
  }

  // --- partida
  function special(kind, seed) {
    const lv = Core.generate(DAILY, seed, 400000, 30);
    return { kind, seed, rows: lv.rows, par: lv.path.length, key: kind === 'daily' ? 'd' + seed : null, name: kind === 'daily' ? 'Patio del día' : 'Patio al azar' };
  }
  const level = i => ({ kind: 'level', i, ...LEVELS[i], key: String(i), name: 'Patio ' + (i + 1) });

  function start(next, played = '') {
    cur = next; L = Core.parse(cur.rows); hist = [Core.initial(L)]; moves = ''; won = false;
    anim = queued = hint = peek = null; look = [0, 0];
    for (const d of played) {
      const r = Core.step(L, st(), d);
      if (!r || r.burn || r.win) break;
      hist.push(r.st); moves += d;
    }
    tipText = TIPS[cur.i] || (cur.i === undefined ? 'Un patio nuevo que siempre tiene solución.' : 'Mira el momento del día siguiente antes de dar el paso.');
    if (cur.kind === 'level') save('tizne.last', cur.i);
    $('won').hidden = true;
    size(); ui(); drawLevels();
  }

  function move(dir) {
    if (won) return;
    if (anim) { queued = dir; return; }
    const a = st(), r = Core.step(L, a, dir);
    look = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0], W: [0, 0] }[dir];
    if (!r) { tone(130, 0.07, 'square', 100); return; }
    hint = null;
    anim = { a, b: r.st, r, dir, t0: performance.now() };
    document.body.dataset.phase = r.st.phase;
    tone(r.pushed ? 170 : [392, 523, 440, 262][r.st.phase], 0.1);
    if (r.ate) tone(880, 0.15, 'sine', 1320, 0.08);
  }

  function settle() {
    const { r, dir } = anim; anim = null;
    if (r.burn) { tipText = r.st.phase === 3 ? '¡Te alumbró el farol! Prueba otro camino.' : '¡Te dio el sol! Prueba otro camino.'; queued = null; ui(); return; }
    hist.push(r.st); moves += dir;
    if (r.win) win(); else if (queued) { const q = queued; queued = null; ui(); move(q); return; }
    ui();
  }

  function win() {
    won = true; queued = null;
    const n = moves.length, k = moons(n, cur.par);
    if (cur.key && !(best[cur.key] <= n)) { best[cur.key] = n; save('tizne.best', best); drawLevels(); }
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', f, i * 0.1));
    $('wonM').innerHTML = moonHTML(k);
    $('wonT').textContent = k === 3 ? '¡Camino perfecto!' : '¡A salvo!';
    $('wonP').textContent = k === 3 ? `Lo lograste en ${n} pasos, el mínimo posible.` : `Llegaste en ${n} pasos. Se puede en ${cur.par}.`;
    $('next').textContent = cur.kind !== 'level' ? 'Otro al azar' : cur.i + 1 < LEVELS.length ? 'Siguiente' : 'Uno al azar';
    $('won').hidden = false; $('next').focus({ preventScroll: true });
  }

  const randomPatio = () => start(special('random', Math.random() * 2 ** 31 | 0));
  const next = () => cur.kind === 'level' && cur.i + 1 < LEVELS.length ? start(level(cur.i + 1)) : randomPatio();
  const reset = () => start(cur);
  function undo() {
    if (anim || hist.length < 2) return;
    hist.pop(); moves = moves.slice(0, -1); won = false; hint = null; look = [0, 0]; $('won').hidden = true;
    tone(300, 0.08, 'sine', 220); ui();
  }
  function help() {
    if (anim || won) return;
    const p = Core.solve(L, st());
    if (!p) tipText = 'Desde aquí ya no hay salida. Deshaz algún paso.';
    else {
      hint = { pos: Core.step(L, st(), p[0]).st.pos };
      tipText = p[0] === 'W' ? 'Pista: espera aquí un turno.' : `Pista: ve a la casilla marcada. ${p.length === 1 ? 'Falta 1 paso.' : `Faltan ${p.length} pasos.`}`;
    }
    ui();
  }

  // --- interfaz
  function ui() {
    document.body.dataset.phase = st().phase;
    $('where').textContent = cur.name;
    $('count').textContent = `${NAMES[st().phase]} · ${moves.length} de ${cur.par}`;
    $('count').title = 'Pasos dados y mínimo posible';
    $('tip').textContent = tipText;
    $('undo').disabled = hist.length < 2;
    document.querySelectorAll('#peek button').forEach((b, i) => b.setAttribute('aria-current', i === (peek ?? st().phase)));
  }
  function drawLevels() {
    $('levels').innerHTML = LEVELS.map((l, i) => `<button data-i="${i}" aria-current="${cur.i === i}" aria-label="Patio ${i + 1}">${i + 1}<span class="moons">${moonHTML(best[i] ? moons(best[i], l.par) : 0)}</span></button>`).join('');
  }
  function size() {
    const w = cv.clientWidth, d = Math.min(devicePixelRatio || 1, 2.5), h = Draw.geom(L, w).H;
    cv.style.height = h + 'px'; cv.width = w * d; cv.height = h * d; cv.dataset.d = d;
  }

  function loop(now) {
    requestAnimationFrame(loop);
    if (!L) return;
    const len = calm.matches ? 1 : 260, xy = i => [i % L.w, i / L.w | 0];
    let t = 1, burn = 0;
    if (anim) {
      const e = Math.max(0, now - anim.t0); t = Math.min(1, e / len);
      if (anim.r.burn && e > len) burn = Math.min(1, (e - len) / 550) || 0.01;
      if (e >= len + (anim.r.burn ? 550 : 0)) { settle(); if (anim) t = 0; else { t = 1; burn = 0; } }
    }
    const a = anim ? anim.a : st(), b = anim ? anim.b : st(), k = t * t * (3 - 2 * t);
    const mid = (p, q) => { const [x, y] = xy(p), [u, v] = xy(q); return [x + (u - x) * k, y + (v - y) * k]; };
    const [x, y] = mid(a.pos, b.pos), show = !anim && peek !== null ? peek : b.phase;
    const d = +cv.dataset.d; g.setTransform(d, 0, 0, d, 0, 0);
    Draw.frame(g, cv.width / d, {
      L, from: anim ? a.phase : show, to: show, t, x, y, look, burn, now, still: calm.matches,
      moving: !!anim && a.pos !== b.pos && t < 1, pots: b.pots.map((p, i) => mid(a.pots[i], p)), mask: t < 0.8 ? a.mask : b.mask,
      dots: anim || won || peek !== null ? null : Core.shade(L, b.pots, (b.phase + 1) % 4), hint: anim ? null : hint,
    });
  }

  // --- controles
  let down = null;
  cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointercancel', () => down = null);
  cv.addEventListener('pointerup', e => {
    if (!down) return;
    let dx = e.clientX - down[0], dy = e.clientY - down[1]; down = null;
    if (Math.hypot(dx, dy) < 18) { // toque: hacia la casilla tocada
      const r = cv.getBoundingClientRect(), G = Draw.geom(L, r.width);
      const p = anim ? anim.b.pos : st().pos;
      dx = Math.floor((e.clientX - r.left - G.x0) / G.s) - p % L.w;
      dy = Math.floor((e.clientY - r.top - G.y0) / G.s) - (p / L.w | 0);
      if (e.clientY - r.top < G.sky) return;
      if (!dx && !dy) return move('W');
    }
    move(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'R' : 'L' : dy > 0 ? 'D' : 'U');
  });
  const KEYS = { ArrowUp: 'U', ArrowDown: 'D', ArrowLeft: 'L', ArrowRight: 'R', w: 'U', s: 'D', a: 'L', d: 'R', ' ': 'W' };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const onButton = e.target.closest?.('button'), k = e.key.length > 1 ? e.key : e.key.toLowerCase();
    if (KEYS[k] && !(k === ' ' && onButton)) { e.preventDefault(); if (!e.repeat || !anim) move(KEYS[k]); }
    else if (k === 'z' || k === 'Backspace') undo();
    else if (k === 'r') reset();
  });
  const click = { wait: () => move('W'), undo, reset, hint: help, again: reset, next, random: randomPatio,
    daily: () => { const d = new Date(); start(special('daily', d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate())); },
    sound: () => { sound = !sound; save('tizne.sound', sound); soundUI(); tone(523); } };
  for (const id in click) $(id).addEventListener('click', click[id]);
  const soundUI = () => { $('sound').textContent = sound ? 'Sonido: sí' : 'Sonido: no'; $('sound').setAttribute('aria-pressed', sound); };
  soundUI();
  $('levels').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { start(level(+b.dataset.i)); cv.scrollIntoView({ block: 'nearest' }); } });
  $('peek').innerHTML = NAMES.map((n, i) => `<button data-p="${i}">${n}</button>`).join('');
  const unpeek = () => { if (peek !== null) { peek = null; ui(); } };
  const setPeek = b => { if (b && !anim) { peek = +b.dataset.p; ui(); } };
  $('peek').addEventListener('pointerdown', e => setPeek(e.target.closest('button')));
  $('peek').addEventListener('contextmenu', e => e.preventDefault());
  $('peek').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') setPeek(e.target.closest('button')); });
  for (const ev of ['pointerup', 'pointercancel', 'keyup', 'blur']) addEventListener(ev, unpeek);
  const ro = new ResizeObserver(() => L && size()); ro.observe(cv.parentElement);

  // --- arranque (conserva la partida si la página se actualiza)
  function boot(d) {
    const lv = d?.cur;
    if (lv?.kind === 'level' && LEVELS[lv.i]) start(level(lv.i), d.moves);
    else if (lv?.kind) start(special(lv.kind, lv.seed), d.moves);
    else start(level(Math.min(LEVELS.length - 1, Math.max(0, read('tizne.last', 0) | 0))));
  }
  const hot = globalThis.claude?.hot;
  hot?.snapshot?.(() => ({ cur: { kind: cur.kind, i: cur.i, seed: cur.seed }, moves }));
  if (hot?.ready) hot.ready(boot); else boot(hot?.data);
  requestAnimationFrame(loop);
}
