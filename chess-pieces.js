      const PIECE_TOPS = { 1: 2.4, 2: 3.2, 3: 3.7, 4: 3.2, 5: 3.9, 6: 4.5 };
      const geoCache = {};
      function G(key, fn) { return geoCache[key] || (geoCache[key] = fn()); }
      const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 22);
      const pieceMats = [
        new THREE.MeshStandardMaterial({ color: 0xf0903a, roughness: 0.32, metalness: 0.2 }),
        new THREE.MeshStandardMaterial({ color: 0x238b53, roughness: 0.32, metalness: 0.2 })
      ];
      const colliderMat = new THREE.MeshBasicMaterial({ visible: false });

      function buildPieceMesh(type, side, charId) {
        const g = new THREE.Group();
        const mat = pieceMats[side];
        const useHead = charId !== undefined && charId >= 0;

        const placeHead = (y, s, z) => {
          const h = build3DHead(charId, side, type);
          h.position.set(0, y, z || 0);
          h.scale.setScalar(s);
          g.add(h);
          return h;
        };
        const add = (geo, x, y, z) => {
          const m = new THREE.Mesh(geo, mat);
          m.position.set(x, y, z);
          m.castShadow = true;
          g.add(m);
          return m;
        };
        add(G('base', () => lathe([[0, 0], [1.2, 0], [1.2, 0.2], [1.0, 0.32], [1.0, 0.42], [0, 0.42]])), 0, 0, 0);
        if (type === 1) {
          add(G('pawnBody', () => lathe([[0, 0.4], [0.7, 0.4], [0.55, 0.8], [0.38, 1.35], [0.52, 1.5], [0, 1.5]])), 0, 0, 0);
          if (useHead) placeHead(HEAD_FIT[1].y, HEAD_FIT[1].s, HEAD_FIT[1].z); else add(G('sph.5', () => new THREE.SphereGeometry(0.5, 16, 12)), 0, 1.85, 0);
        } else if (type === 4) {
          g.add(buildLocomotive(side, charId, useHead));
        } else if (type === 3) {
          add(G('bishopBody', () => lathe([[0, 0.4], [0.74, 0.4], [0.46, 1.0], [0.38, 2.0], [0.56, 2.15], [0, 2.15]])), 0, 0, 0);
          if (useHead) { placeHead(HEAD_FIT[3].y, HEAD_FIT[3].s, HEAD_FIT[3].z); add(G('sph.16', () => new THREE.SphereGeometry(0.16, 10, 8)), 0, 3.12, 0); }
          else {
            const head = add(G('sph.5', () => new THREE.SphereGeometry(0.5, 16, 12)), 0, 2.7, 0);
            head.scale.set(1, 1.5, 1);
            add(G('sph.16', () => new THREE.SphereGeometry(0.16, 10, 8)), 0, 3.55, 0);
          }
        } else if (type === 5) {
          add(G('queenBody', () => lathe([[0, 0.4], [0.86, 0.4], [0.5, 1.2], [0.42, 2.3], [0.72, 2.5], [0.72, 2.7], [0, 2.7]])), 0, 0, 0);
          if (useHead) placeHead(HEAD_FIT[5].y, HEAD_FIT[5].s, HEAD_FIT[5].z); else add(G('sph.5', () => new THREE.SphereGeometry(0.5, 16, 12)), 0, 3.1, 0);
          const bead = G('sph.13', () => new THREE.SphereGeometry(0.14, 8, 6));
          for (let i = 0; i < 7; i++) {
            const a = (i / 7) * Math.PI * 2;
            add(bead, Math.cos(a) * 0.62, 2.95, Math.sin(a) * 0.62);
          }
          add(G('sph.2', () => new THREE.SphereGeometry(0.2, 10, 8)), 0, 3.7, 0);
        } else if (type === 6) {
          if (side === 0) { const bl = add(G('sph.8', () => new THREE.SphereGeometry(0.8, 18, 14)), 0, 1.55, 0.15); bl.scale.set(1, 0.95, 1); }
          add(G('kingBody', () => lathe([[0, 0.4], [0.9, 0.4], [0.52, 1.3], [0.45, 2.6], [0.74, 2.8], [0.74, 3.0], [0, 3.0]])), 0, 0, 0);
          if (useHead) placeHead(HEAD_FIT[6].y, HEAD_FIT[6].s, HEAD_FIT[6].z);
          else {
            add(G('crossV', () => new THREE.BoxGeometry(0.28, 1.05, 0.28)), 0, 3.5, 0);
            add(G('crossH', () => new THREE.BoxGeometry(0.85, 0.28, 0.28)), 0, 3.65, 0);
          }
        } else if (type === 2) {
          add(G('knightBase', () => lathe([[0, 0.4], [0.8, 0.4], [0.6, 0.9], [0, 0.9]])), 0, 0, 0);
          const neck = add(G('kNeck', () => new THREE.BoxGeometry(0.8, 1.5, 0.7)), 0, 1.6, 0.05);
          neck.rotation.x = 0.28;
          add(G('kHead', () => new THREE.BoxGeometry(0.7, 0.62, 1.3)), 0, 2.45, 0.42);
          add(G('kSnout', () => new THREE.BoxGeometry(0.55, 0.45, 0.55)), 0, 2.28, 1.05);
          if (useHead) placeHead(HEAD_FIT[2].y, HEAD_FIT[2].s, HEAD_FIT[2].z);
          add(G('kEar', () => new THREE.BoxGeometry(0.18, 0.42, 0.2)), -0.40, 2.8, 0.0);
          add(G('kEar', () => new THREE.BoxGeometry(0.18, 0.42, 0.2)), 0.40, 2.8, 0.0);
          const mane = add(G('kMane', () => new THREE.BoxGeometry(0.14, 1.3, 0.34)), 0, 2.1, -0.32);
          mane.rotation.x = 0.28;
          g.rotation.y = side === 0 ? Math.PI : 0;
        }
        const col = new THREE.Mesh(G('collider', () => new THREE.CylinderGeometry(1.3, 1.3, 3.8, 8)), colliderMat);
        col.position.y = 1.9;
        g.add(col);
        g.userData.collider = col;
        g.userData.type = type;
        g.userData.side = side;
        return g;
      }

      const locoMats = {};
      function locoMat(key, color, extra) {
        return locoMats[key] || (locoMats[key] = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.5, metalness: 0.25 }, extra || {})));
      }
      const TRAIN_LABELS = { thurbo: 'THURBO Stadler GTW', nohab: 'MÁV M61 Nohab', fecske: 'MÁV-START Fecske', railjet: 'ÖBB Railjet' };
      function trainOfMesh(mesh) {
        if (!mesh || !mesh.userData || mesh.userData.type !== 4) return null;
        return mesh.children.find(c => c.userData && c.userData.isLocomotive) || null;
      }
      function trainLabelOf(mesh) {
        const t = trainOfMesh(mesh);
        return t ? TRAIN_LABELS[t.userData.trainVariant] || null : null;
      }
      function trainVariantOf(side, charId) {
        if (charId === 16) return 'thurbo';
        if (charId === 0) return 'nohab';
        if (charId === 7) return 'fecske';
        if (charId === 23) return 'railjet';
        return side === 0 ? 'nohab' : 'thurbo';
      }
      function makeTrainKit(loco) {
        const lamps = [];
        const part = (geo, mat, x, y, z, rx, ry, rz) => {
          const m = new THREE.Mesh(geo, mat);
          m.position.set(x, y, z);
          if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
          m.castShadow = true;
          loco.add(m);
          return m;
        };
        const box = (w, h, d) => G('lb' + w + '_' + h + '_' + d, () => new THREE.BoxGeometry(w, h, d));
        const cyl = (rt, rb, h, seg) => G('lc' + rt + '_' + rb + '_' + h + '_' + seg, () => new THREE.CylinderGeometry(rt, rb, h, seg));
        const lamp = (x, y, z, r) => {
          const lampMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.5, metalness: 0.25, emissive: 0xfacc15, emissiveIntensity: 0.9 });
          const m = part(cyl(r || 0.08, r || 0.08, 0.06, 12), lampMat, x, y, z, Math.PI / 2, 0, 0);
          m.userData.baseGlow = 0.9;
          lamps.push(m);
          return m;
        };
        return { part, box, cyl, lamp, lamps };
      }
      function trainUnderframe(k, chassisMat) {
        const wheelMat = locoMat('wheel', 0x111827);
        const rimMat = locoMat('rim', 0xdc2626);
        const dark = locoMat('dark', 0x1f2937);
        const steel = locoMat('steel', 0x94a3b8, { metalness: 0.6, roughness: 0.35 });
        k.part(k.box(1.36, 0.24, 2.5), chassisMat, 0, 0.68, 0);
        [-0.85, -0.25, 0.4, 0.95].forEach(z => {
          [-1, 1].forEach(s => {
            k.part(k.cyl(0.22, 0.22, 0.12, 16), wheelMat, s * 0.76, 0.62, z, 0, 0, Math.PI / 2);
            k.part(k.cyl(0.1, 0.1, 0.14, 10), rimMat, s * 0.76, 0.62, z, 0, 0, Math.PI / 2);
          });
        });
        [-1, 1].forEach(e => {
          k.part(k.box(1.5, 0.18, 0.12), dark, 0, 0.7, e * 1.14);
          [-0.45, 0.45].forEach(x => k.part(k.cyl(0.08, 0.08, 0.12, 8), steel, x, 0.7, e * 1.25, Math.PI / 2, 0, 0));
        });
      }
      function trainCab(k, z0, z1, wallMat, frameMat, roofMat) {
        const len = z1 - z0, zc = (z0 + z1) / 2;
        k.part(k.box(1.5, 0.06, len), locoMat('dark', 0x1f2937), 0, 0.83, zc);
        k.part(k.box(1.5, 1.8, 0.1), wallMat, 0, 1.7, z0 + 0.05);
        k.part(k.box(1.5, 1.8, 0.1), wallMat, 0, 1.7, z1 - 0.05);
        [-1, 1].forEach(s => {
          [z0 + 0.06, z1 - 0.06].forEach(z => k.part(k.box(0.12, 1.75, 0.12), frameMat, s * 0.72, 1.675, z));
          k.part(k.box(0.06, 0.7, len - 0.2), wallMat, s * 0.72, 1.18, zc);
          k.part(k.box(0.1, 0.07, len - 0.1), frameMat, s * 0.72, 1.55, zc);
        });
        k.part(k.box(1.64, 0.1, len - 0.04), roofMat, 0, 2.6, zc);
        k.part(k.box(1.3, 0.08, len - 0.3), wallMat, 0, 2.69, zc);
        return zc;
      }
      function buildThurbo(k) {
        const white = locoMat('thWhite', 0xf8fafc, { roughness: 0.4 });
        const grey = locoMat('thGrey', 0x6b7280);
        const black = locoMat('thBlack', 0x0b0f14, { roughness: 0.2, metalness: 0.5 });
        const yellow = locoMat('thYellow', 0xfacc15);
        const red = locoMat('thRed', 0xdc2626);
        const green = locoMat('thGreen', 0x16a34a);
        trainUnderframe(k, grey);
        k.part(k.box(1.5, 0.28, 2.6), grey, 0, 0.7, 0);
        k.part(k.box(1.5, 1.35, 1.2), white, 0, 1.5, -0.7);
        k.part(k.box(1.36, 0.16, 1.2), white, 0, 2.26, -0.7);
        [-1, 1].forEach(s => {
          [-1.0, -0.4].forEach(z => k.part(k.box(0.02, 0.45, 0.5), black, s * 0.76, 1.75, z));
          k.part(k.box(0.02, 0.06, 2.3), red, s * 0.755, 1.0, -0.1);
          k.part(k.box(0.02, 0.06, 2.3), yellow, s * 0.755, 1.07, -0.1);
          k.part(k.box(0.02, 0.06, 2.3), green, s * 0.755, 1.14, -0.1);
        });
        const zc = trainCab(k, -0.1, 1.1, white, grey, white);
        k.part(k.box(1.5, 0.5, 0.2), white, 0, 1.15, 1.2);
        k.part(k.box(1.5, 0.16, 0.3), white, 0, 2.3, 1.15);
        k.part(k.box(1.3, 0.95, 0.06), black, 0, 1.72, 1.17, 0.2, 0, 0);
        k.part(k.box(1.1, 0.1, 0.04), yellow, 0, 2.3, 1.29);
        k.lamp(-0.5, 1.2, 1.28);
        k.lamp(0.5, 1.2, 1.28);
        return zc;
      }
      function buildNohab(k) {
        const maroon = locoMat('nhMaroon', 0x7f1d1d);
        const white = locoMat('nhWhite', 0xf8fafc);
        const grey = locoMat('nhGrey', 0x6b7280);
        const dark = locoMat('dark', 0x1f2937);
        trainUnderframe(k, grey);
        k.part(k.box(1.45, 0.2, 2.5), grey, 0, 0.78, 0);
        k.part(k.box(1.3, 0.9, 0.3), maroon, 0, 1.3, -1.15);
        const zc = trainCab(k, -1.05, 0.1, maroon, grey, maroon);
        k.part(k.box(1.3, 0.9, 0.55), maroon, 0, 1.3, 0.375);
        k.part(k.cyl(0.65, 0.65, 0.9, 24), maroon, 0, 1.3, 0.65);
        k.part(k.cyl(0.25, 0.25, 0.08, 16), dark, 0, 1.79, 0.45);
        [-1, 1].forEach(s => {
          k.part(k.box(0.02, 0.12, 0.5), white, s * 0.655, 1.45, 0.35);
          k.part(k.box(0.02, 0.12, 0.2), white, s * 0.655, 1.45, -1.15);
          k.part(k.box(0.02, 0.4, 0.3), dark, s * 0.655, 1.15, 0.35);
          k.part(k.box(0.45, 0.08, 0.04), white, s * 0.28, 1.5, 1.2, 0, s * 0.45, s * -0.25);
        });
        k.part(k.box(0.14, 0.14, 0.04), white, 0, 1.5, 1.295, 0, 0, Math.PI / 4);
        k.lamp(-0.35, 1.2, 1.2);
        k.lamp(0.35, 1.2, 1.2);
        k.lamp(0, 1.62, 1.28);
        return zc;
      }
      function buildFecske(k) {
        const blue = locoMat('feBlue', 0x1d4ed8);
        const yellow = locoMat('feYellow', 0xfde047);
        const black = locoMat('feBlack', 0x0b0f14, { roughness: 0.2, metalness: 0.5 });
        const red = locoMat('feRed', 0xdc2626);
        const white = locoMat('feWhite', 0xf8fafc);
        const grey = locoMat('feGrey', 0x4b5563);
        trainUnderframe(k, grey);
        k.part(k.box(1.5, 1.45, 1.25), blue, 0, 1.55, -0.675);
        k.part(k.box(1.4, 0.12, 1.25), white, 0, 2.34, -0.675);
        [-1, 1].forEach(s => {
          k.part(k.box(0.02, 0.55, 1.0), black, s * 0.76, 1.75, -0.65);
          for (let i = 0; i < 12; i++) {
            k.part(k.box(0.02, 0.1, 0.2), i % 2 ? white : red, s * 0.755, 1.0 + (i % 2 ? 0.03 : -0.03), -1.2 + i * 0.2);
          }
        });
        const zc = trainCab(k, -0.05, 1.1, blue, black, blue);
        k.part(k.box(1.5, 0.5, 0.2), blue, 0, 1.1, 1.2);
        k.part(k.box(1.5, 1.0, 0.1), yellow, 0, 1.85, 1.25);
        k.part(k.box(1.26, 0.8, 0.06), black, 0, 1.85, 1.285);
        k.part(k.box(1.5, 0.16, 0.3), blue, 0, 2.4, 1.15);
        k.lamp(-0.55, 1.1, 1.285);
        k.lamp(0.55, 1.1, 1.285);
        return zc;
      }
      function buildRailjet(k) {
        const silver = locoMat('rjSilver', 0xcbd5e1, { metalness: 0.5, roughness: 0.35 });
        const darkRed = locoMat('rjDarkRed', 0x7f1d1d);
        const red = locoMat('rjRed', 0xdc2626);
        const black = locoMat('rjBlack', 0x0b0f14, { roughness: 0.2, metalness: 0.5 });
        const grey = locoMat('rjGrey', 0x4b5563);
        trainUnderframe(k, grey);
        k.part(k.box(1.5, 1.45, 1.0), silver, 0, 1.55, -0.8);
        k.part(k.box(1.4, 0.12, 1.0), silver, 0, 2.34, -0.8);
        [-1, 1].forEach(s => {
          k.part(k.box(0.02, 0.5, 0.9), black, s * 0.76, 1.75, -0.8);
          k.part(k.box(0.02, 0.12, 2.4), red, s * 0.755, 1.0, -0.05);
          k.part(k.box(0.02, 0.04, 2.4), darkRed, s * 0.755, 1.2, -0.05);
        });
        const zc = trainCab(k, -0.35, 0.8, silver, grey, darkRed);
        k.part(k.box(1.5, 0.9, 0.5), darkRed, 0, 1.3, 1.05);
        k.part(k.box(1.5, 0.5, 0.5), red, 0, 1.75, 0.93, 0.6, 0, 0);
        k.part(k.box(1.3, 0.9, 0.05), black, 0, 1.85, 0.9, 0.5, 0, 0);
        k.part(k.box(1.5, 0.12, 0.5), darkRed, 0, 2.32, 0.95, 0.25, 0, 0);
        k.lamp(-0.5, 1.3, 1.27);
        k.lamp(0.5, 1.3, 1.27);
        k.lamp(0, 1.45, 1.27);
        return zc;
      }
      const TRAIN_BUILDERS = { thurbo: buildThurbo, nohab: buildNohab, fecske: buildFecske, railjet: buildRailjet };
      function buildLocomotive(side, charId, useHead) {
        const loco = new THREE.Group();
        const variant = TRAIN_BUILDERS[trainVariantOf(side, charId)] ? trainVariantOf(side, charId) : 'nohab';
        const kit = makeTrainKit(loco);
        const zc = TRAIN_BUILDERS[variant](kit);
        if (useHead) {
          const h = build3DHead(charId, side, 4);
          const lean = side === 0 ? 1 : -1;
          h.position.set(0.3 * lean, 1.95, zc);
          h.scale.setScalar(0.38);
          h.rotation.set(0, 1.3 * lean, -0.12 * lean);
          loco.add(h);
        }
        loco.rotation.y = side === 0 ? Math.PI : 0;
        loco.userData.isLocomotive = true;
        loco.userData.trainVariant = variant;
        loco.userData.lamps = kit.lamps;
        loco.userData.fxOffset = variant === 'nohab' ? { y: 1.85, z: side === 0 ? -0.45 : 0.45 } : { y: 2.65, z: 0 };
        return loco;
      }
