function makeBaseplateTexture(THREE, renderer) {
  const tile = document.createElement("canvas");
  tile.width = 256;
  tile.height = 256;
  const ctx = tile.getContext("2d");
  ctx.fillStyle = "#77796f";
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      ctx.fillStyle = ((x + y) / 64) % 2 === 0 ? "rgba(255,255,255,.025)" : "rgba(0,0,0,.025)";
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
  for (let x = 0; x <= 256; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
  for (let y = 0; y <= 256; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  const texture = new THREE.CanvasTexture(tile);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(17, 17);
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

function addMesh(THREE, parent, geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addCrate(THREE, scene, x, z, size, color) {
  const crate = new THREE.Group();
  crate.position.set(x, 0, z);
  scene.add(crate);
  addMesh(THREE, crate, new THREE.BoxGeometry(size, size * 0.82, size), new THREE.MeshStandardMaterial({ color, roughness: 0.94, flatShading: true }), 0, size * 0.41, 0);
  addMesh(THREE, crate, new THREE.BoxGeometry(size + 0.025, 0.045, size + 0.025), new THREE.MeshStandardMaterial({ color: 0x282d2b, roughness: 1 }), 0, size * 0.2, 0);
}

function addLightPole(THREE, scene, x, z) {
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x4b514f, roughness: 0.92, flatShading: true });
  addMesh(THREE, scene, new THREE.CylinderGeometry(0.055, 0.075, 4.5, 6), poleMat, x, 2.25, z);
  addMesh(THREE, scene, new THREE.BoxGeometry(0.66, 0.13, 0.24), new THREE.MeshStandardMaterial({ color: 0x757b72, roughness: 0.8 }), x, 4.48, z);
}

export function createWorld(THREE, scene, renderer) {
  scene.add(new THREE.HemisphereLight(0xe3eff0, 0x48483d, 1.8));
  const sun = new THREE.DirectionalLight(0xffedce, 2.5);
  sun.position.set(-18, 28, 13);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -40;
  sun.shadow.camera.right = 40;
  sun.shadow.camera.top = 40;
  sun.shadow.camera.bottom = -40;
  sun.shadow.bias = -0.00025;
  scene.add(sun);

  const baseplate = new THREE.Mesh(new THREE.BoxGeometry(100, 0.65, 100), new THREE.MeshStandardMaterial({ color: 0x5a625c, roughness: 1, flatShading: true }));
  baseplate.position.y = -0.34;
  baseplate.receiveShadow = true;
  scene.add(baseplate);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshStandardMaterial({ map: makeBaseplateTexture(THREE, renderer), roughness: 1, flatShading: true }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.002;
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.GridHelper(100, 50, 0x46514c, 0x515b54);
  grid.position.y = 0.012;
  grid.material.transparent = true;
  grid.material.opacity = 0.19;
  scene.add(grid);

  const spawnMark = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32), new THREE.MeshBasicMaterial({ color: 0xd7e36b, transparent: true, opacity: 0.12, depthWrite: false }));
  spawnMark.rotation.x = -Math.PI / 2;
  spawnMark.position.set(0, 0.018, 0);
  scene.add(spawnMark);

  addCrate(THREE, scene, -11, -8, 1.7, 0x777052);
  addCrate(THREE, scene, -13, -5, 1.25, 0x68684e);
  addCrate(THREE, scene, 12, -10, 1.9, 0x6d654d);
  addCrate(THREE, scene, 14, -7, 1.25, 0x7a7258);
  addCrate(THREE, scene, -12, 13, 2.0, 0x656c65);
  addCrate(THREE, scene, 13, 14, 1.8, 0x656c65);
  addLightPole(THREE, scene, -18, 7);
  addLightPole(THREE, scene, 18, 7);
  addLightPole(THREE, scene, -18, -18);
  addLightPole(THREE, scene, 18, -18);
  return { spawnMark };
}
