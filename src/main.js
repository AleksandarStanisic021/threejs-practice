import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import "./style.css";
import vertexShader from "./shaders/vertex.glsl?raw";
import fragmentShader from "./shaders/fragment.glsl?raw";
import terrainVertexShader from "./shaders/terrain-vertex.glsl?raw";
import terrainFragmentShader from "./shaders/terrain-fragment.glsl?raw";

const container = document.querySelector("#scene");

if (!(container instanceof HTMLElement)) {
  throw new Error("Element za Three.js scenu nije pronađen.");
}

const scene = new THREE.Scene();
scene.background = new THREE.Color("#040423");

const modelFillLight = new THREE.HemisphereLight("#ffffff", "#526078", 2);
const modelKeyLight = new THREE.DirectionalLight("#fff4dd", 2.5);
modelKeyLight.position.set(-4, 8, 6);
scene.add(modelFillLight, modelKeyLight);

const camera = new THREE.PerspectiveCamera(
  45,
  container.clientWidth / container.clientHeight,
  0.1,
  100,
);
camera.position.set(2.8, 2.4, 4.2);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const cloudMaterials = [];
const trunkMaterial = new THREE.MeshBasicMaterial({ color: "#70442f" });
const firMaterial = new THREE.MeshBasicMaterial({ color: "#176b54" });
const pineMaterial = new THREE.MeshBasicMaterial({ color: "#247a68" });
const leafMaterials = [
  new THREE.MeshBasicMaterial({ color: "#3d8b50" }),
  new THREE.MeshBasicMaterial({ color: "#7a9b45" }),
  new THREE.MeshBasicMaterial({ color: "#b7683e" }),
];

function getTerrainHeight(x, z) {
  return (
    -1.35 +
    Math.sin(x * 0.28 + z * 0.12) * 0.28 +
    Math.cos(z * 0.24 - x * 0.15) * 0.22 +
    Math.sin((x + z) * 0.55) * 0.08
  );
}

const terrainMaterial = new THREE.ShaderMaterial({
  vertexShader: terrainVertexShader,
  fragmentShader: terrainFragmentShader,
  uniforms: {
    uDayAmount: { value: 0 },
  },
});
const terrain = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  terrainMaterial,
);
terrain.rotation.x = -Math.PI / 2;
terrain.position.y = -5;
scene.add(terrain);

function createTree(x, z, scale, kind = "fir", leafColor = 0) {
  const tree = new THREE.Group();
  const trunkHeight = kind === "broadleaf" ? 1.35 : 1.1;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, trunkHeight, 6), trunkMaterial);
  trunk.position.y = trunkHeight / 2;
  tree.add(trunk);

  if (kind === "broadleaf") {
    [
      { x: 0, y: 1.75, z: 0, radius: 0.72 },
      { x: -0.42, y: 1.55, z: 0.08, radius: 0.48 },
      { x: 0.42, y: 1.55, z: -0.05, radius: 0.5 },
      { x: 0.05, y: 2.15, z: 0, radius: 0.48 },
    ].forEach(({ x, y, z: offsetZ, radius }) => {
      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(radius, 10, 8),
        leafMaterials[leafColor],
      );
      crown.position.set(x, y, offsetZ);
      tree.add(crown);
    });
  } else {
    const layers =
      kind === "pine"
        ? [
            { radius: 0.68, height: 1.35, y: 1.25 },
            { radius: 0.55, height: 1.2, y: 1.85 },
          ]
        : [
            { radius: 0.85, height: 1.25, y: 1.05 },
            { radius: 0.68, height: 1.1, y: 1.65 },
            { radius: 0.48, height: 0.95, y: 2.2 },
          ];
    layers.forEach(({ radius, height, y }) => {
      const foliage = new THREE.Mesh(
        new THREE.ConeGeometry(radius, height, 7),
        kind === "pine" ? pineMaterial : firMaterial,
      );
      foliage.position.y = y;
      tree.add(foliage);
    });
  }

  tree.position.set(x, getTerrainHeight(x, z), z);
  tree.scale.setScalar(scale);
  scene.add(tree);
}

[
  [-9, -12, 1.05, "fir"],
  [-6, -13, 0.8, "broadleaf", 1],
  [-3, -12, 0.9, "pine"],
  [2, -13, 1.1, "fir"],
  [6, -12, 0.85, "broadleaf", 0],
  [9, -11, 1.15, "pine"],
  [-8, -9, 0.8, "broadleaf", 2],
  [-2, -11, 1.2, "fir"],
  [-2, -9, 0.7, "pine"],
  [3, -9, 0.9, "broadleaf", 1],
  [6, -8, 1.1, "fir"],
  [9, -7, 0.8, "broadleaf", 0],
  [-9, -5, 1.2, "pine"],
  [-9, -3, 0.85, "broadleaf", 1],
  [-1, -5, 1.05, "fir"],
  [3, -5, 0.8, "pine"],
  [6, -4, 1.2, "fir"],
  [9, -5, 0.9, "broadleaf", 2],
  [-8, -1, 0.8, "fir"],
  [-5, 1, 1.1, "broadleaf", 0],
  [5, 1, 0.9, "pine"],
  [8, 0, 1.15, "broadleaf", 1],
  [-9, 4, 1, "pine"],
  [-6, 5, 0.8, "broadleaf", 2],
  [6, 5, 1.05, "fir"],
  [9, 4, 0.85, "broadleaf", 0],
].forEach(([x, z, scale, kind, leafColor = 0]) =>
  createTree(x, z, scale, kind, leafColor),
);

function createCastle() {
  const castle = new THREE.Group();
  const stoneMaterial = new THREE.MeshBasicMaterial({ color: "#d99b24" });
  const lightStoneMaterial = new THREE.MeshBasicMaterial({ color: "#ffd96a" });
  const roofMaterial = new THREE.MeshBasicMaterial({ color: "#9b5420" });
  const shadowMaterial = new THREE.MeshBasicMaterial({ color: "#56351f" });
  const windowMaterial = new THREE.MeshBasicMaterial({ color: "#fff7bb" });
  const bannerMaterial = new THREE.MeshBasicMaterial({
    color: "#8f2638",
    side: THREE.DoubleSide,
  });

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 2.4, 3.2),
    stoneMaterial,
  );
  wall.position.y = 1.2;
  castle.add(wall);

  const lowerTrim = new THREE.Mesh(
    new THREE.BoxGeometry(5.35, 0.18, 3.32),
    lightStoneMaterial,
  );
  lowerTrim.position.y = 0.3;
  castle.add(lowerTrim);

  const battlements = [];
  for (let x = -2.35; x <= 2.36; x += 0.58) {
    battlements.push([x, 2.6, 0, 0.32, 0.38, 0.38]);
  }
  for (let z = -1.25; z <= 1.26; z += 0.62) {
    battlements.push([-2.62, 2.6, z, 0.38, 0.38, 0.32]);
    battlements.push([2.62, 2.6, z, 0.38, 0.38, 0.32]);
  }
  battlements.forEach(([x, y, z, width, height, depth]) => {
    const merlon = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      lightStoneMaterial,
    );
    merlon.position.set(x, y, z);
    castle.add(merlon);
  });

  const towerPositions = [
    [-2.55, -1.55, 3.6],
    [2.55, -1.55, 3.6],
    [-2.55, 1.55, 3.15],
    [2.55, 1.55, 3.15],
  ];
  towerPositions.forEach(([x, z, height]) => {
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.68, height, 10),
      lightStoneMaterial,
    );
    tower.position.set(x, height / 2, z);
    castle.add(tower);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(0.82, 1.45, 10),
      roofMaterial,
    );
    roof.position.set(x, height + 0.72, z);
    castle.add(roof);

    const roofFinial = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 6),
      windowMaterial,
    );
    roofFinial.position.set(x, height + 1.48, z);
    castle.add(roofFinial);

    for (const windowY of [1.25, 2.25]) {
      const slit = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.36, 0.035),
        windowMaterial,
      );
      slit.position.set(x, windowY, z + 0.59);
      castle.add(slit);
    }
  });

  const keep = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 2.5, 1.8),
    lightStoneMaterial,
  );
  keep.position.set(0, 2.15, -0.5);
  castle.add(keep);

  const keepRoof = new THREE.Mesh(
    new THREE.ConeGeometry(1.55, 1.5, 4),
    roofMaterial,
  );
  keepRoof.position.set(0, 4.15, -0.5);
  keepRoof.rotation.y = Math.PI / 4;
  castle.add(keepRoof);

  for (const x of [-0.62, 0.62]) {
    const keepWindow = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.48, 0.04),
      windowMaterial,
    );
    keepWindow.position.set(x, 2.55, 0.42);
    castle.add(keepWindow);
  }

  const gateShape = new THREE.Shape();
  gateShape.moveTo(-0.55, 0);
  gateShape.lineTo(-0.55, 1.05);
  gateShape.quadraticCurveTo(-0.55, 1.65, 0, 1.65);
  gateShape.quadraticCurveTo(0.55, 1.65, 0.55, 1.05);
  gateShape.lineTo(0.55, 0);
  gateShape.closePath();
  const gate = new THREE.Mesh(
    new THREE.ShapeGeometry(gateShape),
    shadowMaterial,
  );
  gate.position.set(0, 0, 1.62);
  castle.add(gate);

  const drawbridge = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.16, 1.55),
    new THREE.MeshBasicMaterial({ color: "#72513d" }),
  );
  drawbridge.position.set(0, 0.12, 2.3);
  castle.add(drawbridge);

  for (const x of [-1.4, 1.4]) {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 1.25, 6),
      windowMaterial,
    );
    pole.position.set(x, 3.5, 1.52);
    castle.add(pole);

    const bannerShape = new THREE.Shape();
    bannerShape.moveTo(0, 0.55);
    bannerShape.lineTo(0.48, 0.55);
    bannerShape.lineTo(0.48, -0.18);
    bannerShape.lineTo(0.24, -0.02);
    bannerShape.lineTo(0, -0.18);
    bannerShape.closePath();
    const banner = new THREE.Mesh(
      new THREE.ShapeGeometry(bannerShape),
      bannerMaterial,
    );
    banner.position.set(x + 0.04, 3.88, 1.54);
    castle.add(banner);
  }

  const glowCanvas = document.createElement("canvas");
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const glowContext = glowCanvas.getContext("2d");
  if (!glowContext) {
    throw new Error("Nije moguće napraviti teksturu sjaja dvorca.");
  }
  const glowGradient = glowContext.createRadialGradient(64, 64, 4, 64, 64, 64);
  glowGradient.addColorStop(0, "rgba(255, 220, 100, 0.8)");
  glowGradient.addColorStop(0.35, "rgba(255, 184, 55, 0.34)");
  glowGradient.addColorStop(1, "rgba(255, 155, 25, 0)");
  glowContext.fillStyle = glowGradient;
  glowContext.fillRect(0, 0, 128, 128);

  const castleGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(glowCanvas),
      color: "#ffd45c",
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  castleGlow.position.set(0, 2.8, -0.8);
  castleGlow.scale.set(9, 8, 1);
  castle.add(castleGlow);

  castle.position.set(-5, getTerrainHeight(-5, -5), -5);
  castle.scale.setScalar(0.52);
  scene.add(castle);
}

createCastle();

function createCloud(x, y, z, scale) {
  const cloud = new THREE.Group();
  const puffMaterial = new THREE.MeshBasicMaterial({
    color: "#dcecff",
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  cloudMaterials.push(puffMaterial);

  [
    { x: 0, y: 0, z: 0, scale: [1.5, 0.48, 0.65] },
    { x: -0.85, y: -0.05, z: 0, scale: [0.8, 0.55, 0.58] },
    { x: 0.78, y: 0.08, z: 0, scale: [0.9, 0.62, 0.62] },
    { x: -0.28, y: 0.35, z: 0, scale: [0.78, 0.62, 0.62] },
    { x: 0.48, y: 0.32, z: 0, scale: [0.72, 0.55, 0.58] },
  ].forEach(({ x: offsetX, y: offsetY, z: offsetZ, scale: puffScale }) => {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(1, 12, 8),
      puffMaterial,
    );
    puff.position.set(offsetX, offsetY, offsetZ);
    puff.scale.set(...puffScale);
    cloud.add(puff);
  });

  cloud.position.set(x, y, z);
  cloud.scale.setScalar(scale);
  scene.add(cloud);
  return cloud;
}

const clouds = [
  createCloud(-8, 5.5, -10, 1.05),
  createCloud(-4.5, 4.7, -7, 0.8),
  createCloud(-1, 5.8, -11, 1.1),
  createCloud(2.5, 4.8, -8, 0.85),
  createCloud(6, 5.7, -10, 1.15),
  createCloud(9, 4.5, -7, 0.9),
];

const sunMaterial = new THREE.MeshBasicMaterial({
  color: "#fff2a6",
  transparent: true,
  depthWrite: false,
});
const moonMaterial = new THREE.MeshBasicMaterial({
  color: "#e5edff",
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
});
const sun = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16), sunMaterial);
const moonRadius = 0.42;
const moonOffset = 0.34;
const moonIntersectionX = moonOffset / 2;
const moonIntersectionY = Math.sqrt(moonRadius ** 2 - moonIntersectionX ** 2);
const moonAngle = Math.atan2(moonIntersectionY, moonIntersectionX);
const moonShape = new THREE.Shape();
moonShape.moveTo(moonIntersectionX, moonIntersectionY);
moonShape.absarc(0, 0, moonRadius, moonAngle, Math.PI * 2 - moonAngle, false);
moonShape.quadraticCurveTo(
  moonOffset - moonRadius,
  0,
  moonIntersectionX,
  moonIntersectionY,
);
const moon = new THREE.Mesh(new THREE.ShapeGeometry(moonShape), moonMaterial);

const glowCanvas = document.createElement("canvas");
glowCanvas.width = 128;
glowCanvas.height = 128;
const glowContext = glowCanvas.getContext("2d");
if (!glowContext) {
  throw new Error("Nije moguće napraviti teksturu sjaja sunca.");
}
const glowGradient = glowContext.createRadialGradient(64, 64, 5, 64, 64, 64);
glowGradient.addColorStop(0, "rgba(255, 246, 190, 1)");
glowGradient.addColorStop(0.22, "rgba(255, 204, 92, 0.65)");
glowGradient.addColorStop(1, "rgba(255, 166, 48, 0)");
glowContext.fillStyle = glowGradient;
glowContext.fillRect(0, 0, 128, 128);

const glowTexture = new THREE.CanvasTexture(glowCanvas);
const sunGlow = new THREE.Sprite(
  new THREE.SpriteMaterial({
    map: glowTexture,
    color: "#ffcf70",
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  }),
);
sunGlow.scale.set(3.2, 3.2, 1);
sun.position.z = -10;
moon.position.z = -10;
sunGlow.position.z = -10.1;
scene.add(sunGlow, sun, moon);
const nightSkyColor = new THREE.Color("#040423");
const daySkyColor = new THREE.Color("#78b9e8");
const nightCloudColor = new THREE.Color("#7785b5");
const dayCloudColor = new THREE.Color("#dcecff");

const snowCount = 900;
const snowPositions = new Float32Array(snowCount * 3);
for (let i = 0; i < snowCount; i += 1) {
  snowPositions[i * 3] = (Math.random() - 0.5) * 16;
  snowPositions[i * 3 + 1] = Math.random() * 9;
  snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 14;
}

const snowGeometry = new THREE.BufferGeometry();
snowGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(snowPositions, 3),
);
const snow = new THREE.Points(
  snowGeometry,
  new THREE.PointsMaterial({
    color: "#eaf6ff",
    size: 0.045,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    sizeAttenuation: true,
  }),
);
scene.add(snow);

const material = new THREE.ShaderMaterial({
  vertexShader,
  fragmentShader,
  transparent: false,
  depthWrite: true,
  side: THREE.DoubleSide,
});

const cube = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.7, 1.7), material);
scene.add(cube);

const cubeEyeMaterial = new THREE.MeshBasicMaterial({ color: "#f7fbff" });
const cubePupilMaterial = new THREE.MeshBasicMaterial({ color: "#54d6e8" });
const cubePupilCoreMaterial = new THREE.MeshBasicMaterial({ color: "#151b3a" });
const cubeBrowMaterial = new THREE.MeshBasicMaterial({ color: "#5b3b25" });

for (const side of [-0.38, 0.38]) {
  const eye = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 24),
    cubeEyeMaterial,
  );
  eye.position.set(side, 0.22, 0.855);
  cube.add(eye);

  const pupil = new THREE.Mesh(
    new THREE.CircleGeometry(0.13, 20),
    cubePupilMaterial,
  );
  pupil.position.set(side, 0.22, 0.865);
  cube.add(pupil);

  const pupilCore = new THREE.Mesh(
    new THREE.CircleGeometry(0.06, 16),
    cubePupilCoreMaterial,
  );
  pupilCore.position.set(side, 0.22, 0.875);
  cube.add(pupilCore);

  const eyebrow = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.065, 0.025),
    cubeBrowMaterial,
  );
  eyebrow.position.set(side, 0.68, 0.875);
  eyebrow.rotation.z = side < 0 ? -0.18 : 0.18;
  cube.add(eyebrow);
}

const cubeShadow = new THREE.Mesh(
  new THREE.CircleGeometry(0.9, 24),
  new THREE.MeshBasicMaterial({
    color: "#000000",
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
  }),
);
cubeShadow.rotation.x = -Math.PI / 2;
scene.add(cubeShadow);

const bugShellColors = ["#69a83e", "#c47732", "#8666bd", "#d05b46"];
const bugEyeMaterial = new THREE.MeshBasicMaterial({ color: "#251522" });
const bugLegMaterial = new THREE.MeshBasicMaterial({ color: "#43332c" });
const bugWingMaterial = new THREE.MeshBasicMaterial({
  color: "#b9edda",
  transparent: true,
  opacity: 0.78,
  side: THREE.DoubleSide,
});

function addBugLeg(bug, start, end) {
  const direction = new THREE.Vector3().subVectors(end, start);
  const length = direction.length();
  const pivot = new THREE.Group();
  pivot.position.copy(start);

  const leg = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.05, length, 5),
    bugLegMaterial,
  );
  leg.position.copy(direction).multiplyScalar(0.5);
  leg.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize(),
  );
  pivot.add(leg);
  bug.add(pivot);
  return pivot;
}

function registerEnemy(enemy, spawn, index, {
  flying,
  color,
  speed,
  hitRadius,
  kind,
}) {
  enemy.position.set(
    spawn.x,
    getTerrainHeight(spawn.x, spawn.y) + (flying ? 1.7 : 0),
    spawn.y,
  );
  enemy.userData.speed = speed;
  enemy.userData.spawn = spawn.clone();
  enemy.userData.floatOffset = index * 2.1;
  enemy.userData.flying = flying;
  enemy.userData.wings = enemy.userData.wings || [];
  enemy.userData.legs = enemy.userData.legs || [];
  enemy.userData.shellColor = color;
  enemy.userData.hitRadius = hitRadius;
  enemy.userData.kind = kind;
  enemy.userData.explodeAt = 5 + Math.random() * 8;
  enemy.userData.respawnAt = null;
  scene.add(enemy);
  return enemy;
}

function createBug(spawn, index, flying) {
  const enemy = new THREE.Group();
  const shellColor = bugShellColors[index % bugShellColors.length];
  const shellMaterial = new THREE.MeshBasicMaterial({ color: shellColor });
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, 14, 10),
    shellMaterial,
  );
  shell.position.set(0, 0.62, -0.08);
  shell.scale.set(0.82, 0.62, 1.15);
  enemy.add(shell);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 12, 8),
    shellMaterial,
  );
  head.position.set(0, 0.59, 0.43);
  head.scale.set(1, 0.82, 0.9);
  enemy.add(head);

  const legs = [];
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 8, 6),
      bugEyeMaterial,
    );
    eye.position.set(side * 0.14, 0.67, 0.58);
    enemy.add(eye);

    [
      {
        start: new THREE.Vector3(side * 0.2, 0.48, -0.28),
        end: new THREE.Vector3(side * 0.48, 0.26, -0.4),
      },
      {
        start: new THREE.Vector3(side * 0.22, 0.43, -0.02),
        end: new THREE.Vector3(side * 0.54, 0.22, -0.02),
      },
      {
        start: new THREE.Vector3(side * 0.2, 0.48, 0.22),
        end: new THREE.Vector3(side * 0.48, 0.26, 0.38),
      },
    ].forEach(({ start, end }, legIndex) => {
      legs.push({
        mesh: addBugLeg(enemy, start, end),
        phase:
          (side === -1 ? 0 : Math.PI) +
          (legIndex % 2 === 1 ? Math.PI : 0),
      });
    });

    const antennaBase = new THREE.Vector3(side * 0.08, 0.73, 0.55);
    const antennaTip = new THREE.Vector3(side * 0.2, 1.0, 0.76);
    const antenna = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.028, antennaBase.distanceTo(antennaTip), 5),
      bugLegMaterial,
    );
    antenna.position.copy(antennaBase).add(antennaTip).multiplyScalar(0.5);
    antenna.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      antennaTip.sub(antennaBase).normalize(),
    );
    enemy.add(antenna);
  }

  const wings = [];
  if (flying) {
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 12, 8),
        bugWingMaterial,
      );
      wing.position.set(side * 0.32, 0.78, -0.08);
      wing.scale.set(0.9, 0.08, 0.48);
      enemy.add(wing);
      wings.push({ mesh: wing, side });
    }
  }

  enemy.scale.setScalar(flying ? 0.72 : 0.78);
  enemy.userData.wings = wings;
  enemy.userData.legs = legs;
  return registerEnemy(enemy, spawn, index, {
    flying,
    color: shellColor,
    speed: flying ? 0.72 + index * 0.08 : 0.48 + index * 0.05,
    hitRadius: flying ? 0.95 : 0.85,
    kind: "bug",
  });
}

function createHopper(spawn, index) {
  const enemy = new THREE.Group();
  const hopper = new THREE.Group();
  const bodyMaterial = new THREE.MeshBasicMaterial({ color: "#ee7650" });
  const bellyMaterial = new THREE.MeshBasicMaterial({ color: "#ffe0a0" });
  const eyeWhiteMaterial = new THREE.MeshBasicMaterial({ color: "#fffdf2" });
  const pupilMaterial = new THREE.MeshBasicMaterial({ color: "#282038" });

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.52, 16, 12),
    bodyMaterial,
  );
  body.position.set(0, 0.64, 0.02);
  body.scale.set(1, 0.82, 0.88);
  hopper.add(body);

  const belly = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 14, 10),
    bellyMaterial,
  );
  belly.position.set(0, 0.48, 0.37);
  belly.scale.set(0.85, 0.82, 0.38);
  hopper.add(belly);

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.17, 12, 10),
      eyeWhiteMaterial,
    );
    eye.position.set(side * 0.18, 0.9, 0.42);
    hopper.add(eye);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 8),
      pupilMaterial,
    );
    pupil.position.set(side * 0.18, 0.89, 0.565);
    hopper.add(pupil);

    const foot = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 10, 8),
      bellyMaterial,
    );
    foot.position.set(side * 0.26, 0.12, 0.22);
    foot.scale.set(1, 0.58, 1.25);
    hopper.add(foot);

    const arm = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 8),
      bodyMaterial,
    );
    arm.position.set(side * 0.47, 0.54, 0.08);
    arm.scale.set(0.75, 1.1, 0.78);
    hopper.add(arm);

    const brow = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 0.055, 0.045),
      pupilMaterial,
    );
    brow.position.set(side * 0.18, 1.1, 0.43);
    brow.rotation.z = side * -0.12;
    hopper.add(brow);
  }

  const mouth = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 0.035, 0.025),
    pupilMaterial,
  );
  mouth.position.set(0, 0.37, 0.67);
  hopper.add(mouth);

  enemy.add(hopper);
  enemy.userData.bounceGroup = hopper;
  enemy.scale.setScalar(0.78);
  return registerEnemy(enemy, spawn, index, {
    flying: false,
    color: "#ee7650",
    speed: 0.66,
    hitRadius: 0.9,
    kind: "hopper",
  });
}

function createFloater(spawn, index) {
  const enemy = new THREE.Group();
  const bodyMaterial = new THREE.MeshBasicMaterial({ color: "#7060d7" });
  const eyeWhiteMaterial = new THREE.MeshBasicMaterial({ color: "#fffdf2" });
  const pupilMaterial = new THREE.MeshBasicMaterial({ color: "#25213d" });
  const floater = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.55, 1),
    bodyMaterial,
  );
  body.position.y = 0.65;
  body.scale.set(1, 0.92, 0.86);
  floater.add(body);

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 12, 10),
      eyeWhiteMaterial,
    );
    eye.position.set(side * 0.18, 0.78, 0.43);
    floater.add(eye);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 10, 8),
      pupilMaterial,
    );
    pupil.position.set(side * 0.18, 0.77, 0.57);
    floater.add(pupil);

    const fin = new THREE.Mesh(
      new THREE.ConeGeometry(0.15, 0.38, 6),
      bodyMaterial,
    );
    fin.position.set(side * 0.46, 0.67, -0.08);
    fin.rotation.z = side * -Math.PI / 2;
    floater.add(fin);
  }

  const crest = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.36, 7),
    new THREE.MeshBasicMaterial({ color: "#f6ca52" }),
  );
  crest.position.set(0, 1.15, -0.02);
  floater.add(crest);

  enemy.add(floater);
  enemy.userData.bounceGroup = floater;
  enemy.scale.setScalar(0.8);
  return registerEnemy(enemy, spawn, index, {
    flying: true,
    color: "#7060d7",
    speed: 0.82,
    hitRadius: 0.95,
    kind: "floater",
  });
}

function createGnome(spawn, index, robeColor) {
  const enemy = new THREE.Group();
  const gnome = new THREE.Group();
  const robeMaterial = new THREE.MeshBasicMaterial({ color: robeColor });
  const skinMaterial = new THREE.MeshBasicMaterial({ color: "#f0b37b" });
  const beardMaterial = new THREE.MeshBasicMaterial({ color: "#d9c6a0" });
  const bootMaterial = new THREE.MeshBasicMaterial({ color: "#49333b" });
  const eyeWhiteMaterial = new THREE.MeshBasicMaterial({ color: "#fffdf2" });
  const pupilMaterial = new THREE.MeshBasicMaterial({ color: "#29243a" });
  const brassMaterial = new THREE.MeshBasicMaterial({ color: "#f2c65d" });
  const goggleMaterial = new THREE.MeshBasicMaterial({
    color: "#a9e3eb",
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
  });
  const spellMaterial = new THREE.MeshBasicMaterial({ color: "#ff71e8" });

  const robe = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 0.78, 8),
    robeMaterial,
  );
  robe.position.y = 0.58;
  gnome.add(robe);

  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.31, 0.1, 10),
    brassMaterial,
  );
  belt.position.y = 0.4;
  gnome.add(belt);

  const robeHem = new THREE.Mesh(
    new THREE.TorusGeometry(0.34, 0.035, 6, 14),
    brassMaterial,
  );
  robeHem.rotation.x = Math.PI / 2;
  robeHem.position.y = 0.21;
  gnome.add(robeHem);

  const buckle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.1, 0.04, 8),
    brassMaterial,
  );
  buckle.rotation.x = Math.PI / 2;
  buckle.position.set(0, 0.4, 0.32);
  gnome.add(buckle);

  const pouch = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 9, 7),
    bootMaterial,
  );
  pouch.position.set(0.27, 0.37, 0.08);
  pouch.scale.set(1, 0.85, 0.7);
  gnome.add(pouch);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 14, 12),
    skinMaterial,
  );
  head.position.set(0, 1.08, 0.03);
  gnome.add(head);

  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 10, 8),
      skinMaterial,
    );
    ear.position.set(side * 0.29, 1.08, 0.02);
    ear.scale.set(1, 0.72, 0.55);
    gnome.add(ear);

    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 10, 8),
      eyeWhiteMaterial,
    );
    eye.position.set(side * 0.105, 1.1, 0.28);
    gnome.add(eye);

    const pupil = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 6),
      pupilMaterial,
    );
    pupil.position.set(side * 0.105, 1.1, 0.36);
    gnome.add(pupil);

    const goggleFrame = new THREE.Mesh(
      new THREE.TorusGeometry(0.105, 0.024, 6, 12),
      brassMaterial,
    );
    goggleFrame.position.set(side * 0.105, 1.1, 0.37);
    gnome.add(goggleFrame);

    const goggleLens = new THREE.Mesh(
      new THREE.SphereGeometry(0.082, 9, 7),
      goggleMaterial,
    );
    goggleLens.position.set(side * 0.105, 1.1, 0.355);
    goggleLens.scale.z = 0.28;
    gnome.add(goggleLens);

    const shoulderPad = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 9, 7),
      brassMaterial,
    );
    shoulderPad.position.set(side * 0.33, 0.91, -0.02);
    shoulderPad.scale.set(1, 0.72, 0.86);
    gnome.add(shoulderPad);
  }

  const goggleBridge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 0.12, 6),
    brassMaterial,
  );
  goggleBridge.rotation.z = Math.PI / 2;
  goggleBridge.position.set(0, 1.1, 0.37);
  gnome.add(goggleBridge);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 10, 8),
    skinMaterial,
  );
  nose.position.set(0, 1.02, 0.34);
  nose.scale.set(1, 0.85, 0.9);
  gnome.add(nose);

  const beard = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.4, 7),
    beardMaterial,
  );
  beard.position.set(0, 0.78, 0.21);
  beard.rotation.z = Math.PI;
  gnome.add(beard);

  const hatBrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, 0.08, 10),
    robeMaterial,
  );
  hatBrim.position.y = 1.34;
  gnome.add(hatBrim);

  const hat = new THREE.Mesh(
    new THREE.ConeGeometry(0.31, 0.62, 8),
    robeMaterial,
  );
  hat.position.y = 1.67;
  gnome.add(hat);

  const hatBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.31, 0.06, 8),
    brassMaterial,
  );
  hatBand.position.y = 1.43;
  gnome.add(hatBand);

  const hatTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 8, 6),
    brassMaterial,
  );
  hatTip.position.y = 1.99;
  gnome.add(hatTip);

  const legPivots = [];
  for (const side of [-1, 1]) {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.16, 0.32, 0);

    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.09, 0.3, 7),
      bootMaterial,
    );
    leg.position.y = -0.13;
    legPivot.add(leg);

    const boot = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 9, 7),
      bootMaterial,
    );
    boot.position.set(0, -0.28, 0.07);
    boot.scale.set(1, 0.65, 1.35);
    legPivot.add(boot);
    gnome.add(legPivot);
    legPivots.push({ mesh: legPivot, phase: side === -1 ? 0 : Math.PI });
  }

  const armPivots = [];
  let staffGem;
  for (const side of [-1, 1]) {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.3, 0.85, 0.02);

    const arm = new THREE.Mesh(
      new THREE.SphereGeometry(0.13, 9, 7),
      robeMaterial,
    );
    arm.position.set(side * 0.13, -0.12, 0.04);
    arm.scale.set(0.8, 1.6, 0.8);
    armPivot.add(arm);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 6),
      skinMaterial,
    );
    hand.position.set(side * 0.17, -0.25, 0.08);
    armPivot.add(hand);

    if (side === 1) {
      const staff = new THREE.Group();
      staff.position.set(0.17, -0.14, 0.08);

      const staffPole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.055, 1.15, 7),
        bootMaterial,
      );
      staffPole.position.y = 0.22;
      staff.add(staffPole);

      staffGem = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.16, 1),
        spellMaterial,
      );
      staffGem.position.y = 0.84;
      staff.add(staffGem);

      const gemGlow = new THREE.Mesh(
        new THREE.SphereGeometry(0.23, 10, 8),
        new THREE.MeshBasicMaterial({
          color: "#ff9af1",
          transparent: true,
          opacity: 0.32,
          depthWrite: false,
        }),
      );
      gemGlow.position.copy(staffGem.position);
      staff.add(gemGlow);
      armPivot.add(staff);
      enemy.userData.staffArm = armPivot;
    }

    gnome.add(armPivot);
    armPivots.push({ mesh: armPivot, phase: side === -1 ? 0 : Math.PI });
  }

  enemy.add(gnome);
  enemy.userData.bounceGroup = gnome;
  enemy.userData.legPivots = legPivots;
  enemy.userData.armPivots = armPivots;
  enemy.userData.staffGem = staffGem;
  enemy.userData.attackStartedAt = -10;
  enemy.userData.nextAttackAt = 2 + index * 0.35;
  enemy.scale.setScalar(0.72);
  return registerEnemy(enemy, spawn, index, {
    flying: false,
    color: robeColor,
    speed: 0.58,
    hitRadius: 0.82,
    kind: "gnome",
  });
}

const enemySpawns = [
  { position: new THREE.Vector2(-8, -8), type: "bug", flying: true },
  { position: new THREE.Vector2(8, -7), type: "bug", flying: true },
  { position: new THREE.Vector2(-8, 6), type: "bug", flying: true },
  { position: new THREE.Vector2(-7, -2), type: "bug", flying: false },
  { position: new THREE.Vector2(7, 2), type: "bug", flying: false },
  { position: new THREE.Vector2(1, 7), type: "bug", flying: false },
  { position: new THREE.Vector2(5, -4), type: "hopper" },
  { position: new THREE.Vector2(0, -9), type: "floater" },
  { position: new THREE.Vector2(4, 7), type: "gnome", robeColor: "#4b8cbf" },
  { position: new THREE.Vector2(-3, -8), type: "gnome", robeColor: "#ad5b9e" },
];
const enemies = enemySpawns.map(({ position, type, flying, robeColor }, index) => {
  if (type === "hopper") return createHopper(position, index);
  if (type === "floater") return createFloater(position, index);
  if (type === "gnome") return createGnome(position, index, robeColor);
  return createBug(position, index, flying);
});

const gnomeLoader = new FBXLoader();
const gnomeEnemies = enemies.filter((enemy) => enemy.userData.kind === "gnome");
if (gnomeEnemies.length > 0) {
  gnomeLoader.load(
    "/models/wizard-gnome.fbx",
    (sourceModel) => {
      sourceModel.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(sourceModel);
      const size = bounds.getSize(new THREE.Vector3());
      if (!Number.isFinite(size.y) || size.y <= 0) {
        console.error("FBX model gnomova nema ispravne dimenzije.");
        return;
      }

      const center = bounds.getCenter(new THREE.Vector3());
      const scale = 1.9 / size.y;
      const modelWidth = size.x * scale;
      const modelDepth = size.z * scale;
      sourceModel.scale.setScalar(scale);
      sourceModel.position.set(
        -center.x * scale,
        -bounds.min.y * scale,
        -center.z * scale,
      );
      sourceModel.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.castShadow = true;
          object.receiveShadow = true;
        }
      });

      gnomeEnemies.forEach((enemy) => {
        const fallback = enemy.userData.bounceGroup;
        const staffArm = enemy.userData.staffArm;
        staffArm.removeFromParent();
        fallback.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          object.geometry.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material.dispose();
          }
        });
        fallback.clear();
        fallback.add(sourceModel.clone(true), staffArm);

        const limbMaterial = new THREE.MeshBasicMaterial({ color: "#49333b" });
        const robeMaterial = new THREE.MeshBasicMaterial({
          color: enemy.userData.shellColor,
        });
        const limbFrontZ = Math.min(modelDepth * 0.5, 0.32) + 0.035;
        const legSpacing = Math.min(modelWidth * 0.17, 0.2);
        const legPivots = [-1, 1].map((side) => {
          const pivot = new THREE.Group();
          pivot.position.set(side * legSpacing, 0.38, limbFrontZ);

          const leg = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.065, 0.18, 4, 8),
            limbMaterial,
          );
          leg.position.y = -0.12;
          pivot.add(leg);

          const boot = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 9, 7),
            limbMaterial,
          );
          boot.position.set(0, -0.3, 0.055);
          boot.scale.set(0.9, 0.6, 1.35);
          pivot.add(boot);
          fallback.add(pivot);
          return { mesh: pivot, phase: side < 0 ? 0 : Math.PI };
        });

        const freeArm = new THREE.Group();
        freeArm.position.set(-Math.min(modelWidth * 0.3, 0.38), 1.02, limbFrontZ);
        const sleeve = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.085, 0.2, 4, 8),
          robeMaterial,
        );
        sleeve.position.y = -0.13;
        freeArm.add(sleeve);

        const hand = new THREE.Mesh(
          new THREE.SphereGeometry(0.085, 8, 6),
          limbMaterial,
        );
        hand.position.set(0, -0.33, 0.025);
        freeArm.add(hand);
        fallback.add(freeArm);

        enemy.userData.legPivots = legPivots;
        enemy.userData.armPivots = [
          { mesh: freeArm, phase: 0 },
          { mesh: staffArm, phase: Math.PI },
        ];
        enemy.userData.loadedModel = fallback.children[0];
      });
    },
    undefined,
    (error) => {
      console.error("Nije moguće učitati FBX model gnomova.", error);
    },
  );
}

const enemyExplosionEffects = [];
const enemyFragmentGeometry = new THREE.BoxGeometry(0.24, 0.24, 0.24);
const gnomeSpells = [];
const gnomeSpellCoreGeometry = new THREE.SphereGeometry(0.12, 12, 10);
const gnomeSpellCoreMaterial = new THREE.MeshBasicMaterial({ color: "#ff70e8" });
const gnomeSpellGlowMaterial = new THREE.MeshBasicMaterial({
  color: "#ffb2f3",
  transparent: true,
  opacity: 0.38,
  depthWrite: false,
});

function launchGnomeSpell(gnome, elapsed) {
  const origin = gnome.userData.staffGem.getWorldPosition(new THREE.Vector3());
  const spell = new THREE.Group();
  spell.add(new THREE.Mesh(gnomeSpellCoreGeometry, gnomeSpellCoreMaterial));

  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 10, 8),
    gnomeSpellGlowMaterial,
  );
  spell.add(glow);
  spell.position.copy(origin);
  scene.add(spell);
  gnomeSpells.push({ mesh: spell, startedAt: elapsed });
}

function createEnemyExplosion(enemy, elapsed) {
  const origin = enemy.position.clone();

  for (let i = 0; i < 10; i += 1) {
    const fragmentMaterial = new THREE.MeshBasicMaterial({
      color: enemy.userData.shellColor,
      transparent: true,
    });
    const fragment = new THREE.Mesh(
      enemyFragmentGeometry,
      fragmentMaterial,
    );
    fragment.position.set(
      origin.x + (Math.random() - 0.5) * 0.5,
      origin.y + 0.65 + Math.random() * 0.5,
      origin.z + (Math.random() - 0.5) * 0.5,
    );
    scene.add(fragment);
    enemyExplosionEffects.push({
      mesh: fragment,
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 3.2,
        1.4 + Math.random() * 3,
        (Math.random() - 0.5) * 3.2,
      ),
      startedAt: elapsed,
      material: fragmentMaterial,
    });
  }

  enemy.visible = false;
  enemy.userData.respawnAt = elapsed + 1.8 + Math.random() * 1.8;
}

let cubeHitStart = -10;
const cubeHitDuration = 0.85;

const clock = new THREE.Clock();
const cubeKeys = new Set();
let cubePosition = new THREE.Vector2(0.35, -1.9);
let cubeFacingAngle = 0;

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (["w", "a", "s", "d"].includes(key)) {
    cubeKeys.add(key);
    event.preventDefault();
  }
});

window.addEventListener("keyup", (event) => {
  cubeKeys.delete(event.key.toLowerCase());
});

window.addEventListener("blur", () => {
  cubeKeys.clear();
});

function resize() {
  const width = container.clientWidth;
  const height = container.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.setSize(width, height);
}

window.addEventListener("resize", resize);

function animate() {
  const delta = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  const cycleDuration = 32;
  const phase = (elapsed % cycleDuration) / cycleDuration;
  const nightProgress = ((phase + 0.5) % 1) * 2;
  const sunIsUp = phase < 0.5;
  const activeProgress = sunIsUp ? phase * 2 : nightProgress;
  const altitude = Math.sin(activeProgress * Math.PI);
  const bodyOpacity = THREE.MathUtils.smoothstep(altitude, 0, 0.22);
  const dayAmount = Math.max(0, Math.sin(phase * Math.PI * 2));
  terrainMaterial.uniforms.uDayAmount.value = dayAmount;

  scene.background.copy(nightSkyColor).lerp(daySkyColor, dayAmount);
  cloudMaterials.forEach((cloudMaterial) => {
    cloudMaterial.color.copy(nightCloudColor).lerp(dayCloudColor, dayAmount);
    cloudMaterial.opacity = 0.48 + dayAmount * 0.24;
  });

  const celestialX = -8 + activeProgress * 16;
  const celestialY = 0.4 + altitude * 5.5;
  const celestialBody = sunIsUp ? sun : moon;
  const hiddenBody = sunIsUp ? moon : sun;
  celestialBody.position.set(celestialX, celestialY, -10);
  celestialBody.material.opacity = bodyOpacity;
  hiddenBody.material.opacity = 0;
  sunGlow.position.set(celestialX, celestialY, -10.1);
  sunGlow.material.opacity = sunIsUp ? bodyOpacity * 0.9 : 0;

  for (const cloud of clouds) {
    cloud.position.x += delta * 0.28;
    if (cloud.position.x > 11) cloud.position.x = -11;
  }

  for (let i = 0; i < snowCount; i += 1) {
    const index = i * 3;
    snowPositions[index + 1] -= delta * (0.8 + (i % 5) * 0.12);
    snowPositions[index] += Math.sin(elapsed + i) * delta * 0.16;
    if (snowPositions[index + 1] < -0.5) {
      snowPositions[index + 1] = 8.5;
      snowPositions[index] = (Math.random() - 0.5) * 16;
      snowPositions[index + 2] = (Math.random() - 0.5) * 14;
    }
  }
  snowGeometry.attributes.position.needsUpdate = true;

  const cubeCycle = elapsed % 3.8;
  {
    let moveX = 0;
    let moveZ = 0;
    if (cubeKeys.has("w")) moveZ -= 1;
    if (cubeKeys.has("s")) moveZ += 1;
    if (cubeKeys.has("a")) moveX -= 1;
    if (cubeKeys.has("d")) moveX += 1;

    if (moveX !== 0 || moveZ !== 0) {
      const length = Math.hypot(moveX, moveZ);
      cubePosition.x += (moveX / length) * delta * 2.1;
      cubePosition.y += (moveZ / length) * delta * 2.1;
      cubePosition.x = THREE.MathUtils.clamp(cubePosition.x, -9, 9);
      cubePosition.y = THREE.MathUtils.clamp(cubePosition.y, -10, 8);

      const targetFacing = Math.atan2(moveX, moveZ);
      const angleDelta = Math.atan2(
        Math.sin(targetFacing - cubeFacingAngle),
        Math.cos(targetFacing - cubeFacingAngle),
      );
      cubeFacingAngle += angleDelta * (1 - Math.exp(-10 * delta));
    }
  }

  const hitElapsed = elapsed - cubeHitStart;
  if (hitElapsed >= 0 && hitElapsed < cubeHitDuration) {
    cubeKeys.clear();
  } else if (hitElapsed >= cubeHitDuration) {
    if (cubeHitStart >= 0) {
      cubePosition.set(0.35, -1.9);
    }
    cubeHitStart = -10;
  }

  enemies.forEach((enemy) => {
    if (enemy.visible) {
      const legSwing = enemy.userData.flying ? 0.22 : 0.58;
      const legSpeed = enemy.userData.flying ? 13 : 10;
      enemy.userData.legs.forEach(({ mesh, phase }) => {
        mesh.rotation.y = Math.sin(elapsed * legSpeed + phase) * legSwing;
      });

      if (enemy.userData.kind === "gnome") {
        const gaitPhase = elapsed * 10 + enemy.userData.floatOffset;
        enemy.userData.legPivots.forEach(({ mesh, phase }) => {
          mesh.rotation.x = Math.sin(gaitPhase + phase) * 0.42;
        });
        enemy.userData.armPivots.forEach(({ mesh, phase }) => {
          mesh.rotation.x = Math.sin(gaitPhase + phase) * 0.38;
        });

        const attackAge = elapsed - enemy.userData.attackStartedAt;
        const gemPulse = 1 + (0.5 + 0.5 * Math.sin(elapsed * 8)) * 0.18;
        enemy.userData.staffGem.scale.setScalar(gemPulse);
        if (attackAge >= 0 && attackAge < 0.8) {
          const attackProgress = attackAge / 0.8;
          enemy.userData.staffArm.rotation.x =
            Math.sin(gaitPhase + Math.PI) * 0.38 -
            Math.sin(attackProgress * Math.PI) * 1.15;
        } else if (attackAge >= 0.8) {
          enemy.userData.attackStartedAt = -10;
        }
      }

      if (enemy.userData.bounceGroup) {
        const bounceSpeed =
          enemy.userData.kind === "hopper" ? 5 : enemy.userData.kind === "gnome" ? 10 : 2.8;
        const bounceHeight =
          enemy.userData.kind === "hopper" ? 0.24 : enemy.userData.kind === "gnome" ? 0.035 : 0.1;
        enemy.userData.bounceGroup.position.y =
          Math.abs(Math.sin(elapsed * bounceSpeed + enemy.userData.floatOffset)) *
          bounceHeight;
      }
    }

    enemy.userData.wings.forEach(({ mesh, side }) => {
      mesh.rotation.z = side * Math.sin(elapsed * 18 + enemy.userData.floatOffset) * 0.45;
    });

    if (enemy.visible && elapsed >= enemy.userData.explodeAt) {
      createEnemyExplosion(enemy, elapsed);
    } else if (!enemy.visible && elapsed >= enemy.userData.respawnAt) {
      const spawn = enemy.userData.spawn;
      enemy.position.set(
        spawn.x,
        getTerrainHeight(spawn.x, spawn.y) + (enemy.userData.flying ? 1.7 : 0),
        spawn.y,
      );
      enemy.visible = true;
      enemy.userData.explodeAt = elapsed + 5 + Math.random() * 8;
      enemy.userData.respawnAt = null;
    }
  });

  for (let i = enemyExplosionEffects.length - 1; i >= 0; i -= 1) {
    const effect = enemyExplosionEffects[i];
    const age = elapsed - effect.startedAt;

    if (age >= 1.4) {
      scene.remove(effect.mesh);
      effect.material.dispose();
      enemyExplosionEffects.splice(i, 1);
      continue;
    }

    effect.velocity.y -= delta * 5;
    effect.mesh.position.addScaledVector(effect.velocity, delta);
    effect.mesh.rotation.x += delta * 7;
    effect.mesh.rotation.y += delta * 9;
    effect.material.opacity = 1 - age / 1.4;
  }

  if (hitElapsed < 0 || hitElapsed >= cubeHitDuration) {
    enemies.forEach((enemy) => {
      if (!enemy.visible) return;
      const enemyX = enemy.position.x;
      const enemyZ = enemy.position.z;
      const toX = cubePosition.x - enemyX;
      const toZ = cubePosition.y - enemyZ;
      const distance = Math.hypot(toX, toZ);

      if (distance > 0.04) {
        const speed = enemy.userData.speed;
        enemy.position.x += (toX / distance) * speed * delta;
        enemy.position.z += (toZ / distance) * speed * delta;
      }
      enemy.position.y = getTerrainHeight(enemy.position.x, enemy.position.z);
      if (enemy.userData.flying) {
        enemy.position.y +=
          1.7 + Math.sin(elapsed * 3 + enemy.userData.floatOffset) * 0.16;
      }
      enemy.rotation.y = Math.atan2(toX, toZ);
      enemy.rotation.z = Math.sin(elapsed * 7 + enemy.userData.speed) * 0.08;

      if (
        enemy.userData.kind === "gnome" &&
        distance < 4.5 &&
        elapsed >= enemy.userData.nextAttackAt
      ) {
        enemy.userData.attackStartedAt = elapsed;
        enemy.userData.nextAttackAt = elapsed + 3.2;
        launchGnomeSpell(enemy, elapsed);
      }

      if (distance < enemy.userData.hitRadius) {
        cubeHitStart = elapsed;
      }
    });
  }

  for (let i = gnomeSpells.length - 1; i >= 0; i -= 1) {
    const spell = gnomeSpells[i];
    const age = elapsed - spell.startedAt;
    const target = new THREE.Vector3(
      cubePosition.x,
      getTerrainHeight(cubePosition.x, cubePosition.y) + 0.36,
      cubePosition.y,
    );
    const towardTarget = target.sub(spell.mesh.position);

    if (towardTarget.length() < 0.35) {
      if (cubeHitStart < 0 || elapsed - cubeHitStart >= cubeHitDuration) {
        cubeHitStart = elapsed;
      }
      scene.remove(spell.mesh);
      gnomeSpells.splice(i, 1);
      continue;
    }

    if (age >= 3) {
      scene.remove(spell.mesh);
      gnomeSpells.splice(i, 1);
      continue;
    }

    spell.mesh.position.addScaledVector(towardTarget.normalize(), delta * 4.8);
  }

  const cubeX = cubePosition.x;
  const cubeZ = cubePosition.y;
  const cubeGround = getTerrainHeight(cubeX, cubeZ);
  let cubeJump = 0;
  let cubeScaleX = 0.38;
  let cubeScaleY = 0.38;
  let cubeScaleZ = 0.38;
  let cubeRotationZ = 0;

  if (cubeCycle < 0.58) {
    const jumpProgress = cubeCycle / 0.58;
    cubeJump = Math.sin(jumpProgress * Math.PI) * 1.05;
    cubeRotationZ = Math.sin(jumpProgress * Math.PI * 2) * 0.28;
  } else if (cubeCycle < 0.72) {
    const landProgress = (cubeCycle - 0.58) / 0.14;
    cubeScaleX = 0.38 + Math.sin(landProgress * Math.PI) * 0.09;
    cubeScaleY = 0.38 - Math.sin(landProgress * Math.PI) * 0.09;
  } else if (cubeCycle < 2.35) {
    const dodgeProgress = (cubeCycle - 0.72) / 1.63;
    cubeJump = Math.sin(dodgeProgress * Math.PI * 4) * 0.07;
    cubeRotationZ = Math.sin(dodgeProgress * Math.PI * 6) * 0.18;
  } else if (cubeCycle < 2.85) {
    const hitProgress = (cubeCycle - 2.35) / 0.5;
    cubeScaleX = 0.38 + Math.sin(hitProgress * Math.PI) * 0.12;
    cubeScaleY = 0.38 - Math.sin(hitProgress * Math.PI) * 0.1;
    cubeScaleZ = 0.38 + Math.sin(hitProgress * Math.PI) * 0.12;
    cubeRotationZ = Math.sin(hitProgress * Math.PI) * 0.32;
  } else {
    const recoverProgress = (cubeCycle - 2.85) / 0.95;
    cubeRotationZ = Math.sin(recoverProgress * Math.PI) * 0.08;
  }

  if (hitElapsed >= 0 && hitElapsed < cubeHitDuration) {
    const crushProgress = hitElapsed / cubeHitDuration;
    cubeScaleX = 0.38 + Math.sin(crushProgress * Math.PI) * 0.18;
    cubeScaleY = 0.38 * (1 - Math.sin(crushProgress * Math.PI) * 0.58);
    cubeScaleZ = 0.38 + Math.sin(crushProgress * Math.PI) * 0.18;
    cubeRotationZ = Math.sin(crushProgress * Math.PI * 3) * 0.42;
    cubeJump = Math.sin(crushProgress * Math.PI) * 0.18;
  }

  cube.position.set(
    cubeX,
    cubeGround + 0.323 * cubeScaleY / 0.38 + cubeJump,
    cubeZ,
  );
  cube.scale.set(cubeScaleX, cubeScaleY, cubeScaleZ);
  cube.rotation.z = cubeRotationZ;
  cube.rotation.y = cubeFacingAngle;

  cubeShadow.position.set(cubeX, cubeGround + 0.025, cubeZ);
  const shadowDistance = THREE.MathUtils.clamp(cubeJump / 1.05, 0, 1);
  cubeShadow.scale.setScalar(1 - shadowDistance * 0.42);
  cubeShadow.material.opacity = 0.28 * (1 - shadowDistance * 0.25);

  controls.update();
  renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);
