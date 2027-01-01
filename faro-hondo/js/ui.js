// Interfaz, controles y bucle principal.
{
  const $ = id => document.getElementById(id), S = Sprites, { W, H, SEA, T } = World;
  const cv = $('c'), g = cv.getContext('2d'), I = G.input, touchy = matchMedia('(pointer:coarse)').matches;
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
  const copy = c => { const d = Px.canvas(c.width, c.height); d.getContext('2d').drawImage(c, 0, 0); return d; };
  let paused = false, onClose = null, last = {}, scale = 1;

  // --- mensajes
  let tt, zt; const queue = [];
  function toast(m, long) { if (queue.some(q => q[0] === m) || (tt && $('toast').textContent === m)) return; queue.push([m, long ? 5200 : 2600]); if (queue.length > 3) queue.shift(); if (!tt) pump(); }
  function pump() { const q = queue.shift(); if (!q) { tt = 0; $('toast').classList.remove('on'); return; } $('toast').textContent = q[0]; $('toast').classList.add('on'); tt = setTimeout(pump, q[1]); }
  function zone(n) { $('zone').textContent = n; $('zone').classList.add('on'); clearTimeout(zt); zt = setTimeout(() => $('zone').classList.remove('on'), 2400); }

  // --- Octavio habla (tutorial): no detiene el juego
  function talk(s) {
    $('talk').hidden = !s; document.body.classList.toggle('talking', !!s); if (!s) return; if (!$('face').firstChild) $('face').append(copy(S.pulpo[0]));
    $('talkT').textContent = s.say; const k = touchy ? s.tap : s.key; $('talkK').innerHTML = k ? `<b>${k[0]}</b>${k[1]}` : ''; $('talkN').hidden = s.wait; $('talkN').textContent = s.n === s.total - 1 ? 'A bucear' : 'Siguiente';
  }
  for (const [id, f] of [['talkN', 'tutNext'], ['talkS', 'tutSkip']]) $(id).addEventListener('click', () => { document.activeElement.blur(); G[f](); });

  // --- ventanas
  function open(html, { slim = false, close = null } = {}) {
    $('box').innerHTML = html; $('box').className = slim ? 'slim' : ''; $('panel').hidden = false; $('box').scrollTop = 0; paused = true; onClose = close; clear();
    $('box').querySelectorAll('[data-s]').forEach(e => e.replaceWith(copy(e.dataset.s.split('.').reduce((o, k) => o[k], S))));
    ($('box').querySelector('.main') || $('box')).focus({ preventScroll: true });
  }
  function shut() { if ($('panel').hidden) return; $('panel').hidden = true; paused = false; const f = onClose; onClose = null; f?.(); sync(true); }
  const act = {}; $('box').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { const [k, v] = b.dataset.a.split(':'); act[k](v); } });
  const back = (t = 'Seguir') => `<button class="main" data-a="shut">${t}</button>`;
  act.shut = shut;

  const LINES = ['¿El agua? Fría. ¿Yo? Ocho brazos y ninguna manga.', 'Trae cobre y te lo cambio por cosas que no se hunden. Bueno, que se hunden bien.', 'No le digas a nadie que uso la gorra de la farera.', 'Si ves una lucecita sola en la Fosa, no la toques. Tiene dientes detrás.', 'Yo te esperaría abajo, pero alguien tiene que cuidar el toldo.'];
  function shop(keep) {
    const top = $('box').scrollTop, D = G.D, line = G.tut() && !G.lv('tanque') ? 'Empieza por el tanque: más aire, menos sustos. Yo pongo el cobre que falta.' : LINES[(D.deaths + Object.keys(D.up).length) % LINES.length], cost = c => Object.entries(c).map(([k, n]) => `<span class="${D.mats[k] < n ? 'no' : ''}"><i data-s="item.${k}"></i>${n}</span>`).join('');
    open(`<div class="head"><i data-s="pulpo.0"></i><p><b>Octavio</b><br>${line}</p></div>
      <div class="cost">Guardado: ${Object.keys(D.mats).map(k => `<span><i data-s="item.${k}"></i>${D.mats[k]} ${k}</span>`).join('')}</div>
      <div>${G.UP.map(u => { const l = G.lv(u.id), c = u.cost[l], ok = c && Object.keys(c).every(k => D.mats[k] >= c[k]); return `<div class="up"><b>${u.name}<span class="pips">${u.cost.map((_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span></b><p>${c ? u.does[l + 1] : u.does[l]}</p>${c ? `<div class="cost">${cost(c)}</div>` : '<p>Al máximo</p>'}${c ? `<button data-a="buy:${u.id}" ${ok ? '' : 'disabled'}>Mejorar</button>` : ''}</div>`; }).join('')}</div>
      <div class="menu">${D.bells.some((b, i) => b && i) ? '<button data-a="travel">Viajar en campana</button>' : ''}${back('Al agua')}</div>`);
    if (keep) $('box').scrollTop = top;
  }
  act.buy = id => { if (G.buy(id)) shop(true); };
  const BELLS = ['El faro', 'Bosque de algas', 'Ciudad hundida', 'La Fosa', 'Guarida de la Reina'];
  function travel() { open(`<h2>Campana de buceo</h2><p>Aire y vida al máximo. ¿Adónde vas?</p><div class="col">${BELLS.map((n, i) => G.D.bells[i] ? `<button data-a="ride:${i}" ${i === G.D.bell ? 'disabled' : ''}>${n}${i === G.D.bell ? ' (estás aquí)' : ''}</button>` : '').join('')}</div>${back('Quedarme')}`, { slim: true }); }
  act.travel = travel; act.ride = i => { shut(); G.travel(+i); };
  function letter(i) { open(`<h2>Mensaje en una botella</h2><p class="letter">${esc(G.LETTERS[i])}</p><p>${G.D.letters.length} de ${G.LETTERS.length} encontrados</p>${back()}`, { slim: true }); }
  function card(t, m, c) { open(`<h2>${t}</h2><i style="width:56px;height:56px;background:${c};box-shadow:0 0 0 4px #120c24,0 0 40px ${c}"></i><p>${m}</p>${back()}`, { slim: true }); }
  const lampCard = l => card(`Luz ${l.name.toLowerCase()}`, `${l.does}<br><br>${touchy ? 'Toca su color abajo para usarla.' : `Cambia de color con Q, la rueda del ratón o la tecla ${G.LAMPS.indexOf(l) + 1}.`}`, l.c);
  function diary() { open(`<h2>Diario de la farera</h2>${G.D.letters.length ? G.D.letters.map(i => `<p class="letter">${esc(G.LETTERS[i])}</p>`).join('') : '<p>Aún no has encontrado ninguna botella.</p>'}<button data-a="pause">Volver</button>`); }
  act.diary = diary;
  function pause() {
    const D = G.D; open(`<h2>Pausa</h2><div class="col">${back()}<button data-a="map">Mapa</button><button data-a="diary">Diario (${D.letters.length} de ${G.LETTERS.length})</button><button data-a="${G.tut() ? 'skip' : 'redo'}">${G.tut() ? 'Saltar tutorial' : 'Repetir tutorial'}</button><button data-a="sound">Sonido: ${Snd.on ? 'sí' : 'no'}</button><button data-a="home">Guardar y salir</button></div>
      <div class="keys">${(touchy ? [['Izquierda', 'arrastra para nadar'], ['Arpón', 'pica, ataca y apunta solo'], ['Colores', 'toca para cambiar la luz']] : [['WASD', 'nadar'], ['Clic o J', 'arpón'], ['Q o 1-4', 'color de la luz'], ['Espacio', 'impulso'], ['E', 'usar'], ['M', 'mapa'], ['Esc', 'pausa']]).map(k => `<b>${k[0]}</b><span>${k[1]}</span>`).join('')}</div>`, { slim: true });
  }
  act.pause = pause; act.sound = () => { Snd.set(!Snd.on); try { localStorage.setItem('farohondo.sonido', Snd.on ? '1' : '0'); } catch { /* da igual */ } pause(); };
  act.redo = () => { shut(); G.tutRedo(); }; act.skip = () => { shut(); G.tutSkip(); };
  act.home = () => { G.save(); talk(null); shut(); G.mode = 'titulo'; Snd.tension(0); title(); };
  function map() {
    open(`<h2>Mapa</h2><canvas class="map"></canvas><div class="key"><span><i style="background:#fff"></i>Tú</span><span><i style="background:#ffc850"></i>Campana</span>${G.D.lost ? '<span><i style="background:#ff6ad0"></i>Tu bolsa</span>' : ''}<span><i style="background:#4a90e8"></i>Zarza</span><span><i style="background:#ff5a50"></i>Ojo</span><span><i style="background:#be6aff"></i>Piedra fantasma</span></div>${back()}`, { slim: true });
    const c = $('box').querySelector('.map'), q = c.getContext('2d'), z = 3, m = G.world.m, D = G.D; c.width = W * z; c.height = H * z; q.fillStyle = '#120c24'; q.fillRect(0, 0, c.width, c.height);
    const col = ['#2f7fb0', '#1f6e6a', '#3c3f94', '#2a1c5a'], gate = { 3: '#4a90e8', 4: '#ff5a50', 5: '#be6aff' };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!D.seen[(y >> 1) * 40 + (x >> 1)]) continue; const v = m[y * W + x]; q.fillStyle = gate[v] || (v ? '#6a5a9a' : y < SEA ? '#e07a80' : col[World.zoneAt(y)]); if (v === 1 && [m[y * W + x + 1], m[y * W + x - 1], m[y * W + x + W], m[y * W + x - W]].every(n => n === 1)) q.fillStyle = '#2c2450'; q.fillRect(x * z, y * z, z, z); }
    const dot = (x, y, c, r = 8) => { q.fillStyle = '#120c24'; q.fillRect(x * z - r / 2 - 2, y * z - r / 2 - 2, r + 4, r + 4); q.fillStyle = c; q.fillRect(x * z - r / 2, y * z - r / 2, r, r); };
    G.world.bells.forEach((b, i) => D.bells[i] && dot(b.x, b.y, '#ffc850')); if (D.lost) dot(D.lost.x / T, D.lost.y / T, '#ff6ad0'); dot(G.P.x / T, G.P.y / T, '#ffffff', 9);
  }
  act.map = map;
  function ending() {
    const D = G.D, m = Math.round(D.end / 60);
    open(`<h2>El faro vuelve a brillar</h2><p>Esa noche, por primera vez en años, los barcos encuentran el puerto.</p><p>Desde el fondo contestan: tres destellos, pausa, tres destellos. Le dejaste una luz.</p><p>Tiempo: ${m} ${m === 1 ? 'minuto' : 'minutos'}. Botellas: ${D.letters.length} de ${G.LETTERS.length}. Cofres: ${D.chests.length} de ${G.world.chests.length}.</p>${back('Seguir explorando')}`, { slim: true, close: () => { G.begin(D); } });
  }

  // --- marcador
  function sync(force) {
    const { P, D } = G; if (!P || !D) return; const m = G.max(), set = (k, v, f) => { if (force || last[k] !== v) { last[k] = v; f(v); } };
    set('hp', P.hp + '/' + m.hp, () => { $('hearts').replaceChildren(...Array.from({ length: m.hp }, (_, i) => copy(S.corazon[+(i < P.hp)]))); $('hearts').setAttribute('aria-label', `Vida: ${P.hp} de ${m.hp}`); });
    set('air', Math.ceil(P.air), v => { $('air').style.setProperty('--v', P.air / m.air * 100 + '%'); $('air').lastElementChild.textContent = 'Aire ' + v; $('air').className = P.air < 15 ? 'low' : ''; });
    set('bag', G.bagN() + '/' + m.bag + JSON.stringify(P.bag), () => { $('bag').innerHTML = `<span>Bolsa ${G.bagN()}/${m.bag}</span>`; for (const k in P.bag) if (P.bag[k]) { const s = document.createElement('span'); s.append(copy(S.item[k]), P.bag[k]); $('bag').append(s); } });
    set('depth', Math.max(0, Math.round((P.y / T - SEA) * 2)), v => $('depth').textContent = v + ' m'); set('goal', G.goal(), v => $('goal').textContent = v);
    set('lamp', P.lamp + D.frag.join(), () => { const have = G.LAMPS.filter((_, i) => !i || D.frag[i - 1]); $('lamps').hidden = have.length < 2; $('lamps').innerHTML = have.map(l => { const i = G.LAMPS.indexOf(l); return `<button data-l="${i}" aria-pressed="${i === P.lamp}" aria-label="Luz ${l.name.toLowerCase()}" style="--c:${l.c}"><i></i><small>${i + 1}</small></button>`; }).join(''); });
    set('near', (G.tut() && G.D.tut !== 7 ? '' : G.near?.l) || '', v => { $('use').hidden = !v; $('use').textContent = touchy ? v : `E: ${v}`; });
    set('boss', G.boss ? G.boss.hp : -1, v => { $('boss').hidden = v < 0; $('boss').style.setProperty('--v', v / 72 * 100 + '%'); }); set('dash', !!G.lv('impulso'), v => $('tDash').hidden = !v);
    set('mode', G.mode, v => { $('hud').hidden = v !== 'juego'; $('touch').hidden = v !== 'juego' || !touchy; });
  }
  globalThis.UI = { talk, toast, zone, sync, shop, travel, letter, card, lampCard, ending, touch: touchy, calm: matchMedia('(prefers-reduced-motion:reduce)').matches };

  // --- teclado, ratón y táctil
  const keys = new Set(), dir = { w: [0, -1], arrowup: [0, -1], s: [0, 1], arrowdown: [0, 1], a: [-1, 0], arrowleft: [-1, 0], d: [1, 0], arrowright: [1, 0] };
  const steer = () => { I.x = I.y = 0; for (const k of keys) if (dir[k]) { I.x += dir[k][0]; I.y += dir[k][1]; } };
  function clear() { keys.clear(); I.x = I.y = 0; I.fire = I.dash = false; sid = null; $('stick').hidden = true; }
  let sid = null, so = [0, 0];
  const use = () => { if (G.tut() && !$('talkN').hidden && !paused && G.mode === 'juego') { G.tutNext(); return; } const n = G.near; if (n && G.mode === 'juego' && !paused) n.f(); };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); Snd.start();
    if (paused) { if (k === 'escape' || k === 'm') { e.preventDefault(); shut(); } return; } if (G.mode !== 'juego') return;
    if (dir[k]) { e.preventDefault(); keys.add(k); if (k.startsWith('arrow')) I.aim = null; steer(); return; } if (e.repeat) { if (k === ' ') e.preventDefault(); return; }
    if (k === 'j' || k === 'x') { I.aim = null; I.fire = true; } else if (k === ' ' || k === 'shift') { e.preventDefault(); I.dash = true; } else if (k === 'e' || k === 'f' || k === 'enter') { e.preventDefault(); use(); } else if (k === 'q') G.nextLamp(1); else if (k >= '1' && k <= '4') G.setLamp(k - 1); else if (k === 'm') map(); else if (k === 'escape' || k === 'p') pause();
  });
  addEventListener('keyup', e => { const k = e.key.toLowerCase(); keys.delete(k); steer(); if (k === 'j' || k === 'x') I.fire = false; });
  addEventListener('blur', () => { clear(); if (G.mode === 'juego' && !paused) pause(); });
  const r = () => cv.width / innerWidth;
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') I.aim = { x: e.clientX * r(), y: e.clientY * r() }; else if (e.pointerId === sid) { let x = e.clientX - so[0], y = e.clientY - so[1]; const q = Math.hypot(x, y), m = 44; if (q > m) { x *= m / q; y *= m / q; } I.x = q < 8 ? 0 : x / m; I.y = q < 8 ? 0 : y / m; $('stick').firstElementChild.style.transform = `translate(${x}px,${y}px)`; } });
  cv.addEventListener('pointerdown', e => { Snd.start(); if (G.mode !== 'juego' || paused) return; if (e.pointerType === 'mouse') { I.aim = { x: e.clientX * r(), y: e.clientY * r() }; if (e.button === 0) I.fire = true; if (e.button === 2) G.nextLamp(1); } else if (sid === null) { sid = e.pointerId; so = [e.clientX, e.clientY]; I.aim = null; cv.setPointerCapture(sid); const s = $('stick'); s.hidden = false; s.style.left = so[0] + 'px'; s.style.top = so[1] + 'px'; s.firstElementChild.style.transform = ''; } });
  const up = e => { if (e.pointerId === sid) { sid = null; I.x = I.y = 0; $('stick').hidden = true; } else if (e.pointerType === 'mouse') I.fire = false; };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('wheel', e => { if (!paused && G.mode === 'juego' && Math.abs(e.deltaY) > 4 && performance.now() - (last.wheel || 0) > 160) { last.wheel = performance.now(); G.nextLamp(e.deltaY > 0 ? 1 : -1); } }, { passive: true });
  $('tFire').addEventListener('pointerdown', e => { e.preventDefault(); I.aim = null; I.fire = true; }); for (const v of ['pointerup', 'pointercancel', 'pointerleave']) $('tFire').addEventListener(v, () => I.fire = false);
  $('tDash').addEventListener('pointerdown', () => I.dash = true);
  $('lamps').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { G.setLamp(+b.dataset.l); document.activeElement.blur(); } });
  $('use').addEventListener('click', () => { document.activeElement.blur(); use(); }); $('bMap').addEventListener('click', map); $('bPause').addEventListener('click', pause);

  // --- título
  function title() { const s = G.D = G.read(); $('title').hidden = false; $('hud').hidden = $('touch').hidden = true; $('go').textContent = s ? 'Continuar' : 'Bucear'; $('new').hidden = !s; }
  function play(d) { Snd.start(); $('title').hidden = true; last = {}; document.activeElement?.blur(); G.begin(d); }
  $('go').addEventListener('click', () => play(G.D || G.fresh()));
  $('new').addEventListener('click', () => open(`<h2>¿Empezar de nuevo?</h2><p>Se borrará la partida guardada.</p><div class="menu"><button data-a="shut">Cancelar</button><button class="main" data-a="wipe">Borrar y empezar</button></div>`, { slim: true }));
  act.wipe = () => { shut(); play(G.fresh()); };

  function resize() {
    const d = devicePixelRatio || 1, w = innerWidth * d, h = innerHeight * d; scale = Math.max(1, Math.floor(Math.min(w / (w > h ? 330 : 205), h / (w > h ? 190 : 300))));
    G.vw = cv.width = Math.ceil(w / scale); G.vh = cv.height = Math.ceil(h / scale); g.imageSmoothingEnabled = false; Render.resize(G.vw, G.vh); G.cam.fx = G.cam.fy = undefined; if (G.P && G.mode === 'juego') G.snap();
  }
  addEventListener('resize', resize); document.body.classList.toggle('touch', touchy);
  try { Snd.set(localStorage.getItem('farohondo.sonido') !== '0'); } catch { /* con sonido */ }
  let prev = 0, acc = 0;
  function loop(now) {
    requestAnimationFrame(loop); acc = Math.min(80, acc + now - prev); prev = now;
    while (acc >= 16.6) { acc -= 16.6; if (!paused) G.tick(); }
    G.draw(g); sync();
  }
  G.init(62); resize(); title();
  const hot = globalThis.claude?.hot;
  hot?.snapshot?.(() => ({ on: G.mode === 'juego' || G.mode === 'muerta', D: G.D }));
  const boot = d => { if (d?.on && d.D?.v === 1) play({ ...G.fresh(), ...d.D }); };
  if (hot?.ready) hot.ready(boot); else boot(hot?.data);
  requestAnimationFrame(loop);
}
