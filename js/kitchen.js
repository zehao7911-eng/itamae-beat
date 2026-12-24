import * as THREE from '../vendor/three.module.min.js';

function createYanagibaBladeGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.052);
  s.lineTo(1.36, -0.052);
  s.quadraticCurveTo(1.68, -0.044, 1.84, 0.052);
  s.lineTo(1.56, 0.078);
  s.lineTo(0, 0.084);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.007,
    bevelSize: 0.007,
    bevelSegments: 2,
  });
}

function createLanternBodyGeometry() {
  const pts = [
    new THREE.Vector2(0.08, -0.34),
    new THREE.Vector2(0.18, -0.28),
    new THREE.Vector2(0.24, -0.14),
    new THREE.Vector2(0.255, 0.0),
    new THREE.Vector2(0.24, 0.14),
    new THREE.Vector2(0.18, 0.28),
    new THREE.Vector2(0.08, 0.34),
  ];
  return new THREE.LatheGeometry(pts, 22);
}

function createSasaLeafGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.56, 0);
  s.quadraticCurveTo(-0.18, 0.21, 0.24, 0.15);
  s.quadraticCurveTo(0.48, 0.08, 0.62, 0);
  s.quadraticCurveTo(0.48, -0.08, 0.24, -0.15);
  s.quadraticCurveTo(-0.18, -0.21, -0.56, 0);
  const geo = new THREE.ShapeGeometry(s, 20);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, (x + 0.56) / 1.18, (y + 0.21) / 0.42);
    // Gentle natural upward leaf curl at tip & edges!
    pos.setZ(i, Math.pow(x * 0.65, 2) * 0.06 + Math.abs(y) * 0.08);
  }
  geo.computeVertexNormals();
  geo.rotateX(-Math.PI / 2);
  return geo;
}

// Sculpted Organic Draped Fish Fillet Geometry with normalized 0..1 UVs so Salmon marbling & Ebi stripes map crisply!
function createDrapedNigiriGeometry(w = 0.215, archH = 0.088, thick = 0.062, len = 0.50) {
  const s = new THREE.Shape();
  const hl = len * 0.5;
  s.moveTo(-hl, 0.01);
  s.quadraticCurveTo(-hl * 0.55, archH * 0.65, 0, archH * 0.72);
  s.quadraticCurveTo(hl * 0.55, archH * 0.65, hl, 0.01);
  s.quadraticCurveTo(hl * 0.96, archH * 0.75 + thick * 0.65, hl * 0.48, archH + thick);
  s.quadraticCurveTo(0, archH + thick * 1.18, -hl * 0.48, archH + thick);
  s.quadraticCurveTo(-hl * 0.96, archH * 0.75 + thick * 0.65, -hl, 0.01);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: w,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 18,
  });
  geo.translate(0, 0, -w * 0.5);
  geo.rotateY(Math.PI / 2);

  // Normalize UVs cleanly across the fillet width (X) and curved length (Z) so fish marbling & shrimp stripes shine!
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const dx = Math.max(0.001, bb.max.x - bb.min.x);
  const dz = Math.max(0.001, bb.max.z - bb.min.z);
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getZ(i) - bb.min.z) / dz;
    const v = (pos.getX(i) - bb.min.x) / dx;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
  return geo;
}

// Softly Rounded Tamago Pillow Geometry with normalized 0..1 UVs!
function createTamagoGeometry(w = 0.20, h = 0.14, d = 0.44) {
  const s = new THREE.Shape();
  const hd = d * 0.5;
  s.moveTo(-hd + 0.04, 0);
  s.lineTo(hd - 0.04, 0);
  s.quadraticCurveTo(hd, 0, hd, 0.045);
  s.lineTo(hd, h - 0.045);
  s.quadraticCurveTo(hd, h, hd - 0.05, h);
  s.lineTo(-hd + 0.05, h);
  s.quadraticCurveTo(-hd, h, -hd, h - 0.045);
  s.lineTo(-hd, 0.045);
  s.quadraticCurveTo(-hd, 0, -hd + 0.04, 0);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: w,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 3,
  });
  geo.translate(0, 0, -w * 0.5);
  geo.rotateY(Math.PI / 2);

  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const dy = Math.max(0.001, bb.max.y - bb.min.y);
  const dz = Math.max(0.001, bb.max.z - bb.min.z);
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getZ(i) - bb.min.z) / dz, (pos.getY(i) - bb.min.y) / dy);
  }
  uv.needsUpdate = true;
  return geo;
}

// Snug Contoured Curved Nori Belt wrapping Tamago cleanly (Zero blocky overhang!)
function createContouredBeltGeometry(w = 0.068, h = 0.20, d = 0.465) {
  const s = new THREE.Shape();
  const hd = d * 0.5;
  const t = 0.014;
  s.moveTo(-hd, 0);
  s.lineTo(-hd, h - 0.035);
  s.quadraticCurveTo(-hd, h, -hd + 0.04, h);
  s.lineTo(hd - 0.04, h);
  s.quadraticCurveTo(hd, h, hd, h - 0.035);
  s.lineTo(hd, 0);
  s.lineTo(hd - t, 0);
  s.lineTo(hd - t, h - 0.035);
  s.quadraticCurveTo(hd - t, h - t, hd - 0.04, h - t);
  s.lineTo(-hd + 0.04, h - t);
  s.quadraticCurveTo(-hd + t, h - t, -hd + t, h - 0.035);
  s.lineTo(-hd + t, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  geo.translate(0, 0, -w * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

function createTeacupGeometry() {
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.125, 0),
    new THREE.Vector2(0.165, 0.06),
    new THREE.Vector2(0.185, 0.23),
    new THREE.Vector2(0.172, 0.34),
    new THREE.Vector2(0.152, 0.34),
    new THREE.Vector2(0.145, 0.06),
  ];
  return new THREE.LatheGeometry(pts, 22);
}

function createSakeFlaskGeometry() {
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.13, 0),
    new THREE.Vector2(0.19, 0.14),
    new THREE.Vector2(0.18, 0.30),
    new THREE.Vector2(0.085, 0.44),
    new THREE.Vector2(0.068, 0.56),
    new THREE.Vector2(0.092, 0.64),
    new THREE.Vector2(0.072, 0.64),
    new THREE.Vector2(0.055, 0.54),
  ];
  return new THREE.LatheGeometry(pts, 22);
}

function createFlutedDishGeometry() {
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.15, 0),
    new THREE.Vector2(0.22, 0.03),
    new THREE.Vector2(0.24, 0.075),
    new THREE.Vector2(0.215, 0.075),
    new THREE.Vector2(0.19, 0.032),
    new THREE.Vector2(0.001, 0.025),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

// Curated Breathable 9-Slot Michelin Omakase Moritsuke Arrangement (ZERO messy double-stacking!)
const MICHELIN_SLOTS = [
  // Front Row: 5 gracefully spaced diagonal Nigiri slots
  { x: -0.68, y: 0.060, z: 0.20, rotY: 0.32, kind: 'front' },
  { x: -0.34, y: 0.060, z: 0.18, rotY: 0.26, kind: 'front' },
  { x: 0.00, y: 0.060, z: 0.16, rotY: 0.22, kind: 'front' },
  { x: 0.34, y: 0.060, z: 0.18, rotY: 0.18, kind: 'front' },
  { x: 0.68, y: 0.060, z: 0.20, rotY: 0.14, kind: 'front' },
  // Back Elevated Tier: 4 stately Maki / Dragon showcase slots on stepped lacquer riser!
  { x: -0.54, y: 0.125, z: -0.20, rotY: 0.10, kind: 'back' },
  { x: -0.18, y: 0.125, z: -0.22, rotY: 0.04, kind: 'back' },
  { x: 0.18, y: 0.125, z: -0.22, rotY: -0.04, kind: 'back' },
  { x: 0.54, y: 0.125, z: -0.20, rotY: -0.10, kind: 'back' },
];

export class ItamaeKitchenScene {
  constructor(renderer, textures) {
    this.renderer = renderer;
    this.textures = textures;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#150c09');
    this.scene.fog = new THREE.FogExp2('#150c09', 0.034);
    this.scene.environment = textures.envMap;

    // Cinematic lower ~26-degree Chef's-Eye Kyoto Counter Camera (HUGE 3D depth & silhouette!)
    this.camera = new THREE.PerspectiveCamera(40, 390 / 844, 0.1, 40);
    this.baseCamPos = new THREE.Vector3(0, 2.85, 5.25);
    this.baseLookAt = new THREE.Vector3(0, 0.44, -0.38);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.baseLookAt);

    // State
    this.course = 1;
    this.comboHeat = 0;
    this.beatPulse = 0;
    this.shakeTime = 0;
    this.shakeAmp = 0;
    this.camKick = new THREE.Vector3();
    this.boardRecoil = 0;
    this.endingMode = null; // null | 'victory' | 'chaos'
    this.endingTime = 0;

    // Active Hero Ingredient state (slides smoothly onto board!)
    this.currentIngredientType = 'salmon';
    this.ingredientSegments = [];
    this.ingredientSquash = 0;
    this.ingredientSlideIn = 0;
    this.searAmount = 0;

    // Knife & 3D Slash Ribbon animation state
    this.knifeAnim = 0;
    this.knifeAnimType = 'slice';
    this.bladeFlashLife = 0;
    this.boardRippleLife = 0;
    this.platterRippleLife = 0;

    // Torch animation state
    this.torchPresent = 0;
    this.torchActive = false;

    // Flying cut pieces + Curated 9-slot Michelin Platter!
    this.flyingSlices = [];
    this.platedSlots = new Array(MICHELIN_SLOTS.length).fill(null);
    this.totalPlatedHits = 0;

    // Ambient Steam, Burst Sparks/Droplets, and Fever Sakura/Gold-Leaf Petals!
    this.steamPuffs = [];
    this.particles = [];
    this.sakuraPetals = [];

    this._initMaterials();
    this._initSharedGeos();
    this._initLighting();
    this._buildKyotoBarArchitecture();
    this._buildLanternsAndCounterProps();
    this._buildMichelinSlatePlatter();
    this._buildHeroIngredientStage();
    this._buildDamascusKnife();
    this._buildAburiTorch();
    this._buildCutGuideAndHalo();
    this._buildEndingProps();
    this._buildSteamSakuraAndParticles();

    // Load gleaming King Salmon showcase fillet immediately on Ready screen!
    this.setIngredient('salmon', 5);
  }

  _initSharedGeos() {
    this.geos = {
      drapedNigiri: createDrapedNigiriGeometry(0.215, 0.088, 0.062, 0.50),
      tamago: createTamagoGeometry(0.20, 0.135, 0.43),
      noriBelt: createContouredBeltGeometry(0.066, 0.195, 0.46),
      ricePillow: new THREE.SphereGeometry(0.155, 16, 14),
      ikuraPearl: new THREE.SphereGeometry(0.032, 10, 10),
      scallionBit: new THREE.CylinderGeometry(0.018, 0.018, 0.012, 8),
    };
  }

  _initMaterials() {
    const t = this.textures;
    this.mats = {
      hinoki: new THREE.MeshStandardMaterial({
        map: t.hinoki.map,
        bumpMap: t.hinoki.bumpMap,
        bumpScale: 0.028,
        roughness: 0.56,
        metalness: 0.02,
      }),
      hinokiDark: new THREE.MeshStandardMaterial({
        map: t.hinoki.map,
        color: '#a87d48',
        roughness: 0.64,
      }),
      counterWood: new THREE.MeshStandardMaterial({
        map: t.counterWood.map,
        bumpMap: t.counterWood.bumpMap,
        bumpScale: 0.03,
        roughness: 0.34,
        metalness: 0.08,
      }),
      slate: new THREE.MeshStandardMaterial({
        map: t.slate.map,
        bumpMap: t.slate.bumpMap,
        bumpScale: 0.035,
        roughness: 0.46,
        metalness: 0.18,
      }),
      shoji: new THREE.MeshStandardMaterial({
        map: t.shoji,
        emissiveMap: t.shoji,
        emissive: '#e69442',
        emissiveIntensity: 0.34,
        roughness: 0.88,
      }),
      norenCloth: new THREE.MeshStandardMaterial({
        color: '#6b141d',
        roughness: 0.86,
        metalness: 0.02,
      }),
      lacquerBlack: new THREE.MeshPhysicalMaterial({
        color: '#141010',
        roughness: 0.16,
        metalness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.10,
      }),
      lacquerRed: new THREE.MeshPhysicalMaterial({
        color: '#911622',
        roughness: 0.22,
        metalness: 0.10,
        clearcoat: 0.9,
        clearcoatRoughness: 0.14,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#f2c968',
        roughness: 0.24,
        metalness: 0.90,
      }),
      goldLeaf: new THREE.MeshStandardMaterial({
        color: '#ffe37a',
        emissive: '#b87612',
        emissiveIntensity: 0.25,
        roughness: 0.16,
        metalness: 0.96,
      }),
      damascus: new THREE.MeshPhysicalMaterial({
        map: t.damascus,
        color: '#f5f8fc',
        roughness: 0.14,
        metalness: 0.96,
        clearcoat: 0.65,
        clearcoatRoughness: 0.08,
      }),
      ebony: new THREE.MeshStandardMaterial({
        color: '#211410',
        roughness: 0.42,
        metalness: 0.08,
      }),
      // MOUTH-WATERING WET-GLAZED PHYSICAL FOOD MATERIALS!
      salmon: new THREE.MeshPhysicalMaterial({
        map: t.salmon.map,
        bumpMap: t.salmon.bumpMap,
        bumpScale: 0.022,
        roughness: 0.24,
        metalness: 0.04,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
        emissive: '#471504',
        emissiveIntensity: 0.04,
      }),
      tuna: new THREE.MeshPhysicalMaterial({
        map: t.tuna,
        roughness: 0.22,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.10,
      }),
      ebi: new THREE.MeshPhysicalMaterial({
        map: t.ebi,
        roughness: 0.28,
        metalness: 0.04,
        clearcoat: 0.85,
        clearcoatRoughness: 0.16,
      }),
      ebiTail: new THREE.MeshPhysicalMaterial({
        color: '#e82c1e',
        roughness: 0.26,
        clearcoat: 0.9,
      }),
      tamago: new THREE.MeshPhysicalMaterial({
        map: t.tamago,
        roughness: 0.36,
        metalness: 0.02,
        clearcoat: 0.35,
        clearcoatRoughness: 0.28,
      }),
      nori: new THREE.MeshStandardMaterial({
        map: t.nori,
        roughness: 0.72,
        metalness: 0.04,
      }),
      rice: new THREE.MeshStandardMaterial({
        map: t.rice.map,
        bumpMap: t.rice.bumpMap,
        bumpScale: 0.032,
        roughness: 0.42,
        metalness: 0.03,
      }),
      makiCucumber: new THREE.MeshStandardMaterial({
        map: t.makiCucumber,
        roughness: 0.30,
      }),
      makiDragon: new THREE.MeshStandardMaterial({
        map: t.makiDragon,
        roughness: 0.26,
      }),
      avocado: new THREE.MeshPhysicalMaterial({
        color: '#6bb842',
        roughness: 0.30,
        clearcoat: 0.55,
      }),
      scallion: new THREE.MeshStandardMaterial({
        color: '#4ea836',
        roughness: 0.38,
      }),
      ikura: new THREE.MeshPhysicalMaterial({
        color: '#ff6614',
        emissive: '#b83200',
        emissiveIntensity: 0.26,
        roughness: 0.08,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
      }),
      wasabi: new THREE.MeshStandardMaterial({
        color: '#7eb546',
        roughness: 0.72,
      }),
      ginger: new THREE.MeshPhysicalMaterial({
        color: '#f5b8a8',
        roughness: 0.32,
        clearcoat: 0.55,
      }),
      ceramic: new THREE.MeshPhysicalMaterial({
        map: t.ceramic,
        roughness: 0.36,
        metalness: 0.10,
        clearcoat: 0.55,
        clearcoatRoughness: 0.24,
      }),
      matcha: new THREE.MeshPhysicalMaterial({
        color: '#4c8e30',
        roughness: 0.16,
        clearcoat: 0.9,
      }),
      soy: new THREE.MeshPhysicalMaterial({
        color: '#190603',
        roughness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.02,
      }),
      sasaLeaf: new THREE.MeshPhysicalMaterial({
        map: t.sasaLeaf,
        roughness: 0.38,
        clearcoat: 0.45,
        side: THREE.DoubleSide,
      }),
      lanternLeft: new THREE.MeshStandardMaterial({
        map: t.lantern,
        emissive: '#ff5d26',
        emissiveIntensity: 0.90,
        roughness: 0.52,
      }),
      lanternRight: new THREE.MeshStandardMaterial({
        map: t.lantern,
        emissive: '#ff8a36',
        emissiveIntensity: 0.45,
        roughness: 0.52,
      }),
      sakura: new THREE.MeshStandardMaterial({
        color: '#ffb7c9',
        emissive: '#ff7098',
        emissiveIntensity: 0.18,
        roughness: 0.45,
        side: THREE.DoubleSide,
      }),
      charred: new THREE.MeshStandardMaterial({
        color: '#1c1816',
        roughness: 0.94,
      }),
      signMaster: new THREE.MeshStandardMaterial({
        map: t.signMaster,
        roughness: 0.36,
      }),
      signClosed: new THREE.MeshStandardMaterial({
        map: t.signClosed,
        roughness: 0.42,
      }),
    };
  }

  _initLighting() {
    const hemi = new THREE.HemisphereLight('#ffebd0', '#29160e', 0.90);
    this.scene.add(hemi);

    // Sculpted Overhead Sushi Counter Key Light (crisp shadows, zero white-wood blowout!)
    this.keyLight = new THREE.DirectionalLight('#ffe4be', 1.85);
    this.keyLight.position.set(1.8, 5.2, 3.8);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1.5;
    this.keyLight.shadow.camera.far = 14;
    this.keyLight.shadow.camera.left = -2.4;
    this.keyLight.shadow.camera.right = 2.4;
    this.keyLight.shadow.camera.top = 2.8;
    this.keyLight.shadow.camera.bottom = -2.4;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    // Warm Golden-Amber Shoji / Lantern Backlight Rim!
    this.lanternLight = new THREE.PointLight('#ff8c3e', 1.85, 10, 1.5);
    this.lanternLight.position.set(0, 1.95, -2.0);
    this.scene.add(this.lanternLight);

    // Crisp Cool-Silver Culinary Rim Light for Clearcoat Fish & Damascus Steel Reflections!
    const rimLight = new THREE.DirectionalLight('#bfd8ff', 0.95);
    rimLight.position.set(-3.4, 2.4, 2.6);
    this.scene.add(rimLight);

    // Dynamic Roaring Aburi Culinary Torch Flame Light
    this.torchLight = new THREE.PointLight('#ff9824', 0, 4.4, 1.6);
    this.torchLight.position.set(0.10, 0.78, 0.25);
    this.scene.add(this.torchLight);
  }

  _buildKyotoBarArchitecture() {
    // Rich Rubbed-Cedar Sushi Counter Surface (receives shadows only)
    const counter = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 9), this.mats.counterWood);
    counter.position.set(0, -0.2, -0.6);
    counter.receiveShadow = true;
    this.scene.add(counter);

    // Traditional Elevated Cedar Tsukedai Serving Ledge
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(8, 0.18, 1.45), this.mats.counterWood);
    ledge.position.set(0, 0.06, -1.75);
    ledge.receiveShadow = true;
    this.scene.add(ledge);

    // Warm Backlit Japanese Shoji Paper Kumiko Window behind the sushi counter!
    this.shojiMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 3.4), this.mats.shoji);
    this.shojiMesh.position.set(0, 1.88, -2.65);
    this.scene.add(this.shojiMesh);

    // Dark cedar framing beams bordering the Shoji window
    [-2.0, 2.0].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.2, 0.24), this.mats.ebony);
      pillar.position.set(px, 2.0, -2.55);
      this.scene.add(pillar);
    });
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.22, 0.28), this.mats.ebony);
    topBeam.position.set(0, 3.25, -2.42);
    this.scene.add(topBeam);

    // Traditional Hanging Crimson Kyoto Noren Curtain Valance Panels across upper edge!
    for (let i = -2; i <= 2; i++) {
      const flap = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.56, 0.03), this.mats.norenCloth);
      flap.position.set(i * 0.74, 2.86, -2.28);
      this.scene.add(flap);
      const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.03, 0.035), this.mats.brass);
      goldTrim.position.set(i * 0.74, 2.60, -2.28);
      this.scene.add(goldTrim);
    }

    // HERO SCULPTED CHAMFERED HON-HINOKI CYPRESS CUTTING BOARD (Foreground Center z = 0.36!)
    this.boardGroup = new THREE.Group();
    this.boardGroup.position.set(0, 0.11, 0.36);
    this.scene.add(this.boardGroup);

    // Main Hinoki block + darker end-grain side caps + subtle brass corner inlay!
    const boardMain = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.18, 1.32), this.mats.hinoki);
    boardMain.castShadow = true;
    boardMain.receiveShadow = true;
    this.boardGroup.add(boardMain);

    const boardBevel = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.07, 1.38), this.mats.hinokiDark);
    boardBevel.position.y = -0.055;
    boardBevel.castShadow = true;
    this.boardGroup.add(boardBevel);

    // Subtle etched golden Sweet-Spot Cutting Guide Groove inlaid into the Hinoki board!
    const groove = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.004, 1.04),
      new THREE.MeshBasicMaterial({ color: '#c48d44', transparent: true, opacity: 0.45 })
    );
    groove.position.set(0.24, 0.092, 0);
    this.boardGroup.add(groove);

    // Artisanal red Hanko chef seal engraved in front-right corner of board
    const stamp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.008, 0.12), this.mats.lacquerRed);
    stamp.position.set(0.88, 0.092, 0.48);
    this.boardGroup.add(stamp);

    // Expanding Golden Board-Impact Shockwave Ring (flashes on every hit!)
    this.boardRippleMat = new THREE.MeshBasicMaterial({
      color: '#ffe484',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.boardRipple = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.26, 36), this.boardRippleMat);
    this.boardRipple.rotation.x = -Math.PI / 2;
    this.boardRipple.position.set(0.20, 0.098, 0);
    this.boardGroup.add(this.boardRipple);
  }

  _buildLanternsAndCounterProps() {
    // 1. Swaying Warm Washi Paper Izakaya Lanterns framing left & right edges
    const lanternGeo = createLanternBodyGeometry();
    const makeLantern = (x, mat) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, 2.52, -1.92);
      this.scene.add(pivot);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.50, 8), this.mats.ebony);
      cord.position.y = -0.25;
      pivot.add(cord);
      const body = new THREE.Mesh(lanternGeo, mat);
      body.position.y = -0.74;
      pivot.add(body);
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.065, 16), this.mats.lacquerBlack);
      topCap.position.y = -0.40;
      pivot.add(topCap);
      const botCap = topCap.clone();
      botCap.position.y = -1.08;
      pivot.add(botCap);
      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.030, 0.22, 10), this.mats.goldLeaf);
      tassel.position.y = -1.22;
      pivot.add(tassel);
      return pivot;
    };

    this.lanternL = makeLantern(-1.14, this.mats.lanternLeft);
    this.lanternR = makeLantern(1.14, this.mats.lanternRight);

    // 2. Sculpted Fluted Ceramic Soy Dish (Left edge beside cutting board)
    const soyGroup = new THREE.Group();
    soyGroup.position.set(-1.12, 0.0, -0.42);
    this.scene.add(soyGroup);
    const dish = new THREE.Mesh(createFlutedDishGeometry(), this.mats.lacquerBlack);
    dish.castShadow = true;
    soyGroup.add(dish);
    const soyPool = new THREE.Mesh(new THREE.CircleGeometry(0.19, 22), this.mats.soy);
    soyPool.rotation.x = -Math.PI / 2;
    soyPool.position.y = 0.044;
    soyGroup.add(soyPool);

    // 3. Artisanal Raku Ceramic Sake Flask (Tokkuri) back-left + Matcha Teacup back-right!
    const sake = new THREE.Mesh(createSakeFlaskGeometry(), this.mats.ceramic);
    sake.position.set(-1.16, 0.14, -1.36);
    sake.castShadow = true;
    this.scene.add(sake);
    const sakeRibbon = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.012, 8, 18), this.mats.lacquerRed);
    sakeRibbon.rotation.x = Math.PI / 2;
    sakeRibbon.position.set(-1.16, 0.62, -1.36);
    this.scene.add(sakeRibbon);

    const cupGroup = new THREE.Group();
    cupGroup.position.set(1.16, 0.0, -0.52);
    this.scene.add(cupGroup);
    const cup = new THREE.Mesh(createTeacupGeometry(), this.mats.ceramic);
    cup.castShadow = true;
    cupGroup.add(cup);
    const teaSurf = new THREE.Mesh(new THREE.CircleGeometry(0.152, 20), this.mats.matcha);
    teaSurf.rotation.x = -Math.PI / 2;
    teaSurf.position.y = 0.29;
    cupGroup.add(teaSurf);

    // 4. Sculpted Organic Wasabi Mound + Curled Pickled Ginger Rosette on upper-left of cutting board!
    const wasabi = new THREE.Mesh(new THREE.DodecahedronGeometry(0.068, 1), this.mats.wasabi);
    wasabi.scale.set(1.15, 0.72, 1.0);
    wasabi.position.set(-0.84, 0.125, -0.44);
    wasabi.castShadow = true;
    this.boardGroup.add(wasabi);

    // Delicate layered shaved Pickled Ginger (Gari) petals nested cleanly on a mini shiso leaf!
    const miniLeaf = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), this.mats.sasaLeaf);
    miniLeaf.rotation.x = -Math.PI / 2;
    miniLeaf.position.set(-0.68, 0.094, -0.45);
    this.boardGroup.add(miniLeaf);
    for (let i = 0; i < 4; i++) {
      const petal = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 8, 0, Math.PI, 0, Math.PI * 0.55), this.mats.ginger);
      petal.scale.set(1.25, 0.38, 0.92);
      petal.position.set(-0.69 + i * 0.016, 0.098 + i * 0.012, -0.45 + (i % 2 === 0 ? -0.012 : 0.012));
      petal.rotation.set(0.25, 0.6 + i * 0.85, 0.18);
      this.boardGroup.add(petal);
    }

    // 5. Ebony & Gold Chopsticks on Crimson Ceramic Rest (front-left)
    const rest = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.048, 0.068), this.mats.lacquerRed);
    rest.position.set(-0.98, 0.024, 0.88);
    this.scene.add(rest);
    [-0.022, 0.022].forEach((off) => {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.017, 0.88, 10), this.mats.lacquerBlack);
      stick.rotation.z = Math.PI / 2;
      stick.position.set(-0.74, 0.062, 0.88 + off);
      stick.castShadow = true;
      this.scene.add(stick);
    });
  }

  _buildMichelinSlatePlatter() {
    // LUXURY KYOTO BLACK-SLATE & GOLD-LACQUERED TWO-TIER OMAKASE STAGE (z = -0.96)
    this.platterGroup = new THREE.Group();
    this.platterGroup.position.set(0, 0.22, -0.96);
    this.scene.add(this.platterGroup);

    // Main Hand-Hewn Black Slate Slab (1.92 wide x 0.88 deep — generous breathable luxury proportions!)
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.085, 0.88), this.mats.slate);
    slab.castShadow = true;
    slab.receiveShadow = true;
    this.platterGroup.add(slab);

    // Delicate 24K Gold-Leaf Lacquer Trim Frame (Makie edge accent!)
    const goldRim = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.026, 0.92), this.mats.goldLeaf);
    goldRim.position.y = -0.038;
    this.platterGroup.add(goldRim);

    // Sleek elevated Back-Row Lacquer Riser Bar (elevates back row gracefully for true Michelin depth!)
    const riser = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.068, 0.34), this.mats.lacquerBlack);
    riser.position.set(0, 0.072, -0.21);
    riser.castShadow = true;
    riser.receiveShadow = true;
    this.platterGroup.add(riser);

    const riserTrim = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.012, 0.355), this.mats.goldLeaf);
    riserTrim.position.set(0, 0.106, -0.21);
    this.platterGroup.add(riserTrim);

    // Arched Kyoto Black Lacquer Geta Bridge Feet
    [-0.68, 0.68].forEach((fx) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.15, 0.72), this.mats.lacquerBlack);
      foot.position.set(fx, -0.125, 0);
      foot.castShadow = true;
      this.platterGroup.add(foot);
    });

    // ONE graceful sculpted Sasa Bamboo Leaf sweeping artistically across the back-left corner (contained cleanly!)
    const leafGeo = createSasaLeafGeometry();
    const leaf = new THREE.Mesh(leafGeo, this.mats.sasaLeaf);
    leaf.position.set(-0.24, 0.048, 0.06);
    leaf.rotation.y = 0.12;
    leaf.scale.set(1.22, 1.0, 1.12);
    leaf.receiveShadow = true;
    this.platterGroup.add(leaf);

    // Delicate Gold Landing Ripple Ring when a freshly cut sushi arrives on the Black Slate!
    this.platterRippleMat = new THREE.MeshBasicMaterial({
      color: '#ffe484',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.platterRipple = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.20, 32), this.platterRippleMat);
    this.platterRipple.rotation.x = -Math.PI / 2;
    this.platterRipple.position.set(0, 0.07, 0);
    this.platterGroup.add(this.platterRipple);
  }

  _buildHeroIngredientStage() {
    this.ingredientAnchor = new THREE.Group();
    this.ingredientAnchor.position.set(0, 0.21, 0.36);
    this.scene.add(this.ingredientAnchor);
  }

  // HIGH-CRAFT ORGANIC 3D SUSHI BUILDER (Zero boxy bricks — MeshPhysicalMaterial clearcoat!)
  _createSingleSliceMesh(type) {
    const grp = new THREE.Group();

    if (type === 'cucumber' || type === 'dragon') {
      const faceMat = type === 'dragon' ? this.mats.makiDragon : this.mats.makiCucumber;
      const r = type === 'dragon' ? 0.22 : 0.195;
      const thick = 0.21;
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, thick, 28),
        [this.mats.nori, faceMat, faceMat]
      );
      roll.rotation.z = Math.PI / 2;
      roll.position.y = r;
      roll.castShadow = true;
      roll.receiveShadow = true;
      grp.add(roll);

      if (type === 'dragon') {
        // Curved Emerald Avocado Crest + Translucent Glossy Ikura Roe Cluster + 24K Gold Leaf!
        const avo = new THREE.Mesh(this.geos.drapedNigiri, this.mats.avocado);
        avo.scale.set(0.88, 0.45, 0.72);
        avo.position.y = r * 1.88;
        grp.add(avo);
        for (let i = -1; i <= 1; i++) {
          const roe = new THREE.Mesh(this.geos.ikuraPearl, this.mats.ikura);
          roe.position.set(i * 0.032, r * 2.08 + (i === 0 ? 0.02 : 0), i * 0.068);
          grp.add(roe);
        }
        const gold = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.012, 0.055), this.mats.goldLeaf);
        gold.position.set(0.02, r * 2.22, 0);
        gold.rotation.set(0.25, 0.6, 0.18);
        grp.add(gold);
      }
      grp.userData.sushiKind = type === 'cucumber' ? 'maki' : 'dragon';
      return grp;
    }

    if (type === 'tamago') {
      // Softly rounded butter-gold Tamago pillow over bumpy Shari rice + snug curved Nori ribbon!
      const rice = new THREE.Mesh(this.geos.ricePillow, this.mats.rice);
      rice.scale.set(0.64, 0.46, 1.06);
      rice.position.y = 0.064;
      grp.add(rice);

      const egg = new THREE.Mesh(this.geos.tamago, this.mats.tamago);
      egg.position.y = 0.072;
      egg.castShadow = true;
      grp.add(egg);

      const belt = new THREE.Mesh(this.geos.noriBelt, this.mats.nori);
      belt.position.y = 0.028;
      grp.add(belt);

      grp.userData.sushiKind = 'nigiri';
      return grp;
    }

    if (type === 'ebi') {
      // Artisanal Curved Vermilion-and-Ivory Ebi Sushi Shrimp with Fanned Crimson Tail!
      const rice = new THREE.Mesh(this.geos.ricePillow, this.mats.rice);
      rice.scale.set(0.64, 0.46, 1.04);
      rice.position.y = 0.064;
      grp.add(rice);

      const shrimp = new THREE.Mesh(this.geos.drapedNigiri, this.mats.ebi);
      shrimp.position.y = 0.056;
      shrimp.castShadow = true;
      grp.add(shrimp);

      // Fanned Twin-Lobe Crimson Shrimp Tail!
      [-0.042, 0.042].forEach((tx) => {
        const lobe = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.13, 8), this.mats.ebiTail);
        lobe.rotation.x = Math.PI / 2 + 0.35;
        lobe.rotation.z = tx < 0 ? 0.38 : -0.38;
        lobe.position.set(tx, 0.125, -0.28);
        grp.add(lobe);
      });

      grp.userData.sushiKind = 'nigiri';
      return grp;
    }

    if (type === 'tuna') {
      // Glossy Wet-Glazed Bluefin Tuna Otoro draped over rounded rice cushion + wasabi dot!
      const rice = new THREE.Mesh(this.geos.ricePillow, this.mats.rice);
      rice.scale.set(0.66, 0.48, 1.06);
      rice.position.y = 0.066;
      rice.castShadow = true;
      grp.add(rice);

      const fillet = new THREE.Mesh(this.geos.drapedNigiri, this.mats.tuna);
      fillet.position.y = 0.056;
      fillet.castShadow = true;
      grp.add(fillet);

      // Delicate speck of grated emerald wasabi on top
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), this.mats.wasabi);
      dot.position.set(0, 0.215, 0.02);
      grp.add(dot);

      grp.userData.sushiKind = 'nigiri';
      return grp;
    }

    // Default: Wet-Glazed Marbled King Salmon Nigiri with fresh chopped emerald Scallion garnish!
    const rice = new THREE.Mesh(this.geos.ricePillow, this.mats.rice);
    rice.scale.set(0.66, 0.48, 1.08);
    rice.position.y = 0.066;
    rice.castShadow = true;
    grp.add(rice);

    const salmonMat = this.mats.salmon.clone();
    const fillet = new THREE.Mesh(this.geos.drapedNigiri, salmonMat);
    fillet.position.y = 0.056;
    fillet.castShadow = true;
    grp.add(fillet);

    // 3 tiny chopped emerald scallion rings crowning the marbled King Salmon
    [[-0.02, 0.04], [0.025, -0.02], [-0.01, -0.05]].forEach(([sx, sz]) => {
      const bit = new THREE.Mesh(this.geos.scallionBit, this.mats.scallion);
      bit.position.set(sx, 0.218, sz);
      grp.add(bit);
    });

    grp.userData.salmonMat = salmonMat;
    grp.userData.sushiKind = 'nigiri';
    return grp;
  }

  // Upgrade an already-plated sushi piece with luxury Michelin Ikura Pearls & 24K Gold Leaf!
  _garnishPlatedPiece(pieceMesh, seared = false) {
    if (seared && pieceMesh.userData.salmonMat) {
      pieceMesh.userData.salmonMat.color.set('#c47032');
      pieceMesh.userData.salmonMat.emissive.set('#963a08');
      pieceMesh.userData.salmonMat.emissiveIntensity = 0.26;
    }
    const count = pieceMesh.userData.garnishCount || 0;
    if (count < 2) {
      const yTop = pieceMesh.userData.sushiKind === 'maki' ? 0.23 : 0.22;
      const roe = new THREE.Mesh(this.geos.ikuraPearl, this.mats.ikura);
      roe.position.set((count - 0.5) * 0.055, yTop, (count % 2 === 0 ? 0.03 : -0.03));
      pieceMesh.add(roe);

      const gold = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.01, 0.042), this.mats.goldLeaf);
      gold.position.set((0.5 - count) * 0.04, yTop + 0.025, 0);
      gold.rotation.set(0.3, count * 1.1, 0.2);
      pieceMesh.add(gold);
      pieceMesh.userData.garnishCount = count + 1;
    }
  }

  setIngredient(type, segmentCount = 5) {
    while (this.ingredientAnchor.children.length > 0) {
      this.ingredientAnchor.remove(this.ingredientAnchor.children[0]);
    }
    this.ingredientSegments = [];
    this.currentIngredientType = type;
    this.searAmount = 0;

    const isMaki = type === 'cucumber' || type === 'dragon';
    const spacing = isMaki ? 0.212 : 0.222;
    const totalW = (segmentCount - 1) * spacing;
    for (let i = 0; i < segmentCount; i++) {
      const seg = this._createSingleSliceMesh(type);
      seg.position.x = -totalW * 0.5 + i * spacing;
      this.ingredientAnchor.add(seg);
      this.ingredientSegments.push(seg);
    }

    this.ingredientAnchor.rotation.y = isMaki ? -0.18 : 0;
    this.ingredientSquash = 1.0;
    this.ingredientSlideIn = 1.0; // Glides briskly onto the Hinoki board from the left!
  }

  _buildDamascusKnife() {
    this.knifeGroup = new THREE.Group();
    this.scene.add(this.knifeGroup);

    const blade = new THREE.Mesh(createYanagibaBladeGeometry(), this.mats.damascus);
    blade.position.set(-0.35, 0, -0.008);
    blade.castShadow = true;
    this.knifeGroup.add(blade);

    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.13, 8), this.mats.brass);
    ferrule.rotation.z = Math.PI / 2;
    ferrule.position.set(-0.41, 0.01, 0);
    this.knifeGroup.add(ferrule);

    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.64, 8), this.mats.ebony);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(-0.79, 0.01, 0);
    handle.castShadow = true;
    this.knifeGroup.add(handle);

    // RAZOR-SLIM ANIME KATANA STEEL FLASH CRESCENT (crisp narrow glint — never a giant white fan!)
    const flashGeo = new THREE.RingGeometry(0.56, 0.64, 32, 1, -0.45, Math.PI * 0.92);
    this.bladeFlashMat = new THREE.MeshBasicMaterial({
      color: '#fff6d4',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.bladeFlash = new THREE.Mesh(flashGeo, this.bladeFlashMat);
    this.bladeFlash.position.set(0.20, 0.44, 0.38);
    this.bladeFlash.rotation.set(-0.65, 0.25, -0.35);
    this.scene.add(this.bladeFlash);

    this.knifeIdlePos = new THREE.Vector3(0.52, 0.25, 0.86);
    this.knifeIdleRot = new THREE.Euler(-Math.PI / 2 + 0.16, 0.14, -2.84);
    this.knifeGroup.position.copy(this.knifeIdlePos);
    this.knifeGroup.rotation.copy(this.knifeIdleRot);
  }

  _buildAburiTorch() {
    this.torchGroup = new THREE.Group();
    this.torchGroup.position.set(1.95, 1.35, 0.55);
    this.torchGroup.visible = false;
    this.scene.add(this.torchGroup);

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.118, 0.42, 18), this.mats.lacquerBlack);
    body.rotation.z = 0.68;
    body.castShadow = true;
    this.torchGroup.add(body);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.082, 0.14, 16), this.mats.brass);
    collar.rotation.z = 0.68;
    collar.position.set(-0.18, 0.19, 0);
    this.torchGroup.add(collar);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.046, 0.34, 14), this.mats.damascus);
    nozzle.rotation.z = 2.08;
    nozzle.position.set(-0.35, 0.07, 0);
    this.torchGroup.add(nozzle);

    // Multi-layered Downward-Roaring Cyan + Golden-Amber Aburi Flame Jet!
    this.flameGroup = new THREE.Group();
    this.flameGroup.position.set(-0.51, -0.04, 0);
    this.flameGroup.rotation.z = 2.08;
    this.flameGroup.visible = false;
    this.torchGroup.add(this.flameGroup);

    const outerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.18, 0.78, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#ff9020',
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    outerFlame.position.y = 0.39;
    this.flameGroup.add(outerFlame);

    const innerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.082, 0.48, 14),
      new THREE.MeshBasicMaterial({
        color: '#88ebff',
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    innerFlame.position.y = 0.24;
    this.flameGroup.add(innerFlame);
  }

  _buildCutGuideAndHalo() {
    this.cutLineMat = new THREE.MeshBasicMaterial({
      color: '#ffe680',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.cutLine = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.014, 0.88), this.cutLineMat);
    this.cutLine.position.set(0.24, 0.44, 0.36);
    this.scene.add(this.cutLine);

    this.haloGroup = new THREE.Group();
    this.haloGroup.visible = false;
    this.scene.add(this.haloGroup);

    this.haloOuterMat = new THREE.MeshBasicMaterial({
      color: '#ffe078',
      transparent: true,
      opacity: 0.92,
      depthTest: false,
    });
    this.haloOuter = new THREE.Mesh(new THREE.RingGeometry(0.23, 0.262, 40), this.haloOuterMat);
    this.haloOuter.renderOrder = 20;
    this.haloGroup.add(this.haloOuter);

    this.haloInnerMat = new THREE.MeshBasicMaterial({
      color: '#fff8dc',
      transparent: true,
      opacity: 0.82,
      depthTest: false,
    });
    this.haloInner = new THREE.Mesh(new THREE.RingGeometry(0.185, 0.205, 36), this.haloInnerMat);
    this.haloInner.renderOrder = 20;
    this.haloGroup.add(this.haloInner);

    this.searArcMat = new THREE.MeshBasicMaterial({
      color: '#ff9c28',
      transparent: true,
      opacity: 0.96,
      depthTest: false,
      side: THREE.DoubleSide,
    });
    this.searArcMesh = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.262, 36, 1, Math.PI / 2, 0.01), this.searArcMat);
    this.searArcMesh.renderOrder = 21;
    this.searArcMesh.visible = false;
    this.haloGroup.add(this.searArcMesh);
  }

  _buildEndingProps() {
    this.signMaster = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.64, 0.06), this.mats.signMaster);
    this.signMaster.position.set(0, 1.48, -1.22);
    this.signMaster.rotation.x = -0.10;
    this.signMaster.scale.set(0.01, 0.01, 0.01);
    this.signMaster.visible = false;
    this.scene.add(this.signMaster);

    this.signClosed = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.64, 0.06), this.mats.signClosed);
    this.signClosed.position.set(0, 1.50, -1.04);
    this.signClosed.rotation.x = -0.10;
    this.signClosed.scale.set(0.01, 0.01, 0.01);
    this.signClosed.visible = false;
    this.scene.add(this.signClosed);

    this.charredBlob = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), this.mats.charred);
    this.charredBlob.scale.set(1.25, 0.62, 0.96);
    this.charredBlob.position.set(-0.24, 0.34, 0.36);
    this.charredBlob.visible = false;
    this.scene.add(this.charredBlob);
  }

  _buildSteamSakuraAndParticles() {
    // 1. Soft Silky Ivory Matcha Tea Steam
    const puffMat = new THREE.SpriteMaterial({
      map: this.textures.steam,
      color: '#f5f8f2',
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
    });
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(puffMat.clone());
      sp.scale.setScalar(0.26);
      this.scene.add(sp);
      this.steamPuffs.push({ sprite: sp, phase: i / 6, xOff: (Math.random() - 0.5) * 0.07 });
    }

    // 2. Drifting Cherry Blossom Sakura Petals (visible during Combo Fever & Victory!)
    const petalGeo = new THREE.PlaneGeometry(0.085, 0.055);
    for (let i = 0; i < 18; i++) {
      const m = new THREE.Mesh(petalGeo, i % 3 === 0 ? this.mats.goldLeaf : this.mats.sakura);
      m.visible = false;
      this.scene.add(m);
      this.sakuraPetals.push({
        mesh: m,
        x: (Math.random() - 0.5) * 3.2,
        y: 0.5 + Math.random() * 2.5,
        z: -1.6 + Math.random() * 2.4,
        vy: 0.35 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 3. Burst Culinary Juice Droplets, Flame Embers & Golden Sparks!
    const maxP = 110;
    this.pPos = new Float32Array(maxP * 3);
    this.pCol = new Float32Array(maxP * 3);
    for (let i = 0; i < maxP; i++) {
      this.pPos[i * 3 + 1] = -999;
      this.particles.push({
        active: false,
        x: 0, y: -999, z: 0,
        vx: 0, vy: 0, vz: 0,
        life: 0, maxLife: 1,
        r: 1, g: 0.85, b: 0.4,
      });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pPos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.pCol, 3));
    const mat = new THREE.PointsMaterial({
      map: this.textures.spark,
      size: 0.26,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.burstPoints = new THREE.Points(geo, mat);
    this.burstPoints.renderOrder = 26;
    this.scene.add(this.burstPoints);
  }

  spawnSparks(pos, count = 20, hex = '#ffdf78', upward = 1.4, spread = 2.4) {
    const c = new THREE.Color(hex);
    let spawned = 0;
    for (let i = 0; i < this.particles.length && spawned < count; i++) {
      const p = this.particles[i];
      if (!p.active) {
        p.active = true;
        p.x = pos.x + (Math.random() - 0.5) * 0.14;
        p.y = pos.y + (Math.random() - 0.5) * 0.10;
        p.z = pos.z + (Math.random() - 0.5) * 0.14;
        const a = Math.random() * Math.PI * 2;
        const spd = 0.9 + Math.random() * spread;
        p.vx = Math.cos(a) * spd;
        p.vy = upward + Math.random() * 1.8;
        p.vz = Math.sin(a) * spd;
        p.life = 0;
        p.maxLife = 0.40 + Math.random() * 0.36;
        p.r = c.r;
        p.g = c.g;
        p.b = c.b;
        spawned++;
      }
    }
  }

  updateCameraAspect(aspect) {
    this.camera.aspect = aspect;
    // Cinematic ~26-degree elevation smoothly adapted for 390x844 & 360x640 mobile portrait!
    const zoom = THREE.MathUtils.clamp(1.20 - (aspect - 0.46) * 0.85, 0.88, 1.22);
    this.baseCamPos.set(0, 2.75 * zoom, 5.05 * zoom);
    this.camera.updateProjectionMatrix();
  }

  resetForTrack() {
    this.course = 1;
    this.comboHeat = 0;
    this.endingMode = null;
    this.endingTime = 0;
    this.torchActive = false;
    this.torchPresent = 0;
    this.searAmount = 0;
    this.knifeAnim = 0;
    this.bladeFlashLife = 0;
    this.boardRecoil = 0;
    this.totalPlatedHits = 0;

    this.flyingSlices.forEach((f) => this.scene.remove(f.mesh));
    this.flyingSlices = [];
    for (let i = 0; i < this.platedSlots.length; i++) {
      if (this.platedSlots[i]) {
        this.platterGroup.remove(this.platedSlots[i]);
        this.platedSlots[i] = null;
      }
    }

    this.signMaster.visible = false;
    this.signClosed.visible = false;
    this.charredBlob.visible = false;
    this.haloGroup.visible = false;
    this.cutLineMat.opacity = 0;
    this.torchGroup.visible = false;
    this.flameGroup.visible = false;
    this.torchLight.intensity = 0;
    this.mats.lanternRight.emissiveIntensity = 0.45;
    this.mats.shoji.emissiveIntensity = 0.52;

    this.setIngredient('cucumber', 5);
  }

  setCourse(c) {
    if (c > this.course) {
      this.course = c;
      this.triggerShake(0.07, 0.24);
      if (c === 2) {
        this.mats.lanternRight.emissiveIntensity = 0.98;
        this.mats.shoji.emissiveIntensity = 0.68;
        this.spawnSparks(new THREE.Vector3(1.14, 1.75, -1.8), 18, '#ffb254', 0.9);
      } else if (c === 3) {
        this.mats.lanternLeft.emissiveIntensity = 1.32;
        this.mats.lanternRight.emissiveIntensity = 1.32;
        this.mats.shoji.emissiveIntensity = 0.85;
        this.spawnSparks(new THREE.Vector3(0, 1.2, -0.4), 28, '#ffe582', 1.6);
      }
    }
  }

  ensureIngredientForEvent(ev) {
    if (!ev || !ev.ingredient) return;
    if (this.currentIngredientType !== ev.ingredient || this.ingredientSegments.length <= 1) {
      this.setIngredient(ev.ingredient, ev.type === 'sear' ? 2 : 5);
    }
  }

  triggerPulse(strength = 1) {
    this.beatPulse = Math.max(this.beatPulse, strength);
  }

  triggerShake(amp = 0.06, dur = 0.18) {
    this.shakeAmp = Math.max(this.shakeAmp, amp);
    this.shakeTime = Math.max(this.shakeTime, dur);
  }

  // REAL 3D PHYSICAL CLEAVE + BREATHABLE CURATED 9-SLOT MICHELIN MORITSUKE PLATING!
  _cleaveTopSliceToMichelinPlatter(seared = false) {
    let sliceMesh = null;
    if (this.ingredientSegments.length > 0) {
      sliceMesh = this.ingredientSegments.pop();
      const worldPos = new THREE.Vector3();
      sliceMesh.getWorldPosition(worldPos);
      this.ingredientAnchor.remove(sliceMesh);
      sliceMesh.position.copy(worldPos);
      this.scene.add(sliceMesh);
    } else {
      sliceMesh = this._createSingleSliceMesh(this.currentIngredientType);
      sliceMesh.position.set(0.22, 0.24, 0.36);
      this.scene.add(sliceMesh);
    }

    if (seared && sliceMesh.userData.salmonMat) {
      sliceMesh.userData.salmonMat.color.set('#c47032');
      sliceMesh.userData.salmonMat.emissive.set('#963a08');
      sliceMesh.userData.salmonMat.emissiveIntensity = 0.28;
    }

    const isMaki = sliceMesh.userData.sushiKind === 'maki';
    const isDragon = sliceMesh.userData.sushiKind === 'dragon';

    // Smart Michelin curation: Maki & Dragon prefer the elevated Back Showcase Row (slots 5..8);
    // Nigiri (Salmon, Tuna, Ebi, Tamago) prefer the angled Front Diagonal Row (slots 0..4)!
    let slotIdx = -1;
    if (isMaki || isDragon) {
      for (let i = 5; i <= 8; i++) {
        if (!this.platedSlots[i]) { slotIdx = i; break; }
      }
    } else {
      for (let i = 0; i <= 4; i++) {
        if (!this.platedSlots[i]) { slotIdx = i; break; }
      }
    }
    if (slotIdx === -1) {
      // Check any remaining empty slot first
      for (let i = 0; i < MICHELIN_SLOTS.length; i++) {
        if (!this.platedSlots[i]) { slotIdx = i; break; }
      }
    }

    // If all 9 curated Michelin slots are filled, replace/upgrade with latest luxury Course II/III piece
    // (or garnish existing piece with Ikura caviar + 24K Gold Leaf so platter NEVER looks cluttered!)
    let upgradeMode = false;
    if (slotIdx === -1) {
      slotIdx = (isMaki || isDragon) ? (5 + (this.totalPlatedHits % 4)) : (this.totalPlatedHits % 5);
      upgradeMode = true;
    }
    this.totalPlatedHits++;

    const slot = MICHELIN_SLOTS[slotIdx];
    const targetLocal = new THREE.Vector3(slot.x, slot.y, slot.z);
    const targetWorld = targetLocal.clone().add(this.platterGroup.position);

    // Cleave starts with a crisp rightward-upward pop impulse (like Zangeki Tofu separation!)
    this.flyingSlices.push({
      mesh: sliceMesh,
      start: sliceMesh.position.clone(),
      cleaveMid: sliceMesh.position.clone().add(new THREE.Vector3(0.42, 0.34, 0.08)),
      end: targetWorld,
      targetLocal,
      slotIdx,
      slotRotY: slot.rotY,
      isMaki,
      isDragon,
      upgradeMode,
      seared,
      t: 0,
      dur: 0.48,
      spinX: (Math.random() - 0.5) * 4.2,
      spinZ: -3.2,
    });
  }

  triggerSliceHit(perfect = true, grand = false) {
    this.knifeAnim = 1.0;
    this.knifeAnimType = grand ? 'grand' : 'slice';
    this.bladeFlashLife = 1.0;
    this.bladeFlashMat.color.set(this.comboHeat > 0.65 || grand ? '#ffda78' : '#fff8e2');
    this.boardRecoil = grand ? 0.095 : 0.055;
    this.boardRippleLife = 1.0;
    this.ingredientSquash = 0.78;
    this.camKick.set(0.08, -0.06, -0.14);
    this.triggerShake(grand ? 0.11 : (perfect ? 0.062 : 0.032), grand ? 0.30 : 0.16);

    const cutPos = new THREE.Vector3(0.24, 0.42, 0.36);
    const juiceHex = this.currentIngredientType === 'tuna' ? '#ff5266'
      : (this.currentIngredientType === 'cucumber' ? '#8ef582' : '#ffe480');
    this.spawnSparks(cutPos, grand ? 36 : (perfect ? 24 : 14), grand ? '#fff2a4' : juiceHex, 1.6, 2.8);
    this.spawnSparks(cutPos, 10, '#fff9e6', 1.9, 2.0);
    this._cleaveTopSliceToMichelinPlatter(false);
    if (grand && this.ingredientSegments.length > 0) {
      this._cleaveTopSliceToMichelinPlatter(false);
    }
  }

  triggerChopHit(perfect = true) {
    this.knifeAnim = 1.0;
    this.knifeAnimType = 'chop';
    this.boardRecoil = 0.075;
    this.boardRippleLife = 0.85;
    this.ingredientSquash = 0.95;
    this.camKick.set(0, -0.09, -0.10);
    this.triggerShake(perfect ? 0.055 : 0.028, 0.14);

    const cutPos = new THREE.Vector3(0.18, 0.38, 0.36);
    this.spawnSparks(cutPos, perfect ? 22 : 12, perfect ? '#a8f68c' : '#ffd278', 1.5, 2.2);
    this._cleaveTopSliceToMichelinPlatter(false);
  }

  triggerSearComplete(perfect = true) {
    this.boardRecoil = 0.045;
    this.boardRippleLife = 1.0;
    this.camKick.set(0, 0.06, -0.12);
    this.triggerShake(0.06, 0.18);
    this.spawnSparks(new THREE.Vector3(0, 0.48, 0.36), perfect ? 30 : 18, '#ffaa32', 2.0, 2.6);
    this._cleaveTopSliceToMichelinPlatter(true);
  }

  triggerMiss() {
    this.boardRecoil = 0.08;
    this.ingredientSquash = 0.65;
    this.triggerShake(0.075, 0.20);
    this.spawnSparks(new THREE.Vector3(0, 0.40, 0.36), 12, '#ff6852', 1.0, 1.6);
  }

  startEnding(failed = false) {
    this.endingMode = failed ? 'chaos' : 'victory';
    this.endingTime = 0;
    this.haloGroup.visible = false;
    this.cutLineMat.opacity = 0;
    this.torchActive = false;
    this.torchGroup.visible = false;
    this.flameGroup.visible = false;
    this.torchLight.intensity = 0;

    while (this.ingredientAnchor.children.length > 0) {
      this.ingredientAnchor.remove(this.ingredientAnchor.children[0]);
    }

    if (failed) {
      this.charredBlob.visible = true;
      this.signClosed.visible = true;
      this.signMaster.visible = false;
    } else {
      this.signMaster.visible = true;
      this.signClosed.visible = false;
      this.mats.lanternLeft.emissiveIntensity = 1.38;
      this.mats.lanternRight.emissiveIntensity = 1.38;
      this.mats.shoji.emissiveIntensity = 0.92;
      this.spawnSparks(new THREE.Vector3(0, 0.65, -0.96), 34, '#ffe894', 1.8, 2.6);
    }
  }

  updateCueVisual(cue, currentBeat, isSearing = false, searProgress = 0) {
    this.torchActive = isSearing;

    if (this.endingMode || !cue) {
      this.haloGroup.visible = false;
      this.cutLineMat.opacity = 0;
      this.searArcMesh.visible = false;
      return;
    }

    const beatsUntil = cue.beat - currentBeat;
    const isSearCue = cue.type === 'sear';
    if (beatsUntil > 2.4 && !isSearing) {
      this.haloGroup.visible = false;
      this.cutLineMat.opacity = 0;
      return;
    }

    this.torchGroup.visible = isSearCue || this.torchPresent > 0.04;

    const seamX = this.ingredientSegments.length > 0
      ? this.ingredientSegments[this.ingredientSegments.length - 1].position.x - 0.11
      : 0.20;

    this.haloGroup.visible = true;
    this.haloGroup.position.set(isSearCue ? 0 : seamX, 0.50, 0.36);
    this.haloGroup.lookAt(this.camera.position);

    const t = THREE.MathUtils.clamp(beatsUntil / 1.85, 0, 1);
    const baseS = cue.type === 'grand' ? 1.42 : 1.0;
    this.haloOuter.scale.setScalar(isSearing ? baseS * 1.08 : baseS * (1.0 + t * 1.18));
    this.haloInner.scale.setScalar(baseS);

    if (cue.type === 'slice' || cue.type === 'grand') {
      this.haloOuterMat.color.set(cue.type === 'grand' ? '#fff3a8' : '#ffe278');
      this.cutLine.position.set(seamX, 0.40, 0.36);
      this.cutLineMat.opacity = 0.38 + (1 - t) * 0.62;
    } else if (cue.type === 'chop') {
      this.haloOuterMat.color.set('#a2f684');
      this.cutLineMat.opacity = 0;
    } else {
      this.haloOuterMat.color.set('#ff9c32');
      this.cutLineMat.opacity = 0;
    }

    if (isSearCue && (isSearing || searProgress > 0.01)) {
      this.searAmount = Math.max(this.searAmount, searProgress);
      this.ingredientSegments.forEach((seg) => {
        if (seg.userData.salmonMat) {
          seg.userData.salmonMat.color.lerpColors(
            new THREE.Color('#ffffff'),
            new THREE.Color('#c26e32'),
            this.searAmount
          );
          seg.userData.salmonMat.emissive.set('#b84608');
          seg.userData.salmonMat.emissiveIntensity = 0.06 + this.searAmount * 0.36;
        }
      });

      this.searArcMesh.visible = true;
      const frac = THREE.MathUtils.clamp(searProgress, 0.02, 1);
      this.searArcMesh.geometry.dispose();
      this.searArcMesh.geometry = new THREE.RingGeometry(
        0.22 * baseS,
        0.262 * baseS,
        36,
        1,
        Math.PI / 2,
        frac * Math.PI * 2
      );
    } else {
      this.searArcMesh.visible = false;
    }
  }

  update(dt, time, beat, playing, comboHeat = 0, upcomingIsSear = false) {
    this.comboHeat = THREE.MathUtils.lerp(this.comboHeat, comboHeat, Math.min(1, dt * 6));
    this.beatPulse = Math.max(0, this.beatPulse - dt * 4.5);
    this.camKick.lerp(new THREE.Vector3(), Math.min(1, dt * 11));

    // 1. Hinoki Board Impact Recoil & Golden Impact Ripple
    this.boardRecoil = THREE.MathUtils.lerp(this.boardRecoil, 0, Math.min(1, dt * 16));
    this.boardGroup.position.y = 0.11 - this.boardRecoil;

    if (this.boardRippleLife > 0) {
      this.boardRippleLife = Math.max(0, this.boardRippleLife - dt * 3.8);
      const u = 1 - this.boardRippleLife;
      this.boardRipple.scale.setScalar(0.8 + u * 2.6);
      this.boardRippleMat.opacity = this.boardRippleLife * 0.72;
    } else {
      this.boardRippleMat.opacity = 0;
    }

    if (this.platterRippleLife > 0) {
      this.platterRippleLife = Math.max(0, this.platterRippleLife - dt * 3.2);
      const u = 1 - this.platterRippleLife;
      this.platterRipple.scale.setScalar(0.7 + u * 2.2);
      this.platterRippleMat.opacity = this.platterRippleLife * 0.65;
    } else {
      this.platterRippleMat.opacity = 0;
    }

    // 2. Dynamic Ingredient Slide-In & Juicy Beat Squash-and-Stretch!
    this.ingredientSlideIn = THREE.MathUtils.lerp(this.ingredientSlideIn, 0, Math.min(1, dt * 11));
    this.ingredientAnchor.position.x = -this.ingredientSlideIn * 1.15;

    if (this.ingredientSquash > 0) {
      this.ingredientSquash = Math.max(0, this.ingredientSquash - dt * 4.4);
      const s = Math.sin(this.ingredientSquash * Math.PI * 1.5) * this.ingredientSquash * 0.24;
      this.ingredientAnchor.scale.set(1 + s * 0.7, 1 - s, 1 + s * 0.7);
    } else {
      const b = 1 + this.beatPulse * 0.04;
      this.ingredientAnchor.scale.set(b, 1 + this.beatPulse * 0.02, b);
    }

    // 3. Kurouchi-Damascus Yanagiba Chef Knife & Razor 3D Slash Arc!
    if (this.endingMode === 'chaos') {
      const wobble = Math.sin(this.endingTime * 18) * 0.16 * Math.exp(-this.endingTime * 2.2);
      this.knifeGroup.position.set(0.72, 0.70, 0.44);
      this.knifeGroup.rotation.set(0, 0.25, -Math.PI / 2 - 0.16 + wobble);
    } else if (this.knifeAnim > 0) {
      this.knifeAnim = Math.max(0, this.knifeAnim - dt * (this.knifeAnimType === 'grand' ? 3.2 : 5.6));
      const p = 1 - this.knifeAnim;
      if (this.knifeAnimType === 'chop') {
        const yArc = 0.34 + Math.sin(p * Math.PI) * 0.72;
        this.knifeGroup.position.set(0.12, yArc, 0.36);
        this.knifeGroup.rotation.set(0, -Math.PI / 2, -0.14 + Math.sin(p * Math.PI) * 0.48);
      } else {
        const zSweep = THREE.MathUtils.lerp(-0.24, 0.88, p);
        const ySweep = 0.34 + Math.sin(p * Math.PI) * 0.28;
        this.knifeGroup.position.set(0.24, ySweep, zSweep);
        this.knifeGroup.rotation.set(0, -Math.PI / 2 + 0.12, -0.06);
      }
    } else {
      const hover = Math.sin(time * 2.2) * 0.018 + this.beatPulse * 0.03;
      this.knifeGroup.position.lerp(
        new THREE.Vector3(this.knifeIdlePos.x, this.knifeIdlePos.y + hover, this.knifeIdlePos.z),
        Math.min(1, dt * 10)
      );
      this.knifeGroup.rotation.x = THREE.MathUtils.lerp(this.knifeGroup.rotation.x, this.knifeIdleRot.x, Math.min(1, dt * 10));
      this.knifeGroup.rotation.y = THREE.MathUtils.lerp(this.knifeGroup.rotation.y, this.knifeIdleRot.y, Math.min(1, dt * 10));
      this.knifeGroup.rotation.z = THREE.MathUtils.lerp(this.knifeGroup.rotation.z, this.knifeIdleRot.z, Math.min(1, dt * 10));
    }

    if (this.bladeFlashLife > 0) {
      this.bladeFlashLife = Math.max(0, this.bladeFlashLife - dt * 7.2);
      this.bladeFlashMat.opacity = this.bladeFlashLife * 0.68;
      this.bladeFlash.scale.setScalar(0.95 + (1 - this.bladeFlashLife) * 0.35);
    } else {
      this.bladeFlashMat.opacity = 0;
    }

    // 4. Downward-Aimed Brass Aburi Culinary Torch!
    const targetTorch = (playing && (upcomingIsSear || this.torchActive)) ? 1 : 0;
    this.torchPresent = THREE.MathUtils.lerp(this.torchPresent, targetTorch, Math.min(1, dt * 7.5));
    if (this.torchPresent > 0.02) {
      this.torchGroup.visible = true;
      this.torchGroup.position.set(
        THREE.MathUtils.lerp(2.15, 0.68, this.torchPresent),
        THREE.MathUtils.lerp(1.45, 0.90, this.torchPresent),
        0.44
      );
      this.flameGroup.visible = this.torchActive;
      if (this.torchActive) {
        const flicker = 0.88 + Math.sin(time * 52) * 0.14 + Math.random() * 0.10;
        this.flameGroup.scale.set(1.0, flicker, 1.0);
        this.torchLight.intensity = 3.2 + flicker * 1.4;
        if (Math.random() < dt * 32) {
          this.spawnSparks(new THREE.Vector3((Math.random() - 0.5) * 0.32, 0.40, 0.36), 2, '#ffaa2e', 1.6, 1.8);
        }
      } else {
        this.torchLight.intensity = THREE.MathUtils.lerp(this.torchLight.intensity, 0, Math.min(1, dt * 12));
      }
    } else {
      this.torchGroup.visible = false;
      this.flameGroup.visible = false;
      this.torchLight.intensity = 0;
    }

    // 5. Two-Stage Physical Cleave -> Graceful Arc onto Curated Black-Slate Michelin Platter!
    for (let i = this.flyingSlices.length - 1; i >= 0; i--) {
      const f = this.flyingSlices[i];
      f.t += dt / f.dur;
      if (f.t >= 1) {
        this.scene.remove(f.mesh);
        if (f.upgradeMode && this.platedSlots[f.slotIdx]) {
          // Upgrade existing curated slot with latest luxury piece OR garnish with Ikura & 24K Gold Leaf!
          if (this.currentIngredientType === 'dragon' || f.seared) {
            this.platterGroup.remove(this.platedSlots[f.slotIdx]);
            this._placeIntoSlot(f);
          } else {
            this._garnishPlatedPiece(this.platedSlots[f.slotIdx], f.seared);
          }
        } else {
          this._placeIntoSlot(f);
        }
        this.platterRipple.position.set(f.targetLocal.x, f.targetLocal.y + 0.015, f.targetLocal.z);
        this.platterRippleLife = 1.0;
        this.spawnSparks(f.end.clone().add(new THREE.Vector3(0, 0.1, 0)), 8, '#ffe68c', 0.9, 1.2);
        this.flyingSlices.splice(i, 1);
        continue;
      }

      // Phase A (0..0.28): Crisp rightward-upward cleave separation off the blade!
      // Phase B (0.28..1.0): Graceful parabolic swoop onto the Black-Slate Michelin Platter!
      if (f.t < 0.28) {
        const u = f.t / 0.28;
        f.mesh.position.lerpVectors(f.start, f.cleaveMid, 1 - Math.pow(1 - u, 2));
        f.mesh.rotation.z += f.spinZ * dt;
      } else {
        const u = (f.t - 0.28) / 0.72;
        f.mesh.position.lerpVectors(f.cleaveMid, f.end, u);
        f.mesh.position.y += Math.sin(u * Math.PI) * 0.92;
        f.mesh.rotation.x += f.spinX * dt;
      }
    }

    // 6. Lantern Sway & Warm Shoji Backlight Pulse
    const sway = Math.sin(time * 1.35) * 0.06;
    this.lanternL.rotation.z = sway;
    this.lanternR.rotation.z = -sway * 0.85;
    this.lanternLight.intensity = 1.85 + Math.sin(time * 5.8) * 0.12 + this.comboHeat * 0.55;

    // 7. Drifting Cherry Blossom Sakura & 24K Gold-Leaf Petals in Fever / Victory!
    const showSakura = this.comboHeat > 0.35 || this.endingMode === 'victory';
    for (let i = 0; i < this.sakuraPetals.length; i++) {
      const p = this.sakuraPetals[i];
      p.mesh.visible = showSakura;
      if (!showSakura) continue;
      p.y -= p.vy * dt;
      if (p.y < 0.05) p.y = 2.6 + Math.random() * 0.6;
      p.mesh.position.set(p.x + Math.sin(time * 1.6 + p.phase) * 0.24, p.y, p.z);
      p.mesh.rotation.set(time * 1.8 + p.phase, time * 1.2, p.phase);
    }

    // 8. Ending Reveal Animations (Showcase Curated Black-Slate Michelin Platter!)
    if (this.endingMode) {
      this.endingTime += dt;
      const pop = THREE.MathUtils.clamp(this.endingTime * 4.2, 0, 1);
      const bounce = 1 + Math.sin(pop * Math.PI) * 0.12;
      if (this.endingMode === 'victory') {
        this.signMaster.scale.setScalar(pop * bounce);
        this.signMaster.rotation.z = Math.sin(time * 2.4) * 0.022;
        if (Math.random() < dt * 14) {
          this.spawnSparks(
            new THREE.Vector3((Math.random() - 0.5) * 2.1, 1.55, -0.96),
            2,
            Math.random() > 0.35 ? '#ffe682' : '#ff944d',
            0.3,
            1.4
          );
        }
      } else {
        this.signClosed.scale.setScalar(pop * bounce);
        this.signClosed.rotation.z = -0.05 + Math.sin(time * 4.2) * 0.022;
        if (Math.random() < dt * 10) {
          this.spawnSparks(new THREE.Vector3(-0.24, 0.52, 0.36), 1, '#58504b', 0.9, 0.8);
        }
      }
    }

    // 9. Cinematic Camera Motion, Micro-Kick & Shake
    let sx = 0;
    let sy = 0;
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const f = this.shakeAmp * (this.shakeTime / 0.22);
      sx = (Math.random() - 0.5) * f;
      sy = (Math.random() - 0.5) * f;
    }
    const targetPos = this.endingMode === 'victory'
      ? new THREE.Vector3(0, this.baseCamPos.y * 0.72, this.baseCamPos.z * 0.76 - 0.65)
      : this.baseCamPos;
    const targetLook = this.endingMode === 'victory'
      ? new THREE.Vector3(0, 0.56, -0.98)
      : this.baseLookAt;

    const breatheX = Math.sin(time * 0.6) * 0.07;
    const bumpZ = this.beatPulse * 0.06;
    this.camera.position.lerp(
      new THREE.Vector3(
        targetPos.x + breatheX + sx + this.camKick.x,
        targetPos.y + sy + this.camKick.y,
        targetPos.z - bumpZ + this.camKick.z
      ),
      Math.min(1, dt * 7)
    );
    this.camera.lookAt(targetLook);

    // 10. Soft Silky Ivory Matcha Tea Steam
    for (let i = 0; i < this.steamPuffs.length; i++) {
      const s = this.steamPuffs[i];
      s.phase = (s.phase + dt * 0.28) % 1;
      s.sprite.position.set(
        1.16 + s.xOff + Math.sin(time * 1.4 + i) * 0.05,
        0.38 + s.phase * 0.92,
        -0.52
      );
      const fade = Math.sin(s.phase * Math.PI);
      s.sprite.material.opacity = fade * 0.14;
      s.sprite.scale.setScalar(0.18 + s.phase * 0.34);
    }

    // 11. Burst Culinary Droplets & Golden Sparks
    let pDirty = false;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      pDirty = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        this.pPos[i * 3 + 1] = -999;
        continue;
      }
      p.vy -= 3.6 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const fade = 1 - p.life / p.maxLife;
      this.pPos[i * 3] = p.x;
      this.pPos[i * 3 + 1] = p.y;
      this.pPos[i * 3 + 2] = p.z;
      this.pCol[i * 3] = p.r * fade;
      this.pCol[i * 3 + 1] = p.g * fade;
      this.pCol[i * 3 + 2] = p.b * fade;
    }
    if (pDirty) {
      this.burstPoints.geometry.attributes.position.needsUpdate = true;
      this.burstPoints.geometry.attributes.color.needsUpdate = true;
    }
  }

  _placeIntoSlot(f) {
    f.mesh.position.copy(f.targetLocal);
    f.mesh.scale.setScalar(0.84);
    if (f.isMaki) {
      f.mesh.rotation.set(0, 0, 0);
      if (f.mesh.children[0]) {
        f.mesh.children[0].rotation.z = 0;
        f.mesh.children[0].position.y = 0.105;
      }
    } else if (f.isDragon) {
      // Turn circular Dragon Roll cross-section STRAIGHT toward the viewer with avocado + Ikura + 24K gold leaf crowning the top!
      f.mesh.rotation.set(0, Math.PI / 2 + f.slotRotY, 0);
    } else {
      f.mesh.rotation.set(0, f.slotRotY, 0);
    }
    this.platterGroup.add(f.mesh);
    this.platedSlots[f.slotIdx] = f.mesh;
  }
}
