import { createCharacterMaterials } from "../materials/index.js";
import { createCharacterRig } from "../rig/create-rig.js";

const FRONT_START = -Math.PI / 2;
const BACK_START = Math.PI / 2;
const HALF_TURN = Math.PI;
const FACE_HALF = Math.PI / 2;

function addMesh(THREE, parent, geometry, material, position = [0, 0, 0], scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function latheSector(THREE, profile, start, length, segments = 28, depthScale = 0.86) {
  const points = profile.map(([radius, y]) => new THREE.Vector2(radius, y));
  const geometry = new THREE.LatheGeometry(points, segments, start, length);
  geometry.scale(1, 1, depthScale);
  geometry.computeVertexNormals();
  return geometry;
}

function roundedProfile(rows) {
  return rows.map(([radius, y]) => [radius, y]);
}

function createHeadProfile() {
  return roundedProfile([
    [0.038, -0.286],
    [0.095, -0.274],
    [0.151, -0.225],
    [0.192, -0.151],
    [0.216, -0.060],
    [0.222, 0.035],
    [0.210, 0.126],
    [0.170, 0.203],
    [0.112, 0.252],
    [0.055, 0.271],
    [0.0, 0.274]
  ]);
}

function addDreadlock(THREE, parent, start, control, end, radius, material, name) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(...start),
    new THREE.Vector3(...control),
    new THREE.Vector3(...end)
  ]);
  const geometry = new THREE.TubeGeometry(curve, 8, radius, 6, false);
  const lock = addMesh(THREE, parent, geometry, material);
  lock.name = name;
  addMesh(THREE, parent, new THREE.SphereGeometry(radius * 0.82, 6, 5), material, end);
}

function buildHair(THREE, head, mats) {
  const cap = addMesh(
    THREE,
    head,
    new THREE.SphereGeometry(0.226, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    mats.scalp,
    [0, 0.11, -0.004],
    [1.0, 0.88, 0.94]
  );
  cap.name = "Black_Dreadlock_Cap";

  for (const side of [-1, 1]) {
    const fade = addMesh(
      THREE,
      head,
      new THREE.SphereGeometry(0.174, 12, 8),
      mats.fade,
      [side * 0.195, 0.01, -0.005],
      [0.15, 0.55, 0.80]
    );
    fade.name = side < 0 ? "Left_Short_Fade" : "Right_Short_Fade";
  }

  const columns = 13;
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < columns; col += 1) {
      const x = -0.176 + col * 0.0293;
      const z = -0.060 + row * 0.070;
      const length = 0.145 + ((col + row * 2) % 4) * 0.012;
      const endY = 0.115 - length;
      const endZ = 0.155 + row * 0.009;
      addDreadlock(
        THREE,
        head,
        [x * 0.82, 0.237 - row * 0.005, z],
        [x * 0.95, endY + 0.052, z + 0.105],
        [x * 1.02, endY, endZ],
        0.0105 + ((col + row) % 3) * 0.001,
        mats.dreadlocks,
        "Front_Freeform_Dreadlock"
      );
    }
  }

  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i += 1) {
      const x = side * (0.15 + i * 0.009);
      addDreadlock(
        THREE,
        head,
        [x, 0.16 - i * 0.01, -0.015 - i * 0.024],
        [x * 1.07, 0.035 - i * 0.004, 0.055],
        [side * (0.205 + i * 0.002), -0.07 + (i % 2) * 0.015, 0.03],
        0.010,
        mats.dreadlocks,
        side < 0 ? "Left_Side_Dreadlock" : "Right_Side_Dreadlock"
      );
    }
  }
}

function buildHead(THREE, head, mats) {
  const profile = createHeadProfile();
  const base = latheSector(THREE, profile, 0, Math.PI * 2, 36, 0.86);
  const headMesh = addMesh(THREE, head, base, mats.skinBase);
  headMesh.name = "Short_Egg_Head_Base";

  const leftWrap = addMesh(
    THREE,
    head,
    latheSector(THREE, profile, FRONT_START, FACE_HALF, 30, 0.864),
    mats.faceLeft,
    [0, 0, 0],
    [1.003, 1.003, 1.003]
  );
  leftWrap.name = "Original_Face_Texture_Wrap_Left";

  const rightWrap = addMesh(
    THREE,
    head,
    latheSector(THREE, profile, 0, FACE_HALF, 30, 0.864),
    mats.faceRight,
    [0, 0, 0],
    [1.003, 1.003, 1.003]
  );
  rightWrap.name = "Original_Face_Texture_Wrap_Right";

  buildHair(THREE, head, mats);
}

function torsoProfile() {
  return roundedProfile([
    [0.166, -0.305],
    [0.192, -0.282],
    [0.210, -0.205],
    [0.224, -0.085],
    [0.252, 0.045],
    [0.276, 0.165],
    [0.266, 0.235],
    [0.222, 0.286],
    [0.142, 0.315]
  ]);
}

function pelvisProfile() {
  return roundedProfile([
    [0.080, -0.120],
    [0.145, -0.112],
    [0.185, -0.074],
    [0.202, 0.000],
    [0.184, 0.075],
    [0.130, 0.104],
    [0.055, 0.110]
  ]);
}

function legProfile(halfLength, topRadius, bottomRadius) {
  return roundedProfile([
    [bottomRadius * 0.72, -halfLength],
    [bottomRadius, -halfLength + 0.035],
    [bottomRadius * 1.08, -halfLength + 0.11],
    [topRadius * 0.98, halfLength - 0.10],
    [topRadius, halfLength - 0.03],
    [topRadius * 0.70, halfLength]
  ]);
}

function addFrontBackLathe(THREE, parent, profile, frontMaterial, backMaterial, depthScale = 0.84, localY = 0) {
  const front = addMesh(
    THREE,
    parent,
    latheSector(THREE, profile, FRONT_START, HALF_TURN, 22, depthScale),
    frontMaterial
  );
  const back = addMesh(
    THREE,
    parent,
    latheSector(THREE, profile, BACK_START, HALF_TURN, 22, depthScale),
    backMaterial
  );
  front.position.y = localY;
  back.position.y = localY;
}

function buildHand(THREE, wrist, mats, isLeft) {
  const skin = isLeft ? mats.armLeft : mats.armRight;
  const handMap = isLeft ? mats.handLeft : mats.handRight;

  addMesh(
    THREE,
    wrist,
    new THREE.SphereGeometry(1, 12, 9),
    skin,
    [0, -0.040, 0.012],
    [0.067, 0.084, 0.035]
  ).name = isLeft ? "Left_Palm_Base" : "Right_Palm_Base";

  const palm = addMesh(
    THREE,
    wrist,
    new THREE.PlaneGeometry(0.112, 0.139),
    handMap,
    [0, -0.041, 0.048]
  );
  palm.name = isLeft ? "Original_Left_Hand_Texture" : "Original_Right_Hand_Texture";

  for (let finger = 0; finger < 4; finger += 1) {
    const x = (finger - 1.5) * 0.026;
    const fingerLength = finger === 1 || finger === 2 ? 0.068 : 0.056;
    const joint = addMesh(
      THREE,
      wrist,
      new THREE.CapsuleGeometry(0.0095, fingerLength, 3, 7),
      skin,
      [x, -0.112 - fingerLength * 0.18, 0.018]
    );
    joint.rotation.z = (finger - 1.5) * 0.08;
  }

  const thumb = addMesh(
    THREE,
    wrist,
    new THREE.CapsuleGeometry(0.011, 0.052, 3, 7),
    skin,
    [isLeft ? -0.071 : 0.071, -0.062, 0.014]
  );
  thumb.rotation.z = isLeft ? -0.76 : 0.76;
}

function buildShoe(THREE, ankle, mats, isLeft) {
  const sideMaterial = isLeft ? mats.shoeSideLeft : mats.shoeSideRight;

  addMesh(
    THREE,
    ankle,
    new THREE.SphereGeometry(1, 16, 11),
    mats.shoeSole,
    [0, -0.055, 0.080],
    [0.112, 0.058, 0.190]
  );

  const upper = addMesh(
    THREE,
    ankle,
    new THREE.SphereGeometry(1, 18, 12),
    mats.shoeTop,
    [0, -0.012, 0.078],
    [0.108, 0.073, 0.184]
  );
  upper.name = isLeft ? "Left_Textured_Sneaker" : "Right_Textured_Sneaker";

  const sidePatch = addMesh(
    THREE,
    ankle,
    new THREE.PlaneGeometry(0.145, 0.082),
    sideMaterial,
    [isLeft ? -0.105 : 0.105, -0.018, 0.076]
  );
  sidePatch.rotation.y = isLeft ? -Math.PI / 2 : Math.PI / 2;

  addMesh(
    THREE,
    ankle,
    new THREE.PlaneGeometry(0.085, 0.045),
    mats.shoeHeel,
    [0, 0.012, -0.096]
  ).name = isLeft ? "Left_Shoe_Heel_Texture" : "Right_Shoe_Heel_Texture";
}

export function buildIShowSpeedModel(THREE, renderer) {
  const mats = createCharacterMaterials(THREE, renderer);
  const { root, bones } = createCharacterRig(THREE);
  root.name = "IShowSpeed_3D_Character";
  root.userData.characterId = "ishowspeed";
  root.userData.rigType = "SeparatePartLowPoly";

  addFrontBackLathe(
    THREE,
    bones.chest,
    torsoProfile(),
    mats.shirtFront,
    mats.shirtBack,
    0.78
  );

  addMesh(
    THREE,
    bones.neck,
    new THREE.CapsuleGeometry(0.066, 0.105, 4, 10),
    mats.skinBase,
    [0, -0.045, 0]
  ).name = "Neck";

  for (let i = 0; i < 2; i += 1) {
    const isLeft = i === 0;
    const shoulder = bones.shoulders[i];
    const elbow = bones.elbows[i];
    const wrist = bones.wrists[i];
    const sleeve = isLeft ? mats.sleeveLeft : mats.sleeveRight;
    const arm = isLeft ? mats.armLeft : mats.armRight;

    addMesh(
      THREE,
      shoulder,
      new THREE.CapsuleGeometry(0.078, 0.155, 4, 10),
      sleeve,
      [0, -0.13, 0]
    ).name = isLeft ? "Original_Left_Shirt_Sleeve" : "Original_Right_Shirt_Sleeve";

    addMesh(
      THREE,
      elbow,
      new THREE.CapsuleGeometry(0.060, 0.195, 4, 10),
      arm,
      [0, -0.13, 0]
    ).name = isLeft ? "Original_Left_Arm_Skin" : "Original_Right_Arm_Skin";

    buildHand(THREE, wrist, mats, isLeft);
  }

  addFrontBackLathe(
    THREE,
    bones.hips,
    pelvisProfile(),
    mats.pantsWaistFront,
    mats.pantsWaistBack,
    0.82
  );

  for (let i = 0; i < 2; i += 1) {
    const isLeft = i === 0;
    const thigh = bones.thighs[i];
    const knee = bones.knees[i];
    const ankle = bones.ankles[i];
    const front = isLeft ? mats.pantsFrontLeft : mats.pantsFrontRight;
    const back = isLeft ? mats.pantsBackLeft : mats.pantsBackRight;

    addFrontBackLathe(
      THREE,
      thigh,
      legProfile(0.17, 0.100, 0.084),
      front,
      back,
      0.90
    );
    addFrontBackLathe(
      THREE,
      knee,
      legProfile(0.16, 0.081, 0.068),
      front,
      back,
      0.88,
      -0.16
    );

    buildShoe(THREE, ankle, mats, isLeft);
  }

  buildHead(THREE, bones.head, mats);

  root.userData.bodyParts = {
    head: bones.head,
    torso: bones.chest,
    leftUpperArm: bones.shoulders[0],
    rightUpperArm: bones.shoulders[1],
    leftForearm: bones.elbows[0],
    rightForearm: bones.elbows[1],
    leftHand: bones.wrists[0],
    rightHand: bones.wrists[1],
    leftThigh: bones.thighs[0],
    rightThigh: bones.thighs[1],
    leftShin: bones.knees[0],
    rightShin: bones.knees[1],
    leftFoot: bones.ankles[0],
    rightFoot: bones.ankles[1]
  };
  root.userData.materials = mats;

  return { group: root, bones, materials: mats };
}
