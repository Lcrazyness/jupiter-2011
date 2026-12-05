import { createCharacterMaterials } from "../materials/index.js";
import { createCharacterRig } from "../rig/create-rig.js";

const FRONT_START = -Math.PI / 2;
const BACK_START = Math.PI / 2;
const HALF_TURN = Math.PI;
const LEFT_FACE_START = -Math.PI / 2;
const RIGHT_FACE_START = 0;
const FRONT_FACE_ARC = Math.PI / 2;
const REAR_SCALP_START = Math.PI / 2;
const REAR_SCALP_ARC = Math.PI;

function addMesh(THREE, parent, geometry, material, position = [0, 0, 0], scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function latheSector(THREE, profile, start, length, segments = 32, depthScale = 0.86) {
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

function buildHair(THREE, head, mats, profile) {
  // The rear scalp is now a real texture mapped onto the back hemisphere.
  // It meets the two face halves at the sides, instead of sitting over one
  // side of the head like the old black half-cap.
  const rearScalp = addMesh(
    THREE,
    head,
    latheSector(THREE, profile, REAR_SCALP_START, REAR_SCALP_ARC, 48, 0.872),
    mats.rearScalp,
    [0, 0, 0],
    [1.005, 1.005, 1.005]
  );
  rearScalp.name = "Textured_Back_Of_Head";
}

function buildHead(THREE, head, mats) {
  const profile = createHeadProfile();
  const base = latheSector(THREE, profile, 0, Math.PI * 2, 48, 0.86);
  const headMesh = addMesh(THREE, head, base, mats.skinBase);
  headMesh.name = "Complete_Head_Base";

  // The two face crops now meet at the front centreline. Each occupies one
  // front quarter of the head; neither image is stretched over the back.
  const leftWrap = addMesh(
    THREE,
    head,
    latheSector(THREE, profile, LEFT_FACE_START, FRONT_FACE_ARC, 48, 0.868),
    mats.faceLeft,
    [0, 0, 0],
    [1.004, 1.004, 1.004]
  );
  leftWrap.name = "Front_Left_Face_Texture";

  const rightWrap = addMesh(
    THREE,
    head,
    latheSector(THREE, profile, RIGHT_FACE_START, FRONT_FACE_ARC, 48, 0.868),
    mats.faceRight,
    [0, 0, 0],
    [1.004, 1.004, 1.004]
  );
  rightWrap.name = "Front_Right_Face_Texture";

  buildHair(THREE, head, mats, profile);
}

function torsoProfile() {
  return roundedProfile([
    [0.158, -0.335],
    [0.181, -0.318],
    [0.198, -0.285],
    [0.207, -0.220],
    [0.218, -0.125],
    [0.235, -0.025],
    [0.258, 0.090],
    [0.282, 0.205],
    [0.286, 0.255],
    [0.260, 0.300],
    [0.205, 0.333],
    [0.128, 0.345]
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
    latheSector(THREE, profile, FRONT_START, HALF_TURN, 32, depthScale),
    frontMaterial
  );
  const back = addMesh(
    THREE,
    parent,
    latheSector(THREE, profile, BACK_START, HALF_TURN, 32, depthScale),
    backMaterial
  );
  front.position.y = localY;
  back.position.y = localY;
}

function buildHand(THREE, wrist, mats, isLeft) {
  // These PNG-derived WebP maps have a transparent background and were
  // vertically flipped so the wrist sits at the top and fingers hang down.
  // The image fills the complete palm/hand card and faces the character front (+Z).
  const handMap = isLeft ? mats.handLeft : mats.handRight;

  addMesh(
    THREE,
    wrist,
    new THREE.SphereGeometry(1, 12, 9),
    mats.skinBase,
    [0, -0.088, 0.012],
    [0.064, 0.088, 0.028]
  ).name = isLeft ? "Left_Hand_Volume" : "Right_Hand_Volume";

  const hand = addMesh(
    THREE,
    wrist,
    new THREE.PlaneGeometry(0.13, 0.185, 1, 1),
    handMap,
    [0, -0.088, 0.043]
  );
  hand.name = isLeft ? "Original_Left_Hand_Full_Texture" : "Original_Right_Hand_Full_Texture";
  hand.renderOrder = 2;
}

function buildShoe(THREE, ankle, mats, isLeft) {
  const sideMaterial = isLeft ? mats.shoeSideLeft : mats.shoeSideRight;

  addMesh(
    THREE,
    ankle,
    new THREE.SphereGeometry(1, 16, 11),
    mats.shoeSole,
    [0, -0.055, 0.080],
    [0.119, 0.064, 0.198]
  );

  addMesh(
    THREE,
    ankle,
    new THREE.SphereGeometry(1, 18, 12),
    mats.shoeUpperBase,
    [0, -0.012, 0.078],
    [0.112, 0.077, 0.190]
  ).name = isLeft ? "Left_Shoe_Upper_Base" : "Right_Shoe_Upper_Base";

  const upper = addMesh(
    THREE,
    ankle,
    new THREE.SphereGeometry(1, 18, 12),
    mats.shoeTop,
    [0, -0.012, 0.078],
    [0.114, 0.079, 0.192]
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
    new THREE.CapsuleGeometry(0.058, 0.27, 5, 12),
    mats.skinBase,
    [0, 0, 0]
  ).name = "Neck";

  for (let i = 0; i < 2; i += 1) {
    const isLeft = i === 0;
    const shoulder = bones.shoulders[i];
    const elbow = bones.elbows[i];
    const wrist = bones.wrists[i];
    const sleeve = isLeft ? mats.sleeveLeft : mats.sleeveRight;
    const arm = isLeft ? mats.armLeft : mats.armRight;

    // Solid underlays keep the complete 3D sleeve and arm volume visible
    // anywhere the atlas image has transparent pixels. The mapped shell sits
    // just outside the underlay so the texture reads as wrapped fabric/skin.
    addMesh(
      THREE,
      shoulder,
      new THREE.CapsuleGeometry(0.084, 0.173, 5, 12),
      mats.shirtBase,
      [0, -0.14, 0]
    ).name = isLeft ? "Left_Shirt_Sleeve_Base" : "Right_Shirt_Sleeve_Base";

    addMesh(
      THREE,
      shoulder,
      new THREE.CapsuleGeometry(0.085, 0.175, 5, 12),
      sleeve,
      [0, -0.14, 0]
    ).name = isLeft ? "Original_Left_Shirt_Sleeve" : "Original_Right_Shirt_Sleeve";

    addMesh(
      THREE,
      elbow,
      new THREE.CapsuleGeometry(0.063, 0.203, 5, 12),
      mats.skinBase,
      [0, -0.145, 0]
    ).name = isLeft ? "Left_Arm_Base_Underlay" : "Right_Arm_Base_Underlay";

    addMesh(
      THREE,
      elbow,
      new THREE.CapsuleGeometry(0.064, 0.205, 5, 12),
      arm,
      [0, -0.145, 0]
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

    // Upper trousers start at the hip joint and run down to the knee.
    // The local -0.17 offset is essential: without it the thigh floated
    // around the hip bone and left a large gap above the shin.
    addFrontBackLathe(
      THREE,
      thigh,
      legProfile(0.19, 0.125, 0.100),
      front,
      back,
      0.93,
      -0.19
    );
    addFrontBackLathe(
      THREE,
      knee,
      legProfile(0.16, 0.091, 0.074),
      front,
      back,
      0.90,
      -0.16
    );

    buildShoe(THREE, ankle, mats, isLeft);
  }

  const headShape = new THREE.Group();
  headShape.name = "Shorter_Head_Shape";
  headShape.scale.set(1, 0.90, 1);
  bones.head.add(headShape);
  buildHead(THREE, headShape, mats);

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
