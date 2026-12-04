import { createCharacterMaterials } from "./materials.js";

function addMesh(THREE, parent, geometry, material, position, scale) {
  const mesh = new THREE.Mesh(geometry, material);
  if (position) mesh.position.set(position.x || 0, position.y || 0, position.z || 0);
  if (scale) mesh.scale.set(scale.x || 1, scale.y || 1, scale.z || 1);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addDreadlock(THREE, parent, start, end, radius, material, variation = 0) {
  const top = new THREE.Vector3(start.x, start.y, start.z);
  const bottom = new THREE.Vector3(end.x, end.y, end.z);
  const mid = top.clone().lerp(bottom, 0.52);
  mid.x += variation;
  mid.z += variation * 0.32;
  const curve = new THREE.CatmullRomCurve3([top, mid, bottom]);
  const lock = new THREE.Mesh(new THREE.TubeGeometry(curve, 5, radius, 5, false), material);
  lock.castShadow = true;
  lock.receiveShadow = true;
  parent.add(lock);
  addMesh(THREE, parent, new THREE.SphereGeometry(radius * 0.78, 5, 4), material, end);
}

function buildHair(THREE, head, mats) {
  addMesh(THREE, head, new THREE.SphereGeometry(0.245, 10, 7), mats.hair, { x: 0, y: 0.19, z: -0.005 }, { x: 1.02, y: 0.5, z: 0.99 });
  addMesh(THREE, head, new THREE.SphereGeometry(0.19, 10, 7), mats.fade, { x: -0.215, y: 0.065, z: -0.005 }, { x: 0.20, y: 0.62, z: 0.80 });
  addMesh(THREE, head, new THREE.SphereGeometry(0.19, 10, 7), mats.fade, { x: 0.215, y: 0.065, z: -0.005 }, { x: 0.20, y: 0.62, z: 0.80 });

  // Dense, straight freeform locs grow from the crown and hang over the forehead.
  const columns = [-0.205, -0.155, -0.105, -0.052, 0, 0.052, 0.105, 0.155, 0.205];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < columns.length; col += 1) {
      const x = columns[col] + (row % 2 ? 0.009 : -0.004);
      const startZ = -0.075 + row * 0.071;
      const endZ = 0.105 + row * 0.036;
      const endY = 0.075 - row * 0.036 - ((col + row) % 3) * 0.009;
      const bend = (col % 2 === 0 ? -1 : 1) * 0.006;
      addDreadlock(THREE, head,
        { x: x * 0.80, y: 0.228 - row * 0.006, z: startZ },
        { x: x * 1.03 + bend, y: endY, z: endZ },
        0.0215 + ((col + row) % 3) * 0.0015,
        (col + row) % 7 === 0 ? mats.hairHighlight : mats.hair,
        bend);
    }
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i += 1) {
      addDreadlock(THREE, head,
        { x: side * (0.16 + i * 0.008), y: 0.19 - i * 0.012, z: 0.015 - i * 0.035 },
        { x: side * (0.21 + i * 0.003), y: -0.025 + i * 0.018, z: 0.075 - i * 0.038 },
        0.022, mats.hair, side * 0.004);
    }
  }

  for (let i = 0; i < 9; i += 1) {
    const x = -0.19 + i * 0.0475;
    addDreadlock(THREE, head,
      { x, y: 0.224, z: -0.07 },
      { x: x * 1.04, y: 0.035 + (i % 3) * 0.012, z: -0.225 },
      0.023, mats.hair);
  }
}

export function buildIShowSpeedModel(THREE, renderer) {
  const mats = createCharacterMaterials(THREE, renderer);
  const group = new THREE.Group();
  group.name = "IShowSpeed_Player";
  const rig = new THREE.Group();
  rig.name = "Character_Rig";
  group.add(rig);

  addMesh(THREE, rig, new THREE.BoxGeometry(0.43, 0.25, 0.31), mats.pants, { x: 0, y: 0.81, z: 0 });
  addMesh(THREE, rig, new THREE.BoxGeometry(0.59, 0.62, 0.34), mats.shirt, { x: 0, y: 1.22, z: 0 });
  addMesh(THREE, rig, new THREE.CylinderGeometry(0.105, 0.105, 0.09, 8), mats.skin, { x: 0, y: 1.56, z: 0 });
  addMesh(THREE, rig, new THREE.BoxGeometry(0.44, 0.035, 0.012), mats.shirtDetail, { x: 0, y: 1.34, z: 0.177 }).castShadow = false;

  const armPivots = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.name = side < 0 ? "Left_Arm_Joint" : "Right_Arm_Joint";
    pivot.position.set(side * 0.36, 1.43, 0);
    rig.add(pivot);
    armPivots.push(pivot);
    addMesh(THREE, pivot, new THREE.CylinderGeometry(0.095, 0.082, 0.26, 7, 1), mats.shirt, { x: 0, y: -0.13, z: 0 });
    addMesh(THREE, pivot, new THREE.CylinderGeometry(0.071, 0.058, 0.28, 7, 1), mats.skin, { x: 0, y: -0.39, z: 0 });
    addMesh(THREE, pivot, new THREE.SphereGeometry(0.069, 7, 5), mats.skinLight, { x: 0, y: -0.55, z: 0.015 }, { x: 0.85, y: 0.78, z: 0.8 });
  }

  const legPivots = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.name = side < 0 ? "Left_Leg_Joint" : "Right_Leg_Joint";
    pivot.position.set(side * 0.15, 0.76, 0);
    rig.add(pivot);
    legPivots.push(pivot);
    addMesh(THREE, pivot, new THREE.CylinderGeometry(0.115, 0.093, 0.34, 7, 1), mats.pants, { x: 0, y: -0.17, z: 0 });
    addMesh(THREE, pivot, new THREE.CylinderGeometry(0.09, 0.075, 0.32, 7, 1), mats.pants, { x: 0, y: -0.48, z: 0 });
    addMesh(THREE, pivot, new THREE.BoxGeometry(0.22, 0.145, 0.34), mats.shoes, { x: 0, y: -0.65, z: 0.085 });
    addMesh(THREE, pivot, new THREE.BoxGeometry(0.223, 0.035, 0.345), mats.shoeSole, { x: 0, y: -0.725, z: 0.085 });
  }

  const headPivot = new THREE.Group();
  headPivot.name = "Head_Joint";
  headPivot.position.set(0, 1.76, 0);
  rig.add(headPivot);
  addMesh(THREE, headPivot, new THREE.SphereGeometry(0.27, 12, 9), mats.skin, { x: 0, y: 0, z: 0 }, { x: 0.94, y: 1.08, z: 0.88 });
  addMesh(THREE, headPivot, new THREE.SphereGeometry(0.064, 8, 6), mats.skinLight, { x: -0.25, y: -0.015, z: 0.015 }, { x: 0.53, y: 0.8, z: 0.72 });
  addMesh(THREE, headPivot, new THREE.SphereGeometry(0.064, 8, 6), mats.skinLight, { x: 0.25, y: -0.015, z: 0.015 }, { x: 0.53, y: 0.8, z: 0.72 });

  for (const side of [-1, 1]) {
    addMesh(THREE, headPivot, new THREE.SphereGeometry(0.036, 8, 6), mats.eyeWhite, { x: side * 0.088, y: 0.035, z: 0.214 }, { x: 1, y: 0.68, z: 0.32 });
    addMesh(THREE, headPivot, new THREE.SphereGeometry(0.014, 7, 5), mats.eyeDark, { x: side * 0.088, y: 0.034, z: 0.225 }, { x: 0.86, y: 0.95, z: 0.35 });
    addMesh(THREE, headPivot, new THREE.BoxGeometry(0.072, 0.012, 0.01), mats.hair, { x: side * 0.088, y: 0.084, z: 0.215 });
  }
  addMesh(THREE, headPivot, new THREE.DodecahedronGeometry(0.042, 0), mats.skinLight, { x: 0, y: -0.02, z: 0.237 }, { x: 0.72, y: 0.82, z: 0.75 });

  // No beard or jaw stubble. The mustache is deliberately very faint.
  addMesh(THREE, headPivot, new THREE.SphereGeometry(0.026, 7, 5), mats.mustache, { x: -0.025, y: -0.084, z: 0.225 }, { x: 1.25, y: 0.38, z: 0.22 });
  addMesh(THREE, headPivot, new THREE.SphereGeometry(0.026, 7, 5), mats.mustache, { x: 0.025, y: -0.084, z: 0.225 }, { x: 1.25, y: 0.38, z: 0.22 });
  addMesh(THREE, headPivot, new THREE.BoxGeometry(0.062, 0.007, 0.007), mats.mouth, { x: 0, y: -0.136, z: 0.219 });

  buildHair(THREE, headPivot, mats);
  return { group, rig, armPivots, legPivots, headPivot };
}
