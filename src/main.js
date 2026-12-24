import './style.css';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// =========================================================
// 第 1 幕：全螢幕 3D 微縮茶島與 3 杯招牌（隨捲動運鏡）
// =========================================================
const worldCanvas = document.getElementById('world-canvas');
const worldRenderer = new THREE.WebGLRenderer({
  canvas: worldCanvas,
  antialias: true,
  alpha: true,
});
worldRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
worldRenderer.shadowMap.enabled = true;
worldRenderer.shadowMap.type = THREE.PCFSoftShadowMap;

const worldScene = new THREE.Scene();
worldScene.fog = new THREE.FogExp2(0xeaf0e7, 0.045);

const worldCamera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
worldCamera.position.set(0, 3.6, 8.8);

// 柔和黏土風燈光
worldScene.add(new THREE.HemisphereLight(0xfffdf8, 0xc3cfc0, 1.35));
const sunLight = new THREE.DirectionalLight(0xfff6e5, 1.15);
sunLight.position.set(6, 10, 7);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
worldScene.add(sunLight);

// 微縮茶島群組
const islandGroup = new THREE.Group();
worldScene.add(islandGroup);

const clayMat = (color, roughness = 0.78) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness: 0.02 });

// 島嶼泥土底座（圓潤微縮感）
const baseGeo = new THREE.CylinderGeometry(3.2, 2.6, 1.1, 48);
const baseMesh = new THREE.Mesh(baseGeo, clayMat(0xdcd4c4, 0.85));
baseMesh.position.y = -0.65;
baseMesh.receiveShadow = true;
islandGroup.add(baseMesh);

// 島嶼草坪
const grassGeo = new THREE.CylinderGeometry(3.28, 3.18, 0.36, 48);
const grassMesh = new THREE.Mesh(grassGeo, clayMat(0x88a287, 0.82));
grassMesh.position.y = 0.02;
grassMesh.receiveShadow = true;
islandGroup.add(grassMesh);

// 小山丘
const hillGeo = new THREE.SphereGeometry(1.4, 32, 24);
const hill = new THREE.Mesh(hillGeo, clayMat(0x739073, 0.85));
hill.scale.set(1.2, 0.45, 1.0);
hill.position.set(-1.3, 0.15, -1.1);
hill.receiveShadow = true;
islandGroup.add(hill);

// 可愛黏土茶樹灌木
const bushPositions = [
  [-1.9, 0.52, -1.2, 0.42],
  [-1.2, 0.62, -1.5, 0.34],
  [1.8, 0.35, -1.3, 0.38],
  [2.1, 0.28, -0.7, 0.28],
  [-2.1, 0.28, 0.8, 0.3],
];
bushPositions.forEach(([x, y, z, r]) => {
  const bush = new THREE.Mesh(
    new THREE.SphereGeometry(r, 20, 16),
    clayMat(0x5b785c, 0.84)
  );
  bush.position.set(x, y, z);
  bush.castShadow = true;
  islandGroup.add(bush);
});

// 溫潤木托盤
const tray = new THREE.Mesh(
  new THREE.CylinderGeometry(1.9, 1.98, 0.16, 40),
  clayMat(0xebe3d5, 0.72)
);
tray.position.set(0.2, 0.24, 0.35);
tray.receiveShadow = true;
tray.castShadow = true;
islandGroup.add(tray);

// 建立黏土風 3D 招牌飲料杯
function createClayDrink(liquidColor, x, z) {
  const cup = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.28, 1.15, 28),
    clayMat(liquidColor, 0.35)
  );
  body.position.y = 0.58;
  body.castShadow = true;
  cup.add(body);

  // 米白封膜杯緣
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.41, 0.4, 0.12, 28),
    clayMat(0xf8f5ee, 0.45)
  );
  rim.position.y = 1.16;
  rim.castShadow = true;
  cup.add(rim);

  // 圓潤杯蓋
  const lid = new THREE.Mesh(
    new THREE.SphereGeometry(0.39, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    clayMat(0xfbf9f4, 0.4)
  );
  lid.position.y = 1.2;
  lid.scale.y = 0.55;
  cup.add(lid);

  // 深茶綠吸管
  const straw = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.65, 16),
    clayMat(0x485e4a, 0.5)
  );
  straw.position.set(0.08, 1.48, 0);
  straw.rotation.z = -0.18;
  straw.castShadow = true;
  cup.add(straw);

  cup.position.set(x, 0.32, z);
  return cup;
}

// 3 款招牌茶飲
islandGroup.add(createClayDrink(0xc9d7a9, -0.65, 0.65)); // 高山青茶
islandGroup.add(createClayDrink(0xc29a6f, 0.22, -0.15)); // 炭焙烏龍鮮奶
islandGroup.add(createClayDrink(0xebc6be, 1.05, 0.65)); // 白桃茉莉茶

// 飄浮茶葉粒子
const leavesGroup = new THREE.Group();
const leafGeo = new THREE.PlaneGeometry(0.18, 0.09);
const leafMat = new THREE.MeshStandardMaterial({
  color: 0x6b846d,
  side: THREE.DoubleSide,
  roughness: 0.7,
});
for (let i = 0; i < 22; i++) {
  const leaf = new THREE.Mesh(leafGeo, leafMat);
  leaf.position.set(
    (Math.random() - 0.5) * 9,
    Math.random() * 4.5 + 0.5,
    (Math.random() - 0.5) * 7
  );
  leaf.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
  leaf.userData = { speed: 0.004 + Math.random() * 0.006, offset: Math.random() * Math.PI * 2 };
  leavesGroup.add(leaf);
}
worldScene.add(leavesGroup);

function resizeWorld() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  worldRenderer.setSize(w, h, false);
  worldCamera.aspect = w / h;
  worldCamera.updateProjectionMatrix();
}
window.addEventListener('resize', resizeWorld);
resizeWorld();

let scrollProgress = 0;
function updateScroll() {
  const maxScroll = Math.max(1, document.body.scrollHeight - window.innerHeight);
  scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
}
window.addEventListener('scroll', updateScroll, { passive: true });
updateScroll();

const clock = new THREE.Clock();
function animateWorld() {
  requestAnimationFrame(animateWorld);
  const t = clock.getElapsedTime();

  // 隨捲動運鏡與旋轉微縮茶島
  const targetRotY = scrollProgress * Math.PI * 1.4 + t * 0.12;
  islandGroup.rotation.y += (targetRotY - islandGroup.rotation.y) * 0.06;
  islandGroup.position.y = Math.sin(t * 0.9) * 0.08 - scrollProgress * 0.8;

  const targetZ = 8.8 - Math.sin(scrollProgress * Math.PI) * 2.1;
  const targetY = 3.5 - scrollProgress * 1.1;
  worldCamera.position.z += (targetZ - worldCamera.position.z) * 0.06;
  worldCamera.position.y += (targetY - worldCamera.position.y) * 0.06;
  worldCamera.lookAt(0, 0.7 - scrollProgress * 0.35, 0);

  // 茶葉飄動
  leavesGroup.children.forEach((leaf) => {
    leaf.position.y += Math.sin(t + leaf.userData.offset) * 0.003;
    leaf.rotation.z += leaf.userData.speed;
  });

  worldRenderer.render(worldScene, worldCamera);
}
animateWorld();

// =========================================================
// 第 2 幕：3D 疊疊禮盒小遊戲 (Three.js + Blender GLB)
// =========================================================
const canvas = document.getElementById('gift-canvas');
const scoreEl = document.getElementById('game-score');
const bestEl = document.getElementById('game-best');
const overlayEl = document.getElementById('game-overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayDesc = document.getElementById('overlay-desc');
const startBtn = document.getElementById('game-start-btn');
const dropBtn = document.getElementById('game-drop-btn');
const rewardCard = document.getElementById('reward-card');
const copyBtn = document.getElementById('copy-coupon-btn');
const copyStatus = document.getElementById('copy-status');
const couponCodeEl = document.getElementById('coupon-code');

const TARGET_LAYERS = 8;
const BOX_HEIGHT = 0.52;
const BASE_SIZE = 2.0;
const MOVE_BOUND = 3.2;

const TINT_COLORS = [
  0x6b846d,
  0x8fa48f,
  0x485e4a,
  0xa4b59f,
  0x7c947b,
  0xb7c2b0,
  0x5f7861,
  0xc8b69c,
];

let bestScore = Number(localStorage.getItem('tea-island-best') || 0);
bestEl.textContent = String(bestScore);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xedf2eb);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const camera = new THREE.PerspectiveCamera(42, 380 / 440, 0.1, 100);
let targetCamY = 4.2;
camera.position.set(5.6, targetCamY, 5.6);
camera.lookAt(0, 1.2, 0);

scene.add(new THREE.HemisphereLight(0xfffdf8, 0xcad4c7, 1.15));
const dirLight = new THREE.DirectionalLight(0xfff8eb, 1.2);
dirLight.position.set(6, 10, 5);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
scene.add(dirLight);

const tableMesh = new THREE.Mesh(
  new THREE.CylinderGeometry(3.4, 3.6, 0.4, 48),
  new THREE.MeshStandardMaterial({ color: 0xe3ddd0, roughness: 0.78 })
);
tableMesh.position.y = -0.2;
tableMesh.receiveShadow = true;
scene.add(tableMesh);

let gltfTemplate = null;
const loader = new GLTFLoader();
loader.load(`${import.meta.env.BASE_URL}models/giftbox.glb`, (gltf) => {
  gltfTemplate = gltf.scene;
  if (stackMeshes.length === 0) resetIdleScene();
});

function createBoxMesh(width, depth, colorHex) {
  let obj;
  if (gltfTemplate) {
    obj = gltfTemplate.clone(true);
    obj.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.name === 'GiftBoxBody' || child.name === 'GiftBoxLid') {
          const mat = child.material.clone();
          mat.color = new THREE.Color(colorHex);
          if (child.name === 'GiftBoxLid') mat.color.multiplyScalar(0.86);
          child.material = mat;
        }
      }
    });
    obj.scale.set(width / 2, 1, depth / 2);
  } else {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(width, BOX_HEIGHT, depth),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 })
    );
    mesh.position.y = BOX_HEIGHT / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    obj = new THREE.Group();
    obj.add(mesh);
  }
  return obj;
}

const stackGroup = new THREE.Group();
scene.add(stackGroup);

let stack = [];
let stackMeshes = [];
let currentBox = null;
let currentMesh = null;
let isPlaying = false;
let direction = 1;
let speed = 0.048;

function clearStack() {
  while (stackGroup.children.length > 0) stackGroup.remove(stackGroup.children[0]);
  stack = [];
  stackMeshes = [];
  currentBox = null;
  currentMesh = null;
}

function resetIdleScene() {
  clearStack();
  const mesh = createBoxMesh(BASE_SIZE, BASE_SIZE, TINT_COLORS[0]);
  mesh.position.set(0, 0, 0);
  stackGroup.add(mesh);
  stack.push({ x: 0, z: 0, width: BASE_SIZE, depth: BASE_SIZE, y: 0 });
  stackMeshes.push(mesh);
  targetCamY = 4.2;
}

function spawnNextBox() {
  const prev = stack[stack.length - 1];
  const axis = stack.length % 2 === 1 ? 'x' : 'z';
  const y = stack.length * BOX_HEIGHT;
  currentBox = {
    x: axis === 'x' ? -MOVE_BOUND : prev.x,
    z: axis === 'z' ? -MOVE_BOUND : prev.z,
    y,
    width: prev.width,
    depth: prev.depth,
    axis,
  };
  direction = 1;
  speed = Math.min(0.048 + (stack.length - 1) * 0.006, 0.095);
  currentMesh = createBoxMesh(prev.width, prev.depth, TINT_COLORS[stack.length % TINT_COLORS.length]);
  currentMesh.position.set(currentBox.x, currentBox.y, currentBox.z);
  stackGroup.add(currentMesh);
}

function finishGame(won, score) {
  isPlaying = false;
  dropBtn.disabled = true;
  if (currentMesh && !won) {
    stackGroup.remove(currentMesh);
    currentMesh = null;
  }
  if (score > bestScore) {
    bestScore = score;
    bestEl.textContent = String(bestScore);
    localStorage.setItem('tea-island-best', String(bestScore));
  }
  if (won) {
    overlayTitle.textContent = '挑戰成功！';
    overlayDesc.textContent = '你成功疊滿 8 層 3D 茶嶼禮盒，折扣碼已解鎖';
    startBtn.textContent = '再玩一次';
    rewardCard.hidden = false;
  } else {
    overlayTitle.textContent = '差一點點！';
    overlayDesc.textContent = `這次疊了 ${score} 層，再試一次拿「第二杯半價」`;
    startBtn.textContent = '重新挑戰';
  }
  overlayEl.hidden = false;
}

function dropBox() {
  if (!isPlaying || !currentBox) return;
  const prev = stack[stack.length - 1];
  const axis = currentBox.axis;

  if (axis === 'x') {
    const delta = currentBox.x - prev.x;
    const overlap = prev.width - Math.abs(delta);
    if (overlap <= 0.12) return finishGame(false, stack.length - 1);
    const newX = prev.x + delta / 2;
    stackGroup.remove(currentMesh);
    const placedMesh = createBoxMesh(overlap, prev.depth, TINT_COLORS[stack.length % TINT_COLORS.length]);
    placedMesh.position.set(newX, currentBox.y, prev.z);
    stackGroup.add(placedMesh);
    stack.push({ x: newX, z: prev.z, width: overlap, depth: prev.depth, y: currentBox.y });
    stackMeshes.push(placedMesh);
  } else {
    const delta = currentBox.z - prev.z;
    const overlap = prev.depth - Math.abs(delta);
    if (overlap <= 0.12) return finishGame(false, stack.length - 1);
    const newZ = prev.z + delta / 2;
    stackGroup.remove(currentMesh);
    const placedMesh = createBoxMesh(prev.width, overlap, TINT_COLORS[stack.length % TINT_COLORS.length]);
    placedMesh.position.set(prev.x, currentBox.y, newZ);
    stackGroup.add(placedMesh);
    stack.push({ x: prev.x, z: newZ, width: prev.width, depth: overlap, y: currentBox.y });
    stackMeshes.push(placedMesh);
  }

  const score = stack.length - 1;
  scoreEl.textContent = String(score);
  targetCamY = 4.2 + score * BOX_HEIGHT * 0.72;
  if (score >= TARGET_LAYERS) {
    currentMesh = null;
    currentBox = null;
    return finishGame(true, score);
  }
  spawnNextBox();
}

function startGame() {
  resetIdleScene();
  scoreEl.textContent = '0';
  isPlaying = true;
  overlayEl.hidden = true;
  dropBtn.disabled = false;
  spawnNextBox();
}

function resizeGameRenderer() {
  const width = canvas.clientWidth || 380;
  const height = Math.round(width * (440 / 380));
  if (canvas.width !== width || canvas.height !== height) {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
}

function animateGame() {
  requestAnimationFrame(animateGame);
  resizeGameRenderer();

  if (isPlaying && currentBox && currentMesh) {
    if (currentBox.axis === 'x') {
      currentBox.x += speed * direction;
      if (currentBox.x > MOVE_BOUND) direction = -1;
      if (currentBox.x < -MOVE_BOUND) direction = 1;
      currentMesh.position.x = currentBox.x;
    } else {
      currentBox.z += speed * direction;
      if (currentBox.z > MOVE_BOUND) direction = -1;
      if (currentBox.z < -MOVE_BOUND) direction = 1;
      currentMesh.position.z = currentBox.z;
    }
    stackGroup.rotation.y += (0 - stackGroup.rotation.y) * 0.12;
  } else {
    stackGroup.rotation.y += 0.004;
  }

  camera.position.y += (targetCamY - camera.position.y) * 0.06;
  camera.lookAt(0, Math.max(0.9, (stack.length - 1) * BOX_HEIGHT * 0.55), 0);
  renderer.render(scene, camera);
}

startBtn.addEventListener('click', startGame);
dropBtn.addEventListener('click', dropBox);
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  dropBox();
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && isPlaying) {
    e.preventDefault();
    dropBox();
  }
});
copyBtn.addEventListener('click', async () => {
  const code = couponCodeEl.textContent.trim();
  try {
    await navigator.clipboard.writeText(code);
    copyStatus.textContent = `已複製折扣碼 ${code}！`;
  } catch {
    copyStatus.textContent = `請手動複製：${code}`;
  }
});

resetIdleScene();
animateGame();
