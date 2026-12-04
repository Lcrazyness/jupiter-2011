export function createIShowSpeedAnimator(model) {
  const { rig, armPivots, legPivots, headPivot } = model;
  function update(delta, elapsed, state) {
    const moving = state.moving;
    const running = state.sprinting;
    const cycle = elapsed * (running ? 12.5 : 9.3);
    const stride = moving ? Math.sin(cycle) : 0;
    rig.position.y = state.grounded ? (moving ? Math.abs(Math.sin(cycle * 2)) * 0.025 : Math.sin(elapsed * 2.1) * 0.006) : 0;
    rig.rotation.z = moving ? Math.sin(cycle) * 0.018 : Math.sin(elapsed * 1.7) * 0.008;
    headPivot.rotation.x = moving ? Math.sin(cycle * 2) * 0.018 : 0;
    headPivot.rotation.y = Math.sin(elapsed * 0.65) * 0.012;
    legPivots[0].rotation.x = moving ? stride * (running ? 0.70 : 0.52) : Math.sin(elapsed * 1.5) * 0.012;
    legPivots[1].rotation.x = moving ? -stride * (running ? 0.70 : 0.52) : -Math.sin(elapsed * 1.5) * 0.012;
    armPivots[0].rotation.x = moving ? -stride * (running ? 0.54 : 0.40) : Math.sin(elapsed * 1.3) * 0.018;
    armPivots[1].rotation.x = moving ? stride * (running ? 0.54 : 0.40) : -Math.sin(elapsed * 1.3) * 0.018;
    armPivots[0].rotation.z = moving ? -0.035 : -0.015;
    armPivots[1].rotation.z = moving ? 0.035 : 0.015;
  }
  return { update };
}
