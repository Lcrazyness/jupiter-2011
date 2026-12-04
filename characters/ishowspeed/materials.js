export function createCharacterMaterials(THREE, renderer) {
  function fabricTexture(baseColor, detailColor, label) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 420; i += 1) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      ctx.fillStyle = i % 3 === 0 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.035)";
      ctx.fillRect(x, y, 1 + (i % 3), 1);
    }
    ctx.strokeStyle = detailColor;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 2;
    for (let y = 14; y < 256; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (label) {
      ctx.fillStyle = detailColor;
      ctx.font = "bold 25px Arial";
      ctx.textAlign = "center";
      ctx.fillText(label, 128, 137);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  }

  return {
    skin: new THREE.MeshStandardMaterial({ color: 0x986346, roughness: 0.88, flatShading: true }),
    skinLight: new THREE.MeshStandardMaterial({ color: 0xa56e4f, roughness: 0.88, flatShading: true }),
    hair: new THREE.MeshStandardMaterial({ color: 0x090909, roughness: 0.96, flatShading: true }),
    hairHighlight: new THREE.MeshStandardMaterial({ color: 0x191717, roughness: 0.92, flatShading: true }),
    fade: new THREE.MeshStandardMaterial({ color: 0x30201b, roughness: 1, flatShading: true }),
    shirt: new THREE.MeshStandardMaterial({ map: fabricTexture("#b72b2b", "#f2d9c6", "SPEED"), roughness: 0.97, flatShading: true }),
    pants: new THREE.MeshStandardMaterial({ map: fabricTexture("#272a2d", "#66696b", ""), roughness: 1, flatShading: true }),
    shoes: new THREE.MeshStandardMaterial({ map: fabricTexture("#ddd9cf", "#a7a49a", ""), roughness: 0.9, flatShading: true }),
    shoeSole: new THREE.MeshStandardMaterial({ color: 0x343533, roughness: 1, flatShading: true }),
    eyeWhite: new THREE.MeshStandardMaterial({ color: 0xe9e5da, roughness: 0.75 }),
    eyeDark: new THREE.MeshStandardMaterial({ color: 0x241a17, roughness: 0.75 }),
    mouth: new THREE.MeshStandardMaterial({ color: 0x43251f, roughness: 1 }),
    mustache: new THREE.MeshStandardMaterial({ color: 0x30201b, transparent: true, opacity: 0.30, roughness: 1, depthWrite: false }),
    shirtDetail: new THREE.MeshStandardMaterial({ color: 0xe7dfd0, roughness: 0.9 })
  };
}
