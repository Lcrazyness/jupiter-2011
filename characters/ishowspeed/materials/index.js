import { createCharacterTextures } from "../textures/create-textures.js";

export function createCharacterMaterials(THREE, renderer) {
  const textures = createCharacterTextures(THREE, renderer);
  return {
    skin: new THREE.MeshStandardMaterial({ color: 0x986346, roughness: 0.9, flatShading: true }),
    skinLight: new THREE.MeshStandardMaterial({ color: 0xa56e4f, roughness: 0.9, flatShading: true }),
    hair: new THREE.MeshStandardMaterial({ color: 0x080808, roughness: 0.98, flatShading: true }),
    fade: new THREE.MeshStandardMaterial({ color: 0x29201d, roughness: 1, flatShading: true }),
    shirt: new THREE.MeshStandardMaterial({ map: textures.shirt, roughness: 0.98, flatShading: true }),
    pants: new THREE.MeshStandardMaterial({ map: textures.pants, roughness: 1, flatShading: true }),
    shoes: new THREE.MeshStandardMaterial({ map: textures.shoes, roughness: 0.92, flatShading: true }),
    shoeSole: new THREE.MeshStandardMaterial({ color: 0x333532, roughness: 1, flatShading: true }),
    eyeWhite: new THREE.MeshStandardMaterial({ color: 0xdedbd1, roughness: 0.8 }),
    eyeDark: new THREE.MeshStandardMaterial({ color: 0x211917, roughness: 0.8 }),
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
