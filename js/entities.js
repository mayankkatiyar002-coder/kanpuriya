/* Kanpur - vehicles, people and effects. Everything is instanced, so a busy street costs few draw calls. */

/* ---------- Vehicle types ---------- */
const VT = {
  pinto: { name: 'Chhoti 800', len: 3.6, wid: 1.5, acc: 7, top: 30, grip: 6.5, hp: 90, mass: .9, prof: 'hatch', cols: ['#f2f0ea', '#c9433a', '#8fa9b8', '#d9d4c5', '#4f6f8f'], w: 3 },
  sedan: { name: 'Samrat Deluxe', len: 4.4, wid: 1.72, acc: 8, top: 34, grip: 6, hp: 130, mass: 1.3, prof: 'amba', cols: ['#f4f2ec', '#f4f2ec', '#2b2f36', '#d8cfb8', '#6d8794'], w: 2.4 },
  taxi: { name: 'Auto Rickshaw', len: 2.75, wid: 1.4, acc: 6.4, top: 21, grip: 6.6, hp: 80, mass: .6, prof: 'auto', cols: ['#2f8f4a', '#2f8f4a', '#1f1f1f'], w: 6, taxi: true, open: true },
  toto: { name: 'E-Rickshaw', len: 2.85, wid: 1.25, acc: 5.6, top: 17, grip: 4.2, hp: 80, mass: .6, prof: 'toto', cols: ['#c4281f', '#2f7fb0', '#c4281f'], w: 3.4, taxi: true, open: true },
  coupe: { name: 'Tufaan GT', len: 4.5, wid: 1.82, acc: 11.5, top: 43, grip: 7, hp: 130, mass: 1.2, prof: 'coupe', cols: ['#1f2430', '#a3201a', '#e9e6df', '#31557a'], w: .9 },
  sport: { name: 'Bijli R', len: 4.4, wid: 1.95, acc: 15, top: 53, grip: 8.6, hp: 110, mass: 1.1, prof: 'wedge', cols: ['#f7f7f2', '#e92f3c', '#ffd23f'], w: .15 },
  cabrio: { name: 'Rani Convertible', len: 4.7, wid: 1.86, acc: 11, top: 42, grip: 7, hp: 110, mass: 1.15, prof: 'open', cols: ['#f7f3e8', '#e63946'], w: .15, open: true },
  suv: { name: 'Neta SUV', len: 4.7, wid: 1.85, acc: 9.5, top: 38, grip: 6.2, hp: 170, mass: 1.7, prof: 'suv', cols: ['#f5f4ef', '#f5f4ef', '#1f2329', '#8c8f8d'], w: 2.2 },
  pickup: { name: 'Chhota Trolley', len: 4.6, wid: 1.75, acc: 7.6, top: 30, grip: 6, hp: 160, mass: 1.6, prof: 'pickup', cols: ['#f0ede2', '#3a6fae', '#d9a23a'], w: 1.4 },
  van: { name: 'Doodh Van', len: 4.4, wid: 1.75, acc: 6.8, top: 28, grip: 5.4, hp: 170, mass: 1.6, prof: 'van', cols: ['#f1ece0', '#d8dcdc', '#5a89a6'], w: 1.3 },
  bus: { name: 'City Bus', len: 9.4, wid: 2.5, acc: 5.2, top: 25, grip: 5, hp: 420, mass: 6, prof: 'bus', cols: ['#e2772e', '#d8dcd6', '#2f8f4a'], w: .8 },
  truck: { name: 'Public Carrier', len: 7.4, wid: 2.4, acc: 5, top: 24, grip: 5, hp: 420, mass: 6, prof: 'truck', cols: ['#d9672e', '#2f6f9f', '#e0b02e'], w: .9 },
  police: { name: 'Police SUV', len: 4.7, wid: 1.85, acc: 12, top: 44, grip: 7.6, hp: 180, mass: 1.6, prof: 'suv', cols: ['#f4f6f8'], w: 0, police: true },
  tactical: { name: 'PAC Van', len: 5.3, wid: 2.1, acc: 10.5, top: 40, grip: 6.8, hp: 320, mass: 2.6, prof: 'van', cols: ['#24407a'], w: 0, police: true },
  bike: { name: 'Toofan 350', len: 2.1, wid: .7, acc: 13, top: 42, grip: 8, hp: 60, mass: .35, prof: 'bike', cols: ['#1b1c1f', '#7a1c1c', '#2a4a6f', '#1b1c1f'], w: 6, open: true, bike: true },
  boat: { name: 'Motor Naav', len: 7.4, wid: 2.4, acc: 11, top: 28, grip: 1.7, hp: 200, mass: 2, prof: 'boat', cols: ['#e0612f', '#3a7fc0'], w: 0, open: true, boat: true }
};
const STREET = Object.keys(VT).filter(k => VT[k].w > 0), streetTotal = STREET.reduce((a, k) => a + VT[k].w, 0);
const randomType = () => { let r = Math.random() * streetTotal; for (const k of STREET) if ((r -= VT[k].w) <= 0) return k; return 'sedan'; };

/* Side profiles as [z, y] in metres from the centre, traced rear to front over the top of the body; then the cabin glass */
function profile(k, L) {
  const h = L / 2;
  return {
    hatch: { b: [[-h, .55], [-h + .05, .95], [.75, .98], [h - .1, .8], [h, .5]], g: [[-h + .12, .92], [-h + .55, 1.42], [.05, 1.45], [.85, .95]] },
    sedan: { b: [[-h, .55], [-h + .04, .93], [-h + 1, .97], [.95, .97], [h - .15, .84], [h, .5]], g: [[-h + .85, .93], [-h + 1.45, 1.42], [.25, 1.44], [1.05, .93]] },
    coupe: { b: [[-h, .55], [-h + .02, .95], [-h + .9, .95], [.8, .9], [h - .2, .74], [h, .48]], g: [[-h + .7, .92], [-.75, 1.27], [.05, 1.28], [1, .86]] },
    wedge: { b: [[-h, .6], [-h, .98], [-h + 1.2, .94], [.55, .82], [h - .1, .55], [h, .4]], g: [[-h + 1, .9], [-.55, 1.15], [.05, 1.15], [1.2, .7]] },
    open: { b: [[-h, .55], [-h + .02, .93], [-h + 1.1, .97], [.8, .94], [h - .2, .8], [h, .5]], g: null },
    pickup: { b: [[-h, .6], [-h, 1.12], [-.45, 1.12], [.95, 1.1], [h - .1, 1], [h, .55]], g: [[-.55, 1.05], [-.45, 1.68], [.45, 1.7], [1.05, 1.05]] },
    amba: { b: [[-h, .55], [-h + .1, .9], [-h + .75, .98], [.7, 1.02], [1.35, .98], [h - .12, .82], [h, .5]], g: [[-h + .75, .94], [-h + 1.25, 1.45], [.1, 1.5], [.75, .98]] },
    suv: { b: [[-h, .55], [-h, 1.1], [-h + .3, 1.14], [.85, 1.14], [h - .2, 1.04], [h, .85], [h, .55]], g: [[-h + .1, 1.08], [-h + .28, 1.72], [.25, 1.76], [1.05, 1.1]] },
    van: { b: [[-h, .55], [-h, 1.95], [-h + .15, 2.08], [h - 1.5, 2.08], [h - 1.1, 1.95], [h - .5, 1.15], [h - .05, .95], [h, .5]], g: null }
  }[k];
}
function buildCar(k) {
  const t = VT[k], L = t.len, wd = t.wid, p = profile(t.prof, L), body = new Builder(), trim = new Builder(), lit = new Builder(), r = t.wr = t.prof === 'van' || t.prof === 'pickup' || t.prof === 'suv' ? .4 : .33, wb = t.wb = L * .31, white = '#ffffff', dark = '#171a20';
  const extrude = (pts, w, wheels, bev = .05) => {
    const s = new T.Shape(), y0 = .3; s.moveTo(-L / 2 + .06, y0);
    if (wheels) for (const c of [-wb, wb]) { s.lineTo(c - r - .07, y0); s.absarc(c, y0 + .02, r + .07, Math.PI, 0, true); }
    if (wheels) s.lineTo(L / 2 - .06, y0); else { s.moveTo(...pts[pts.length - 1]); }
    [...pts].reverse().slice(wheels ? 0 : 1).forEach(q => s.lineTo(q[0], q[1]));
    const g = new T.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -w / 2 + bev); g.rotateY(-Math.PI / 2); return g;
  };
  if (t.prof === 'auto') { /* three-wheeler: green body, yellow hood */
    const pr = [[-L / 2, .35], [-L / 2 + .02, 1.05], [-.35, 1.05], [-.3, .55], [.5, .5], [.62, 1.02], [L / 2 - .25, .95], [L / 2, .55]]; body.geo(extrude(pr, wd, false), white); trim.geo(extrude([[-L / 2 + .05, 1], [-L / 2 + .15, 1.68], [-L / 2 + .45, 1.8], [.45, 1.82], [.62, 1.74], [.5, 1.7], [-L / 2 + .5, 1.68], [-L / 2 + .4, 1]], wd - .02, false), '#f2c230'); for (const g of [-1, 1]) { trim.geo(new T.CylinderGeometry(.025, .025, .85, 6), '#2a2a2a', M4(g * (wd / 2 - .06), 1.35, .66, -.16)); trim.geo(new T.CylinderGeometry(.025, .025, .8, 6), '#2a2a2a', M4(g * (wd / 2 - .06), 1.35, -.42)); }
    trim.geo(new T.BoxGeometry(wd - .1, .05, .05), '#2a2a2a', M4(0, 1.06, .74)).geo(new T.BoxGeometry(.03, .1, .5), '#8a6a3a', M4(.3, 1.6, .45)).box(0, .7, -.72, wd - .2, .2, .5, '#3a2a22').box(0, .9, -.95, wd - .2, .5, .12, '#3a2a22').box(0, .66, .1, .6, .16, .34, '#3a2a22').geo(new T.CylinderGeometry(.02, .02, .62, 6), '#222', M4(0, 1.08, .5, 0, 0, Math.PI / 2)).box(0, .28, 0, wd - .3, .1, L - .5, dark).box(0, .78, L / 2 - .02, .5, .1, .03, '#f2c230'); lit.box(0, .92, L / 2 - .12, .2, .18, .1, '#fff2c4').box(-.5, .6, -L / 2 - .05, .12, .12, .03, '#e02020').box(.5, .6, -L / 2 - .05, .12, .12, .03, '#e02020'); t.seat = [0, .27, .08]; t.pseat = [.2, .33, -.66]; t.wr = .26; t.wb = L * .33; t.tri = true;
  } else if (t.prof === 'bus' || t.prof === 'truck') {
    const bus = t.prof === 'bus', H = bus ? 3.05 : 2.2, h = L / 2; t.wr = .5; t.wb = L * .3; if (bus) { body.box(0, .55, 0, wd, H - .55, L, white).box(0, H, 0, wd - .2, .15, L - .4, '#e8e4da'); for (const g of [-1, 1]) trim.box(g * (wd / 2 + .005), 1.65, -.1, .02, .85, L - 1.1, '#1d2930').box(g * (wd / 2 + .008), 1.18, 0, .02, .16, L - .1, '#f3e6c0'); for (let q = 0; q < 7; q++) for (const g of [-1, 1]) body.box(g * (wd / 2 + .01), 1.6, -h + 1 + q * 1.25, .03, .95, .1, white); trim.box(0, 1.5, h + .005, wd - .25, 1.15, .02, '#1d2930').box(0, 1.6, -h - .005, wd - .5, .9, .02, '#1d2930').box(0, 2.72, h + .02, 1.7, .26, .03, '#ffcf4a'); }
    else { body.box(0, .75, h - .95, wd, 1.85, 1.9, white).box(0, 2.6, h - .85, wd - .1, .55, 1.3, '#d8352a'); trim.box(0, 1.65, h + .005, wd - .3, .75, .02, '#1d2930').box(0, 2.7, h - .18, 1.7, .32, .03, '#ffe36e'); for (const g of [-1, 1]) trim.box(g * (wd / 2 + .005), 1.65, h - .95, .02, .65, 1.1, '#1d2930').box(g * (wd / 2), 1.35, -1.05, .1, 1.35, L - 2.3, g > 0 ? '#e0b02e' : '#e0b02e').box(g * (wd / 2 + .03), 1.75, -1.05, .08, .3, L - 2.4, '#1f7a5c'); trim.box(0, 1.1, -1.05, wd, .2, L - 2.2, '#6a4a2c').box(0, 1.3, -h + .08, wd, 1.4, .1, '#e0b02e').box(0, 1.45, -1.05, wd - .3, .95, L - 2.7, '#c7ab7a').box(0, 1.72, -h + .01, 1.6, .5, .02, '#d8352a').box(0, 1.8, -h - .003, 1.3, .12, .01, '#fff2c4'); }
    trim.box(0, .42, 0, wd - .4, .25, L - .5, dark).box(0, .5, h + .06, wd, .25, .14, '#c9ccc8').box(0, .5, -h - .06, wd, .22, .12, '#c9ccc8'); for (const g of [-1, 1]) lit.box(g * wd * .36, .82, h + .02, .34, .22, .05, '#fff2c4').box(g * wd * .38, .82, -h - .1, .3, .18, .04, '#e02020');
  } else if (t.prof === 'boat') {
    const s = new T.Shape(); s.moveTo(-1.15, -L / 2); s.lineTo(1.15, -L / 2); s.lineTo(1.2, 1); s.quadraticCurveTo(1, 2.9, 0, L / 2); s.quadraticCurveTo(-1, 2.9, -1.2, 1);
    const g = new T.ExtrudeGeometry(s, { depth: .8, bevelEnabled: true, bevelSize: .1, bevelThickness: .18, bevelSegments: 2 }); g.rotateX(Math.PI / 2); g.translate(0, .82, 0); body.geo(g, white);
    trim.box(0, .97, -1.3, 1.7, .06, 3.2, '#c98f5a').box(0, 1, -1.9, 1.5, .4, .6, '#fff3df').box(0, 1.3, -2.15, 1.5, .5, .15, '#fff3df').box(0, 1, .55, 1.8, .35, .3, dark); trim.geo(new T.BoxGeometry(1.8, .5, .05), '#7fb4c4', M4(0, 1.5, .5, -.5)); trim.box(0, .5, -L / 2 - .3, .6, .9, .6, dark);
    lit.box(0, 1.02, L / 2 - .7, .2, .1, .2, '#ffe9b0'); t.seat = [0, .72, -1.45]; t.wb = 2;
  } else if (t.prof === 'toto') { /* battery rickshaw: open sides, flat fringed roof */
    const cr = '#d9dcd8', tube = (x, y, z, l, rx = 0, rz = 0, r2 = .022) => trim.geo(new T.CylinderGeometry(r2, r2, l, 7), cr, M4(x, y, z, rx, 0, rz)); body.geo(new T.BoxGeometry(wd, .1, 1.95), white, M4(0, .42, -.4)).geo(new T.BoxGeometry(wd, .62, .1), white, M4(0, .78, -L / 2 + .05)).geo(new T.BoxGeometry(wd, .4, .5), white, M4(0, .62, -.98)).geo(new T.BoxGeometry(wd, .4, .34), white, M4(0, .62, .1)); for (const g of [-1, 1]) body.geo(new T.BoxGeometry(.06, .34, 1.2), white, M4(g * wd / 2, .62, -.75)); body.geo(new T.SphereGeometry(.36, 14, 10).scale(.95, 1.25, .62), white, M4(0, .82, L / 2 - .42, -.2)).geo(new T.BoxGeometry(.3, .12, .62), white, M4(0, .62, L / 2 - .25, .3));
    trim.box(0, .84, -.92, wd - .1, .1, .46, '#241d1b').box(0, .95, -1.2, wd - .1, .42, .08, '#241d1b').box(0, .84, .1, wd - .1, .1, .36, '#241d1b').box(0, 1.92, -.3, wd + .2, .07, 2.3, '#d8b52e').box(0, 1.99, -.3, wd - .1, .05, 2, '#c4281f'); for (let q = 0; q < 14; q++) for (const g of [-1, 1]) trim.box(g * (wd / 2 + .1), 1.8, -1.38 + q * .166, .02, .13, .13, q % 2 ? '#c4281f' : '#f3ead6'); for (const g of [-1, 1]) for (const z of [-1.32, -.12, .78]) tube(g * (wd / 2 - .03), 1.2, z, 1.45); tube(0, 1.18, L / 2 - .55, .72, 0, Math.PI / 2); tube(0, .9, L / 2 - .3, .8, -.3); trim.geo(new T.BoxGeometry(.8, .5, .02), '#a9c4c9', M4(0, 1.5, .82)); lit.geo(new T.SphereGeometry(.1, 12, 8).scale(1, 1, .5), '#fff2c4', M4(0, .95, L / 2 - .16)).box(-.5, .7, -L / 2 - .01, .14, .1, .03, '#e02020').box(.5, .7, -L / 2 - .01, .14, .1, .03, '#e02020'); t.seat = [0, .42, .16]; t.pseat = [.22, .42, -.85]; t.wr = .27; t.wb = L * .36; t.tri = true;
  } else if (t.prof === 'bike') { /* commuter motorcycle */
    const ch = '#cfd3d6', bk = '#16181b', tube = (c, a, b, r2) => { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); trim.geo(new T.CylinderGeometry(r2, r2, l, 8), c, new T.Matrix4().compose(new T.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new T.Vector3(1, 1, 1))); };
    const tank = new T.SphereGeometry(.2, 18, 12).scale(.78, .72, 1.45); body.geo(tank, white, M4(0, .84, .2, .1)).geo(new T.BoxGeometry(.2, .2, .4).translate(0, 0, 0), white, M4(0, .66, -.36, .1)).geo(new T.SphereGeometry(.16, 12, 8).scale(.75, .5, 1.5), white, M4(0, .76, -.72, .22)); for (const [z, a0] of [[.7, .3], [-.7, .15]]) body.geo(new T.TorusGeometry(.37, .055, 6, 14, 2.1).rotateY(Math.PI / 2).rotateX(a0 - .2), white, M4(0, .33, z));
    trim.geo(new T.BoxGeometry(.25, .1, .72), bk, M4(0, .84, -.38, -.03)).geo(new T.SphereGeometry(.125, 10, 8).scale(1, .42, 1), bk, M4(0, .86, -.72)).geo(new T.BoxGeometry(.24, .26, .3), '#8b9094', M4(0, .4, .08)).geo(new T.CylinderGeometry(.13, .13, .28, 14).rotateZ(Math.PI / 2), '#a4a9ac', M4(0, .38, -.12)); for (let q = 0; q < 6; q++) trim.box(0, .53 + q * .033, .14, .25, .016, .24, '#7a7f82'); trim.box(0, .73, .14, .2, .05, .2, '#666b6e');
    for (const g of [-1, 1]) { tube(ch, [g * .09, .34, .72], [g * .09, .95, .5], .024); tube(ch, [g * .13, .36, -.7], [g * .13, .72, -.58], .03); tube(bk, [g * .06, .8, .4], [g * .06, .3, -.3], .022); tube(ch, [g * .13, .82, -.55], [g * .15, .92, -1], .014); tube(ch, [g * .2, .98, .48], [g * .4, 1.02, .36], .016); trim.geo(new T.CylinderGeometry(.022, .022, .14, 8).rotateZ(Math.PI / 2), bk, M4(g * .4, 1.02, .36)); tube(bk, [g * .3, 1, .42], [g * .36, 1.2, .46], .008); trim.geo(new T.SphereGeometry(.058, 10, 6).scale(1.2, .8, .3), ch, M4(g * .38, 1.23, .46)); tube(bk, [0, .27, -.05], [g * .3, .26, -.05], .018); tube(ch, [g * .06, .6, .36], [g * .27, .45, .3], .014); tube(ch, [g * .27, .45, .3], [g * .06, .26, .28], .014); lit.box(g * .17, .84, .6, .07, .05, .05, '#ff9a2a').box(g * .15, .78, -1, .07, .05, .05, '#ff9a2a'); }
    tube(ch, [-.15, .92, -1], [.15, .92, -1], .014); tube(ch, [-.2, .98, .48], [.2, .98, .48], .016); tube(ch, [.15, .3, .2], [.19, .28, -.35], .026); tube(ch, [.19, .28, -.35], [.2, .34, -1], .045); trim.geo(new T.CylinderGeometry(.1, .075, .1, 14).rotateX(Math.PI / 2), bk, M4(0, .92, .6)).geo(new T.CylinderGeometry(.045, .045, .04, 10), bk, M4(.06, 1.02, .5, -.6)).geo(new T.CylinderGeometry(.045, .045, .04, 10), bk, M4(-.06, 1.02, .5, -.6)).box(0, .52, -1.02, .2, .14, .015, '#e8e6dc'); lit.geo(new T.CylinderGeometry(.088, .088, .03, 14).rotateX(Math.PI / 2), '#fff2c4', M4(0, .92, .655)).box(0, .7, -.98, .15, .08, .05, '#ff2a2a'); t.seat = [0, .43, -.32]; t.pseat = [0, .47, -.68]; t.wr = .33; t.wb = .7;
  } else {
    body.geo(extrude(p.b, wd, true), white); const yB = p.b[0][1];
    if (p.g) { const gl = extrude(p.g, wd - .22, false, .03); trim.geo(gl, '#22323f'); const [a, b] = [p.g[1], p.g[2]]; body.geo(new T.BoxGeometry(wd - .2, .07, b[0] - a[0] + .06), white, M4(0, (a[1] + b[1]) / 2 + .045, (a[0] + b[0]) / 2)); for (const s of [-1, 1]) body.box(s * (wd / 2 - .105), p.g[0][1], (a[0] + b[0]) / 2 - .05, .03, a[1] - p.g[0][1], .1, white); }
    if (t.prof === 'open') { trim.box(0, .9, -.55, wd - .35, .09, 1.9, '#5b3a2e').box(0, .95, -1.25, wd - .4, .35, .2, '#f3e3cd').box(-.4, .95, -.62, .55, .45, .14, '#f3e3cd').box(.4, .95, -.62, .55, .45, .14, '#f3e3cd'); trim.geo(new T.BoxGeometry(wd - .25, .46, .04), '#8fc0cc', M4(0, 1.15, .52, -.6)); t.seat = [.4, .42, -.35]; }
    if (t.prof === 'van') { trim.geo(new T.BoxGeometry(wd - .2, .74, .04), '#22323f', M4(0, 1.53, L / 2 - .76, -.64)); for (const s of [-1, 1]) trim.box(s * (wd / 2 + .005), 1.22, L / 2 - 1.75, .02, .6, .85, '#22323f'); if (k === 'van') body.box(0, 2.1, -.9, wd - .5, .1, 2.6, '#e8e8e8'); }
    if (t.prof === 'pickup') trim.box(0, 1.1, -L / 2 + 1.05, wd - .35, .045, 1.75, dark);
    if (t.prof === 'wedge') { body.box(0, 1.14, -L / 2 + .25, wd - .1, .06, .4, white); for (const s of [-.7, .7]) trim.box(s, .95, -L / 2 + .28, .08, .2, .25, dark); for (let q = 0; q < 4; q++) trim.box(0, .955 + q * .012, -L / 2 + .75 + q * .17, 1.2, .03, .08, dark); }
    trim.box(0, .3, 0, wd - .3, .1, L - .3, dark); for (const s of [1, -1]) trim.box(0, .36, s * (L / 2 + .03), wd - .04, .16, .12, t.prof === 'wedge' ? dark : '#b9bec4'); trim.box(0, yB, L / 2 + .02, wd * .5, .13, .05, dark); for (const s of [-1, 1]) trim.box(s * (wd / 2 + .08), p.g ? p.g[0][1] + .08 : 1.02, p.g ? p.g[3][0] - .35 : .5, .16, .12, .08, dark);
    trim.box(0, .5, -L / 2 - .045, .5, .13, .03, '#ffe9c0'); const hy = t.prof === 'wedge' ? .42 : yB; for (const s of [-1, 1]) { lit.box(s * wd * .37, hy, L / 2 + .02, .34, .15, .05, '#fff2c4').box(s * wd * .35, yB + .1, -L / 2 - .02, .42, .14, .05, '#e02020'); }
    if (t.prof === 'suv') for (const s of [-1, 1]) trim.box(s * (wd / 2 - .2), 1.82, -.7, .05, .06, 2.1, dark);
    if (k === 'police') { for (const s of [-1, 1]) trim.box(s * (wd / 2 + .006), .78, -.15, .02, .16, 3.4, '#c22a2a').box(s * (wd / 2 + .007), .62, -.15, .02, .14, 3.4, '#1f3c9a'); t.siren = 1.84; } if (k === 'tactical') t.siren = 2.14;
  }
  return [body.build(), trim.build(), lit.build()];
}

/* ---------- Renderer pools ---------- */
const P = {};
class Pool {
  constructor(scene, geo, mat, max, colored = true, shadow = true) { this.m = new T.InstancedMesh(geo, mat, max); this.max = max; this.n = 0; this.m.frustumCulled = false; this.m.castShadow = shadow; this.m.receiveShadow = shadow; if (colored) { this.m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3); } scene.add(this.m); }
  add(mt, col) { if (this.n >= this.max) return; this.m.setMatrixAt(this.n, mt); if (col) this.m.setColorAt(this.n, col.isColor ? col : C(col)); this.n++; }
  flush() { this.m.count = this.n; this.m.visible = this.n > 0; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; this.n = 0; }
}
function buildEntities(scene) {
  const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .15 }), trim = new T.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: .2 }), lit = P.litMat = new T.MeshBasicMaterial({ vertexColors: true }), cloth = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
  P.car = {}; for (const k in VT) { const g = buildCar(k), n = 34; P.car[k] = [new Pool(scene, g[0], paint, n), new Pool(scene, g[1], trim, n, false), new Pool(scene, g[2], lit, n, false, false)]; }
  const wh = new Builder().geo(new T.CylinderGeometry(1, 1, .62, 16).rotateZ(Math.PI / 2), '#17181c').geo(new T.CylinderGeometry(.6, .6, .66, 10).rotateZ(Math.PI / 2), '#c9ced4').geo(new T.CylinderGeometry(.2, .2, .7, 6).rotateZ(Math.PI / 2), '#555'); for (let k = 0; k < 5; k++) wh.geo(new T.BoxGeometry(.68, .5, .12).translate(0, .35, 0).rotateX(k * TAU / 5), '#8a9098');
  P.wheel = new Pool(scene, wh.build(), trim, 340, false);
  { const b = new Builder().geo(new T.TorusGeometry(.86, .14, 8, 26).rotateY(Math.PI / 2), '#141517').geo(new T.TorusGeometry(.72, .035, 6, 26).rotateY(Math.PI / 2), '#c9ced4').geo(new T.CylinderGeometry(.14, .14, .5, 10).rotateZ(Math.PI / 2), '#8f959a'); for (let k = 0; k < 14; k++) b.geo(new T.CylinderGeometry(.009, .009, .62, 4).translate(0, .42, 0), '#c9ced4', M4(k % 2 ? .06 : -.06, 0, 0, k * TAU / 14)); P.spoke = new Pool(scene, b.build(), trim, 90, false); }
  { const mats = Array.from({ length: 6 }, (_, k) => new T.MeshStandardMaterial({ roughness: .6, map: canvasTex(256, 64, c => { c.fillStyle = k === 5 ? '#f2c230' : '#f4f3ec'; c.fillRect(0, 0, 256, 64); c.strokeStyle = '#1a1a1a'; c.lineWidth = 4; c.strokeRect(3, 3, 250, 58); c.fillStyle = '#141414'; c.font = '700 38px "Arial Narrow",Arial,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('UP 78 ' + ['AK', 'BT', 'CN', 'DX', 'EQ', 'GT'][k] + ' ' + (1042 + k * 1357), 128, 34); }, false) })); P.plate = mats.map(m => new Pool(scene, new T.PlaneGeometry(.5, .125), m, 40, false, false));
    const dec = (t, bg, fg, w, h, big) => new Pool(scene, new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ roughness: .6, map: canvasTex(512, Math.round(512 * h / w), (c, W3, H3) => { c.fillStyle = bg; c.fillRect(0, 0, W3, H3); c.strokeStyle = fg; c.lineWidth = 6; c.strokeRect(8, 8, W3 - 16, H3 - 16); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; t.forEach((s, i) => { let z = big; do { c.font = `800 ${z}px ${FONT}`; z -= 3; } while (c.measureText(s).width > W3 - 50); c.fillText(s, W3 / 2, H3 * (i + .55) / t.length); }); for (const x of [30, W3 - 30]) for (let q = 0; q < 8; q++) { c.save(); c.translate(x, H3 / 2); c.rotate(q * Math.PI / 4); c.fillStyle = q % 2 ? fg : '#fff'; c.beginPath(); c.ellipse(0, -13, 4, 10, 0, 0, TAU); c.fill(); c.restore(); } }, false) }), 34, false, false);
    P.decal = { truckR: dec(['HORN OK PLEASE', 'बुरी नज़र वाले तेरा मुंह काला'], '#c4281f', '#ffe36e', 2.05, .95, 58), truckS: dec(['कानपुर  ट्रांसपोर्ट  KANPUR'], '#1f7a5c', '#ffe36e', 3.6, .62, 60), taxi: dec(['माँ का आशीर्वाद'], '#f2c230', '#8a1a12', 1, .22, 74), toto: dec(['धीरे चलेंगे तो बार-बार मिलेंगे'], '#f7f1e3', '#b3201a', 1.1, .24, 60), bus: dec(['कानपुर दर्शन  KANPUR CITY BUS'], '#f7f1e3', '#b3201a', 6, .34, 40) }; }
  P.siren = new Pool(scene, new T.BoxGeometry(.5, .16, .3), new T.MeshBasicMaterial({ color: 0xffffff }), 40, true, false);
  /* Limbs hang from their joint, so a single rotation swings them */
  const cap = (r0, r1, len) => { const b = new Builder(); b.geo(new T.CylinderGeometry(r0, r1, len, 8).translate(0, -len / 2, 0), '#fff').geo(new T.SphereGeometry(r0, 8, 6), '#fff').geo(new T.SphereGeometry(r1, 8, 6).translate(0, -len, 0), '#fff'); return b.build(); };
  const mk = (g, n = 90) => new Pool(scene, g, cloth, n), bl = (...a) => { const b = new Builder(); a.forEach(q => b.geo(q[0], q[1] || '#fff', q[2])); return b.build(); };
  P.torso = mk(bl([new T.CylinderGeometry(.215, .165, .5, 10).scale(1, 1, .62), 0, M4(0, .27, 0)], [new T.SphereGeometry(.2, 10, 6).scale(1.05, .45, .62), 0, M4(0, .5, 0)])); P.hips = mk(bl([new T.CylinderGeometry(.17, .16, .2, 10).scale(1, 1, .72), 0, M4(0, 0, 0)]));
  P.head = mk(bl([new T.SphereGeometry(.125, 12, 10).scale(.92, 1.15, 1), 0, M4(0, .19, .01)], [new T.CylinderGeometry(.055, .065, .14, 8), 0, M4(0, .03, 0)], [new T.BoxGeometry(.03, .045, .05), 0, M4(0, .18, .13)], [new T.BoxGeometry(.19, .04, .03), '#15181f', M4(0, .215, .12)]));
  P.hair = mk(bl([new T.SphereGeometry(.14, 12, 8, 0, TAU, 0, 1.75).scale(.98, 1.1, 1.05), 0, M4(0, .215, -.02, -.32)])); P.longhair = mk(bl([new T.SphereGeometry(.145, 12, 8, 0, TAU, 0, 1.9).scale(1.02, 1.1, 1.08), 0, M4(0, .215, -.025, -.35)], [new T.BoxGeometry(.24, .26, .08), 0, M4(0, .06, -.11)])); P.hat = mk(bl([new T.CylinderGeometry(.15, .145, .1, 12), 0, M4(0, .31, 0)], [new T.CylinderGeometry(.15, .15, .02, 12), '#222', M4(0, .27, .07)]));
  P.uarm = mk(cap(.062, .052, .27), 180); P.farm = mk(cap(.05, .042, .27), 180); P.thigh = mk(cap(.088, .066, .42), 180); P.shin = mk(cap(.064, .048, .4), 180); P.shoe = mk(new T.BoxGeometry(.11, .09, .27).translate(0, -.44, .055), 180); [P.shoe].forEach(q => { const n = q.m.geometry.attributes.position.count; q.m.geometry.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); });
  P.gun = mk(bl([new T.BoxGeometry(.05, .11, .28), '#23262c', M4(0, .03, .12)], [new T.BoxGeometry(.045, .14, .06), '#3b2f28', M4(0, -.06, .02)]), 40); P.long = mk(bl([new T.BoxGeometry(.06, .11, .62), '#23262c', M4(0, .04, .22)], [new T.BoxGeometry(.05, .2, .06), '#3b2f28', M4(0, -.08, .16)], [new T.BoxGeometry(.05, .15, .07), '#3b2f28', M4(0, -.06, -.02)]), 40);
  /* Effects */
  const beam = canvasTex(64, 128, (g, w, h) => { const q = g.createRadialGradient(32, 122, 4, 32, 92, 90); q.addColorStop(0, 'rgba(255,240,200,.8)'); q.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(24, 128); g.lineTo(40, 128); g.lineTo(64, 0); g.lineTo(0, 0); g.fill(); }, false);
  P.beamMat = new T.MeshBasicMaterial({ map: beam, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }); P.beam = new Pool(scene, new T.PlaneGeometry(6, 15).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(0, .09, 7.5), P.beamMat, 70, false, false);
  P.glow = new Pool(scene, new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2).translate(0, .1, 0), new T.MeshBasicMaterial({ map: W.mats.pool.map, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }), 40, true, false);
  P.marker = new Pool(scene, new T.CylinderGeometry(1, 1, 1, 28, 1, true).translate(0, .5, 0), new T.MeshBasicMaterial({ map: canvasTex(8, 64, (g, w, h) => { const q = g.createLinearGradient(0, h, 0, 0); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }), transparent: true, side: T.DoubleSide, depthWrite: false, fog: false }), 40, true, false);
  P.arrow = new Pool(scene, new T.ConeGeometry(.32, .6, 4).rotateX(Math.PI), new T.MeshBasicMaterial({ color: 0xffffff, fog: false }), 30, true, false);
  P.item = {}; const it = (n, ...a) => P.item[n] = new Pool(scene, bl(...a), new T.MeshBasicMaterial({ vertexColors: true }), 60, false, false), B1 = (x, y, z) => new T.BoxGeometry(x, y, z);
  it('cash', [B1(.5, .1, .26), '#58c98b'], [B1(.12, .11, .27), '#fff6da']); it('health', [B1(.55, .4, .3), '#ffffff'], [B1(.34, .1, .32), '#ff4d5e'], [B1(.1, .3, .32), '#ff4d5e']); it('armour', [B1(.5, .55, .22), '#4fa8ff'], [B1(.2, .3, .24), '#cfe9ff']);
  it('tape', [B1(.7, .44, .12), '#ff4f9a'], [B1(.5, .2, .13), '#fff6da'], [new T.CylinderGeometry(.06, .06, .14, 10).rotateX(Math.PI / 2), '#222', M4(-.13)], [new T.CylinderGeometry(.06, .06, .14, 10).rotateX(Math.PI / 2), '#222', M4(.13)]); it('crate', [B1(1, 1, 1), '#d99a56'], [B1(1.04, .14, 1.04), '#8a5a2e'], [B1(.14, 1.04, 1.04), '#8a5a2e']); it('kela', [new T.TorusGeometry(.2, .055, 7, 12, 2.4), '#f2cf3a'], [new T.TorusGeometry(.2, .055, 7, 12, 2.4), '#e8bf2c', M4(0, .02, .09, .25)]); it('food', [B1(.5, .3, .5), '#fff6da'], [B1(.52, .08, .52), '#ff5f5f']); it('ledger', [B1(.5, .65, .12), '#b8433a'], [B1(.44, .6, .13), '#f8f0dc']);
  it('gun', [B1(.6, .16, .1), '#ffd166'], [B1(.12, .3, .1), '#ff8c42', M4(-.2, -.16)]); it('bag', [new T.SphereGeometry(.35, 8, 6), '#caa56a'], [new T.CylinderGeometry(.1, .14, .16, 8), '#8a6a3a', M4(0, .36)]);
  P.bat = new Pool(scene, new T.CylinderGeometry(.035, .02, .85, 8).rotateX(Math.PI / 2).translate(0, 0, .3), new T.MeshStandardMaterial({ color: 0xc79a62, roughness: .6 }), 20, false);
  buildParticles(scene);
}
const HM = new T.Matrix4(), HM2 = new T.Matrix4(), HM3 = new T.Matrix4(), HQ = new T.Quaternion(), HE = new T.Euler(0, 0, 0, 'YXZ'), HP = new T.Vector3(), ONE = new T.Vector3(1, 1, 1);
const local = (out, x, y, z, rx = 0, ry = 0, rz = 0) => out.compose(HP.set(x, y, z), HQ.setFromEuler(HE.set(rx, ry, rz)), ONE);

/* ---------- People ---------- */
const SKIN = ['#f1c9a5', '#d9a577', '#a9714b', '#7a4a30', '#e8b48c', '#5c3826'], HAIR = ['#1d1614', '#4a2c1a', '#a8672f', '#e3c06b', '#6b6b70', '#8f2f22'], SHIRT = ['#ff6f61', '#2ec4b6', '#ffd166', '#f7f7f2', '#7bdff2', '#ff8fab', '#3d405b', '#81b29a', '#f2844b', '#b8336a'], PANTS = ['#f7f3e8', '#2f3e5c', '#c9a877', '#1f2430', '#7d8fa9', '#e07a5f'];
function makePerson(x, z, o = {}) {
  const female = Math.random() < .45, h = Object.assign({ x, z, y: ground(x, z) || 0, yaw: rand(TAU), vx: 0, vz: 0, vy: 0, spd: 0, ph: rand(9), hp: 60, type: 'ped', st: 'walk', t: 0, wpn: null, aim: 0, aimT: 0, fire: 0, dmg: 0, scale: rand(.95, 1.05), look: { skin: pick(SKIN), hair: pick(HAIR), shirt: pick(SHIRT), pants: pick(PANTS), shoe: pick(['#f7f7f2', '#2b2b30', '#8a5a3a']), long: female, sleeve: Math.random() < .25, shorts: Math.random() < .35 } }, o);
  if (h.fem === undefined) h.fem = h.type === 'ped' && Math.random() < .36; if (!h.av) h.av = h.type === 'cop' ? (h.look.hat === '#1d232e' ? 'tac' : 'cop') : h.type === 'crew' ? pick(['crew', 'crew', 'm10']) : pick(h.fem ? PED_F : PED_M); h.tex = h.tex ?? Math.floor(rand(6)); h.phone = h.type === 'ped' && Math.random() < .3; h.fall = Math.random() < .5 ? 1 : -1; G.people.push(h); return h;
}
const LOOK = {
  hero: { skin: '#d9a577', hair: '#1d1614', shirt: '#19b5a5', pants: '#f3ead6', shoe: '#a34a28', sleeve: false }, cop: { skin: '#d9a577', hair: '#1d1614', shirt: '#8fb8de', pants: '#25365a', shoe: '#15181f', hat: '#25365a' }, tac: { skin: '#a9714b', hair: '#111', shirt: '#2b3342', pants: '#1d232e', shoe: '#111', hat: '#1d232e', sleeve: true }, crew: { skin: '#e8b48c', hair: '#4a2c1a', shirt: '#c22f3d', pants: '#22242c', shoe: '#f7f7f2', sleeve: true }, vance: { skin: '#7a4a30', hair: '#1d1614', shirt: '#ff8fab', pants: '#f7f7f2', shoe: '#fff', sleeve: true }, boss: { skin: '#f1c9a5', hair: '#6b6b70', shirt: '#f7f7f2', pants: '#f7f7f2', shoe: '#7a3a22', sleeve: true }, reyes: { skin: '#a9714b', hair: '#1d1614', shirt: '#ffd166', pants: '#b8336a', shoe: '#222', long: true }, odom: { skin: '#e8b48c', hair: '#e8e4da', shirt: '#2f6f9f', pants: '#c9a877', shoe: '#7a5a3a', hat: '#f7f3e8' }
};
function drawPerson(h, dt) {
  if (h.car && (!VT[h.car.type].open || h.car.gone)) return; if (HU.ready && drawHuman(h, dt)) return;
  const c = h.car, L = h.look; let base = HM, seat = false;
  if (c) { if (!VT[c.type].open || c.gone) return; const s = VT[c.type].seat, k = h.passenger && c.type !== 'bike' ? -1 : 1; seat = true; HM.multiplyMatrices(c.mat, local(HM2, s[0] * k, s[1] - .02, s[2] - (h.passenger && k > 0 ? .4 : 0))); }
  else {
    const s = h.scale; HM.compose(HP.set(h.x, h.y, h.z), HQ.setFromEuler(HE.set(0, h.yaw, 0)), ONE.clone().multiplyScalar(s));
    if (h.lie) HM.multiply(local(HM2, 0, .16 * h.lie, 0, -h.lie * Math.PI / 2, 0, 0)).multiply(local(HM2, 0, -.05 * h.lie, 0));
    if (h.swim) HM.multiply(local(HM2, 0, -.55, 0, .5 + h.spd * .1));
  }
  const m = HM3, W2 = HM2, w = Math.sin(h.ph), run = clamp(h.spd / 6, 0, 1), amp = h.lie ? .1 : clamp(h.spd * .28, 0, .95), bob = seat || h.lie ? 0 : Math.abs(Math.cos(h.ph)) * .045 * Math.min(1, h.spd), hipY = seat ? .45 : .9 - bob, lean = seat ? (c.type === 'bike' ? .45 : -.08) : run * .16 + (h.melee > 0 ? .15 : 0), air = !c && !h.swim && h.air;
  const put = (pool, col, ...mm) => { m.copy(base); for (const q of mm) m.multiply(q); pool.add(m, col); };
  const root = local(new T.Matrix4(), 0, hipY, 0), chest = local(new T.Matrix4(), 0, .04, 0, lean, h.aimT > 0 ? .25 : -w * amp * .12);
  put(P.hips, L.pants, root); put(P.torso, L.shirt, root, chest); const neck = local(new T.Matrix4(), 0, .56, 0, -lean * .7 + (h.aimT > 0 ? -h.aim * .5 : 0), h.aimT > 0 ? -.25 : 0); put(P.head, L.skin, root, chest, neck); put(L.hat ? P.hat : L.long ? P.longhair : P.hair, L.hat || L.hair, root, chest, neck);
  for (const s of [1, -1]) {
    const sw = w * s; let hp = -sw * amp, kn = Math.max(0, -Math.cos(h.ph) * s) * amp * 1.25 + run * .15; if (seat) { hp = c.type === 'bike' ? -1.05 : -1.45; kn = c.type === 'bike' ? 1.5 : 1.35; } if (air) { hp = s > 0 ? -.7 : .1; kn = .9; }
    const T1 = local(new T.Matrix4(), s * .092, -.06, 0, hp, 0, seat ? s * .14 : 0), T2 = local(new T.Matrix4(), 0, -.42, 0, kn); put(P.thigh, L.pants, root, T1); put(P.shin, L.shorts ? L.skin : L.pants, root, T1, T2); put(P.shoe, L.shoe, root, T1, T2);
    let sh = sw * amp * 1.05, el = -.25 - run * 1.1, out = s * .1; if (seat) { sh = -.95; el = -.35; out = s * .05; } if (air) { sh = -.6; out = s * .7; } if (h.st === 'hands') { sh = -2.7; el = -.3; } if (h.lie) { sh = s * .4; out = s * .8; el = -.4; }
    if (!seat && h.aimT > 0) { if (s < 0) { sh = -1.5 - h.aim - lean; el = -.05; out = .22; } else if (h.wpn && WPN[h.wpn].long) { sh = -1.25 - h.aim; el = -.5; out = -.75; } } if (h.melee > 0 && s === (h.jab ? 1 : -1)) { const q = Math.sin(clamp(h.melee / .3, 0, 1) * Math.PI); sh = lerp(sh, -1.6, q); el = lerp(-1.6, 0, q); }
    if (h.swim) { sh = -1.6 + Math.sin(h.ph + (s > 0 ? 0 : Math.PI)) * 1.3; el = -.3; }
    const A1 = local(new T.Matrix4(), s * .235, .49, 0, sh, 0, out), A2 = local(new T.Matrix4(), 0, -.27, 0, el); put(P.uarm, L.shirt, root, chest, A1); put(P.farm, L.sleeve ? L.shirt : L.skin, root, chest, A1, A2);
    if (s < 0 && h.wpn && h.wpn !== 'fist' && !seat && !h.lie && h.st !== 'hands') put(WPN[h.wpn].long ? P.long : P.gun, '#ffffff', root, chest, A1, A2, local(new T.Matrix4(), 0, -.3, 0, Math.PI / 2));
  }
}

/* ---------- Vehicles ---------- */
let carId = 1;
function makeCar(type, x, z, yaw, o = {}) {
  const t = VT[type], c = Object.assign({ id: carId++, type, t, x, z, y: t.boat ? WATER_Y : ground(x, z) || 0, yaw, vx: 0, vz: 0, vy: 0, vf: 0, spin: 0, steer: 0, thr: 0, hb: false, hp: t.hp, col: pick(t.cols), roll: 0, pitch: 0, wheel: 0, ai: null, driver: null, mat: new T.Matrix4(), air: 0, siren: false, stuck: 0 }, o);
  c.color = new T.Color(c.col); c.max = c.hp; G.cars.push(c); return c;
}
function stepCar(c, dt) {
  const t = c.t, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw); let vf = c.vx * fx + c.vz * fz, vl = c.vx * fz - c.vz * fx;
  if (!c.driver && Math.abs(vf) + Math.abs(vl) + Math.abs(c.spin) < .02 && !c.vy && !c.sink && c.hp > 0) { c.vx = c.vz = 0; c.vf = 0; return; }
  const g0 = t.boat ? null : ground(c.x, c.z, c.y), air = !t.boat && (g0 === null || c.y > g0 + .3), thr = c.hp <= 0 ? 0 : c.thr, boost = c.boost || 1;
  if (c.sink) { c.sink += dt; c.vx *= 1 - dt * 2; c.vz *= 1 - dt * 2; c.y -= dt * .9; c.pitch = damp(c.pitch, .35, 1, dt); c.x += c.vx * dt; c.z += c.vz * dt; if (c.sink > 4) c.gone = true; return; }
  if (!air) {
    if (thr > 0) vf += vf < -.5 ? 22 * thr * dt : t.acc * boost * thr * Math.max(0, 1 - vf / (t.top * boost)) * (vf < 8 ? 1 : 1.25) * dt; else if (thr < 0) vf += vf > .5 ? (t.boat ? 9 : 21) * thr * dt : t.acc * .7 * thr * Math.max(0, 1 + vf / 11) * dt;
    if (c.hb) vf -= Math.sign(vf) * Math.min(Math.abs(vf), 9 * dt); if (!thr) vf -= Math.sign(vf) * Math.min(Math.abs(vf), (t.boat ? 1.5 : 2.4) * dt); vf *= 1 - .02 * dt;
    const off = !t.boat && !onRoad(c.x, c.z, 1.5) && !inBridge(c.x, c.z) && ground(c.x, c.z) !== null; if (off && Math.abs(vf) > 17) vf *= 1 - .45 * dt;
    const grip = t.grip * (c.hb ? .22 : 1) * (off ? .7 : 1), keep = Math.exp(-grip * dt), lost = Math.abs(vl) * (1 - keep); vl *= keep; vf += Math.sign(vf) * lost * .32;
    const lat = t.boat ? 13 : c.hb ? 24 : t.bike ? 10.5 : 9 + t.grip * 1.4, st = c.steer * .62 / (1 + Math.abs(vf) * .03), yr = clamp(vf * Math.tan(st) / (t.wb * 2 || 2.6), -lat / Math.max(1, Math.abs(vf)), lat / Math.max(1, Math.abs(vf)));
    c.yr = damp(c.yr || 0, yr * (t.boat ? clamp(Math.abs(vf) / 6, 0, 1) : 1), t.bike ? 7 : 14, dt); c.yaw += (c.yr + c.spin) * dt; c.spin *= Math.exp(-4 * dt); c.slip = Math.abs(vl);
    c.vx = fx * vf + fz * vl; c.vz = fz * vf - fx * vl;
  } else { c.yaw += c.spin * dt; c.slip = 0; }
  c.vf = vf; const px = c.x, pz = c.z; c.x += c.vx * dt; c.z += c.vz * dt;
  /* Height: boats float, cars follow the ground or fly off it */
  if (t.boat) {
    if (ground(c.x, c.z, WATER_Y) !== null) { c.x = px; c.z = pz; const s = hyp(c.vx, c.vz); c.vx *= -.35; c.vz *= -.35; if (s > 6) { hurtCar(c, s * 1.2); sfx('crash', c, s / 20); } }
    c.y = WATER_Y + Math.sin(G.time * 1.7 + c.id) * .08 - .1; c.pitch = damp(c.pitch, -clamp(vf / 30, 0, 1) * .13 + Math.sin(G.time * 1.3) * .02, 3, dt); if (Math.abs(vf) > 5 && Math.random() < .7) for (const s of [-1, 1]) puff(c.x - fx * 3.4 + fz * s, WATER_Y + .15, c.z - fz * 3.4 - fx * s, 'spray');
  } else {
    let g = ground(c.x, c.z, c.y); if (g !== null && g - c.y > .85) { c.x = px; c.z = pz; c.vx *= -.3; c.vz *= -.3; g = ground(c.x, c.z, c.y); }
    if (g === null) { c.vy -= 20 * dt; c.y += c.vy * dt; if (c.y < WATER_Y + .1) { c.sink = .01; c.vy = 0; for (let k = 0; k < 24; k++) puff(c.x + rand(-2, 2), WATER_Y + .3, c.z + rand(-2, 2), 'spray'); sfx('splash', c); } }
    else if (c.y > g + .12 && (air || c.vy > 1.2)) { c.vy -= 20 * dt; c.y += c.vy * dt; c.air += dt; if (c.y <= g) { c.y = g; if (c.vy < -7) { hurtCar(c, (-c.vy - 6) * 2); sfx('crash', c, .4); } if (c.driver === G.player && c.air > .55) landed(c); c.vy = 0; c.air = 0; } }
    else { const rate = (g - c.y) / dt; c.vy = Math.abs(rate) < 25 && rate > 1.2 ? Math.min(rate, 11) : 0; c.y = g > c.y ? damp(c.y, g, 45, dt) : g < c.y - .2 ? c.y : damp(c.y, g, 25, dt); if (c.air) c.air = 0; }
    const f = ground(c.x + fx * t.len * .35, c.z + fz * t.len * .35, c.y), b = ground(c.x - fx * t.len * .35, c.z - fz * t.len * .35, c.y); c.pitch = damp(c.pitch, c.air > .05 ? clamp(-c.vy * .03, -.3, .4) : f === null || b === null ? 0 : -Math.atan2(clamp(f - b, -2.5, 2.5), t.len * .7), 11, dt);
  }
  c.roll = damp(c.roll, t.bike ? -clamp(Math.atan((c.yr || 0) * vf / 9.8) * .72, -.5, .5) : t.boat ? -(c.yr || 0) * .16 : (c.yr || 0) * clamp(vf * .006, -.09, .09), t.bike ? 6 : 8, dt); c.wheel += vf * dt / (t.wr || 1);
  /* Buildings and trunks */
  const r = t.wid * .52, o = t.len / 2 - r; for (const s of t.bike ? [0] : [1, -1]) {
    const q = { x: c.x + fx * o * s, z: c.z + fz * o * s }, qx = q.x, qz = q.z; collide(q, r, c.y, (nx, nz) => {
      const vn = c.vx * nx + c.vz * nz; if (vn < 0) { c.vx -= nx * vn * 1.25; c.vz -= nz * vn * 1.25; c.spin += s * (nx * fz - nz * fx) * Math.min(-vn, 12) * .13; if (vn < -5) { hurtCar(c, (-vn - 4) * 1.5); sfx('crash', c, -vn / 18); sparks(q.x - nx * r, c.y + .6, q.z - nz * r, 6); if (c.driver === G.player) { shake(-vn * .025); if (t.bike && vn < -13) thrown(c); } } }
    }); c.x += q.x - qx; c.z += q.z - qz;
  }
  if (Math.abs(vf) > 5) for (const l of W.lamps) if (!l.down && Math.abs(l.x - c.x) < 3 && Math.abs(l.z - c.z) < 3 && dist(l, c) < 1.6) { l.down = true; const mt = M4(l.x, l.y + .1, l.z, 0, c.yaw).multiply(M4(0, 0, 0, 1.5)); W.lampMesh.setMatrixAt(l.k, mt); W.lampMesh.instanceMatrix.needsUpdate = true; const z = new T.Matrix4().makeScale(0, 0, 0); W.poolMesh.setMatrixAt(l.k, z); W.bulbMesh.setMatrixAt(l.k, z); W.poolMesh.instanceMatrix.needsUpdate = W.bulbMesh.instanceMatrix.needsUpdate = true; c.vx *= .85; c.vz *= .85; sparks(l.x, l.y + 1, l.z, 8); sfx('crash', c, .4); hurtCar(c, 3); }
  if (!t.boat && !air && (c.slip > 4.5 || c.hb && Math.abs(vf) > 7) && !t.bike) { skid(c); if (Math.random() < .35) puff(c.x - fx * o, c.y + .2, c.z - fz * o, 'tyre'); } else c.sk = null;
}
function carPairs() {
  const A = G.cars; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) {
    const a = A[i], b = A[j], dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 60 || Math.abs(a.y - b.y) > 1.8) continue;
    const ra = a.t.wid * .52, rb = b.t.wid * .52, oa = a.t.len / 2 - ra, ob = b.t.len / 2 - rb;
    for (const s of [1, 0, -1]) for (const q of [1, 0, -1]) {
      const ax = Math.sin(a.yaw) * oa * s, az = Math.cos(a.yaw) * oa * s, bx = Math.sin(b.yaw) * ob * q, bz = Math.cos(b.yaw) * ob * q; let nx = b.x + bx - a.x - ax, nz = b.z + bz - a.z - az; const d = hyp(nx, nz) || .01, pen = ra + rb - d; if (pen <= 0) continue; nx /= d; nz /= d;
      const ma = b.t.mass / (a.t.mass + b.t.mass), mb = 1 - ma; a.x -= nx * pen * ma; a.z -= nz * pen * ma; b.x += nx * pen * mb; b.z += nz * pen * mb;
      const v = (b.vx - a.vx) * nx + (b.vz - a.vz) * nz; if (v < 0) {
        const im = -v * 1.25; a.vx -= nx * im * ma; a.vz -= nz * im * ma; b.vx += nx * im * mb; b.vz += nz * im * mb; a.spin = clamp(a.spin - (az * nx - ax * nz) * im * ma * .16, -4, 4); b.spin = clamp(b.spin + (bz * nx - bx * nz) * im * mb * .16, -4, 4); a.wake = b.wake = 2;
        if (v < -4.5) { const f = -v - 3.5; hurtCar(a, f * 1.6 * ma * 1.5, b.driver); hurtCar(b, f * 1.6 * mb * 1.5, a.driver); sfx('crash', a, f / 14); sparks((a.x + b.x) / 2, a.y + .7, (a.z + b.z) / 2, 5); const pl = G.player; if (a.driver === pl || b.driver === pl) { shake(f * .02); const o = a.driver === pl ? b : a; if (o.t.police && o.driver && f > 2) addHeat(6); if (o.ai && o.ai.kind === 'traffic' && f > 3) { o.ai.mad = 6; if (Math.random() < .3) say(pick(['Arre bhaiya, dekh ke chalo!', 'Andhe ho kya? Nayi gaadi hai!', 'Horn OK please, brain not OK!', 'Bill kaun bharega iska?'])); } } }
      }
    }
  }
}
function drawCar(c) {
  const t = c.t, p = P.car[c.type]; c.mat.compose(HP.set(c.x, c.y, c.z), HQ.setFromEuler(HE.set(c.pitch, c.yaw, c.roll)), ONE); if (c.gone) return; const burnt = c.hp <= -900;
  p[0].add(c.mat, burnt ? C('#1b1a1a') : c.color); p[1].add(c.mat); if (!burnt) p[2].add(c.mat);
  if (!t.boat) for (const f of [1, -1]) for (const s of t.bike || t.tri && f > 0 ? [0] : [1, -1]) { HM.compose(HP.set(s * (t.wid / 2 - .13), t.wr, f * t.wb), HQ.setFromEuler(HE.set(c.wheel, f > 0 ? c.steer * .5 : 0, 0)), ONE.clone().set(t.bike ? .17 : t.tri ? .24 : .36, t.wr, t.wr)); HM.premultiply(c.mat); (t.bike ? P.spoke : P.wheel).add(HM); }
  if (!t.boat && !burnt && hyp(c.x - G.cam.x, c.z - G.cam.z) < 75) { const pl = (pool, x, y, z, ry = 0) => { HM.multiplyMatrices(c.mat, local(HM2, x, y, z, 0, ry, 0)); pool.add(HM); }, k = P.plate[t.taxi ? 5 : c.id % 5], L2 = t.len / 2; if (t.bike) pl(k, 0, .59, -1.032, Math.PI); else { pl(k, 0, t.tri ? .5 : .56, -L2 - (t.len > 7 ? .13 : t.tri ? .06 : .1), Math.PI); if (!t.tri) pl(k, 0, t.len > 7 ? .63 : .45, L2 + (t.len > 7 ? .14 : .1)); } const D = P.decal; if (c.type === 'truck') { pl(D.truckR, 0, 2.12, -L2 + .015, Math.PI); for (const g of [-1, 1]) pl(D.truckS, g * (t.wid / 2 + .08), 1.98, -1.05, g * Math.PI / 2); } else if (c.type === 'taxi') pl(D.taxi, 0, 1.45, -L2 - .03, Math.PI); else if (c.type === 'toto') pl(D.toto, 0, .86, -L2 - .012, Math.PI); else if (c.type === 'bus') for (const g of [-1, 1]) pl(D.bus, g * (t.wid / 2 + .03), 1.02, 0, g * Math.PI / 2); }
  if (t.siren && !burnt) for (const s of [1, -1]) { const on = c.siren && Math.floor(G.time * 7 + (s > 0 ? 0 : 1)) % 2; HM.multiplyMatrices(c.mat, local(HM2, s * .3, t.siren, -.45)); P.siren.add(HM, on ? _a.set(s > 0 ? '#ff2a3a' : '#2f6dff').multiplyScalar(1.8) : C(s > 0 ? '#5b1c22' : '#1c2c5b')); if (on) { HM.copy(c.mat); P.glow.add(HM, _a.set(s > 0 ? '#ff2a3a' : '#2f6dff').multiplyScalar(.35 + G.night)); } }
  if (G.night > .1 && c.driver && !burnt && !(c.driver === G.player && qual > 0)) P.beam.add(c.mat);
}
function hurtCar(c, d, by) {
  if (c.hp <= 0 || c.proof || d <= 0) return; if (c.driver === G.player) d *= .55; c.hp -= d; if (by) c.hitBy = by; if (c.hp <= 0) { c.hp = 0; c.fuse = c.driver === G.player ? 3.5 : 1.6; if (c.driver === G.player) say('Engine mein aag lag gayi! Get out!', 2.5); }
}
function explode(x, y, z, by, size = 1) {
  for (let k = 0; k < 34; k++) puff(x + rand(-1, 1), y + rand(.3, 1.6), z + rand(-1, 1), k % 3 ? 'fire' : 'smoke'); sparks(x, y + 1, z, 26); sfx('boom', { x, z }); shake(clamp(1.2 - hyp(x - G.player.x, z - G.player.z) / 45, 0, .8)); G.flash = { x, z, t: .25 };
  for (const h of G.people) { const d = hyp(h.x - x, h.z - z); if (d < 7 * size && !h.car) { hurt(h, (1 - d / 8) * 130, by); knock(h, (h.x - x) / d * 7, (h.z - z) / d * 7); } } for (const c of G.cars) { const d = hyp(c.x - x, c.z - z); if (d > .5 && d < 7.5 * size) { hurtCar(c, (1 - d / 9) * 130, by); c.vx += (c.x - x) / d * 6 / c.t.mass; c.vz += (c.z - z) / d * 6 / c.t.mass; c.spin += rand(-2, 2); } } scare(x, z, 45);
}

/* ---------- Particles, skid marks, tracers ---------- */
const FX = { n: 700, i: 0, p: [], tr: [] };
const KIND = { // colour, size, growth, life, rise, alpha, spread
  smoke: ['#4a4650', 1.1, 1.8, 1.6, 1.8, .5, .5], fire: ['#ff9a3c', 1.4, .8, .55, 2.6, .95, 2.4], tyre: ['#d9d4d0', .6, 1.6, .8, .5, .28, .4], spray: ['#dff6f5', .5, 1, .6, 1.8, .55, 1], spark: ['#ffd98a', .14, 0, .4, 2, 1, 5], dust: ['#d8c9a8', .4, 1, .5, .6, .4, .8], muzzle: ['#ffe08a', .55, .3, .06, 0, 1, 0], paan: ['#a5201a', .07, .05, .3, .2, .9, .2], drop: ['#dfe9ee', .07, .12, .16, .5, .5, .3], hit: ['#ffc9a8', .16, .35, .22, .4, .55, .6]
};
function buildParticles(scene) {
  const g = new T.BufferGeometry(), n = FX.n; for (const [k, s] of [['position', 3], ['color', 4], ['size', 1]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(n * s), s)); for (let k = 0; k < n; k++) FX.p.push({ t: 9, l: 1 });
  FX.m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 700 } }, vertexShader: 'attribute vec4 color;attribute float size;uniform float h;varying vec4 c;void main(){c=color;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=size*h/-p.z;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=c.a*smoothstep(1.,.2,d);if(a<.01)discard;gl_FragColor=vec4(c.rgb,a);\n#include <colorspace_fragment>\n}' })); FX.m.frustumCulled = false; scene.add(FX.m);
  const sg = new T.BufferGeometry(); FX.sk = new Float32Array(500 * 18); sg.setAttribute('position', new T.BufferAttribute(FX.sk, 3)); FX.skm = new T.Mesh(sg, new T.MeshBasicMaterial({ color: 0x15161a, transparent: true, opacity: .42, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); FX.skm.frustumCulled = false; scene.add(FX.skm); FX.ski = 0;
  const lg = new T.BufferGeometry(); FX.la = new Float32Array(40 * 6); lg.setAttribute('position', new T.BufferAttribute(FX.la, 3)); FX.lm = new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0xffe9a8, transparent: true, opacity: .8 })); FX.lm.frustumCulled = false; scene.add(FX.lm);
}
function puff(x, y, z, kind) { const K = KIND[kind], p = FX.p[FX.i = (FX.i + 1) % FX.n]; p.x = x; p.y = y; p.z = z; p.K = K; p.c = C(K[0]); p.t = 0; p.l = K[3] * rand(.7, 1.3); p.vx = rand(-1, 1) * K[6]; p.vz = rand(-1, 1) * K[6]; p.vy = K[4] * rand(.5, 1.3); p.g = kind === 'spark' || kind === 'spray' ? 9 : 0; }
const sparks = (x, y, z, n) => { for (let k = 0; k < n; k++) puff(x, y, z, 'spark'); };
function skid(c) {
  const t = c.t, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), now = [1, -1].map(s => [c.x - fx * t.wb + fz * s * (t.wid / 2 - .15), c.z - fz * t.wb - fx * s * (t.wid / 2 - .15)]);
  if (c.sk && hyp(c.sk[0][0] - now[0][0], c.sk[0][1] - now[0][1]) < .6) return; if (c.sk) for (const s of [0, 1]) { const a = c.sk[s], b = now[s], dx = b[0] - a[0], dz = b[1] - a[1], l = hyp(dx, dz) || 1, nx = -dz / l * .12, nz = dx / l * .12, y = c.y + .03; FX.sk.set([a[0] + nx, y, a[1] + nz, a[0] - nx, y, a[1] - nz, b[0] + nx, y, b[1] + nz, b[0] + nx, y, b[1] + nz, a[0] - nx, y, a[1] - nz, b[0] - nx, y, b[1] - nz], FX.ski * 18); FX.ski = (FX.ski + 1) % 500; FX.skd = true; } c.sk = now;
}
function stepFx(dt) {
  const A = FX.m.geometry.attributes, P2 = A.position.array, Q = A.color.array, S = A.size.array; for (let k = 0; k < FX.n; k++) { const p = FX.p[k]; if (p.t >= p.l) { S[k] = 0; Q[k * 4 + 3] = 0; continue; } p.t += dt; const u = Math.min(1, p.t / p.l); p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; P2[k * 3] = p.x; P2[k * 3 + 1] = p.y; P2[k * 3 + 2] = p.z; Q[k * 4] = p.c.r; Q[k * 4 + 1] = p.c.g; Q[k * 4 + 2] = p.c.b; Q[k * 4 + 3] = p.K[5] * (1 - u); S[k] = p.K[1] + p.K[2] * u; }
  A.position.needsUpdate = A.color.needsUpdate = A.size.needsUpdate = true; if (FX.skd) { FX.skm.geometry.attributes.position.needsUpdate = true; FX.skd = false; }
  FX.la.fill(0); FX.tr = FX.tr.filter(t => (t.t -= dt) > 0).slice(-40); FX.tr.forEach((t, k) => FX.la.set(t.p, k * 6)); FX.lm.geometry.attributes.position.needsUpdate = true;
}
const shake = v => { if (!matchMedia('(prefers-reduced-motion:reduce)').matches) G.cam.shake = Math.min(1, G.cam.shake + v); };
