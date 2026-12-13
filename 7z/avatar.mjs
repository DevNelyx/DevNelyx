// 7zDevs' real Roblox avatar for the About me section. It stays facing the same way and breathes in place.
// Entrance, in the site's blueprint style: guide lines draw, the wireframe traces, then the skin fills in dithered pixels from the feet up.
// shortcut: about/avatar/ is a saved copy of the model, it must be fetched again after an outfit change.
// shortcut: the idle is hand-animated in the spirit of Rthro's; the exported model is separate pieces with no skeleton to play Roblox's own clip on.
import * as THREE from '/bibliotheques/three/three.module.js';
import { OBJLoader } from '/bibliotheques/three/OBJLoader.js';

const panel = document.querySelector('.AboutMe') || document.body;
const stage = document.querySelector('.AboutMe__stage');

if (stage) {
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Model space: the head is transparent (Headless), so the frame is fitted to the body alone.
  const BODY_CENTER = new THREE.Vector3(0.02, 101.85, 0.02);
  const BODY_SCALE = 1.3;
  const FACING = Math.PI;
  // A fixed three-quarter view, so the body still reads as 3D without turning.
  const VIEW_ANGLE = -0.22;
  // Screen-space silhouette of the body, which the guides are drawn around.
  const TOP = 2.5;
  const BOTTOM = -2.5;
  const SIDE = 2.05;
  const WAIST = 0.1;

  const textureLoader = new THREE.TextureLoader();
  const [model, bodyMap, bagMap] = await Promise.all([
    new OBJLoader().loadAsync('/7z/avatar/modele.obj'),
    textureLoader.loadAsync('/7z/avatar/corps.png'),
    textureLoader.loadAsync('/7z/avatar/sac.png'),
  ]);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.autoClear = false; // the reflection is drawn over the first pass
  renderer.setPixelRatio(Math.min(devicePixelRatio, window.__7zLite ? 1.25 : 2));
  stage.append(renderer.domElement);
  for (const map of [bodyMap, bagMap]) {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0, 15);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 0.9);
  key.position.set(3, 4, 8);
  scene.add(key);
  // Separates the black outfit from the black background.
  const rim = new THREE.DirectionalLight(0xffffff, 1.6);
  rim.position.set(-5, 2, -5);
  scene.add(rim);
  // Low front light, so the black shoes stand out from the floor.
  const footLight = new THREE.DirectionalLight(0xffffff, 1.1);
  footLight.position.set(0, -2, 8);
  scene.add(footLight);

  const root = new THREE.Group();
  root.rotation.y = VIEW_ANGLE;
  const world = new THREE.Group();
  world.add(root);
  scene.add(world);
  const body = new THREE.Group();
  body.rotation.y = FACING;
  body.scale.setScalar(BODY_SCALE);
  body.position.copy(BODY_CENTER).multiplyScalar(-BODY_SCALE).applyAxisAngle(THREE.Object3D.DEFAULT_UP, FACING);
  root.add(body);

  // Shared by every body part: pixels appear below uReveal, with a soft glowing edge.
  const reveal = { value: -10 };
  const glow = { value: 0 };
  // Floor reflection: 1 while the flipped copy is drawn; it fades out below the floor height.
  const mirror = { value: 0 };
  const floor = { value: 0 };
  function addDissolve(material) {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uReveal = reveal;
      shader.uniforms.uGlow = glow;
      shader.uniforms.uMirror = mirror;
      shader.uniforms.uFloor = floor;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vWorldY;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvWorldY = (modelMatrix * vec4(transformed, 1.0)).y;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying float vWorldY;
          uniform float uReveal;
          uniform float uGlow;
          uniform float uMirror;
          uniform float uFloor;
          float pixelNoise(vec2 p) { return fract(sin(dot(floor(p / 2.0), vec2(12.9898, 78.233))) * 43758.5453); }`)
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          float bodyY = mix(vWorldY, 2.0 * uFloor - vWorldY, uMirror);
          float toEdge = bodyY - uReveal;
          if (toEdge > (pixelNoise(gl_FragCoord.xy) - 0.5) * 1.5) discard;`)
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
          // White edge with a few red and cyan pixels: chromatic particles, not a rainbow.
          float rim = smoothstep(1.1, 0.0, abs(toEdge)) * uGlow * 0.75;
          float grain = pixelNoise(gl_FragCoord.xy + 7.0);
          gl_FragColor.rgb += rim * (grain < 0.05 ? vec3(1.0, 0.2, 0.3) : grain > 0.95 ? vec3(0.2, 0.85, 1.0) : vec3(1.0));
          // Premultiplied, so the page's grid shows through the faded reflection.
          gl_FragColor *= mix(1.0, 0.5 * smoothstep(2.0, 0.0, uFloor - vWorldY), uMirror);`);
    };
    return material;
  }

  const wireMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });

  // A joint: rotating `pivot` turns whatever is added to `inner` around (x, y) in model space.
  function joint(parent, x, y) {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, 0);
    const inner = new THREE.Group();
    inner.position.set(-x, -y, 0);
    pivot.add(inner);
    parent.add(pivot);
    return { pivot, inner };
  }
  const chest = joint(body, 0, 102.2);
  const armPos = joint(chest.inner, 1.1, 103.6);
  const armNeg = joint(chest.inner, -1.1, 103.6);
  const forearmPos = joint(armPos.inner, 1.15, 102.8);
  const forearmNeg = joint(armNeg.inner, -1.15, 102.8);
  // Legs and hips stay planted (the default); everything from the waist up breathes.
  const PARENTS = {
    Player1: chest,
    Player7: chest,
    Handle1: chest,
    Player10: armPos,
    Player12: forearmPos,
    Player14: forearmPos,
    Player11: armNeg,
    Player13: forearmNeg,
    Player15: forearmNeg,
  };

  const parts = [...model.children].map((mesh) => {
    const isBag = mesh.name.startsWith('Handle');
    mesh.material = addDissolve(new THREE.MeshStandardMaterial({
      map: isBag ? bagMap : bodyMap,
      roughness: 1,
      metalness: 0,
      alphaTest: 0.5, // the texture's alpha is what hides the Headless head
    }));
    const wire = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 40), wireMaterial);
    mesh.add(wire);
    (PARENTS[mesh.name]?.inner ?? body).add(mesh);

    mesh.geometry.computeBoundingBox();
    const center = mesh.geometry.boundingBox.getCenter(new THREE.Vector3());
    const from = center.clone().sub(BODY_CENTER).setZ(0);
    if (from.lengthSq() < 0.01) from.set(0, 1, 0);
    return { mesh, wire, y: center.y, from: from.normalize().multiplyScalar(0.22) };
  }).sort((a, b) => a.y - b.y);

  floor.value = new THREE.Box3().setFromObject(world).min.y;
  // The surface the avatar stands on: a pool of light on the floor, a dark contact shadow under the feet, a thin horizon line.
  // Each is a soft ellipse (sharpness x, y) faded in with the skin; strength is its full opacity.
  const floorGlow = new THREE.Group();
  const floorParts = [
    [7, 3.4, 0, 1.2, 1.6, 0xffffff, THREE.AdditiveBlending, 0.24], // light pool, wide enough to outline the shoes
    [3.2, 1.6, 0, 2.5, 2.5, 0x000000, THREE.NormalBlending, 0.7], // soft shadow around the feet
    [1.9, 0.7, 0, 4, 4, 0x000000, THREE.NormalBlending, 0.95], // dark contact right under the soles
    [9, 0.06, 0.05, 2.2, 0, 0xffffff, THREE.AdditiveBlending, 0.3], // horizon line, facing the camera
  ].map(([width, depth, lift, sharpX, sharpY, color, blending, strength]) => {
    const material = new THREE.ShaderMaterial({
      uniforms: { uOpacity: { value: 0 }, uColor: { value: new THREE.Color(color) } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec2 vUv; uniform float uOpacity; uniform vec3 uColor;
        void main() { vec2 d = (vUv - 0.5) * 2.0; float a = exp(-d.x * d.x * ${sharpX.toFixed(2)} - d.y * d.y * ${sharpY.toFixed(2)}) * uOpacity; gl_FragColor = vec4(uColor * a, a); }`,
      transparent: true,
      premultipliedAlpha: true,
      blending,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), material);
    if (lift === 0) mesh.rotation.x = -Math.PI / 2; // lies flat on the floor
    mesh.position.set(0, floor.value + 0.002, lift ? -1.2 : 0);
    mesh.renderOrder = -1; // under the body
    floorGlow.add(mesh);
    return { material, strength };
  });
  scene.add(floorGlow);

  // Blueprint guides behind the body, each drawn from one end like the site's loading screen.
  const guideMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  const guides = [];
  function guide(x1, y1, x2, y2, delay) {
    const geometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(x2 - x1, y2 - y1, 0)]);
    const line = new THREE.Line(geometry, guideMaterial);
    line.position.set(x1, y1, -1);
    scene.add(line);
    guides.push({ line, delay });
  }
  const FAR = 7;
  for (const [y, delay] of [[TOP, 0], [WAIST, 0.16], [BOTTOM, 0.08]]) {
    for (const offset of [-0.09, 0, 0.09]) guide(delay ? FAR : -FAR, y + offset, delay ? -FAR : FAR, y + offset, delay + Math.abs(offset));
  }
  guide(-SIDE, FAR, -SIDE, -FAR, 0.12);
  guide(SIDE, -FAR, SIDE, FAR, 0.2);
  // Same slant as the stem of the 7.
  const SLANT = 0.53;
  for (const [x, delay] of [[-0.9, 0.24], [0.9, 0.32]]) {
    guide(x - FAR * SLANT, -FAR, x + FAR * SLANT, FAR, delay);
    guide(x + 0.12 - FAR * SLANT, -FAR, x + 0.12 + FAR * SLANT, FAR, delay + 0.06);
  }

  // The site's "+" marks at the corners of the frame.
  const crossMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
  const crosses = [[-SIDE, TOP], [SIDE, TOP], [-SIDE, BOTTOM], [SIDE, BOTTOM]].map(([x, y]) => {
    const size = 0.16;
    const geometry = new THREE.BufferGeometry().setFromPoints(
      [[-size, 0], [size, 0], [0, -size], [0, size]].map(([cx, cy]) => new THREE.Vector3(cx, cy, 0)),
    );
    const cross = new THREE.LineSegments(geometry, crossMaterial);
    cross.position.set(x, y, -1);
    scene.add(cross);
    return cross;
  });

  // Scan line split into three colours, like the site's chromatic aberration.
  const scan = new THREE.Group();
  const scanLines = [[0xff2a6d, 0.022], [0xffffff, 0], [0x2af0ff, -0.022]].map(([color, y]) => {
    const line = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 0.012),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false }),
    );
    line.position.y = y;
    scan.add(line);
    return line;
  });
  scene.add(scan);
  // Everything but the body, hidden while the reflection is drawn.
  const overlay = [...guides.map(({ line }) => line), ...crosses, scan, floorGlow];

  function resize() {
    const { width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Keeps the whole character in frame when the stage is narrow.
    camera.position.z = camera.aspect < 0.6 ? 15 * (0.6 / camera.aspect) : 15;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  const clamp01 = (v) => Math.min(Math.max(v, 0), 1);
  const span = (t, start, duration) => clamp01((t - start) / duration);
  const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10); // no sudden start or stop
  const ease = (t, start, duration) => smooth(span(t, start, duration));
  // Rises and falls once between two moments, for things that appear then leave.
  const bump = (t, start, end, fade) => ease(t, start, fade) * (1 - ease(t, end - fade, fade));

  // Seconds: guides 0-1.5, wireframe 0.5-2.2, skin 1.4-3.4, then everything settles by 4.
  const SETTLED = 4;
  const FULL_TIME = REDUCED ? SETTLED : 0;
  const BREATH_SECONDS = 4;

  let revealStart = null;

  function frame(now) {
    requestAnimationFrame(frame);
    if (!panel.hasAttribute('data-in')) {
      revealStart = null;
      return;
    }
    if (revealStart === null) revealStart = now - FULL_TIME * 1000;
    const t = (now - revealStart) / 1000;

    guides.forEach(({ line, delay }) => line.scale.setScalar(ease(t, delay, 1.1)));
    guideMaterial.opacity = 0.5 * ease(t, 0, 0.6) - 0.42 * ease(t, 2.8, 1.2);
    crossMaterial.opacity = ease(t, 0.5, 0.8);
    crosses.forEach((cross, i) => cross.scale.setScalar(0.6 + 0.4 * ease(t, 0.5 + i * 0.08, 0.8)));

    parts.forEach((part, i) => {
      const trace = ease(t, 0.5 + i * 0.05, 1.1);
      part.wire.geometry.setDrawRange(0, Math.floor(part.wire.geometry.attributes.position.count * trace / 2) * 2);
      part.mesh.position.copy(part.from).multiplyScalar(1 - ease(t, 0.5 + i * 0.05, 1.6));
    });
    // A faint outline stays once the skin is in, like the site's linework.
    wireMaterial.opacity = 0.8 * ease(t, 0.4, 0.6) - 0.64 * ease(t, 2.6, 1.2);

    reveal.value = BOTTOM - 1.2 + (TOP - BOTTOM + 2.4) * ease(t, 1.4, 2);
    glow.value = 1 - ease(t, 2.8, 0.8);
    scan.position.y = reveal.value;
    const scanOpacity = 0.7 * bump(t, 1.4, 3.4, 0.5);
    scanLines.forEach((line) => { line.material.opacity = scanOpacity; });
    root.position.y = -0.12 * (1 - ease(t, 0.4, 2.6));

    // Idle: the chest fills and the shoulders rise, the arms drift out and the elbows bend a little. Hips and feet stay put.
    const idle = REDUCED ? 0 : ease(t, 3, 1.2);
    const breath = (0.5 - 0.5 * Math.cos((t * Math.PI * 2) / BREATH_SECONDS)) * idle;
    const drift = Math.sin((t * Math.PI * 2) / (BREATH_SECONDS * 2.7)) * idle;
    chest.pivot.scale.set(1 + breath * 0.016, 1 + breath * 0.012, 1 + breath * 0.028);
    chest.pivot.rotation.x = -breath * 0.012;
    const out = 0.018 * breath + 0.006 * drift;
    armPos.pivot.rotation.set(0.012 * breath, 0, out);
    armNeg.pivot.rotation.set(0.012 * breath, 0, -out);
    forearmPos.pivot.rotation.x = 0.022 * breath;
    forearmNeg.pivot.rotation.x = 0.022 * breath;

    floorParts.forEach(({ material, strength }) => { material.uniforms.uOpacity.value = strength * ease(t, 2.4, 1.4); });
    renderer.clear();

    // Reflection pass first: only the body, flipped around the floor; the floor and the body are then drawn over it.
    overlay.forEach((object) => { object.visible = false; });
    wireMaterial.visible = false;
    world.scale.y = -1;
    world.position.y = 2 * floor.value;
    mirror.value = 1;
    renderer.clearDepth();
    renderer.render(scene, camera);
    mirror.value = 0;
    world.scale.y = 1;
    world.position.y = 0;
    wireMaterial.visible = true;
    overlay.forEach((object) => { object.visible = true; });
    renderer.clearDepth();
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
