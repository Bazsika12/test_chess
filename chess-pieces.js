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
      function buildLocomotive(side, charId, useHead) {
        const loco = new THREE.Group();
        const body = pieceMats[side];
        const dark = locoMat('dark', 0x1f2937);
        const steel = locoMat('steel', 0x94a3b8, { metalness: 0.6, roughness: 0.35 });
        const wheelMat = locoMat('wheel', 0x111827);
        const rimMat = locoMat('rim', 0xdc2626);
        const lamp = locoMat('lamp', 0xfef08a, { emissive: 0xfacc15, emissiveIntensity: 0.9 });
        const gold = locoMat('gold', 0xfacc15, { metalness: 0.5 });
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

        part(box(1.36, 0.24, 2.5), dark, 0, 0.68, 0);
        [-0.85, -0.25, 0.4, 0.95].forEach(z => {
          [-1, 1].forEach(s => {
            part(cyl(0.22, 0.22, 0.12, 16), wheelMat, s * 0.76, 0.62, z, 0, 0, Math.PI / 2);
            part(cyl(0.1, 0.1, 0.14, 10), rimMat, s * 0.76, 0.62, z, 0, 0, Math.PI / 2);
          });
        });
        [-1, 1].forEach(e => {
          part(box(1.5, 0.18, 0.12), dark, 0, 0.7, e * 1.14);
          [-0.45, 0.45].forEach(x => part(cyl(0.08, 0.08, 0.12, 8), steel, x, 0.7, e * 1.25, Math.PI / 2, 0, 0));
        });

        part(cyl(0.52, 0.52, 1.3, 20), body, 0, 1.32, 0.55, Math.PI / 2, 0, 0);
        part(cyl(0.54, 0.54, 0.1, 20), dark, 0, 1.32, 1.17, Math.PI / 2, 0, 0);
        part(cyl(0.54, 0.54, 0.06, 20), steel, 0, 1.32, 0.1, Math.PI / 2, 0, 0);
        part(cyl(0.54, 0.54, 0.06, 20), steel, 0, 1.32, 0.8, Math.PI / 2, 0, 0);
        part(cyl(0.12, 0.17, 0.5, 12), dark, 0, 2.1, 0.95);
        part(cyl(0.2, 0.2, 0.06, 12), dark, 0, 2.38, 0.95);
        part(G('lsph', () => new THREE.SphereGeometry(0.17, 12, 8)), gold, 0, 1.88, 0.35);
        part(cyl(0.15, 0.15, 0.1, 12), lamp, 0, 1.55, 1.25, Math.PI / 2, 0, 0);
        part(cyl(0.19, 0.19, 0.04, 12), steel, 0, 1.55, 1.2, Math.PI / 2, 0, 0);

        part(box(1.5, 0.06, 1.2), dark, 0, 0.83, -0.7);
        part(box(1.5, 1.8, 0.1), body, 0, 1.7, -1.25);
        part(box(1.5, 1.8, 0.1), body, 0, 1.7, -0.15);
        [-1, 1].forEach(s => {
          [-1.24, -0.16].forEach(z => part(box(0.12, 1.75, 0.12), steel, s * 0.72, 1.675, z));
          part(box(0.06, 0.7, 1.0), body, s * 0.72, 1.18, -0.7);
          part(box(0.1, 0.07, 1.1), steel, s * 0.72, 1.55, -0.7);
        });
        part(box(1.64, 0.1, 1.26), dark, 0, 2.6, -0.68);
        part(box(1.3, 0.08, 1.1), body, 0, 2.69, -0.65);

        if (useHead) {
          const h = build3DHead(charId, side, 4);
          const lean = side === 0 ? 1 : -1;
          h.position.set(0.3 * lean, 1.95, -0.7);
          h.scale.setScalar(0.38);
          h.rotation.set(0, 1.3 * lean, -0.12 * lean);
          loco.add(h);
        }
        loco.rotation.y = side === 0 ? Math.PI : 0;
        loco.userData.isLocomotive = true;
        return loco;
      }
