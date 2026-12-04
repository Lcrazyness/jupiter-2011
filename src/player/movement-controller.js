export function createMovementController(THREE, player) {
  const keys = Object.create(null);
  const velocity = new THREE.Vector3();
  let verticalVelocity = 0;
  let grounded = true;

  function onKeyDown(event) {
    if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) event.preventDefault();
    keys[event.code] = true;
    if (event.code === "Space" && grounded && !event.repeat) {
      verticalVelocity = 6.2;
      grounded = false;
    }
  }
  function onKeyUp(event) { keys[event.code] = false; }
  function onBlur() { for (const key of Object.keys(keys)) keys[key] = false; }

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);

  function update(delta, cameraYaw) {
    const forwardInput = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    const sideInput = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
    const inputLength = Math.hypot(forwardInput, sideInput);
    const forward = new THREE.Vector3(Math.sin(cameraYaw), 0, Math.cos(cameraYaw));
    const right = new THREE.Vector3(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));
    const direction = new THREE.Vector3();
    if (inputLength > 0) {
      direction.addScaledVector(forward, forwardInput);
      direction.addScaledVector(right, sideInput);
      direction.normalize();
    }

    const sprinting = Boolean(keys.ShiftLeft || keys.ShiftRight);
    const desiredVelocity = direction.multiplyScalar(sprinting ? 5.35 : 3.05);
    velocity.lerp(desiredVelocity, 1 - Math.exp(-(inputLength > 0 ? 11 : 8) * delta));
    player.position.x = THREE.MathUtils.clamp(player.position.x + velocity.x * delta, -47, 47);
    player.position.z = THREE.MathUtils.clamp(player.position.z + velocity.z * delta, -47, 47);

    if (inputLength > 0.01) {
      const rotation = Math.atan2(velocity.x, velocity.z);
      const difference = Math.atan2(Math.sin(rotation - player.rotation.y), Math.cos(rotation - player.rotation.y));
      player.rotation.y += difference * (1 - Math.exp(-12 * delta));
    }

    verticalVelocity -= 17.5 * delta;
    player.position.y += verticalVelocity * delta;
    if (player.position.y <= 0) {
      player.position.y = 0;
      verticalVelocity = 0;
      grounded = true;
    }

    const speed = Math.hypot(velocity.x, velocity.z);
    const moving = speed > 0.22;
    return { speed, moving, sprinting: moving && sprinting, grounded, airborne: !grounded, mode: !grounded ? "AIRBORNE" : moving ? (sprinting ? "SPRINT" : "WALK") : "IDLE" };
  }

  function dispose() {
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", onBlur);
  }
  return { update, dispose };
}
