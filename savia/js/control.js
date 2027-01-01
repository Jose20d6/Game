// Teclado (hasta cuatro zonas) y mandos.
(function () {
  const Z = {
    A: { n: 'Teclado, lado izquierdo', k: { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], j: ['KeyF', 'Space'], a: ['KeyG'], i: ['KeyH'] }, t: ['WASD', 'F', 'G', 'H'] },
    B: { n: 'Teclado, flechas', k: { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], j: ['Comma', 'ShiftRight'], a: ['Period'], i: ['Slash'] }, t: ['Flechas', 'coma', 'punto', 'guion'] },
    C: { n: 'Teclado, centro', k: { l: ['KeyJ'], r: ['KeyL'], u: ['KeyI'], d: ['KeyK'], j: ['KeyO'], a: ['KeyP'], i: ['BracketLeft'] }, t: ['IJKL', 'O', 'P', 'tecla tras la P'] },
    D: { n: 'Teclado numérico', k: { l: ['Numpad4'], r: ['Numpad6'], u: ['Numpad8'], d: ['Numpad5', 'Numpad2'], j: ['Numpad0'], a: ['NumpadAdd'], i: ['NumpadEnter'] }, t: ['8 4 5 6', '0', '+', 'Intro'] },
    S: { n: 'Teclado o mando', k: { l: ['KeyA', 'ArrowLeft'], r: ['KeyD', 'ArrowRight'], u: ['KeyW', 'ArrowUp'], d: ['KeyS', 'ArrowDown'], j: ['Space', 'KeyZ', 'KeyF'], a: ['KeyJ', 'KeyX', 'KeyG'], i: ['KeyK', 'KeyC', 'ShiftLeft', 'KeyH'] }, t: ['WASD o flechas', 'Espacio', 'J o X', 'K o C'] },
  };
  const PADT = ['palanca', 'A', 'X', 'B'], down = new Set(), hit = new Set(); let pads = [];
  const any = a => a.some(c => down.has(c) || hit.has(c)), B = (p, i) => !!p?.buttons[i]?.pressed;
  const poll = () => { try { pads = [...(navigator.getGamepads?.() || [])]; } catch { pads = []; } };
  const padRead = p => ({ l: p.axes[0] < -.4 || B(p, 14), r: p.axes[0] > .4 || B(p, 15), u: p.axes[1] < -.55 || B(p, 12), d: p.axes[1] > .55 || B(p, 13), j: B(p, 0), a: B(p, 2) || B(p, 3), i: B(p, 1) || B(p, 5) || B(p, 7), map: B(p, 8), start: B(p, 9) });
  const or = (a, b) => { for (const k in b) a[k] = a[k] || b[k]; return a; };
  function raw(id) { if (id[0] === 'P') { const p = pads[+id[1]]; return p ? padRead(p) : {}; } const o = {}; for (const k in Z[id].k) o[k] = any(Z[id].k[k]); if (id === 'S') for (const p of pads) if (p) or(o, padRead(p)); return o; }
  const last = {}; // estado anterior por dispositivo para detectar pulsaciones
  function read(id) { const o = raw(id), l = last[id] || {}, e = {}; for (const k in o) e[k] = !!(o[k] && !l[k]); last[id] = o; return { x: (o.r ? 1 : 0) - (o.l ? 1 : 0), up: o.u, down: o.d, jump: e.j, held: o.j, atk: e.a, atkH: o.a, dash: e.i, e, o }; }
  const list = () => ['A', 'B', 'C', 'D', ...pads.map((p, i) => p && 'P' + i).filter(Boolean)];
  const name = id => id[0] === 'P' ? 'Mando ' + (+id[1] + 1) : Z[id].n, keys = id => id[0] === 'P' ? PADT : id === 'S' && pads.some(Boolean) && Ctl.padLast ? PADT : Z[id].t;
  const rumble = (id, ms, k) => { const p = id[0] === 'P' ? pads[+id[1]] : id === 'S' ? pads.find(Boolean) : 0; try { p?.vibrationActuator?.playEffect('dual-rumble', { duration: ms, strongMagnitude: k, weakMagnitude: k }).catch(() => {}); } catch {} };
  const used = new Set(Object.values(Z).flatMap(z => Object.values(z.k).flat()));
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (used.has(e.code)) e.preventDefault(); if (!e.repeat) { down.add(e.code); hit.add(e.code); Ctl.padLast = false; } });
  addEventListener('keyup', e => down.delete(e.code)); addEventListener('blur', () => { down.clear(); hit.clear(); });
  globalThis.Ctl = { poll: () => { poll(); if (pads.some(p => p && p.buttons.some(b => b.pressed))) Ctl.padLast = true; }, read, list, name, keys, rumble, flush: () => hit.clear(), clear: () => { down.clear(); hit.clear(); }, pads: () => pads.filter(Boolean).length, padLast: false };
})();
