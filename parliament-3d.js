// Távoli épület: az árnyékvetés ki van kapcsolva (a nap felől nézve az épület árnyéka a játéktértől elfelé esik, nem látszik).
// A kapcsoló true-ra állításával az épület szerkezeti elemei újra vetnek árnyékot.
const PARLIAMENT_CAST_SHADOW = false;

function buildParliamentBuilding(THREE) {
  const parl = new THREE.Group();
  parl.name = 'ParliamentBuilding';

  // Gazdag, részletes anyagok az Országházhoz (mészkő, neogótikus árkádok, vörösréz kupola, aranyozás)
  const matLimestone  = new THREE.MeshStandardMaterial({ color: 0xe7dec8, roughness: 0.78 });
  const matLimestone2 = new THREE.MeshStandardMaterial({ color: 0xd5c9ad, roughness: 0.82 });
  const matPlinth     = new THREE.MeshStandardMaterial({ color: 0x9b927d, roughness: 0.88 });
  const matRoofCopper = new THREE.MeshStandardMaterial({ color: 0x7b3f32, roughness: 0.50, metalness: 0.28 });
  const matDomeMetal  = new THREE.MeshStandardMaterial({ color: 0x6c3529, roughness: 0.40, metalness: 0.48 });
  const matGold       = new THREE.MeshStandardMaterial({ color: 0xe6be53, roughness: 0.26, metalness: 0.82 });
  const matWinDark    = new THREE.MeshStandardMaterial({ color: 0x243347, roughness: 0.25, metalness: 0.35 });
  const matWinWarm    = new THREE.MeshStandardMaterial({ color: 0xf7d388, emissive: 0x6e470c, emissiveIntensity: 0.65, roughness: 0.32 });
  const matCarpetRed  = new THREE.MeshStandardMaterial({ color: 0x9e242b, roughness: 0.84 });
  const matWater      = new THREE.MeshStandardMaterial({ color: 0x366987, roughness: 0.18, metalness: 0.52 });
  const matLampPole   = new THREE.MeshStandardMaterial({ color: 0x2a2f33, roughness: 0.45, metalness: 0.65 });

  // Megosztott alapgeometriák a gyorsabb betöltéshez és kisebb GPU memóriaigényhez
  const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);

  const box = (w, h, d, mat, x, y, z, parent = parl, cast = true) => {
    const m = new THREE.Mesh(unitBoxGeo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    m.castShadow = PARLIAMENT_CAST_SHADOW && cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // Díszes neogótikus ablaksor és fiatornyos árkád generátor
  const pinGeo = new THREE.ConeGeometry(0.32, 2.2, 6);
  const addGothicBay = (x, z, rotY, width, height, levels = 2, parent = parl) => {
    const bg = new THREE.Group();
    bg.position.set(x, 0, z);
    bg.rotation.y = rotY;

    // Függőleges támpillérek és csúcsos fiatornyok
    [-width / 2, width / 2].forEach((px) => {
      box(0.42, height + 1.4, 0.55, matLimestone2, px, (height + 1.4) / 2, 0.15, bg);
      const pin = new THREE.Mesh(pinGeo, matLimestone);
      pin.position.set(px, height + 2.4, 0.15);
      pin.castShadow = PARLIAMENT_CAST_SHADOW;
      bg.add(pin);
    });

    // Csúcsíves ablakok és kőosztók szintenként
    const archGeo = new THREE.ConeGeometry(width * 0.24, 0.95, 4);
    for (let lv = 0; lv < levels; lv++) {
      const wy = 2.6 + lv * (height / levels);
      const winMat = (lv === 0 && Math.abs(x) < 30) ? matWinWarm : matWinDark;
      box(width * 0.56, 2.4, 0.22, matLimestone2, 0, wy, 0.05, bg, false);
      box(width * 0.42, 2.1, 0.26, winMat, 0, wy, 0.08, bg, false);
      // Függőleges kőmérmű osztás az ablak közepén
      box(0.08, 2.15, 0.30, matLimestone, 0, wy, 0.10, bg, false);
      const arch = new THREE.Mesh(archGeo, winMat);
      arch.rotation.y = Math.PI / 4;
      arch.position.set(0, wy + 1.35, 0.08);
      bg.add(arch);
    }
    parent.add(bg);
  };

  // 1. DUNA-PARTI RAKPART, KOSSUTH-TÉRI SÉTÁNY ÉS LÁBAZAT (Z-fighting mentes szintezéssel)
  box(116, 1.8, 28, matPlinth, 0, 0.9, 0);
  box(118, 0.35, 29, matLimestone2, 0, 1.95, 0);
  // Díszes sétány a főhomlokzat előtt (z: 14.0 .. 26.0, a rakpart elé illesztve átfedés nélkül)
  box(140, 0.12, 12, matLimestone2, 0, 0.06, 20.0, parl, false);
  // Duna-parti rakpartszegély és vízfelület a háttérben (-Z)
  box(150, 0.45, 2.2, matLimestone2, 0, 0.225, -15.1);
  box(160, 0.08, 24, matWater, 0, 0.04, -28.0, parl, false);

  // Duna-parti kőkorlát (mellvéd) oszlopokkal
  for (let bx = -56; bx <= 56; bx += 4) {
    box(0.32, 0.95, 0.32, matLimestone, bx, 0.85, -14.6, parl, false);
  }
  box(114, 0.20, 0.46, matLimestone2, 0, 1.38, -14.6, parl, false);

  // 2. FŐÉPÜLET ÉS KÉT SZIMMETRIKUS SZÁRNY (delegációs és kupolacsarnok)
  const mainW = 104, mainH = 14.5, mainD = 18;
  box(mainW, mainH, mainD, matLimestone, 0, 1.8 + mainH / 2, 0);
  // Övpárkány és főpárkány a homlokzaton
  box(mainW + 0.6, 0.32, mainD + 0.6, matLimestone2, 0, 1.8 + mainH * 0.52, 0);
  box(mainW + 0.9, 0.44, mainD + 0.9, matLimestone2, 0, 1.8 + mainH + 0.12, 0);

  // Bal és jobb kiugró sarokpavilonok (Országgyűlési ülésterem szárnyak)
  const cornerTowerGeo = new THREE.CylinderGeometry(1.1, 1.3, 21, 10);
  const cornerSpireGeo = new THREE.ConeGeometry(1.5, 6.2, 10);
  const finialBallGeo  = new THREE.SphereGeometry(0.32, 8, 8);

  [-41, 41].forEach((sx) => {
    box(20, 16.2, 22, matLimestone, sx, 1.8 + 8.1, 2.5);
    box(20.6, 0.42, 22.6, matLimestone2, sx, 1.8 + 16.2 + 0.12, 2.5);

    // Meredek kontyolt tető a szárnyakon + arany tetőgerinc dísz
    const wingRoof = new THREE.Mesh(new THREE.ConeGeometry(15.2, 6.8, 4), matRoofCopper);
    wingRoof.rotation.y = Math.PI / 4;
    wingRoof.scale.set(1.05, 1.0, 1.15);
    wingRoof.position.set(sx, 1.8 + 16.2 + 3.4, 2.5);
    wingRoof.castShadow = PARLIAMENT_CAST_SHADOW;
    parl.add(wingRoof);

    const wingFinial = new THREE.Mesh(new THREE.ConeGeometry(0.35, 2.2, 8), matGold);
    wingFinial.position.set(sx, 1.8 + 16.2 + 7.6, 2.5);
    parl.add(wingFinial);

    // Szárnyak saroktornyai
    [[-8.5, -7.5], [8.5, -7.5], [-8.5, 12.5], [8.5, 12.5]].forEach(([ox, oz]) => {
      const tw = new THREE.Mesh(cornerTowerGeo, matLimestone2);
      tw.position.set(sx + ox, 10.5, 2.5 + oz);
      tw.castShadow = PARLIAMENT_CAST_SHADOW;
      parl.add(tw);

      const sp = new THREE.Mesh(cornerSpireGeo, matRoofCopper);
      sp.position.set(sx + ox, 24.1, 2.5 + oz);
      sp.castShadow = PARLIAMENT_CAST_SHADOW;
      parl.add(sp);

      const fb = new THREE.Mesh(finialBallGeo, matGold);
      fb.position.set(sx + ox, 27.3, 2.5 + oz);
      parl.add(fb);
    });
  });

  // Főépület meredek gerincű tetőzete és aranyozott tetőtaréja
  const ridgeGeo = new THREE.CylinderGeometry(5.2, 10.2, 6.4, 4, 1);
  ridgeGeo.rotateY(Math.PI / 4);
  const ridgeRoof = new THREE.Mesh(ridgeGeo, matRoofCopper);
  ridgeRoof.scale.set(5.4, 1.0, 1.05);
  ridgeRoof.position.set(0, 1.8 + mainH + 3.2, 0);
  ridgeRoof.castShadow = PARLIAMENT_CAST_SHADOW;
  parl.add(ridgeRoof);
  box(54, 0.35, 0.35, matGold, 0, 1.8 + mainH + 6.45, 0, parl, false);

  // 3. KÖZPONTI DÍSZBEJÁRAT ÉS KOSSUTH-TÉRI FŐLÉPCSŐ
  box(24, 16.8, 8.5, matLimestone, 0, 1.8 + 8.4, 11.5);
  box(24.6, 0.42, 9.0, matLimestone2, 0, 1.8 + 16.8 + 0.12, 11.5);

  const entryRoof = new THREE.Mesh(new THREE.ConeGeometry(13.5, 6.0, 4), matRoofCopper);
  entryRoof.rotation.y = Math.PI / 4;
  entryRoof.scale.set(1.25, 1.0, 0.55);
  entryRoof.position.set(0, 1.8 + 16.8 + 3.0, 11.5);
  entryRoof.castShadow = PARLIAMENT_CAST_SHADOW;
  parl.add(entryRoof);

  // Helyesen kifelé (+Z) lejtő monumentális lépcsősor és lépcsőfokokra illeszkedő vörös szőnyeg
  const stepCount = 7;
  const startZ = 15.75; // A főbejárati rizalit elülső síkja (11.5 + 8.5 / 2)
  const totalRun = 5.6;
  const stepRun = totalRun / stepCount;
  const topY = 1.8;
  const bottomY = 0.12;
  const stepRise = (topY - bottomY) / stepCount;

  for (let s = 0; s < stepCount; s++) {
    // s = 0 a legalsó lépcsőfok elöl, s = 6 a legfelső a kapu előtt
    const stepH = bottomY + (s + 1) * stepRise;
    const stepW = 22.0 - s * 0.45;
    const zFront = startZ + (stepCount - s) * stepRun;
    const zCenter = startZ + (zFront - startZ) / 2;
    const dStep = zFront - startZ;

    box(stepW, stepH, dStep, matLimestone2, 0, stepH / 2, zCenter);
    // Vörös díszszőnyeg fokonként (Z-fighting nélkül, 0.04 egységgel a kő felett)
    box(5.2, 0.05, stepRun + 0.06, matCarpetRed, 0, stepH + 0.025, zFront - stepRun / 2, parl, false);
  }

  // Kétoldali kőmellvéd a főlépcső mellett
  [-11.2, 11.2].forEach((bx) => {
    box(0.85, 1.45, totalRun + 0.6, matLimestone, bx, 0.725, startZ + totalRun / 2);
    box(1.15, 1.85, 1.15, matLimestone2, bx, 0.925, startZ + totalRun + 0.25);
  });

  // Kétoldali díszoszlopos főkapu
  box(6.8, 6.2, 0.8, matWinWarm, 0, 1.8 + 3.1, 15.55);
  box(7.4, 0.45, 1.1, matLimestone2, 0, 1.8 + 6.35, 15.65);
  const colGeo = new THREE.CylinderGeometry(0.36, 0.42, 8.5, 12);
  [-4.2, -2.1, 2.1, 4.2].forEach((cx) => {
    const col = new THREE.Mesh(colGeo, matLimestone2);
    col.position.set(cx, 1.8 + 4.25, 15.85);
    col.castShadow = PARLIAMENT_CAST_SHADOW;
    parl.add(col);
  });

  // 4. NEOGÓTIKUS ABLAKOSZLOPOK AZ ELÜLSŐ, HÁTSÓ (DUNA-PARTI) ÉS OLDALSÓ HOMLOKZATOKON
  for (let x = -48; x <= 48; x += 4.8) {
    // Elülső főhomlokzat (Kossuth tér felé)
    if (Math.abs(x) > 12 && Math.abs(x) < 31) {
      addGothicBay(x, mainD / 2, 0, 4.2, mainH, 2, parl);
    }
    // Hátsó főhomlokzat (Duna-part felé)
    if (Math.abs(x) < 31) {
      addGothicBay(x, -mainD / 2, Math.PI, 4.2, mainH, 2, parl);
    }
  }
  // Kiugró szárnyak ablakai elöl (+13.5) és hátul (-8.5)
  [-46, -41, -36, 36, 41, 46].forEach((wx) => {
    addGothicBay(wx, 13.5, 0, 4.2, 15.5, 3, parl);
    addGothicBay(wx, -8.5, Math.PI, 4.2, 15.5, 3, parl);
  });
  // Oldalsó homlokzatok ablaksorai
  [-3, 2.5, 8].forEach((wz) => {
    addGothicBay(51, wz, Math.PI / 2, 4.2, 15.5, 3, parl);
    addGothicBay(-51, wz, -Math.PI / 2, 4.2, 15.5, 3, parl);
  });

  // 5. IKONIKUS KÖZPONTI KUPOLA (16 SZÖGLETŰ DOB + BORDÁZOTT VÖRÖSRÉZ KUPOLA + ARANY CSÚCS)
  const drumBaseY = 1.8 + mainH;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(7.8, 8.4, 9.5, 16), matLimestone);
  drum.position.set(0, drumBaseY + 4.75, 0);
  drum.castShadow = PARLIAMENT_CAST_SHADOW;
  parl.add(drum);

  // 16 neogótikus támpillér és fiatorony a kupoladob körül
  const buttressGeo = new THREE.BoxGeometry(0.65, 10.8, 1.1);
  const drumPinGeo  = new THREE.ConeGeometry(0.55, 3.6, 6);
  const drumWinGeo  = new THREE.BoxGeometry(1.1, 4.4, 0.4);

  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const rx = Math.cos(ang) * 8.45;
    const rz = Math.sin(ang) * 8.45;
    const buttress = new THREE.Mesh(buttressGeo, matLimestone2);
    buttress.position.set(rx, drumBaseY + 5.2, rz);
    buttress.rotation.y = -ang;
    buttress.castShadow = PARLIAMENT_CAST_SHADOW;
    parl.add(buttress);

    const pinnacle = new THREE.Mesh(drumPinGeo, matLimestone);
    pinnacle.position.set(rx, drumBaseY + 12.2, rz);
    parl.add(pinnacle);

    // Kupoladob megvilágított ablakai
    const wAng = ang + Math.PI / 16;
    const dWin = new THREE.Mesh(drumWinGeo, matWinWarm);
    dWin.position.set(Math.cos(wAng) * 7.85, drumBaseY + 4.8, Math.sin(wAng) * 7.85);
    dWin.rotation.y = -wAng + Math.PI / 2;
    parl.add(dWin);
  }

  // Kupola körerkély párkány és magasított neoreneszánsz kupolahéj + arany bordák
  const domeY = drumBaseY + 9.5;
  const domeGallery = new THREE.Mesh(new THREE.CylinderGeometry(8.6, 8.4, 0.55, 24), matLimestone2);
  domeGallery.position.set(0, domeY + 0.1, 0);
  parl.add(domeGallery);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(7.9, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), matDomeMetal);
  dome.scale.set(1, 1.38, 1);
  dome.position.set(0, domeY, 0);
  dome.castShadow = PARLIAMENT_CAST_SHADOW;
  parl.add(dome);

  const ribGeo = new THREE.TorusGeometry(7.95, 0.14, 6, 18, Math.PI / 2);
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, matGold);
    rib.scale.set(1, 1.38, 1);
    rib.position.set(0, domeY, 0);
    rib.rotation.y = ang;
    parl.add(rib);
  }

  // Kupolalaterna és arany csillagcsúcs
  const lanternY = domeY + 10.8;
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.2, 4.8, 12), matLimestone);
  lantern.position.set(0, lanternY + 2.4, 0);
  parl.add(lantern);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(1.5, 9.5, 12), matGold);
  spire.position.set(0, lanternY + 4.8 + 4.75, 0);
  parl.add(spire);

  const starFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), matGold);
  starFinial.position.set(0, lanternY + 4.8 + 9.8, 0);
  parl.add(starFinial);

  // Két magas központi huszártorony a kupola mellett
  const centralTowerGeo = new THREE.CylinderGeometry(1.6, 1.9, 25, 12);
  const centralConeGeo  = new THREE.ConeGeometry(2.3, 9.2, 12);
  [-13.5, 13.5].forEach((tx) => {
    const tw = new THREE.Mesh(centralTowerGeo, matLimestone);
    tw.position.set(tx, 12.5, 9.5);
    tw.castShadow = PARLIAMENT_CAST_SHADOW;
    parl.add(tw);
    const cone = new THREE.Mesh(centralConeGeo, matRoofCopper);
    cone.position.set(tx, 29.6, 9.5);
    cone.castShadow = PARLIAMENT_CAST_SHADOW;
    parl.add(cone);
    const fin = new THREE.Mesh(finialBallGeo, matGold);
    fin.scale.setScalar(1.4);
    fin.position.set(tx, 34.4, 9.5);
    parl.add(fin);
  });

  // 6. KOSSUTH-TÉRI KLASSZIKUS KANDELÁBEREK A SÉTÁNY MENTÉN
  const poleGeo = new THREE.CylinderGeometry(0.08, 0.14, 3.6, 8);
  const globeGeo = new THREE.SphereGeometry(0.24, 10, 10);
  [-32, -16, 16, 32].forEach((lx) => {
    const lg = new THREE.Group();
    lg.position.set(lx, 0.12, 22.8);
    const pole = new THREE.Mesh(poleGeo, matLampPole);
    pole.position.y = 1.8;
    lg.add(pole);
    const globe = new THREE.Mesh(globeGeo, matWinWarm);
    globe.position.y = 3.72;
    lg.add(globe);
    parl.add(lg);
  });

  return parl;
}
