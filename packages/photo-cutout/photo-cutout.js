/* Scontorna un oggetto fotografato su cielo stellato. Restituisce {c: canvas, box, edge}. Nessuna dipendenza. */
function cutShip(img, W = 1280) {
  const H = Math.round(W * img.naturalHeight / img.naturalWidth), w = 480, h = Math.round(w * H / W), n = w * h;
  const S = document.createElement('canvas'); S.width = w; S.height = h;
  const s = S.getContext('2d', { willReadFrequently: true }); s.imageSmoothingQuality = 'high'; s.drawImage(img, 0, 0, w, h);
  const d = s.getImageData(0, 0, w, h).data, L = new Float32Array(n);
  for (let i = 0; i < n; i++) { const r = d[i*4], g = d[i*4+1], b = d[i*4+2]; L[i] = Math.max(r, g, b) * .5 + (r * .3 + g * .59 + b * .11) * .5; }
  const pass = (a, r, max, hz) => { const o = new Float32Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = a[y*w+x]; for (let k = -r; k <= r; k++) { const X = hz ? x + k : x, Y = hz ? y : y + k; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const q = a[Y*w+X]; v = max ? Math.max(v, q) : Math.min(v, q); } o[y*w+x] = v; } return o; };
  const er = (a, r) => pass(pass(a, r, 0, 1), r, 0, 0), di = (a, r) => pass(pass(a, r, 1, 1), r, 1, 0);
  const near = (j, f) => { const x = j % w, y = j / w | 0; if (x) f(j - 1); if (x < w - 1) f(j + 1); if (y) f(j - w); if (y < h - 1) f(j + w); };
  const st = new Int32Array(n);
  const label = M => { const id = new Int32Array(n), sz = [0]; let k = 0; for (let i = 0; i < n; i++) { if (!M[i] || id[i]) continue; k++; let t = 0, a = 0; st[t++] = i; id[i] = k; while (t) { const j = st[--t]; a++; near(j, q => { if (M[q] && !id[q]) { id[q] = k; st[t++] = q; } }); } sz.push(a); } return { id, sz }; };
  const op = di(er(L, 1), 1);                                   // via le stelle
  // fondo: superficie quadratica stimata sui bordi, scartando i valori alti
  const P = [], m = Math.round(w * .09);
  for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) if (x < m || y < m * .7 || x > w - m || y > h - m * .7) P.push([x / w - .5, y / h - .5, op[y*w+x]]);
  let c = null, Q = P, sd = 1; const poly = (x, y) => c[0] + c[1]*x + c[2]*y + c[3]*x*x + c[4]*x*y + c[5]*y*y;
  for (let it = 0; it < 4; it++) {
    const A = Array.from({ length: 6 }, () => new Float64Array(7));
    Q.forEach(([x, y, v]) => { const b = [1, x, y, x*x, x*y, y*y]; for (let i = 0; i < 6; i++) { for (let j = 0; j < 6; j++) A[i][j] += b[i] * b[j]; A[i][6] += b[i] * v; } });
    for (let i = 0; i < 6; i++) { A[i][i] += 1e-3; let p = i; for (let r = i; r < 6; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < 6; r++) if (r !== i) { const k = A[r][i] / A[i][i]; for (let j = i; j < 7; j++) A[r][j] -= k * A[i][j]; } }
    c = A.map((r, i) => r[6] / r[i]); const e = Q.map(([x, y, v]) => v - poly(x, y)); sd = Math.sqrt(e.reduce((a, b) => a + b * b, 0) / e.length) + .5; Q = Q.filter((q, i) => e[i] < sd * 1.6);
  }
  const F = new Float32Array(n), B = new Float32Array(n); for (let i = 0; i < n; i++) { F[i] = poly((i % w) / w - .5, (i / w | 0) / h - .5); B[i] = op[i] - F[i]; }
  const T = Math.max(7, sd * 4); let M = new Float32Array(n); for (let i = 0; i < n; i++) M[i] = B[i] > T ? 1 : 0; M = er(di(M, 4), 4);
  // il pezzo principale e' grande e vicino al centro; si tengono anche quelli che non toccano il bordo
  { const { id, sz } = label(M), cx = sz.map(() => 0), cy = sz.map(() => 0), bd = sz.map(() => 0);
    for (let i = 0; i < n; i++) if (id[i]) { const x = i % w, y = i / w | 0; cx[id[i]] += x; cy[id[i]] += y; if (x < 3 || y < 3 || x > w - 4 || y > h - 4) bd[id[i]]++; }
    const sc = sz.map((a, i) => i ? a * Math.exp(-3 * Math.hypot(cx[i] / a / w - .5, (cy[i] / a / h - .5) * .7)) : 0), mi = sc.indexOf(Math.max(...sc)), ok = sz.map((a, i) => i === mi || (a > sz[mi] * .02 && !bd[i]));
    for (let i = 0; i < n; i++) M[i] = id[i] && ok[id[i]] ? 1 : 0; }
  // buchi interni
  { const out = new Uint8Array(n); let t = 0; const push = i => { if (!out[i] && !M[i]) { out[i] = 1; st[t++] = i; } }; for (let x = 0; x < w; x++) { push(x); push((h-1)*w+x); } for (let y = 0; y < h; y++) { push(y*w); push(y*w+w-1); } while (t) near(st[--t], push); for (let i = 0; i < n; i++) M[i] = out[i] ? 0 : 1; }
  // da fuori verso dentro: toglie le zone lisce e scure (nebulosa, alone) e si ferma sul bordo della nave
  { const hi = di(op, 2), lo = er(op, 2), dp = new Int16Array(n).fill(-1), qu = new Int32Array(n); let a = 0, b = 0; for (let i = 0; i < n; i++) if (!M[i]) { dp[i] = 0; qu[b++] = i; }
    while (a < b) { const j = qu[a++]; if (dp[j] >= 60) continue; near(j, q => { if (dp[q] >= 0 || (M[q] && (hi[q] - lo[q] > 7 || B[q] > T + 22))) return; dp[q] = dp[j] + 1; M[q] = 0; qu[b++] = q; }); }
    M = di(er(M, 1), 2); }
  { const { id, sz } = label(M), mx = Math.max(...sz); for (let i = 0; i < n; i++) if (M[i] && sz[id[i]] < mx * .012) M[i] = 0; }
  const inn = er(M, 6), sm = di(op, 1), id2 = s.createImageData(w, h); let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let i = 0; i < n; i++) { const a = !M[i] ? 0 : inn[i] ? 1 : Math.min(1, Math.max(0, (sm[i] - Math.max(F[i], 0) - T * .8) / 16)); if (a > .25) { const x = i % w, y = i / w | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } id2.data[i*4] = id2.data[i*4+1] = id2.data[i*4+2] = 255; id2.data[i*4+3] = a * 255; }
  s.putImageData(id2, 0, 0);
  const C = document.createElement('canvas'); C.width = W; C.height = H; const g = C.getContext('2d');
  g.filter = 'blur(1.6px)'; g.drawImage(S, 0, 0, W, H); g.filter = 'none'; g.globalCompositeOperation = 'source-in'; g.drawImage(img, 0, 0, W, H);
  return { c: C, box: [x0 / w, y0 / h, (x1 + 1) / w, (y1 + 1) / h], ok: x1 > x0 };
}
