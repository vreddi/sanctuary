import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { FALL, landing, spring, step } from './motion';

export type SceneStep = 'sign-in' | 'sign-up' | 'verify' | 'arrive';

// Night keeps the same clay world: cool dim moonlight, and the warm door becomes the main light.
const THEMES = {
  light: {
    bg: '#ece8e2',
    ground: '#dad7d2',
    plinth: '#f6f3ee',
    keystone: '#3a3633',
    sky: '#fff8ee',
    floor: '#cfc6ba',
    hemi: 0.5,
    sun: '#fff1dc',
    sunPower: 3.1,
    env: 0.32,
    exposure: 1.05,
    warm: 8,
    keyGlow: 0,
  },
  dark: {
    // Lighter than they render: the tone mapper deepens dark colours, these land near #1d1b1a.
    bg: '#3a3735',
    ground: '#4d4945',
    plinth: '#5a554f',
    keystone: '#f6f3ee',
    sky: '#aab4d4',
    floor: '#262220',
    hemi: 0.45,
    sun: '#d6dcff',
    sunPower: 1.9,
    env: 0.14,
    exposure: 1,
    warm: 30,
    keyGlow: 1,
  },
};

const SUNS = 6;
const FOV = 27;
const CAM_HOME = new THREE.Vector3(6.3, 6, 20.4);
// On arrival the camera cranes round to face the open door and leaves the top of the frame for the welcome.
const CAM_INSIDE = new THREE.Vector3(2.4, 4.8, 19.6);
const LOOK_HOME = new THREE.Vector3(0.15, 2.75, 0);
const LOOK_INSIDE = new THREE.Vector3(0.1, 4.1, 0);
const KEY_FLOAT = new THREE.Vector3(1, 3, 2.4);
const KEY_HOLE = new THREE.Vector3(0.5, 1.55, 0.75);

type Piece = {
  object: THREE.Object3D;
  homeY: number;
  /** Its lowest point, relative to its origin, so it squashes against the floor. */
  base: number;
  shown: boolean;
  t0: number;
  gone: number;
};

/**
 * Builds the sign-in scene inside `host` and returns its controls. It draws a frame only while something moves.
 * Throws where WebGL is missing or software-only, so the caller can show a still image instead.
 */
export function createScene(host: HTMLElement) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let still = calm.matches;
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'display:block;width:100%;height:100%';
  const renderer = new THREE.WebGLRenderer({
    canvas,
    failIfMajorPerformanceCaveat: true,
  });
  host.append(canvas);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // Shadows are redrawn only on frames where something that casts one moved.
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const scene = new THREE.Scene();
  const background = new THREE.Color();
  scene.background = background;
  const fog = new THREE.Fog(background, 25, 44);
  scene.fog = fog;
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(
    new RoomEnvironment(),
    0.04,
  ).texture;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 90);

  // The object colours are the design tokens in theme.css.
  const tokens = getComputedStyle(host);
  const token = (name: string) =>
    tokens.getPropertyValue(`--color-${name}`).trim();

  // Seeded so every visit draws the same speckles.
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  function canvasTexture(
    w: number,
    h: number,
    draw: (g: CanvasRenderingContext2D) => void,
  ) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    if (g) draw(g);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  const grain = canvasTexture(256, 256, (g) => {
    const img = g.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 118 + rand() * 20;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
  });
  grain.repeat.set(3, 3);
  const speckle = canvasTexture(512, 512, (g) => {
    g.fillStyle = token('stone');
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) {
      g.fillStyle =
        rand() > 0.35
          ? `rgba(70,58,44,${0.25 + rand() * 0.45})`
          : `rgba(255,252,245,${0.5 + rand() * 0.4})`;
      g.beginPath();
      g.ellipse(
        rand() * 512,
        rand() * 512,
        0.8 + rand() * 2.6,
        0.8 + rand() * 2,
        rand() * 3,
        0,
        7,
      );
      g.fill();
    }
  });
  speckle.colorSpace = THREE.SRGBColorSpace;
  const glowMap = canvasTexture(8, 256, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#fff3d6');
    grad.addColorStop(0.55, '#ffd795');
    grad.addColorStop(1, '#ffb85e');
    g.fillStyle = grad;
    g.fillRect(0, 0, 8, 256);
  });
  glowMap.colorSpace = THREE.SRGBColorSpace;

  const clay = (
    color: string,
    extra: THREE.MeshStandardMaterialParameters = {},
  ) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.92,
      bumpMap: grain,
      bumpScale: 0.35,
      ...extra,
    });
  const stone = clay('#ffffff', { map: speckle });
  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material) =>
    new THREE.Mesh(geometry, material);

  function shadowed<T extends THREE.Object3D>(object: T) {
    object.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true;
    });
    return object;
  }

  const pieces: Piece[] = [];
  function piece(
    object: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    turn = 0,
  ) {
    object.position.set(x, y, z);
    object.rotation.y = turn;
    scene.add(shadowed(object));
    const base = new THREE.Box3().setFromObject(object).min.y - y;
    const p = { object, homeY: y, base, shown: false, t0: 0, gone: -1 };
    object.visible = false;
    pieces.push(p);
    return p;
  }

  // Ground and plinth.
  const groundClay = new THREE.MeshStandardMaterial({ roughness: 1 });
  const ground = mesh(new THREE.CircleGeometry(60, 64), groundClay);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.34;
  ground.receiveShadow = true;
  scene.add(ground);

  const rim = [new THREE.Vector2(0, -0.34)];
  for (let i = 12; i >= 0; i--) {
    const a = (i / 12) * (Math.PI / 2);
    rim.push(
      new THREE.Vector2(3.95 + Math.cos(a) * 0.17, -0.17 - Math.sin(a) * 0.17),
    );
  }
  for (let i = 12; i >= 0; i--) {
    const a = (i / 12) * (Math.PI / 2);
    rim.push(
      new THREE.Vector2(3.95 + Math.sin(a) * 0.17, -0.17 + Math.cos(a) * 0.17),
    );
  }
  rim.push(new THREE.Vector2(0, 0));
  const plinthClay = clay('#ffffff', { bumpMap: null });
  scene.add(shadowed(mesh(new THREE.LatheGeometry(rim, 128), plinthClay)));

  // Four domain blocks: two pillars, placed bottom row first.
  const W = 1.36;
  const H = 1.38;
  const block = () => new RoundedBoxGeometry(W, H, W, 8, 0.13);
  const blocks = [
    piece(mesh(block(), clay(token('sage'))), -1.62, H / 2, 0, 0.05),
    piece(mesh(block(), clay(token('blush'))), 1.62, H / 2, 0, -0.06),
    piece(
      mesh(block(), clay(token('apricot'))),
      -1.6,
      H * 1.5 + 0.01,
      0.02,
      -0.04,
    ),
    piece(mesh(block(), clay(token('sky'))), 1.6, H * 1.5 + 0.01, 0.02, 0.03),
  ];

  // Arch stones: ring sectors extruded with a soft bevel.
  const springY = H * 2 + 0.03;
  const bevel = 0.09;
  function sector(from: number, to: number, depth: number) {
    const s = new THREE.Shape();
    const a0 = THREE.MathUtils.degToRad(from);
    const a1 = THREE.MathUtils.degToRad(to);
    s.absarc(0, 0, 2.3 - bevel, a0, a1, false);
    s.absarc(0, 0, 0.94 + bevel, a1, a0, true);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {
      depth: depth - 2 * bevel,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 6,
      curveSegments: 40,
    });
    g.translate(0, 0, -depth / 2 + bevel);
    return g;
  }
  const keystone = clay('#ffffff', { roughness: 0.85 });
  const arch = [
    piece(mesh(sector(103, 178.5, W), stone), 0, springY + bevel, 0),
    piece(mesh(sector(1.5, 77, W), stone), 0, springY + bevel, 0),
    piece(mesh(sector(79, 101, W + 0.08), keystone), 0, springY + bevel, 0),
  ];

  // The warm room behind the door, and the sun that rises in it on arrival.
  const glow = mesh(
    new THREE.PlaneGeometry(1.9, 3.8),
    new THREE.MeshBasicMaterial({ map: glowMap }),
  );
  glow.position.set(0, 1.9, -0.55);
  const dawn = mesh(
    new THREE.SphereGeometry(0.62, 48, 32),
    new THREE.MeshStandardMaterial({
      color: '#ffc266',
      emissive: '#ff9a2e',
      emissiveIntensity: 0.6,
      roughness: 0.9,
    }),
  );
  dawn.position.set(0.05, 0, -0.2);
  const warm = new THREE.PointLight('#ffb65c', 0, 6, 1.8);
  warm.position.set(0.1, 1, 0.8);
  scene.add(glow, dawn, warm);

  // Door, hinged on its left edge.
  function doorOutline(inset: number) {
    const s = new THREE.Shape();
    s.moveTo(inset, inset);
    s.lineTo(1.74 - inset, inset);
    s.lineTo(1.74 - inset, springY - 0.16);
    s.absarc(0.87, springY - 0.16, 0.87 - inset, 0, Math.PI, false);
    s.lineTo(inset, inset);
    return s;
  }
  const slab = (inset: number, depth: number, edge: number) =>
    new THREE.ExtrudeGeometry(doorOutline(inset), {
      depth,
      bevelSize: edge,
      bevelThickness: edge,
      bevelSegments: 4,
      curveSegments: 32,
    });
  const hinge = new THREE.Group();
  const panel = mesh(slab(0.22, 0.03, 0.025), clay('#ebe5db'));
  panel.position.z = 0.115;
  const knob = mesh(
    new THREE.SphereGeometry(0.13, 32, 24),
    clay(token('apricot'), { roughness: 0.6 }),
  );
  knob.position.set(1.36, 1.45, 0.27);
  hinge.add(mesh(slab(0, 0.1, 0.03), clay('#f6f3ee')), panel, knob);
  const door = piece(hinge, -0.87, 0.07, 0.42);

  // Props.
  const props = [
    piece(
      mesh(new RoundedBoxGeometry(2.3, 0.08, 1.2, 4, 0.04), stone),
      0.1,
      0.04,
      1.45,
    ),
    piece(mesh(new THREE.SphereGeometry(0.56, 64, 48), stone), 2.8, 0.56, 1.7),
  ];
  const plant = new THREE.Group();
  const pot = mesh(
    new THREE.CylinderGeometry(0.36, 0.3, 0.5, 48),
    clay(token('stone')),
  );
  pot.position.y = 0.25;
  const leaf = (r: number, color: string, x: number, y: number, z: number) => {
    const m = mesh(new THREE.SphereGeometry(r, 48, 32), clay(color));
    m.position.set(x, y, z);
    return m;
  };
  plant.add(
    pot,
    leaf(0.46, '#6f9f79', 0, 0.82, 0),
    leaf(0.3, token('sage'), 0.28, 1.16, 0.12),
    leaf(0.24, '#8fbb97', -0.22, 1.2, -0.1),
  );
  props.push(piece(plant, -2.8, 0, 1.7));

  // The key that floats in front of the locked door. At night it carries its own light.
  const key = new THREE.Group();
  const keyClay = clay(token('apricot'), {
    roughness: 0.55,
    emissive: token('apricot'),
  });
  const shaft = mesh(new RoundedBoxGeometry(0.2, 0.95, 0.2, 4, 0.08), keyClay);
  shaft.position.y = -0.82;
  const tooth = (y: number) => {
    const m = mesh(new RoundedBoxGeometry(0.3, 0.17, 0.18, 3, 0.05), keyClay);
    m.position.set(0.2, y, 0);
    return m;
  };
  key.add(
    mesh(new THREE.TorusGeometry(0.3, 0.11, 24, 48), keyClay),
    shaft,
    tooth(-1.16),
    tooth(-0.9),
  );
  key.scale.setScalar(0);
  const keyLight = new THREE.PointLight('#ffb65c', 0, 5, 1.8);
  scene.add(shadowed(key), keyLight);

  // Lighting: a ring of suns stands in for one soft area light.
  const hemi = new THREE.HemisphereLight();
  scene.add(hemi);
  const suns = Array.from({ length: SUNS }, (_, i) => {
    const a = (i / SUNS) * Math.PI * 2;
    const sun = new THREE.DirectionalLight();
    sun.position.set(-8 + Math.cos(a) * 1.9, 10 + Math.sin(a) * 1.9, 6.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, {
      left: -8,
      right: 8,
      top: 8,
      bottom: -8,
      near: 1,
      far: 40,
    });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 2.5;
    scene.add(sun);
    return sun;
  });

  const composer = new EffectComposer(
    renderer,
    new THREE.WebGLRenderTarget(1, 1, {
      samples: 4,
      type: THREE.HalfFloatType,
    }),
  );
  composer.addPass(new RenderPass(scene, camera));
  const gtao = new GTAOPass(scene, camera, 1, 1);
  gtao.updateGtaoMaterial({
    radius: 0.7,
    distanceExponent: 1.4,
    thickness: 1.2,
    scale: 1.15,
    samples: 16,
  });
  composer.addPass(gtao);
  composer.addPass(new OutputPass());

  // --- Motion -------------------------------------------------------------
  const swing = spring(0, 46, 7.5); // door angle, with a little bounce at the end
  const lit = spring(0, 30, 11); // light behind the door
  const keyIn = spring(0, 120, 13); // key size
  const keyFly = spring(0, 60, 13); // key from its float to the lock
  const dolly = spring(0, 9, 6); // camera craning round to face the door
  const px = spring(0, 40, 12); // camera drift with the pointer
  const py = spring(0, 40, 12);

  let theme = THEMES.light;
  let now = 0;
  let current: SceneStep | undefined;
  let count = 0;
  let dirty = true;
  let raf = 0;
  let last = 0;
  let later: { at: number; run: () => void }[] = [];
  const after = (delay: number, run: () => void) =>
    later.push({ at: now + delay, run });

  function place(p: Piece) {
    const { object } = p;
    if (!p.shown) {
      const t = (now - p.gone) / 0.16;
      if (p.gone < 0 || t >= 1) {
        // Reports movement once more as it disappears, so a frame is drawn without it.
        const leaving = object.visible;
        object.visible = false;
        return leaving;
      }
      object.scale.setScalar(1 - t);
      return true;
    }
    const t = now - p.t0;
    object.visible = t >= 0;
    if (t < 0) return true;
    const { lift, stretch, moving } = landing(t);
    const wide = 1 / Math.sqrt(stretch);
    object.scale.set(wide, stretch, wide);
    object.position.y = p.homeY + p.base * (1 - stretch) + lift;
    return moving;
  }

  const gaze = new THREE.Vector3();
  function update(dt: number) {
    now += dt;
    const due = later.filter((job) => job.at <= now);
    later = later.filter((job) => job.at > now);
    due.forEach((job) => job.run());

    let moved = false; // something that casts a shadow moved
    for (const p of pieces) moved = place(p) || moved;
    for (const s of [swing, keyIn, keyFly]) moved = step(s, dt) || moved;
    let camMoved = false;
    for (const s of [lit, dolly, px, py]) camMoved = step(s, dt) || camMoved;

    hinge.rotation.y = swing.x;
    warm.intensity = theme.warm * lit.x;
    dawn.position.y = -0.75 + Math.max(0, (lit.x - 0.25) / 0.75);
    glow.visible = dawn.visible = arch.every(
      (p) => p.shown && now - p.t0 > FALL,
    );
    const size = Math.max(0, keyIn.x);
    key.visible = size > 0.01;
    if (key.visible) {
      key.scale.setScalar(size * (1 - 0.45 * keyFly.x));
      key.position.lerpVectors(KEY_FLOAT, KEY_HOLE, keyFly.x);
      key.position.y += Math.sin(now * 1.7) * 0.13 * (1 - keyFly.x);
      key.rotation.set(0, now * 0.9 * (1 - keyFly.x), 0.5 + keyFly.x * 1.07);
      keyLight.position.copy(key.position);
      keyLight.position.z += 0.5;
      moved ||= !still; // it bobs for as long as it is on screen
    }
    keyLight.intensity = theme.keyGlow * 9 * size * (1 - keyFly.x);

    const ease = THREE.MathUtils.smootherstep(dolly.x, 0, 1);
    camera.position.lerpVectors(CAM_HOME, CAM_INSIDE, ease);
    camera.position.x += px.x * 1.1 * (1 - ease);
    camera.position.y -= py.x * 0.55 * (1 - ease);
    camera.lookAt(gaze.lerpVectors(LOOK_HOME, LOOK_INSIDE, ease));
    return { moved, camMoved };
  }

  function frame(t: number) {
    raf = 0;
    const dt = Math.min(Math.max(t - last, 0) / 1000, 1 / 30);
    last = t;
    const { moved, camMoved } = update(dt);
    if (moved || camMoved || dirty) {
      if (moved || dirty) renderer.shadowMap.needsUpdate = true;
      composer.render();
    }
    dirty = false;
    // Nothing moving and nothing queued: stop until the next wake().
    if (moved || camMoved || later.length) raf = requestAnimationFrame(frame);
  }
  function wake() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  /** Moves the scene to `step`. `placed` is how many of the four blocks stand while an account is being created. */
  function go(next: SceneStep, placed = 4) {
    if (next === current && placed === count) return;
    const first = current === undefined;
    current = next;
    count = placed;
    later = [];

    const built = next !== 'sign-up' || placed >= 4;
    // Arriving already signed in (back from Google or Apple): the house is standing, only the door plays.
    const standing = still || (first && next === 'arrive');
    let delay = first ? 0.15 : 0;
    let fresh = 0;
    const show = (list: Piece[], on: boolean) =>
      list.forEach((p) => {
        if (on && !p.shown) {
          p.t0 = standing ? now - 10 : now + delay;
          delay += 0.11;
          fresh++;
        }
        if (!on && p.shown) p.gone = still ? -1 : now;
        p.shown = on;
      });
    show(props, true);
    blocks.forEach((p, i) => show([p], next !== 'sign-up' || i < placed));
    show(arch, built);
    show([door], built);
    const settled = fresh && !standing ? delay - 0.11 + FALL : 0;

    dolly.to = 0;
    keyFly.to = 0;
    keyIn.to = 0;
    if (next !== 'arrive') swing.to = lit.to = 0;
    if (next === 'sign-in')
      after(settled + 0.35, () => {
        swing.to = -0.45;
        lit.to = 0.25;
      });
    if (next === 'verify') after(settled + 0.1, () => (keyIn.to = 1));
    if (next === 'arrive') {
      keyIn.to = 1;
      after(settled + 0.15, () => (keyFly.to = 1));
      after(settled + 0.6, () => {
        keyIn.to = 0;
        swing.to = -1.7;
        lit.to = 1;
      });
      after(settled + 0.7, () => (dolly.to = 1));
    }
    if (still) settle();
    dirty = true;
    wake();
  }

  /** Reduced motion: no drops, swings or drifting, just the finished pose. */
  function settle() {
    later.forEach((job) => job.run());
    later = [];
    for (const p of pieces) {
      p.t0 = Math.min(p.t0, now - 10);
      p.gone = -1;
    }
    px.to = py.to = 0;
    for (const s of [swing, lit, keyIn, keyFly, dolly, px, py]) {
      s.x = s.to;
      s.v = 0;
    }
  }
  // The setting can change while the scene is on screen.
  const onCalm = () => {
    still = calm.matches;
    if (still) settle();
    dirty = true;
    wake();
  };
  calm.addEventListener('change', onCalm);

  function setTheme(dark: boolean) {
    theme = dark ? THEMES.dark : THEMES.light;
    background.set(theme.bg);
    fog.color.set(theme.bg);
    groundClay.color.set(theme.ground);
    plinthClay.color.set(theme.plinth);
    keystone.color.set(theme.keystone);
    hemi.color.set(theme.sky);
    hemi.groundColor.set(theme.floor);
    hemi.intensity = theme.hemi;
    for (const sun of suns) {
      sun.color.set(theme.sun);
      sun.intensity = theme.sunPower / SUNS;
    }
    scene.environmentIntensity = theme.env;
    renderer.toneMappingExposure = theme.exposure;
    keyClay.emissiveIntensity = 0.45 * theme.keyGlow;
    dirty = true;
    wake();
  }
  const prefersDark = matchMedia('(prefers-color-scheme: dark)');
  const onTheme = () => setTheme(prefersDark.matches);
  prefersDark.addEventListener('change', onTheme);
  onTheme();

  const observer = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = host;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
    camera.aspect = w / h;
    // Widen the view on tall panels so the whole scene stays in frame.
    camera.fov = camera.aspect < 1 ? FOV / Math.max(camera.aspect, 0.6) : FOV;
    camera.updateProjectionMatrix();
    dirty = true;
    wake();
  });
  observer.observe(host);

  function onPointer(event: PointerEvent) {
    if (still) return;
    px.to = (event.clientX / innerWidth) * 2 - 1;
    py.to = (event.clientY / innerHeight) * 2 - 1;
    wake();
  }
  addEventListener('pointermove', onPointer);

  function dispose() {
    cancelAnimationFrame(raf);
    observer.disconnect();
    removeEventListener('pointermove', onPointer);
    prefersDark.removeEventListener('change', onTheme);
    calm.removeEventListener('change', onCalm);
    // Dropping the context frees every buffer and texture at once; the canvas is ours, so nothing else needs it.
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }

  return { go, dispose };
}
