import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const MODEL_URL = new URL("./model/ishowspeed.glb", import.meta.url).href;

export async function createIShowSpeed(THREE) {
  const loader = new GLTFLoader();
  const gltf = await loader.loadAsync(MODEL_URL);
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

  // Match the existing player scale and put the model's feet on ground level.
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
    throw new Error("The IShowSpeed GLB does not contain an animation clip.");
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
