// Menús, diálogos, mapa y bucle principal. Todo se maneja con teclado, mando o ratón.
(function () {
  const $ = id => document.getElementById(id), S = Arte, GU = S.GU, esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'); let view = 'title', back = null, slots = [], travelAt = null, sel = 0, lines = [], tT, fT, joinFrom = 'title', acc = 0, prev = 0;
  document.documentElement.style.setProperty('--pet', `url(${S.petalo[1].toDataURL()})`);
  const VIEWS = ['title', 'join', 'pause', 'map', 'say', 'gift', 'help', 'end'];
  function show(v, focus) { view = v; for (const k of VIEWS) $(k).hidden = k !== v; if (v) { G.mode0 ??= G.mode; if (v !== 'title') G.mode = 'menu'; const b = [...$(v).querySelectorAll('button:not([disabled])')]; (b.find(x => x.id === focus) || b[0])?.focus({ preventScroll: true }); } else { G.mode = 'juego'; document.activeElement?.blur(); } Ctl.flush(); Snd.rest(0); }
  const play = () => show(null);
  const menu = (el, items) => { $(el).innerHTML = items.map(([id, t]) => `<button id="${id}">${t}</button>`).join(''); items.forEach(([id, , f]) => $(id).onclick = () => { Snd.start(); Snd.play('ok'); f(); }); };
  const on = (id, f) => $(id).onclick = () => { Snd.start(); Snd.play('ok'); f(); };
  const SOLO = [{ dev: 'S', u: 0 }];

  function title() {
    G.toTitle(); $('bossname').textContent = ''; const d = G.read(); G.mode = 'titulo';
    const m = [d && ['tcont', 'Continuar', () => startSolo(d)], ['tsolo', d ? 'Nueva partida' : 'Jugar solo', () => d && !G.sure ? (G.sure = 1, $('tsolo').textContent = '¿Borrar la partida guardada? Pulsa otra vez') : (G.sure = 0, startSolo(G.fresh()))], ['tcoop', d ? 'Continuar en cooperativo' : 'Cooperativo, 2 a 4 jugadores', () => join('title')], ['thelp', 'Controles', () => help('title')], ['tson', 'Sonido: ' + (Snd.on ? 'sí' : 'no'), () => { sound(); $('tson').textContent = 'Sonido: ' + (Snd.on ? 'sí' : 'no'); }]].filter(Boolean);
    menu('tmenu', m); G.sure = 0; show('title');
  }
  const sound = () => { Snd.set(!Snd.on); try { localStorage.setItem('savia.sonido', Snd.on ? 1 : 0); } catch {} };
  function startSolo(d) { G.begin(d, SOLO.map(s => ({ ...s, u: slots[0]?.u ?? 0 }))); play(); G.enterName?.(); }

  // --- sala de jugadores
  function join(from) { joinFrom = from; if (from === 'pause') slots = G.slots.map(s => ({ ...s, dev: s.dev === 'S' ? 'A' : s.dev })); else slots = []; show('join', 'jgo'); cards(); }
  function cards() {
    $('slots').innerHTML = [0, 1, 2, 3].map(i => { const s = slots[i]; return s ? `<div class="slot"><canvas width="34" height="36" data-u="${s.u}"></canvas><b style="color:${GU[s.u].luz}">${GU[s.u].n}</b><span>${GU[s.u].s}</span><span>${Ctl.name(s.dev)}</span></div>` : `<div class="slot no">${i === slots.length ? 'Pulsa saltar<br>para entrar' : 'Libre'}</div>`; }).join('');
    $('zones').innerHTML = ['A', 'B', 'C', 'D'].map(z => { const k = Ctl.keys(z); return `<span>${Ctl.name(z)}: ${k[0]}, saltar <i>${k[1]}</i>, atacar <i>${k[2]}</i></span>`; }).join('') + `<span style="grid-column:1/3">${Ctl.pads() ? `Mandos conectados: ${Ctl.pads()}. Saltar es <i>A</i>.` : 'Si usas mandos, pulsa un botón para que aparezcan.'} Izquierda y derecha cambian de guardián; atacar, salir.</span>`; $('jgo').disabled = !slots.length; $('jgo').textContent = joinFrom === 'pause' ? 'Seguir jugando' : 'Empezar'; pics();
  }
  const pics = () => document.querySelectorAll('#slots canvas').forEach(c => { const g = c.getContext('2d'); g.clearRect(0, 0, 34, 36); g.drawImage(S.guardian[c.dataset.u].quieto[(G.t / 8 | 0) % 6], 0, 0); });
  function joinTick() {
    let ch = 0; for (const d of Ctl.list()) { const I = Ctl.read(d), i = slots.findIndex(s => s.dev === d); if (i < 0) { if (I.jump && slots.length < 4) { slots.push({ dev: d, u: [0, 1, 2, 3].find(u => !slots.some(s => s.u === u)) }); Snd.start(); Snd.play('ok'); ch = 1; } } else { if (I.e.l || I.e.r) { let u = slots[i].u; do u = (u + (I.e.r ? 1 : 3)) % 4; while (u !== slots[i].u && slots.some(s => s.u === u)); slots[i].u = u; Snd.play('menu'); ch = 1; } if (I.atk) { slots.splice(i, 1); ch = 1; } if (I.e.start) { go(); return; } } }
    if (ch) { cards(); $('jgo').focus(); } if (G.t % 8 === 0) pics(); const n = Ctl.pads(); if (n !== joinTick.n) { joinTick.n = n; cards(); }
  }
  function go() { if (!slots.length) return; const s = slots.length === 1 && joinFrom !== 'pause' ? [{ ...slots[0] }] : slots.map(s => ({ ...s })); if (joinFrom === 'pause') G.party(s); else G.begin(G.read() || G.fresh(), s); play(); }
  on('jgo', go); on('jback', () => joinFrom === 'pause' ? pause() : title());

  // --- pausa, mapa, controles
  function pause() { if (G.mode === 'muerte') return; menu('pmenu', [['pgo', 'Continuar', play], ['pmap', 'Mapa', () => map(null)], ['pcol', 'Colección', col], ['pjoin', 'Jugadores', () => join('pause')], ['phelp', 'Controles', () => help('pause')], ['pson', 'Sonido: ' + (Snd.on ? 'sí' : 'no'), () => { sound(); $('pson').textContent = 'Sonido: ' + (Snd.on ? 'sí' : 'no'); }], ['pback', 'Volver al último altar', () => { G.travel(G.D.at); play(); }], ['pquit', 'Guardar y salir', () => { G.save(); title(); }]]); const D = G.D, m = D.time / 3600 | 0; $('pstat').textContent = `${G.pct()} % explorado, ${m < 60 ? m + ' min' : (m / 60 | 0) + ' h ' + m % 60 + ' min'}. Se vuelve siempre al último altar.`; show('pause'); Snd.rest(1); }
  function col() { const D = G.D, R2 = (a, b) => `<span>${a}</span><i>${b}</i>`; back = 'pause'; $('helph').textContent = 'Colección'; $('helpt').innerHTML = [R2('Sellos de estación', D.sellos.length ? [...D.sellos].sort().map(i => G.SEL[i]).join(', ') : 'ninguno de 4'), R2('Recuerdos', `${D.mem.length} de ${G.MEM.length}, hoja nivel ${D.blade + 1}`), R2('Corazones y gotas', `${D.hearts.length} de 7, ${D.savia.length} de 5`), ...D.rel.map(i => R2(...G.REL[i])), R2('Reliquias', `${D.rel.length} de ${G.REL.length}`)].join(''); show('help'); }
  const LEG = [['#ff9f45', 'desafío'], ['#c896f0', 'reliquia'], ['#63e0a0', 'altar'], ['#dc4f42', 'guardián enfermo'], ['#ff5a8a', 'corazón'], ['#35c8d8', 'gota antigua'], ['#ffe27a', 'recuerdo'], ['#ffc2bd', 'Abuela Cereza']];
  function map(at) { travelAt = at; const A = [...G.D.altars].sort((a, b) => a - b); sel = at ?? G.D.at; $('mapt').textContent = at === null ? 'Mapa' : 'Descanso'; $('mapl').innerHTML = LEG.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join(''); show('map'); mapDraw(); }
  function mapDraw() { G.map($('mapc'), travelAt === null ? null : sel); const n = G.D.altars.length, w = G.W.ents.find(e => e.t === 'altar' && e.id === sel), r = G.W.rooms.find(r => r.id === w.room); $('maph').textContent = travelAt === null ? 'Atacar o Escape para cerrar' : n < 2 ? 'Vida y savia llenas. Saltar para seguir.' : sel === travelAt ? 'Izquierda y derecha para elegir otro altar. Saltar para seguir aquí.' : `Saltar para viajar a ${r.name}`; }
  function mapTick(n) { if (travelAt !== null && (n.l || n.r)) { const A = [...G.D.altars].sort((a, b) => a - b); sel = A[(A.indexOf(sel) + (n.r ? 1 : A.length - 1)) % A.length]; Snd.play('menu'); mapDraw(); } if (n.ok) { if (travelAt !== null && sel !== travelAt) { Snd.play('altar'); G.travel(sel); } play(); } if (n.back) play(); }
  $('map').onclick = () => mapTick({ ok: 1 });
  function help(from) { back = from; $('helph').textContent = 'Controles'; $('helpt').innerHTML = [['Solo', ''], ['Moverse', 'WASD o flechas'], ['Saltar', 'Espacio, Z'], ['Atacar', 'J, X'], ['Impulso', 'K, C, Mayús izquierda'], ['Usar altar o hablar', 'Arriba'], ['Curarse', 'Mantener abajo en el suelo, con savia'], ['Bajar de una tabla', 'Abajo y saltar'], ['Mapa y pausa', 'M, Escape'], ['Mando', 'A salta, X ataca, B impulsa, Select abre el mapa'], ['En grupo', 'Cada zona de teclado sale en «¿Quién juega?»']].map(([a, b]) => b ? `<span>${a}</span><i>${b}</i>` : '').join(''); show('help'); }
  on('hback', () => back === 'pause' ? pause() : title());

  // --- diálogos
  function say(l) { lines = l; const g = $('sayc').getContext('2d'); g.clearRect(0, 0, 44, 40); g.drawImage(S.abuela[0], 48, 26, 44, 40, 0, 0, 44, 40); next(); show('say'); } function next() { if (!lines.length) { play(); return; } $('sayt').textContent = lines.shift(); } on('sayn', next);
  function gift(k, p) { const d = G.DON[k], K = Ctl.keys(p.dev); $('giftn').textContent = d.n; $('giftd').textContent = d.d; $('giftk').textContent = { doble: `En el aire, pulsa ${K[1]} otra vez.`, impulso: `Pulsa ${K[3]}.`, garra: `Empuja contra la pared y pulsa ${K[1]}.`, canto: `Mantén ${K[2]} un instante y suelta.` }[k]; const g = $('giftc').getContext('2d'); g.clearRect(0, 0, 64, 64); const A = S.guardian[p.u]; g.drawImage({ doble: A.sube, impulso: A.impulso, garra: A.pared, canto: A.ataca }[k][0], 15, 14); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.fillStyle = i % 2 ? '#fff6e0' : p.g.luz; g.fillRect(31 + Math.cos(a) * 29 | 0, 31 + Math.sin(a) * 29 | 0, 3, 3); } show('gift'); } on('gifto', play);
  function found(a, b) { const f = $('found'); f.children[0].textContent = a; f.children[1].textContent = b; f.classList.add('on'); clearTimeout(fT); fT = setTimeout(() => f.classList.remove('on'), 6500); }
  function toast(s) { const t = $('toast'); if (t.textContent === s && t.classList.contains('on')) return; t.textContent = s; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 3400); }
  function zone(a, b) { const z = $('zone'); z.children[0].textContent = a; z.children[1].textContent = b; z.classList.remove('on'); if (G.mode === 'titulo') return; void z.offsetWidth; z.classList.add('on'); }
  function ending() { setTimeout(() => { const D = G.D, m = D.time / 3600 | 0; $('endt').textContent = 'La Quinta Hermana se quita la máscara y se sienta, por fin, a la sombra. Abajo brota la primavera. Arriba cae la primera nieve que no duele.'; $('ends').textContent = `${G.pct()} % explorado en ${m} minutos, con ${D.deaths} ${D.deaths === 1 ? 'caída' : 'caídas'} y ${D.mem.length} de ${G.MEM.length} recuerdos.`; show('end'); Snd.play('don'); }, 1800); } on('endgo', play); on('endti', title);

  function signs() { const o = G.mode === 'juego' && G.things.find(o => o.t === 'cartel' && o.by), s = $('sign'); s.hidden = !o; if (!o) return; const k = Ctl.keys(o.by.dev), t = G.SIGN[o.k](k), id = o.k + k[1]; if (s.dataset.id !== id) { s.dataset.id = id; s.textContent = t; } const W = $('stage').clientWidth, h = s.offsetWidth / 2 + 8; s.style.left = Math.max(h, Math.min(W - h, (o.x - G.cam.x) / 512 * W)) + 'px'; s.style.top = (o.y - G.cam.y - 38) / 288 * 100 + '%'; }

  // --- entrada de menús
  function nav() {
    const n = { l: 0, r: 0, u: 0, d: 0, ok: 0, back: 0 }; for (const z of ['S', 'B', 'D']) { const e = Ctl.read(z).e; n.l |= !!e.l; n.r |= !!e.r; n.u |= !!e.u; n.d |= !!e.d; n.ok |= !!e.j; n.back |= z === 'S' ? !!(e.i || e.a && view === 'map') : 0; if (e.start) n.start = 1; } Ctl.read('A'); Ctl.read('C'); for (const d of Ctl.list()) if (d[0] === 'P') Ctl.read(d);
    if (view === 'map') return mapTick(n); const b = [...$(view).querySelectorAll('button:not([disabled])')], i = b.indexOf(document.activeElement), dir = (n.d || n.r ? 1 : 0) - (n.u || n.l ? 1 : 0); if (dir && b.length) { b[(i + dir + b.length) % b.length].focus(); Snd.play('menu'); } if (n.ok) (b[i] || b[0])?.click(); else if (n.back || n.start) esc2();
  }
  function esc2() { if (!view) pause(); else if (view === 'pause' || view === 'map' || view === 'gift') play(); else if (view === 'say') next(); else if (view === 'help') $('hback').click(); else if (view === 'join') $('jback').click(); }
  addEventListener('keydown', e => { if (e.repeat) return; Snd.start(); if (e.code === 'Escape') { e.preventDefault(); esc2(); } if (e.code === 'KeyM' || e.code === 'Tab') { e.preventDefault(); if (!view && G.mode === 'juego') map(null); else if (view === 'map') play(); } });
  addEventListener('pointerdown', () => Snd.start()); addEventListener('blur', () => { if (!view && G.mode === 'juego') pause(); });
  document.addEventListener('visibilitychange', () => Snd.rest(document.hidden));

  function frame(now) { requestAnimationFrame(frame); acc = Math.min(acc + now - prev, 84); prev = now; let n = 0; while (acc >= 16.6 && n++ < 5) { acc -= 16.667; Ctl.poll(); if (view) { if (view === 'join') joinTick(); else nav(); G.t++; if (view === 'title') G.tick(); } else { G.tick(); for (const p of G.P) { if (p.I?.e.start) { p.I.e.start = 0; pause(); break; } if (p.I?.e.map) { p.I.e.map = 0; map(null); break; } } } Ctl.flush(); } if (n) { G.draw(); signs(); const b = G.foes.some(e => e.boss && !e.dead); if (!b && $('bossname').textContent) $('bossname').textContent = ''; $('bossname').hidden = $('zone').hidden = !!view; Snd.music(); } }
  globalThis.UI = { toast, zone, map, say, gift, found, ending, sync() {}, boss: n => { $('bossname').textContent = n; }, title, play, pause, get view() { return view; } };
  try { if (localStorage.getItem('savia.sonido') === '0') Snd.set(false); } catch {}
  function boot(d) { G.init($('c')); title(); if (d?.D?.v === 1 && d.slots) { G.begin({ ...G.fresh(), ...G.old(d.D) }, d.slots); play(); pause(); } requestAnimationFrame(t => { prev = t; frame(t); }); [1, 2, 3, 4].forEach((z, i) => setTimeout(() => Escena.bg(z), 500 + i * 350)); }
  const h = window.claude?.hot; h?.snapshot?.(() => G.mode === 'titulo' || view === 'title' ? {} : { D: G.D, slots: G.slots }); h?.ready ? h.ready(boot) : boot(h?.data);
})();
