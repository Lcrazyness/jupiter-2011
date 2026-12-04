import { createCharacterMaterials } from "../materials/index.js";
import { createCharacterRig } from "../rig/create-rig.js";

function addMesh(THREE, parent, geometry, material, position = [0, 0, 0], scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addDreadlock(THREE, parent, start, end, radius, material, bend = 0) {
  const a = new THREE.Vector3(...start);
  const c = new THREE.Vector3(...end);
  const mid = a.clone().lerp(c, 0.52);
  mid.x += bend;
  mid.z += bend * 0.22;
  const curve = new THREE.CatmullRomCurve3([a, mid, c]);
  const lock = new THREE.Mesh(new THREE.TubeGeometry(curve, 6, radius, 5, false), material);
  lock.castShadow = true;
  lock.receiveShadow = true;
  parent.add(lock);
  addMesh(THREE, parent, new THREE.SphereGeometry(radius * 0.8, 5, 4), material, end);
}

function buildHair(THREE, head, mats) {
  addMesh(THREE, head, new THREE.SphereGeometry(0.245, 10, 7), mats.hair, [0, 0.185, -0.005], [1.03, 0.47, 0.98]);

  for (const side of [-1, 1]) {
    addMesh(THREE, head, new THREE.SphereGeometry(0.19, 8, 6), mats.fade, [side * 0.235, 0.015, -0.005], [0.22, 0.67, 0.94]);
  }

  // Dense, mostly straight black freeform locs grow from the crown and fall forward.
  const columns = 9;
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const x = -0.19 + col * 0.0475 + (row % 2 ? 0.008 : 0);
      const startZ = -0.075 + row * 0.083;
      const endZ = 0.145 + row * 0.038;
      const endY = 0.10 - row * 0.018 - ((col + row) % 3) * 0.007;
      const bend = (col % 2 ? 1 : -1) * 0.004;
      addDreadlock(
        THREE,
        head,
        [x * 0.84, 0.235 - row * 0.006, startZ],
        [x * 1.03 + bend, endY, endZ],
        0.0205 + ((row + col) % 3) * 0.001,
        mats.hair,
        bend
      );
    }
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i += 1) {
      const xStart = side * (0.16 + i * 0.008);
      const xEnd = side * (0.205 + i * 0.004);
      addDreadlock(
        THREE,
        head,
        [xStart, 0.19 - i * 0.008, 0.015 - i * 0.025],
        [xEnd, -0.045 + (i % 2) * 0.018, 0.105 - i * 0.028],
        0.020,
        mats.hair,
        side * 0.004
      );
    }
  }

  for (let i = 0; i < 8; i += 1) {
    const x = -0.17 + i * 0.048;
    addDreadlock(
      THREE,
      head,
      [x, 0.215, -0.075],
      [x * 1.04, 0.025 + (i % 3) * 0.012, -0.205],
      0.0195,
      mats.hair
    );
  }
}

function buildHead(THREE, head, mats) {
  addMesh(THREE, head, new THREE.SphereGeometry(0.27, 12, 9), mats.skin, [0, 0, 0], [0.94, 1.08, 0.88]);

  for (const side of [-1, 1]) {
    addMesh(THREE, head, new THREE.SphereGeometry(0.052, 7, 5), mats.skinLight, [side * 0.25, -0.015, 0.01], [0.52, 0.82, 0.72]);
    addMesh(THREE, head, new THREE.SphereGeometry(0.030, 8, 6), mats.eyeWhite, [side * 0.087, 0.033, 0.219], [1, 0.72, 0.42]);
    addMesh(THREE, head, new THREE.SphereGeometry(0.012, 7, 5), mats.eyeDark, [side * 0.087, 0.032, 0.232], [0.9, 0.95, 0.5]);
    addMesh(THREE, head, new THREE.BoxGeometry(0.066, 0.012, 0.012), mats.hair, [side * 0.087, 0.077, 0.222]);
  }

  addMesh(THREE, head, new THREE.SphereGeometry(0.032, 7, 5), mats.skinLight, [0, -0.025, 0.244], [0.78, 0.88, 0.72]);

  // No beard or jaw stubble. Only a faint, nearly transparent mustache.
  addMesh(THREE, head, new THREE.SphereGeometry(0.021, 7, 5), mats.mustache, [-0.023, -0.083, 0.229], [1.35, 0.42, 0.26]);
  addMesh(THREE, head, new THREE.SphereGeometry(0.021, 7, 5), mats.mustache, [0.023, -0.083, 0.229], [1.35, 0.42, 0.26]);
  addMesh(THREE, head, new THREE.BoxGeometry(0.058, 0.006, 0.008), mats.mouth, [0, -0.137, 0.224]);

  buildHair(THREE, head, mats);
}

export function buildIShowSpeedModel(THREE, renderer) {
  const mats = createCharacterMaterials(THREE, renderer);
  const { root, bones } = createCharacterRig(THREE);
  root.name = "IShowSpeed_3D_Character";

  addMesh(THREE, bones.hips, new THREE.BoxGeometry(0.46, 0.22, 0.34), mats.pants, [0, -0.02, 0]);
  addMesh(THREE, bones.chest, new THREE.BoxGeometry(0.59, 0.61, 0.34), mats.shirt, [0, 0.01, 0]);
  addMesh(THREE, bones.chest, new THREE.BoxGeometry(0.39, 0.035, 0.018), mats.shirtTrim, [0, -0.12, 0.178]);
  addMesh(THREE, bones.neck, new THREE.CylinderGeometry(0.085, 0.09, 0.13, 7), mats.skin, [0, -0.035, 0]);

  for (let i = 0; i < 2; i += 1) {
    const side = i === 0 ? -1 : 1;
    const shoulder = bones.shoulders[i];
    const elbow = bones.elbows[i];
    const wrist = bones.wrists[i];

    addMesh(THREE, shoulder, new THREE.CylinderGeometry(0.091, 0.082, 0.27, 7), mats.shirt, [0, -0.13, 0]);
    addMesh(THREE, elbow, new THREE.CylinderGeometry(0.073, 0.062, 0.28, 7), mats.skin, [0, -0.14, 0]);
    addMesh(THREE, wrist, new THREE.SphereGeometry(0.065, 7, 5), mats.skinLight, [0, -0.025, 0.012], [0.88, 0.82, 0.82]);
    addMesh(THREE, wrist, new THREE.BoxGeometry(0.045, 0.07, 0.045), mats.skin, [side * 0.018, -0.06, 0.032]);
  }

  for (let i = 0; i < 2; i += 1) {
    const thigh = bones.thighs[i];
    const knee = bones.knees[i];
    const ankle = bones.ankles[i];

    addMesh(THREE, thigh, new THREE.CylinderGeometry(0.113, 0.096, 0.35, 7), mats.pants, [0, -0.17, 0]);
    addMesh(THREE, knee, new THREE.CylinderGeometry(0.093, 0.078, 0.33, 7), mats.pants, [0, -0.16, 0]);
    addMesh(THREE, ankle, new THREE.BoxGeometry(0.22, 0.14, 0.35), mats.shoes, [0, -0.02, 0.075]);
    addMesh(THREE, ankle, new THREE.BoxGeometry(0.225, 0.035, 0.36), mats.shoeSole, [0, -0.09, 0.075]);
  }

  buildHead(THREE, bones.head, mats);

  return { group: root, bones, materials: mats };
}
