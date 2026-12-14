function buildParliamentInterior(THREE, ARENA, GY, ARENA_CEIL) {
  const { x: ax, z: az, half: h } = ARENA;
  const H = ARENA_CEIL - GY;
  const group = new THREE.Group();
  group.name = 'ParliamentInterior';
  const obstacles = [];

  const matMarbleFloor = new THREE.MeshStandardMaterial({ color: 0xe2d8c0, roughness: 0.55 });
  const matMarbleDark  = new THREE.MeshStandardMaterial({ color: 0x8f836e, roughness: 0.65 });
  const matLimestone   = new THREE.MeshStandardMaterial({ color: 0xe7dec8, roughness: 0.78 });
  const matLimestone2  = new THREE.MeshStandardMaterial({ color: 0xd1c3a3, roughness: 0.82 });
  const matPlinth      = new THREE.MeshStandardMaterial({ color: 0x6b5c49, roughness: 0.85 });
  const matGold        = new THREE.MeshStandardMaterial({ color: 0xe6be53, roughness: 0.28, metalness: 0.78 });
  const matCarpetRed   = new THREE.MeshStandardMaterial({ color: 0x9e242b, roughness: 0.86 });
  const matVelvet      = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.82 });
  const matStainedWin  = new THREE.MeshStandardMaterial({ color: 0xf7d388, emissive: 0x6b4710, roughness: 0.35 });
  const matGlass       = new THREE.MeshStandardMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.38, roughness: 0.15, metalness: 0.2 });

  const box = (w, ht, d, mat, x, y, z, shadow = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, ht, d), mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = true;
    group.add(m);
    return m;
  };

  const addSolid = (dx, dz, w, d, ht, mat) => {
    box(w, ht, d, mat, ax + dx, GY + ht / 2, az + dz, true);
    obstacles.push({ x: ax + dx, z: az + dz, hx: w / 2, hz: d / 2, top: GY + ht });
  };

  // 1. PADLÓ, DÍSZBURKOLAT ÉS KIRÁLYI VÖRÖS SZŐNYEG
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(h * 2 + 2, h * 2 + 2), matMarbleFloor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(ax, GY + 0.02, az);
  floor.receiveShadow = true;
  group.add(floor);

  // Kőintarziás keret és keresztirányú vörös szőnyegek
  box(h * 2 - 2, 0.03, h * 2 - 2, matMarbleDark, ax, GY + 0.025, az, false);
  box(h * 2 - 5, 0.035, h * 2 - 5, matMarbleFloor, ax, GY + 0.03, az, false);

  // Fő vörös szőnyeg (észak-dél és kelet-nyugat) arany szegéllyel
  box(4.6, 0.04, h * 2 - 1, matGold, ax, GY + 0.035, az, false);
  box(4.1, 0.045, h * 2 - 1, matCarpetRed, ax, GY + 0.04, az, false);
  box(h * 2 - 1, 0.04, 4.6, matGold, ax, GY + 0.035, az, false);
  box(h * 2 - 1, 0.045, 4.1, matCarpetRed, ax, GY + 0.04, az, false);

  // 2. KUPOLACSARNOK MENNYEZET ÉS ARANYOZOTT BORDÁK
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(h * 2 + 2, h * 2 + 2), matLimestone2);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(ax, ARENA_CEIL, az);
  group.add(ceil);

  // Központi kupolagyűrű és 12 aranyozott borda a mennyezeten
  const domeRing = new THREE.Mesh(new THREE.TorusGeometry(9.5, 0.45, 10, 32), matGold);
  domeRing.rotation.x = Math.PI / 2;
  domeRing.position.set(ax, ARENA_CEIL - 0.15, az);
  group.add(domeRing);

  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.35, h * 1.95), matGold);
    rib.position.set(ax, ARENA_CEIL - 0.18, az);
    rib.rotation.y = ang;
    group.add(rib);
  }

  // 3. KÜLSŐ HATÁROLÓ FALAK + NEOGÓTIKUS ÁRKÁDOK ÉS FESTETT ÜVEGABLAKOK
  const wallBox = (cx, cz, w, d) => {
    box(w, H, d, matLimestone, cx, GY + H / 2, cz, true);
    obstacles.push({ x: cx, z: cz, hx: w / 2, hz: d / 2, top: ARENA_CEIL });
  };
  wallBox(ax, az - h - 1, h * 2 + 4, 2);
  wallBox(ax, az + h + 1, h * 2 + 4, 2);
  wallBox(ax - h - 1, az, 2, h * 2 + 4);
  wallBox(ax + h + 1, az, 2, h * 2 + 4);

  // Sötét márvány lábazat és arany párkány körben
  box(h * 2, 1.3, 0.3, matPlinth, ax, GY + 0.65, az - h + 0.15, false);
  box(h * 2, 1.3, 0.3, matPlinth, ax, GY + 0.65, az + h - 0.15, false);
  box(0.3, 1.3, h * 2, matPlinth, ax - h + 0.15, GY + 0.65, az, false);
  box(0.3, 1.3, h * 2, matPlinth, ax + h - 0.15, GY + 0.65, az, false);

  box(h * 2, 0.25, 0.4, matGold, ax, GY + 1.38, az - h + 0.2, false);
  box(h * 2, 0.25, 0.4, matGold, ax, GY + 1.38, az + h - 0.2, false);
  box(0.4, 0.25, h * 2, matGold, ax - h + 0.2, GY + 1.38, az, false);
  box(0.4, 0.25, h * 2, matGold, ax + h - 0.2, GY + 1.38, az, false);

  // Neogótikus faloszlopok és meleg fényű csúcsíves ablakok a 4 falon
  [-10, -5, 5, 10].forEach((off) => {
    // Északi és déli fal ablakai
    [-h + 0.18, h - 0.18].forEach((wz) => {
      box(1.9, 4.4, 0.16, matStainedWin, ax + off, GY + 4.4, az + wz, false);
      box(2.2, 0.22, 0.24, matGold, ax + off, GY + 6.7, az + wz, false);
    });
    // Keleti és nyugati fal ablakai
    [-h + 0.18, h - 0.18].forEach((wx) => {
      box(0.16, 4.4, 1.9, matStainedWin, ax + wx, GY + 4.4, az + off, false);
      box(0.24, 0.22, 2.2, matGold, ax + wx, GY + 6.7, az + off, false);
    });
  });

  // 4. KÖZPONTI SZENT KORONA VITRIN (FEDEZÉK A CSARNOK KÖZEPÉN)
  // Nyolcszögletű márvány- és vörös bársony posztamens
  const podium = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.6, 0.45, 8), matPlinth);
  podium.position.set(ax, GY + 0.225, az);
  podium.receiveShadow = true;
  group.add(podium);

  const velvetPad = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.65, 8), matVelvet);
  velvetPad.position.set(ax, GY + 0.75, az);
  group.add(velvetPad);

  // Üvegvitrin + arany keret
  box(1.6, 1.15, 1.6, matGlass, ax, GY + 1.65, az, false);
  [[-0.78, -0.78], [0.78, -0.78], [-0.78, 0.78], [0.78, 0.78]].forEach(([gx, gz]) => {
    box(0.1, 1.2, 0.1, matGold, ax + gx, GY + 1.65, az + gz, false);
  });
  box(1.72, 0.12, 1.72, matGold, ax, GY + 2.26, az, false);

  // A Szent Korona stilizált 3D modellje a vitrinben
  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.22, 16), matGold);
  crownBase.position.set(ax, GY + 1.32, az);
  group.add(crownBase);
  const crownDome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), matGold);
  crownDome.position.set(ax, GY + 1.42, az);
  group.add(crownDome);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.05), matGold);
  crossV.position.set(ax, GY + 1.88, az);
  crossV.rotation.z = 0.22; // jellegzetes ferde kereszt
  group.add(crossV);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.05), matGold);
  crossH.position.set(ax - 0.02, GY + 1.92, az);
  crossH.rotation.z = 0.22;
  group.add(crossH);

  // Középső vitrin ütköző-doboza (tiszta rálátást hagyva a (0, ±12) kezdőpontokról oldalra)
  obstacles.push({ x: ax, z: az, hx: 1.3, hz: 1.3, top: GY + 2.3 });

  // 5. 4 DÍSZES GÓTIKUS TÁMPILLÉR (TAKTIKAI FEDEZÉK)
  [[-7.0, -5.2], [7.0, -5.2], [-7.0, 5.2], [7.0, 5.2]].forEach(([px, pz]) => {
    // a látható törzs 1,7 széles marad; az ütköző a lábazat szélességéhez (2,05) igazodik, hogy a bot ne lépjen vizuálisan a kőtalapzatba
    box(1.7, H, 1.7, matLimestone, ax + px, GY + H / 2, az + pz, true);
    obstacles.push({ x: ax + px, z: az + pz, hx: 2.05 / 2, hz: 2.05 / 2, top: GY + H });
    box(2.05, 1.1, 2.05, matPlinth, ax + px, GY + 0.55, az + pz, false);
    box(2.1, 0.28, 2.1, matGold, ax + px, GY + 1.18, az + pz, false);
    box(2.1, 0.35, 2.1, matGold, ax + px, ARENA_CEIL - 0.4, az + pz, false);
  });

  // 6. OLDALSÓ DÍSZPADOK / KORLÁTOK (ALACSONY FEDEZÉK)
  addSolid(-11.5, 0, 1.3, 4.8, 1.15, matLimestone2);
  box(1.1, 0.14, 4.5, matVelvet, ax - 11.5, GY + 1.2, az, false);
  addSolid(11.5, 0, 1.3, 4.8, 1.15, matLimestone2);
  box(1.1, 0.14, 4.5, matVelvet, ax + 11.5, GY + 1.2, az, false);

  return {
    name: 'Országház – Kupolacsarnok',
    group,
    obstacles,
    floorY: () => GY
  };
}
