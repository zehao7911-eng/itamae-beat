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

// 1. Warm Artisanal Hon-Hinoki Cypress Cutting Board (Rich natural golden cypress grain + bump)
function createHinokiTextures() {
  const size = 512;
  const diff = makeCanvas(size, size);
  const ctx = diff.getContext('2d');
  const bump = makeCanvas(size, size);
  const bctx = bump.getContext('2d');
  const rng = createNoise(4102);

  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, '#c89a60');
  g.addColorStop(0.5, '#d8ae74');
  g.addColorStop(1, '#bd8f55');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 480; i++) {
    const y = rng() * size;
    const h = 0.8 + rng() * 2.4;
    const warm = rng() > 0.44;
    ctx.strokeStyle = warm ? 'rgba(136, 86, 36, 0.22)' : 'rgba(248, 224, 178, 0.22)';
    ctx.lineWidth = h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.35, y + (rng() - 0.5) * 5, size * 0.65, y + (rng() - 0.5) * 5, size, y + (rng() - 0.5) * 3);
    ctx.stroke();

    bctx.strokeStyle = warm ? 'rgba(98,98,98,0.24)' : 'rgba(162,162,162,0.20)';
    bctx.lineWidth = h;
    bctx.beginPath();
    bctx.moveTo(0, y);
    bctx.lineTo(size, y);
    bctx.stroke();
  }

  // Subtle recessed knife-seasoned sheen in cutting zone
  for (let i = 0; i < 36; i++) {
    const x = size * (0.25 + rng() * 0.50);
    const y0 = size * (0.16 + rng() * 0.22);
    const len = size * (0.32 + rng() * 0.32);
    ctx.strokeStyle = 'rgba(116, 70, 28, 0.12)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x + (rng() - 0.5) * 10, y0 + len);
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

// 2. Dark Kyoto Rubbed-Walnut & Urushi Counter Wood
function createCounterWoodTextures() {
  const size = 512;
  const diff = makeCanvas(size, size);
  const ctx = diff.getContext('2d');
  const bump = makeCanvas(size, size);
  const bctx = bump.getContext('2d');
  const rng = createNoise(8817);

  ctx.fillStyle = '#20130d';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 420; i++) {
    const y = rng() * size;
    const h = 1.0 + rng() * 3.4;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(66, 36, 20, 0.25)' : 'rgba(10, 5, 3, 0.34)';
    ctx.fillRect(0, y, size, h);
    bctx.fillStyle = rng() > 0.5 ? 'rgba(112,112,112,0.22)' : 'rgba(62,62,62,0.25)';
    bctx.fillRect(0, y, size, h);
  }

  const map = new THREE.CanvasTexture(diff);
  const bumpMap = new THREE.CanvasTexture(bump);
  [map, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2.4, 2.4);
    t.anisotropy = 4;
  });
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap };
}

// 3. Luxury Hand-Hewn Kyoto Black Slate Omakase Platter Texture (with subtle gold Kintsugi fleck!)
function createSlateTextures() {
  const size = 512;
  const diff = makeCanvas(size, size);
  const ctx = diff.getContext('2d');
  const bump = makeCanvas(size, size);
  const bctx = bump.getContext('2d');
  const rng = createNoise(5150);

  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, '#1e2024');
  g.addColorStop(0.5, '#272a30');
  g.addColorStop(1, '#191b1f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Mineral slate cleavage texture
  for (let i = 0; i < 650; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const w = 12 + rng() * 68;
    const h = 4 + rng() * 18;
    ctx.fillStyle = rng() > 0.5 ? 'rgba(68, 72, 82, 0.14)' : 'rgba(10, 12, 16, 0.22)';
    ctx.fillRect(x, y, w, h);
    bctx.fillStyle = rng() > 0.5 ? 'rgba(140,140,140,0.20)' : 'rgba(60,60,60,0.22)';
    bctx.fillRect(x, y, w, h);
  }

  // Delicate artisanal golden mica speckles
  for (let i = 0; i < 48; i++) {
    ctx.fillStyle = 'rgba(232, 192, 108, 0.32)';
    ctx.fillRect(rng() * size, rng() * size, 2 + rng() * 3, 2 + rng() * 3);
  }

  const map = new THREE.CanvasTexture(diff);
  const bumpMap = new THREE.CanvasTexture(bump);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return { map, bumpMap };
}

// 4. Warm Backlit Japanese Shoji Paper Window Texture (Soft golden-ivory washi glow + dark Kumiko wood lattice!)
function createShojiTexture() {
  const w = 512;
  const h = 512;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Warm sunset / lantern paper backlight gradient
  const g = ctx.createRadialGradient(w * 0.5, h * 0.58, 28, w * 0.5, h * 0.5, w * 0.72);
  g.addColorStop(0, '#ffdf9e');
  g.addColorStop(0.55, '#c9884a');
  g.addColorStop(1, '#4d2b18');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle mulberry washi paper fibers
  const rng = createNoise(1088);
  for (let i = 0; i < 260; i++) {
    ctx.strokeStyle = 'rgba(255, 245, 220, 0.16)';
    ctx.lineWidth = 1;
    const x = rng() * w;
    const y = rng() * h;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rng() - 0.5) * 34, y + (rng() - 0.5) * 34);
    ctx.stroke();
  }

  // Crisp traditional dark cedar Kumiko lattice grid
  ctx.fillStyle = '#24140d';
  const cols = 6;
  const rows = 5;
  for (let i = 0; i <= cols; i++) {
    ctx.fillRect((i / cols) * w - 5, 0, 10, h);
  }
  for (let j = 0; j <= rows; j++) {
    ctx.fillRect(0, (j / rows) * h - 5, w, 10);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 5. Ultra-Appetizing Marbled King Salmon Sashimi (Organic curved coral flesh + silky creamy fat veins!)
function createSalmonTextures() {
  const size = 512;
  const diff = makeCanvas(size, size);
  const ctx = diff.getContext('2d');
  const bump = makeCanvas(size, size);
  const bctx = bump.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, '#ff6a34');
  g.addColorStop(0.35, '#ff7d46');
  g.addColorStop(0.75, '#f55c28');
  g.addColorStop(1, '#d9451c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  bctx.fillStyle = '#929292';
  bctx.fillRect(0, 0, size, size);

  // Subtle translucent organic salmon muscle bands (softly blended — NOT harsh flat zebra stripes!)
  for (let i = -2; i < 12; i++) {
    const x0 = i * 54;
    ctx.strokeStyle = 'rgba(255, 224, 200, 0.58)';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.bezierCurveTo(x0 + 36, size * 0.34, x0 - 24, size * 0.68, x0 + 18, size);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 245, 236, 0.85)';
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.bezierCurveTo(x0 + 36, size * 0.34, x0 - 24, size * 0.68, x0 + 18, size);
    ctx.stroke();

    bctx.strokeStyle = '#686868';
    bctx.lineWidth = 7;
    bctx.beginPath();
    bctx.moveTo(x0, 0);
    ctx.bezierCurveTo(x0 + 36, size * 0.34, x0 - 24, size * 0.68, x0 + 18, size);
    bctx.stroke();
  }

  const map = new THREE.CanvasTexture(diff);
  const bumpMap = new THREE.CanvasTexture(bump);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return { map, bumpMap };
}

// 6. Jewel-Crimson Bluefin Tuna Otoro Texture (Rich glossy maguro with subtle fatty pink-white veining!)
function createTunaTextures() {
  const size = 512;
  const diff = makeCanvas(size, size);
  const ctx = diff.getContext('2d');
  const rng = createNoise(3133);

  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, '#9c101e');
  g.addColorStop(0.45, '#c71828');
  g.addColorStop(0.85, '#b51422');
  g.addColorStop(1, '#7a0a16');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 16; i++) {
    const x = i * 36 + rng() * 14;
    ctx.strokeStyle = 'rgba(255, 190, 190, 0.30)';
    ctx.lineWidth = 4 + rng() * 3;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + 22, size * 0.35, x - 22, size * 0.7, x + 10, size);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(diff);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// 7. Sweet Butter-Gold Layered Tamago Omelette Texture (Caramelized top + fluffy golden layers!)
function createTamagoTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, '#d88a1e');
  g.addColorStop(0.18, '#ffd24d');
  g.addColorStop(0.82, '#ffca3b');
  g.addColorStop(1, '#d18218');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 8; i++) {
    const y = 32 + i * 26;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(210, 124, 18, 0.32)' : 'rgba(255, 248, 200, 0.50)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.35, y + 6, size * 0.65, y - 6, size, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 8. Artisanal Vermilion-and-Pearl Striped Ebi Sushi Shrimp Texture!
function createEbiTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff3e6';
  ctx.fillRect(0, 0, size, size);
  // Vivid cooked-shrimp coral-vermilion stripes
  for (let i = 0; i < 6; i++) {
    const x = 14 + i * 42;
    const g = ctx.createLinearGradient(x, 0, x + 26, 0);
    g.addColorStop(0, '#ff592c');
    g.addColorStop(0.5, '#ff7744');
    g.addColorStop(1, '#e83e1c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(x, 0, 26, size, 8);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 9. Crisp Toasted Nori Seaweed + Glossy Koshihikari Rice Grain Textures
function createNoriTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rng = createNoise(9104);
  ctx.fillStyle = '#132419';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(38, 76, 48, 0.36)' : 'rgba(7, 14, 10, 0.44)';
    ctx.fillRect(rng() * size, rng() * size, 2 + rng() * 5, 1.5 + rng() * 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRiceTextures() {
  const size = 256;
  const diff = makeCanvas(size, size);
  const ctx = diff.getContext('2d');
  const bump = makeCanvas(size, size);
  const bctx = bump.getContext('2d');
  const rng = createNoise(7731);

  ctx.fillStyle = '#efe9dc';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#606060';
  bctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 620; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const ang = rng() * Math.PI;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = rng() > 0.32 ? '#fffdf8' : '#e4dbc9';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6.2, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    bctx.save();
    bctx.translate(x, y);
    bctx.rotate(ang);
    bctx.fillStyle = '#dcdcdc';
    bctx.beginPath();
    bctx.ellipse(0, 0, 5.8, 2.9, 0, 0, Math.PI * 2);
    bctx.fill();
    bctx.restore();
  }

  const map = new THREE.CanvasTexture(diff);
  const bumpMap = new THREE.CanvasTexture(bump);
  [map, bumpMap].forEach((t) => {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
  });
  map.colorSpace = THREE.SRGBColorSpace;
  return { map, bumpMap };
}

// 10. Detailed Hand-Painted Maki Cross-Section Faces
function createMakiFaceTexture(kind) {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const cx = 128;
  const cy = 128;

  ctx.fillStyle = '#132419';
  ctx.fillRect(0, 0, size, size);

  // Softly irregular pressed sushi rice ring
  ctx.fillStyle = '#faf5ea';
  ctx.beginPath();
  ctx.arc(cx, cy, 114, 0, Math.PI * 2);
  ctx.fill();

  const rng = createNoise(kind === 'dragon' ? 55 : 22);
  for (let i = 0; i < 240; i++) {
    const a = rng() * Math.PI * 2;
    const r = 46 + rng() * 62;
    ctx.fillStyle = rng() > 0.45 ? 'rgba(202, 190, 166, 0.45)' : 'rgba(255,255,255,0.82)';
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 6.4, 3.3, a, 0, Math.PI * 2);
    ctx.fill();
  }

  if (kind === 'cucumber') {
    ctx.fillStyle = '#257d3d';
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8de07f';
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ebfce0';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18, 9, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'dragon') {
    // Luxurious Dragon Maki Core: Salmon + Creamy Avocado + Golden Tamago + Ikura
    ctx.fillStyle = '#6db840';
    ctx.beginPath();
    ctx.arc(cx - 22, cy + 12, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff6836';
    ctx.beginPath();
    ctx.arc(cx + 20, cy - 10, 35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd64d';
    ctx.beginPath();
    ctx.arc(cx, cy + 22, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff8a00';
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 60, cy + Math.sin(a) * 60, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#c41626';
    ctx.beginPath();
    ctx.roundRect(cx - 42, cy - 42, 84, 84, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 195, 195, 0.42)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 34, cy - 14);
    ctx.lineTo(cx + 34, cy + 18);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 11. Hand-Forged Kurouchi & Rippled Damascus Yanagiba Blade Steel!
function createDamascusTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, '#30343c'); // Dark artisanal hammered Kurouchi spine!
  g.addColorStop(0.32, '#5a6270');
  g.addColorStop(0.58, '#c6d0dc');
  g.addColorStop(0.84, '#f2f6fb');
  g.addColorStop(1, '#ffffff'); // Razor mirror bevel!
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 20; i++) {
    const y = 70 + i * 6.5;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(55, 64, 76, 0.28)' : 'rgba(255, 255, 255, 0.40)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let x = 0; x <= size; x += 10) {
      const wy = y + Math.sin(x * 0.075 + i * 0.65) * 5.0;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 12. Hand-Thrown Speckled Raku Ceramic Pottery Texture (for Matcha Teacup & Sake Flask!)
function createCeramicTexture() {
  const size = 256;
  const c = makeCanvas(size, size);
  const ctx = c.getContext('2d');
  const rng = createNoise(6610);
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, '#443832');
  g.addColorStop(0.45, '#2d2624');
  g.addColorStop(1, '#1d1817');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Subtle kiln-glaze horizontal throwing rings & mineral speckles
  for (let y = 0; y < size; y += 6) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(130, 108, 92, 0.12)' : 'rgba(12, 10, 10, 0.18)';
    ctx.fillRect(0, y, size, 3);
  }
  for (let i = 0; i < 320; i++) {
    ctx.fillStyle = rng() > 0.4 ? 'rgba(186, 152, 118, 0.22)' : 'rgba(14, 12, 12, 0.35)';
    ctx.fillRect(rng() * size, rng() * size, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// 13. Warm Glowing Washi Paper Izakaya Lantern
function createLanternTexture() {
  const c = makeCanvas(256, 256);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#bd221c');
  g.addColorStop(0.28, '#e33b28');
  g.addColorStop(0.52, '#ff7d38');
  g.addColorStop(0.75, '#e33b28');
  g.addColorStop(1, '#ad1c18');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(72, 16, 10, 0.44)';
  ctx.lineWidth = 2.6;
  for (let y = 16; y < 256; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#fff3d4';
  ctx.beginPath();
  ctx.arc(128, 128, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#9e1919';
  ctx.lineWidth = 5;
  ctx.stroke();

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

// 14. Rich Emerald Japanese Sasa Bamboo Leaf Texture
function createSasaLeafTexture() {
  const c = makeCanvas(256, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 256, 128);
  g.addColorStop(0, '#184723');
  g.addColorStop(0.5, '#266b34');
  g.addColorStop(1, '#143b1c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);

  ctx.strokeStyle = 'rgba(176, 232, 148, 0.42)';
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

// 15. Wooden Omakase Ending Plaques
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

function createSteamTexture() {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 58);
  g.addColorStop(0, 'rgba(245, 248, 244, 0.50)');
  g.addColorStop(0.48, 'rgba(232, 238, 232, 0.20)');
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

// Rich Kyoto Omakase Studio PMREM Environment (Crisp clearcoat specular reflections on sashimi, blade & lacquer!)
function createKyotoEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene();
  s.background = new THREE.Color('#140d0a');

  const overhead = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff5e0').multiplyScalar(3.0), side: THREE.DoubleSide })
  );
  overhead.position.set(0.4, 7.5, 3.0);
  overhead.lookAt(0, 0, 0);
  s.add(overhead);

  const lanternBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8838').multiplyScalar(2.4), side: THREE.DoubleSide })
  );
  lanternBounce.position.set(-6.5, 2.8, 2.0);
  lanternBounce.lookAt(0, 0, 0);
  s.add(lanternBounce);

  const coolRim = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 7),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#b0d2ff').multiplyScalar(1.65), side: THREE.DoubleSide })
  );
  coolRim.position.set(6.5, 3.2, 2.8);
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
    slate: createSlateTextures(),
    shoji: createShojiTexture(),
    salmon: createSalmonTextures(),
    tuna: createTunaTextures(),
    tamago: createTamagoTexture(),
    ebi: createEbiTexture(),
    nori: createNoriTexture(),
    rice: createRiceTextures(),
    makiCucumber: createMakiFaceTexture('cucumber'),
    makiTuna: createMakiFaceTexture('tuna'),
    makiDragon: createMakiFaceTexture('dragon'),
    damascus: createDamascusTexture(),
    ceramic: createCeramicTexture(),
    lantern: createLanternTexture(),
    sasaLeaf: createSasaLeafTexture(),
    signMaster: createPlaqueTexture('MASTER', 'ITAMAE OMAKASE!', '#8f1a22', '#ffe8a3', '#ebc56c'),
    signClosed: createPlaqueTexture('CLOSED!', 'KITCHEN CHAOS!', '#f4e8ce', '#9c1922', '#362014'),
    steam: createSteamTexture(),
    spark: createSparkTexture(),
    envMap: createKyotoEnvMap(renderer),
  };
}
