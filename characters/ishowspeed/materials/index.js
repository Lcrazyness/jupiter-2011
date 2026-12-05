import { createCharacterTextures } from "../textures/create-textures.js";

export function createCharacterMaterials(THREE, renderer) {
  const textures = createCharacterTextures(THREE, renderer);
  const fabric = { roughness: 0.96, flatShading: true };

  return {
    skin: new THREE.MeshStandardMaterial({
      map: textures.skin,
      color: 0xffffff,
      roughness: 0.92,
      flatShading: true
    }),
    skinLight: new THREE.MeshStandardMaterial({
      map: textures.skin,
      color: 0xffeee4,
      roughness: 0.92,
      flatShading: true
    }),
    hair: new THREE.MeshStandardMaterial({
      map: textures.hair,
      color: 0xffffff,
      roughness: 0.99,
      flatShading: true
    }),
    fade: new THREE.MeshStandardMaterial({
      map: textures.hair,
      color: 0x5d514c,
      roughness: 1,
      flatShading: true
    }),
    shirt: new THREE.MeshStandardMaterial({ map: textures.shirt, ...fabric }),
    shirtFabric: new THREE.MeshStandardMaterial({ map: textures.shirtFabric, ...fabric }),
    pants: new THREE.MeshStandardMaterial({ map: textures.pants, ...fabric }),
    shoes: new THREE.MeshStandardMaterial({
      map: textures.shoes,
      roughness: 0.88,
      flatShading: true
    }),
    shoeSole: new THREE.MeshStandardMaterial({
      color: 0x333532,
      roughness: 1,
      flatShading: true
    }),
    eyeWhite: new THREE.MeshStandardMaterial({ color: 0xe2ded5, roughness: 0.82 }),
    eyeDark: new THREE.MeshStandardMaterial({ color: 0x211917, roughness: 0.82 }),
    mouth: new THREE.MeshStandardMaterial({ color: 0x4a2924, roughness: 1 }),
    mustache: new THREE.MeshStandardMaterial({
      color: 0x241916,
      transparent: true,
      opacity: 0.22,
      roughness: 1,
      depthWrite: false
    }),
    shirtTrim: new THREE.MeshStandardMaterial({ color: 0xe0d8c9, roughness: 0.9 })
  };
}
