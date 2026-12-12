import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const MODEL_URL = new URL("./model/ishowspeed3d-textured-compressed-1-pack.glb", import.meta.url).href;

async function loadCharacterGLB(loader) {
  const response = await fetch(MODEL_URL, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`The character file request failed with HTTP ${response.status}.`);
  }

  const data = await response.arrayBuffer();
  if (data.byteLength < 12) {
    throw new Error(`The character file is incomplete: the server returned only ${data.byteLength} bytes. Upload the actual ishowspeed3d-textured-compressed-1-pack.glb file to GitHub.`);
  }

  const header = new TextDecoder().decode(new Uint8Array(data, 0, 4));
  if (header !== "glTF") {
    throw new Error(`The character file is not a valid binary GLB (header: "${header}"). Re-upload the original ishowspeed3d-textured-compressed-1-pack.glb file.`);
  }

  const declaredLength = new DataView(data).getUint32(8, true);
  if (declaredLength !== data.byteLength) {
    throw new Error(`The character file is truncated: its header declares ${declaredLength} bytes, but the browser received ${data.byteLength}.`);
  }

  return loader.parseAsync(data, new URL("./model/", import.meta.url).href);
}

export async function createIShowSpeed(THREE) {
  const loader = new GLTFLoader();
  const gltf = await loadCharacterGLB(loader);
  const group = gltf.scene;

  group.name = "IShowSpeed_Player";
  group.userData.characterId = "ishowspeed";
  group.userData.rigType = "GLB_SkinnedMesh";

  group.traverse((object) => {
    if (!object.isMesh) return;
    object.castShadow = true;
    object.receiveShadow = true;
    if (object.isSkinnedMesh) {
      object.frustumCulled = false;
      object.normalizeSkinWeights();
    }
  });

  group.updateMatrixWorld(true);
  const initialBounds = new THREE.Box3().setFromObject(group);
  const initialSize = initialBounds.getSize(new THREE.Vector3());
  if (initialSize.y > 0.0001) {
    group.scale.multiplyScalar(1.8 / initialSize.y);
  }
  group.updateMatrixWorld(true);
  const groundedBounds = new THREE.Box3().setFromObject(group);
  group.position.y -= groundedBounds.min.y;
  group.updateMatrixWorld(true);

  const mixer = new THREE.AnimationMixer(group);
  const clips = gltf.animations || [];
  const findClip = (name) => clips.find((clip) => clip.name.toLowerCase() === name);
  const idleClip = findClip("idle") || clips[0];
  const walkClip = findClip("walk") || idleClip;
  const runClip = findClip("run") || walkClip || idleClip;

  if (!idleClip) {
    throw new Error("The IShowSpeed GLB loaded, but it contains no animation clips.");
  }

  const actions = {
    idle: mixer.clipAction(idleClip),
    walk: mixer.clipAction(walkClip),
    run: mixer.clipAction(runClip)
  };

  for (const action of new Set(Object.values(actions))) {
    action.setLoop(THREE.LoopRepeat, Infinity);
    action.enabled = true;
  }

  let activeAction = actions.idle;
  activeAction.play();

  function update(delta, _elapsed, state) {
    let nextAction = actions.idle;
    if (state.grounded && state.moving) {
      nextAction = state.sprinting ? actions.run : actions.walk;
    }

    if (nextAction !== activeAction) {
      nextAction.reset();
      nextAction.play();
      activeAction.crossFadeTo(nextAction, 0.2, false);
      activeAction = nextAction;
    }

    mixer.update(delta);
  }

  return {
    group,
    animate: update,
    mixer,
    clips: clips.map((clip) => clip.name)
  };
}
