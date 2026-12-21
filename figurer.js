// The figures. Each one is a list of blocks, a box the camera must fit, and a move() that brings it to life.
// move(o, c) may change o (position, size, turn, tone, label) every frame. c holds:
//   t time, calm time that stands still for three seconds after a tap, gx/gy where the visitor points (-1 to 1), poke seconds since the last tap, hop a 0-1-0 jump after a tap, v values set by the page
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const b = (x, y, z, w, h, d, tone, more) => ({ x, y, z, w, h, d, tone, rx: 0, ry: 0, rz: 0, ...more });
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const ring = (out, n, r, y, h, d, tone, more, cx = 0, cz = 0) => { for (let k = 0; k < n; k++) { const a = k / n * TAU; out.push(b(cx + Math.sin(a) * r, y, cz + Math.cos(a) * r, 2 * r * Math.tan(Math.PI / n) + .03, h, d, tone, { ry: a, ...more })); } };
const shell = (out, cx, cy, cz, nx, ny, nz, s, tone, more) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) { if (i && j && k && i < nx - 1 && j < ny - 1 && k < nz - 1) continue; const t = typeof tone === 'function' ? tone(i, j, k) : tone; if (t) out.push(b(cx + (i - (nx - 1) / 2) * s, cy + (j - (ny - 1) / 2) * s, cz + (k - (nz - 1) / 2) * s, s * .97, s * .97, s * .97, t, more)); } };
// A small person: legs, body, head
const person = (out, x, z, tone, ry = 0, id = 0) => { out.push(b(x, 1.15, z, .8, 1.5, .55, tone, { ry, part: 'who', id }), b(x, 2.35, z, .72, .72, .68, 'skin', { ry, part: 'who', id }), b(x, 2.78, z, .78, .22, .74, id % 3 ? 'dark' : 'wood', { ry, part: 'who', id })); };

// ---------- One page with the numbers on it ----------
export function page() {
  const o = [];
  for (let i = 0; i < 10; i++) for (let j = 0; j < 12; j++) o.push(b((i - 4.5) * .9, .5 + j * .9, 0, .88, .88, .3, 'white'));
  for (let i = 0; i < 6; i++) o.push(b(-3.15 + i * .9, 9.5, .28, .9, .62, .3, 'yellow'));
  for (let i = 0; i < 4; i++) o.push(b(-3.15 + i * .9, 8.55, .24, .9, .26, .22, 'grey'));
  [1.9, 2, 1.9, 2, 1.95, 2].forEach((n, i) => { const x = -3.1 + i * 1.24, r = [.5, .7, 1.3, 2.2, 3.1, 4.1][i];
    for (let k = 0; k < 3; k++) o.push(b(x, 1.2 + (k + .5) * n / 3, .75, .95, n / 3 - .03, 1.2, 'pale'));
    for (let k = 0; k < 4; k++) o.push(b(x, 1.2 + n + (k + .5) * r / 4, .75, .95, r / 4 - .03, 1.2, 'green', { part: 'grow', base: 1.2 + n, k, r, i })); });
  o.push(b(0, 1.08, .75, 7.7, .16, 1.5, 'dark'));
  return { blocks: o, box: [-4.6, 0, -1, 4.6, 10.9, 1.6], yaw: .55, pitch: .16, move(q, c) { if (q.part === 'grow') { const g = clamp((c.poke - q.i * .09) * 1.6) * (1 + Math.sin(c.t * 1.4 - q.i * .7) * .05), r = q.r * ease(Math.min(1, g)) * Math.max(1, g); q.h = r / 4 - .03; q.y = q.base + (q.k + .5) * r / 4; } } };
}

// ---------- Sitefellow: a house goes up phase by phase, with the timeline in front ----------
export function house() {
  const o = [], phase = (p, ...a) => { const q = b(...a); q.phase = p; q.at = rnd(); o.push(q); };
  for (let i = 0; i < 9; i++) for (let k = 0; k < 7; k++) phase(0, i - 4, .2, k - 3, .97, .4, .97, 'grey');
  for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) for (let k = 0; k < 7; k++) {
    if (i && k && i < 8 && k < 6) continue;
    if (k === 6 && i === 4 && j < 3) continue; const win = j > 0 && j < 3 && ((k === 6 && (i === 1 || i === 2 || i === 6 || i === 7)) || ((i === 0 || i === 8) && (k === 2 || k === 4)));
    phase(win ? 3 : 1, i - 4, .9 + j, k - 3, win ? .7 : .97, .97, win ? .7 : .97, win ? 'yellow' : 'white');
  }
  for (let j = 0; j < 4; j++) for (const s of [-1, 1]) for (let i = 0; i < 10; i++) phase(2, i - 4.5, 4.75 + j * .78, s * (3.7 - j * 1.02), .97, .3, 1.34, 'green', { rx: s * .66 });
  phase(2, 2.6, 7.6, -1.2, .9, 2.2, .9, 'dark'); phase(3, 0, 1.9, 3.05, .95, 2.8, .3, 'dark');
  ['Dig', 'Walls', 'Roof', 'Keys'].forEach((l, i) => o.push(b(-3.75 + i * 2.5, .3, 6, 2.4, .6, 1, 'white', { part: 'bar', id: i })));
  o.push(b(0, .9, 6, .16, 1.8, 1.2, 'yellow', { part: 'now' }));
  return { blocks: o, box: [-5, 0, -3.6, 5, 8.2, 6.4], yaw: .55, pitch: .3, move(q, c) {
    const T0 = (c.t * .42) % 6, T = Math.min(4, T0 < 5.6 ? T0 * 1.05 : (6 - T0) * 10);
    if (q.phase !== undefined) { const g = ease(clamp((T - q.phase - q.at * .7) * 3.4)); q.y += (1 - g) * 5; q.w *= g; q.h *= g; q.d *= g; }
    if (q.part === 'bar') q.tone = T >= q.id + 1 ? 'green' : T > q.id ? 'pale' : 'white';
    if (q.part === 'now') q.x = -5 + clamp(T / 4) * 10;
  } };
}

// ---------- CoffeeBuddies: a cup, and six taste notes that move ----------
export function cup(notes = true) {
  const o = [];
  ring(o, 18, 3.1, .25, .3, 1.5, 'white'); ring(o, 14, 1.9, .3, .3, 1.4, 'white');
  for (let j = 0; j < 6; j++) ring(o, 14, 1.75 + Math.sqrt(j) * .42, .75 + j * .62, .6, .42, j === 3 ? 'green' : 'white');
  ring(o, 12, 1.75, 4, .2, 1.4, 'wood'); ring(o, 6, .6, 4, .2, 1.3, 'wood');
  for (let k = 0; k < 7; k++) { const a = -1.5 + k * .5; o.push(b(2.75 + Math.cos(a) * 1.15, 2.5 + Math.sin(a) * 1.15, 0, .5, .66, .55, 'white', { rz: a })); }
  for (let k = 0; k < 15; k++) o.push(b(0, 0, 0, .45, .45, .45, 'grey', { part: 'steam', id: k }));
  if (notes) for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) o.push(b(-4 + i * 1.6, .5 + j * .5, 5.2, 1.15, .47, 1.15, 'pale', { part: 'note', i, j }));
  return { blocks: o, box: notes ? [-4.6, 0, -3, 4.6, 6.6, 5.8] : [-3.6, 0, -3, 4, 7, 3], yaw: .35, pitch: .34, move(q, c) {
    if (q.part === 'steam') { const p = (c.t * .22 + q.id / 15) % 1, s = Math.sin(p * Math.PI) * (.35 + p * .5) * (1 + c.hop); q.x = Math.sin(p * 7 + q.id * 2.1) * .7; q.z = Math.cos(p * 5 + q.id) * .6; q.y = 4.3 + p * 3.4; q.w = q.h = q.d = s; q.ry = p * 5; q.rx = p * 3; }
    if (q.part === 'note') { const v = 2.6 + Math.sin(q.i * 1.9 + c.t * .7) * 1.4 + (1 - Math.min(1, Math.abs(c.gx * 2.5 - (q.i - 2.5)))) * 1.6, g = clamp(v - q.j); q.h *= g; q.y = .24 + q.j * .5; q.w *= g > .02 ? 1 : 0; q.tone = v > 3.6 ? 'yellow' : 'green'; }
  } };
}

// ---------- Talons: the ball goes in. Every time ----------
export function hoop() {
  const o = [], S = 'ball';
  for (let i = -6; i <= 6; i++) for (let k = -3; k <= 4; k++) o.push(b(i, .1, k, .97, .2, .97, (i + k) % 2 ? 'wood' : 'paper'));
  for (let j = 0; j < 9; j++) o.push(b(5.4, .6 + j, -.5, .55, .97, .55, 'dark'));
  for (let k = 0; k < 3; k++) o.push(b(4.9 - k * .6, 9, -.5, .6, .4, .4, 'dark'));
  for (let j = 0; j < 5; j++) for (let k = 0; k < 7; k++) o.push(b(3.3, 7.4 + j * .8, -.5 + (k - 3) * .8, .3, .77, .77, (j === 1 || j === 3) && k > 1 && k < 5 || j === 2 && (k === 2 || k === 4) ? 'green' : 'white', { part: 'board' }));
  ring(o, 12, 1.05, 7.4, .22, .24, 'orange', {}, 1.9, -.5);
  for (let j = 0; j < 4; j++) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + j * .2, r = 1 - j * .13; o.push(b(1.9 + Math.sin(a) * r, 7.1 - j * .42, -.5 + Math.cos(a) * r, .1, .4, .1, 'white', { ry: a, part: 'net', j })); }
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) { const d = Math.hypot(i, j, k); if (d < 2.4 && d > 1.5) o.push(b(i * .4, j * .4, k * .4, .4, .4, .4, i === 0 || j === 0 ? 'dark' : 'orange', { part: S, ox: i * .4, oy: j * .4, oz: k * .4 })); }
  return { blocks: o, box: [-6, 0, -3, 6, 11.2, 3.6], yaw: .42, pitch: .2, move(q, c) {
    const T = (c.poke < 2.6 ? c.poke : c.t % 2.6) / 2.6; let x, y, z = -.5;
    if (T < .5) { const u = T / .5; x = -4.6 + u * 6.5; y = 2.2 + u * 5.2 + Math.sin(u * Math.PI) * 4.4; z = 2 - u * 2.5; }
    else if (T < .72) { const u = (T - .5) / .22; x = 1.9; y = 7.4 - 6.3 * u * u; }
    else { const u = (T - .72) / .28; x = 1.9 - u * 6.5; y = 1.1 + Math.abs(Math.sin(u * Math.PI * 2)) * 2 * (1 - u) + u * 1.1; z = -.5 + u * 2.5; }
    if (q.part === S) { const a = -T * 12; q.x = x + q.ox * Math.cos(a) - q.oy * Math.sin(a); q.y = y + q.ox * Math.sin(a) + q.oy * Math.cos(a); q.z = z + q.oz; q.rz = a; }
    if (q.part === 'net') { const s = T > .5 && T < .75 ? Math.sin((T - .5) * 4 * Math.PI) : 0; q.y -= s * q.j * .12; }
  } };
}

// ---------- Søsterstjerner: keys and a star ----------
export function keys() {
  const o = [];
  ['QWERTY', 'ASDFGH', 'ZXCVBN'].forEach((row, r) => [...row].forEach((l, i) => o.push(b(-4.1 + i * 1.55 + r * .3, .5 + (2 - r) * .55, (r - 1) * 1.55, 1.42, 1, 1.42, r === 1 && i === 1 ? 'yellow' : 'white', { rx: -1.15, label: l, part: 'key', id: r * 6 + i }))));
  for (let i = 0; i < 5; i++) o.push(b(-1.5 + i, .3, 3.1, .97, .5, .9, 'white', { rx: -1.15 }));
  // The star: rows of blocks, wide where a star is wide
  const star = ['.....#.....', '....###....', '....###....', '###########', '.#########.', '..#######..', '..#######..', '.####.####.', '.##.....##.'];
  star.forEach((row, j) => [...row].forEach((ch, i) => { if (ch === '#') for (const k of [0, 1]) o.push(b(0, 0, 0, .5, .5, .5, 'yellow', { part: 'star', ox: (i - 5) * .52, oy: (4 - j) * .52, oz: (k - .5) * .52 })); }));
  for (let i = 0; i < 9; i++) o.push(b(0, 0, 0, .3, .3, .3, i % 2 ? 'green' : 'red', { part: 'spark', id: i }));
  return { blocks: o, box: [-5.2, 0, -2.6, 5.2, 8.4, 3.8], yaw: .2, pitch: .36, move(q, c) {
    if (q.part === 'key') { const beat = Math.floor(c.t * 1.6), on = (beat * 7) % 18 === q.id, p = on ? Math.sin((c.t * 1.6 % 1) * Math.PI) : 0, w = c.poke < 1.4 ? Math.max(0, Math.sin((c.poke * 5 - q.id * .22))) : 0; q.y -= p * .35 - w * .7; if (p > .2) q.tone = 'green'; }
    if (q.part === 'star') { const a = Math.sin(c.t * .8) * .6 + c.gx * .5 + (c.poke < 1 ? ease(c.poke) * TAU : 0); q.x = q.ox * Math.cos(a) + q.oz * Math.sin(a); q.z = -1.2 + q.oz * Math.cos(a) - q.ox * Math.sin(a); q.y = 5.7 + q.oy + Math.sin(c.t * 1.3) * .2; q.ry = a; }
    if (q.part === 'spark') { const a = c.t * .9 + q.id / 9 * TAU; q.x = Math.sin(a) * 4.2; q.z = -1.2 + Math.cos(a) * 1.6; q.y = 5.7 + Math.sin(a * 2 + q.id) * 1.6; q.rx = q.ry = a * 2; }
  } };
}

// ---------- MAD TRUCK: a black postal van with a smoker in tow ----------
export function truck() {
  const o = [], V = { part: 'van' };
  // The van: a tall box with a hatch in the side, and a cab
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) for (let k = 0; k < 5; k++) {
    if (i && j && k && i < 7 && j < 5 && k < 4) continue;
    const hatch = k === 4 && i > 1 && i < 6 && j > 1 && j < 4; if (hatch) continue;
    o.push(b(-1.6 + i * .8, 1.5 + j * .8, (k - 2) * .8, .78, .78, .78, 'dark', V));
  }
  for (let j = 0; j < 4; j++) for (let k = 0; k < 5; k++) for (let i = 0; i < 2; i++) { if (i === 0 && k && k < 4 && j < 3) continue; const glass = j === 2 && (i === 1 || k === 0 || k === 4); if (i === 1 && j === 3) continue; o.push(b(4.8 + i * .8, 1.5 + j * .8, (k - 2) * .8, .78, .78, .78, glass ? 'pale' : 'dark', V)); }
  for (let i = 0; i < 4; i++) o.push(b(.4 + i * .8 - .4 + .4, 5, 2.5, .78, .14, 1.5, i % 2 ? 'yellow' : 'white', { ...V, rx: .35 }));
  o.push(b(1.2, 2.72, 2.05, 3.3, .16, .9, 'wood', V), b(1.2, 3.3, .4, 3.1, 1.5, .2, 'yellow', V));
  o.push(b(6, 1.7, 1.2, .2, .4, .5, 'yellow', V), b(6, 1.7, -1.2, .2, .4, .5, 'yellow', V));
  for (const x of [0, 4.9]) for (const z of [1.75, -1.75]) for (let k = 0; k < 8; k++) o.push(b(x, .85, z, .55, .5, .5, k % 2 ? 'grey' : 'dark', { part: 'wheel', cx: x, cy: .85, r: .55, a: k / 8 * TAU }));
  // The smoker: a barrel on two wheels, with a chimney
  for (let i = 0; i < 6; i++) for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; o.push(b(-7.3 + i * .72, 2.1 + Math.cos(a) * 1.05, Math.sin(a) * 1.05, .7, .3, .78, i === 0 || i === 5 ? 'dark' : 'grey', { ...V, rx: a })); }
  for (let j = 0; j < 5; j++) o.push(b(-6.9, 3.4 + j * .6, 0, .55, .58, .55, 'dark', V));
  o.push(b(-3.2, 1.35, 0, 1.6, .25, .25, 'dark', V));
  for (const z of [1.3, -1.3]) for (let k = 0; k < 8; k++) o.push(b(-5.4, .65, z, .42, .4, .4, k % 2 ? 'grey' : 'dark', { part: 'wheel', cx: -5.4, cy: .65, r: .4, a: k / 8 * TAU }));
  for (let k = 0; k < 18; k++) o.push(b(0, 0, 0, .5, .5, .5, 'grey', { part: 'smoke', id: k }));
  person(o, .4, .7, 'white', 0, 1); o.slice(-3).forEach(q => { q.y += 1.75; q.part = 'cook'; });
  return { blocks: o, box: [-7.8, 0, -2, 6.4, 7.6, 3], yaw: .38, pitch: .2, move(q, c) {
    if (q.part === 'van' || q.part === 'cook') q.y += Math.sin(c.t * 9 + q.x * .25) * .035 + c.hop * .9;
    if (q.part === 'cook') { q.x += (c.gx * .5 + .5) * 1.7; }
    if (q.part === 'wheel') { const a = q.a - c.t * 3; q.x = q.cx + Math.cos(a) * q.r; q.y = q.cy + Math.sin(a) * q.r; q.rz = a; }
    if (q.part === 'smoke') { const p = (c.t * .2 + q.id / 18) % 1, s = (.3 + p * .75) * Math.sin(Math.min(1, p * 5) * Math.PI / 2) * (1 - p) * 1.5; q.x = -6.9 - p * 1.6 + Math.sin(p * 9 + q.id) * .3; q.y = 6.4 + p * 2.6; q.z = Math.cos(p * 7 + q.id) * .3; q.w = q.h = q.d = s; q.rx = q.ry = p * 5; }
  } };
}

// ---------- The long table: a group that eats together ----------
export function table() {
  const o = [];
  for (let i = 0; i < 12; i++) for (let k = 0; k < 3; k++) o.push(b(-5.5 + i, 1.9, k - 1, .97, .22, .97, 'wood'));
  for (const x of [-5, 0, 5]) for (const z of [-1, 1]) o.push(b(x, .9, z, .25, 1.8, .25, 'dark'));
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    const x = -5 + i * 2; person(o, x, s * 2.5, ['green', 'white', 'yellow', 'pale', 'red', 'dark'][(i + (s > 0 ? 2 : 0)) % 6], s > 0 ? Math.PI : 0, i * 2 + (s > 0 ? 1 : 0));
    ring(o, 6, .28, 2.08, .08, .5, 'white', {}, x, s * .85); o.push(b(x, 2.24, s * .85, .34, .26, .34, i % 2 ? 'green' : 'orange'));
  }
  for (let k = 0; k < 5; k++) o.push(b(-4 + k * 2, 2.35, 0, .5, .7, .5, k % 2 ? 'dark' : 'pale', { part: 'dish', id: k }));
  return { blocks: o, box: [-6.2, 0, -3, 6.2, 3.6, 3], yaw: .5, pitch: .42, move(q, c) {
    if (q.part === 'who') { const w = Math.sin(c.t * 2 + q.id * 1.7); q.y += Math.max(0, w) * .12 + (c.poke < 2 ? Math.max(0, Math.sin(c.poke * 6 - q.id * .5)) * .9 : 0); q.ry += Math.sin(c.t * .9 + q.id * 2.3) * .4; }
    if (q.part === 'dish') q.x = ((q.x + 6 + c.t * .7) % 10) - 5; // the dishes are passed along
  } };
}

// ---------- Next up: a cube that is not finished ----------
export function next() {
  const o = [], n = 5;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
    if (i && j && k && i < n - 1 && j < n - 1 && k < n - 1) continue;
    const loose = i + j + k > 7.5; o.push(b((i - 2) * 1.2, .7 + j * 1.2, (k - 2) * 1.2, 1.16, 1.16, 1.16, loose ? ['yellow', 'green', 'pale'][(i + j * 2 + k) % 3] : 'white', { part: loose ? 'loose' : '', id: rnd() * 6 }));
  }
  return { blocks: o, box: [-3.6, 0, -3.6, 4.6, 8, 4.6], yaw: .75, pitch: .36, move(q, c) { if (q.part) { const a = (Math.sin(c.t * .7 + q.id * .35) * .5 + .5) * .9 + c.hop * 1.2; q.x += a * 1.5; q.y += a * 1.2; q.z += a * 1.5; q.rx = a * q.id * .22; q.ry = a * q.id * .3; } } };
}

// ---------- Blinded kits: nobody can tell A from B, until you tap ----------
export function kits() {
  const o = [], spots = [];
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) spots.push([-4.2 + i * 2.8, 1.5 + j * 3.1]);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) o.push(b(-4.75 + i * 1.9, .1 + j * 3.1, 0, 1.86, .2, 2.8, 'grey'));
  for (const x of [-5.7, 5.7]) for (let j = 0; j < 7; j++) o.push(b(x, .5 + j * .95, 0, .25, .93, 2.8, 'grey'));
  'ABBABAAB'.split('').forEach((l, n) => {
    const m = { part: 'kit', n };
    for (const [dx, dy] of [[-.55, -.55], [.55, -.55], [-.55, .55], [.55, .55]]) o.push(b(0, 0, 0, 1.08, 1.08, 1.9, 'dark', { ...m, dx, dy, dz: 0 }));
    o.push(b(0, 0, 0, 1.4, 1.4, .1, 'white', { ...m, dx: 0, dy: 0, dz: 1, label: '?' }), b(0, 0, 0, 1.4, 1.4, .1, l === 'A' ? 'green' : 'yellow', { ...m, dx: 0, dy: 0, dz: -1, label: l, back: 1 }));
  });
  return { blocks: o, box: [-6, 0, -1.6, 6, 6.6, 1.8], yaw: .3, pitch: .16, move(q, c) {
    if (q.part !== 'kit') return;
    // They change places all the time. On a tap they turn round and show what they are.
    const beat = Math.floor(c.calm / 2.4), u = ease(clamp((c.calm / 2.4 % 1) * 2.4 - .7)); const place = s => { let p = q.n; for (let i = 0; i < 3; i++) { const a = (s * 3 + i * 5) % 8, d = (a + 1 + (s + i) % 6) % 8; p = p === a ? d : p === d ? a : p; } return spots[p]; };
    const A = place(beat), B = place(beat + 1), t = u, moved = A !== B ? Math.sin(t * Math.PI) : 0;
    const x = A[0] + (B[0] - A[0]) * t, y = A[1] + (B[1] - A[1]) * t, show = c.poke < 3 ? ease(clamp((c.poke - q.n * .06) * 2)) * (1 - ease(clamp((c.poke - 2.2 - q.n * .03) * 2))) : 0, r = show * Math.PI;
    q.x = x + q.dx * Math.cos(r) + q.dz * Math.sin(r); q.z = q.dz * Math.cos(r) - q.dx * Math.sin(r) + moved * (2.6 + q.n % 2 * 1.6); q.y = y + q.dy + .2; q.ry = r + (q.back ? Math.PI : 0);
  } };
}

// ---------- A gravel bike ----------
export function bike() {
  const o = [];
  const bar = (x0, y0, x1, y1, tone, t = .3, z = 0) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / .7)); for (let k = 0; k < n; k++) { const u = (k + .5) / n; o.push(b(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z, Math.hypot(x1 - x0, y1 - y0) / n, t, t, tone, { rz: Math.atan2(y1 - y0, x1 - x0) })); } };
  for (const x of [-3, 3]) for (let k = 0; k < 20; k++) { const a = k / 20 * TAU; o.push(b(0, 0, 0, .32, .68, .4, 'dark', { part: 'wheel', cx: x, r: 2, a })); if (k % 2) o.push(b(0, 0, 0, 1.8, .07, .07, 'grey', { part: 'wheel', cx: x, r: .95, a })); }
  bar(-3, 2.1, -.4, 2, 'green'); bar(-3, 2.1, -1.1, 4.6, 'green'); bar(-.4, 2, -1.2, 5, 'green'); bar(-.4, 2, 2.2, 4.4, 'green'); bar(-1.1, 4.6, 2.1, 4.8, 'green'); bar(3, 2.1, 2, 5.4, 'dark');
  o.push(b(-1.3, 5.3, 0, 1.3, .3, .6, 'dark')); for (const z of [-.8, -.4, 0, .4, .8]) o.push(b(2, 5.6, z, .35, .3, .42, 'dark')); for (const z of [-.95, .95]) o.push(b(2.4, 5.4, z, .8, .28, .28, 'wood'));
  for (let i = 0; i < 26; i++) o.push(b(0, .1, (i % 3 - 1) * 1.1 + rnd() * .4, .3 + rnd() * .4, .2, .3 + rnd() * .3, i % 4 ? 'grey' : 'pale', { part: 'road', id: rnd() * 11 }));
  return { blocks: o, box: [-5, 0, -1.4, 5, 6, 1.4], yaw: .4, pitch: .16, move(q, c) {
    const w = c.hop * 1.3;
    if (q.part === 'wheel') { const a = q.a - c.t * 2.6; q.x = q.cx + Math.cos(a) * q.r; q.y = 2.1 + Math.sin(a) * q.r + w; q.rz = a; } else if (q.part === 'road') q.x = 5.5 - (q.id + c.t * 4.5) % 11; else q.y += w + Math.sin(c.t * 7) * .03;
  } };
}

// ---------- The four steps: talk, (page), key, round table ----------
export function talk() {
  const o = [];
  const bubble = (cx, cy, z, nx, ny, tone, side, id) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { if ((i === 0 || i === nx - 1) && (j === 0 || j === ny - 1)) continue; o.push(b(cx + (i - (nx - 1) / 2) * .8, cy + (j - (ny - 1) / 2) * .8, z, .78, .78, .8, tone, { part: 'b' + id })); } for (let k = 0; k < 2; k++) o.push(b(cx + side * (nx * .4 - 1.3 + k * .5), cy - (ny / 2 + .35 + k * .5) * .8 , z, .78 - k * .3, .6, .7, tone, { part: 'b' + id })); };
  bubble(-1.6, 7, 0, 8, 5, 'white', -1, 0); bubble(2, 3.2, 1.6, 7, 4, 'green', 1, 1);
  for (let k = 0; k < 3; k++) o.push(b(-3 + k * 1.4, 7, .6, .8, .8, .6, 'dark', { part: 'dot', id: k }));
  for (let k = 0; k < 3; k++) o.push(b(2 - (k === 2 ? .7 : 0), 3.7 - k * .5, 2.15, k === 2 ? 2.4 : 3.8, .28, .3, 'white', { part: 'b1' }));
  return { blocks: o, box: [-5, .6, -.5, 5, 9.2, 2.4], yaw: -.35, pitch: .12, move(q, c) { const f = q.part === 'b1' ? Math.sin(c.t * 1.2 + 2) * .16 : Math.sin(c.t * 1.2) * .16; q.y += f + (q.part === 'b1' ? 0 : c.hop); if (q.part === 'dot') q.y += Math.max(0, Math.sin(c.t * 4 - q.id * .8)) * .45; } };
}
export function key() {
  const o = [], add = (x, y, w = .9, h = .9, tone = 'yellow') => { for (const z of [-.45, .45]) o.push(b(0, 0, 0, w * .97, h * .97, .87, tone, { ox: x, oy: y, oz: z })); };
  for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; for (const z of [-.45, .45]) o.push(b(0, 0, 0, 1.05, .95, .87, 'yellow', { ox: Math.cos(a) * 2, oy: 7.4 + Math.sin(a) * 2, oz: z, tilt: a + Math.PI / 2 })); }
  for (let j = 0; j < 6; j++) add(0, 4.9 - j * .9); [[.9, .4], [1.8, .4], [.9, 2.2], [1.8, 2.2], [.9, 1.3]].forEach(([x, y]) => add(x, y));
  for (let i = 0; i < 3; i++) o.push(b(0, 0, 0, 1.6, .22, 1, i ? 'white' : 'green', { tag: i }));
  return { blocks: o, box: [-3, 0, -3, 3, 10, 3], yaw: .3, pitch: .14, move(q, c) {
    const a = Math.sin(c.t * .8) * .7 + c.gx * .4 + (c.poke < 1.2 ? ease(c.poke / 1.2) * TAU : 0), y = .35 + Math.sin(c.t * 1.3) * .15;
    if (q.tag !== undefined) { const s = Math.sin(c.t * 1.6) * .3; q.x = -2.2 * Math.cos(a); q.z = 2.2 * Math.sin(a); q.y = 6.2 - q.tag * .3 + y - 1; q.ry = a; q.rz = s; return; }
    q.x = q.ox * Math.cos(a) + q.oz * Math.sin(a); q.z = q.oz * Math.cos(a) - q.ox * Math.sin(a); q.y = q.oy + y; q.ry = a; q.rz = q.tilt || 0;
  } };
}
export function round() { // a table, five people, and a year of twelve months where one quarter lights up at a time
  const o = [];
  ring(o, 14, 2.1, 1.9, .24, 1.1, 'wood'); ring(o, 8, .95, 1.9, .24, 1.2, 'wood'); for (let j = 0; j < 2; j++) o.push(b(0, .5 + j * .85, 0, .7, .83, .7, 'dark'));
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + .5; person(o, Math.sin(a) * 3.6, Math.cos(a) * 3.6, ['green', 'white', 'dark', 'pale', 'red'][k], a + Math.PI, k); }
  for (let k = 0; k < 6; k++) o.push(b(-1 + k * .4, 2.1, 0, .32, .5, .32, k < 2 ? 'pale' : 'green', { part: 'mini', id: k }));
  'JFMAMJJASOND'.split('').forEach((l, k) => { const a = (k + .5) / 12 * TAU; o.push(b(Math.sin(a) * 5.9, .35, Math.cos(a) * 5.9, 2.5, .95, .8, 'white', { ry: a, part: 'month', id: k, label: l, rx: -.35 })); });
  return { blocks: o, box: [-6.4, 0, -6.4, 6.4, 3.6, 6.4], yaw: .2, pitch: .52, move(q, c) {
    const now = (c.t * .45) % 4;
    if (q.part === 'month') { const on = Math.floor(q.id / 3) === Math.floor(now); q.ry += -c.t * .12; q.x = Math.sin(q.ry) * 5.9; q.z = Math.cos(q.ry) * 5.9; if (on) { q.tone = 'yellow'; q.y += Math.sin((now % 1) * Math.PI) * .7; } }
    if (q.part === 'who') q.y += Math.max(0, Math.sin(c.t * 2 + q.id * 1.9)) * .1 + c.hop * .7;
    if (q.part === 'mini') { const h = .4 + q.id * .22 * (1 + .25 * Math.sin(c.t * 1.3 + q.id)); q.h = h; q.y = 2.02 + h / 2; }
  } };
}

// ---------- Contact: robot, light bulb, a waving hand, and the paper plane ----------
export function robot() {
  const o = [];
  shell(o, -1, .6, 0, 1, 2, 2, .7, 'dark', { part: 'body' }); shell(o, 1, .6, 0, 1, 2, 2, .7, 'dark', { part: 'body' });
  shell(o, 0, 3.2, 0, 6, 5, 4, .75, (i, j, k) => k === 3 && i > 1 && i < 4 && j > 0 && j < 4 ? (i + j) % 2 ? 'white' : 'pale' : 'green', { part: 'body' });
  shell(o, 0, 7.2, 0, 7, 4, 4, .75, (i, j, k) => k === 3 && i && i < 6 && j && j < 3 ? 'dark' : 'white', { part: 'head' });
  for (const x of [-1.1, 1.1]) o.push(b(x, 7.2, 1.6, .8, .95, .3, 'yellow', { part: 'eye' })); o.push(b(0, 9.2, 0, .2, 1, .2, 'dark', { part: 'head' }), b(0, 9.9, 0, .7, .7, .7, 'yellow', { part: 'head' }));
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) o.push(b(s * (2.6 + k * .5), 4.2, 0, .72, .72, .72, k > 3 ? 'dark' : 'green', { part: 'arm', s, k }));
  return { blocks: o, box: [-5, 0, -1.6, 5, 10.4, 1.8], yaw: -.35, pitch: .14, move(q, c) {
    const y = Math.sin(c.t * 2.2) * .07 + c.hop * 1.6;
    if (q.part === 'head' || q.part === 'eye') { const a = c.gx * .6; if (q.part === 'eye') { q.x += c.gx * .3; q.y += c.gy * .25; } const x = q.x, z = q.z; q.x = x * Math.cos(a) + z * Math.sin(a); q.z = z * Math.cos(a) - x * Math.sin(a); q.ry = a; q.y += y * 1.2; if (q.part === 'eye' && c.t % 3.4 < .14) q.h = .1; }
    else if (q.part === 'arm') { q.y += y + (q.s > 0 ? q.k * (.45 + Math.sin(c.t * 5) * .22) : -q.k * .18); } else if (q.y > 1.4) q.y += y; else q.y += c.hop * 1.6;
  } };
}
export function bulb() {
  const o = [];
  [[1.1, 3.4], [1.7, 4.1], [2.2, 4.9], [2.4, 5.7], [2.3, 6.5], [1.9, 7.2], [1.2, 7.8]].forEach(([r, y]) => ring(o, 14, r, y, .78, .6, 'yellow', { part: 'glass' })); ring(o, 6, .5, 8.1, .6, .8, 'yellow', { part: 'glass' });
  for (let j = 0; j < 3; j++) ring(o, 10, .95 - j * .1, 2.7 - j * .62, .5, .7, j % 2 ? 'dark' : 'grey'); o.push(b(0, .7, 0, .8, .5, .8, 'dark'));
  for (let k = 0; k < 9; k++) for (let i = 0; i < 2; i++) { const a = (k / 8 - .5) * 3.5; o.push(b(0, 0, 0, .85, .34, .34, 'yellow', { part: 'ray', a, i })); }
  return { blocks: o, box: [-5, .3, -2.4, 5, 10.8, 2.4], yaw: .3, pitch: .14, move(q, c) { if (q.part === 'ray') { const s = .55 + .45 * Math.sin(c.t * 2.4 - q.i * .9), r = 3.6 + q.i * 1.05 + c.hop * .8; q.x = Math.sin(q.a) * r; q.y = 5.7 + Math.cos(q.a) * r; q.rz = Math.PI / 2 - q.a; q.w *= s; q.h *= s; q.d *= s; } } };
}
export function hand() {
  const o = [], add = (x, y, w, h, tone = 'skin') => o.push(b(0, 0, 0, w, h, 1.2, tone, { ox: x, oy: y }));
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) add(-1.35 + i * .9, 3.4 + j * .85, .88, .83);
  [[4, -1.35], [5, -.45], [5, .45], [4, 1.35]].forEach(([n, x], f) => { for (let j = 0; j < n - 1; j++) o.push(b(0, 0, 0, .84, .83, 1.05, 'skin', { ox: x, oy: 6.85 + j * .85, fan: (f - 1.5) * .085 * (j + 1) })); });
  [[-2.3, 4.2], [-2.9, 4.9], [-3.3, 5.7]].forEach(([x, y]) => add(x, y, .85, .85)); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) add(-.9 + i * .9, 2.5 - j * .85, .88, .83, j ? 'green' : 'white');
  return { blocks: o, box: [-4.6, .2, -1, 4.6, 10.6, 1], yaw: .25, pitch: .1, move(q, c) { const a = Math.sin(c.t * 4.2) * (.16 + c.hop * .3) * clamp(q.oy / 5), x = q.ox + (q.fan || 0) * 3.2; q.x = x * Math.cos(a) - q.oy * Math.sin(a); q.y = q.oy * Math.cos(a) + x * Math.sin(a); q.rz = a - (q.fan || 0) * .8; } };
}
export function plane() {
  const o = [];
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const n = Math.ceil((9 - i) * .5); for (let k = 0; k < n; k++) o.push(b(0, 0, 0, .8, .16, .8, k === n - 1 ? 'pale' : 'white', { ox: -3.6 + i * .82, oy: .25 + k * .2, oz: s * (.35 + k * .8), tilt: -s * .24 })); }
  for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) if (i > j * 2 - 1) o.push(b(0, 0, 0, .8, .5, .18, 'green', { ox: -3.6 + i * .82, oy: -.1 - j * .5, oz: 0, tilt: 0 }));
  for (let k = 0; k < 22; k++) o.push(b(0, 0, 0, .3, .3, .3, 'yellow', { part: 'trail', id: k }));
  return { blocks: o, box: [-5, 1.2, -3, 5, 8, 3], yaw: .3, pitch: .2, move(q, c) {
    // Round and round in a rising loop
    const at = s => [Math.sin(s) * 3.6, 5 + Math.sin(s * 2 + .6) * 1.3, Math.cos(s) * 2.4], s = c.t * 1.25;
    if (q.part === 'trail') { const [x, y, z] = at(s - .55 - q.id * .09); q.x = x; q.y = y; q.z = z; q.w = q.h = q.d = .3 * (1 - q.id / 22); return; }
    const [x, y, z] = at(s), k = .62, ry = s, bank = .35, u = q.ox * k, y1 = q.oy * k * Math.cos(bank) - q.oz * k * Math.sin(bank), z1 = q.oz * k * Math.cos(bank) + q.oy * k * Math.sin(bank);
    q.x = x + u * Math.cos(ry) + z1 * Math.sin(ry); q.z = z + z1 * Math.cos(ry) - u * Math.sin(ry); q.y = y + y1; q.ry = ry; q.rx = bank + q.tilt; q.w *= k; q.h *= k; q.d *= k;
  } };
}

// ---------- The leadership page on Consulting: a chart you can count on ----------
// Heights come from the page through c.v: n0.. new sales, r0.. repeat sales, on0.. how much of a year is shown, k the scale, span how many years fit.
export const YEARS = 15;
export function chart(first = 2018, known = 9, wide = 14) {
  const o = [], L = 6;
  for (let y = 0; y < YEARS; y++) {
    for (const s of ['n', 'r']) for (let l = 0; l < L; l++) for (const z of [-.5, .5]) o.push(b(0, 0, 0, 1, 1, 1, s === 'n' ? 'pale' : y < known ? 'green' : 'yellow', { yr: y, s, l, oz: z }));
    if (y === known) o.push(b(0, 0, 0, 1, .07, 2.5, 'line', { yr: y, mark: 1 })); // where the year lands if nothing changes
    o.push(b(0, .3, 0, 1, .8, .3, 'white', { yr: y, foot: 1, label: "'" + String(first + y).slice(2) }));
  }
  return { blocks: o, box: [-wide / 2, 0, -1, wide / 2, 7.4, 2], yaw: -.32, pitch: .2, move(q, c) {
    const v = c.v, w = wide / v.span, on = v['on' + q.yr], x = -wide / 2 + (q.yr + .5) * w;
    q.x = x; const bw = Math.min(1.9, w * .84);
    if (q.mark) { q.y = v.mark * v.k; q.w = (bw + .5) * v.markOn; q.h *= v.markOn; q.d *= v.markOn; return; }
    if (q.foot) { q.w = bw * on; q.h *= on; q.z = 1.5; q.rx = -.5; q.d *= on; q.w = Math.max(q.w, on * .8 * Math.min(1, w * .95)); return; }
    const n = v['n' + q.yr] * v.k, r = v['r' + q.yr] * v.k, h = (q.s === 'n' ? n : r) / L * on, d = .95;
    q.w = bw * on; q.h = Math.max(0, h - .03); q.d = d * on; q.z = q.oz * .98; q.y = (q.s === 'n' ? 0 : n * on) + (q.l + .5) * h;
  }, spot: (c, y) => ({ x: -wide / 2 + (y + .5) * wide / c.v.span, y: (c.v['n' + y] + c.v['r' + y]) * c.v.k, z: 0 }) };
}
