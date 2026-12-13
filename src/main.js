import * as THREE from "three";
import { createWorld } from "./world/create-world.js";
import { createIShowSpeed } from "../characters/ishowspeed/index.js";
import { createMovementController } from "./player/movement-controller.js";
import { createThirdPersonCamera } from "./player/third-person-camera.js";
import { createHud } from "./ui/hud.js";

const canvas = document.getElementById("game-canvas");
const loading = document.getElementById("loading");
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
} catch (error) {
  loading.innerHTML = '<div class="loading-card"><div class="loading-title">WEBGL IS UNAVAILABLE</div><div class="loading-sub">Enable browser hardware acceleration and reload</div></div>';
  throw error;
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91aeb4);
scene.fog = new THREE.Fog(0x91aeb4, 40, 115);
const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 220);
camera.position.set(0, 3, 6);

createWorld(THREE, scene, renderer);

let character;
try {
  character = await createIShowSpeed(THREE);
} catch (error) {
  console.error("IShowSpeed model failed to load:", error);
  loading.innerHTML = '<div class="loading-card"><div class="loading-title">PLAYER MODEL FAILED TO LOAD</div><div class="loading-sub" id="model-load-error"></div></div>';
  loading.querySelector("#model-load-error").textContent = error?.message || "Unknown model loading error.";
  throw error;
}

scene.add(character.group);

window.Jupiter2011 = window.Jupiter2011 || {};
window.Jupiter2011.character = { animations: character.animations };

const movement = createMovementController(THREE, character.group);
const cameraRig = createThirdPersonCamera(THREE, camera, canvas, character.group);
const hud = createHud();
hud.bindMouseLook(() => cameraRig.togglePointerLock());

const clock = new THREE.Clock();

function resize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
}
window.addEventListener("resize", resize);

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.04);
  const movementState = movement.update(delta, cameraRig.yaw);
  character.animate(delta, 0, movementState);
  cameraRig.update(delta);
  hud.update(movementState);
  renderer.render(scene, camera);
}

cameraRig.update(1);
renderer.render(scene, camera);
loading.classList.add("hidden");
window.setTimeout(() => loading.remove(), 450);
animate();

window.addEventListener("beforeunload", () => {
  movement.dispose();
  cameraRig.dispose();
  character.mixer.stopAllAction();
  character.dispose?.();
  if (window.Jupiter2011?.character?.animations === character.animations) {
    delete window.Jupiter2011.character;
  }
});
