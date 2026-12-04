function createBaseplateTexture(THREE, renderer) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#77796f";
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      ctx.fillStyle = ((x + y) / 64) % 2 === 0 ? "rgba(255,255,255,.025)" : "rgba(0,0,0,.035)";
      ctx.fillRect(x, y, 64, 64);
    }
  }

  for (let i = 0; i < 1100; i += 1) {
    const x = (i * 71) % 256;
    const y = (i * 139) % 256;
    ctx.fillStyle = i % 2 ? "rgba(20,25,24,.08)" : "rgba(255,255,255,.07)";
    ctx.fillRect(x, y, 1 + (i % 2), 1 + (i % 2));
  }

  ctx.strokeStyle = "rgba(36,43,41,.30)";
  ctx.lineWidth = 2;
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(17, 17);
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

export function createBaseplate(THREE, renderer, scene) {
  const foundation = new THREE.Mesh(
    new THREE.BoxGeometry(100, 0.65, 100),
    new THREE.MeshStandardMaterial({ color: 0x5a625c, roughness: 1, flatShading: true })
  );
  foundation.name = "Baseplate_Foundation";
  foundation.position.y = -0.34;
  foundation.receiveShadow = true;
  scene.add(foundation);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    new THREE.MeshStandardMaterial({ map: createBaseplateTexture(THREE, renderer), roughness: 1, flatShading: true })
  );
  ground.name = "Baseplate_Surface";
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.002;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(100, 50, 0x46514c, 0x515b54);
  grid.name = "Baseplate_Grid";
  grid.position.y = 0.012;
  grid.material.transparent = true;
  grid.material.opacity = 0.19;
  scene.add(grid);

  const spawnMarker = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 32),
    new THREE.MeshBasicMaterial({ color: 0xd7e36b, transparent: true, opacity: 0.12, depthWrite: false })
  );
  spawnMarker.name = "Player_Spawn_Marker";
  spawnMarker.rotation.x = -Math.PI / 2;
  spawnMarker.position.set(0, 0.018, 0);
  scene.add(spawnMarker);

  return { foundation, ground, grid, spawnMarker };
}
