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

function createRoundedTorsoGeometry(THREE) {
  const profile = [
    { y: -0.30, x: 0.175, z: 0.13 },
    { y: -0.25, x: 0.205, z: 0.145 },
    { y: -0.14, x: 0.215, z: 0.155 },
    { y: -0.02, x: 0.24, z: 0.17 },
    { y: 0.11, x: 0.275, z: 0.18 },
    { y: 0.21, x: 0.265, z: 0.17 },
    { y: 0.28, x: 0.22, z: 0.145 }
  ];
  const segments = 16;
  const positions = [];
  const uvs = [];
  const indices = [];

  profile.forEach((ring, row) => {
    for (let segment = 0; segment <= segments; segment += 1) {
      const u = segment / segments;
      const angle = u * Math.PI * 2 - Math.PI / 2;
      positions.push(
        Math.cos(angle) * ring.x,
        ring.y,
        Math.sin(angle) * ring.z
      );
      uvs.push(u, row / (profile.length - 1));
    }
  });

  for (let row = 0; row < profile.length - 1; row += 1) {
    for (let segment = 0; segment < segments; segment += 1) {
      const a = row * (segments + 1) + segment;
      const b = a + segments + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function createEggHeadGeometry(THREE) {
  const profile = [
    new THREE.Vector2(0.00, -0.245),
    new THREE.Vector2(0.105, -0.238),
    new THREE.Vector2(0.165, -0.195),
    new THREE.Vector2(0.205, -0.12),
    new THREE.Vector2(0.224, -0.025),
    new THREE.Vector2(0.222, 0.075),
    new THREE.Vector2(0.198, 0.16),
    new THREE.Vector2(0.145, 0.218),
    new THREE.Vector2(0.075, 0.244),
    new THREE.Vector2(0.00, 0.247)
  ];
  const geometry = new THREE.LatheGeometry(profile, 14);
  geometry.scale(1, 1, 0.91);
  return geometry;
}

function addDreadlock(THREE, parent, start, end, radius, material, bend = 0) {
  const a = new THREE.Vector3(...start);
  const c = new THREE.Vector3(...end);
  const mid = a.clone().lerp(c, 0.52);
  mid.x += bend;
  mid.z += bend * 0.22;
  const curve = new THREE.CatmullRomCurve3([a, mid, c]);
  const lock = new THREE.Mesh(new THREE.TubeGeometry(curve, 7, radius, 6, false), material);
  lock.castShadow = true;
  lock.receiveShadow = true;
  parent.add(lock);
  addMesh(THREE, parent, new THREE.SphereGeometry(radius * 0.78, 6, 5), material, end);
}

function buildHair(THREE, head, mats) {
  addMesh(
    THREE,
    head,
    new THREE.SphereGeometry(0.238, 12, 8),
    mats.hair,
    [0, 0.188, -0.008],
    [1.0, 0.46, 0.91]
  );

  for (const side of [-1, 1]) {
    addMesh(
      THREE,
      head,
      new THREE.SphereGeometry(0.18, 9, 6),
      mats.fade,
      [side * 0.205, 0.005, -0.005],
      [0.19, 0.61, 0.88]
    );
  }

  // Dense straight freeform locs begin at the crown and fall across the front hairline.
  const columns = 10;
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const x = -0.19 + col * 0.042 + (row % 2 ? 0.008 : 0);
      const startZ = -0.075 + row * 0.07;
      const endZ = 0.14 + row * 0.033;
      const endY = 0.09 - row * 0.018 - ((col + row) % 3) * 0.006;
      const bend = (col % 2 ? 1 : -1) * 0.0035;
      addDreadlock(
        THREE,
        head,
        [x * 0.83, 0.228 - row * 0.004, startZ],
        [x * 1.03 + bend, endY, endZ],
        0.0185 + ((row + col) % 3) * 0.001,
        mats.hair,
        bend
      );
    }
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i += 1) {
      addDreadlock(
        THREE,
        head,
        [side * (0.16 + i * 0.006), 0.18 - i * 0.007, 0.025 - i * 0.025],
        [side * (0.19 + i * 0.004), -0.04 + (i % 2) * 0.015, 0.105 - i * 0.027],
        0.0185,
        mats.hair,
        side * 0.003
      );
    }
  }

  for (let i = 0; i < 8; i += 1) {
    const x = -0.165 + i * 0.047;
    addDreadlock(
      THREE,
      head,
      [x, 0.205, -0.075],
      [x * 1.03, 0.025 + (i % 3) * 0.01, -0.195],
      0.018,
      mats.hair
    );
  }
}

function buildHead(THREE, head, mats) {
  addMesh(THREE, head, createEggHeadGeometry(THREE), mats.skin);

  for (const side of [-1, 1]) {
    addMesh(
      THREE,
      head,
      new THREE.SphereGeometry(0.047, 8, 6),
      mats.skinLight,
      [side * 0.213, -0.012, 0.006],
      [0.52, 0.77, 0.66]
    );
    addMesh(
      THREE,
      head,
      new THREE.SphereGeometry(0.026, 8, 6),
      mats.eyeWhite,
      [side * 0.085, 0.032, 0.199],
      [1, 0.72, 0.42]
    );
    addMesh(
      THREE,
      head,
      new THREE.SphereGeometry(0.010, 7, 5),
      mats.eyeDark,
      [side * 0.085, 0.031, 0.211],
      [0.9, 0.95, 0.5]
    );
    addMesh(
      THREE,
      head,
      new THREE.BoxGeometry(0.062, 0.009, 0.008),
      mats.hair,
      [side * 0.085, 0.072, 0.201]
    );
  }

  addMesh(
    THREE,
    head,
    new THREE.SphereGeometry(0.027, 8, 6),
    mats.skinLight,
    [0, -0.022, 0.225],
    [0.72, 0.82, 0.8]
  );

  // No beard or jaw stubble. Only a faint, nearly transparent mustache.
  addMesh(
    THREE,
    head,
    new THREE.SphereGeometry(0.018, 7, 5),
    mats.mustache,
    [-0.021, -0.079, 0.211],
    [1.35, 0.42, 0.26]
  );
  addMesh(
    THREE,
    head,
    new THREE.SphereGeometry(0.018, 7, 5),
    mats.mustache,
    [0.021, -0.079, 0.211],
    [1.35, 0.42, 0.26]
  );
  addMesh(
    THREE,
    head,
    new THREE.BoxGeometry(0.052, 0.006, 0.007),
    mats.mouth,
    [0, -0.132, 0.206]
  );

  buildHair(THREE, head, mats);
}

function buildHands(THREE, wrist, mats, side) {
  addMesh(
    THREE,
    wrist,
    new THREE.SphereGeometry(0.067, 9, 7),
    mats.skin,
    [0, -0.035, 0.012],
    [0.83, 0.94, 0.62]
  );

  for (let finger = 0; finger < 4; finger += 1) {
    const x = (finger - 1.5) * 0.025;
    addMesh(
      THREE,
      wrist,
      new THREE.CapsuleGeometry(0.0105, 0.045, 3, 6),
      mats.skin,
      [x, -0.105, 0.022],
      [1, 1, 0.85]
    );
  }

  addMesh(
    THREE,
    wrist,
    new THREE.CapsuleGeometry(0.011, 0.043, 3, 6),
    mats.skin,
    [side * 0.057, -0.062, 0.026],
    [1, 1, 0.9]
  );
}

function buildShoes(THREE, ankle, mats) {
  addMesh(
    THREE,
    ankle,
    new THREE.SphereGeometry(0.115, 10, 7),
    mats.shoeSole,
    [0, -0.06, 0.085],
    [0.98, 0.48, 1.55]
  );
  addMesh(
    THREE,
    ankle,
    new THREE.SphereGeometry(0.109, 10, 7),
    mats.shoes,
    [0, -0.012, 0.078],
    [0.96, 0.72, 1.48]
  );
}

export function buildIShowSpeedModel(THREE, renderer) {
  const mats = createCharacterMaterials(THREE, renderer);
  const { root, bones } = createCharacterRig(THREE);
  root.name = "IShowSpeed_3D_Character";

  // Rounded, tapered torso: wider at the chest and narrower at the waist.
  addMesh(THREE, bones.chest, createRoundedTorsoGeometry(THREE), mats.shirt);
  addMesh(
    THREE,
    bones.chest,
    new THREE.SphereGeometry(0.205, 10, 7),
    mats.pants,
    [0, -0.315, 0],
    [1.02, 0.48, 0.76]
  );
  addMesh(
    THREE,
    bones.chest,
    new THREE.CylinderGeometry(0.19, 0.19, 0.018, 16),
    mats.shirtTrim,
    [0, -0.275, 0],
    [1, 1, 0.76]
  );

  addMesh(
    THREE,
    bones.neck,
    new THREE.CapsuleGeometry(0.066, 0.075, 4, 8),
    mats.skin,
    [0, -0.035, 0]
  );

  for (let i = 0; i < 2; i += 1) {
    const side = i === 0 ? -1 : 1;
    const shoulder = bones.shoulders[i];
    const elbow = bones.elbows[i];
    const wrist = bones.wrists[i];

    // Rounded sleeves, tapered forearms, and individually modeled hands.
    addMesh(
      THREE,
      shoulder,
      new THREE.CapsuleGeometry(0.082, 0.16, 4, 8),
      mats.shirtFabric,
      [0, -0.13, 0]
    );
    addMesh(
      THREE,
      elbow,
      new THREE.CapsuleGeometry(0.061, 0.19, 4, 8),
      mats.skin,
      [0, -0.14, 0]
    );
    buildHands(THREE, wrist, mats, side);
  }

  for (let i = 0; i < 2; i += 1) {
    const thigh = bones.thighs[i];
    const knee = bones.knees[i];
    const ankle = bones.ankles[i];

    addMesh(
      THREE,
      thigh,
      new THREE.CapsuleGeometry(0.105, 0.16, 4, 8),
      mats.pants,
      [0, -0.17, 0]
    );
    addMesh(
      THREE,
      knee,
      new THREE.CapsuleGeometry(0.082, 0.16, 4, 8),
      mats.pants,
      [0, -0.16, 0]
    );
    buildShoes(THREE, ankle, mats);
  }

  buildHead(THREE, bones.head, mats);
  return { group: root, bones, materials: mats };
}
