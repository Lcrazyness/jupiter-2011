const HOTKEYS = {
  Digit1: "wave",
  Digit2: "point",
  Digit3: "fist",
  Digit4: "thumbsUp",
  Digit5: "peace",
  Digit6: "openHands"
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const vectorFrames = (value, duration = 0.35) => [[0, value], [duration, value]];
const rotationFrames = (value, duration = 0.35) => [[0, value], [duration, value]];

function makeBuiltInAnimations() {
  return {
    wave: {
      duration: 1.2,
      loop: true,
      directions: {
        RightArm: vectorFrames([-0.12, 0.88, 0.46], 1.2),
        RightForeArm: vectorFrames([-0.04, 0.56, 0.83], 1.2)
      },
      tracks: {
        RightHand: [
          [0, [0, -0.28, 0]],
          [0.3, [0, 0.28, 0]],
          [0.6, [0, -0.28, 0]],
          [0.9, [0, 0.28, 0]],
          [1.2, [0, -0.28, 0]]
        ]
      },
      fingerCurls: { Right: { default: 0.08, Thumb: 0.05 } }
    },
    point: {
      duration: 0.4,
      loop: false,
      directions: {
        RightArm: vectorFrames([-0.62, 0.12, 0.78]),
        RightForeArm: vectorFrames([-0.06, 0.12, 0.99])
      },
      fingerCurls: { Right: { default: 1.12, Index: 0, Thumb: 0.22 } }
    },
    fist: {
      duration: 0.4,
      loop: false,
      directions: {
        LeftArm: vectorFrames([0.38, 0.2, 0.9]),
        LeftForeArm: vectorFrames([0.04, 0.25, 0.97]),
        RightArm: vectorFrames([-0.38, 0.2, 0.9]),
        RightForeArm: vectorFrames([-0.04, 0.25, 0.97])
      },
      fingerCurls: {
        Left: { default: 1.25, Thumb: 0.72 },
        Right: { default: 1.25, Thumb: 0.72 }
      }
    },
    thumbsUp: {
      duration: 0.4,
      loop: false,
      directions: {
        RightArm: vectorFrames([-0.48, 0.22, 0.85]),
        RightForeArm: vectorFrames([-0.04, 0.22, 0.97]),
        RightHandThumb1: vectorFrames([-0.12, 0.94, 0.32]),
        RightHandThumb2: vectorFrames([-0.08, 0.94, 0.34])
      },
      fingerCurls: { Right: { default: 1.2, Thumb: 0 } }
    },
    peace: {
      duration: 0.4,
      loop: false,
      directions: {
        RightArm: vectorFrames([-0.48, 0.18, 0.86]),
        RightForeArm: vectorFrames([-0.04, 0.18, 0.98])
      },
      fingerCurls: { Right: { default: 1.18, Index: 0, Middle: 0, Thumb: 0.25 } }
    },
    openHands: {
      duration: 0.4,
      loop: false,
      fingerCurls: {
        Left: { default: 0, Thumb: 0 },
        Right: { default: 0, Thumb: 0 }
      }
    }
  };
}

function sampleFrames(frames, time) {
  if (!frames || frames.length === 0) return null;
  if (frames.length === 1 || time <= frames[0][0]) return [...frames[0][1]];
  const last = frames[frames.length - 1];
  if (time >= last[0]) return [...last[1]];

  let upper = 1;
  while (upper < frames.length && time > frames[upper][0]) upper += 1;
  const a = frames[upper - 1];
  const b = frames[upper];
  const span = Math.max(0.000001, b[0] - a[0]);
  let alpha = clamp((time - a[0]) / span, 0, 1);
  alpha = alpha * alpha * (3 - 2 * alpha);
  return a[1].map((value, index) => value + (b[1][index] - value) * alpha);
}

function getFingerCurl(values, finger) {
  if (typeof values === "number") return values;
  if (!values) return 0;
  return values[finger] ?? values.default ?? 0;
}

export function createCharacterAnimationSystem(THREE, modelRoot, options = {}) {
  const boneMap = new Map();
  modelRoot.traverse((node) => {
    if (node.isBone) boneMap.set(node.name, node);
  });

  const definitions = new Map(Object.entries(makeBuiltInAnimations()));
  const identity = new THREE.Quaternion();
  const modelWorldQ = new THREE.Quaternion();
  const parentWorldQ = new THREE.Quaternion();
  const inverseQ = new THREE.Quaternion();
  const deltaQ = new THREE.Quaternion();
  const scratchVector = new THREE.Vector3();
  const localDirection = new THREE.Vector3();
  const targetParentDirection = new THREE.Vector3();
  const desiredLocalDirection = new THREE.Vector3();
  const xAxis = new THREE.Vector3(1, 0, 0);
  const yAxis = new THREE.Vector3(0, 1, 0);
  const zAxis = new THREE.Vector3(0, 0, 1);
  const scratchEuler = new THREE.Euler(0, 0, 0, "XYZ");

  let currentAction = null;
  let transition = null;
  let disposed = false;
  const basePose = new Map();

  // Custom gestures are layered after the GLB mixer. Save the unmodified
  // local rotations so they can be restored before the next mixer update.
  function restoreBasePose() {
    for (const [boneName, quaternion] of basePose) {
      const bone = boneMap.get(boneName);
      if (bone) bone.quaternion.copy(quaternion);
    }
    basePose.clear();
  }

  function captureBasePose() {
    basePose.clear();
    for (const [boneName, bone] of boneMap) {
      basePose.set(boneName, bone.quaternion.clone());
    }
  }

  function createAction(name, definition, overrides = {}) {
    return {
      name,
      definition,
      time: 0,
      loop: overrides.loop ?? definition.loop ?? false
    };
  }

  function transitionTo(nextAction, fadeSeconds = 0.2) {
    const from = currentAction ? { ...currentAction } : null;
    currentAction = nextAction;
    const duration = Math.max(0, fadeSeconds);
    transition = duration > 0 ? { from, elapsed: 0, duration } : null;
    options.onChange?.(currentAction?.name || null);
  }

  function play(name, playOptions = {}) {
    const definition = definitions.get(name);
    if (!definition) throw new Error("Unknown character animation: " + name);
    if (playOptions.toggle && currentAction?.name === name) {
      stop(playOptions.fadeSeconds);
      return false;
    }
    transitionTo(createAction(name, definition, playOptions), playOptions.fadeSeconds ?? 0.2);
    return true;
  }

  function stop(fadeSeconds = 0.2) {
    if (!currentAction && !transition) return;
    transitionTo(null, fadeSeconds);
  }

  function register(name, definition) {
    if (!name || typeof name !== "string") throw new TypeError("Animation name must be a non-empty string.");
    if (!definition || !Number.isFinite(definition.duration) || definition.duration <= 0) {
      throw new TypeError("Animation definition requires a positive duration.");
    }

    const normalized = {
      duration: definition.duration,
      loop: Boolean(definition.loop),
      directions: {},
      tracks: {},
      fingerCurls: definition.fingerCurls || {}
    };

    for (const [boneName, frames] of Object.entries(definition.directions || {})) {
      if (!boneMap.has(boneName)) {
        console.warn("Skipping direction track for missing bone: " + boneName);
        continue;
      }
      normalized.directions[boneName] = frames;
    }

    for (const [boneName, frames] of Object.entries(definition.tracks || {})) {
      if (!boneMap.has(boneName)) {
        console.warn("Skipping rotation track for missing bone: " + boneName);
        continue;
      }
      normalized.tracks[boneName] = frames;
    }

    if (
      Object.keys(normalized.directions).length === 0 &&
      Object.keys(normalized.tracks).length === 0 &&
      Object.keys(normalized.fingerCurls).length === 0
    ) {
      throw new Error("Animation " + name + " has no tracks matching this skeleton.");
    }

    definitions.set(name, normalized);
  }

  function advance(action, delta) {
    if (!action) return;
    action.time += delta;
    const duration = action.definition.duration;
    if (action.loop) action.time %= duration;
    else action.time = Math.min(action.time, duration);
  }

  function sampleAction(action) {
    const result = { directions: new Map(), rotations: new Map(), curls: {} };
    if (!action) return result;

    const definition = action.definition;
    const time = action.loop
      ? action.time % definition.duration
      : Math.min(action.time, definition.duration);

    for (const [name, frames] of Object.entries(definition.directions || {})) {
      const value = sampleFrames(frames, time);
      if (value) result.directions.set(name, new THREE.Vector3(...value).normalize());
    }

    for (const [name, frames] of Object.entries(definition.tracks || {})) {
      const value = sampleFrames(frames, time);
      if (value) result.rotations.set(name, value);
    }

    for (const [side, values] of Object.entries(definition.fingerCurls || {})) {
      result.curls[side] = values;
    }
    return result;
  }

  function getChildBone(bone) {
    return bone?.children.find((child) => child.isBone) || null;
  }

  function getCurrentDirectionInModel(boneName) {
    const bone = boneMap.get(boneName);
    const child = getChildBone(bone);
    if (!bone || !child) return null;

    modelRoot.updateMatrixWorld(true);
    const start = bone.getWorldPosition(new THREE.Vector3());
    const end = child.getWorldPosition(new THREE.Vector3());
    const modelQ = modelRoot.getWorldQuaternion(new THREE.Quaternion()).invert();
    return end.sub(start).applyQuaternion(modelQ).normalize();
  }

  // Aim the segment toward a direction in character-local space. This uses
  // the actual child-joint offset from the GLB, not guessed Euler axes.
  function aimBone(boneName, targetModelDirection) {
    const bone = boneMap.get(boneName);
    const child = getChildBone(bone);
    if (!bone || !child || !bone.parent) return;

    modelRoot.updateMatrixWorld(true);
    modelRoot.getWorldQuaternion(modelWorldQ);
    bone.parent.getWorldQuaternion(parentWorldQ);

    targetParentDirection.copy(targetModelDirection).applyQuaternion(modelWorldQ);
    inverseQ.copy(parentWorldQ).invert();
    targetParentDirection.applyQuaternion(inverseQ).normalize();

    const baseQuaternion = bone.quaternion.clone();
    localDirection.copy(child.position).normalize();
    desiredLocalDirection.copy(targetParentDirection)
      .applyQuaternion(inverseQ.copy(baseQuaternion).invert())
      .normalize();

    deltaQ.setFromUnitVectors(localDirection, desiredLocalDirection);
    bone.quaternion.copy(baseQuaternion.multiply(deltaQ)).normalize();
    modelRoot.updateMatrixWorld(true);
  }

  function applyLocalEuler(boneName, values, weight = 1) {
    const bone = boneMap.get(boneName);
    if (!bone || weight <= 0) return;
    scratchEuler.set(values[0] * weight, values[1] * weight, values[2] * weight, "XYZ");
    deltaQ.setFromEuler(scratchEuler);
    bone.quaternion.multiply(deltaQ).normalize();
  }

  function applyFingerCurls(side, values) {
    const sideSign = side === "Right" ? 1 : -1;
    const curlAxis = new THREE.Vector3(0, sideSign, 0);
    const fingers = ["Index", "Middle", "Ring", "Pinky"];

    for (const finger of fingers) {
      const amount = getFingerCurl(values, finger);
      const segments = [
        ["1", 0.58],
        ["2", 0.76],
        ["3", 0.62]
      ];
      for (const [segment, factor] of segments) {
        const bone = boneMap.get(side + "Hand" + finger + segment);
        if (!bone || Math.abs(amount) < 0.0001) continue;
        deltaQ.setFromAxisAngle(curlAxis, amount * factor);
        bone.quaternion.multiply(deltaQ).normalize();
      }
    }

    const thumbAmount = getFingerCurl(values, "Thumb");
    for (const [segment, factor] of [["1", 0.62], ["2", 0.72], ["3", 0.52]]) {
      const bone = boneMap.get(side + "HandThumb" + segment);
      if (!bone || Math.abs(thumbAmount) < 0.0001) continue;
      deltaQ.setFromAxisAngle(curlAxis, thumbAmount * factor);
      bone.quaternion.multiply(deltaQ).normalize();
    }
  }

  function mixRotationTracks(fromSample, toSample, alpha) {
    const names = new Set([...fromSample.rotations.keys(), ...toSample.rotations.keys()]);
    for (const name of names) {
      const from = fromSample.rotations.get(name) || [0, 0, 0];
      const to = toSample.rotations.get(name) || [0, 0, 0];
      const mixed = from.map((value, index) => value + (to[index] - value) * alpha);
      applyLocalEuler(name, mixed, 1);
    }
  }

  function mixDirectionTracks(fromSample, toSample, alpha) {
    const names = new Set([...fromSample.directions.keys(), ...toSample.directions.keys()]);
    const ordered = [...names].sort((a, b) => {
      const depth = (name) => {
        let count = 0;
        let node = boneMap.get(name);
        while (node && node !== modelRoot) {
          count += 1;
          node = node.parent;
        }
        return count;
      };
      return depth(a) - depth(b);
    });

    for (const name of ordered) {
      const base = getCurrentDirectionInModel(name);
      if (!base) continue;
      const from = fromSample.directions.get(name) || base;
      const to = toSample.directions.get(name) || base;
      const target = from.clone().lerp(to, alpha).normalize();
      aimBone(name, target);
    }
  }

  function mixFingerCurls(fromSample, toSample, alpha) {
    for (const side of ["Left", "Right"]) {
      const fromValues = fromSample.curls[side] || {};
      const toValues = toSample.curls[side] || {};
      const fingers = ["default", "Index", "Middle", "Ring", "Pinky", "Thumb"];
      const mixed = {};
      for (const finger of fingers) {
        const a = getFingerCurl(fromValues, finger === "default" ? "default" : finger);
        const b = getFingerCurl(toValues, finger === "default" ? "default" : finger);
        mixed[finger] = a + (b - a) * alpha;
      }
      applyFingerCurls(side, mixed);
    }
  }

  function onKeyDown(event) {
    if (disposed || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    const target = event.target;
    if (target && (target.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(target.tagName))) return;

    if (event.code === "Digit0") {
      event.preventDefault();
      stop(0.22);
      return;
    }

    const animationName = HOTKEYS[event.code];
    if (!animationName) return;
    event.preventDefault();
    play(animationName, { toggle: true, fadeSeconds: 0.22 });
  }

  window.addEventListener("keydown", onKeyDown);

  function update(delta) {
    if (disposed) return;
    // Snapshot the pose written by the GLB mixer before adding custom offsets.
    captureBasePose();
    const step = Math.max(0, Math.min(delta, 0.05));
    advance(currentAction, step);
    if (transition?.from) advance(transition.from, step);

    let fromSample = { directions: new Map(), rotations: new Map(), curls: {} };
    let toSample = sampleAction(currentAction);
    let alpha = 1;

    if (transition) {
      transition.elapsed += step;
      alpha = clamp(transition.elapsed / transition.duration, 0, 1);
      fromSample = sampleAction(transition.from);
      if (alpha >= 1) transition = null;
    }

    mixDirectionTracks(fromSample, toSample, alpha);
    mixRotationTracks(fromSample, toSample, alpha);
    mixFingerCurls(fromSample, toSample, alpha);
  }

  function dispose() {
    if (disposed) return;
    restoreBasePose();
    disposed = true;
    window.removeEventListener("keydown", onKeyDown);
  }

  return {
    update,
    restoreBasePose,
    play,
    setPose: (name, fadeSeconds = 0.22) => play(name, { loop: false, fadeSeconds }),
    stop,
    register,
    list: () => [...definitions.keys()],
    getBoneNames: () => [...boneMap.keys()],
    get activeAnimation() { return currentAction?.name || null; },
    dispose
  };
}