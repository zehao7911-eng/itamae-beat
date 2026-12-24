import * as THREE from '../vendor/three.module.min.js';

function createYanagibaBladeGeometry() {
  // Authentic curved tapered Japanese Yanagiba sashimi blade profile!
  const s = new THREE.Shape();
  s.moveTo(0, -0.055);
  s.lineTo(1.38, -0.055);
  s.quadraticCurveTo(1.68, -0.048, 1.82, 0.048); // razor-swept tip!
  s.lineTo(1.56, 0.072);
  s.lineTo(0, 0.078);
  s.closePath();

  return new THREE.ExtrudeGeometry(s, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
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
  return new THREE.LatheGeometry(pts, 20);
}

function createSasaLeafGeometry() {
  // Authentic sculpted pointed Japanese Sasa bamboo leaf with normalized 0..1 UVs!
  const s = new THREE.Shape();
  s.moveTo(-0.56, 0);
  s.quadraticCurveTo(-0.18, 0.22, 0.24, 0.16);
  s.quadraticCurveTo(0.48, 0.09, 0.62, 0);
  s.quadraticCurveTo(0.48, -0.09, 0.24, -0.16);
  s.quadraticCurveTo(-0.18, -0.22, -0.56, 0);
  const geo = new THREE.ShapeGeometry(s, 18);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + 0.56) / 1.18, (pos.getY(i) + 0.22) / 0.44);
  }
  uv.needsUpdate = true;
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createPillowedFilletGeometry(w = 0.22, h = 0.11, d = 0.48) {
  // Organic softly domed sashimi/nigiri fillet draped gently like real hand-cut fish!
  const s = new THREE.Shape();
  const hw = d * 0.5;
  s.moveTo(-hw, 0);
  s.quadraticCurveTo(-hw * 0.96, h, 0, h * 1.18);
  s.quadraticCurveTo(hw * 0.96, h, hw, 0);
  s.quadraticCurveTo(0, -0.015, -hw, 0);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: w,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.translate(0, 0, -w * 0.5);
  geo.rotateY(Math.PI / 2);
  return geo;
}

function createTeacupGeometry() {
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.13, 0),
    new THREE.Vector2(0.165, 0.06),
    new THREE.Vector2(0.185, 0.24),
    new THREE.Vector2(0.175, 0.34),
    new THREE.Vector2(0.155, 0.34),
    new THREE.Vector2(0.15, 0.06),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

export class ItamaeKitchenScene {
  constructor(renderer, textures) {
    this.renderer = renderer;
    this.textures = textures;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#170e0a');
    this.scene.fog = new THREE.FogExp2('#180f0a', 0.042);
    this.scene.environment = textures.envMap;

    // 9:16 Portrait-first Kyoto Counter Camera (tuned cleanly in updateCameraAspect)
    this.camera = new THREE.PerspectiveCamera(42, 390 / 844, 0.1, 40);
    this.baseCamPos = new THREE.Vector3(0, 4.95, 5.45);
    this.baseLookAt = new THREE.Vector3(0, 0.35, -0.45);
    this.camera.position.copy(this.baseCamPos);
    this.camera.lookAt(this.baseLookAt);

    // Gameplay & animation state
    this.course = 1;
    this.comboHeat = 0;
    this.beatPulse = 0;
    this.shakeTime = 0;
    this.shakeAmp = 0;
    this.boardRecoil = 0;
    this.endingMode = null; // null | 'victory' | 'chaos'
    this.endingTime = 0;

    // Active Hero Ingredient state
    this.currentIngredientType = 'salmon';
    this.ingredientSegments = [];
    this.ingredientSquash = 0;
    this.searAmount = 0;

    // Knife animation state
    this.knifeAnim = 0; // 0 = idle resting, >0 active swipe/chop
    this.knifeAnimType = 'slice'; // 'slice' | 'chop' | 'grand'
    this.bladeFlashLife = 0;

    // Torch animation state
    this.torchPresent = 0;
    this.torchActive = false;

    // Flying cut pieces -> landing cleanly on the Wooden Sushi Geta Platter!
    this.flyingSlices = [];
    this.platedPieces = [];

    // Ambient steam + gold-leaf particles + burst sparks
    this.steamPuffs = [];
    this.particles = [];
    this.goldFlakes = [];

    this._initMaterials();
    this._initLighting();
    this._buildKyotoCounter();
    this._buildLanternsAndProps();
    this._buildSushiGetaPlatter();
    this._buildHeroIngredientStage();
    this._buildDamascusKnife();
    this._buildAburiTorch();
    this._buildCutGuideAndHalo();
    this._buildEndingProps();
    this._buildSteamAndParticles();

    // Load glistening King Salmon showcase fillet immediately on Ready screen!
    this.setIngredient('salmon', 5);
  }

  _initMaterials() {
    const t = this.textures;
    this.mats = {
      hinoki: new THREE.MeshStandardMaterial({
        map: t.hinoki.map,
        bumpMap: t.hinoki.bumpMap,
        bumpScale: 0.03,
        roughness: 0.58,
        metalness: 0.02,
      }),
      sasaLeaf: new THREE.MeshStandardMaterial({
        map: t.sasaLeaf,
        roughness: 0.42,
        metalness: 0.04,
        side: THREE.DoubleSide,
      }),
      counterWood: new THREE.MeshStandardMaterial({
        map: t.counterWood.map,
        bumpMap: t.counterWood.bumpMap,
        bumpScale: 0.03,
        roughness: 0.36,
        metalness: 0.08,
      }),
      lacquerBlack: new THREE.MeshStandardMaterial({
        color: '#161110',
        roughness: 0.16,
        metalness: 0.15,
      }),
      lacquerRed: new THREE.MeshStandardMaterial({
        color: '#8f1722',
        roughness: 0.24,
        metalness: 0.12,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#f2c968',
        roughness: 0.24,
        metalness: 0.88,
      }),
      goldLeaf: new THREE.MeshStandardMaterial({
        color: '#ffe278',
        emissive: '#b57410',
        emissiveIntensity: 0.22,
        roughness: 0.18,
        metalness: 0.94,
      }),
      damascus: new THREE.MeshStandardMaterial({
        map: t.damascus,
        color: '#f5f8fc',
        roughness: 0.14,
        metalness: 0.96,
      }),
      ebony: new THREE.MeshStandardMaterial({
        color: '#221510',
        roughness: 0.44,
        metalness: 0.08,
      }),
      salmon: new THREE.MeshStandardMaterial({
        map: t.salmon.map,
        bumpMap: t.salmon.bumpMap,
        bumpScale: 0.02,
        roughness: 0.22,
        metalness: 0.05,
        emissive: '#4a1805',
        emissiveIntensity: 0.05,
      }),
      salmonSeared: new THREE.MeshStandardMaterial({
        map: t.salmon.map,
        color: '#c9783a',
        roughness: 0.34,
        metalness: 0.08,
        emissive: '#8f3a08',
        emissiveIntensity: 0.22,
      }),
      tuna: new THREE.MeshStandardMaterial({
        map: t.tuna,
        roughness: 0.20,
        metalness: 0.06,
      }),
      tamago: new THREE.MeshStandardMaterial({
        map: t.tamago,
        roughness: 0.34,
        metalness: 0.04,
      }),
      nori: new THREE.MeshStandardMaterial({
        map: t.nori,
        roughness: 0.68,
        metalness: 0.04,
      }),
      rice: new THREE.MeshStandardMaterial({
        map: t.rice,
        roughness: 0.42,
        metalness: 0.04,
      }),
      makiCucumber: new THREE.MeshStandardMaterial({
        map: t.makiCucumber,
        roughness: 0.32,
      }),
      makiTuna: new THREE.MeshStandardMaterial({
        map: t.makiTuna,
        roughness: 0.28,
      }),
      makiDragon: new THREE.MeshStandardMaterial({
        map: t.makiDragon,
        roughness: 0.26,
      }),
      avocado: new THREE.MeshStandardMaterial({
        color: '#6bb842',
        roughness: 0.32,
      }),
      ikura: new THREE.MeshStandardMaterial({
        color: '#ff6e1a',
        emissive: '#b83200',
        emissiveIntensity: 0.28,
        roughness: 0.10,
        metalness: 0.08,
      }),
      wasabi: new THREE.MeshStandardMaterial({
        color: '#7eb546',
        roughness: 0.68,
      }),
      ginger: new THREE.MeshStandardMaterial({
        color: '#f7c2b0',
        roughness: 0.36,
      }),
      ceramic: new THREE.MeshStandardMaterial({
        color: '#342c28',
        roughness: 0.32,
        metalness: 0.14,
      }),
      matcha: new THREE.MeshStandardMaterial({
        color: '#4c8c32',
        roughness: 0.18,
      }),
      soy: new THREE.MeshStandardMaterial({
        color: '#1b0704',
        roughness: 0.06,
        metalness: 0.15,
      }),
      lanternLeft: new THREE.MeshStandardMaterial({
        map: t.lantern,
        emissive: '#ff5d26',
        emissiveIntensity: 0.85,
        roughness: 0.52,
      }),
      lanternRight: new THREE.MeshStandardMaterial({
        map: t.lantern,
        emissive: '#ff8a36',
        emissiveIntensity: 0.35,
        roughness: 0.52,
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
    const hemi = new THREE.HemisphereLight('#fff0d1', '#2c1910', 0.95);
    this.scene.add(hemi);

    // Overhead Kyoto Sushi Bar Warm Showcase Key Light (crisp culinary highlights without washing out Hinoki wood!)
    this.keyLight = new THREE.DirectionalLight('#ffe2b8', 1.85);
    this.keyLight.position.set(1.6, 5.8, 3.4);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1.5;
    this.keyLight.shadow.camera.far = 14;
    this.keyLight.shadow.camera.left = -2.4;
    this.keyLight.shadow.camera.right = 2.4;
    this.keyLight.shadow.camera.top = 2.6;
    this.keyLight.shadow.camera.bottom = -2.4;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    // Warm Red-Amber Izakaya Lantern Light from Upper-Left
    this.lanternLight = new THREE.PointLight('#ff8438', 1.8, 9, 1.5);
    this.lanternLight.position.set(-1.3, 1.85, -1.6);
    this.scene.add(this.lanternLight);

    // Crisp Cool-Silver Rim Light for Razor-Sharp Damascus Knife & Sashimi Glaze Highlights
    const bladeRim = new THREE.DirectionalLight('#b8d4ff', 0.85);
    bladeRim.position.set(-3.2, 2.8, 2.4);
    this.scene.add(bladeRim);

    // Dynamic Aburi Flame Torch Light (only glows while holding SEAR!)
    this.torchLight = new THREE.PointLight('#ff9428', 0, 4.2, 1.6);
    this.torchLight.position.set(0.15, 0.85, 0.25);
    this.scene.add(this.torchLight);
  }

  _buildKyotoCounter() {
    // Rich dark lacquered cedar sushi counter surface (receives shadow ONLY!)
    const counter = new THREE.Mesh(new THREE.BoxGeometry(10, 0.4, 9), this.mats.counterWood);
    counter.position.set(0, -0.2, -0.6);
    counter.receiveShadow = true;
    this.scene.add(counter);

    // Elevated traditional cedar Omakase serving ledge (Tsukedai) along the back
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(8, 0.24, 1.8), this.mats.counterWood);
    ledge.position.set(0, 0.08, -2.25);
    ledge.receiveShadow = true;
    this.scene.add(ledge);

    // Subtle slatted Kyoto dark-wood shoji screen backdrop behind the counter
    const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), this.mats.ebony);
    backdrop.position.set(0, 2.4, -3.15);
    this.scene.add(backdrop);
    for (let i = -5; i <= 5; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5.5, 0.08), this.mats.counterWood);
      slat.position.set(i * 0.56, 2.4, -3.08);
      this.scene.add(slat);
    }

    // HERO THICK HON-HINOKI CYPRESS CUTTING BOARD (Centered at z = 0.22!)
    this.boardGroup = new THREE.Group();
    this.boardGroup.position.set(0, 0.11, 0.24);
    this.scene.add(this.boardGroup);

    const boardMesh = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.20, 1.44), this.mats.hinoki);
    boardMesh.castShadow = true;
    boardMesh.receiveShadow = true;
    this.boardGroup.add(boardMesh);

    // Artisanal chamfered walnut wooden feet elevating the Hinoki board cleanly off the counter
    [-0.86, 0.86].forEach((fx) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 1.24), this.mats.ebony);
      foot.position.set(fx, -0.11, 0);
      this.boardGroup.add(foot);
    });

    // Subtle inlaid brass chef-mark corner badge on front-right corner of cutting board
    const stamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.012, 0.14), this.mats.lacquerRed);
    stamp.position.set(0.88, 0.102, 0.54);
    this.boardGroup.add(stamp);
  }

  _buildLanternsAndProps() {
    // 1. Hanging Red-and-Cream Izakaya Paper Lanterns (framing the upper left & right corners!)
    const lanternGeo = createLanternBodyGeometry();

    const makeLantern = (x, mat) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, 2.30, -1.95);
      this.scene.add(pivot);

      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 8), this.mats.ebony);
      cord.position.y = -0.27;
      pivot.add(cord);

      const body = new THREE.Mesh(lanternGeo, mat);
      body.position.y = -0.78;
      pivot.add(body);

      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.07, 16), this.mats.lacquerBlack);
      topCap.position.y = -0.44;
      pivot.add(topCap);
      const botCap = topCap.clone();
      botCap.position.y = -1.12;
      pivot.add(botCap);

      const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.22, 10), this.mats.goldLeaf);
      tassel.position.y = -1.26;
      pivot.add(tassel);

      return pivot;
    };

    this.lanternL = makeLantern(-1.08, this.mats.lanternLeft);
    this.lanternR = makeLantern(1.08, this.mats.lanternRight);

    // Pair of Lacquered Ebony Chopsticks resting cleanly on a Crimson Ceramic Rest (Hashioki) front-left!
    const rest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 0.075), this.mats.lacquerRed);
    rest.position.set(-0.98, 0.028, -0.34);
    this.scene.add(rest);
    [-0.024, 0.024].forEach((off) => {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.018, 0.92, 8), this.mats.lacquerBlack);
      stick.rotation.z = Math.PI / 2;
      stick.rotation.y = 0.06;
      stick.position.set(-0.72, 0.068, -0.34 + off);
      stick.castShadow = true;
      this.scene.add(stick);
      const goldBand = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.05, 8), this.mats.brass);
      goldBand.rotation.z = Math.PI / 2;
      goldBand.position.set(-1.05, 0.068, -0.34 + off);
      this.scene.add(goldBand);
    });

    // 2. Back-Left Lacquer Soy-Sauce Dish + Wasabi & Pickled Ginger Garnish
    const soyGroup = new THREE.Group();
    soyGroup.position.set(-0.98, 0.04, -0.78);
    this.scene.add(soyGroup);

    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.07, 20), this.mats.lacquerBlack);
    dish.castShadow = true;
    soyGroup.add(dish);
    const dishRim = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.012, 8, 22), this.mats.lacquerRed);
    dishRim.rotation.x = Math.PI / 2;
    dishRim.position.y = 0.032;
    soyGroup.add(dishRim);
    const soyPool = new THREE.Mesh(new THREE.CircleGeometry(0.185, 20), this.mats.soy);
    soyPool.rotation.x = -Math.PI / 2;
    soyPool.position.y = 0.036;
    soyGroup.add(soyPool);

    // Tiny mound of fresh Wasabi & Pickled Ginger right on the upper-left corner of the cutting board!
    const wasabi = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.10, 10), this.mats.wasabi);
    wasabi.position.set(-0.84, 0.15, -0.50);
    wasabi.castShadow = true;
    this.boardGroup.add(wasabi);

    for (let i = 0; i < 3; i++) {
      const gSlice = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.08), this.mats.ginger);
      gSlice.position.set(-0.66 + i * 0.035, 0.118 + i * 0.016, -0.52);
      gSlice.rotation.y = 0.35 + i * 0.45;
      gSlice.rotation.z = 0.15;
      this.boardGroup.add(gSlice);
    }

    // 3. Back-Right Raku Ceramic Matcha Teacup (with animated rising steam!)
    const cupGroup = new THREE.Group();
    cupGroup.position.set(1.00, 0.0, -0.82);
    this.scene.add(cupGroup);

    const cup = new THREE.Mesh(createTeacupGeometry(), this.mats.ceramic);
    cup.castShadow = true;
    cupGroup.add(cup);

    const teaSurf = new THREE.Mesh(new THREE.CircleGeometry(0.152, 18), this.mats.matcha);
    teaSurf.rotation.x = -Math.PI / 2;
    teaSurf.position.y = 0.29;
    cupGroup.add(teaSurf);
  }

  _buildSushiGetaPlatter() {
    // Elevated Traditional Wooden Sushi Geta Plate (寿司下駄) right behind the cutting board!
    // Every slice the player cuts PHYSICALLY FLIES onto this platter & fills it up!
    this.platterGroup = new THREE.Group();
    this.platterGroup.position.set(0, 0.22, -1.24);
    this.scene.add(this.platterGroup);

    const plateTop = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.10, 0.78), this.mats.hinoki);
    plateTop.castShadow = true;
    plateTop.receiveShadow = true;
    this.platterGroup.add(plateTop);

    // Classic dark lacquer trim bands & elevated geta wooden feet
    const rim = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.04, 0.82), this.mats.lacquerBlack);
    rim.position.y = -0.04;
    this.platterGroup.add(rim);

    [-0.64, 0.64].forEach((fx) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.64), this.mats.lacquerBlack);
      foot.position.set(fx, -0.14, 0);
      foot.castShadow = true;
      this.platterGroup.add(foot);
    });

    // Three Sculpted Overlapping Japanese Sasa Bamboo Leaves lining the Wooden Geta Platter!
    const leafGeo = createSasaLeafGeometry();
    [
      { x: -0.46, z: -0.04, ry: 0.16, s: 1.05 },
      { x: 0.02, z: 0.02, ry: -0.06, s: 1.12 },
      { x: 0.48, z: -0.03, ry: -0.18, s: 1.04 },
    ].forEach((cfg, idx) => {
      const leaf = new THREE.Mesh(leafGeo, this.mats.sasaLeaf);
      leaf.position.set(cfg.x, 0.053 + idx * 0.004, cfg.z);
      leaf.rotation.y = cfg.ry;
      leaf.scale.setScalar(cfg.s);
      leaf.receiveShadow = true;
      this.platterGroup.add(leaf);
    });
  }

  _buildHeroIngredientStage() {
    // Holds the current multi-segment separable 3D Sushi / Sashimi Log on the Hinoki Cutting Board!
    this.ingredientAnchor = new THREE.Group();
    this.ingredientAnchor.position.set(0, 0.22, 0.24);
    this.scene.add(this.ingredientAnchor);
  }

  _createSingleSliceMesh(type) {
    const grp = new THREE.Group();

    if (type === 'cucumber' || type === 'dragon') {
      const faceMat = type === 'dragon' ? this.mats.makiDragon : this.mats.makiCucumber;
      const r = type === 'dragon' ? 0.24 : 0.21;
      const thick = 0.22;
      // Cylinder rotated along X so circular Maki face shows clearly at every slice seam!
      const roll = new THREE.Mesh(
        new THREE.CylinderGeometry(r, r, thick, 24),
        [this.mats.nori, faceMat, faceMat]
      );
      roll.rotation.z = Math.PI / 2;
      roll.position.y = r;
      roll.castShadow = true;
      roll.receiveShadow = true;
      grp.add(roll);

      if (type === 'dragon') {
        // Avocado slice + glistening Ikura salmon roe pearls + 24K Gold Leaf atop Dragon Roll!
        const avo = new THREE.Mesh(new THREE.BoxGeometry(thick * 0.92, 0.05, 0.30), this.mats.avocado);
        avo.position.y = r * 2 + 0.01;
        grp.add(avo);
        for (let i = -1; i <= 1; i++) {
          const roe = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 10), this.mats.ikura);
          roe.position.set(0, r * 2 + 0.055, i * 0.075);
          grp.add(roe);
        }
        const gold = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.015, 0.06), this.mats.goldLeaf);
        gold.position.set(0.02, r * 2 + 0.088, 0);
        gold.rotation.y = 0.5;
        grp.add(gold);
      }
      return grp;
    }

    if (type === 'tamago') {
      // Plump rounded golden layered Japanese omelette over pressed rice cushion + nori belt!
      const riceBase = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), this.mats.rice);
      riceBase.scale.set(0.66, 0.46, 1.05);
      riceBase.position.y = 0.065;
      grp.add(riceBase);
      const egg = new THREE.Mesh(createPillowedFilletGeometry(0.20, 0.16, 0.42), this.mats.tamago);
      egg.position.y = 0.095;
      egg.castShadow = true;
      grp.add(egg);
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.25, 0.445), this.mats.nori);
      belt.position.y = 0.135;
      grp.add(belt);
      grp.userData.sushiKind = 'nigiri';
      return grp;
    }

    if (type === 'tuna') {
      // Glossy jewel-crimson Bluefin Tuna Maguro draped over rounded white sushi rice cushion!
      const rice = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), this.mats.rice);
      rice.scale.set(0.66, 0.48, 1.06);
      rice.position.y = 0.068;
      rice.castShadow = true;
      grp.add(rice);
      const slab = new THREE.Mesh(createPillowedFilletGeometry(0.21, 0.115, 0.48), this.mats.tuna);
      slab.position.y = 0.118;
      slab.castShadow = true;
      grp.add(slab);
      grp.userData.sushiKind = 'nigiri';
      return grp;
    }

    // Default: Mouth-watering Marbled King Salmon Nigiri draped over pressed sushi rice!
    const rice = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), this.mats.rice);
    rice.scale.set(0.66, 0.48, 1.08);
    rice.position.y = 0.068;
    rice.castShadow = true;
    grp.add(rice);

    const salmonMat = this.mats.salmon.clone();
    const fillet = new THREE.Mesh(createPillowedFilletGeometry(0.21, 0.12, 0.50), salmonMat);
    fillet.position.y = 0.118;
    fillet.castShadow = true;
    grp.add(fillet);
    grp.userData.salmonMat = salmonMat;
    grp.userData.sushiKind = 'nigiri';
    return grp;
  }

  setIngredient(type, segmentCount = 5) {
    // Clear existing segments cleanly
    while (this.ingredientAnchor.children.length > 0) {
      this.ingredientAnchor.remove(this.ingredientAnchor.children[0]);
    }
    this.ingredientSegments = [];
    this.currentIngredientType = type;
    this.searAmount = 0;

    // Seamless tight spacing so logs look whole before the Damascus blade slices them cleanly!
    const isMaki = type === 'cucumber' || type === 'dragon';
    const spacing = isMaki ? 0.212 : 0.216;
    const totalW = (segmentCount - 1) * spacing;
    for (let i = 0; i < segmentCount; i++) {
      const seg = this._createSingleSliceMesh(type);
      if (type === 'cucumber') seg.userData.sushiKind = 'maki';
      else if (type === 'dragon') seg.userData.sushiKind = 'dragon';
      seg.position.x = -totalW * 0.5 + i * spacing;
      this.ingredientAnchor.add(seg);
      this.ingredientSegments.push(seg);
    }

    // Subtly angle Maki rolls so their colorful cucumber/dragon cross-section gleams at the right cut face!
    this.ingredientAnchor.rotation.y = isMaki ? -0.18 : 0;

    // Juicy arrival squash-and-stretch drop bounce!
    this.ingredientSquash = 1.0;
  }

  _buildDamascusKnife() {
    // Gleaming Forged Japanese Yanagiba Chef Knife (柳刃包丁)!
    this.knifeGroup = new THREE.Group();
    this.scene.add(this.knifeGroup);

    // Sculpted rippled Damascus steel blade
    const blade = new THREE.Mesh(createYanagibaBladeGeometry(), this.mats.damascus);
    blade.position.set(-0.35, 0, -0.009);
    blade.castShadow = true;
    this.knifeGroup.add(blade);

    // Gilded brass bolster ferrule
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.12, 8), this.mats.brass);
    ferrule.rotation.z = Math.PI / 2;
    ferrule.position.set(-0.41, 0.01, 0);
    this.knifeGroup.add(ferrule);

    // Octagonal Hand-Carved Ebony Handle (Wa-handle)
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.62, 8), this.mats.ebony);
    handle.rotation.z = Math.PI / 2;
    handle.position.set(-0.78, 0.01, 0);
    handle.castShadow = true;
    this.knifeGroup.add(handle);

    // Metallic Crescent Slash Flash right over the cutting board!
    const flashGeo = new THREE.RingGeometry(0.45, 0.78, 28, 1, -0.5, Math.PI * 1.15);
    this.bladeFlashMat = new THREE.MeshBasicMaterial({
      color: '#fff6d6',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.bladeFlash = new THREE.Mesh(flashGeo, this.bladeFlashMat);
    this.bladeFlash.position.set(0.18, 0.45, 0.24);
    this.bladeFlash.rotation.set(-0.85, 0.25, -0.3);
    this.scene.add(this.bladeFlash);

    // Rest diagonally along front-right of cutting board when idle
    this.knifeIdlePos = new THREE.Vector3(0.48, 0.26, 0.78);
    this.knifeIdleRot = new THREE.Euler(-Math.PI / 2 + 0.15, 0.15, -2.82);
    this.knifeGroup.position.copy(this.knifeIdlePos);
    this.knifeGroup.rotation.copy(this.knifeIdleRot);
  }

  _buildAburiTorch() {
    // Gleaming Japanese Culinary Aburi Flame Torch (バーナー) that glides in for HOLD · SEAR!
    this.torchGroup = new THREE.Group();
    this.torchGroup.position.set(1.85, 1.35, 0.55);
    this.torchGroup.visible = false;
    this.scene.add(this.torchGroup);

    // Matte-black canister body + brass collar + angled stainless nozzle
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.42, 16), this.mats.lacquerBlack);
    body.rotation.z = 0.68;
    body.castShadow = true;
    this.torchGroup.add(body);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.14, 14), this.mats.brass);
    collar.rotation.z = 0.68;
    collar.position.set(-0.19, 0.20, 0);
    this.torchGroup.add(collar);

    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.048, 0.34, 14), this.mats.damascus);
    nozzle.rotation.z = 2.02;
    nozzle.position.set(-0.36, 0.08, 0);
    this.torchGroup.add(nozzle);

    // Layered Animated 3D Conical Flame Jet angled straight DOWN-LEFT onto the King Salmon!
    this.flameGroup = new THREE.Group();
    this.flameGroup.position.set(-0.52, -0.02, 0);
    this.flameGroup.rotation.z = 2.02;
    this.flameGroup.visible = false;
    this.torchGroup.add(this.flameGroup);

    const outerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.72, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#ff9626',
        transparent: true,
        opacity: 0.82,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    outerFlame.position.y = 0.36;
    this.flameGroup.add(outerFlame);

    const innerFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.075, 0.44, 12),
      new THREE.MeshBasicMaterial({
        color: '#8ce6ff',
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    innerFlame.position.y = 0.22;
    this.flameGroup.add(innerFlame);
  }

  _buildCutGuideAndHalo() {
    // 1. Diegetic Golden Laser-Thin Cut Seam Line across the cutting board during SLICE cues!
    this.cutLineMat = new THREE.MeshBasicMaterial({
      color: '#ffe47a',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.cutLine = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.015, 0.92), this.cutLineMat);
    this.cutLine.position.set(0.28, 0.56, 0.24);
    this.scene.add(this.cutLine);

    // 2. Contracting 3D Golden Rhythm Ring positioned cleanly over the active slice seam!
    this.haloGroup = new THREE.Group();
    this.haloGroup.visible = false;
    this.scene.add(this.haloGroup);

    this.haloOuterMat = new THREE.MeshBasicMaterial({
      color: '#ffe078',
      transparent: true,
      opacity: 0.90,
      depthTest: false,
    });
    this.haloOuter = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.285, 40), this.haloOuterMat);
    this.haloOuter.renderOrder = 20;
    this.haloGroup.add(this.haloOuter);

    this.haloInnerMat = new THREE.MeshBasicMaterial({
      color: '#fff6d6',
      transparent: true,
      opacity: 0.78,
      depthTest: false,
    });
    this.haloInner = new THREE.Mesh(new THREE.RingGeometry(0.20, 0.222, 36), this.haloInnerMat);
    this.haloInner.renderOrder = 20;
    this.haloGroup.add(this.haloInner);

    // Golden-Orange Radial Gauge while Holding ABURI SEAR!
    this.searArcMat = new THREE.MeshBasicMaterial({
      color: '#ff9e2c',
      transparent: true,
      opacity: 0.96,
      depthTest: false,
      side: THREE.DoubleSide,
    });
    this.searArcMesh = new THREE.Mesh(new THREE.RingGeometry(0.21, 0.295, 36, 1, Math.PI / 2, 0.01), this.searArcMat);
    this.searArcMesh.renderOrder = 21;
    this.searArcMesh.visible = false;
    this.haloGroup.add(this.searArcMesh);
  }

  _buildEndingProps() {
    // Victory Wooden Noren Plaque ("MASTER / ITAMAE OMAKASE!") elevated cleanly above platter
    this.signMaster = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.66, 0.06), this.mats.signMaster);
    this.signMaster.position.set(0, 1.56, -1.42);
    this.signMaster.rotation.x = -0.18;
    this.signMaster.scale.set(0.01, 0.01, 0.01);
    this.signMaster.visible = false;
    this.scene.add(this.signMaster);

    // Chaos Ending Wooden Plaque ("CLOSED! / KITCHEN CHAOS!") cleanly clear of upright stabbed knife!
    this.signClosed = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.66, 0.06), this.mats.signClosed);
    this.signClosed.position.set(0, 1.62, -1.18);
    this.signClosed.rotation.x = -0.18;
    this.signClosed.scale.set(0.01, 0.01, 0.01);
    this.signClosed.visible = false;
    this.scene.add(this.signClosed);

    this.charredBlob = new THREE.Mesh(new THREE.DodecahedronGeometry(0.30, 1), this.mats.charred);
    this.charredBlob.scale.set(1.25, 0.62, 0.96);
    this.charredBlob.position.set(-0.26, 0.34, 0.24);
    this.charredBlob.visible = false;
    this.scene.add(this.charredBlob);
  }

  _buildSteamAndParticles() {
    // Soft silky cool-ivory steam puffs curling gently upward from the Raku Matcha Teacup!
    const puffMat = new THREE.SpriteMaterial({
      map: this.textures.steam,
      color: '#f5f8f2',
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    for (let i = 0; i < 6; i++) {
      const sp = new THREE.Sprite(puffMat.clone());
      sp.scale.setScalar(0.28);
      this.scene.add(sp);
      this.steamPuffs.push({
        sprite: sp,
        phase: i / 6,
        xOff: (Math.random() - 0.5) * 0.08,
      });
    }

    // Burst Culinary Sparks, Flame Embers & Gold-Leaf Flakes!
    const maxP = 96;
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

  spawnSparks(pos, count = 18, hex = '#ffdf78', upward = 1.2) {
    const c = new THREE.Color(hex);
    let spawned = 0;
    for (let i = 0; i < this.particles.length && spawned < count; i++) {
      const p = this.particles[i];
      if (!p.active) {
        p.active = true;
        p.x = pos.x + (Math.random() - 0.5) * 0.16;
        p.y = pos.y + (Math.random() - 0.5) * 0.10;
        p.z = pos.z + (Math.random() - 0.5) * 0.16;
        const a = Math.random() * Math.PI * 2;
        const spd = 0.8 + Math.random() * 2.0;
        p.vx = Math.cos(a) * spd;
        p.vy = upward + Math.random() * 1.6;
        p.vz = Math.sin(a) * spd;
        p.life = 0;
        p.maxLife = 0.42 + Math.random() * 0.35;
        p.r = c.r;
        p.g = c.g;
        p.b = c.b;
        spawned++;
      }
    }
  }

  updateCameraAspect(aspect) {
    this.camera.aspect = aspect;
    // Dynamically frame the entire Hinoki cutting board + Sushi Geta Platter + Hanging Lanterns cleanly on 390x844 & 360x640!
    const zoom = THREE.MathUtils.clamp(1.16 - (aspect - 0.46) * 0.72, 0.88, 1.18);
    this.baseCamPos.set(0, 4.45 * zoom, 4.95 * zoom);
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

    // Clear plated sushi & mid-air flying slices
    this.flyingSlices.forEach((f) => this.scene.remove(f.mesh));
    this.flyingSlices = [];
    this.platedPieces.forEach((p) => this.platterGroup.remove(p));
    this.platedPieces = [];

    this.signMaster.visible = false;
    this.signClosed.visible = false;
    this.charredBlob.visible = false;
    this.haloGroup.visible = false;
    this.cutLineMat.opacity = 0;
    this.torchGroup.visible = false;
    this.flameGroup.visible = false;
    this.torchLight.intensity = 0;
    this.mats.lanternRight.emissiveIntensity = 0.35;

    this.setIngredient('cucumber', 5);
  }

  setCourse(c) {
    if (c > this.course) {
      this.course = c;
      this.triggerShake(0.06, 0.22);
      if (c === 2) {
        this.mats.lanternRight.emissiveIntensity = 0.92;
        this.spawnSparks(new THREE.Vector3(1.02, 1.75, -1.8), 16, '#ffb254', 0.8);
      } else if (c === 3) {
        this.mats.lanternLeft.emissiveIntensity = 1.25;
        this.mats.lanternRight.emissiveIntensity = 1.25;
        this.spawnSparks(new THREE.Vector3(0, 1.2, -0.4), 24, '#ffe582', 1.4);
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

  triggerShake(amp = 0.055, dur = 0.18) {
    this.shakeAmp = Math.max(this.shakeAmp, amp);
    this.shakeTime = Math.max(this.shakeTime, dur);
  }

  // REAL 3D PHYSICAL DETACHING SLICE -> LAUNCHES ONTO THE WOODEN SUSHI GETA PLATTER!
  _detachTopSliceToPlatter(seared = false) {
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
      sliceMesh.position.set(0.18, 0.24, 0.24);
      this.scene.add(sliceMesh);
    }

    if (seared && sliceMesh.userData.salmonMat) {
      sliceMesh.userData.salmonMat.color.set('#c97636');
      sliceMesh.userData.salmonMat.emissive.set('#963c08');
      sliceMesh.userData.salmonMat.emissiveIntensity = 0.24;
    }

    // Choose tidy non-overlapping Michelin Omakase 2x5 presentation slot on the Wooden Sushi Geta Platter!
    const slotIdx = this.platedPieces.length % 10;
    const row = Math.floor(slotIdx / 5);
    const col = slotIdx % 5;
    const isMaki = sliceMesh.userData.sushiKind === 'maki';
    const targetLocal = new THREE.Vector3(
      -0.64 + col * 0.32,
      0.062 + Math.floor(this.platedPieces.length / 10) * 0.22,
      row === 0 ? -0.165 : 0.175
    );
    const targetWorld = targetLocal.clone().add(this.platterGroup.position);

    this.flyingSlices.push({
      mesh: sliceMesh,
      start: sliceMesh.position.clone(),
      end: targetWorld,
      targetLocal,
      isMaki,
      t: 0,
      dur: 0.42,
      spinX: (Math.random() - 0.5) * 5.2,
      spinY: (Math.random() - 0.5) * 4.5,
    });
  }

  triggerSliceHit(perfect = true, grand = false) {
    this.knifeAnim = 1.0;
    this.knifeAnimType = grand ? 'grand' : 'slice';
    this.bladeFlashLife = 1.0;
    this.boardRecoil = grand ? 0.08 : 0.045;
    this.ingredientSquash = 0.65;
    this.triggerShake(grand ? 0.10 : (perfect ? 0.055 : 0.03), grand ? 0.30 : 0.16);

    const cutPos = new THREE.Vector3(0.22, 0.42, 0.24);
    this.spawnSparks(cutPos, grand ? 34 : (perfect ? 22 : 12), grand ? '#fff0a0' : (perfect ? '#ffe484' : '#ffb862'), 1.5);
    this._detachTopSliceToPlatter(false);
    if (grand && this.ingredientSegments.length > 0) {
      this._detachTopSliceToPlatter(false);
    }
  }

  triggerChopHit(perfect = true) {
    this.knifeAnim = 1.0;
    this.knifeAnimType = 'chop';
    this.boardRecoil = 0.06;
    this.ingredientSquash = 0.85;
    this.triggerShake(perfect ? 0.05 : 0.025, 0.14);

    const cutPos = new THREE.Vector3(0.16, 0.38, 0.24);
    this.spawnSparks(cutPos, perfect ? 18 : 10, perfect ? '#a8f08a' : '#ffcf78', 1.35);
    this._detachTopSliceToPlatter(false);
  }

  triggerSearComplete(perfect = true) {
    this.boardRecoil = 0.04;
    this.triggerShake(0.055, 0.18);
    this.spawnSparks(new THREE.Vector3(0, 0.48, 0.24), perfect ? 26 : 15, '#ffaa38', 1.8);
    this._detachTopSliceToPlatter(true);
  }

  triggerMiss() {
    this.boardRecoil = 0.07;
    this.triggerShake(0.068, 0.20);
    this.spawnSparks(new THREE.Vector3(0, 0.40, 0.24), 10, '#ff6a55', 0.9);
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

    if (failed) {
      // Comical Kitchen Chaos: charred blob + chef knife stuck upright into the Hinoki board!
      while (this.ingredientAnchor.children.length > 0) {
        this.ingredientAnchor.remove(this.ingredientAnchor.children[0]);
      }
      this.charredBlob.visible = true;
      this.signClosed.visible = true;
      this.signMaster.visible = false;
    } else {
      // Grand Omakase Victory: clear cutting board neatly so the overflowing Sushi Geta Platter is the undisputed hero!
      while (this.ingredientAnchor.children.length > 0) {
        this.ingredientAnchor.remove(this.ingredientAnchor.children[0]);
      }
      this.signMaster.visible = true;
      this.signClosed.visible = false;
      this.mats.lanternLeft.emissiveIntensity = 1.3;
      this.mats.lanternRight.emissiveIntensity = 1.3;
      this.spawnSparks(new THREE.Vector3(0, 0.65, -1.1), 30, '#ffe894', 1.7);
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

    // Bring out the gleaming Brass Aburi Torch smoothly before 'sear' cues!
    this.torchGroup.visible = isSearCue || this.torchPresent > 0.04;

    // Position diegetic golden cut guide right at the active right-edge slice seam!
    const seamX = this.ingredientSegments.length > 0
      ? this.ingredientSegments[this.ingredientSegments.length - 1].position.x - 0.11
      : 0.18;

    this.haloGroup.visible = true;
    this.haloGroup.position.set(isSearCue ? 0 : seamX, 0.52, 0.24);
    this.haloGroup.lookAt(this.camera.position);

    const t = THREE.MathUtils.clamp(beatsUntil / 1.85, 0, 1);
    const baseS = cue.type === 'grand' ? 1.45 : 1.05;
    this.haloOuter.scale.setScalar(isSearing ? baseS * 1.08 : baseS * (1.0 + t * 1.2));
    this.haloInner.scale.setScalar(baseS);

    if (cue.type === 'slice' || cue.type === 'grand') {
      this.haloOuterMat.color.set(cue.type === 'grand' ? '#fff3a8' : '#ffe078');
      this.cutLine.position.set(seamX, 0.42, 0.24);
      this.cutLineMat.opacity = 0.35 + (1 - t) * 0.62;
    } else if (cue.type === 'chop') {
      this.haloOuterMat.color.set('#a8f288');
      this.cutLineMat.opacity = 0;
    } else {
      this.haloOuterMat.color.set('#ff9e36');
      this.cutLineMat.opacity = 0;
    }

    // Live caramelizing Salmon visual + golden flame progress ring while HOLDING SEAR!
    if (isSearCue && (isSearing || searProgress > 0.01)) {
      this.searAmount = Math.max(this.searAmount, searProgress);
      this.ingredientSegments.forEach((seg) => {
        if (seg.userData.salmonMat) {
          seg.userData.salmonMat.color.lerpColors(
            new THREE.Color('#ffffff'),
            new THREE.Color('#c87638'),
            this.searAmount
          );
          seg.userData.salmonMat.emissive.set('#b84b0a');
          seg.userData.salmonMat.emissiveIntensity = 0.05 + this.searAmount * 0.34;
        }
      });

      this.searArcMesh.visible = true;
      const frac = THREE.MathUtils.clamp(searProgress, 0.02, 1);
      this.searArcMesh.geometry.dispose();
      this.searArcMesh.geometry = new THREE.RingGeometry(
        0.26 * baseS,
        0.38 * baseS,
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

    // 1. Hinoki Board Tactile Chop Recoil
    this.boardRecoil = THREE.MathUtils.lerp(this.boardRecoil, 0, Math.min(1, dt * 16));
    this.boardGroup.position.y = 0.11 - this.boardRecoil;

    // 2. Ingredient Squash-and-Stretch Bounce
    if (this.ingredientSquash > 0) {
      this.ingredientSquash = Math.max(0, this.ingredientSquash - dt * 4.2);
      const s = Math.sin(this.ingredientSquash * Math.PI * 1.5) * this.ingredientSquash * 0.22;
      this.ingredientAnchor.scale.set(1 + s * 0.7, 1 - s, 1 + s * 0.7);
    } else {
      const idleBreathe = 1 + this.beatPulse * 0.035;
      this.ingredientAnchor.scale.set(idleBreathe, 1, idleBreathe);
    }

    // 3. Forged Damascus Yanagiba Knife Choreography!
    if (this.endingMode === 'chaos') {
      // Hilariously stabbed upright on the right flank of the Hinoki board — completely clear of the plaque!
      const wobble = Math.sin(this.endingTime * 18) * 0.16 * Math.exp(-this.endingTime * 2.2);
      this.knifeGroup.position.set(0.68, 0.72, 0.38);
      this.knifeGroup.rotation.set(0, 0.25, -Math.PI / 2 - 0.16 + wobble);
    } else if (this.knifeAnim > 0) {
      this.knifeAnim = Math.max(0, this.knifeAnim - dt * (this.knifeAnimType === 'grand' ? 3.2 : 5.2));
      const p = 1 - this.knifeAnim; // 0 -> 1
      if (this.knifeAnimType === 'chop') {
        // Fast vertical culinary chop "TON!" straight down onto board
        const yArc = 0.34 + Math.sin(p * Math.PI) * 0.65;
        this.knifeGroup.position.set(0.08, yArc, 0.24);
        this.knifeGroup.rotation.set(0, -Math.PI / 2, -0.15 + Math.sin(p * Math.PI) * 0.42);
      } else {
        // Sweeping razor horizontal/diagonal Yanagiba pull-slice!
        const zSweep = THREE.MathUtils.lerp(-0.35, 0.78, p);
        const ySweep = 0.34 + Math.sin(p * Math.PI) * 0.28;
        this.knifeGroup.position.set(0.24, ySweep, zSweep);
        this.knifeGroup.rotation.set(0, -Math.PI / 2 + 0.12, -0.08);
      }
    } else {
      // Poised ready beside cutting board, subtly gleaming with the beat
      const hover = Math.sin(time * 2.2) * 0.02 + this.beatPulse * 0.03;
      this.knifeGroup.position.lerp(
        new THREE.Vector3(this.knifeIdlePos.x, this.knifeIdlePos.y + hover, this.knifeIdlePos.z),
        Math.min(1, dt * 10)
      );
      this.knifeGroup.rotation.x = THREE.MathUtils.lerp(this.knifeGroup.rotation.x, this.knifeIdleRot.x, Math.min(1, dt * 10));
      this.knifeGroup.rotation.y = THREE.MathUtils.lerp(this.knifeGroup.rotation.y, this.knifeIdleRot.y, Math.min(1, dt * 10));
      this.knifeGroup.rotation.z = THREE.MathUtils.lerp(this.knifeGroup.rotation.z, this.knifeIdleRot.z, Math.min(1, dt * 10));
    }

    // Razor Silver-Gold Crescent Blade Flash
    if (this.bladeFlashLife > 0) {
      this.bladeFlashLife = Math.max(0, this.bladeFlashLife - dt * 6.5);
      this.bladeFlashMat.opacity = this.bladeFlashLife * 0.92;
      this.bladeFlash.scale.setScalar(1.0 + (1 - this.bladeFlashLife) * 0.35);
    } else {
      this.bladeFlashMat.opacity = 0;
    }

    // 4. Brass Aburi Flame Torch Glide & Roaring Flame Cone!
    const targetTorch = (playing && (upcomingIsSear || this.torchActive)) ? 1 : 0;
    this.torchPresent = THREE.MathUtils.lerp(this.torchPresent, targetTorch, Math.min(1, dt * 7));
    if (this.torchPresent > 0.02) {
      this.torchGroup.visible = true;
      this.torchGroup.position.set(
        THREE.MathUtils.lerp(2.1, 0.72, this.torchPresent),
        THREE.MathUtils.lerp(1.4, 0.92, this.torchPresent),
        0.34
      );
      this.flameGroup.visible = this.torchActive;
      if (this.torchActive) {
        const flicker = 0.88 + Math.sin(time * 48) * 0.14 + Math.random() * 0.10;
        this.flameGroup.scale.set(1.0, flicker, 1.0);
        this.torchLight.intensity = 2.8 + flicker * 1.4;
        if (Math.random() < dt * 28) {
          this.spawnSparks(new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.42, 0.24), 2, '#ffaa32', 1.4);
        }
      } else {
        this.torchLight.intensity = THREE.MathUtils.lerp(this.torchLight.intensity, 0, Math.min(1, dt * 12));
      }
    } else {
      this.torchGroup.visible = false;
      this.flameGroup.visible = false;
      this.torchLight.intensity = 0;
    }

    // 5. Flying Cut Sushi Slices -> Parabolic Physics Arc onto the Wooden Geta Platter!
    for (let i = this.flyingSlices.length - 1; i >= 0; i--) {
      const f = this.flyingSlices[i];
      f.t += dt / f.dur;
      if (f.t >= 1) {
        // Land cleanly onto the Sushi Geta Platter in tidy Michelin orientation!
        this.scene.remove(f.mesh);
        f.mesh.position.copy(f.targetLocal);
        f.mesh.scale.setScalar(0.76);
        if (f.isMaki) {
          // Stand Cucumber Maki cylinder cleanly upright centered on platter so emerald spiral faces UP!
          f.mesh.rotation.set(0, 0, 0);
          if (f.mesh.children[0]) {
            f.mesh.children[0].rotation.z = 0;
            f.mesh.children[0].position.y = 0.11;
          }
        } else {
          // Place Nigiri/Tamago/Dragon cleanly angled side-by-side!
          f.mesh.rotation.set(0, 0.24, 0);
        }
        this.platterGroup.add(f.mesh);
        this.platedPieces.push(f.mesh);
        this.flyingSlices.splice(i, 1);
        continue;
      }
      const u = f.t;
      f.mesh.position.lerpVectors(f.start, f.end, u);
      f.mesh.position.y += Math.sin(u * Math.PI) * 1.15; // crisp juicy parabolic pop!
      f.mesh.rotation.x += f.spinX * dt;
      f.mesh.rotation.y += f.spinY * dt;
    }

    // 6. Izakaya Paper Lantern Gentle Breeze Sway & Warm Flicker
    const sway = Math.sin(time * 1.35) * 0.065;
    this.lanternL.rotation.z = sway;
    this.lanternR.rotation.z = -sway * 0.85;
    this.lanternLight.intensity = 1.75 + Math.sin(time * 5.8) * 0.12 + this.comboHeat * 0.45;

    // 7. Ending Reveal Animations (Victory Platter Showcase vs Kitchen Chaos!)
    if (this.endingMode) {
      this.endingTime += dt;
      const pop = THREE.MathUtils.clamp(this.endingTime * 4.2, 0, 1);
      const bounce = 1 + Math.sin(pop * Math.PI) * 0.12;
      if (this.endingMode === 'victory') {
        this.signMaster.scale.setScalar(pop * bounce);
        this.signMaster.rotation.z = Math.sin(time * 2.5) * 0.025;
        if (Math.random() < dt * 16) {
          this.spawnSparks(
            new THREE.Vector3((Math.random() - 0.5) * 2.2, 1.8, -0.8),
            2,
            Math.random() > 0.35 ? '#ffe682' : '#ff944d',
            0.3
          );
        }
      } else {
        this.signClosed.scale.setScalar(pop * bounce);
        this.signClosed.rotation.z = -0.06 + Math.sin(time * 4.5) * 0.025;
        if (Math.random() < dt * 10) {
          this.spawnSparks(new THREE.Vector3(-0.22, 0.52, 0.24), 1, '#58504b', 0.9);
        }
      }
    }

    // 8. Smooth Camera Motion & Impact Shake
    let sx = 0;
    let sy = 0;
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const f = this.shakeAmp * (this.shakeTime / 0.22);
      sx = (Math.random() - 0.5) * f;
      sy = (Math.random() - 0.5) * f;
    }
    const targetPos = this.endingMode === 'victory'
      ? new THREE.Vector3(0, this.baseCamPos.y * 0.72, this.baseCamPos.z * 0.76 - 0.55)
      : this.baseCamPos;
    const targetLook = this.endingMode === 'victory'
      ? new THREE.Vector3(0, 0.52, -1.18)
      : this.baseLookAt;

    const breatheX = Math.sin(time * 0.6) * 0.07;
    const bumpZ = this.beatPulse * 0.06;
    this.camera.position.lerp(
      new THREE.Vector3(targetPos.x + breatheX + sx, targetPos.y + sy, targetPos.z - bumpZ),
      Math.min(1, dt * 6)
    );
    this.camera.lookAt(targetLook);

    // 9. Matcha Teacup Rising Steam Puffs
    for (let i = 0; i < this.steamPuffs.length; i++) {
      const s = this.steamPuffs[i];
      s.phase = (s.phase + dt * 0.28) % 1;
      s.sprite.position.set(
        1.00 + s.xOff + Math.sin(time * 1.4 + i) * 0.06,
        0.38 + s.phase * 0.95,
        -0.82
      );
      const fade = Math.sin(s.phase * Math.PI);
      s.sprite.material.opacity = fade * 0.15;
      s.sprite.scale.setScalar(0.18 + s.phase * 0.36);
    }

    // 10. Burst Sparks & Gold-Leaf Particles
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
      p.vy -= 3.2 * dt;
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
}
