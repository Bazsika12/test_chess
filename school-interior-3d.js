function buildSchoolInterior(THREE, ARENA, GY, ARENA_CEIL) {
  const { x: ax, z: az, half: h } = ARENA;
  const H = ARENA_CEIL - GY;
  const group = new THREE.Group();
  group.name = 'SchoolInterior';
  const obstacles = [];

  // Magyar iskolaépülethez illeszkedő belső anyagok:
  // krémszínű falak, olajzöld lábazat, okker párkány, fehér osztott ablakok, sötét fa tantermi ajtók, terrazzo + parketta padló
  const matTerrazzo  = new THREE.MeshStandardMaterial({ color: 0xc9c5b9, roughness: 0.72 });
  const matParquet   = new THREE.MeshStandardMaterial({ color: 0xc48952, roughness: 0.62 });
  const matWallCream = new THREE.MeshStandardMaterial({ color: 0xe8d5a3, roughness: 0.82 });
  const matPilaster  = new THREE.MeshStandardMaterial({ color: 0xf0e1b8, roughness: 0.80 });
  const matDadoOlive = new THREE.MeshStandardMaterial({ color: 0x6e7348, roughness: 0.78 });
  const matOchreTrim = new THREE.MeshStandardMaterial({ color: 0xd99b4e, roughness: 0.75 });
  const matWoodDoor  = new THREE.MeshStandardMaterial({ color: 0x4b2e1b, roughness: 0.65 });
  const matWinFrame  = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.45 });
  const matWinDay    = new THREE.MeshStandardMaterial({ color: 0xdbeafe, emissive: 0x3b5978, roughness: 0.25 });
  const matCeiling   = new THREE.MeshStandardMaterial({ color: 0xf3efe4, roughness: 0.9 });
  const matLampGlow  = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
  const matLocker    = new THREE.MeshStandardMaterial({ color: 0x4b6b88, roughness: 0.55, metalness: 0.25 });
  const matLeather   = new THREE.MeshStandardMaterial({ color: 0x7c3f1d, roughness: 0.7 });
  const matBoard     = new THREE.MeshStandardMaterial({ color: 0x264e36, roughness: 0.75 });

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

  // 1. AULA TERRAZZO PADLÓ + TORNATERMI PARKETTA SÁV
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(h * 2 + 2, h * 2 + 2), matTerrazzo);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(ax, GY + 0.02, az);
  floor.receiveShadow = true;
  group.add(floor);

  // Meleg parketta burkolat az aula középső-nyugati zónájában + pályavonal
  box(13.5, 0.03, 21.0, matParquet, ax - 5.5, GY + 0.025, az, false);
  box(13.7, 0.035, 0.16, matWinFrame, ax - 5.5, GY + 0.03, az, false);

  // 2. MENNYEZET, GERENDÁK ÉS ISKOLAI FÉNYCSÖVES LÁMPATESTEK
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(h * 2 + 2, h * 2 + 2), matCeiling);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(ax, ARENA_CEIL, az);
  group.add(ceil);

  [-8, 0, 8].forEach((bx) => {
    box(0.55, 0.45, h * 2, matPilaster, ax + bx, ARENA_CEIL - 0.22, az, false);
  });
  [-8, 0, 8].forEach((lx) => {
    [-7, 7].forEach((lz) => {
      box(0.45, 0.12, 3.6, matLampGlow, ax + lx, ARENA_CEIL - 0.46, az + lz, false);
    });
  });

  // 3. KÜLSŐ FALAK + OLAJZÖLD LÁBAZAT + OKKER PÁRKÁNY
  const wallBox = (cx, cz, w, d) => {
    box(w, H, d, matWallCream, cx, GY + H / 2, cz, true);
    obstacles.push({ x: cx, z: cz, hx: w / 2, hz: d / 2, top: ARENA_CEIL });
  };
  wallBox(ax, az - h - 1, h * 2 + 4, 2);
  wallBox(ax, az + h + 1, h * 2 + 4, 2);
  wallBox(ax - h - 1, az, 2, h * 2 + 4);
  wallBox(ax + h + 1, az, 2, h * 2 + 4);

  // Jellegzetes olajzöld olajlábazat (1.55 m) és okker díszcsík minden falon
  box(h * 2, 1.55, 0.16, matDadoOlive, ax, GY + 0.775, az - h + 0.08, false);
  box(h * 2, 1.55, 0.16, matDadoOlive, ax, GY + 0.775, az + h - 0.08, false);
  box(0.16, 1.55, h * 2, matDadoOlive, ax - h + 0.08, GY + 0.775, az, false);
  box(0.16, 1.55, h * 2, matDadoOlive, ax + h - 0.08, GY + 0.775, az, false);

  box(h * 2, 0.14, 0.22, matOchreTrim, ax, GY + 1.6, az - h + 0.11, false);
  box(h * 2, 0.14, 0.22, matOchreTrim, ax, GY + 1.6, az + h - 0.11, false);
  box(0.22, 0.14, h * 2, matOchreTrim, ax - h + 0.11, GY + 1.6, az, false);
  box(0.22, 0.14, h * 2, matOchreTrim, ax + h - 0.11, GY + 1.6, az, false);

  // 4. NAGY OSZTOTT ISKOLAI ABLAKOK ÉS SÖTÉT FA TANTERMI AJTÓK
  const addSchoolWindowWall = (wx, wz, rotY) => {
    const wg = new THREE.Group();
    wg.position.set(wx, GY + 4.1, wz);
    wg.rotation.y = rotY;
    box(2.1, 3.6, 0.14, matOchreTrim, 0, 0, 0, false);
    box(1.85, 3.35, 0.18, matWinFrame, 0, 0, 0.02, false);
    box(1.65, 3.15, 0.2, matWinDay, 0, 0, 0.03, false);
    box(0.08, 3.15, 0.22, matWinFrame, 0, 0, 0.04, false);
    box(1.65, 0.08, 0.22, matWinFrame, 0, 0.45, 0.04, false);
    group.add(wg);
  };
  [-9.5, -3.5, 3.5, 9.5].forEach((off) => {
    addSchoolWindowWall(ax + off, az - h + 0.1, 0);
    addSchoolWindowWall(ax - h + 0.1, az + off, Math.PI / 2);
  });

  // Tantermi dupla faajtók a keleti és déli falon + zöld iskolai tábla
  [-8.0, 8.0].forEach((dz) => {
    box(0.22, 2.75, 1.85, matOchreTrim, ax + h - 0.11, GY + 1.38, az + dz, false);
    box(0.26, 2.6, 1.65, matWoodDoor, ax + h - 0.13, GY + 1.3, az + dz, false);
    box(0.28, 0.55, 1.5, matWinDay, ax + h - 0.14, GY + 3.05, az + dz, false);
  });
  // Zöld krétatábla a déli falon
  box(4.2, 1.45, 0.16, matOchreTrim, ax - 7.5, GY + 2.45, az + h - 0.1, false);
  box(3.95, 1.25, 0.2, matBoard, ax - 7.5, GY + 2.45, az + h - 0.12, false);

  // 5. AULA TARTÓOSZLOPOK (TISZTA RÁLÁTÁS A (0, ±12) KEZDŐPONTOKRÓL)
  [[-6.4, -4.6], [6.4, -4.6], [-6.4, 4.6], [6.4, 4.6]].forEach(([px, pz]) => {
    addSolid(px, pz, 1.35, 1.35, H, matPilaster);
    box(1.48, 1.55, 1.48, matDadoOlive, ax + px, GY + 0.775, az + pz, false);
    box(1.54, 0.14, 1.54, matOchreTrim, ax + px, GY + 1.6, az + pz, false);
  });

  // 6. ISKOLAI BÚTORZAT ÉS FEDEZÉKEK (AULA PULT, SVÉDSZEKRÉNY, ÖLTÖZŐSZEKRÉNYEK, PADOK)
  // Középső aula információs / serleg-vitrin pult (alacsony fedezék)
  addSolid(0, 0, 2.8, 1.5, 1.15, matWoodDoor);
  box(2.9, 0.12, 1.6, matOchreTrim, ax, GY + 1.18, az, false);

  // Nyugati oldalon: tornatermi svédszekrény (bőr tetejű, ugrálható fedezék)
  addSolid(-11.4, 0, 1.4, 3.2, 1.25, matParquet);
  box(1.46, 0.28, 3.26, matLeather, ax - 11.4, GY + 1.32, az, true);
  obstacles[obstacles.length - 1].top = GY + 1.46;

  // Keleti oldalon: fém diák-öltözőszekrény sor (magas fedezék)
  addSolid(11.6, 0, 1.2, 4.4, 2.15, matLocker);

  // Folyosói fa padok a két oldalán (nem állják el a (0, ±12) kezdőpontot!)
  [[-4.2, 7.8], [4.2, 7.8], [-4.2, -7.8], [4.2, -7.8]].forEach(([bx, bz]) => {
    addSolid(bx, bz, 2.4, 0.85, 0.85, matWoodDoor);
    box(2.45, 0.1, 0.9, matParquet, ax + bx, GY + 0.88, az + bz, false);
  });

  return {
    name: 'Iskolaépület – Aula és folyosó',
    group,
    obstacles,
    floorY: () => GY
  };
}
