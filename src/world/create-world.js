import { createBaseplate } from "./create-baseplate.js";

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
  crate.name = "Playground_Crate";
  crate.position.set(x, 0, z);
  scene.add(crate);
  addMesh(
    THREE,
    crate,
    new THREE.BoxGeometry(size, size * 0.82, size),
    new THREE.MeshStandardMaterial({ color, roughness: 0.94, flatShading: true }),
    0,
    size * 0.41,
    0
  );
  addMesh(
    THREE,
    crate,
    new THREE.BoxGeometry(size + 0.025, 0.045, size + 0.025),
    new THREE.MeshStandardMaterial({ color: 0x282d2b, roughness: 1 }),
    0,
    size * 0.2,
    0
  );
}

function addLightPole(THREE, scene, x, z) {
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x4b514f, roughness: 0.92, flatShading: true });
  addMesh(THREE, scene, new THREE.CylinderGeometry(0.055, 0.075, 4.5, 6), poleMat, x, 2.25, z);
  addMesh(
    THREE,
    scene,
    new THREE.BoxGeometry(0.66, 0.13, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x757b72, roughness: 0.8 }),
    x,
    4.48,
    z
  );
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

  const baseplate = createBaseplate(THREE, renderer, scene);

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

  return { baseplate, spawnMark: baseplate.spawnMarker };
}
