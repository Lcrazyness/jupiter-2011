export function createHud() {
  const speedValue = document.getElementById("speed-value");
  const movementMode = document.getElementById("movement-mode");
  const message = document.getElementById("message");
  const lookButton = document.getElementById("mouse-look");
  let messageTimeout = 0;

  function showMessage(text) {
    message.textContent = text;
    message.classList.add("visible");
    window.clearTimeout(messageTimeout);
    messageTimeout = window.setTimeout(() => message.classList.remove("visible"), 1800);
  }
  function bindMouseLook(togglePointerLock) {
    lookButton.addEventListener("click", async () => {
      const locked = await togglePointerLock();
      if (locked) showMessage("Mouse look enabled · press ESC to release");
      else if (document.pointerLockElement !== null) showMessage("Mouse look released");
      else showMessage("Drag the scene to orbit the camera");
    });
    document.addEventListener("pointerlockchange", () => {
      lookButton.textContent = document.pointerLockElement === null ? "Enable mouse look" : "Release mouse look";
    });
  }
  function update(state) {
    speedValue.textContent = String(Math.round(state.speed * 3.6));
    movementMode.textContent = state.mode;
  }
  return { bindMouseLook, update, showMessage };
}
