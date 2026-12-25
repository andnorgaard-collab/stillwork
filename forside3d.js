// The front page scene: 1,374 spreadsheet cells in 3D.
// Raw (a storm) -> See (nine bars, one block per unit) -> Decide (repeat sales step forward).
// Further down the page the same blocks build a lighthouse (3), a robot at work (4) and a sailing boat (5).
// Everything is a function of one number, s, from 0 to 5. index.html decides where s should go; this file draws it.
import * as T from '/vendor/three.min.js';

const PITCH = 4.3, UNIT = 0.088;       // distance between years, height of one unit

const RAW = ['1.204', 'FINAL_v7', '87', '#REF!', 'Q3??', '412', '=SUM(B2)', '3.9%', 'Total', 'n/a', '2.016', '#DIV/0!', 'kr.', '118', 'see tab 4', '1.1k', '76', 'DRAFT', '305', '44', '6.8', '16%', '?', '701', 'old', '12', '133', '240', '#N/A', '4.2', 'Sum', '198'];

// The font on the blocks follows the page
const labelFont = () => getComputedStyle(document.documentElement).getPropertyValue('--b-font').trim() || '"Public Sans", system-ui, sans-serif';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

export function createScene(canvas, { newSales, repeat, reduce }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const small = Math.min(innerWidth, innerHeight) < 700;
  let dpr = Math.min(devicePixelRatio || 1, 2);

  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 1, 400);
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
  const sun = new T.DirectionalLight(0xffffff, 2);
  sun.position.set(-22, 46, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 5, far: 130 });
  sun.shadow.normalBias = 0.06;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  // ---------- The cells ----------
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const list = [];
  newSales.forEach((n, y) => [[n, 0], [repeat[y], 1]].forEach(([count, rep]) => {
    const layers = Math.ceil(count / 9), h = count * UNIT / layers;
    const base = rep ? newSales[y] * UNIT : 0;
    for (let k = 0; k < count; k++) {
      // Nine blocks to a layer. The top layer stretches what is left, so bar heights are exact.
      const layer = Math.floor(k / 9), inLayer = Math.min(9, count - layer * 9), j = k % 9;
      const rows = Math.ceil(inLayer / 3), r = Math.floor(j / 3), inRow = Math.min(3, inLayer - r * 3);
      const w = 3 / inRow, d = 3 / rows;
      const x = (y - 4) * PITCH - 1.5 + w * (j % 3 + .5), z = 1.5 - d * (r + .5), up = h * (layer + .5);
      list.push({ y, rep, layer, w: w - .07, h: h - .05, d: d - .07, bx: x, by: base + up, bz: z, sx: x, sy: up, sz: z + (rep ? 6.5 : -2.5) });
    }
  }));
  const N = list.length;
  list.forEach(c => {
    // The storm
    c.r = 3 + Math.pow(rnd(), .75) * 21; c.th = rnd() * Math.PI * 2; c.om = (.10 + 1.5 / (c.r + 3)) * .8;
    { const u = rnd(); c.hy = 1.2 + u * 21; c.r = 2.5 + (c.r - 2.5) * (.28 + .72 * Math.pow(Math.abs(u - .12), .8) * 1.1); } // a funnel: narrow at the floor, wide at the top
    c.om = (.10 + 1.5 / (c.r + 3)) * 1.1; c.bob = rnd() * 6.28;
    c.ax = new T.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).normalize(); c.spin = (rnd() - .5) * .9; c.a0 = (rnd() - .5) * 1.5;
    c.late = rnd();
    c.ox = c.oy = c.oz = c.vx = c.vy = c.vz = 0;
    c.raw = Math.floor(rnd() * RAW.length); c.err = RAW[c.raw][0] === '#';
    c.num = Math.floor(rnd() * 96);
  });

  // ---------- The three figures ----------
  // A figure is N blocks: position, size, turn, colour name and which moving part it belongs to.
  const block = (x, y, z, w, h, d, tone, part = '', turn = 0, extra = 0) => ({ x, y, z, w, h, d, tone, part, turn, extra });
  // No gaps between the squares: a gap thinner than a pixel flickers when the waves move.
  // Fill up with sea: the squares closest to the middle, so it ends as a round piece of water
  function sea(parts, size, hole) {
    const spots = [];
    for (let a = -30; a <= 30; a++) for (let b = -30; b <= 30; b++) {
      const x = a * size, z = b * size, d = Math.hypot(x, z);
      if (d >= hole) spots.push([d + rnd() * .8, x, z]);
    }
    spots.sort((m, n) => m[0] - n[0]);
    for (let i = 0; parts.length < N; i++) parts.push(block(spots[i][1], .5, spots[i][2], size, 1, size, i % 11 === 0 ? 'foam' : 'sea', 'sea'));
    return parts;
  }
  const ring = (parts, n, r, y, h, d, tone, part = '') => {
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; parts.push(block(Math.sin(a) * r, y, Math.cos(a) * r, 2 * r * Math.tan(Math.PI / n) + .04, h, d, tone, part, a)); }
  };
  function lighthouse() {
    const o = [];
    for (let k = 0; k < 120; k++) { // the rock
      const a = rnd() * 6.28, d = 2 + Math.sqrt(rnd()) * 4.2, h = (7 - d) * .62 * (.6 + rnd() * .6) + .8;
      o.push(block(Math.sin(a) * d, h / 2, Math.cos(a) * d, 1.3 + rnd(), h, 1.3 + rnd(), k % 4 ? 'rock' : 'rock2', '', rnd() * 3));
    }
    for (let l = 0; l < 14; l++) ring(o, 14, 2.7 - l * .075, 2.9 + l, .95, .6, Math.floor(l / 3) % 2 ? 'green' : 'white');
    ring(o, 18, 2.5, 16.7, .45, 1.6, 'dark'); ring(o, 18, 3.1, 17.5, .16, .16, 'dark');
    ring(o, 8, 1.6, 18.2, 2.5, .2, 'dark'); ring(o, 6, .5, 18.1, 1.9, .6, 'lamp');
    ring(o, 12, 1.5, 19.7, .5, 1.5, 'green'); ring(o, 9, .95, 20.2, .5, 1.1, 'green'); ring(o, 5, .4, 20.7, .5, .7, 'green');
    o.push(block(0, 21.5, 0, .25, 1.4, .25, 'dark'), block(0, 4.4, 2.75, 1.2, 1.9, .4, 'dark'), block(0, 9.4, 2.45, .7, .9, .4, 'lamp'), block(0, 13.4, 2.15, .7, .9, .4, 'lamp'));
    return sea(o, 1.05, 5.4);
  }
  function robot() {
    const o = [];
    const shell = (cx, cy, cz, nx, ny, nz, tone, part) => {
      for (let a = 0; a < nx; a++) for (let b = 0; b < ny; b++) for (let c = 0; c < nz; c++) {
        if (a && b && c && a < nx - 1 && b < ny - 1 && c < nz - 1) continue;
        o.push(block(cx + (a - (nx - 1) / 2) * .8, cy + (b - (ny - 1) / 2) * .8, cz + (c - (nz - 1) / 2) * .8, .78, .78, .78, tone(a, b, c, nz), part));
      }
    };
    const G = () => 'green', D = () => 'dark';
    shell(-1.3, .8, 0, 2, 2, 4, D, 'body'); shell(1.3, .8, 0, 2, 2, 4, D, 'body');
    shell(0, 4.2, 0, 7, 6, 4, (a, b, c, n) => c === n - 1 && a > 1 && a < 5 && b > 1 && b < 5 ? (a + b) % 2 ? 'white' : 'foam' : 'green', 'body');
    shell(0, 9.3, 0, 8, 5, 5, (a, b, c, n) => c === n - 1 && a > 0 && a < 7 && b > 0 && b < 4 ? 'dark' : 'white', 'head');
    o.push(block(-1.2, 9.5, 2.05, 1, 1.25, .4, 'lamp', 'eye'), block(1.2, 9.5, 2.05, 1, 1.25, .4, 'lamp', 'eye'));
    o.push(block(0, 11.8, 0, .25, 1.2, .25, 'dark', 'head'), block(0, 12.7, 0, .8, .8, .8, 'lamp', 'head'));
    for (const side of [-1, 1]) for (let k = 0; k < 5; k++) for (const e of [-.4, .4]) o.push(block(side * (3.5 + k * .55), 5.6 - .1 * k, e, .8, .8, .78, k > 3 ? 'dark' : 'green', side < 0 ? 'armL' : 'armR', 0, k));
    for (let k = 0; k < 16; k++) o.push(block(0, 0, 0, 1.7, .95, .25, 'paper', 'toss', 0, k / 16));
    // What is left: a mess on one side, neat stacks on the other
    const rest = N - o.length, tidy = Math.floor(rest * .55);
    const heights = [6, 8, 10, 8, 7, 10, 12, 9, 6, 9, 10, 7, 4, 6, 7, 5], per = tidy / heights.reduce((a, b) => a + b);
    heights.forEach((share, st) => {
      const n = Math.round(share * per);
      for (let l = 0; l < n; l++) o.push(block(7.2 + (st % 4) * 2.35, .14 + l * .25, -5 + Math.floor(st / 4) * 2.8, 1.9, .215, 2.3, l % 6 === 5 ? 'green' : 'paper'));
    });
    while (o.length < N) { const a = rnd() * 6.28, d = Math.pow(rnd(), .6) * 4.6, h = Math.max(.2, (4.8 - d) * 1.15 * rnd()); o.push(block(-11 + Math.sin(a) * d, h + .2, Math.cos(a) * d, 1.8, 1, .2, rnd() < .12 ? 'red' : 'paper', 'mess', rnd() * 6, rnd() * 3 - 1.5)); }
    return o;
  }
  function boat() {
    const o = [], put = (...a) => { const b = block(...a); b.part = 'boat'; o.push(b); };
    for (let l = 0; l < 4; l++) for (let k = -8; k <= 8; k++) { // the hull, bow towards +x
      const u = (k + 8) / 16, half = Math.max(.3, (1.35 + l * .3) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, u - .35) / .65, 2.2))));
      if (k > 5 + l || k < -8 + (3 - l) * .5) continue;
      for (const z of l === 3 || l === 0 ? [-half, -half / 3, half / 3, half] : [-half, half]) put(k * .82, .9 + l * .66, z, .8, .64, l === 3 || l === 0 ? Math.max(.4, half * .66) : .5, l === 3 ? 'wood' : l === 2 ? 'white' : 'green');
    }
    for (let k = 0; k < 14; k++) put(.6, 4 + k * 1.03, 0, .32, 1, .32, 'dark');
    for (let k = 0; k < 8; k++) put(-.4 - k * .85, 4.5, 0, .84, .26, .26, 'dark');
    for (let b = 0; b < 12; b++) { const n = Math.ceil((12 - b) * .55); for (let a = 0; a < n; a++) put(-.1 - a * 1.03, 5.3 + b * .98, .5 * Math.sin((a + .5) / n * 2.6) * (1 - b / 14), 1.03, .98, .14, b === 3 || b === 4 ? 'green' : 'white'); }
    for (let b = 0; b < 11; b++) { const n = Math.ceil((11 - b) * .46); for (let a = 0; a < n; a++) put(1.35 + a * 1.03, 4.4 + b * .98, .45 * Math.sin((a + .5) / n * 2.6) * (1 - b / 14), 1.03, .98, .14, 'white'); }
    for (let k = 0; k < 4; k++) o.push(block(.2 - k * .55, 18.1, 0, .64, .8 - k * .12, .12, 'lamp', 'flag', 0, k));
    return sea(o, 1.05, 0);
  }
  const figures = [lighthouse(), robot(), boat()];
  figures.forEach(f => f.sort((a, b) => a.x - b.x));

  // Labels: one texture with 32 messy values and 96 clean numbers
  const atlas = document.createElement('canvas'); atlas.width = atlas.height = 2048;
  const labels = new T.CanvasTexture(atlas);
  labels.colorSpace = T.NoColorSpace; labels.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const values = [...RAW, ...Array.from({ length: 96 }, (_, i) => String(10 + (i * 37) % 97))];
  function drawLabels() {
    const g = atlas.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 2048);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    values.forEach((v, i) => {
      g.font = `800 ${v.length > 7 ? 46 : v.length > 5 ? 56 : 72}px ${labelFont()}`;
      g.fillText(v, (i % 8) * 256 + 128, Math.floor(i / 8) * 128 + 68);
    });
    labels.needsUpdate = true;
  }
  drawLabels();

  const geo = new T.RoundedBoxGeometry(1, 1, 1, 1, .045);
  // 1 for water, 0 for everything else. Water has soft sides and casts no shadow on itself, or its many thin edges flicker.
  const water = new T.InstancedBufferAttribute(new Float32Array(N), 1); water.setUsage(T.DynamicDrawUsage); geo.setAttribute('aWater', water);
  const attr = (f, n) => new T.InstancedBufferAttribute(new Float32Array(list.flatMap(f)), n);
  geo.setAttribute('aLab', attr(c => [c.raw, 32 + c.num], 2));
  geo.setAttribute('aKind', attr(c => [c.err ? 1 : 0, c.rep], 2));

  const uni = {
    uLabels: { value: labels }, uLabel: { value: 1 }, uGlow: { value: 0 }, uSide: { value: 1 }, uFog: { value: new T.Vector2(60, 110) },
    uInk: { value: new T.Color() }, uErr: { value: new T.Color() }, uDesk: { value: new T.Vector3() }
  };
  function cellMaterial(mirror) {
    const m = new T.MeshStandardMaterial({ roughness: .38, metalness: 0 });
    m.customProgramCacheKey = () => 'cell' + mirror;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, uni);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec2 aLab; attribute vec2 aKind; attribute float aWater; varying float vWater;
          varying vec3 vL; varying vec3 vN; varying vec2 vK; varying float vY; varying float vD; flat varying vec2 vLab;`)
        .replace('#include <project_vertex>', `#include <project_vertex>
          vL = position; vN = normal; vK = aKind; vWater = aWater; vLab = aLab; vD = -mvPosition.z;
          vY = (modelMatrix * instanceMatrix * vec4(position, 1.)).y;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D uLabels; uniform float uLabel, uGlow, uSide; uniform vec2 uFog; uniform vec3 uInk, uErr, uDesk; varying float vWater;
          varying vec3 vL; varying vec3 vN; varying vec2 vK; varying float vY; varying float vD; flat varying vec2 vLab;`)
        // The front of a cell holds the messy value, the back the clean one, which faces out in the bars.
        .replace('#include <color_fragment>', `#include <color_fragment>
          { bool back = vN.z < 0.;
            vec2 p = clamp(vec2(vL.x + .5, back ? .5 - vL.y : vL.y + .5), 0.01, .99);
            float id = floor((back ? vLab.y : vLab.x) + .5);
            vec2 q = vec2((mod(id, 8.) + p.x) / 8., 1. - (floor(id / 8.) + 1. - p.y) / 16.);
            float ink = texture2D(uLabels, q).r * step(.6, abs(vN.z)) * uLabel;
            vec3 col = back ? uInk : mix(uInk, uErr, vK.x);
            diffuseColor.rgb = mix(diffuseColor.rgb, col, ink); }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          totalEmissiveRadiance += diffuseColor.rgb * uGlow * vK.y;`)
        .replace('#include <opaque_fragment>', `
          outgoingLight = mix(outgoingLight, diffuseColor.rgb * uSide, vWater * smoothstep(.0, .9, 1. - abs(normalize(vN).y)));
          #include <opaque_fragment>`)
        // A wave trough can lift the reflection above the water it belongs to. Only draw it below the floor.
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          ${mirror ? 'if (vY > 0.) discard;' : ''}`)
        // Fade into the page itself, after tone mapping, so there is never an edge.
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
          float keep = 1. - smoothstep(uFog.x, uFog.y, vD);
          ${mirror ? 'keep *= .34 * exp(vY * .2);' : ''}
          gl_FragColor.rgb = mix(uDesk, gl_FragColor.rgb, keep);`);
    };
    return m;
  }
  const cells = new T.InstancedMesh(geo, cellMaterial(false), N);
  cells.instanceMatrix.setUsage(T.DynamicDrawUsage);
  cells.setColorAt(0, new T.Color(1, 1, 1));
  cells.instanceColor.setUsage(T.DynamicDrawUsage);
  cells.castShadow = cells.receiveShadow = true;
  cells.frustumCulled = false;
  cells.customDepthMaterial = new T.MeshDepthMaterial();
  cells.customDepthMaterial.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aWater;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nif (aWater > .5) gl_Position = vec4(2., 2., 2., 1.);');
  };
  // The polished floor: the same cells once more, upside down
  const mirror = new T.InstancedMesh(geo, cellMaterial(true), N);
  mirror.instanceMatrix = cells.instanceMatrix; mirror.instanceColor = cells.instanceColor;
  mirror.frustumCulled = false; mirror.scale.y = -1;
  const floor = new T.Mesh(new T.PlaneGeometry(400, 400), new T.ShadowMaterial({ opacity: .16 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  scene.add(cells, mirror, floor);

  // Years written on the floor, and the line that follows repeat sales from the year before the subscription
  const years = newSales.map((_, y) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = labels.anisotropy;
    const m = new T.Mesh(new T.PlaneGeometry(4, 2), new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set((y - 4) * PITCH, .02, 0); m.renderOrder = 2; m.userData.c = c;
    scene.add(m); return m;
  });
  const curve = new T.CatmullRomCurve3(repeat.slice(2).map((n, y) => new T.Vector3((y - 2) * PITCH, n * UNIT + 1, 6.5)), false, 'centripetal');
  const lineMat = new T.MeshStandardMaterial({ roughness: .3, emissive: 0xf4b400, emissiveIntensity: .35, color: 0xf4b400 });
  const line = new T.Mesh(new T.TubeGeometry(curve, 160, .2, 10), lineMat);
  const tipBall = new T.Mesh(new T.SphereGeometry(.55, 24, 16), lineMat);
  line.castShadow = tipBall.castShadow = true;
  scene.add(line, tipBall);
  const lineCount = line.geometry.index.count;

  // The beam from the lighthouse
  const beamGeo = new T.PlaneGeometry(1, 1, 24, 1);
  { const v = beamGeo.attributes.position; for (let i = 0; i < v.count; i++) { const t = v.getX(i) + .5; v.setXYZ(i, 0, v.getY(i) * (1 + t * 6), .6 + t * 26); } }
  const fade = document.createElement('canvas'); fade.width = 128; fade.height = 32;
  { const g = fade.getContext('2d'), im = g.createImageData(128, 32); for (let y = 0; y < 32; y++) for (let x = 0; x < 128; x++) { const e = Math.sin((y + .5) / 32 * Math.PI); im.data.set([255, 255, 255, 255 * Math.pow(1 - x / 127, 1.4) * e], (y * 128 + x) * 4); } g.putImageData(im, 0, 0); }
  const beamMat = new T.MeshBasicMaterial({ color: 0xffc21a, map: new T.CanvasTexture(fade), transparent: true, depthWrite: false, side: 2 /* both */, toneMapped: false });
  const beam = new T.Group();
  // Crossed sheets of light read as a cone from every side
  for (let k = 0; k < 4; k++) { const m = new T.Mesh(beamGeo, beamMat); m.rotation.z = k * Math.PI / 4; m.renderOrder = 3; beam.add(m); }
  beam.position.y = 18.1; scene.add(beam);

  // ---------- Colours, read from the page's own tokens ----------
  const pal = {};
  function theme() {
    const css = getComputedStyle(document.documentElement), get = n => css.getPropertyValue(n).trim();
    const dark = get('--b-deep') === '1' || matchMedia('(prefers-color-scheme: dark)').matches; // --b-deep: a page with a deep ground colour is lit like night
    // A --b-<name> token on the page wins, otherwise the block gets the standard colour (light, dark)
    const c = v => new T.Color(v), b = (name, light, night = light) => c(get('--b-' + name) || (dark ? night : light));
    pal.cell = b('cell', '#ffffff', '#2b343f'); pal.err = b('err', '#ffe3db', '#4a2622');
    pal.fresh = b('fresh', '#a5d3c9', '#3d6d66'); pal.rep = b('rep', '#0a7a67', '#2fae93'); pal.faded = b('faded', '#b4c3c8', '#3b4c56');
    uni.uInk.value.set(get('--b-ink') || get('--ink')); uni.uErr.value.copy(b('errink', '#c6361b', '#ff8a6b'));
    pal.white = b('white', '#ffffff', '#aeb9c2'); pal.paper = b('paper', '#ffffff', '#8f9aa5'); pal.green = pal.rep; pal.dark = b('dark', '#1b2430', '#11161c');
    pal.lamp = b('lamp', '#ffb800'); pal.rock = b('rock', '#8d98a4', '#3a434e'); pal.rock2 = b('rock2', '#a9b3bd', '#4a5561');
    pal.sea = b('sea', '#8fcabf', '#1c5a55'); pal.foam = b('foam', '#d9f0eb', '#3f8a80'); pal.red = b('red', '#f08a70', '#c2583f'); pal.wood = b('wood', '#e2b04a', '#8a6420');
    lineMat.color.copy(b('curve', '#f4b400')); lineMat.emissive.copy(lineMat.color); beamMat.color.copy(b('beam', '#ffc21a'));
    const d = c(get('--desk')); renderer.setClearColor(d, 1);
    const s = d.clone().convertLinearToSRGB(); uni.uDesk.value.set(s.r, s.g, s.b);
    uni.uSide.value = dark ? .5 : .78;
    pal.beam = dark ? .5 : .62;
    pal.glow = dark ? .38 : 0;
    scene.environmentIntensity = dark ? .4 : .62; sun.intensity = dark ? 2.1 : 2.3;
    floor.material.opacity = dark ? .5 : .17;
    years.forEach((m, y) => {
      const g = m.userData.c.getContext('2d'); g.clearRect(0, 0, 256, 128);
      g.fillStyle = get('--ink'); g.font = '800 84px ' + labelFont(); g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText("'" + (18 + y), 128, 68); m.material.map.needsUpdate = true;
    });
    dirty = true;
  }

  // ---------- Camera ----------
  // Each step has a point of view and a box that must fit inside the free part of the screen.
  const views = [
    { yaw: -.15, pitch: .2, box: [-10, 0, -7, 10, 23, 7] },
    { yaw: -.72, pitch: .3, box: [-19, 0, -1, 19, 17.5, 3] },
    { yaw: .36, pitch: .24, box: [-19.5, 0, -3, 19.5, 10.5, 8] },
    { yaw: .5, pitch: .3, box: [-7.5, 0, -5, 7.5, 21.5, 5] },
    { yaw: -.3, pitch: .24, box: [-12, 0, -2, 12, 13.5, 3] },
    { yaw: .5, pitch: .2, box: [-7.5, 0, -5, 7.5, 18, 5] }
  ];
  let W = 1, H = 1, area = { x: 0, y: 0, w: 1, h: 1 };
  const FOV = .5, dir = new T.Vector3(), right = new T.Vector3(), upv = new T.Vector3(), corner = new T.Vector3();
  function solve(v) {
    const [x0, y0, z0, x1, y1, z1] = v.box, c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
    dir.set(Math.sin(v.yaw) * Math.cos(v.pitch), Math.sin(v.pitch), Math.cos(v.yaw) * Math.cos(v.pitch));
    right.set(Math.cos(v.yaw), 0, -Math.sin(v.yaw)); upv.crossVectors(dir, right);
    const ty = Math.tan(FOV / 2), tx = ty * area.w / area.h; let dist = 0;
    for (let i = 0; i < 8; i++) {
      corner.set((i & 1 ? x1 : x0) - c[0], (i & 2 ? y1 : y0) - c[1], (i & 4 ? z1 : z0) - c[2]);
      const z = corner.dot(dir);
      dist = Math.max(dist, z + Math.abs(corner.dot(right)) / tx, z + Math.abs(corner.dot(upv)) / ty);
    }
    return { yaw: v.yaw, pitch: v.pitch, dist, c };
  }
  let solved = [];
  // One free rectangle per step, in CSS pixels. heroEnd is where the intro lets go and starts scrolling away.
  let heroEnd = 1e9, scrolled = 0;
  function layout(rects, end) {
    heroEnd = end;
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    solved = views.map((v, i) => { area = rects[i]; return { ...solve(v), a: area }; });
    dirty = true;
  }
  const look = new T.Vector3();
  let orbit = 0, orbitGoal = 0, sway = 0, swayGoal = 0;
  function aim(s) {
    const i = Math.min(4, Math.floor(s)), f = ease(clamp(s - i)), A = solved[i], B = solved[i + 1], m = k => lerp(A[k], B[k], f);
    const yaw = m('yaw') + orbit + sway, pitch = m('pitch'), dist = m('dist') * (1 + Math.sin(f * Math.PI) * .12);
    look.set(...[0, 1, 2].map(k => lerp(A.c[k], B.c[k], f)));
    const a = {}; for (const k of 'xywh') a[k] = lerp(A.a[k], B.a[k], f);
    const top = (v, k) => v.a.y - (k > 2 ? scrolled : Math.max(0, scrolled - heroEnd));
    a.y = lerp(top(A, i), top(B, i + 1), f);
    camera.fov = 2 * Math.atan(Math.tan(FOV / 2) * H / a.h) * 180 / Math.PI; camera.aspect = W / H;
    camera.position.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(dist).add(look);
    camera.position.y = Math.max(1, camera.position.y);
    camera.lookAt(look);
    camera.setViewOffset(W, H, W / 2 - a.x - a.w / 2, H / 2 - a.y - a.h / 2, W, H);
    camera.updateMatrixWorld();
    // Fog sits close on the storm, so it runs out into the page, and far behind everything else.
    const clear = s < 1 ? f : 1;
    uni.uFog.value.set(dist + lerp(4, 40, clear), dist + lerp(30, 90, clear));
  }

  // ---------- One frame ----------
  const X = new T.Vector3(1, 0, 0), q = new T.Quaternion(), q2 = new T.Quaternion(), p = new T.Vector3(), sc = new T.Vector3(), mat = new T.Matrix4(), col = new T.Color();
  const mcol = cells.instanceColor;
  // Where a block sits in figure v right now, moving parts included
  const swell = (x, z, t) => .34 * Math.sin(x * .42 + t * 1.5) + .26 * Math.sin(z * .55 - t * 1.1 + x * .2);
  const Y = new T.Vector3(0, 1, 0), Z = new T.Vector3(0, 0, 1), FLIP = new T.Quaternion(1, 0, 0, 0), q3 = new T.Quaternion(), tiltQ = new T.Quaternion();
  function figure(v, i, time, P, Q, S, C) {
    const b = figures[v][i]; let x = b.x, y = b.y, z = b.z, turn = b.turn, roll = 0;
    const hop = Math.sin(Math.min(1, poked * 1.5) * Math.PI) * 2.2;
    const boatPart = b.part === 'boat' || b.part === 'flag';
    if (b.part === 'sea') {
      if (v < 2) y += swell(x, z, time * .75);
      else { // calm water that slides past the boat, calmest along the hull
        const far = Math.hypot(x, z);
        y += swell(x + sailX, z + sailZ, time * .7) * lerp(.3, .7, ease(clamp((far - 5) / 9))) + (poked < 1 ? Math.sin(far * .9 - poked * 14) * (1 - poked) * .4 : 0);
      }
    }
    else if (v === 1) {
      const breathe = Math.sin(time * 2.2) * .08;
      if (b.part === 'body') y += (y > 1.5 ? breathe : 0) + hop;
      if (b.part === 'head' || b.part === 'eye') {
        turn = gaze.x * .55; y += breathe * 1.6 + hop * 1.15; const cx = x, cz = z;
        if (b.part === 'eye') { x += gaze.x * .35; y += gaze.y * .35; }
        const ex = b.part === 'eye' ? x : cx; x = ex * Math.cos(turn) + cz * Math.sin(turn); z = cz * Math.cos(turn) - ex * Math.sin(turn);
      }
      if (b.part === 'armL' || b.part === 'armR') y += hop + Math.sin(time * 3.2 + (b.part === 'armL' ? 0 : 1.6)) * .18 * b.extra + b.extra * .16;
      if (b.part === 'toss') { // work flies from the mess, over the robot, to the stacks
        const t = (time * .16 + b.extra) % 1; x = lerp(-10, 11, t); y = 4 + Math.sin(t * Math.PI) * 11.5; z = lerp(.5, 0, t) + 1.2; turn = t * 6.28; roll = (1 - ease(t)) * 7;
      }
      if (b.part === 'mess') roll = b.extra;
    } else if (boatPart) {
      if (b.part === 'flag') z += Math.sin(time * 5 - b.extra * 1.1) * .1 * b.extra;
      // Smooth sailing: a slow, small rock that never depends on the visitor. Finger or mouse only turns the bow.
      const h = Math.sin(time * .8) * .1 + hop * .2, pi = Math.sin(time * .7) * .014, ro = Math.sin(time * .55) * .02;
      const y1 = y - ro * z + pi * x, z1 = z + ro * y, x1 = x - pi * y;
      x = x1 * Math.cos(helm) + z1 * Math.sin(helm); z = z1 * Math.cos(helm) - x1 * Math.sin(helm); y = y1 + h + .5; turn = helm; roll = pi;
    }
    P.set(x, y, z); Q.setFromAxisAngle(Y, turn); wet = b.part === 'sea' ? 1 : 0;
    if (roll) Q.multiply(tiltQ.setFromAxisAngle(Z, roll));
    Q.multiply(FLIP); S.set(b.w, b.h, b.d); C.copy(pal[b.tone]);
  }
  let wet = 0; // is the block that figure() placed last water?
  const pB = new T.Vector3(), sB = new T.Vector3(), cB = new T.Color(), qSpin = new T.Quaternion();
  function place(s, time, intro) {
    const seg = Math.min(4, Math.floor(s)), f = clamp(s - seg);
    for (let i = 0; i < N; i++) {
      const c = list[i]; wet = 0;
      if (seg === 0) { // out of the storm, straight into the bars, from the first year to the last
        const th = c.th + time * c.om, open = 1 + (1 - intro) * 2.2;
        const x0 = Math.cos(th) * c.r * open, z0 = Math.sin(th) * c.r * .8 * open, y0 = c.hy + Math.sin(time * .7 + c.bob) * .6 + (1 - intro) * (14 + c.late * 30);
        const t = ease(clamp(f * 1.7 - (c.y / 8 * .45 + c.layer / 11 * .25)));
        p.set(lerp(x0 + c.ox, c.bx, t), lerp(y0 + c.oy, c.by, t) + Math.sin(t * Math.PI) * (3 + c.late * 4), lerp(z0 + c.oz, c.bz, t));
        q.setFromAxisAngle(c.ax, c.a0 + time * c.spin); q.slerp(FLIP, t);
        sc.set(lerp(2.2, c.w, t), lerp(1.1, c.h, t), lerp(.3, c.d, t));
        col.copy(c.err ? pal.err : pal.cell).lerp(c.rep ? pal.rep : pal.fresh, t);
      } else if (seg === 1) {
        const t = ease(clamp(f * 1.5 - c.y / 9 * .5));
        p.set(c.bx, lerp(c.by, c.sy, ease(clamp(t * 1.5 - .5))) + (c.rep ? Math.sin(t * Math.PI) * 2.5 : 0), lerp(c.bz, c.sz, ease(clamp(t * 1.5))));
        q.setFromAxisAngle(X, Math.PI);
        sc.set(c.w, c.h, c.d);
        col.copy(c.rep ? pal.rep : pal.fresh); if (!c.rep) col.lerp(pal.faded, t);
      } else {
        // Between figures every block takes a detour through the air
        const t = ease(clamp(f * 1.5 - c.late * .5)), air = Math.sin(t * Math.PI);
        if (seg === 2) { p.set(c.bx, c.sy, c.sz); q.setFromAxisAngle(X, Math.PI); sc.set(c.w, c.h, c.d); col.copy(c.rep ? pal.rep : pal.faded); }
        else if (t < 1) figure(seg - 3, i, time, p, q, sc, col);
        if (t > 0) {
          const was = wet;
          figure(seg - 2, i, time, pB, q3, sB, cB);
          wet = lerp(was, wet, t); p.lerp(pB, t); q.slerp(q3, t); sc.lerp(sB, t); col.lerp(cB, t);
          if (air > .001) {
            const a = air * 1.1, x = p.x, z = p.z; p.x = x * Math.cos(a) + z * Math.sin(a); p.z = z * Math.cos(a) - x * Math.sin(a);
            p.y += air * (3 + c.late * 9); q.multiply(qSpin.setFromAxisAngle(c.ax, t * Math.PI * 2));
          }
        }
      }
      if (picked >= 0 && seg === 1 && c.y !== picked) col.lerp(pal.faded, .75 * pickAmt);
      water.array[i] = wet; mat.compose(p, q, sc); mat.toArray(cells.instanceMatrix.array, i * 16); col.toArray(mcol.array, i * 3);
    }
    cells.instanceMatrix.needsUpdate = true; mcol.needsUpdate = true; water.needsUpdate = true;
    uni.uLabel.value = 1 - ease(clamp((s - .3) / .6)) * .94;
    uni.uGlow.value = pal.glow * ease(clamp(s - .2)) * (1 - ease(clamp(s - 2)));
    const front = ease(clamp(s - 1));
    years.forEach((m, y) => { m.material.opacity = ease(clamp((s - .55) * 3 - y * .06)) * (1 - ease(clamp((s - 2) * 4))); m.visible = m.material.opacity > .01; m.position.z = lerp(3, 9.6, front); });
    const d = ease(clamp((s - 1.55) / .45)) * (1 - ease(clamp((s - 2) * 4)));
    line.visible = tipBall.visible = d > .01;
    if (line.visible) { line.geometry.setDrawRange(0, Math.floor(lineCount * d / 60) * 60); curve.getPointAt(clamp(d), tipBall.position); }
    const b = ease(clamp((s - 2.75) / .25)) * (1 - ease(clamp((s - 3) * 5)));
    beam.visible = b > .01;
    if (beam.visible) { beamMat.opacity = b * pal.beam; beam.rotation.y = beamAt; beam.rotation.x = .1; }
  }

  // ---------- Touch ----------
  const ray = new T.Raycaster(), ndc = new T.Vector2(), hit = new T.Vector3(), box = new T.Box3();
  const cast = (x, y) => { ndc.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(ndc, camera); return ray.ray; };
  let wind = null;
  function push(x, y, power, reach) { // cells near the finger are pushed away from it
    const r = cast(x, y);
    for (const c of list) {
      const th = c.th + clock * c.om;
      p.set(Math.cos(th) * c.r + c.ox, c.hy + c.oy, Math.sin(th) * c.r * .8 + c.oz);
      r.closestPointToPoint(p, hit); p.sub(hit); const d = p.length() || .01;
      if (d > reach) continue;
      const k = power * (1 - d / reach) / d; c.vx += p.x * k; c.vy += Math.max(p.y * k, -4); c.vz += p.z * k;
    }
  }
  let picked = -1, pickAmt = 0;
  function pick(x, y) {
    const r = cast(x, y); let best = -1, near = 1e9;
    const apart = s > 1.5;
    newSales.forEach((n, k) => {
      const cx = (k - 4) * PITCH;
      (apart ? [[n, -2.5], [repeat[k], 6.5]] : [[n + repeat[k], 0]]).forEach(([v, z]) => {
        box.min.set(cx - 2, 0, z - 1.6); box.max.set(cx + 2, v * UNIT + 1, z + (apart && z < 0 ? 1.6 : 4));
        if (r.intersectBox(box, hit)) { const d = hit.distanceTo(r.origin); if (d < near) { near = d; best = k; } }
      });
    });
    picked = best === picked ? -1 : best; pickAmt = picked < 0 ? 0 : 1; dirty = true;
    return picked;
  }
  // Where on screen a year's top is, for the HTML label
  function anchor(k) {
    const apart = ease(clamp(s - 1)), h = lerp(newSales[k] + repeat[k], Math.max(repeat[k], 0), apart) * UNIT;
    hit.set((k - 4) * PITCH, h + 1.6, lerp(0, 6.5, apart)).project(camera);
    return { x: (hit.x + 1) / 2 * W, y: (1 - hit.y) / 2 * H };
  }

  // ---------- The loop: it only runs when something moves ----------
  const gaze = { x: 0, y: 0 }, gazeGoal = { x: 0, y: 0, until: -9 };
  let poked = 9, helm = 0, helmGoal = 0, sailX = 0, sailZ = 0, beamAt = .9;
  let s = 0, goal = 0, clock = 0, last = 0, raf = 0, visible = true, dirty = true, born = reduce ? 1 : 0, slow = 0, frames = 0, onframe = null;
  function render() { aim(s); place(s, clock, 1 - Math.pow(1 - born, 3)); renderer.render(scene, camera); dirty = false; if (onframe) onframe(s); }
  function tick(now) {
    raf = 0;
    const gap = (now - last) / 1000, dt = Math.min(.05, Math.max(.001, gap)); last = now;
    // Drop the resolution if the phone cannot keep up
    if (gap < .25 && dpr > 1.5) { slow += gap > .026 ? 1 : 0; if (++frames === 60) { if (slow > 30) { dpr = Math.max(1.5, dpr - .5); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); } slow = frames = 0; } }
    // Follow the finger closely, and catch up faster the further the page is ahead
    const pace = 1.6 + Math.max(0, Math.abs(goal - s) - .6) * 2.5;
    const ds = clamp((goal - s) * (1 - Math.exp(-dt * 9)), -pace * dt, pace * dt);
    s = Math.abs(goal - s) < .0008 ? goal : s + ds;
    born = Math.min(1, born + dt / 2.2);
    orbit += (orbitGoal - orbit) * (1 - Math.exp(-dt * 8)); sway += (swayGoal - sway) * (1 - Math.exp(-dt * 4));
    const storm = s < 1 && !reduce;
    if (storm) {
      clock += dt;
      if (wind) { push(wind.x, wind.y, 26 * dt * 10, 5); wind = null; }
      const damp = Math.exp(-dt * 2.2);
      for (const c of list) {
        c.vx = (c.vx - c.ox * 5 * dt) * damp; c.vy = (c.vy - c.oy * 5 * dt) * damp; c.vz = (c.vz - c.oz * 5 * dt) * damp;
        c.ox += c.vx * dt; c.oy = Math.max(1 - c.hy, c.oy + c.vy * dt); c.oz += c.vz * dt;
      }
    }
    const alive = s > 2 && !reduce;
    if (alive) {
      clock += dt; poked += dt;
      // With no finger or mouse around, the figures look about on their own
      const own = clock > gazeGoal.until, gx = own ? Math.sin(clock * .6) * .8 : gazeGoal.x, gy = own ? 0 : gazeGoal.y, k = 1 - Math.exp(-dt * 5);
      gaze.x += (gx - gaze.x) * k; gaze.y += (gy - gaze.y) * k;
      helmGoal = -gaze.x * .5; helm += (helmGoal - helm) * (1 - Math.exp(-dt * .9));
      sailX += Math.cos(helm) * 1.3 * dt; sailZ -= Math.sin(helm) * 1.3 * dt; // distance covered, so a turn never makes the water jump
      const to = own ? beamAt + dt * .7 : gaze.x * 1.5 + .5, turns = Math.PI * 2;
      if (own) beamAt = to; else { let d = (to - beamAt) % turns; if (d > Math.PI) d -= turns; if (d < -Math.PI) d += turns; beamAt += d * k; }
      if (poked < 1) beamAt += dt * 9 * (1 - poked);
    }
    const moving = storm || alive || s !== goal || Math.abs(orbitGoal - orbit) + Math.abs(swayGoal - sway) > .0005;
    if (moving || dirty) render();
    if (visible && moving) raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf && visible) { last = performance.now() - 16; raf = requestAnimationFrame(tick); } }

  theme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { theme(); wake(); });
  addEventListener('udtryk', () => { theme(); wake(); document.fonts?.load('800 72px ' + labelFont()).then(() => { drawLabels(); theme(); wake(); }).catch(() => {}); });
  if (document.fonts) document.fonts.load('800 72px ' + labelFont()).then(() => { drawLabels(); theme(); wake(); }).catch(() => {});

  return {
    count: N,
    layout(r, end) { layout(r, end); wake(); },
    go(v, jump) { if (v !== goal) { orbitGoal = 0; } goal = v; if (jump) s = v; dirty = true; wake(); },
    show(v) { visible = v; if (v) wake(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
    blow(x, y) { wind = { x, y }; wake(); },
    burst(x, y) { push(x, y, 26, 11); wake(); },
    turn(d) { orbitGoal = clamp(orbitGoal + d, -.8, .8); wake(); },
    lean(v) { swayGoal = v; wake(); },
    pick(x, y) { const k = pick(x, y); wake(); return k; },
    scroll(y) { scrolled = y; dirty = true; wake(); },
    watch(x, y) { gazeGoal.x = clamp(x, -1, 1); gazeGoal.y = clamp(y, -1, 1); gazeGoal.until = clock + 2.5; },
    poke() { if (poked > 1) poked = 0; wake(); },
    unpick() { if (picked >= 0) { picked = -1; pickAmt = 0; dirty = true; wake(); } },
    anchor, onframe(f) { onframe = f; }
  };
}
