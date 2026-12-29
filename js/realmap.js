/* Kanpur - reads the real map file: building footprints, roads, water and place names. 1 unit = 1 real metre. */
const SIGN = new Set(['shop', 'restaurant', 'bank', 'cinema']);
const RD = (() => {
  if (!KNP) return null; try {
    const d = new DataView(KNP); if (d.getUint32(0) !== 0x4b4e5031) throw new Error('Not a Kanpur map file'); const hl = d.getUint32(4, true), nb = d.getUint32(8, true), nr = d.getUint32(12, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(KNP, 16, hl))), o = 16 + hl;
    const r = { nb, S: new Int16Array(KNP, o, nb * 4), U: new Uint8Array(KNP, o, nb * 8), names: H.names, places: H.places.concat((H.shops || []).filter(p => !SIGN.has(p[3])).map(p => [p[0], p[1], p[2], p[3], 1])), signs: new Map(), water: H.water, rails: H.rails || [], count: H.count, source: H.source, ways: [], TS: 256 }, Q = new Int16Array(KNP, o + nb * 8, nr);
    for (let i = 0; i < nr;) { const f = Q[i], n = Q[i + 2]; r.ways.push({ c: f & 7, one: !!(f & 8), bridge: !!(f & 16), name: H.names[Q[i + 1]] || '', n, p: Q.subarray(i + 3, i + 3 + n * 2) }); i += 3 + n * 2; }
    for (const p of H.shops || []) if (SIGN.has(p[3])) { const k = (Math.floor(p[1] / 128) + 400) * 1000 + Math.floor(p[2] / 128) + 400; (r.signs.get(k) || r.signs.set(k, []).get(k)).push(p); }
    /* buildings sorted into 256 m tiles */
    const { S, TS } = r, tk = r.tk = (i, j) => (i + 200) * 1000 + j + 200, key = k => tk(Math.floor(S[k * 4] / 2 / TS), Math.floor(S[k * 4 + 1] / 2 / TS)), cnt = new Map(); for (let k = 0; k < nb; k++) { const q = key(k); cnt.set(q, (cnt.get(q) || 0) + 1); } r.at = new Map(); let off = 0; for (const [q, n] of cnt) { r.at.set(q, [off, off]); off += n; } r.ord = new Uint32Array(nb); for (let k = 0; k < nb; k++) r.ord[r.at.get(key(k))[1]++] = k;
    /* the whole city drawn at 8 m a pixel: a water lookup now, the pause map later */
    const c = r.map = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 4096; g.setTransform(1 / 8, 0, 0, 1 / 8, 2048, 2048); g.fillStyle = '#3f8f9c'; for (const w of r.water) { g.beginPath(); for (let k = 0; k < w.length; k += 2) k ? g.lineTo(w[k], w[k + 1]) : g.moveTo(w[k], w[k + 1]); g.fill(); } const px = g.getImageData(0, 0, 4096, 4096).data, M = r.wetM = new Uint8Array(4096 * 4096); for (let k = 0; k < M.length; k++) M[k] = px[k * 4 + 3];
    r.wet = (x, z) => { const u = x / 8 + 2047.5, v = z / 8 + 2047.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, q = j * 4096 + i; if (i < 0 || j < 0 || i > 4094 || j > 4094) return 0; const p = M[q], s = M[q + 1], t = M[q + 4096], w = M[q + 4097]; return p + s + t + w === 0 ? 0 : ((p * (1 - a) + s * a) * (1 - b) + (t * (1 - a) + w * a) * b) / 255; };
    return r;
  } catch (e) { console.error(e); return null; }
})();
KNP = null;
const RWID = [[8.5, 5.7], [7.5, 5.2], [6, 4.6], [4.6, 3.8], [2.8, 2.6], [2.1, 2.1]]; // half widths: two-way, one-way
/* Smaller streets are kept out of the traffic graph but share its nodes */
function realRoads() {
  const use = new Map(), id = (w, k) => w.p[k * 2] * 65536 + w.p[k * 2 + 1], W5 = RD.ways.filter(w => w.c < 6), P = new Map(), big = new Set(); for (const w of W5) for (let k = 0; k < w.n; k++) { const q = id(w, k); use.set(q, (use.get(q) || 0) + (k === 0 || k === w.n - 1 ? 2 : 1)); if (w.c < 4) big.add(q); } let gid = 0;
  const nodeAt = (w, k) => { const q = id(w, k); let n = P.get(q); if (n) return n; const x = w.p[k * 2] / 2, z = w.p[k * 2 + 1] / 2; if (big.has(q)) { n = node(x, z); n.und = []; n.out = []; } else n = { id: 1e6 + gid++, x, z, adj: [], r: 0 }; P.set(q, n); return n; };
  W5.sort((a, b) => a.c - b.c); for (const w of W5) { let a = null, ka = 0; const keep = k => { const b = nodeAt(w, k); if (a && a !== b && !edgeOf(a, b)) { const e = addEdge(a, b, { w: RWID[w.c][w.one ? 1 : 0], c: w.c, name: w.name, major: w.c < 3, lane: w.c > 3, one: w.one, flat: w.bridge }); if (w.c < 4) { a.und.push(b); b.und.push(a); a.out.push(b); if (!w.one) b.out.push(a); } else { EDGES.pop(); GALI.push(e); } } a = b; ka = k; };
    keep(0); for (let k = 1; k < w.n - 1; k++) { let far = use.get(id(w, k)) > 1; if (!far) { const x0 = w.p[ka * 2] / 2, z0 = w.p[ka * 2 + 1] / 2, x = w.p[k * 2] / 2, z = w.p[k * 2 + 1] / 2, x1 = w.p[k * 2 + 2] / 2, z1 = w.p[k * 2 + 3] / 2, l = hyp(x1 - x0, z1 - z0) || 1; far = Math.abs((x - x0) * (z1 - z0) - (z - z0) * (x1 - x0)) / l > .7; } if (far) keep(k); } keep(w.n - 1); }
  EDGES.forEach((e, i) => { e.id = i; }); for (const n of NODES) if (!n.out.length) n.out = n.und;
}
/* The elevated metro line: between stations it follows the gap between the two carriageways of GT Road */
function realMetro() {
  const near = (x, z, r, f) => { let b = null, bd = r; for (const e of EDGES) { if (e.c > 1 || Math.abs(e.a.x - x) > 700 || Math.abs(e.a.z - z) > 700 || f && !f(e)) continue; const d = segD(x, z, e.a, e.b); if (d < bd) { bd = d; b = e; } } return b; }, foot = (e, x, z) => { const t = clamp((x - e.a.x) * e.dx + (z - e.a.z) * e.dz, 0, e.l); return { x: e.a.x + e.dx * t, z: e.a.z + e.dz * t }; };
  const S = 'IIT KLY SPM UNI GUR GEE RAW LLR MOT'.split(' ').map(k => { const n = JN[k], real = { IIT: 'IIT Kanpur', KLY: 'Kalyanpur', SPM: 'SPM Hospital', UNI: 'Vishwavidyalaya', GUR: 'Gurudev Chauraha', GEE: 'Geeta Nagar', RAW: 'Rawatpur', LLR: 'LLR Hospital', MOT: 'Moti Jheel' }[k], g = geo(n[0], n[1]), p = RD.places.filter(q => q[3] === 'station' && q[0] === real).map(q => ({ x: q[1], z: q[2] })).sort((a, b) => dist(a, g) - dist(b, g))[0]; return Object.assign(p && dist(p, g) < 400 ? p : g, { k, name: n[2] }); });
  let pts = []; for (let i = 0; i < S.length; i++) { pts.push({ x: S[i].x, z: S[i].z, s: S[i] }); if (i === S.length - 1) break; const a = S[i], b = S[i + 1], L0 = hyp(b.x - a.x, b.z - a.z); let c = { x: a.x, z: a.z }; for (let g = 0; g < 200; g++) { const d = hyp(b.x - c.x, b.z - c.z); if (d < 45) break; const x = c.x + (b.x - c.x) / d * 25, z = c.z + (b.z - c.z) / d * 25, e = near(x, z, 60); let q = { x, z }; if (e) { const f = foot(e, x, z), o = near(f.x, f.z, 34, m => m !== e && m.dx * e.dx + m.dz * e.dz < -.9); q = f; if (o) { const h = foot(o, f.x, f.z); q = { x: (f.x + h.x) / 2, z: (f.z + h.z) / 2 }; } const m = hyp(q.x - c.x, q.z - c.z); if (m < 6 || hyp(b.x - q.x, b.z - q.z) > d - 4) q = { x, z }; } pts.push(q); c = q; } }
  for (let r = 0; r < 6; r++) pts = pts.map((p, i) => p.s || !i || i === pts.length - 1 ? p : { x: (pts[i - 1].x + 2 * p.x + pts[i + 1].x) / 4, z: (pts[i - 1].z + 2 * p.z + pts[i + 1].z) / 4 });
  const seg = []; for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], b = pts[k], l = hyp(b.x - a.x, b.z - a.z); if (l > .5) seg.push({ a, b, l, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l, w: 4 }); } return { S, pts, seg };
}
