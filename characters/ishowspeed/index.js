import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createCharacterAnimationSystem } from "./animations/animation-system.js";

const MODEL_URL = new URL("./model/ishowspeed-rigged-fixed.glb", import.meta.url).href;

async function loadCharacterGLB(loader) {
  const response = await fetch(MODEL_URL, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`The IShowSpeed rigged model request failed with HTTP ${response.status}.`);
  }

  const data = await response.arrayBuffer();
  if (data.byteLength < 12) {
    throw new Error(`The IShowSpeed model is incomplete: the server returned only ${data.byteLength} bytes. Upload ishowspeed-rigged-fixed.glb to characters/ishowspeed/model/.`);
  }

  const header = new TextDecoder().decode(new Uint8Array(data, 0, 4));
  if (header !== "glTF") {
    throw new Error("The IShowSpeed file is not a valid binary GLB. Re-upload ishowspeed-rigged-fixed.glb.");
  }

  const declaredLength = new DataView(data).getUint32(8, true);
  if (declaredLength !== data.byteLength) {
    throw new Error(`The IShowSpeed GLB is truncated: its header declares ${declaredLength} bytes, but the browser received ${data.byteLength}.`);
  }

  return loader.parseAsync(data, new URL("./model/", import.meta.url).href);
}

// SkinnedMesh world bounds can be empty before the first skeleton update.
// Measure the bind-pose position attributes directly instead of relying on
// Box3.setFromObject(), which may return a zero-height box for this GLB.
function getBindPoseBounds(THREE, modelRoot) {
  modelRoot.updateMatrixWorld(true);

  const bounds = new THREE.Box3();
  const rootWorldInverse = new THREE.Matrix4().copy(modelRoot.matrixWorld).invert();
  const vertex = new THREE.Vector3();
  let vertexCount = 0;

  modelRoot.traverse((object) => {
    if (!object.isMesh || !object.geometry) return;

    const position = object.geometry.getAttribute("position");
    if (!position || position.count === 0) return;

    const meshToRoot = new THREE.Matrix4()
      .copy(rootWorldInverse)
      .multiply(object.matrixWorld);

    for (let i = 0; i < position.count; i += 1) {
      vertex.fromBufferAttribute(position, i).applyMatrix4(meshToRoot);
      if (
        Number.isFinite(vertex.x) &&
        Number.isFinite(vertex.y) &&
        Number.isFinite(vertex.z)
      ) {
        bounds.expandByPoint(vertex);
        vertexCount += 1;
      }
    }
  });

  return { bounds, vertexCount };
}

function getSkeletonHeight(THREE, modelRoot) {
  modelRoot.updateMatrixWorld(true);
  const rootWorldInverse = new THREE.Matrix4().copy(modelRoot.matrixWorld).invert();
  const point = new THREE.Vector3();
  const bounds = new THREE.Box3();
  let boneCount = 0;

  modelRoot.traverse((object) => {
    if (!object.isBone) return;
    object.getWorldPosition(point);
    point.applyMatrix4(rootWorldInverse);
    bounds.expandByPoint(point);
    boneCount += 1;
  });

  return {
    height: boneCount > 1 ? bounds.max.y - bounds.min.y : 0,
    boneCount
  };
}

export async function createIShowSpeed(THREE) {
  const loader = new GLTFLoader();
  const gltf = await loadCharacterGLB(loader);
  const modelRoot = gltf.scene;

  modelRoot.name = "IShowSpeed_Imported_Rig";
  modelRoot.userData.characterId = "ishowspeed";
  modelRoot.userData.rigType = "RigbakeHumanoidWithFingerBones";

  modelRoot.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
    if (object.isSkinnedMesh) {
      object.frustumCulled = false;
      object.normalizeSkinWeights();
    }
  });

  const { bounds: sourceBounds, vertexCount } = getBindPoseBounds(THREE, modelRoot);
  const sourceSize = sourceBounds.getSize(new THREE.Vector3());

  if (vertexCount < 3 || !Number.isFinite(sourceSize.y) || sourceSize.y < 0.1) {
    const skeleton = getSkeletonHeight(THREE, modelRoot);
    throw new Error(
      `The IShowSpeed file contains ${skeleton.boneCount} bones, but its mesh vertex positions are missing or collapsed (mesh height: ${Number(sourceSize.y || 0).toFixed(4)}; skeleton height: ${skeleton.height.toFixed(3)}). Replace the repository GLB with the repaired geometry version; adding or changing code cannot restore zeroed mesh vertices.`
    );
  }

  // Keep the movement root at y=0. Offset only the imported model so the
  // movement controller's floor position is independent of the GLB origin.
  const scaleFactor = 1.8 / sourceSize.y;
  modelRoot.scale.multiplyScalar(scaleFactor);
  modelRoot.position.y -= sourceBounds.min.y * scaleFactor;
  modelRoot.updateMatrixWorld(true);

  const actor = new THREE.Group();
  actor.name = "IShowSpeed_Player";
  actor.userData.characterId = "ishowspeed";
  actor.add(modelRoot);

  // Target the GLTF scene, not the outer movement root, so its original
  // animation tracks continue to drive the imported skeleton and fingers.
  const mixer = new THREE.AnimationMixer(modelRoot);
  const customAnimations = createCharacterAnimationSystem(THREE, modelRoot);
  // The imported locomotion clips contain Hips.position root-motion tracks.
  // World movement and jumping are already handled by movement-controller.js,
  // so remove those tracks to stop the model sliding or drifting by itself.
  const clips = (gltf.animations || []).map((sourceClip) => {
    const clip = sourceClip.clone();
    clip.tracks = clip.tracks.filter((track) => !/Hips\.position$/i.test(track.name));
    return clip;
  });
  const findClip = (...names) => clips.find((clip) => names.includes(clip.name.toLowerCase()));

  const idleClip = findClip("idle") || clips[0];
  const walkClip = findClip("walk") || idleClip;
  const runClip = findClip("run", "sprint") || walkClip || idleClip;
  const jumpClip = findClip("jump") || idleClip;

  if (!idleClip) {
    throw new Error("The IShowSpeed rigged GLB loaded, but it contains no animation clips.");
  }

  const actions = {
    idle: mixer.clipAction(idleClip),
    walk: mixer.clipAction(walkClip),
    run: mixer.clipAction(runClip),
    jump: mixer.clipAction(jumpClip)
  };

  for (const [name, action] of Object.entries(actions)) {
    action.enabled = true;
    if (name === "jump") {
      action.setLoop(THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
    } else {
      action.setLoop(THREE.LoopRepeat, Infinity);
    }
  }

  let activeName = "idle";
  let activeAction = actions.idle;
  activeAction.play();

  function update(delta, _elapsed, state) {
    let nextName = "idle";
    if (state.airborne) {
      nextName = "jump";
    } else if (state.moving) {
      nextName = state.sprinting ? "run" : "walk";
    }

    const nextAction = actions[nextName];
    if (nextAction !== activeAction) {
      nextAction.reset();
      nextAction.enabled = true;
      nextAction.play();
      activeAction.crossFadeTo(nextAction, 0.2, false);
      activeAction = nextAction;
      activeName = nextName;
    }

    customAnimations.restoreBasePose();
    mixer.update(delta);
    customAnimations.update(delta);

    if (activeName === "jump" && activeAction.time >= jumpClip.duration) {
      activeAction.paused = true;
    }
  }

  return {
    group: actor,
    animate: update,
    mixer,
    clips: clips.map((clip) => clip.name),
    animations: customAnimations,
    dispose: () => customAnimations.dispose()
  };
}
