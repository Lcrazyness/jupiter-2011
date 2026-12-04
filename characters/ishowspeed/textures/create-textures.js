export function createCharacterTextures(THREE, renderer) {
  function makeTexture(draw) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    draw(ctx);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  }

  function addFabricGrain(ctx, base, detail) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 620; i += 1) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      ctx.fillStyle = i % 2 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.045)";
      ctx.fillRect(x, y, 1 + (i % 2), 1);
    }
    ctx.strokeStyle = detail;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 2;
    for (let y = 12; y < 256; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  const shirt = makeTexture(ctx => {
    addFabricGrain(ctx, "#a9272a", "#f0d2c4");
    ctx.fillStyle = "#741d22";
    ctx.fillRect(0, 0, 256, 18);
    ctx.fillRect(0, 238, 256, 18);
    ctx.fillStyle = "#eadfd0";
    ctx.font = "900 34px Arial";
    ctx.textAlign = "center";
    ctx.fillText("SPEED", 128, 139);
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.fillRect(84, 149, 88, 3);
  });

  const pants = makeTexture(ctx => {
    addFabricGrain(ctx, "#25292b", "#777b78");
    ctx.strokeStyle = "rgba(9,12,13,.45)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 0);
    ctx.lineTo(128, 256);
    ctx.stroke();
    ctx.strokeStyle = "rgba(170,174,168,.28)";
    ctx.lineWidth = 2;
    ctx.strokeRect(18, 35, 72, 74);
    ctx.strokeRect(166, 35, 72, 74);
    ctx.fillStyle = "rgba(0,0,0,.16)";
    ctx.fillRect(0, 215, 256, 41);
  });

  const shoes = makeTexture(ctx => {
    addFabricGrain(ctx, "#d5d1c7", "#85877f");
    ctx.fillStyle = "#b4b0a6";
    ctx.fillRect(0, 198, 256, 58);
    ctx.fillStyle = "#f0ece2";
    ctx.fillRect(0, 188, 256, 8);
    ctx.strokeStyle = "rgba(50,53,50,.32)";
    ctx.lineWidth = 3;
    for (let y = 70; y < 158; y += 22) {
      ctx.beginPath();
      ctx.moveTo(72, y);
      ctx.lineTo(184, y);
      ctx.stroke();
    }
  });

  return { shirt, pants, shoes };
}
