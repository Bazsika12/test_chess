// ===== HÁTTÉREPÜLETEK: integráció, ütközés, draw-call és árnyék-optimalizálás (buildings-environment.js) =====
// Az építők: buildParliamentBuilding(THREE) (parliament-3d.js), buildSchoolCampus(THREE) (school-campus.js).
// Ez a modul: (1) a két épületet ugyanarra a központi helyszínre teszi (vagy kombinált elrendezésbe),
// (2) a statikus dobozokat összevonja (kevesebb draw call), (3) AABB-ütközési listát épít a szerkezeti elemekből,
// (4) az árnyékvetést csak a szerkezeti elemekre engedi, (5) kezeli a láthatóságot és a kamera-ütközést.

const BLDG_SITE = { x: 0, z: -122 };                                              // a központi helyszín (a korábbi Országház helye)
const BLDG_BOTH = { parliament: { x: -70, z: -122 }, school: { x: 70, z: -122 } }; // kombinált mód: egymás mellett
const BLDG = { roots: {}, mode: 'parliament', colliders: [], stats: { drawBefore: 0, drawAfter: 0, colliders: 0, shadowCasters: 0, frozen: 0 } };

// ---------- egységkocka (36 csúcs, ±0.5), saját magunk generáljuk: nem függ a THREE-geometriák belső formájától ----------
const UNIT_CUBE = (() => {
  const P = [], N = [];
  const faces = [                                   // [normál, tengely a, tengely b]
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]
  ];
  for (const [n, a, b] of faces) {
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s1, s2]) => [0, 1, 2].map(i => 0.5 * (n[i] + s1 * a[i] + s2 * b[i])));
    let tris = [[0, 1, 2], [0, 2, 3]];
    for (const [i0, i1, i2] of tris) {
      let v = [c[i0], c[i1], c[i2]];
      const e1 = [0, 1, 2].map(k => v[1][k] - v[0][k]), e2 = [0, 1, 2].map(k => v[2][k] - v[0][k]);
      const cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      if (cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] < 0) v = [v[0], v[2], v[1]];   // a lap kifelé nézzen
      for (const p of v) { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); }
    }
  }
  return { pos: P, nrm: N };
})();

// ---------- affin transzformáció: { L: 3x3 (sorfolytonos), t: [x,y,z] } ----------
const AFF_ID = { L: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] };
function mul3(A, B) {
  const r = new Array(9);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    r[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
  }
  return r;
}
function compose(A, B) {                                   // A ∘ B
  const L = mul3(A.L, B.L);
  const t = [0, 1, 2].map(i => A.L[i * 3] * B.t[0] + A.L[i * 3 + 1] * B.t[1] + A.L[i * 3 + 2] * B.t[2] + A.t[i]);
  return { L, t };
}
// a three.js 'XYZ' Euler-sorrend: R = Rx · Ry · Rz; a skálázás a tengelyekre hat (R · S)
function nodeAffine(o) {
  const cx = Math.cos(o.rotation.x), sx = Math.sin(o.rotation.x);
  const cy = Math.cos(o.rotation.y), sy = Math.sin(o.rotation.y);
  const cz = Math.cos(o.rotation.z), sz = Math.sin(o.rotation.z);
  const Rx = [1, 0, 0, 0, cx, -sx, 0, sx, cx], Ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy], Rz = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
  const R = mul3(mul3(Rx, Ry), Rz);
  const sc = [o.scale.x, o.scale.y, o.scale.z];
  const L = R.map((v, k) => v * sc[k % 3]);                // oszloponként a skála: L[i][j] = R[i][j] · s[j]
  return { L, t: [o.position.x, o.position.y, o.position.z] };
}
function applyAff(A, p) {
  return [0, 1, 2].map(i => A.L[i * 3] * p[0] + A.L[i * 3 + 1] * p[1] + A.L[i * 3 + 2] * p[2] + A.t[i]);
}
// normál-transzformáció: cofaktor-mátrix (a nemuniform skálánál a helyes irány), a det előjelével
function applyNormal(L, n) {
  const [a, b, c, d, e, f, g, h, i] = L;
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  const cof = [e * i - f * h, -(d * i - f * g), d * h - e * g, -(b * i - c * h), a * i - c * g, -(a * h - b * g), b * f - c * e, -(a * f - c * d), a * e - b * d];
  const s = det < 0 ? -1 : 1;
  const r = [0, 1, 2].map(k => s * (cof[k * 3] * n[0] + cof[k * 3 + 1] * n[1] + cof[k * 3 + 2] * n[2]));
  const len = Math.hypot(r[0], r[1], r[2]) || 1;
  return [r[0] / len, r[1] / len, r[2] / len];
}

// bejárás: minden gyermekre a gyökérhez képesti affin transzformáció
function walkMeshes(o, A, fn) {
  for (const c of o.children) {
    const Ac = compose(A, nodeAffine(c));
    if (c.isMesh) fn(c, Ac);
    walkMeshes(c, Ac, fn);
  }
}
function countMeshes(root) { let n = 0; walkMeshes(root, AFF_ID, () => n++); return n; }

// egy építő kimenetének feldolgozása: összevonás + ütközési lista + árnyék-szűrés
function optimizeBuilding(root) {
  const boxes = [], cylinders = [];
  walkMeshes(root, AFF_ID, (m, A) => {
    const g = m.geometry, p = g && g.parameters;
    if (g && g.type === 'BoxGeometry' && p && p.width === 1 && p.height === 1 && p.depth === 1) boxes.push({ m, A });
    else if (g && p && (g.type === 'CylinderGeometry' || g.type === 'ConeGeometry')) cylinders.push({ m, A, p });
  });

  // ütközési dobozok (világ-összetevő a gyökérhez képest) és a szerkezeti szűrő
  const colliders = [];
  const isStructural = (w, h, d) => Math.min(w, d) >= 0.5 && h >= 0.3;   // fal, oszlop, lépcsőfok: vastag és nem vékony díszelem
  const groups = new Map();
  const matId = mat => { if (mat.__bid === undefined) mat.__bid = Object.keys(matIds).length; matIds[mat.__bid] = mat; return mat.__bid; };
  const matIds = {};
  for (const { m, A } of boxes) {
    const pos = [], nrm = [];
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (let v = 0; v < UNIT_CUBE.pos.length; v += 3) {
      const q = applyAff(A, [UNIT_CUBE.pos[v], UNIT_CUBE.pos[v + 1], UNIT_CUBE.pos[v + 2]]);
      pos.push(q[0], q[1], q[2]);
      const nn = applyNormal(A.L, [UNIT_CUBE.nrm[v], UNIT_CUBE.nrm[v + 1], UNIT_CUBE.nrm[v + 2]]);
      nrm.push(nn[0], nn[1], nn[2]);
      minX = Math.min(minX, q[0]); maxX = Math.max(maxX, q[0]);
      minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]);
      minZ = Math.min(minZ, q[2]); maxZ = Math.max(maxZ, q[2]);
    }
    const structural = isStructural(maxX - minX, maxY - minY, maxZ - minZ);
    if (structural) colliders.push({ x: (minX + maxX) / 2, z: (minZ + maxZ) / 2, hx: (maxX - minX) / 2, hz: (maxZ - minZ) / 2, y0: minY, y1: maxY });
    const cast = BLDG_CAST_SHADOW && structural && m.castShadow;              // árnyékvetés csak a szerkezeti elemeknek
    const key = matId(m.material) + '|' + (cast ? 1 : 0) + '|' + (m.receiveShadow ? 1 : 0);
    if (!groups.has(key)) groups.set(key, { mat: m.material, cast, pos: [], nrm: [] });
    const G = groups.get(key);
    for (const x of pos) G.pos.push(x);
    for (const x of nrm) G.nrm.push(x);
  }
  // hengeres / kúpos elemek (oszlopok, tornyok, tetők): AABB az eredeti geometria paramétereiből
  for (const { m, A, p } of cylinders) {
    const r = Math.max(p.radiusTop || 0, p.radiusBottom || 0, p.radius || 0), h = p.height || 0;
    if (r < 0.3 || h < 1) continue;
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
      const q = applyAff(A, [sx * r, sy * h / 2, sz * r]);
      minX = Math.min(minX, q[0]); maxX = Math.max(maxX, q[0]); minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]);
      minZ = Math.min(minZ, q[2]); maxZ = Math.max(maxZ, q[2]);
    }
    colliders.push({ x: (minX + maxX) / 2, z: (minZ + maxZ) / 2, hx: (maxX - minX) / 2, hz: (maxZ - minZ) / 2, y0: minY, y1: maxY });
  }

  // egyéb geometriák (kupola, timpanon, nem egységkocka támpillérek, fák): befoglaló doboz a valódi geometriából
  walkMeshes(root, AFF_ID, (m, A) => {
    const g = m.geometry;
    if (!g || !g.attributes || !g.attributes.position || !g.computeBoundingBox) return;
    const gp = g.parameters;
    if (g.type === 'CylinderGeometry' || g.type === 'ConeGeometry') return;                         // külön ágon kezelve
    if (g.type === 'BoxGeometry' && gp && gp.width === 1 && gp.height === 1 && gp.depth === 1) return;   // egységkocka: összevonva, külön ágon kezelve
    if (g.type === 'TorusGeometry') return;                                                          // kupola-bordák: a kupola egyetlen gömb-ütközőjét használjuk
    g.computeBoundingBox();
    const b = g.boundingBox;
    if (!b) return;
    let minX = Infinity, minY = Infinity, minZ = Infinity, maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) {
      const q = applyAff(A, [x, y, z]);
      minX = Math.min(minX, q[0]); maxX = Math.max(maxX, q[0]); minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]);
      minZ = Math.min(minZ, q[2]); maxZ = Math.max(maxZ, q[2]);
    }
    if (Math.min(maxX - minX, maxZ - minZ) < 0.3 || maxY - minY < 0.5) return;   // a vékony díszelemek nem ütköznek
    colliders.push({ x: (minX + maxX) / 2, z: (minZ + maxZ) / 2, hx: (maxX - minX) / 2, hz: (maxZ - minZ) / 2, y0: minY, y1: maxY });
  });

  // a régi, egyedi dobozok eltávolítása és az összevont csoportok hozzáadása
  for (const { m } of boxes) if (m.parent) m.parent.remove(m);
  let shadowCasters = 0;
  for (const G of groups.values()) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(G.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(G.nrm, 3));
    const mesh = new THREE.Mesh(geo, G.mat);
    mesh.castShadow = G.cast; mesh.receiveShadow = true;
    if (G.cast) shadowCasters++;
    root.add(mesh);
  }
  return { colliders, shadowCasters };
}

// ---------- statikus épületek: befagyasztott mátrixok és árnyékfogadás-kapcsoló ----------
// A távoli épületek soha nem mozognak: a helyi mátrix egyszer kiszámolódik, utána a három.js nem számolja újra képkockánként.
// A gyökér (root) mátrixa marad automatikus, mert a helyszín-váltás mozgatja; a gyerekek világmátrixa a gyökér mozgatásakor így is frissül.
// BLDG_RECEIVE_SHADOW: false esetén az épület-meshek nem mintavételezik az árnyéktérképet. Az árnyékkamera fényirány szerint ferde,
// ezért az épületek elülső, alsó része részben még a tartományába eshet (ld. árnyék-audit); visszakapcsolás: true.
const BLDG_RECEIVE_SHADOW = false;
// BLDG_CAST_SHADOW: false esetén egyetlen épület-mesh sem vet árnyékot (a shadow pass kihagyja őket). A nap (45,75,40) → (0,0,-25) irányból világít,
// így a z = -122-n álló épületek árnyéka a játéktértől elfelé, a háttér felé esik. true: a szerkezeti elemek újra vetnek (a forrásmodulok kapcsolóival együtt).
const BLDG_CAST_SHADOW = false;
function freezeStatic(root) {
  if (!root.traverse) return 0;
  let frozen = 0;
  root.traverse(o => {
    if (o === root) return;
    if (o.updateMatrix) o.updateMatrix();
    o.matrixAutoUpdate = false;
    frozen++;
    if ((o.isMesh || o.geometry) && !BLDG_RECEIVE_SHADOW) o.receiveShadow = false;
    if ((o.isMesh || o.geometry) && !BLDG_CAST_SHADOW) o.castShadow = false;
  });
  return frozen;
}

// ---------- felépítés: mindkét épület egyszer, a helyszín-váltás csak láthatóságot és pozíciót állít ----------
function buildBackgroundBuildings() {
  const sets = { parliament: buildParliamentBuilding(THREE), school: buildSchoolCampus(THREE) };
  for (const name of ['parliament', 'school']) {
    const root = sets[name];
    root.name = name === 'parliament' ? 'ParliamentBuilding' : 'SchoolCampus';
    scene.add(root);
    const before = countMeshes(root);
    const { colliders, shadowCasters } = optimizeBuilding(root);
    BLDG.roots[name] = { root, colliders };
    BLDG.stats.drawBefore += before;
    BLDG.stats.drawAfter += countMeshes(root);
    BLDG.stats.shadowCasters += shadowCasters;
    BLDG.stats.frozen += freezeStatic(root);
  }
}

// Helyszín-mód: 'parliament' | 'school' (mindkettő a központi helyen, egyszerre csak az egyik látszik) | 'both' (kombinált, egymás mellett)
function setBuildingMode(mode) {
  if (!BLDG.roots.parliament) return;
  if (mode !== 'parliament' && mode !== 'school' && mode !== 'both') mode = 'parliament';
  BLDG.mode = mode;
  BLDG.colliders = [];
  for (const name of ['parliament', 'school']) {
    const { root, colliders } = BLDG.roots[name];
    const p = mode === 'both' ? BLDG_BOTH[name] : BLDG_SITE;
    root.position.set(p.x, 0, p.z);
    root.visible = mode === 'both' || mode === name;
    if (root.visible) for (const c of colliders) BLDG.colliders.push({ x: c.x + p.x, z: c.z + p.z, hx: c.hx, hz: c.hz, y0: c.y0, y1: c.y1 });
  }
  BLDG.stats.colliders = BLDG.colliders.length;
}

// Szakasz–doboz metszés (AABB, slab-módszer). Visszaad t ∈ (0,1] belépési paramétert, vagy −1-et.
function segBoxT(ox, oy, oz, dx, dy, dz, c) {
  let t0 = 0, t1 = 1;
  const axes = [[ox, dx, c.x - c.hx, c.x + c.hx], [oy, dy, c.y0, c.y1], [oz, dz, c.z - c.hz, c.z + c.hz]];
  for (const [o, d, lo, hi] of axes) {
    if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return -1; continue; }
    let a = (lo - o) / d, b = (hi - o) / d;
    if (a > b) { const tmp = a; a = b; b = tmp; }
    t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    if (t0 > t1) return -1;
  }
  return t0 > 0 ? t0 : -1;                              // ha a célpont már a dobozban van, nem húzzuk vissza
}
// Kamera-ütközés: a célpont (orbit.target) és a kamera közti szakaszon az első szerkezeti akadály elé húzza a kamerát
function clampCameraToBuildings(cam, target) {
  if (!BLDG.colliders.length) return;
  const dx = cam.x - target.x, dy = cam.y - target.y, dz = cam.z - target.z;
  let best = 1;
  for (const c of BLDG.colliders) {
    const t = segBoxT(target.x, target.y, target.z, dx, dy, dz, c);
    if (t >= 0 && t < best) best = t;
  }
  if (best < 1) {
    const k = Math.max(0.05, best - 0.02);
    cam.set(target.x + dx * k, target.y + dy * k, target.z + dz * k);
  }
}

buildBackgroundBuildings();
setBuildingMode('parliament');
