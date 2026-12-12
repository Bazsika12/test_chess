// ===== FÖLD ALATTI PÁRBAJ-ARÉNA (underground-arena.js) =====
// Alaphelyzetben láthatatlan (visible = false): a láthatatlan csoport sem a renderelőbe, sem a fénykezelésbe nem kerül,
// és a párbaj-ütközések, lövedékek és a párbaj-frissítés csak DUEL módban futnak. A három függvény:
//   showUndergroundArena()  – megjeleníti az arénát, véletlen (de spawn-tiszta) elrendezést választ, és visszaadja az indexét
//   hideUndergroundArena()  – újra elrejti (párbaj vége után, sakk / főmenü)
//   spawnLaneClear(idx)     – igaz, ha a két spawn-pont előtti sáv az adott elrendezésben szabad
let arenaVisible = false;
// Padló: y = GY (-11), mennyezet: y = -2 (a tartógerendák alja). Sakk módban láthatatlan.
const arenaObstacles = [];                  // a teljes ütközési lista (falak + aktuális elrendezés)
const arenaWallObs = [], arenaLayoutObs = [];
const undergroundArena = new THREE.Group();
undergroundArena.visible = false;
scene.add(undergroundArena);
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
  undergroundArena.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(h * 2 + 2, h * 2 + 2), ceilM);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(ax, CEIL, az);
  undergroundArena.add(ceil);
  const ring = new THREE.Mesh(new THREE.RingGeometry(5.6, 6.1, 40), new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(ax, GY + 0.05, az);
  undergroundArena.add(ring);
  // tartógerendák a sakktábla alatt (két réteg, keresztben)
  const beamM = stdMat(0x3f3d38, { roughness: 0.7, metalness: 0.4 });
  for (let i = -2; i <= 2; i++) {
    addBox(h * 2, 0.9, 0.9, ax, CEIL - 0.45, az + i * 6, beamM, undergroundArena, true);
    addBox(0.9, 0.9, h * 2, ax + i * 6, CEIL - 1.35, az, beamM, undergroundArena, true);
  }
  // határoló falak: teljes magasságúak, a mennyezetig érnek
  const wm = stdMat(0x6b6558, { roughness: 0.8 });
  const wallBox = (cx, cz, w, d) => {
    addBox(w, H, d, cx, GY + H / 2, cz, wm, undergroundArena, true);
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
function showUndergroundArena() {
  arenaVisible = true;
  undergroundArena.visible = true;
  const k = pickArenaLayout();
  applyArenaLayout(k);
  return k;
}
function hideUndergroundArena() {
  arenaVisible = false;
  undergroundArena.visible = false;
}

// A eddig felépített jelenet-gyökerek statikus környezetnek számítanak a diagnosztikában (a bábuk és harcosok ezután jönnek létre).
markStaticBaseline();
