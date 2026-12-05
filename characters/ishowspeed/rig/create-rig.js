export function createCharacterRig(THREE) {
  const root = new THREE.Group();
  root.name = "IShowSpeed_Root";

  const hips = new THREE.Bone();
  hips.name = "Hips";
  hips.position.set(0, 0.82, 0);
  root.add(hips);

  const spine = new THREE.Bone();
  spine.name = "Spine";
  spine.position.set(0, 0.22, 0);
  hips.add(spine);

  const chest = new THREE.Bone();
  chest.name = "Chest";
  chest.position.set(0, 0.12, 0);
  spine.add(chest);

  const neck = new THREE.Bone();
  neck.name = "Neck";
  neck.position.set(0, 0.30, 0);
  chest.add(neck);

  const head = new THREE.Bone();
  head.name = "Head";
  head.position.set(0, 0.26, 0);
  neck.add(head);

  const shoulders = [];
  const elbows = [];
  const wrists = [];
  const thighs = [];
  const knees = [];
  const ankles = [];

  for (const side of [-1, 1]) {
    const shoulder = new THREE.Bone();
    shoulder.name = side < 0 ? "Left_Shoulder" : "Right_Shoulder";
    shoulder.position.set(side * 0.30, 0.19, 0);
    chest.add(shoulder);
    shoulders.push(shoulder);

    const elbow = new THREE.Bone();
    elbow.name = side < 0 ? "Left_Elbow" : "Right_Elbow";
    elbow.position.set(0, -0.26, 0);
    shoulder.add(elbow);
    elbows.push(elbow);

    const wrist = new THREE.Bone();
    wrist.name = side < 0 ? "Left_Wrist" : "Right_Wrist";
    wrist.position.set(0, -0.28, 0);
    elbow.add(wrist);
    wrists.push(wrist);

    const thigh = new THREE.Bone();
    thigh.name = side < 0 ? "Left_Hip" : "Right_Hip";
    thigh.position.set(side * 0.15, -0.02, 0);
    hips.add(thigh);
    thighs.push(thigh);

    const knee = new THREE.Bone();
    knee.name = side < 0 ? "Left_Knee" : "Right_Knee";
    knee.position.set(0, -0.34, 0);
    thigh.add(knee);
    knees.push(knee);

    const ankle = new THREE.Bone();
    ankle.name = side < 0 ? "Left_Ankle" : "Right_Ankle";
    ankle.position.set(0, -0.32, 0);
    knee.add(ankle);
    ankles.push(ankle);
  }

  return {
    root,
    bones: { hips, spine, chest, neck, head, shoulders, elbows, wrists, thighs, knees, ankles }
  };
}
