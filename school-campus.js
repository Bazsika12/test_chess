// Távoli épület: az árnyékvetés ki van kapcsolva (a nap felől nézve az épület árnyéka a játéktértől elfelé esik, nem látszik).
// A kapcsoló true-ra állításával az épület szerkezeti elemei újra vetnek árnyékot.
const SCHOOL_CAST_SHADOW = false;

function buildSchoolCampus(THREE) {
  const campus = new THREE.Group();
  campus.name = 'SchoolCampus';

  const matWallCream = new THREE.MeshStandardMaterial({ color: 0xe8d5a3, roughness: 0.82 });
  const matPilaster  = new THREE.MeshStandardMaterial({ color: 0xf0e1b8, roughness: 0.80 });
  const matOchreTrim = new THREE.MeshStandardMaterial({ color: 0xd99b4e, roughness: 0.78 });
  const matSideWall  = new THREE.MeshStandardMaterial({ color: 0xdfa958, roughness: 0.82 });
  const matPlinth    = new THREE.MeshStandardMaterial({ color: 0x6e7348, roughness: 0.90 });
  const matRoofRed   = new THREE.MeshStandardMaterial({ color: 0xb8523b, roughness: 0.72 });
  const matRoofGreen = new THREE.MeshStandardMaterial({ color: 0x7a8c77, roughness: 0.75 });
  const matWinFrame  = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.45 });
  const matWinGlass  = new THREE.MeshStandardMaterial({ color: 0x263849, roughness: 0.20, metalness: 0.35 });
  const matWinWarm   = new THREE.MeshStandardMaterial({ color: 0xf5d284, emissive: 0x5c3e0e, emissiveIntensity: 0.45, roughness: 0.35 });
  const matWoodDoor  = new THREE.MeshStandardMaterial({ color: 0x4b2e1b, roughness: 0.65 });
  const matBrass     = new THREE.MeshStandardMaterial({ color: 0xd9b24c, roughness: 0.30, metalness: 0.80 });
  const matGrille    = new THREE.MeshStandardMaterial({ color: 0x22261c, roughness: 0.85 });
  const matAsphalt   = new THREE.MeshStandardMaterial({ color: 0x4c5157, roughness: 0.92 });
  const matSidewalk  = new THREE.MeshStandardMaterial({ color: 0xb8b5ad, roughness: 0.88 });
  const matGrass     = new THREE.MeshStandardMaterial({ color: 0x4b6e3c, roughness: 0.95 });
  const matShelter   = new THREE.MeshStandardMaterial({ color: 0x3b6144, roughness: 0.50, metalness: 0.30 });
  const matBench     = new THREE.MeshStandardMaterial({ color: 0x8d4b27, roughness: 0.70 });
  const matTrunk     = new THREE.MeshStandardMaterial({ color: 0x4e3928, roughness: 0.90 });
  const matFoliage1  = new THREE.MeshStandardMaterial({ color: 0x2f5229, roughness: 0.88 });
  const matFoliage2  = new THREE.MeshStandardMaterial({ color: 0x3f6935, roughness: 0.86 });
  const matSignBlue  = new THREE.MeshStandardMaterial({ color: 0x1e5aa8, roughness: 0.45 });

  // Megosztott egységkocka geometria
  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);

  const box = (w, h, d, mat, x, y, z, parent = campus, cast = true) => {
    const m = new THREE.Mesh(unitBoxGeo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.castShadow = SCHOOL_CAST_SHADOW && cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  const addWindow = (x, y, z, rotY, parent, isNarrow = false, warm = false) => {
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;
    const w = isNarrow ? 0.78 : 1.38;
    const h = 2.15;
    box(w + 0.22, h + 0.22, 0.14, matOchreTrim, 0, 0, 0, wg, false);
    box(w + 0.30, 0.12, 0.22, matPilaster, 0, -h / 2 - 0.10, 0.04, wg, false);
    box(w, h, 0.18, matWinFrame, 0, 0, 0.02, wg, false);
    box(w - 0.18, h - 0.18, 0.20, warm ? matWinWarm : matWinGlass, 0, 0, 0.03, wg, false);
    box(0.07, h - 0.12, 0.22, matWinFrame, 0, 0, 0.04, wg, false);
    box(w - 0.12, 0.07, 0.22, matWinFrame, 0, 0.32, 0.04, wg, false);
    parent.add(wg);
  };

  // 1. FŐSZÁRNY + TIMPANONOS FŐBEJÁRAT + MAGYAR ZÁSZLÓ
  const mainW = 30.0, mainD = 11.2, plinthH = 1.35, wallH = 8.4;
  box(mainW + 0.3, plinthH, mainD + 0.3, matPlinth, 0, plinthH / 2, 0);
  box(mainW, 0.24, mainD + 0.45, matPilaster, 0, plinthH + 0.12, 0);
  box(mainW, wallH, mainD, matWallCream, 0, plinthH + wallH / 2, 0);
  // Emeletközi övpárkány és főpárkány
  box(mainW + 0.35, 0.22, mainD + 0.35, matPilaster, 0, plinthH + wallH * 0.50, 0);
  box(mainW + 0.5, 0.34, mainD + 0.5, matPilaster, 0, plinthH + wallH + 0.17, 0);

  // Kiugró középrizalit a főbejáratnál
  const bayW = 5.4;
  box(bayW, plinthH, 0.45, matPlinth, 1.8, plinthH / 2, mainD / 2 + 0.22);
  box(bayW, wallH, 0.40, matPilaster, 1.8, plinthH + wallH / 2, mainD / 2 + 0.20);
  // Díszítő pilaszterek a bejárati rizalit szélein és a kapu mellett
  [-0.65, 0.55, 3.05, 4.25].forEach((px) => {
    box(0.36, wallH, 0.16, matOchreTrim, px, plinthH + wallH / 2, mainD / 2 + 0.42);
  });

  const pedShape = new THREE.Shape();
  pedShape.moveTo(-2.9, 0);
  pedShape.lineTo(2.9, 0);
  pedShape.lineTo(0, 1.35);
  pedShape.closePath();
  const pediment = new THREE.Mesh(
    new THREE.ExtrudeGeometry(pedShape, { depth: 0.48, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06 }),
    matPilaster
  );
  pediment.position.set(1.8, plinthH + 4.35, mainD / 2 + 0.12);
  pediment.castShadow = SCHOOL_CAST_SHADOW;
  campus.add(pediment);

  // Timpanon díszcímere, felülvilágító és kétszárnyú fa főkapu lépcsővel
  box(1.1, 0.65, 0.16, matOchreTrim, 1.8, plinthH + 4.82, mainD / 2 + 0.62);
  box(2.1, 0.65, 0.24, matWinWarm, 1.8, plinthH + 3.85, mainD / 2 + 0.38);
  box(2.1, 3.45, 0.26, matWoodDoor, 1.8, plinthH + 1.72, mainD / 2 + 0.36);
  // Kapu középosztó és rézkilincsek
  box(0.10, 3.45, 0.30, matOchreTrim, 1.8, plinthH + 1.72, mainD / 2 + 0.39);
  box(0.08, 0.26, 0.12, matBrass, 1.62, plinthH + 1.55, mainD / 2 + 0.52, campus, false);
  box(0.08, 0.26, 0.12, matBrass, 1.98, plinthH + 1.55, mainD / 2 + 0.52, campus, false);

  // Bejárati kőlépcsők a járdától a lábazat szintjéig
  for (let st = 0; st < 4; st++) {
    const sh = (st + 1) * (plinthH / 4);
    box(3.1 - st * 0.15, sh, 0.42, matSidewalk, 1.8, sh / 2, mainD / 2 + 1.65 - st * 0.36);
  }

  // Magyar nemzeti zászló arany csúcsdísszel
  const flagGroup = new THREE.Group();
  flagGroup.position.set(2.15, plinthH + 6.2, mainD / 2 + 0.55);
  flagGroup.rotation.z = -0.55;
  box(0.06, 1.85, 0.06, matWinFrame, 0, 0.92, 0, flagGroup);
  const flagTip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), matBrass);
  flagTip.position.y = 1.88;
  flagGroup.add(flagTip);
  box(0.95, 0.20, 0.03, new THREE.MeshStandardMaterial({ color: 0xce2939 }), 0.50, 1.65, 0, flagGroup);
  box(0.95, 0.20, 0.03, matWinFrame, 0.50, 1.45, 0, flagGroup);
  box(0.95, 0.20, 0.03, new THREE.MeshStandardMaterial({ color: 0x477050 }), 0.50, 1.25, 0, flagGroup);
  campus.add(flagGroup);

  // Főhomlokzati és hátsó ablakok, pilaszterek és pinceablak-rácsok
  [-12.2, -9.2, -6.2, -3.2, 6.4, 9.4, 12.4].forEach((bx, idx) => {
    addWindow(bx, plinthH + 2.15, mainD / 2 + 0.02, 0, campus, false, idx % 3 === 1);
    addWindow(bx, plinthH + 6.15, mainD / 2 + 0.02, 0, campus, false, false);
    box(1.55, 1.15, 0.10, matOchreTrim, bx, plinthH + 4.15, mainD / 2 + 0.04);
    box(0.45, wallH, 0.14, matPilaster, bx - 1.45, plinthH + wallH / 2, mainD / 2 + 0.05);
    box(0.95, 0.52, 0.12, matGrille, bx, plinthH * 0.52, mainD / 2 + 0.14);
  });
  // Hátsó főszárny ablakai (az oldalszárnytól balra eső szakaszon)
  [-12.2, -9.2, -6.2, -3.2].forEach((bx) => {
    addWindow(bx, plinthH + 2.15, -mainD / 2 - 0.02, Math.PI, campus, false, false);
    addWindow(bx, plinthH + 6.15, -mainD / 2 - 0.02, Math.PI, campus, false, false);
  });
  [0.75, 1.80, 2.85].forEach((nx) => addWindow(nx, plinthH + 6.35, mainD / 2 + 0.22, 0, campus, true, true));
  [-2.6, 2.6].forEach((oz) => {
    addWindow(mainW / 2 + 0.02, plinthH + 2.15, oz, Math.PI / 2, campus, false);
    addWindow(mainW / 2 + 0.02, plinthH + 6.15, oz, Math.PI / 2, campus, false);
    addWindow(-mainW / 2 - 0.02, plinthH + 2.15, oz, -Math.PI / 2, campus, false);
    addWindow(-mainW / 2 - 0.02, plinthH + 6.15, oz, -Math.PI / 2, campus, false);
  });

  // Magastető és kémények fedlappal
  const roofH = 4.2;
  const roofGeo = new THREE.CylinderGeometry(8.5, 16.4, roofH, 4, 1);
  roofGeo.rotateY(Math.PI / 4);
  const roofMesh = new THREE.Mesh(roofGeo, matRoofRed);
  roofMesh.scale.set(1.36, 1.0, 0.54);
  roofMesh.position.set(0, plinthH + wallH + 0.34 + roofH / 2, 0);
  roofMesh.castShadow = SCHOOL_CAST_SHADOW;
  campus.add(roofMesh);

  [-6.5, 6.5].forEach((cx) => {
    const chimY = plinthH + wallH + roofH + 0.35;
    box(0.85, 1.8, 0.85, matRoofRed, cx, chimY, -0.4);
    box(1.05, 0.16, 1.05, matPilaster, cx, chimY + 0.96, -0.4);
  });

  // 2. BAL SAROKTORONY KÚPOS TETŐVEL, PÁRKÁNYOKKAL, ABLAKOKKAL ÉS CSÚCSDÍSSZEL
  const towerX = -mainW / 2 - 1.1, towerZ = -mainD / 2 + 1.2, towerR = 2.45;
  const cylPlinth = new THREE.Mesh(new THREE.CylinderGeometry(towerR + 0.14, towerR + 0.14, plinthH, 20), matPlinth);
  cylPlinth.position.set(towerX, plinthH / 2, towerZ);
  campus.add(cylPlinth);

  const cylPlinthCap = new THREE.Mesh(new THREE.CylinderGeometry(towerR + 0.22, towerR + 0.22, 0.22, 20), matPilaster);
  cylPlinthCap.position.set(towerX, plinthH + 0.11, towerZ);
  campus.add(cylPlinthCap);

  const cylWall = new THREE.Mesh(new THREE.CylinderGeometry(towerR, towerR, wallH + 0.6, 20), matWallCream);
  cylWall.position.set(towerX, plinthH + (wallH + 0.6) / 2, towerZ);
  cylWall.castShadow = SCHOOL_CAST_SHADOW;
  campus.add(cylWall);

  const cylCornice = new THREE.Mesh(new THREE.CylinderGeometry(towerR + 0.28, towerR + 0.12, 0.32, 20), matPilaster);
  cylCornice.position.set(towerX, plinthH + wallH + 0.6, towerZ);
  campus.add(cylCornice);

  // Saroktorony ablakai két szinten
  [Math.PI * 0.75, Math.PI, -Math.PI * 0.75].forEach((ang) => {
    const wx = towerX + Math.sin(ang) * (towerR + 0.02);
    const wz = towerZ + Math.cos(ang) * (towerR + 0.02);
    addWindow(wx, plinthH + 2.3, wz, ang, campus, true, false);
    addWindow(wx, plinthH + 6.3, wz, ang, campus, true, true);
  });

  const coneH = 4.9;
  const coneRoof = new THREE.Mesh(new THREE.ConeGeometry(towerR + 0.35, coneH, 20), matRoofRed);
  coneRoof.position.set(towerX, plinthH + wallH + 0.75 + coneH / 2, towerZ);
  coneRoof.castShadow = SCHOOL_CAST_SHADOW;
  campus.add(coneRoof);

  const towerFinial = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.3, 8), matBrass);
  towerFinial.position.set(towerX, plinthH + wallH + 0.75 + coneH + 0.6, towerZ);
  campus.add(towerFinial);

  // 3. OLDALSZÁRNY ZÖLD TETŐVEL, KÉTOLDALI ABLAKOKKAL ÉS HÁTSÓ MŰHELYSZÁRNNYAL
  const sideW = 11.4, sideD = 18.5, sideH = 7.6, sideX = 4.2, sideZ = -mainD / 2 - sideD / 2 + 0.4;
  box(sideW + 0.2, plinthH, sideD, matPlinth, sideX, plinthH / 2, sideZ);
  box(sideW, sideH, sideD, matSideWall, sideX, plinthH + sideH / 2, sideZ);
  box(sideW + 0.7, 0.55, sideD + 0.7, matRoofGreen, sideX, plinthH + sideH + 0.28, sideZ);
  // Alacsony kontyolt tetőfelépítmény az oldalszárnyon
  const sideRoofGeo = new THREE.CylinderGeometry(2.8, 6.2, 2.1, 4, 1);
  sideRoofGeo.rotateY(Math.PI / 4);
  const sideRoof = new THREE.Mesh(sideRoofGeo, matRoofGreen);
  sideRoof.scale.set(1.28, 1.0, 2.08);
  sideRoof.position.set(sideX, plinthH + sideH + 0.55 + 1.05, sideZ);
  sideRoof.castShadow = SCHOOL_CAST_SHADOW;
  campus.add(sideRoof);

  [-3.2, -6.4, -9.6, -12.8, -16.0].forEach((wz) => {
    // Jobb oldali ablaksor (+X)
    addWindow(sideX + sideW / 2 + 0.02, plinthH + 1.9, wz, Math.PI / 2, campus, false);
    addWindow(sideX + sideW / 2 + 0.02, plinthH + 5.4, wz, Math.PI / 2, campus, false);
    // Bal oldali udvari ablaksor (-X)
    addWindow(sideX - sideW / 2 - 0.02, plinthH + 1.9, wz, -Math.PI / 2, campus, false);
    addWindow(sideX - sideW / 2 - 0.02, plinthH + 5.4, wz, -Math.PI / 2, campus, false);
  });

  // Hátsó tanműhely / kazánház melléképület ajtóval és ablakkal
  const annexX = sideX + 1.5, annexZ = sideZ - sideD / 2 - 2.6;
  box(6.2, 3.6, 5.4, matWallCream, annexX, 1.8, annexZ);
  box(6.6, 0.4, 5.8, matRoofGreen, annexX, 3.8, annexZ);
  box(1.3, 2.3, 0.16, matWoodDoor, annexX - 1.4, 1.15, annexZ - 2.72);
  addWindow(annexX + 1.3, 1.9, annexZ - 2.72, Math.PI, campus, false);

  // 4. ELŐTÉR: JÁRDA, ÚTTEST ZEBRA- ÉS FELEZŐVONALLAL, BUSZMEGÁLLÓ, PAD, SPORTUDVAR ÉS FÁK
  box(44, 0.14, 3.4, matSidewalk, 0, 0.07, mainD / 2 + 2.4, campus, false);
  box(44, 0.10, 6.5, matAsphalt, 0, 0.05, mainD / 2 + 7.4, campus, false);

  // Úttest felezővonal és gyalogátkelő (zebra) az iskola előtt
  for (let rx = -19; rx <= 19; rx += 4.2) {
    if (Math.abs(rx - 1.8) > 2.4) {
      box(2.1, 0.02, 0.16, matWinFrame, rx, 0.11, mainD / 2 + 7.4, campus, false);
    }
  }
  for (let zx = 0.2; zx <= 3.4; zx += 0.8) {
    box(0.42, 0.02, 5.2, matWinFrame, zx, 0.11, mainD / 2 + 7.4, campus, false);
  }

  // Buszmegálló váró, pad és megállótábla
  const busX = -4.6, busZ = mainD / 2 + 2.1;
  box(3.4, 0.16, 1.45, matRoofGreen, busX, 2.35, busZ);
  [-1.6, 1.6].forEach((px) => [-0.6, 0.6].forEach((pz) => box(0.10, 2.35, 0.10, matShelter, busX + px, 1.18, busZ + pz)));
  box(3.2, 1.9, 0.06, matWinGlass, busX, 1.2, busZ - 0.62);
  box(0.65, 0.85, 0.08, matWinFrame, busX - 1.1, 1.35, busZ - 0.56, campus, false);
  box(2.2, 0.12, 0.48, matBench, busX + 2.9, 0.52, busZ + 0.1);
  // Buszmegálló oszlop kék táblával
  box(0.08, 2.9, 0.08, matShelter, busX - 2.3, 1.45, busZ + 0.55);
  box(0.45, 0.55, 0.06, matSignBlue, busX - 2.3, 2.65, busZ + 0.55);

  // Sportudvar felfestett pályavonalakkal és kosárlabdapalánkokkal
  const courtX = -2.0, courtZ = mainD / 2 + 19.5;
  box(26, 0.04, 18, matGrass, courtX, 0.02, courtZ, campus, false);
  box(22, 0.08, 14, matSidewalk, courtX, 0.04, courtZ, campus, false);
  // Fehér pályavonalak (oldalvonalak, alapvonalak, középvonal)
  box(20.4, 0.02, 0.14, matWinFrame, courtX, 0.09, courtZ - 6.2, campus, false);
  box(20.4, 0.02, 0.14, matWinFrame, courtX, 0.09, courtZ + 6.2, campus, false);
  box(0.14, 0.02, 12.54, matWinFrame, courtX - 10.2, 0.09, courtZ, campus, false);
  box(0.14, 0.02, 12.54, matWinFrame, courtX + 10.2, 0.09, courtZ, campus, false);
  box(0.14, 0.02, 12.4, matWinFrame, courtX, 0.09, courtZ, campus, false);
  // Két kosárlabdapalánk a pálya két végén
  [-10.6, 10.6].forEach((hx) => {
    const dir = hx < 0 ? 1 : -1;
    box(0.14, 3.4, 0.14, matShelter, courtX + hx, 1.7, courtZ);
    box(0.08, 1.05, 1.55, matWinFrame, courtX + hx + dir * 0.35, 3.05, courtZ);
    box(0.45, 0.06, 0.45, matRoofRed, courtX + hx + dir * 0.62, 2.75, courtZ, campus, false);
  });

  // Lombozott fák (többrétegű koronával)
  const trunkGeo  = new THREE.CylinderGeometry(0.28, 0.42, 3.2, 8);
  const crownGeo1 = new THREE.DodecahedronGeometry(2.4, 1);
  const crownGeo2 = new THREE.DodecahedronGeometry(1.75, 1);

  [
    [-19.5, -2.0, 1.25], [-18.5, 4.5, 1.10], [-14.0, 11.5, 1.05],
    [17.5, -1.5, 1.30], [18.0, -8.5, 1.15], [13.5, -17.5, 1.20],
    [-6.0, -14.5, 1.35], [-11.5, -19.0, 1.25]
  ].forEach(([tx, tz, sc], idx) => {
    const tg = new THREE.Group();
    tg.position.set(tx, 0, tz);
    tg.scale.setScalar(sc);

    const trunk = new THREE.Mesh(trunkGeo, matTrunk);
    trunk.position.y = 1.6;
    trunk.castShadow = SCHOOL_CAST_SHADOW;
    tg.add(trunk);

    const primaryMat = idx % 2 === 0 ? matFoliage1 : matFoliage2;
    const secondaryMat = idx % 2 === 0 ? matFoliage2 : matFoliage1;

    const crownMain = new THREE.Mesh(crownGeo1, primaryMat);
    crownMain.position.y = 4.5;
    crownMain.castShadow = SCHOOL_CAST_SHADOW;
    tg.add(crownMain);

    const crownSide = new THREE.Mesh(crownGeo2, secondaryMat);
    crownSide.position.set(0.95, 5.1, 0.55);
    crownSide.castShadow = SCHOOL_CAST_SHADOW;
    tg.add(crownSide);

    campus.add(tg);
  });

  return campus;
}
