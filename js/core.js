const RDK = !!KNP; // the real map keeps its own save
/* Kanpur - core: maths, saving, input */
const T = THREE, TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const hyp = (x, z) => Math.sqrt(x * x + z * z);
const dist = (a, b) => hyp(a.x - b.x, a.z - b.z);
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const $ = id => document.getElementById(id);
const inr = n => '₹' + (Math.round(n) * 10).toLocaleString('en-IN');
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('kanpuriya:' + (RDK ? 'r:' : '') + k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('kanpuriya:' + (RDK ? 'r:' : '') + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { try { localStorage.removeItem('kanpuriya:' + (RDK ? 'r:' : '') + k); } catch (e) { } }
};

/* ---------- Input: keyboard, mouse, touch and gamepad feed one state ---------- */
const input = { keys: {}, hits: {}, mx: 0, my: 0, look: { x: 0, y: 0 }, fire: false, aim: false, touch: false, stick: { x: 0, y: 0 }, held: {}, pad: null, padPrev: [] };
const hit = k => { const v = input.hits[k]; input.hits[k] = false; return !!v; };
const press = k => { input.hits[k] = true; };
const GAME_KEYS = ['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
addEventListener('keydown', e => {
  if (e.target.matches && e.target.matches('input,select')) return;
  if (GAME_KEYS.includes(e.code) && G.mode === 'play') e.preventDefault();
  if (!e.repeat) press(e.code); input.keys[e.code] = true;
});
addEventListener('keyup', e => { input.keys[e.code] = false; });
addEventListener('blur', () => { input.keys = {}; input.fire = input.aim = false; });
function readInput() {
  const k = input.keys; let x = 0, y = 0;
  if (k.KeyA || k.ArrowLeft) x--; if (k.KeyD || k.ArrowRight) x++;
  if (k.KeyW || k.ArrowUp) y++; if (k.KeyS || k.ArrowDown) y--;
  x += input.stick.x; y += input.stick.y;
  const s = { x, y, sprint: k.ShiftLeft || k.ShiftRight || input.held.run, brake: k.Space || input.held.jump, fire: input.fire || k.ControlLeft || input.held.fire, aim: input.aim || input.held.aim };
  const p = navigator.getGamepads && [...navigator.getGamepads()].find(q => q && q.mapping === 'standard');
  if (p) {
    const dz = v => Math.abs(v) < .15 ? 0 : v, b = i => p.buttons[i] && p.buttons[i].value > .3, veh = G.player && G.player.car;
    s.x += dz(p.axes[0]); s.y -= veh ? 0 : dz(p.axes[1]);
    if (veh) s.y += p.buttons[7].value - p.buttons[6].value; else { s.fire = s.fire || b(7); s.aim = s.aim || b(6); }
    s.sprint = s.sprint || b(0); s.brake = s.brake || (veh ? b(0) : b(2)); if (veh) s.fire = s.fire || b(5);
    input.look.x += dz(p.axes[2]) * 14; input.look.y += dz(p.axes[3]) * 9;
    [[3, 'KeyF'], [1, 'KeyE'], [14, 'KeyQ'], [15, 'KeyX'], [12, 'KeyR'], [8, 'KeyM'], [9, 'Escape'], [2, 'Space'], [10, 'KeyH']].forEach(([i, c]) => { const v = b(i); if (v && !input.padPrev[i]) press(c); input.padPrev[i] = v; });
  }
  s.x = clamp(s.x, -1, 1); s.y = clamp(s.y, -1, 1); return s;
}

/* Shared game state */
const G = {
  mode: 'menu', time: 0, hour: 18.6, day: 1, dt: 0, cars: [], people: [], pickups: [], player: null, money: 0, heat: 0, seen: -99,
  cam: { yaw: 2.4, pitch: .22, dist: 5, idle: 9, x: 0, y: 0, z: 0, shake: 0 },
  set: Object.assign({ quality: 'auto', music: 60, sfx: 70, sens: 50, invert: false }, store.get('settings') || {}),
  prog: null
};
const newProgress = () => ({ done: [], tapes: [], owned: [], jumps: [], money: 60, weapons: { fist: 1 }, stats: { cars: 0, dist: 0, arrests: 0, ko: 0, fares: 0, time: 0, bestRace: 0 }, day: 1, hour: 18.6 });
