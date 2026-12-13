// ===== FÖLD ALATTI PÁRBAJ-ARÉNA (underground-arena.js) =====
// Alaphelyzetben láthatatlan (visible = false): a láthatatlan csoport sem a renderelőbe, sem a fénykezelésbe nem kerül,
// és a párbaj-ütközések, lövedékek és a párbaj-frissítés csak DUEL módban futnak. A három függvény:
//   showUndergroundArena()  – megjeleníti az arénát, véletlen (de spawn-tiszta) elrendezést választ, és visszaadja az indexét
//   hideUndergroundArena()  – újra elrejti (párbaj vége után, sakk / főmenü)
//   spawnLaneClear(idx)     – igaz, ha a két spawn-pont előtti sáv az adott elrendezésben szabad
let arenaVisible = false;
// Padló: y = GY (-11), mennyezet: y = -2 (a tartógerendák alja). Sakk módban láthatatlan.
// INTERIOR_CAST_SHADOW: false esetén a zárt aréna statikus meshei nem vetnek árnyékot (a shadow pass kihagyja őket). A mennyezet és a felszín alatti
// "tető" elzárja a nap (sun) fényét, a belső PointLight-ok pedig nem vetnek árnyékot, ezért az árnyéktérkép-renderelés itt felesleges.
// A dinamikus harcosok (buildFighterMesh) és a "roof" mesh (scene-ben) castShadow = true marad. true: a belső statikus elemek újra vetnek.
const INTERIOR_CAST_SHADOW = false;
// INTERIOR_RECEIVE_SHADOW: false esetén a zárt aréna statikus meshei nem mintavételezik az árnyéktérképet (párbaj alatt a nap intenzitása 0,
// nincs árnyékot vető fény, ami a belső tereket érné). A roof (scene) és a dinamikus meshek nem érintettek. true: visszaáll az eredeti mintavétel.
const INTERIOR_RECEIVE_SHADOW = false;
function applyInteriorShadowRule(root) {
  if (!root || !root.traverse) return;
  root.traverse(o => {
    if (!o.isMesh) return;
    if (!INTERIOR_CAST_SHADOW) o.castShadow = false;
    if (!INTERIOR_RECEIVE_SHADOW) o.receiveShadow = false;
  });
}
const arenaObstacles = [];                  // a teljes ütközési lista (falak + aktuális elrendezés)
const arenaWallObs = [], arenaLayoutObs = [];
const undergroundArena = new THREE.Group();
undergroundArena.visible = false;
undergroundArena.name = 'undergroundArena';
scene.add(undergroundArena);
const arenaShell = new THREE.Group();        // a föld alatti csarnok saját padlója, mennyezete, gerendái és falai (belső térnél rejtett)
undergroundArena.add(arenaShell);
const arenaLayoutGroup = new THREE.Group();
undergroundArena.add(arenaLayoutGroup);
// 4 fedezék-elrendezés: [dx, dz, szél, mély, magasság] a közép-ponttól; ramps = csak látványos lejtők
const ARENA_LAYOUTS = [
  { name: 'Bunker', color: 0x6b6558, items: [[-3.6, -5, 3.4, 1, 2.6], [3.6, -5, 3.4, 1, 2.6], [-5, -1, 1, 7, 2.6], [5, -1, 1, 7, 2.6], [-3.6, 4, 2.2, 1, 2.6], [3.6, 4, 2.2, 1, 2.6]   /* a spawn-sáv (|x| ≤ 1.8) szabad */, [-6, 8.5, 3, 1.2, 2.2]] },
  { name: 'Raktárcsarnok', color: 0x8a6d4b, items: [[-7, -6, 3, 3, 2.2], [7, -6, 3, 3, 2.2], [-7, 5, 3, 3, 2.2], [7, 5, 3, 3, 2.2], [0, 0, 2.4, 6, 2.6], [-12, 0, 1.2, 3, 2.2], [12, 0, 1.2, 3, 2.2]] },
  { name: 'Rámpás gyakorlótér', color: 0x7c8798, items: [[-6, -5, 6, 4, 1.4], [6, 5, 6, 4, 1.4], [0, 0, 2.8, 2.8, 2.6], [-11, 7, 2, 2, 2.6], [11, -7, 2, 2, 2.6]], ramps: [[-6, -0.5, 2, 4, 1.4], [6, 9.5, 2, 4, 1.4]] },
  { name: 'Oszlopcsarnok', color: 0x9a9486, items: [[-8, -8, 1.8, 1.8, ARENA_H], [-8, 0, 1.8, 1.8, ARENA_H], [-8, 8, 1.8, 1.8, ARENA_H], [-4, -4, 1.8, 1.8, ARENA_H], [4, 4, 1.8, 1.8, ARENA_H], [8, -8, 1.8, 1.8, ARENA_H], [8, 0, 1.8, 1.8, ARENA_H], [8, 8, 1.8, 1.8, ARENA_H]] }
];
(function buildUnderground() {
  const { x: ax, z: az, half: h } = ARENA;
  const CEIL = ARENA_CEIL, H = ARENA_H;
  const floorM = stdMat(0x8e8a7c, { roughness: 0.9 }), ceilM = stdMat(0x4b4a46, { roughness: 0.95 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(h * 2 + 2, h * 2 + 2), floorM);
  floor.rotation.x = -Math.PI / 2; floor.position.set(ax, GY + 0.03, az); floor.receiveShadow = true;
  arenaShell.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(h * 2 + 2, h * 2 + 2), ceilM);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(ax, CEIL, az);
  arenaShell.add(ceil);
  const ring = new THREE.Mesh(new THREE.RingGeometry(5.6, 6.1, 40), new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(ax, GY + 0.05, az);
  arenaShell.add(ring);
  // tartógerendák a sakktábla alatt (két réteg, keresztben)
  const beamM = stdMat(0x3f3d38, { roughness: 0.7, metalness: 0.4 });
  for (let i = -2; i <= 2; i++) {
    addBox(h * 2, 0.9, 0.9, ax, CEIL - 0.45, az + i * 6, beamM, arenaShell, true);
    addBox(0.9, 0.9, h * 2, ax + i * 6, CEIL - 1.35, az, beamM, arenaShell, true);
  }
  // határoló falak: teljes magasságúak, a mennyezetig érnek
  const wm = stdMat(0x6b6558, { roughness: 0.8 });
  const wallBox = (cx, cz, w, d) => {
    addBox(w, H, d, cx, GY + H / 2, cz, wm, arenaShell, true);
    arenaWallObs.push({ x: cx, z: cz, hx: w / 2, hz: d / 2, top: CEIL });
  };
  wallBox(ax, az - h - 1, h * 2 + 4, 2); wallBox(ax, az + h + 1, h * 2 + 4, 2);
  wallBox(ax - h - 1, az, 2, h * 2 + 4); wallBox(ax + h + 1, az, 2, h * 2 + 4);
  // Fidesz (+z) és Tisza Párt (-z) sarokoszlopai, logótáblákkal (dekoráció)
  const logoTex = [makeLogoTexture(0), makeLogoTexture(1)];
  [[-h + 1, h - 1, 0], [h - 1, h - 1, 0], [-h + 1, -h + 1, 1], [h - 1, -h + 1, 1]].forEach(([dx, dz, side]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, H, 0.5), new THREE.MeshBasicMaterial({ color: TEAMS[side].hex }));
    b.position.set(ax + dx, GY + H / 2, az + dz);
    undergroundArena.add(b);
    const face = Math.atan2(-dx, -dz);
    [0, Math.PI].forEach(extra => {
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: logoTex[side] }));
      sign.rotation.y = face + extra;
      const off = extra ? -0.27 : 0.27;
      sign.position.set(ax + dx + Math.sin(face) * off, GY + 3.2, az + dz + Math.cos(face) * off);
      undergroundArena.add(sign);
    });
  });
  // belső megvilágítás: pontfények a mennyezet alatt
  [[-9, 9], [9, 9], [-9, -9], [9, -9]].forEach(([x, z]) => {
    const pl = new THREE.PointLight(0xfff1d6, 1.1, 34, 1.3);
    pl.position.set(ax + x, CEIL - 1.8, az + z);
    undergroundArena.add(pl);
  });
  // láthatatlan "tető" a felszín alatt: a napfény ne világítsa meg a csarnokot (csak árnyékot vet, a talajt nem)
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  roof.rotation.x = -Math.PI / 2; roof.position.y = -0.3; roof.castShadow = true;
  scene.add(roof);
  applyInteriorShadowRule(undergroundArena);            // csak a statikus elemek; a roof a scene-ben van, castShadow = true marad
  arenaObstacles.length = 0;
  arenaWallObs.forEach(o => arenaObstacles.push(o));
})();
// Elrendezés alkalmazása: a régi fedezékek eltűnnek, az újak ütköznek és takarnak
function applyArenaLayout(idx) {
  const L = ARENA_LAYOUTS[idx], { x: ax, z: az } = ARENA;
  while (arenaLayoutGroup.children.length) arenaLayoutGroup.remove(arenaLayoutGroup.children[0]);
  arenaLayoutObs.length = 0;
  const mat = stdMat(L.color, { roughness: 0.75 });
  L.items.forEach(([dx, dz, w, d, ht]) => {
    addBox(w, ht, d, ax + dx, GY + ht / 2, az + dz, mat, arenaLayoutGroup, true);
    arenaLayoutObs.push({ x: ax + dx, z: az + dz, hx: w / 2, hz: d / 2, top: GY + ht });
  });
  // dekoratív lejtők a lépcsős blokkok mellett (nem járhatók – csak látvány)
  (L.ramps || []).forEach(([dx, dz, w, d, ht]) => {
    const r = addBox(w, 0.3, d * 1.1, ax + dx, GY + ht * 0.45, az + dz, mat, arenaLayoutGroup, true);
    r.rotation.x = -0.35;
  });
  applyInteriorShadowRule(arenaLayoutGroup);
  arenaObstacles.length = 0;
  arenaWallObs.forEach(o => arenaObstacles.push(o));
  arenaLayoutObs.forEach(o => arenaObstacles.push(o));
}
applyArenaLayout(0);                                  // kezdeti elrendezés (az ütközési lista feltöltéséhez; az aréna rejtett)

// Spawn-tisztás: a játékos és a bot spawn-pontja (z = ±12) és a középpont közötti sáv (|x| ≤ 1.8, |z| ∈ [3, 12]) legyen szabad.
function spawnLaneClear(idx) {
  const L = ARENA_LAYOUTS[idx], { x: ax, z: az } = ARENA;
  const lane = { x0: ax - 1.8, x1: ax + 1.8 };
  return L.items.every(([dx, dz, w, d]) => {
    const x0 = ax + dx - w / 2, x1 = ax + dx + w / 2, z0 = az + dz - d / 2, z1 = az + dz + d / 2;
    const xOver = x1 > lane.x0 && x0 < lane.x1;
    const zOver = (z1 > az + 3 && z0 < az + 12) || (z1 > az - 12 && z0 < az - 3);
    return !(xOver && zOver);
  });
}
// Véletlen, spawn-tiszta elrendezés (egymás utáni ismétlés nélkül, ha lehet)
let lastArenaLayout = -1;
function pickArenaLayout() {
  const ok = ARENA_LAYOUTS.map((_, i) => i).filter(spawnLaneClear);
  if (!ok.length) return 0;
  const pool = ok.filter(i => i !== lastArenaLayout);
  const list = pool.length ? pool : ok;
  const k = list[Math.floor(Math.random() * list.length)];
  lastArenaLayout = k;
  return k;
}
// ----- Belső terek (parliament-interior-3d.js, school-interior-3d.js): egyszer épülnek, alapból rejtve -----
// A párbaj helyszíne a SETTINGS.bgBuilding szerint változik: 'parliament' = Kupolacsarnok, 'school' = Iskola Aulája,
// 'both' = párbajonként felváltva a kettő. Ha egy belső tér nem tölt be, a föld alatti aréna a visszaesés.
// A közös elemek (sarokoszlopok logókkal, pontfények) minden helyszínen megmaradnak; a belső tér saját padlót, falat és mennyezetet hoz.
const ARENA_INTERIORS = {};
// Közös összevonó a belső terek statikus geometriájához: a group (akár többszintű) meshei (anyag, castShadow, receiveShadow)
// kulcs szerint egy-egy összevont BufferGeometry-meshbe kerülnek (pozíció, forgatás, skálázás, indexelt és nem indexelt geometria is).
// A csúcsok a group terébe kerülnek, ezért az összevont mesh mátrixa egységmátrix: egyszer updateMatrix(), majd matrixAutoUpdate = false.
// Ami nem vonható össze (textúrás/tömb-anyag, geometria-tömb nélkül, rejtett node, nem mesh), a helyén marad, de a mátrixa befagy.
// Az obstacles listát nem érinti. Visszaadja: { before, after } meshszám.
function mergeStaticInterior(THREE, root) {
  if (typeof mergeGeometryParts !== 'function' || typeof nodeAffine !== 'function' || typeof compose !== 'function') return null;
  const ID = { L: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] };
  const matIds = new Map(), buckets = new Map(), used = [];
  let before = 0;
  (function walk(o, A) {
    for (const c of o.children.slice()) {
      if (c.visible === false) continue;
      const Ac = compose(A, nodeAffine(c));
      if (c.children && c.children.length) walk(c, Ac);
      if (!c.isMesh) continue;
      before++;
      const g = c.geometry, mat = c.material;
      const pa = g && g.attributes && g.attributes.position && g.attributes.position.array;
      const na = g && g.attributes && g.attributes.normal && g.attributes.normal.array;
      if (!pa || !na || !mat || Array.isArray(mat) || mat.map || mat.alphaMap) continue;
      if (!matIds.has(mat)) matIds.set(mat, matIds.size);
      const key = matIds.get(mat) + '|' + (c.castShadow ? 1 : 0) + '|' + (c.receiveShadow ? 1 : 0);
      if (!buckets.has(key)) buckets.set(key, { mat, cast: !!c.castShadow, recv: !!c.receiveShadow, parts: [] });
      buckets.get(key).parts.push({ pos: pa, nrm: na, idx: g.index ? g.index.array : null, A: Ac });
      used.push(c);
    }
  })(root, ID);
  if (!used.length) return { before, after: before };
  used.forEach(m => { if (m.parent) m.parent.remove(m); if (m.geometry && m.geometry.dispose) m.geometry.dispose(); });
  // az így üressé vált közbenső csoportok eltávolítása
  (function prune(o) {
    for (const c of o.children.slice()) {
      if (c.isMesh || c.isSprite || c.isLight) continue;
      if (c.children && c.children.length) prune(c);
      if (c.children && !c.children.length && c.parent) c.parent.remove(c);
    }
  })(root);
  let made = 0;
  for (const B of buckets.values()) {
    const r = mergeGeometryParts(B.parts);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(r.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(r.nrm, 3));
    geo.setIndex(new THREE.BufferAttribute(r.idx, 1));
    const m = new THREE.Mesh(geo, B.mat);
    m.castShadow = B.cast; m.receiveShadow = B.recv;
    m.updateMatrix(); m.matrixAutoUpdate = false;       // a csúcsok már a group terében vannak: az egységmátrix végleges
    m.userData.mergedStatic = true;
    root.add(m);
    made++;
  }
  let rest = 0;
  root.traverse(o => { if (o === root) return; if (!o.userData.mergedStatic) { if (o.updateMatrix) o.updateMatrix(); o.matrixAutoUpdate = false; } if (o.isMesh) rest++; });
  return { before, after: rest };
}
function registerArenaInterior(key, builder) {
  if (typeof builder !== 'function') return;
  try {
    const r = builder(THREE, ARENA, GY, ARENA_CEIL);
    if (!r || !r.group || !Array.isArray(r.obstacles)) return;
    applyInteriorShadowRule(r.group);                    // előbb a castShadow kikapcsolása, így az összevonás kevesebb (árnyék-kulcs szerinti) meshet hagy
    r.merged = mergeStaticInterior(THREE, r.group);      // ~100+ külön mesh helyett anyagonként egy
    r.group.name = key === 'parliament' ? 'ParliamentInterior' : key === 'school' ? 'SchoolInterior' : key;
    r.group.visible = false;
    undergroundArena.add(r.group);
    ARENA_INTERIORS[key] = r;
  } catch (e) { console.warn('Belső tér nem épült fel: ' + key, e); }
}
registerArenaInterior('parliament', typeof buildParliamentInterior === 'function' ? buildParliamentInterior : null);
registerArenaInterior('school', typeof buildSchoolInterior === 'function' ? buildSchoolInterior : null);
let arenaVenue = 'underground', arenaBothTurn = 0;
function pickArenaVenue() {
  const mode = (typeof SETTINGS !== 'undefined' && SETTINGS.bgBuilding) || 'parliament';
  if (mode === 'both') {
    const keys = ['parliament', 'school'].filter(k => ARENA_INTERIORS[k]);
    if (!keys.length) return 'underground';
    return keys[arenaBothTurn++ % keys.length];
  }
  return ARENA_INTERIORS[mode] ? mode : 'underground';
}
function setArenaVenue(v) {
  arenaVenue = v;
  const inner = v !== 'underground' && !!ARENA_INTERIORS[v];
  if (!inner) arenaVenue = 'underground';
  arenaShell.visible = !inner;
  arenaLayoutGroup.visible = !inner;
  Object.keys(ARENA_INTERIORS).forEach(k => { ARENA_INTERIORS[k].group.visible = inner && k === v; });
  arenaObstacles.length = 0;
  (inner ? ARENA_INTERIORS[v].obstacles : arenaWallObs).forEach(o => arenaObstacles.push(o));
}
function arenaVenueName() {
  return arenaVenue !== 'underground' && ARENA_INTERIORS[arenaVenue] ? ARENA_INTERIORS[arenaVenue].name : ARENA_LAYOUTS[Math.max(lastArenaLayout, 0)].name;
}
function showUndergroundArena() {
  arenaVisible = true;
  undergroundArena.visible = true;
  setArenaVenue(pickArenaVenue());
  let k;
  if (arenaVenue === 'underground') { k = pickArenaLayout(); applyArenaLayout(k); }   // a fedezék-elrendezés csak a föld alatti csarnoknál választódik
  else k = Math.max(lastArenaLayout, 0);
  return k;
}
function hideUndergroundArena() {
  arenaVisible = false;
  undergroundArena.visible = false;
  if (typeof sun !== 'undefined') sun.intensity = 1.0;   // biztonsági visszaállítás minden kilépési úton (endDuel, főmenü, új játék, megszakítás)
}
// Diagnosztika: az éppen látható párbaj-tér (ParliamentInterior / SchoolInterior / undergroundArena) és a gyökere; null, ha nincs aktív aréna.
function arenaActiveVenue() {
  if (!undergroundArena.visible) return null;
  if (arenaVenue !== 'underground' && ARENA_INTERIORS[arenaVenue]) return { name: ARENA_INTERIORS[arenaVenue].group.name, root: ARENA_INTERIORS[arenaVenue].group };
  return { name: 'undergroundArena', root: undergroundArena };
}

// A eddig felépített jelenet-gyökerek statikus környezetnek számítanak a diagnosztikában (a bábuk és harcosok ezután jönnek létre).
markStaticBaseline();
