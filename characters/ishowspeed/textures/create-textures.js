export function createCharacterTextures(THREE, renderer) {
  function makeTexture(draw) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d");
    draw(ctx);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    return texture;
  }

  function addFabricGrain(ctx, base, detail) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1800; i += 1) {
      const x = (i * 73) % 512;
      const y = (i * 137) % 512;
      ctx.fillStyle = i % 2 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.045)";
      ctx.fillRect(x, y, 1 + (i % 2), 1);
    }
    ctx.strokeStyle = detail;
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = 2;
    for (let y = 18; y < 512; y += 34) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  const skin = makeTexture(ctx => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, "#a66f51");
    gradient.addColorStop(0.48, "#936044");
    gradient.addColorStop(1, "#805239");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 4200; i += 1) {
      const x = (i * 97) % 512;
      const y = (i * 193) % 512;
      const alpha = 0.018 + (i % 4) * 0.008;
      ctx.fillStyle = i % 2 ? `rgba(255,220,190,${alpha})` : `rgba(45,22,15,${alpha})`;
      ctx.fillRect(x, y, 1 + (i % 2), 1 + (i % 2));
    }
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = "#e6a17c";
    ctx.beginPath();
    ctx.ellipse(256, 170, 150, 85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });

  const hair = makeTexture(ctx => {
    ctx.fillStyle = "#080808";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i += 1) {
      const x = (i * 61) % 512;
      const y = (i * 139) % 512;
      ctx.strokeStyle = i % 3 === 0 ? "rgba(105,95,90,.25)" : "rgba(0,0,0,.42)";
      ctx.lineWidth = 1 + (i % 2);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + ((i % 5) - 2), y + 14 + (i % 18));
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,.035)";
    for (let x = 12; x < 512; x += 42) {
      ctx.fillRect(x, 0, 2, 512);
    }
  });

  const fade = makeTexture(ctx => {
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, "#211b19");
    gradient.addColorStop(0.55, "#33251f");
    gradient.addColorStop(1, "#171312");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i += 1) {
      const x = (i * 83) % 512;
      const y = (i * 167) % 512;
      ctx.fillStyle = i % 2 ? "rgba(125,91,72,.24)" : "rgba(0,0,0,.28)";
      ctx.fillRect(x, y, 2, 2);
    }
  });

  const shirt = makeTexture(ctx => {
    addFabricGrain(ctx, "#a9272a", "#f0d2c4");
    ctx.fillStyle = "#741d22";
    ctx.fillRect(0, 0, 512, 22);
    ctx.fillRect(0, 490, 512, 22);
    ctx.fillStyle = "#eadfd0";
    ctx.font = "900 66px Arial";
    ctx.textAlign = "center";
    ctx.fillText("SPEED", 256, 279);
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.fillRect(170, 300, 172, 5);
  });

  const shirtFabric = makeTexture(ctx => {
    addFabricGrain(ctx, "#a9272a", "#f0d2c4");
    ctx.fillStyle = "rgba(116,29,34,.5)";
    ctx.fillRect(0, 0, 512, 18);
  });

  const pants = makeTexture(ctx => {
    addFabricGrain(ctx, "#25292b", "#777b78");
    ctx.strokeStyle = "rgba(9,12,13,.45)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(256, 0);
    ctx.lineTo(256, 512);
    ctx.stroke();
    ctx.strokeStyle = "rgba(170,174,168,.28)";
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 70, 144, 148);
    ctx.strokeRect(332, 70, 144, 148);
    ctx.fillStyle = "rgba(0,0,0,.16)";
    ctx.fillRect(0, 430, 512, 82);
  });

  const shoes = makeTexture(ctx => {
    addFabricGrain(ctx, "#d5d1c7", "#85877f");
    ctx.fillStyle = "#b4b0a6";
    ctx.fillRect(0, 396, 512, 116);
    ctx.fillStyle = "#f0ece2";
    ctx.fillRect(0, 376, 512, 13);
    ctx.strokeStyle = "rgba(50,53,50,.32)";
    ctx.lineWidth = 5;
    for (let y = 140; y < 320; y += 44) {
      ctx.beginPath();
      ctx.moveTo(144, y);
      ctx.lineTo(368, y);
      ctx.stroke();
    }
  });

  return { skin, hair, fade, shirt, shirtFabric, pants, shoes };
}
