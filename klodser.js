// The block engine behind the 3D figures on Work, About, Consulting and Contact.
// A stage is an element on the page that shows one figure at a time (see figurer.js for the figures).
// All stages share one WebGL renderer, and each gets its picture copied into its own canvas,
// so a page can have many figures without many 3D contexts. The front page has its own scene in forside3d.js.
import * as T from '/vendor/three.min.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const darkMode = matchMedia('(prefers-color-scheme: dark)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const FOV = .5, FLY = 1.5; // camera angle, seconds a change of figure takes

let gl = null, env = null, labels = null, dpr = Math.min(devicePixelRatio || 1, 2);
const token = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const deep = () => token('--b-deep') === '1' || darkMode.matches; // a page with a deep ground colour is lit like night
const labelFont = () => token('--b-font') || '"Public Sans", system-ui, sans-serif';
const stages = new Set(), pal = {}, texts = [''];

function boot() {
  gl = new T.WebGLRenderer({ antialias: true, alpha: true });
  gl.toneMapping = T.NeutralToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  gl.setPixelRatio(1); gl.setSize(2, 2, false); gl.setClearColor(0, 0);
  env = new T.PMREMGenerator(gl).fromScene(new T.RoomEnvironment(), .04).texture;
  const c = document.createElement('canvas'); c.width = c.height = 1024;
  labels = new T.CanvasTexture(c); labels.colorSpace = T.NoColorSpace; labels.anisotropy = 4;
  colours();
  addEventListener('udtryk', () => { colours(); stages.forEach(s => { s.dress(); }); wake(); document.fonts?.load('800 60px ' + labelFont()).then(() => { drawLabels(); stages.forEach(s => { s.dirty = true; }); wake(); }).catch(() => {}); });
  darkMode.addEventListener('change', () => { colours(); stages.forEach(s => { s.dress(); }); wake(); });
  document.fonts?.load('800 60px ' + labelFont()).then(() => { drawLabels(); stages.forEach(s => { s.dirty = true; }); wake(); }).catch(() => {});
}
function colours() {
  // A --b-<name> token on the page wins, otherwise the block gets the standard colour (light, dark)
  const css = getComputedStyle(document.documentElement), d = deep(), set = (k, light, dark) => { pal[k] = new T.Color(css.getPropertyValue('--b-' + k).trim() || (d ? dark : light)); };
  set('white', '#ffffff', '#aeb9c2'); set('paper', '#f4f6f8', '#8f9aa5'); set('line', '#141a24', '#eef1f5'); set('grey', '#a9b3bd', '#4a5561');
  set('dark', '#1b2430', '#262f3a'); set('green', '#0a7a67', '#2fae93'); set('pale', '#a5d3c9', '#3d6d66');
  set('yellow', '#ffb800', '#ffb800'); set('red', '#f08a70', '#c2583f'); set('wood', '#d9a441', '#8a6420');
  set('skin', '#e8b98f', '#b98a63'); set('orange', '#f2803a', '#d96f2e');
}
// Short texts on the front of a block: letters, years, a question mark
const label = t => { let i = texts.indexOf(t); if (i < 0) { i = texts.push(t) - 1; if (labels) drawLabels(); } return i; };
function drawLabels() {
  const c = labels.image, g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  texts.forEach((t, i) => { g.font = `800 ${t.length > 2 ? 44 : 76}px ${labelFont()}`; g.fillText(t, (i % 8) * 128 + 64, Math.floor(i / 8) * 128 + 69); });
  labels.needsUpdate = true;
}

function material(uni, mirror) {
  const m = new T.MeshStandardMaterial({ roughness: .4, metalness: 0 });
  m.customProgramCacheKey = () => 'klods' + mirror;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aLab; varying vec3 vP; varying vec3 vNo; varying float vY; flat varying float vLab;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvP = position; vNo = normal; vLab = aLab; vY = (modelMatrix * instanceMatrix * vec4(position, 1.)).y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uLabels; uniform vec3 uBack; varying vec3 vP; varying vec3 vNo; varying float vY; flat varying float vLab;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vLab > .5 && vNo.z > .6) {
          vec2 p = clamp(vP.xy + .5, .01, .99); float id = floor(vLab + .5);
          float ink = texture2D(uLabels, vec2((mod(id, 8.) + p.x) / 8., 1. - (floor(id / 8.) + 1. - p.y) / 8.)).r;
          diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(.3, .6, .1)) > .3 ? vec3(.01, .016, .03) : vec3(1.), ink);
        }`)
      .replace('#include <dithering_fragment>', mirror ? '#include <dithering_fragment>\ngl_FragColor.rgb = mix(uBack, gl_FragColor.rgb, .28 * exp(vY * .28));' : '#include <dithering_fragment>');
  };
  return m;
}

const e = new T.Euler(), qa = new T.Quaternion(), qb = new T.Quaternion(), pa = new T.Vector3(), pb = new T.Vector3(), sa = new T.Vector3(), sb = new T.Vector3();
const mat = new T.Matrix4(), ca = new T.Color(), X = new T.Vector3(), v3 = new T.Vector3(), dir = new T.Vector3(), right = new T.Vector3(), up = new T.Vector3();
const HIDDEN = { x: 0, y: .2, z: 0, w: 0, h: 0, d: 0, rx: 0, ry: 0, rz: 0, tone: 'grey', label: '' };

class Stage {
  constructor(el, figures, opt) {
    this.el = el; this.figures = figures; this.opt = opt;
    this.canvas = document.createElement('canvas'); this.canvas.className = 'klods'; this.canvas.setAttribute('aria-hidden', 'true');
    el.prepend(this.canvas); this.ctx2d = this.canvas.getContext('2d');
    const N = this.N = Math.max(...figures.map(f => f.blocks.length));
    figures.forEach(f => f.blocks.forEach(b => label(b.label || '')));
    this.scene = new T.Scene(); this.scene.environment = env; this.camera = new T.PerspectiveCamera(30, 1, .5, 300);
    this.sun = new T.DirectionalLight(0xffffff, 2.3); this.sun.castShadow = true; this.sun.shadow.mapSize.setScalar(1024);
    Object.assign(this.sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 70 }); this.sun.shadow.normalBias = .04; this.sun.shadow.radius = 3;
    this.sun.position.set(-11, 23, 15);
    this.uni = { uLabels: { value: labels }, uBack: { value: new T.Vector3() } };
    const geo = new T.RoundedBoxGeometry(1, 1, 1, 1, .05);
    this.lab = new T.InstancedBufferAttribute(new Float32Array(N), 1); this.lab.setUsage(T.DynamicDrawUsage); geo.setAttribute('aLab', this.lab);
    this.mesh = new T.InstancedMesh(geo, material(this.uni, false), N); this.mesh.setColorAt(0, ca);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mirror = new T.InstancedMesh(geo, material(this.uni, true), N); this.mirror.instanceMatrix = this.mesh.instanceMatrix; this.mirror.instanceColor = this.mesh.instanceColor; this.mirror.scale.y = -1;
    this.mesh.frustumCulled = this.mirror.frustumCulled = false;
    this.floor = new T.Mesh(new T.PlaneGeometry(120, 120), new T.ShadowMaterial()); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true;
    this.scene.add(this.sun, this.mesh, this.mirror, this.floor);
    // Every block gets its own small delay and tumble for the flight between two figures
    this.quirk = Array.from({ length: N }, () => ({ late: Math.random(), ax: new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize() }));
    this.from = this.to = opt.start || 0; this.fly = 1; this.queue = -1;
    this.c = { t: reduce ? 10.5 : Math.random() * 9, /* 10.5: every figure is whole */ gx: 0, gy: 0, poke: 9, calm: 0, hop: 0, v: {} };
    this.goal = { gx: 0, gy: 0, until: 0, v: {} };
    this.turn = this.turnGoal = 0; this.visible = false; this.dirty = true;
    this.dress(); this.listen();
    new ResizeObserver(() => this.size()).observe(el); this.size();
    new IntersectionObserver(es => { this.visible = es[es.length - 1].isIntersecting; if (this.visible) { this.dirty = true; wake(); } }, { rootMargin: '60px' }).observe(el);
  }
  dress() {
    const back = new T.Color(getComputedStyle(document.documentElement).getPropertyValue(this.opt.on || '--paper').trim()).convertLinearToSRGB();
    this.uni.uBack.value.set(back.r, back.g, back.b);
    this.scene.environmentIntensity = deep() ? .42 : .62; this.floor.material.opacity = deep() ? .5 : .17; this.dirty = true;
  }
  size() {
    this.W = this.canvas.clientWidth; this.H = this.canvas.clientHeight; if (!this.W || !this.H) { this.views ||= this.figures.map(() => ({ yaw: 0, pitch: 0, dist: 1, c: [0, 0, 0] })); return; }
    this.canvas.width = Math.round(this.W * dpr); this.canvas.height = Math.round(this.H * dpr);
    this.views = this.figures.map(f => this.solve(f)); this.dirty = true; wake();
  }
  solve(f) { // the distance where the figure's box just fits
    const [x0, y0, z0, x1, y1, z1] = f.box, yaw = f.yaw ?? .5, pitch = f.pitch ?? .24, c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
    dir.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)); right.set(Math.cos(yaw), 0, -Math.sin(yaw)); up.crossVectors(dir, right);
    const ty = Math.tan(FOV / 2) * .93, tx = ty * this.W / Math.max(1, this.H); let dist = 0;
    for (let i = 0; i < 8; i++) { v3.set((i & 1 ? x1 : x0) - c[0], (i & 2 ? y1 : y0) - c[1], (i & 4 ? z1 : z0) - c[2]); const z = v3.dot(dir); dist = Math.max(dist, z + Math.abs(v3.dot(right)) / tx, z + Math.abs(v3.dot(up)) / ty); }
    return { yaw, pitch, dist, c };
  }
  listen() {
    let x = 0, y = 0, far = 0, on = false; const el = this.el;
    el.style.touchAction = 'pan-y';
    addEventListener('pointermove', ev => { if (!this.visible) return; const r = el.getBoundingClientRect(); this.goal.gx = clamp((ev.clientX - r.left - r.width / 2) / (r.width / 2), -1, 1); this.goal.gy = clamp(-(ev.clientY - r.top - r.height / 2) / (r.height / 2), -1, 1); this.goal.until = performance.now() + 2500; }, { passive: true });
    el.addEventListener('dragstart', ev => ev.preventDefault());
    el.addEventListener('pointerdown', ev => { on = true; far = 0; x = ev.clientX; y = ev.clientY; });
    addEventListener('pointermove', ev => { if (!on) return; const dx = ev.clientX - x; far += Math.abs(dx); x = ev.clientX; this.turnGoal += dx * .011; this.dirty = true; wake(); }, { passive: true });
    const off = () => { if (!on) return; on = false; if (!reduce) this.turnGoal = Math.round(this.turnGoal / (Math.PI * 2)) * Math.PI * 2; this.dirty = true; wake(); };
    addEventListener('pointerup', ev => { const was = on; off(); if (was && far < 8 && Math.abs(ev.clientY - y) < 10 && this.opt.tap !== false) this.poke(); }); addEventListener('pointercancel', off);
    // Turning a figure that sits in a link must not open the link
    el.addEventListener('click', ev => { if (far >= 8) { ev.preventDefault(); ev.stopPropagation(); } }, true);
  }
  // ---- For the pages ----
  go(i) {
    if (i === (this.queue >= 0 ? this.queue : this.to)) return;
    if (reduce) { this.from = this.to = i; this.fly = 1; } else if (this.fly < .55) this.queue = i; else { this.from = this.to; this.to = i; this.fly = 0; this.queue = -1; }
    this.dirty = true; wake();
  }
  poke() { this.c.poke = 0; this.opt.onpoke?.(); this.dirty = true; wake(); }
  set(values, jump) { Object.assign(this.goal.v, values); for (const k in values) if (jump || reduce || !(k in this.c.v)) this.c.v[k] = values[k]; this.dirty = true; wake(); }
  project(x, y, z) { v3.set(x, y, z).project(this.camera); return { x: (v3.x + 1) / 2 * this.W, y: (1 - v3.y) / 2 * this.H }; }

  pose(fig, i, P, Q, S, C) {
    const f = this.figures[fig], b = f.blocks[i] || HIDDEN;
    const o = { ...HIDDEN, ...b }; f.move?.(o, this.c);
    P.set(o.x, o.y, o.z); e.set(o.rx, o.ry, o.rz, 'YXZ'); Q.setFromEuler(e); S.set(Math.max(1e-4, o.w), Math.max(1e-4, o.h), Math.max(1e-4, o.d)); C.copy(pal[o.tone]);
    return o.label ? label(o.label) : 0;
  }
  tick(dt, now) {
    const c = this.c, g = this.goal, k = 1 - Math.exp(-dt * 5);
    let busy = !reduce;
    if (!reduce) { c.t += dt; c.poke += dt; if (c.poke > 3) c.calm += dt; } else c.poke = 9;
    c.hop = c.poke < .7 ? Math.sin(c.poke / .7 * Math.PI) : 0;
    const own = now > g.until;
    c.gx += ((own ? Math.sin(c.t * .6) * .7 : g.gx) - c.gx) * k; c.gy += ((own ? 0 : g.gy) - c.gy) * k;
    for (const n in g.v) { const d = g.v[n] - c.v[n]; if (Math.abs(d) > .0005) { c.v[n] += d * k; busy = true; } else c.v[n] = g.v[n]; }
    if (this.fly < 1) { this.fly = Math.min(1, this.fly + dt / FLY); busy = true; if (this.fly >= 1) this.from = this.to; }
    if (this.queue >= 0 && this.fly >= .55) { const q = this.queue; this.queue = -1; if (this.fly < 1) this.queue = q; else this.go(q); }
    const dTurn = this.turnGoal - this.turn; if (Math.abs(dTurn) > .001) { this.turn += dTurn * (1 - Math.exp(-dt * (reduce ? 30 : 7))); busy = true; }
    if (busy || this.dirty) { this.render(); this.dirty = false; }
    return busy;
  }
  render() {
    const w = this.canvas.width, h = this.canvas.height; if (!w || !h) return;
    const M = this.mesh.instanceMatrix.array, K = this.mesh.instanceColor.array, f = ease(this.fly), A = this.views[this.from], B = this.views[this.to];
    for (let i = 0; i < this.N; i++) {
      const u = this.quirk[i], t = this.fly >= 1 ? 1 : ease(clamp(this.fly * 1.5 - u.late * .5));
      let lab;
      if (t >= 1) lab = this.pose(this.to, i, pa, qa, sa, ca);
      else {
        const la = this.pose(this.from, i, pa, qa, sa, ca); X.set(ca.r, ca.g, ca.b);
        const lb = this.pose(this.to, i, pb, qb, sb, ca); lab = t < .5 ? la : lb;
        ca.setRGB(lerp(X.x, ca.r, t), lerp(X.y, ca.g, t), lerp(X.z, ca.b, t));
        const air = Math.sin(t * Math.PI), a = air * .9;
        pa.lerp(pb, t); sa.lerp(sb, t); qa.slerp(qb, t);
        const x = pa.x, z = pa.z; pa.x = x * Math.cos(a) + z * Math.sin(a); pa.z = z * Math.cos(a) - x * Math.sin(a); pa.y += air * (1 + u.late * 4.5);
        qa.multiply(qb.setFromAxisAngle(u.ax, t * Math.PI * 2));
        // Blocks that only exist in one of the figures still show themselves on the way
        if (Math.min(sa.x, sa.y) < .5) sa.addScalar(air * .25);
      }
      mat.compose(pa, qa, sa); mat.toArray(M, i * 16); ca.toArray(K, i * 3); this.lab.array[i] = lab;
    }
    this.mesh.instanceMatrix.needsUpdate = this.mesh.instanceColor.needsUpdate = this.lab.needsUpdate = true;
    const yaw = lerp(A.yaw, B.yaw, f) - this.turn, pitch = lerp(A.pitch, B.pitch, f), dist = lerp(A.dist, B.dist, f) * (1 + Math.sin(f * Math.PI) * .12);
    v3.set(...A.c.map((n, i) => lerp(n, B.c[i], f)));
    const cam = this.camera; cam.fov = FOV * 180 / Math.PI; cam.aspect = w / h;
    cam.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(dist).add(v3); cam.lookAt(v3); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const size = gl.domElement;
    if (size.width < w || size.height < h) gl.setSize(Math.max(size.width, w), Math.max(size.height, h), false);
    gl.setViewport(0, 0, w, h); gl.setScissor(0, 0, w, h); gl.setScissorTest(true);
    gl.render(this.scene, cam);
    this.ctx2d.clearRect(0, 0, w, h); this.ctx2d.drawImage(size, 0, size.height - h, w, h, 0, 0, w, h);
    this.opt.onframe?.(this);
  }
}

// One loop for the whole page. It stops when nothing on screen moves.
let raf = 0, last = 0, slow = 0, frames = 0;
function loop(now) {
  raf = 0; const gap = (now - last) / 1000, dt = clamp(gap, .001, .05); last = now;
  let busy = false;
  for (const s of stages) if (s.visible) busy = s.tick(dt, now) || busy;
  if (gap < .25 && dpr > 1.5) { slow += gap > .026 ? 1 : 0; if (++frames === 60) { if (slow > 30) { dpr = Math.max(1.5, dpr - .5); stages.forEach(s => s.size()); } slow = frames = 0; } }
  if (busy && !document.hidden) raf = requestAnimationFrame(loop);
}
function wake() { if (!raf && !document.hidden) { last = performance.now() - 16; raf = requestAnimationFrame(loop); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

// Returns null when the browser has no WebGL, so the page can keep its flat drawing
export function createStage(el, figures, options = {}) {
  try {
    if (!gl) boot();
    const s = new Stage(el, figures, options); stages.add(s); el.classList.add('is3d'); drawLabels(); wake(); return s;
  } catch (err) { console.warn('3D figure unavailable:', err); gl = null; return null; }
}
