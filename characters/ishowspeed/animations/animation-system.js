const HOTKEYS = {
  Digit1: "wave",
  Digit2: "point",
  Digit3: "fist",
  Digit4: "thumbsUp",
  Digit5: "peace",
  Digit6: "openHands"
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function held(euler, duration = 0.35) {
  return [[0, euler], [duration, euler]];
}

function curlFingers(tracks, side, amount, includeThumb = true) {
  for (const finger of ["Index", "Middle", "Ring", "Pinky"]) {
    tracks[side + "Hand" + finger + "1"] = held([amount, 0, 0]);
    tracks[side + "Hand" + finger + "2"] = held([amount * 0.92, 0, 0]);
    tracks[side + "Hand" + finger + "3"] = held([amount * 0.72, 0, 0]);
  }
  if (includeThumb) {
    tracks[side + "HandThumb1"] = held([amount * 0.55, 0, 0.12]);
    tracks[side + "HandThumb2"] = held([amount * 0.42, 0, 0.08]);
    tracks[side + "HandThumb3"] = held([amount * 0.25, 0, 0.04]);
  }
}

function makeBuiltInAnimations() {
  const waveTracks = {
    RightShoulder: held([0, 0, -0.12]),
    RightArm: [[0, [-0.28, 0, -0.82]], [0.3, [-0.32, 0, -1.02]], [0.8, [-0.28, 0, -0.82]], [1.2, [-0.28, 0, -0.82]]],
    RightForeArm: held([-0.22, 0, -0.42]),
    RightHand: [[0, [0, 0, -0.2]], [0.3, [0, 0, 0.42]], [0.6, [0, 0, -0.2]], [0.9, [0, 0, 0.42]], [1.2, [0, 0, -0.2]]]
  };
  curlFingers(waveTracks, "Right", -0.08);

  const pointTracks = {
    RightShoulder: held([0, 0, -0.08]),
    RightArm: held([-0.12, 0, -0.68]),
    RightForeArm: held([-0.16, 0, -0.12]),
    RightHand: held([0, 0, 0.04]),
    RightHandThumb1: held([0.48, 0, 0.12]),
    RightHandThumb2: held([0.28, 0, 0.08]),
    RightHandIndex1: held([0, 0, 0]),
    RightHandIndex2: held([0, 0, 0]),
    RightHandIndex3: held([0, 0, 0])
  };
  curlFingers(pointTracks, "Right", 0.95, false);
  for (const name of ["RightHandIndex1", "RightHandIndex2", "RightHandIndex3"]) {
    pointTracks[name] = held([0, 0, 0]);
  }

  const fistTracks = {
    LeftArm: held([-0.18, 0, 0.34]),
    LeftForeArm: held([-0.52, 0, 0.08]),
    RightArm: held([-0.18, 0, -0.34]),
    RightForeArm: held([-0.52, 0, -0.08])
  };
  curlFingers(fistTracks, "Left", 1.0);
  curlFingers(fistTracks, "Right", 1.0);

  const thumbsUpTracks = {
    RightShoulder: held([0, 0, -0.08]),
    RightArm: held([-0.18, 0, -0.62]),
    RightForeArm: held([-0.14, 0, -0.16]),
    RightHand: held([0, 0, 0.08]),
    RightHandThumb1: held([-0.9, 0, 0.14]),
    RightHandThumb2: held([-0.65, 0, 0.1]),
    RightHandThumb3: held([-0.28, 0, 0.05])
  };
  curlFingers(thumbsUpTracks, "Right", 1.0, false);

  const peaceTracks = {
    RightShoulder: held([0, 0, -0.08]),
    RightArm: held([-0.16, 0, -0.6]),
    RightForeArm: held([-0.1, 0, -0.14]),
    RightHandThumb1: held([0.55, 0, 0.12]),
    RightHandThumb2: held([0.35, 0, 0.08]),
    RightHandIndex1: held([0, 0, 0]),
    RightHandIndex2: held([0, 0, 0]),
    RightHandIndex3: held([0, 0, 0]),
    RightHandMiddle1: held([0, 0, 0]),
    RightHandMiddle2: held([0, 0, 0]),
    RightHandMiddle3: held([0, 0, 0])
  };
  curlFingers(peaceTracks, "Right", 1.0, false);
  for (const finger of ["Index", "Middle"]) {
    for (const segment of [1, 2, 3]) peaceTracks["RightHand" + finger + segment] = held([0, 0, 0]);
  }

  const openHandsTracks = {};
  for (const side of ["Left", "Right"]) {
    openHandsTracks[side + "Hand"] = held([0, 0, 0]);
    curlFingers(openHandsTracks, side, -0.04);
  }

  return {
    wave: { duration: 1.2, loop: true, tracks: waveTracks },
    point: { duration: 0.35, loop: false, tracks: pointTracks },
    fist: { duration: 0.35, loop: false, tracks: fistTracks },
    thumbsUp: { duration: 0.35, loop: false, tracks: thumbsUpTracks },
    peace: { duration: 0.35, loop: false, tracks: peaceTracks },
    openHands: { duration: 0.35, loop: false, tracks: openHandsTracks }
  };
}

export function createCharacterAnimationSystem(THREE, modelRoot, options = {}) {
  const boneMap = new Map();
  modelRoot.traverse((node) => {
    if (node.isBone) boneMap.set(node.name, node);
  });

  const definitions = new Map(Object.entries(makeBuiltInAnimations()));
  const scratchEuler = new THREE.Euler(0, 0, 0, "XYZ");
  const identity = new THREE.Quaternion();
  const qFrom = new THREE.Quaternion();
  const qTo = new THREE.Quaternion();
  const qOffset = new THREE.Quaternion();
  const qResult = new THREE.Quaternion();

  let currentAction = null;
  let transition = null;
  let disposed = false;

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
    const next = createAction(name, definition, playOptions);
    transitionTo(next, playOptions.fadeSeconds ?? 0.2);
    return true;
  }

  function stop(fadeSeconds = 0.2) {
    if (!currentAction && !transition) return;
    transitionTo(null, fadeSeconds);
  }

  function register(name, definition) {
    if (!name || typeof name !== "string") throw new TypeError("Animation name must be a non-empty string.");
    if (!definition || !Number.isFinite(definition.duration) || definition.duration <= 0 || !definition.tracks) {
      throw new TypeError("Animation definition requires a positive duration and bone tracks.");
    }

    const tracks = {};
    for (const [boneName, frames] of Object.entries(definition.tracks)) {
      if (!boneMap.has(boneName)) {
        console.warn("Skipping custom animation track for missing bone: " + boneName);
        continue;
      }
      if (!Array.isArray(frames) || frames.length === 0) continue;
      let previousTime = -Infinity;
      tracks[boneName] = frames.map((frame) => {
        const [time, rotation] = frame;
        if (!Number.isFinite(time) || time < 0 || time < previousTime || !Array.isArray(rotation) || rotation.length !== 3 || !rotation.every(Number.isFinite)) {
          throw new TypeError("Invalid keyframe for " + name + "." + boneName);
        }
        previousTime = time;
        return [Math.min(time, definition.duration), [...rotation]];
      });
    }

    if (Object.keys(tracks).length === 0) throw new Error("Animation " + name + " has no tracks matching this skeleton.");
    definitions.set(name, { duration: definition.duration, loop: Boolean(definition.loop), tracks });
  }

  function sampleTrack(frames, time, target) {
    if (frames.length === 1 || time <= frames[0][0]) return target.fromArray(frames[0][1]);
    const last = frames[frames.length - 1];
    if (time >= last[0]) return target.fromArray(last[1]);

    let upper = 1;
    while (upper < frames.length && time > frames[upper][0]) upper += 1;
    const a = frames[upper - 1];
    const b = frames[upper];
    const span = Math.max(0.000001, b[0] - a[0]);
    let alpha = clamp((time - a[0]) / span, 0, 1);
    alpha = alpha * alpha * (3 - 2 * alpha);
    return target.set(
      a[1][0] + (b[1][0] - a[1][0]) * alpha,
      a[1][1] + (b[1][1] - a[1][1]) * alpha,
      a[1][2] + (b[1][2] - a[1][2]) * alpha,
      "XYZ"
    );
  }

  function advance(action, delta) {
    if (!action) return;
    action.time += delta;
    const duration = action.definition.duration;
    if (action.loop) action.time %= duration;
    else action.time = Math.min(action.time, duration);
  }

  function applyAction(action, weight, output = new Map()) {
    if (!action || weight <= 0) return output;
    const { duration, tracks } = action.definition;
    const time = action.loop ? action.time % duration : Math.min(action.time, duration);
    for (const [boneName, frames] of Object.entries(tracks)) {
      const bone = boneMap.get(boneName);
      if (!bone) continue;
      sampleTrack(frames, time, scratchEuler);
      const rotation = new THREE.Quaternion().setFromEuler(scratchEuler);
      const existing = output.get(boneName);
      if (existing) existing.slerp(rotation, weight);
      else output.set(boneName, rotation.slerp(identity, 1 - weight));
    }
    return output;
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
    play(animationName, { toggle: true, fadeSeconds: 0.2 });
  }

  window.addEventListener("keydown", onKeyDown);

  function update(delta) {
    if (disposed) return;
    const step = Math.max(0, Math.min(delta, 0.05));
    advance(currentAction, step);

    let pose = new Map();
    if (transition) {
      transition.elapsed += step;
      const alpha = clamp(transition.elapsed / transition.duration, 0, 1);
      if (transition.from) {
        const fromPose = applyAction(transition.from, 1);
        const toPose = applyAction(currentAction, 1);
        const boneNames = new Set([...fromPose.keys(), ...toPose.keys()]);
        for (const name of boneNames) {
          qFrom.copy(fromPose.get(name) || identity);
          qTo.copy(toPose.get(name) || identity);
          pose.set(name, qResult.copy(qFrom).slerp(qTo, alpha).clone());
        }
      } else if (currentAction) {
        pose = applyAction(currentAction, alpha);
      }
      if (alpha >= 1) transition = null;
    } else if (currentAction) {
      pose = applyAction(currentAction, 1);
    }

    // The GLB mixer writes the base locomotion pose first. Apply this system's
    // additive offsets afterwards, using a fresh base quaternion each frame.
    for (const [boneName, offset] of pose) {
      const bone = boneMap.get(boneName);
      if (!bone) continue;
      qOffset.copy(offset);
      bone.quaternion.multiply(qOffset);
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    window.removeEventListener("keydown", onKeyDown);
  }

  return {
    update,
    play,
    setPose: (name, fadeSeconds = 0.2) => play(name, { loop: false, fadeSeconds }),
    stop,
    register,
    list: () => [...definitions.keys()],
    getBoneNames: () => [...boneMap.keys()],
    get activeAnimation() { return currentAction?.name || null; },
    dispose
  };
}