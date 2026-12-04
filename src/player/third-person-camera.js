export function createThirdPersonCamera(THREE, camera, canvas, target) {
  let yaw = Math.PI;
  let pitch = 0.26;
  let distance = 5.8;
  let dragging = false;
  let previousX = 0;
  let previousY = 0;

  function onPointerDown(event) {
    if (event.button !== 0 || document.pointerLockElement === canvas) return;
    dragging = true;
    previousX = event.clientX;
    previousY = event.clientY;
    canvas.classList.add("dragging");
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  }
  function onPointerMove(event) {
    if (document.pointerLockElement === canvas) {
      yaw -= event.movementX * 0.0028;
      pitch = THREE.MathUtils.clamp(pitch + event.movementY * 0.0019, 0.08, 0.92);
    } else if (dragging) {
      const dx = event.clientX - previousX;
      const dy = event.clientY - previousY;
      previousX = event.clientX;
      previousY = event.clientY;
      yaw -= dx * 0.006;
      pitch = THREE.MathUtils.clamp(pitch + dy * 0.004, 0.08, 0.92);
    }
  }
  function stopDragging() { dragging = false; canvas.classList.remove("dragging"); }
  function onWheel(event) {
    event.preventDefault();
    distance = THREE.MathUtils.clamp(distance + Math.sign(event.deltaY) * 0.55, 3.1, 10);
  }
  function onContextMenu(event) { event.preventDefault(); }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", stopDragging);
  canvas.addEventListener("pointercancel", stopDragging);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("contextmenu", onContextMenu);

  async function togglePointerLock() {
    if (document.pointerLockElement === canvas) {
      document.exitPointerLock();
      return false;
    }
    try {
      await canvas.requestPointerLock();
      return true;
    } catch {
      return false;
    }
  }
  function update(delta) {
    const horizontal = Math.cos(pitch) * distance;
    const focus = new THREE.Vector3(target.position.x, target.position.y + 1.18, target.position.z);
    const desired = new THREE.Vector3(
      focus.x - Math.sin(yaw) * horizontal,
      focus.y + Math.sin(pitch) * distance,
      focus.z - Math.cos(yaw) * horizontal
    );
    camera.position.lerp(desired, 1 - Math.exp(-delta * 8));
    camera.lookAt(focus);
  }
  function onPointerLockChange() { if (document.pointerLockElement !== canvas) stopDragging(); }
  document.addEventListener("pointerlockchange", onPointerLockChange);

  function dispose() {
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", stopDragging);
    canvas.removeEventListener("pointercancel", stopDragging);
    canvas.removeEventListener("wheel", onWheel);
    canvas.removeEventListener("contextmenu", onContextMenu);
    document.removeEventListener("pointerlockchange", onPointerLockChange);
  }
  return { get yaw() { return yaw; }, update, togglePointerLock, dispose };
}
