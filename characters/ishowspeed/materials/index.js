import { CHARACTER_ATLAS_SIZE, CHARACTER_TEXTURE_REGIONS } from "../textures/texture-regions.js";

export function createCharacterMaterials(THREE, renderer) {
  const loader = new THREE.TextureLoader();
  const atlasUrl = new URL("../textures/maps/speed-atlas.webp", import.meta.url).href;
  const faceLeftUrl = new URL("../textures/maps/head-left.webp", import.meta.url).href;
  const faceRightUrl = new URL("../textures/maps/head-right.webp", import.meta.url).href;
  const rearScalpUrl = new URL("../textures/maps/head-back.svg", import.meta.url).href;
  const handLeftUrl = new URL("../textures/maps/hand-left.webp", import.meta.url).href;
  const handRightUrl = new URL("../textures/maps/hand-right.webp", import.meta.url).href;
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

  function configureTexture(texture) {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, maxAnisotropy);
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;
    return texture;
  }

  function atlasMap(regionName) {
    const [x, y, width, height] = CHARACTER_TEXTURE_REGIONS[regionName];
    const map = loader.load(atlasUrl);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    map.flipY = true;
    map.offset.set(x / CHARACTER_ATLAS_SIZE, 1 - (y + height) / CHARACTER_ATLAS_SIZE);
    map.repeat.set(width / CHARACTER_ATLAS_SIZE, height / CHARACTER_ATLAS_SIZE);
    return configureTexture(map);
  }

  function imageMap(url) {
    const map = loader.load(url);
    map.wrapS = THREE.ClampToEdgeWrapping;
    map.wrapT = THREE.ClampToEdgeWrapping;
    map.flipY = true;
    return configureTexture(map);
  }

  const fabric = {
    roughness: 0.94,
    metalness: 0,
    flatShading: false,
    side: THREE.DoubleSide
  };
  const panel = { roughness: 0.92, metalness: 0, side: THREE.DoubleSide };
  const face = {
    color: 0xffffff,
    roughness: 0.94,
    metalness: 0,
    transparent: true,
    alphaTest: 0.035,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  };

  return {
    skinBase: new THREE.MeshStandardMaterial({
      color: 0x86563e,
      roughness: 0.95,
      flatShading: true
    }),
    shirtBase: new THREE.MeshStandardMaterial({
      color: 0x9f0b14,
      roughness: 0.96,
      metalness: 0,
      side: THREE.DoubleSide
    }),
    shoeUpperBase: new THREE.MeshStandardMaterial({
      color: 0xe3e0d8,
      roughness: 0.98,
      metalness: 0,
      side: THREE.DoubleSide
    }),
    faceLeft: new THREE.MeshStandardMaterial({ map: imageMap(faceLeftUrl), ...face }),
    faceRight: new THREE.MeshStandardMaterial({ map: imageMap(faceRightUrl), ...face }),
    rearScalp: new THREE.MeshStandardMaterial({
      map: imageMap(rearScalpUrl),
      color: 0xffffff,
      roughness: 0.97,
      metalness: 0,
      side: THREE.DoubleSide
    }),
    shirtFront: new THREE.MeshStandardMaterial({ map: atlasMap("shirtFront"), ...fabric }),
    shirtBack: new THREE.MeshStandardMaterial({ map: atlasMap("shirtBack"), ...fabric }),
    sleeveLeft: new THREE.MeshStandardMaterial({
      map: atlasMap("sleeveLeft"),
      ...fabric,
      transparent: true,
      alphaTest: 0.035,
      depthWrite: false
    }),
    sleeveRight: new THREE.MeshStandardMaterial({
      map: atlasMap("sleeveRight"),
      ...fabric,
      transparent: true,
      alphaTest: 0.035,
      depthWrite: false
    }),
    armLeft: new THREE.MeshStandardMaterial({
      map: atlasMap("armLeft"),
      ...panel,
      transparent: true,
      alphaTest: 0.025,
      depthWrite: false
    }),
    armRight: new THREE.MeshStandardMaterial({
      map: atlasMap("armRight"),
      ...panel,
      transparent: true,
      alphaTest: 0.025,
      depthWrite: false
    }),
    handLeft: new THREE.MeshStandardMaterial({
      map: imageMap(handLeftUrl),
      color: 0xffffff,
      roughness: 0.96,
      metalness: 0,
      side: THREE.DoubleSide,
      transparent: true,
      alphaTest: 0.045,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1
    }),
    handRight: new THREE.MeshStandardMaterial({
      map: imageMap(handRightUrl),
      color: 0xffffff,
      roughness: 0.96,
      metalness: 0,
      side: THREE.DoubleSide,
      transparent: true,
      alphaTest: 0.045,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1
    }),
    pantsWaistFront: new THREE.MeshStandardMaterial({ map: atlasMap("pantsWaistFront"), ...fabric }),
    pantsWaistBack: new THREE.MeshStandardMaterial({ map: atlasMap("pantsWaistBack"), ...fabric }),
    pantsFrontLeft: new THREE.MeshStandardMaterial({ map: atlasMap("pantsFrontLeft"), ...fabric }),
    pantsFrontRight: new THREE.MeshStandardMaterial({ map: atlasMap("pantsFrontRight"), ...fabric }),
    pantsBackLeft: new THREE.MeshStandardMaterial({ map: atlasMap("pantsBackLeft"), ...fabric }),
    pantsBackRight: new THREE.MeshStandardMaterial({ map: atlasMap("pantsBackRight"), ...fabric }),
    shoeSideLeft: new THREE.MeshStandardMaterial({ map: atlasMap("shoeSideLeft"), ...panel, transparent: true, alphaTest: 0.035 }),
    shoeSideRight: new THREE.MeshStandardMaterial({ map: atlasMap("shoeSideRight"), ...panel, transparent: true, alphaTest: 0.035 }),
    shoeTop: new THREE.MeshStandardMaterial({ map: atlasMap("shoeTop"), ...panel, transparent: true, alphaTest: 0.035 }),
    shoeHeel: new THREE.MeshStandardMaterial({ map: atlasMap("shoeHeel"), ...panel, transparent: true, alphaTest: 0.035 }),
    shoeSole: new THREE.MeshStandardMaterial({ color: 0x292b2d, roughness: 1, flatShading: true })
  };
}
