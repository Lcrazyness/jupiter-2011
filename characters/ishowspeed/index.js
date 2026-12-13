import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const MODEL_URL = new URL("./model/ishowspeed-rigged.glb", import.meta.url).href;

async function loadCharacterGLB(loader) {
  const response = await fetch(MODEL_URL, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`The IShowSpeed rigged model request failed with HTTP ${response.status}.`);
  }

  const data = await response.arrayBuffer();
  if (data.byteLength < 12) {
    throw new Error(`The IShowSpeed model is incomplete: the server returned only ${data.byteLength} bytes. Upload ishowspeed-rigged.glb to characters/ishowspeed/model/.`);
  }

  const header = new TextDecoder().decode(new Uint8Array(data, 0, 4));
  if (header !== "glTF") {
    throw new Error("The IShowSpeed file is not a valid binary GLB. Re-upload ishowspeed-rigged.glb.");
  }

  const declaredLength = new DataView(data).getUint32(8, true);
  if (declaredLength !== data.byteLength) {
    throw new Error(`The IShowSpeed GLB is truncated: its header declares ${declaredLength} bytes, but the browser received ${data.byteLength}.`);
  }

  return loader.parseAsync(data, new URL("./model/", import.meta.url).href);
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

  // Keep the movement root at y=0. The movement controller treats that
  // origin as the floor, so only offset the imported model inside the actor.
  modelRoot.updateMatrixWorld(true);
  const sourceBounds = new THREE.Box3().setFromObject(modelRoot);
  const sourceSize = sourceBounds.getSize(new THREE.Vector3());
  if (sourceSize.y <= 0.0001) {
    throw new Error("The IShowSpeed GLB has no usable character height.");
  }

  modelRoot.scale.multiplyScalar(1.8 / sourceSize.y);
  modelRoot.updateMatrixWorld(true);

  const scaledBounds = new THREE.Box3().setFromObject(modelRoot);
  modelRoot.position.y -= scaledBounds.min.y;
  modelRoot.updateMatrixWorld(true);

  const actor = new THREE.Group();
  actor.name = "IShowSpeed_Player";
  actor.userData.characterId = "ishowspeed";
  actor.add(modelRoot);

  // The mixer must target the imported GLTF scene so all 65 rig joints,
  // including the finger joints, receive their original animation tracks.
  const mixer = new THREE.AnimationMixer(modelRoot);
  const clips = gltf.animations || [];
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

    mixer.update(delta);

    // Keep the final jump pose until the player lands.
    if (activeName === "jump" && activeAction.time >= jumpClip.duration) {
      activeAction.paused = true;
    }
  }

  return {
    group: actor,
    animate: update,
    mixer,
    clips: clips.map((clip) => clip.name)
  };
}
