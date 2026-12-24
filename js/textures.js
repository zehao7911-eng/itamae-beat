import * as THREE from '../vendor/three.module.min.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function createNoise(seed = 2026) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// 1. Warm Artisanal Hinoki Cypress Cutting Board (Rich honey cedar tone — never blows out under bloom!)
function createHinokiTextures() {
  const size = 512;
  const diff = makeCanvas(size, size);
  const ctx = diff.getContext('2d');
  const bump = makeCanvas(size, size);
  const bctx = bump.getContext('2d');
  const rng = createNoise(4102);

  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, '#c69a60');
  g.addColorStop(0.5, '#d4aa70');
  g.addColorStop(1, '#ba8e54');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Crisp artisanal horizontal straight Hinoki cypress wood grain
  for (let i = 0; i < 460; i++) {
    const y = rng() * size;
    const h = 0.9 + rng() * 2.8;
    const warm = rng() > 0.42;
    ctx.strokeStyle = warm ? 'rgba(138, 88, 38, 0.24)' : 'rgba(242, 212, 162, 0.22)';
    ctx.lineWidth = h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.33, y + (rng() - 0.5) * 6, size * 0.66, y + (rng() - 0.5) * 6, size, y + (rng() - 0.5) * 3);
    ctx.stroke();

    bctx.strokeStyle = warm ? 'rgba(98,98,98,0.26)' : 'rgba(162,162,162,0.22)';
    bctx.lineWidth = h;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(size, y);
    bctx.stroke();
  }

  // Subtle artisanal chef knife usage marks in center of board
  for (let i = 0; i < 32; i++) {
    const x = size * (0.28 + rng() * 0.44);
    const y0 = size * (0.18 + rng() * 0.2);
    const len = size * (0.35 + rng() * 0.3);
    ctx.strokeStyle = 'rgba(120, 74, 30, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x + (rng() - 0.5) * 14, y0 + len);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(diff);
  const bumpMap = new THREE.CanvasTexture(bump);
  [map, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
  });
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap };
}

// 2. Dark Kyoto Lacquered Cedar Counter Wood (Rich espresso contrast!)
function createCounterWoodTextures() {
  const size = 512;
  const diff = makeCanvas(size, size);
  const ctx = diff.getContext('2d');
  const bump = makeCanvas(size, size);
  const bctx = bump.getContext('2d');
  const rng = createNoise(8817);

  ctx.fillStyle = '#25150e';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 360; i++) {
    const y = rng() * size;
    const h = 1.2 + rng() * 3.8;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(72, 38, 22, 0.26)' : 'rgba(12, 6, 3, 0.35)';
    ctx.fillRect(0, y, size, h);
    bctx.fillStyle = rng() > 0.5 ? 'rgba(110,110,110,0.22)' : 'rgba(60,60,60,0.25)';
    bctx.fillRect(0, y, size, h);
  }

  const map = new THREE.CanvasTexture(diff);
  const bumpMap = new THREE.CanvasTexture(bump);
  [map, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2.2, 2.2);
    t.anisotropy = 4;
  });
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap };
}

// 3. Mouth-Watering Marbled King Salmon Sashimi Texture (Coral + Pearl-White Fat Striations!)
function createSalmonTextures() {
  const size = 512;
  const diff = makeCanvas(size, size);
  const ctx = diff.getContext('2d');
  const bump = makeCanvas(size, size);
  const bctx = bump.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, '#ff683b');
  g.addColorStop(0.5, '#ff7b47');
  g.addColorStop(1, '#f55a2e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#909090';
  bctx.fillRect(0, 0, size, size);

  // Organic curved salmon fat stripes (distinctive Japanese salmon nigiri marbling!)
  for (let i = -2; i < 14; i++) {
    const baseY = i * 44;
    ctx.strokeStyle = 'rgba(255, 232, 212, 0.78)';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.bezierCurveTo(size * 0.33, baseY - 22, size * 0.66, baseY + 26, size, baseY - 8);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 248, 240, 0.92)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.bezierCurveTo(size * 0.33, baseY - 22, size * 0.66, baseY + 26, size, baseY - 8);
    ctx.stroke();

    bctx.strokeStyle = '#606060';
    bctx.lineWidth = 6;
    bctx.beginPath();
    bctx.moveTo(0, baseY);
    bctx.bezierCurveTo(size * 0.33, baseY - 22, size * 0.66, baseY + 26, size, baseY - 8);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(diff);
  const bumpMap = new THREE.CanvasTexture(bump);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return { map, bumpMap };
}

// 4. Jewel-Crimson Bluefin Tuna Maguro / Otoro Texture
function createTunaTextures() {
  const size = 512;
  const diff = makeCanvas(size, size);
  const ctx = diff.getContext('2d');
  const rng = createNoise(3133);

  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, '#a61422');
  g.addColorStop(0.5, '#c91b2b');
  g.addColorStop(1, '#8c0f1c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Subtle silky Otoro crimson-pink marbling veins
  for (let i = 0; i < 18; i++) {
    const y = i * 32 + rng() * 14;
    ctx.strokeStyle = 'rgba(255, 178, 178, 0.34)';
    ctx.lineWidth = 3 + rng() * 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.35, y + 18, size * 0.7, y - 18, size, y + 8);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(diff);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// 5. Golden Layered Tamago Japanese Omelette Texture
function createTamagoTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#ffcb47';
  ctx.fillRect(0, 0, size, size);

  // Hand-rolled sweet omelette spiral layers + caramelized gold top edge
  for (let i = 0; i < 7; i++) {
    const y = 26 + i * 32;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(214, 128, 18, 0.45)' : 'rgba(255, 244, 184, 0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.35, y + 8, size * 0.65, y - 8, size, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(184, 96, 14, 0.42)';
  ctx.fillRect(0, 0, size, 18);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 6. Crisp Toasted Nori Seaweed + Pearl Sushi Rice Textures
function createNoriTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rng = createNoise(9104);
  ctx.fillStyle = '#142419';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(38, 72, 46, 0.34)' : 'rgba(8, 14, 10, 0.42)';
    ctx.fillRect(rng() * size, rng() * size, 2 + rng() * 5, 1.5 + rng() * 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRiceTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rng = createNoise(7731);
  ctx.fillStyle = '#efeae0';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 520; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const ang = rng() * Math.PI;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = rng() > 0.35 ? '#fffdf8' : '#e2dac8';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(175, 162, 138, 0.32)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 7. Crisp Maki Roll Cross-Section Face Texture (Nori -> White Rice -> Emerald Cucumber / Ruby Tuna / Golden Dragon!)
function createMakiFaceTexture(kind) {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = 128;
  const cy = 128;

  // Outer toasted nori seaweed border
  ctx.fillStyle = '#15251a';
  ctx.fillRect(0, 0, size, size);

  // Plump pearl-white sushi rice ring
  ctx.fillStyle = '#faf5ea';
  ctx.beginPath();
  ctx.arc(cx, cy, 112, 0, Math.PI * 2);
  ctx.fill();

  // Subtle rice grain texture dots
  const rng = createNoise(kind === 'dragon' ? 55 : 22);
  for (let i = 0; i < 150; i++) {
    const a = rng() * Math.PI * 2;
    const r = 52 + rng() * 54;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(210, 198, 175, 0.42)' : 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 6, 3.2, a, 0, Math.PI * 2);
    ctx.fill();
  }

  if (kind === 'cucumber') {
    // Vibrant Emerald Cucumber Core with delicate pale seeds!
    ctx.fillStyle = '#2d8a45';
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8ee083';
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8fbd8';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18, 9, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'dragon') {
    // Royal Golden Dragon Maki: Salmon + Avocado + Golden Roe Center!
    ctx.fillStyle = '#74b843';
    ctx.beginPath();
    ctx.arc(cx - 18, cy + 10, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff6d3d';
    ctx.beginPath();
    ctx.arc(cx + 18, cy - 8, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(cx, cy + 20, 22, 0, Math.PI * 2);
    ctx.fill();
    // Glistening ikura dots
    ctx.fillStyle = '#ff9800';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Classic Tekka Ruby Tuna Core
    ctx.fillStyle = '#c41828';
    ctx.beginPath();
    ctx.roundRect(cx - 40, cy - 40, 80, 80, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 195, 195, 0.4)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy - 12);
    ctx.lineTo(cx + 32, cy + 16);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 8. Forged Japanese Rippled Damascus Yanagiba Blade Steel Texture!
function createDamascusTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, '#96a0ac');
  g.addColorStop(0.55, '#d5dde6');
  g.addColorStop(0.82, '#f5f8fc');
  g.addColorStop(1, '#ffffff');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Rippled folded-steel wave pattern along upper blade spine
  for (let i = 0; i < 24; i++) {
    const y = i * 7.5;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(65, 74, 86, 0.25)' : 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let x = 0; x <= size; x += 12) {
      const wy = y + Math.sin(x * 0.065 + i * 0.7) * 5.5;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 9. Warm Glowing Paper Izakaya Lantern Texture (Vermilion + Cream Washi Ribs!)
function createLanternTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#c82622');
  g.addColorStop(0.28, '#e63f2c');
  g.addColorStop(0.52, '#ff7d3b');
  g.addColorStop(0.75, '#e63f2c');
  g.addColorStop(1, '#b51e1c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal bamboo lantern ribs
  ctx.strokeStyle = 'rgba(72, 16, 10, 0.42)';
  ctx.lineWidth = 2.6;
  for (let y = 16; y < 256; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  // Warm cream emblem medallion on front of lantern
  ctx.fillStyle = '#fff3d4';
  ctx.beginPath();
  ctx.arc(128, 128, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9e1919';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Stylized wave / sushi crest inside medallion (pure visual art, zero Chinese text)
  ctx.strokeStyle = '#9e1919';
  ctx.lineWidth = 4;
  for (let r = 14; r <= 28; r += 10) {
    ctx.beginPath();
    ctx.arc(128, 138, r, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 10. Wooden Omakase Ending Plaques ("MASTER ITAMAE!" / "CLOSED! TRY AGAIN")
function createPlaqueTexture(line1, line2, bgHex, textHex, borderHex) {
  const c = makeCanvas(512, 224);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 224);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(12, 12, 488, 200);
  ctx.fillStyle = textHex;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(line1, 256, 92);
  ctx.font = 'italic bold 30px Georgia, serif';
  ctx.fillText(line2, 256, 158);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 11. Fresh Japanese Sasa Bamboo Leaf Texture (Rich forest emerald with natural veins!)
function createSasaLeafTexture() {
  const c = makeCanvas(256, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 256, 128);
  g.addColorStop(0, '#1e542a');
  g.addColorStop(0.5, '#2b7338');
  g.addColorStop(1, '#1a4723');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);

  // Center spine + delicate parallel bamboo leaf veins
  ctx.strokeStyle = 'rgba(166, 224, 140, 0.38)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(256, 64);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(145, 206, 124, 0.18)';
  ctx.lineWidth = 1.4;
  for (let y = 12; y < 120; y += 10) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 12. Soft Silky Cool-Ivory Matcha Steam Wisp (Zero orange fireball look!)
function createSteamTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 58);
  g.addColorStop(0, 'rgba(245, 248, 242, 0.55)');
  g.addColorStop(0.45, 'rgba(232, 238, 230, 0.22)');
  g.addColorStop(1, 'rgba(220, 226, 220, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSparkTexture() {
  const c = makeCanvas(64, 64);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,254,244,1)');
  g.addColorStop(0.32, 'rgba(255,212,118,0.88)');
  g.addColorStop(0.7, 'rgba(255,140,42,0.25)');
  g.addColorStop(1, 'rgba(255,110,20,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Warm Late-Night Kyoto Sushi Counter PMREM Environment (Lantern + Overhead Counter Lamp + Shoji Glow!)
function createKyotoEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene();
  s.background = new THREE.Color('#140d0a');

  // Crisp bright overhead sushi-bar showcase softbox (gives razor-clean specular gleam on Damascus blade & sashimi!)
  const overhead = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2d6').multiplyScalar(2.6), side: THREE.DoubleSide })
  );
  overhead.position.set(0, 7.5, 2.5);
  overhead.lookAt(0, 0, 0);
  s.add(overhead);

  // Warm vermilion-amber Izakaya lantern bounce on left
  const lanternBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8b42').multiplyScalar(2.3), side: THREE.DoubleSide })
  );
  lanternBounce.position.set(-6.5, 3.0, 2.0);
  lanternBounce.lookAt(0, 0, 0);
  s.add(lanternBounce);

  // Subtle cool Kyoto moonlight accent on right for metallic blade edge definition
  const coolRim = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#a4c6f2').multiplyScalar(1.35), side: THREE.DoubleSide })
  );
  coolRim.position.set(6.5, 2.8, 3.0);
  coolRim.lookAt(0, 0, 0);
  s.add(coolRim);

  const rt = pmrem.fromScene(s, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export function createItamaeTextures(renderer) {
  return {
    hinoki: createHinokiTextures(),
    counterWood: createCounterWoodTextures(),
    salmon: createSalmonTextures(),
    tuna: createTunaTextures(),
    tamago: createTamagoTexture(),
    nori: createNoriTexture(),
    rice: createRiceTexture(),
    makiCucumber: createMakiFaceTexture('cucumber'),
    makiTuna: createMakiFaceTexture('tuna'),
    makiDragon: createMakiFaceTexture('dragon'),
    damascus: createDamascusTexture(),
    lantern: createLanternTexture(),
    signMaster: createPlaqueTexture('MASTER', 'ITAMAE OMAKASE!', '#8f1a22', '#ffe8a3', '#ebc56c'),
    signClosed: createPlaqueTexture('CLOSED!', 'KITCHEN CHAOS!', '#f4e8ce', '#9c1922', '#362014'),
    sasaLeaf: createSasaLeafTexture(),
    steam: createSteamTexture(),
    spark: createSparkTexture(),
    envMap: createKyotoEnvMap(renderer),
  };
}
