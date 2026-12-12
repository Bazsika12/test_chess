      // ===== KARAKTER-FEJEK (character-heads.js) =====
      // 1) charLook(id): EGYETLEN forrás a szereplő külsejéhez (bőr, haj, szemszín, szemüveg, szőrzet, hangulat).
      //    A 2D HUD-portré (roster.js getFaceCanvas) és a 3D fej (build3DHead) ugyanezt olvassa, így a karakter mindenhol ugyanolyan.
      // 2) build3DHead(id, side, pieceType): a 3D fej bábura és párbajozóra. A fej illesztése (HEAD_FIT) a bábu törzsének tetejéhez igazodik.
      // 3) Fejlövés: a fej külön gömb-hitbox (HEADSHOT.radius), a párbajban a lövedék-útvonalat tesztelik vele (segSphereHit).
      const LOOK_CACHE = {};
      function charLook(charId) {
        if (LOOK_CACHE[charId]) return LOOK_CACHE[charId];
        const ch = charOf(charId) || {}, rnd = mulberry(charId * 7919 + 13);
        const pick = arr => arr[Math.floor(rnd() * arr.length)];
        const female = !!ch.f;
        return (LOOK_CACHE[charId] = {
          female, train: !!ch.train,
          skin: pick(['#f6d3b3', '#efc09a', '#e0a97c', '#c98f63', '#a86b45', '#8a5535']),
          hair: pick(['#1a1411', '#2b1d14', '#4a2f1b', '#6b4a2b', '#8a6a3a', '#b8864b', '#9ca3af', '#d1d5db', '#7c2d12']),
          eye: pick(['#1f2937', '#3f6212', '#1e40af', '#78350f']),          // szemszín (3D íriszben és a HUD-portrén is)
          style: female ? pick(['long', 'bun', 'curly', 'side']) : pick(['short', 'side', 'bald', 'buzz', 'curly', 'short']),
          facial: female ? 'none' : pick(['none', 'none', 'mustache', 'beard', 'stubble']),
          glasses: rnd() < 0.3,
          brow: (rnd() - 0.5) * 0.7,         // szemöldök dőlése (rad)
          browH: 0.7 + rnd() * 0.8,          // szemöldök vastagsága
          eyeS: 0.85 + rnd() * 0.3,          // szemgolyó mérete
          earH: 0.8 + rnd() * 0.45,          // fül magassága
          noseS: 0.8 + rnd() * 0.5,          // orr mérete
          width: 0.92 + rnd() * 0.13,        // arc szélessége (3D: x-skála; 2D: rx)
          mood: Math.floor(rnd() * 3)        // 0 mosoly, 1 lapos, 2 nyitott száj
        });
      }

      // Fej-illesztés bábunként: a fej középpontja (y), mérete (s) és z-eltolása. A fej alja a törzs tetejébe süllyed kissé (nyak).
      // A "top" a törzs felső pereme (lathe-profil); a "contact" a fej alsó pontja, amit a fit-ellenőrző ellenőriz (-0.1..+0.05 közötti rés/süllyedés).
      const HEAD_FIT = {
        1: { y: 1.85, s: 0.42, z: 0 },      // gyalog: törzs teteje 1.5
        2: { y: 3.12, s: 0.34, z: 0.18 },   // huszár: a ló fejének tetején (2.76)
        3: { y: 2.58, s: 0.42, z: 0 },      // futó: törzs teteje 2.15
        4: { y: 3.06, s: 0.36, z: 0 },      // bástya: törzs teteje 2.7 (a párkányok között)
        5: { y: 3.1, s: 0.45, z: 0 },       // vezér: törzs teteje 2.7
        6: { y: 3.4, s: 0.45, z: 0 }        // király: törzs teteje 3.0
      };
      // Fejlövés: a fej gömbje a fej középpontja köré, a találat extra sebzést (mult) és külön visszajelzést ad
      const HEADSHOT = { radius: 0.3, mult: 1.6 };
      // a fej középpontja a harcosnál: a törzs gyökeréhez képest a P.head magassága (1.85)
      const FIGHTER_HEAD_Y = 1.85;

      // Igaz, ha a lövedék egyenese a gömb (fej) sugarán belül halad el. A törzs-henger szélesebb a fejnél, ezért
      // a szemből érkező lövést a henger előbb éri, mint a gömb; ezt a léptetéstől független geometria oldja meg.
      function lineNearPoint(a, dir, c, r) {
        const L = Math.hypot(dir.x, dir.y, dir.z) || 1;
        const ux = dir.x / L, uy = dir.y / L, uz = dir.z / L;
        const dx = c.x - a.x, dy = c.y - a.y, dz = c.z - a.z;
        const along = dx * ux + dy * uy + dz * uz;
        const px = dx - ux * along, py = dy - uy * along, pz = dz - uz * along;
        return px * px + py * py + pz * pz <= r * r;
      }
      // Szakasz–gömb metszés. Visszaad egy t ∈ [0,1] paramétert (az első találat), vagy −1-et.
      function segSphereHit(a, b, c, r) {
        const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
        const fx = a.x - c.x, fy = a.y - c.y, fz = a.z - c.z;
        const A = dx * dx + dy * dy + dz * dz;
        const B = 2 * (fx * dx + fy * dy + fz * dz);
        const C = fx * fx + fy * fy + fz * fz - r * r;
        if (A < 1e-12) return C <= 0 ? 0 : -1;
        const disc = B * B - 4 * A * C;
        if (disc < 0) return -1;
        const t = (-B - Math.sqrt(disc)) / (2 * A);
        if (t < 0) return C <= 0 ? 0 : -1;   // már a gömbön belül indult
        return t <= 1 ? t : -1;
      }

      // ===== VALÓDI 3D FEJEK (THREE.Group) – minden szereplőnek, bábuknak és párbajozóknak =====
      // A fej lokális egységekben épül (a gömb sugara 1); a hívó skálázza. A fej +z irányba néz.
      const HEAD_GEO = {};
      function hg(key, fn) { return HEAD_GEO[key] || (HEAD_GEO[key] = fn()); }
      const HEAD_MATS = {}, BAND_MATS = [];
      const GOLD_MAT = new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.85, roughness: 0.28 });
      const DARK_HAT_MAT = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 });
      const GLASS_MAT = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.3, metalness: 0.4 });
      const WHITE_MAT = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
      const PUPIL_MAT = new THREE.MeshStandardMaterial({ color: 0x0b0b0f, roughness: 0.3 });
      const MOUTH_MAT = new THREE.MeshStandardMaterial({ color: 0x5b1a1a, roughness: 0.5 });
      // a fej jellemzői: a charLook-ból (character-heads.js szerkezeti forrása, a 2D portré is ezt olvassa)
      function headTraits(charId) { return charLook(charId); }
      function headMats(charId) {
        if (HEAD_MATS[charId]) return HEAD_MATS[charId];
        const T = headTraits(charId);
        return (HEAD_MATS[charId] = {
          skin: new THREE.MeshStandardMaterial({ color: T.skin, roughness: 0.6 }),
          hair: new THREE.MeshStandardMaterial({ color: T.hair, roughness: 0.7 }),
          iris: new THREE.MeshStandardMaterial({ color: T.eye, roughness: 0.4 }),
          stubble: new THREE.MeshStandardMaterial({ color: T.hair, roughness: 0.9, transparent: true, opacity: 0.4 })
        });
      }
      function bandMat(side) {
        return BAND_MATS[side] || (BAND_MATS[side] = new THREE.MeshStandardMaterial({ color: TEAMS[side].hex, roughness: 0.5 }));
      }
      function build3DHead(charId, side, pieceType) {
        const T = headTraits(charId), M = headMats(charId);
        const g = new THREE.Group();
        const add = (geo, mat, x, y, z, sc, rot) => {
          const m = new THREE.Mesh(geo, mat);
          m.position.set(x, y, z);
          if (sc) m.scale.set(sc[0], sc[1], sc[2]);
          if (rot) m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
          m.castShadow = true;
          g.add(m);
          return m;
        };
        // koponya + fülek
        add(hg('skull', () => new THREE.SphereGeometry(1, 24, 18)), M.skin, 0, 0, 0, [0.96, 1.05, 0.98]);
        const earG = hg('ear', () => new THREE.SphereGeometry(0.24, 10, 8));
        add(earG, M.skin, -0.98, 0.02, -0.02, [0.45, 0.8 * T.earH, 0.55]);
        add(earG, M.skin, 0.98, 0.02, -0.02, [0.45, 0.8 * T.earH, 0.55]);
        // szemek: fehér golyó + sötét pupilla
        const eyeG = hg('eye', () => new THREE.SphereGeometry(0.2, 12, 10));
        const pupG = hg('pupil', () => new THREE.SphereGeometry(0.055, 10, 8));
        const irisG = hg('iris', () => new THREE.SphereGeometry(0.115, 10, 8));
        [-0.36, 0.36].forEach(x => {
          add(eyeG, WHITE_MAT, x, 0.2, 0.86, [T.eyeS, T.eyeS * 0.85, 0.5]);
          add(irisG, M.iris, x, 0.2, 0.99);                 // szemszín: a jellemzőkből (ugyanaz, mint a HUD-portrén)
          add(pupG, PUPIL_MAT, x, 0.2, 1.06);
        });
        // szemöldök (szögben, vastagon)
        const browG = hg('brow', () => new THREE.BoxGeometry(0.42, 0.1, 0.12));
        add(browG, M.hair, -0.36, 0.5, 0.92, [1, T.browH, 1], [0, 0, T.brow]);
        add(browG, M.hair, 0.36, 0.5, 0.92, [1, T.browH, 1], [0, 0, -T.brow]);
        // orr
        add(hg('nose', () => new THREE.ConeGeometry(0.14, 0.36, 10)), M.skin, 0, -0.06, 1.0, [T.noseS, 1, T.noseS], [Math.PI / 2, 0, 0]);
        // szájcsoport: több forma, animálható (setMode)
        const mouth = new THREE.Group();
        mouth.position.set(0, -0.3, T.facial === 'beard' ? 1.0 : 0.95);
        g.add(mouth);
        const mk = (geo, x, y, z, sc, rz) => {
          const m = new THREE.Mesh(geo, MOUTH_MAT);
          m.position.set(x, y, z); if (sc) m.scale.set(sc[0], sc[1], sc[2]); if (rz) m.rotation.z = rz;
          mouth.add(m); return m;
        };
        const mouths = {
          smile: mk(hg('smileArc', () => new THREE.TorusGeometry(0.22, 0.045, 6, 14, Math.PI)), 0, 0, 0, null, Math.PI),
          grin: mk(hg('grinArc', () => new THREE.TorusGeometry(0.32, 0.05, 6, 16, Math.PI)), 0, 0.04, 0, null, Math.PI),
          open: mk(hg('openO', () => new THREE.SphereGeometry(0.2, 12, 10)), 0, -0.06, 0, [1.1, 0.85, 0.35]),
          flat: mk(hg('flatBar', () => new THREE.BoxGeometry(0.36, 0.05, 0.06)), 0, 0, 0)
        };
        // fül-, szem- és arcszőrzet-elemek
        if (T.glasses) {
          const gl = hg('glassRing', () => new THREE.TorusGeometry(0.2, 0.03, 6, 16));
          add(gl, GLASS_MAT, -0.36, 0.22, 1.06); add(gl, GLASS_MAT, 0.36, 0.22, 1.06);
          add(hg('bridge', () => new THREE.BoxGeometry(0.14, 0.03, 0.04)), GLASS_MAT, 0, 0.22, 1.06);
        }
        if (T.facial === 'mustache') add(hg('stache', () => new THREE.BoxGeometry(0.32, 0.08, 0.12)), M.hair, 0, -0.2, 1.0);
        if (T.facial === 'beard') add(hg('beard', () => new THREE.SphereGeometry(1.02, 20, 14, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4)), M.hair, 0, 0, 0, [0.98, 1, 0.98]);
        if (T.facial === 'stubble') add(hg('stubble', () => new THREE.SphereGeometry(1.0, 20, 14, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.36)), M.stubble, 0, 0, 0, [0.99, 1, 0.99]);
        // haj (a sapkás bábuknál/királyoknál rejtve)
        const hair = new THREE.Group();
        g.add(hair);
        const hairCap = () => add(hg('cap', () => new THREE.SphereGeometry(1.06, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.36)), M.hair, 0, 0.05, 0, [1, 1, 1]);
        if (T.style !== 'bald') {
          const h = hairCap();
          hair.add(h); g.remove(h); // a hajcsoportba tesszük
          if (T.style === 'buzz') h.scale.set(0.98, 0.98, 0.98);
          if (T.style === 'side') { const f = new THREE.Mesh(hg('fringe', () => new THREE.BoxGeometry(0.9, 0.3, 0.3)), M.hair); f.position.set(0.3, 0.6, 0.95); f.rotation.z = -0.4; hair.add(f); }
          if (T.style === 'long') { const b = new THREE.Mesh(hg('longBack', () => new THREE.BoxGeometry(1.9, 1.5, 0.5)), M.hair); b.position.set(0, -0.45, -0.75); hair.add(b); }
          if (T.style === 'bun') { const b = new THREE.Mesh(hg('bun', () => new THREE.SphereGeometry(0.42, 12, 10)), M.hair); b.position.set(0, 1.15, -0.35); hair.add(b); }
          if (T.style === 'curly') for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; const c = new THREE.Mesh(hg('curl', () => new THREE.SphereGeometry(0.26, 8, 6)), M.hair); c.position.set(Math.cos(a) * 0.9, 0.6, Math.sin(a) * 0.9 - 0.1); hair.add(c); }
        }
        // szerepkör-kiegészítők
        if (pieceType === 4 || (T.train && pieceType !== 6)) {      // bástya (és a mozdonyvezető-szereplő): vonatvezetői sapka
          hair.visible = false;
          add(hg('capTop', () => new THREE.CylinderGeometry(1.0, 1.04, 0.5, 20)), DARK_HAT_MAT, 0, 1.0, 0);
          add(hg('capBand', () => new THREE.CylinderGeometry(1.05, 1.05, 0.14, 20)), bandMat(side), 0, 0.8, 0);
          add(hg('capPeak', () => new THREE.BoxGeometry(1.2, 0.06, 0.6)), DARK_HAT_MAT, 0, 0.76, 0.62);
          add(hg('capBadge', () => new THREE.BoxGeometry(0.22, 0.18, 0.05)), GOLD_MAT, 0, 0.98, 1.04);
        } else if (pieceType === 6) {                               // király: aranykorona
          hair.visible = false;
          add(hg('crownBase', () => new THREE.CylinderGeometry(0.98, 1.04, 0.42, 20)), GOLD_MAT, 0, 1.0, 0);
          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2;
            add(hg('spike', () => new THREE.ConeGeometry(0.16, 0.42, 6)), GOLD_MAT, Math.cos(a) * 0.85, 1.42, Math.sin(a) * 0.85);
          }
          add(hg('gem', () => new THREE.SphereGeometry(0.1, 8, 6)), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.2 }), 0, 1.0, 1.02);
        } else if (pieceType === 5) {                               // vezér: arany diadém (a 2D portré is diadémot visel)
          add(hg('diadem', () => new THREE.CylinderGeometry(0.98, 0.98, 0.16, 20, 1, true)), GOLD_MAT, 0, 0.72, 0);
        }
        // alapértelmezett szájforma: a jellemző hangulatából (0 mosoly, 1 lapos, 2 nyitott)
        const modeDef = ['smile', 'flat', 'open'][T.mood];
        const api = {
          def: modeDef,
          setMode(m) { Object.keys(mouths).forEach(k => { mouths[k].visible = (k === m); }); },
          mouths
        };
        g.userData.face = api;
        api.setMode(modeDef);
        g.userData.female = T.female;
        return g;
      }

