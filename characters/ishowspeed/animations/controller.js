export function createIShowSpeedAnimator(model) {
  const { bones } = model;

  function update(delta, elapsed, state) {
    const moving = state.moving;
    const sprinting = state.sprinting;
    const airborne = state.airborne;
    const cycle = elapsed * (sprinting ? 13 : 9.5);
    const stride = moving && !airborne ? Math.sin(cycle) : 0;
    const blend = 1 - Math.exp(-delta * 12);

    const legSwing = sprinting ? 0.68 : 0.48;
    bones.thighs[0].rotation.x += (stride * legSwing - bones.thighs[0].rotation.x) * blend;
    bones.thighs[1].rotation.x += (-stride * legSwing - bones.thighs[1].rotation.x) * blend;
    bones.knees[0].rotation.x += ((moving ? Math.max(0, -stride) * 0.48 : 0) - bones.knees[0].rotation.x) * blend;
    bones.knees[1].rotation.x += ((moving ? Math.max(0, stride) * 0.48 : 0) - bones.knees[1].rotation.x) * blend;
    bones.ankles[0].rotation.x += ((moving ? -stride * 0.12 : 0) - bones.ankles[0].rotation.x) * blend;
    bones.ankles[1].rotation.x += ((moving ? stride * 0.12 : 0) - bones.ankles[1].rotation.x) * blend;

    const armSwing = sprinting ? 0.54 : 0.37;
    bones.shoulders[0].rotation.x += (-stride * armSwing - bones.shoulders[0].rotation.x) * blend;
    bones.shoulders[1].rotation.x += (stride * armSwing - bones.shoulders[1].rotation.x) * blend;
    bones.elbows[0].rotation.x += ((sprinting ? -0.34 : -0.12) * (moving ? 1 : 0) - bones.elbows[0].rotation.x) * blend;
    bones.elbows[1].rotation.x += ((sprinting ? -0.34 : -0.12) * (moving ? 1 : 0) - bones.elbows[1].rotation.x) * blend;
    bones.wrists[0].rotation.x += (-0.035 - bones.wrists[0].rotation.x) * blend;
    bones.wrists[1].rotation.x += (-0.035 - bones.wrists[1].rotation.x) * blend;

    const bob = !airborne && moving ? Math.abs(Math.sin(cycle * 2)) * 0.022 : !airborne ? Math.sin(elapsed * 2) * 0.004 : 0;
    model.group.position.y += (bob - model.group.position.y) * blend;
    bones.hips.rotation.z += ((moving ? Math.sin(cycle) * 0.025 : Math.sin(elapsed * 1.4) * 0.006) - bones.hips.rotation.z) * blend;
    bones.spine.rotation.z += ((moving ? -Math.sin(cycle) * 0.018 : 0) - bones.spine.rotation.z) * blend;
    bones.chest.rotation.x += ((moving ? -0.025 : Math.sin(elapsed * 1.6) * 0.008) - bones.chest.rotation.x) * blend;
    bones.head.rotation.x += ((airborne ? -0.05 : moving ? Math.sin(cycle * 2) * 0.012 : 0) - bones.head.rotation.x) * blend;
    bones.head.rotation.y += ((Math.sin(elapsed * 0.45) * 0.008) - bones.head.rotation.y) * blend;
  }

  return { update };
}
