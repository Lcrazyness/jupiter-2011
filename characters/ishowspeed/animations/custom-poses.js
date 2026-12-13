const POSE_KEYS = {
  Digit1: "wave",
  Digit2: "point",
  Digit3: "fist",
  Digit4: "thumbsUp",
  Digit0: "none"
};

const clamp01 = (value) => Math.max(0, Math.min(1, value));

export function createCustomPoseController(THREE, modelRoot) {
  const bones = new Map();
  modelRoot.traverse((object) => {
    if (object.isBone) bones.set(object.name, object);
  });

  const required = [
    "RightArm", "RightForeArm", "RightHand",
    "RightHandThumb1", "RightHandIndex1", "RightHandMiddle1",
    "RightHandRing1", "RightHandPinky1"
  ];
  const missing = required.filter((name) => !bones.has(name));
  if (missing.length) {
    console.warn("Custom gestures: some expected bones were not found:", missing);
  }

  const get = (name) => bones.get(name);
  const euler = (x = 0, y = 0, z = 0) =>
    new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "XYZ"));

  let activePose = "none";
  let blend = 0;
  let disposed = false;

  function onKeyDown(event) {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    const target = event.target;
    if (target && (target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(target.tagName))) return;
    const pose = POSE_KEYS[event.code];
    if (!pose) return;
    activePose = pose === activePose ? "none" : pose;
  }

  window.addEventListener("keydown", onKeyDown);

  function applyRotation(name, targetEuler, amount, slerpTarget) {
    const bone = get(name);
    if (!bone) return;
    slerpTarget.setFromEuler(new THREE.Euler(...targetEuler, "XYZ"));
    const offset = new THREE.Quaternion().slerp(slerpTarget, amount);
    bone.quaternion.multiply(offset);
  }

  function update(delta) {
    if (disposed) return;
    const targetBlend = activePose === "none" ? 0 : 1;
    blend += (targetBlend - blend) * (1 - Math.exp(-delta * 10));
    if (blend < 0.001 && targetBlend === 0) {
      blend = 0;
      return;
    }

    const q = new THREE.Quaternion();
    const apply = (name, x = 0, y = 0, z = 0) => {
      const bone = get(name);
      if (!bone) return;
      q.setFromEuler(new THREE.Euler(x * blend, y * blend, z * blend, "XYZ"));
      bone.quaternion.multiply(q);
    };

    // Gestures use the character's right hand. Offsets are layered after
    // the imported animation mixer has written its current frame.
    if (activePose === "wave") {
      apply("RightArm", -0.35, 0, -1.05);
      apply("RightForeArm", -0.15, 0, -0.55);
      apply("RightHand", 0.15, 0, 0.12);
      apply("RightHandThumb1", 0.1, 0, 0.1);
      apply("RightHandIndex1", -0.12, 0, 0);
      apply("RightHandMiddle1", -0.12, 0, 0);
      apply("RightHandRing1", -0.12, 0, 0);
      apply("RightHandPinky1", -0.12, 0, 0);
      const hand = get("RightHand");
      if (hand) hand.rotation.z += Math.sin(performance.now() * 0.009) * 0.22 * blend;
    } else if (activePose === "point") {
      apply("RightArm", -0.18, 0, -0.72);
      apply("RightForeArm", -0.05, 0, -0.2);
      apply("RightHand", 0, 0, 0.05);
      apply("RightHandThumb1", 0.55, 0, 0.15);
      apply("RightHandIndex1", 0, 0, 0);
      apply("RightHandMiddle1", 0.95, 0, 0);
      apply("RightHandRing1", 0.95, 0, 0);
      apply("RightHandPinky1", 0.95, 0, 0);
    } else if (activePose === "fist") {
      apply("RightArm", -0.05, 0, -0.25);
      apply("RightForeArm", -0.25, 0, -0.15);
      apply("RightHandThumb1", 0.7, 0, 0.2);
      apply("RightHandThumb2", 0.65, 0, 0.12);
      for (const finger of ["Index", "Middle", "Ring", "Pinky"]) {
        apply(`RightHand${finger}1`, 1.05, 0, 0);
        apply(`RightHand${finger}2`, 1.05, 0, 0);
        apply(`RightHand${finger}3`, 0.8, 0, 0);
      }
    } else if (activePose === "thumbsUp") {
      apply("RightArm", -0.2, 0, -0.55);
      apply("RightForeArm", -0.1, 0, -0.18);
      apply("RightHandThumb1", -0.85, 0, 0.12);
      apply("RightHandThumb2", -0.6, 0, 0.08);
      for (const finger of ["Index", "Middle", "Ring", "Pinky"]) {
        apply(`RightHand${finger}1`, 1.05, 0, 0);
        apply(`RightHand${finger}2`, 1.0, 0, 0);
        apply(`RightHand${finger}3`, 0.7, 0, 0);
      }
    }
  }

  function dispose() {
    disposed = true;
    window.removeEventListener("keydown", onKeyDown);
  }

  return {
    update,
    dispose,
    get activePose() { return activePose; },
    get availablePoses() { return ["wave", "point", "fist", "thumbsUp"]; }
  };
}
