/* Motion Kit per interfacce HUD. WAAPI puro, nessuna dipendenza. Molle vere, tutto interrompibile, rispetta prefers-reduced-motion. */
const Mo = (() => {
  const RM = matchMedia('(prefers-reduced-motion:reduce)'), calm = () => RM.matches;
  /* molla -> curva linear() + durata: stessa fisica ovunque, gira sul compositor */
  const cache = {};
  function spring({ stiffness: k = 260, damping: c = 26, mass: m = 1 } = {}) {
    const key = k + '/' + c + '/' + m; if (cache[key]) return cache[key];
    const w0 = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m)), wd = w0 * Math.sqrt(Math.abs(1 - z * z));
    const f = t => z < 1 ? 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + z * w0 / wd * Math.sin(wd * t)) : 1 - Math.exp(-w0 * t) * (1 + w0 * t);
    let T = .05; for (let t = 0; t < 4; t += .01) if (Math.abs(1 - f(t)) > .002) T = t + .01;
    const N = Math.min(60, Math.ceil(T * 45)), p = Array.from({ length: N + 1 }, (_, i) => +f(i / N * T).toFixed(4)); p[N] = 1;
    return cache[key] = { easing: 'linear(' + p.join(',') + ')', duration: Math.round(T * 1000) };
  }
  const S = { snappy: { stiffness: 420, damping: 34 }, soft: { stiffness: 170, damping: 24 }, heavy: { stiffness: 120, damping: 20, mass: 1.4 }, pop: { stiffness: 380, damping: 19 } };
  const list = e => typeof e === 'string' ? [...document.querySelectorAll(e)] : e instanceof Element ? [e] : [...(e || [])];
  /* anima verso lo stato finale; se arriva un'altra animazione sugli stessi elementi riparte da dove si trova */
  function to(els, frames, o = {}) {
    const sp = o.ease ? { easing: o.ease, duration: o.duration || 240 } : spring(S[o.spring] || o.spring || S.snappy);
    return list(els).map((e, i) => { const now = getComputedStyle(e), from = {}; Object.keys(frames).forEach(k => { from[k] = Array.isArray(frames[k]) ? frames[k][0] : now[k]; }); const end = Object.fromEntries(Object.entries(frames).map(([k, v]) => [k, Array.isArray(v) ? v[v.length - 1] : v]));
      e._mo && e._mo.cancel(); if (calm()) { if (o.keep) Object.assign(e.style, end); return Promise.resolve(); }
      const a = e._mo = e.animate([from, end], { duration: o.duration || sp.duration, easing: sp.easing, delay: (o.delay || 0) + i * (o.stagger || 0), fill: o.keep ? 'both' : 'backwards' }); return a.finished.catch(() => {}); });
  }
  /* entrata di un gruppo: pochi pixel, scalata, mai oltre 8 elementi */
  const enter = (els, o = {}) => to(list(els).slice(0, 8), { opacity: [0, 1], transform: ['translateY(' + (o.y ?? 10) + 'px)', 'none'] }, { spring: 'snappy', stagger: 32, ...o });
  /* numero che scorre fino al valore, stesso formato in ogni istante */
  function count(e, v, fmt = x => Math.round(x).toLocaleString('it-IT'), ms = 520) { const a = e._n ?? 0; e._n = v; const id = e._c = (e._c || 0) + 1; if (calm() || a === v) { e.textContent = fmt(v); return; } const t0 = performance.now(); (function f(t) { if (e._c !== id) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)), q = 1 - Math.pow(1 - k, 4); e.textContent = fmt(a + (v - a) * q); if (k < 1) requestAnimationFrame(f); })(t0); }
  /* testo che si decodifica; il nome vero resta leggibile dagli screen reader */
  function decode(e, txt = e.textContent, ms = 420) { e.setAttribute('aria-label', txt); const id = e._d = (e._d || 0) + 1; if (calm()) { e.textContent = txt; return; } const G = 'ABCDEFGHKLMNPRSTUVXYZ0123456789', t0 = performance.now(); (function f(t) { if (e._d !== id) return; const k = Math.max(0, (t - t0) / ms), n = k * txt.length; e.textContent = [...txt].map((c, i) => i < n || c === ' ' ? c : G[(Math.random() * G.length) | 0]).join(''); k < 1 ? requestAnimationFrame(f) : (e.textContent = txt); })(t0); }
  /* materializzazione: prima l'ologramma, poi l'oggetto vero dietro la linea di scansione */
  function materialize(box, holo, real, ms = 900) { [holo, real].forEach(x => x.getAnimations().forEach(a => a.cancel())); box.querySelector('.mo-beam')?.remove(); if (calm()) return Promise.resolve(); const b = document.createElement('i'); b.className = 'mo-beam'; box.appendChild(b); const E = 'cubic-bezier(.45,.05,.2,1)', c = ['inset(0 100% 0 0)', 'inset(0 -2% 0 0)'];
    holo.animate({ clipPath: c, opacity: [1, 1] }, { duration: ms * .62, easing: E, fill: 'backwards' }); const r = real.animate({ clipPath: c }, { duration: ms * .7, delay: ms * .3, easing: E, fill: 'backwards' }); b.animate([{ left: '0%', opacity: 1 }, { left: '100%', opacity: 1, offset: .96 }, { left: '100%', opacity: 0 }], { duration: ms * .7, delay: ms * .3, easing: E, fill: 'both' }).finished.then(() => b.remove()).catch(() => {}); return r.finished.catch(() => {}); }
  /* profondita': gli strati seguono il puntatore con inerzia. layers: [[el, px], ...] */
  function parallax(box, layers) { let x = 0, y = 0, X = 0, Y = 0, run = 0; const f = () => { x += (X - x) * .09; y += (Y - y) * .09; layers.forEach(([e, k]) => { e.style.translate = (x * k).toFixed(2) + 'px ' + (y * k * .6).toFixed(2) + 'px'; }); run = Math.abs(X - x) + Math.abs(Y - y) > .002 ? requestAnimationFrame(f) : 0; }; const go = () => { if (!run && !calm()) run = requestAnimationFrame(f); };
    box.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const r = box.getBoundingClientRect(); X = (e.clientX - r.left) / r.width * 2 - 1; Y = (e.clientY - r.top) / r.height * 2 - 1; go(); }); box.addEventListener('pointerleave', () => { X = Y = 0; go(); }); }
  /* riordino o cambio di layout senza scatti */
  function flip(els, change, o = {}) { const L = list(els), a = L.map(e => e.getBoundingClientRect()); change(); L.forEach((e, i) => { if (!e.isConnected) return; const b = e.getBoundingClientRect(), dx = a[i].left - b.left, dy = a[i].top - b.top; if (dx || dy) to(e, { transform: ['translate(' + dx + 'px,' + dy + 'px)', 'none'] }, { spring: 'soft', ...o }); }); }
  return { to, enter, count, decode, materialize, parallax, flip, spring, calm };
})();
