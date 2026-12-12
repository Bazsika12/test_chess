      // ===== KONTROLLER-MODUL (gamepad-controls.js) =====
      // Különálló bemeneti csatorna: a Gamepad API-t minden képkockában (rAF) olvassa.
      // A kontroller csak akkor írja felül a nézést / mozgást, ha a botkar a holtzónán (SETTINGS.deadzone) túl van.
      // Az egér / billentyűzet / érintés kezelőitől független: csak a saját állapotát (pad, btn, edges, jumpBuf, lock) bántja,
      // a játék többi részével a host-objektumon (game.js: `new InputManager({...})`) keresztül érintkezik.
      //
      // Gombok (standard mapping):
      //   A=0 (párbaj: ugrás, puffer  |  sakk: kijelölés)   B=1 (sakk: mégse)   X=2 (tűz)   Y=3 (sakk: kamera-reset)
      //   LB=4 / RB=5 (tűz: RB; sakk: zoom)   LT=6 (célzás / ADS)   RT=7 (tűz)   Start=9 (szünet)   L3=10 (futás)
      //   D-Pad: 12 fel, 13 le, 14 bal, 15 jobb (sakk-kijelölő)
      const PAD_BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, START: 9, L3: 10, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };

      class InputManager {
        constructor(host) {
          this.h = host;                      // a játék felől kapott függőségek (ld. game.js)
          this.pad = null; this.padIdx = -1; this.hadPad = false;
          this.btn = []; this.prevBtn = []; this.edges = [];
          this.jumpBuf = 0;                   // ugrás-puffer: ennyi ideig él a "ugorj" kérés, így a landolás előtti nyomás is ugrik
          this.run = false;
          this.cursor = -1; this.promoIdx = 0; this.rep = ''; this.repT = 0;
          this.lock = null;                   // auto-aim: a rögzített célpont ('chest' | 'head' | null)
          this.TUNE = {
            jumpBuffer: 0.18,                 // mp
            aimCurve: 2.2,                    // exponenciális érzékenység-görbe (finom célzáshoz kis kitérésnél)
            coneAcquire: 30 * Math.PI / 180,  // célpont-felvétel: ±30°
            coneKeep: 40 * Math.PI / 180,     // már rögzített célpont: ±40° (hiszterézis)
            releaseStick: 0.6,                // csak ennél nagyobb, szándékos kitérés old fel célpontot
            aimPoints: { chest: 1.0, head: 1.6 }   // magasság a talptól
          };
          this.toastEl = null; this.toastT = 0;
          this.buildToast();
          this.bindEvents();
        }

        // ---------- alap bemenet ----------
        pressed(i) { return !!this.btn[i]; }
        edge(i) { return !!this.edges[i]; }
        // holtzóna + átskálázás (nincs ugrás a holtzóna szélénél)
        axis(i) {
          const v = this.pad && this.pad.axes ? (this.pad.axes[i] || 0) : 0;
          const a = Math.abs(v), dz = this.h.settings.deadzone;
          if (a < dz) return 0;
          return Math.sign(v) * (a - dz) / (1 - dz);
        }
        // célzó kar: a holtzónán kívüli részre exponenciális görbe (kis kitérés = finom mozgás)
        aimAxis(i) {
          const v = this.axis(i);
          if (!v) return 0;
          const a = Math.abs(v), k = this.TUNE.aimCurve;
          return Math.sign(v) * (Math.exp(k * a) - 1) / (Math.exp(k) - 1);
        }
        read() {
          let gps = null;
          try { gps = (typeof navigator !== 'undefined' && navigator.getGamepads) ? navigator.getGamepads() : null; } catch (err) { gps = null; }
          let pad = null;
          if (gps) {
            if (this.padIdx >= 0 && gps[this.padIdx] && gps[this.padIdx].connected) pad = gps[this.padIdx];
            else for (let i = 0; i < gps.length; i++) if (gps[i] && gps[i].connected) { pad = gps[i]; this.padIdx = i; break; }
          }
          this.pad = pad;
          this.btn = [];
          if (pad && pad.buttons) for (let i = 0; i < pad.buttons.length && i < 17; i++) {
            const b = pad.buttons[i];
            this.btn[i] = !!(b && (b.pressed || b.value > 0.5));
          }
          this.edges = this.btn.map((b, i) => !!b && !this.prevBtn[i]);
          this.prevBtn = this.btn.slice();
        }

        // Duel-állapot: updatePlayer ezt olvassa
        duelState() {
          if (!this.pad) return null;
          const r = {
            mx: this.axis(0), mz: this.axis(1),          // bal kar: oldalra / előre-hátra
            ax: this.aimAxis(2), ay: this.aimAxis(3),    // jobb kar: kamera yaw / pitch (görbével)
            fire: this.pressed(PAD_BTN.RT) || this.pressed(PAD_BTN.RB) || this.pressed(PAD_BTN.X),
            jump: this.jumpBuf > 0,                      // pufferelt ugrás-kérés (consumeJump üríti)
            run: this.run,
            ads: this.pressed(PAD_BTN.LT)
          };
          r.active = !!(r.mx || r.mz || r.ax || r.ay || r.fire || r.jump || r.ads || r.run ||
            this.pressed(PAD_BTN.B) || this.pressed(PAD_BTN.Y) || this.pressed(PAD_BTN.LB) ||
            this.pressed(PAD_BTN.UP) || this.pressed(PAD_BTN.DOWN) || this.pressed(PAD_BTN.LEFT) || this.pressed(PAD_BTN.RIGHT));
          return r;
        }
        consumeJump() { this.jumpBuf = 0; }

        // Sakk-kijelölő lépése: bal kar / D-Pad, kamera-relatív, ismétléssel (nem ugrik át mezőket)
        navStep(dt) {
          let dx = this.axis(0), dy = this.axis(1);            // képernyő: jobb +, lefelé +
          if (this.pressed(PAD_BTN.RIGHT)) dx += 1; if (this.pressed(PAD_BTN.LEFT)) dx -= 1;
          if (this.pressed(PAD_BTN.DOWN)) dy += 1; if (this.pressed(PAD_BTN.UP)) dy -= 1;
          dx = Math.max(-1, Math.min(1, dx)); dy = Math.max(-1, Math.min(1, dy));
          if (Math.hypot(dx, dy) < 0.5) { this.rep = ''; this.repT = 0; return null; }
          const orbit = this.h.orbit;
          const s = Math.sin(orbit.yaw), c = Math.cos(orbit.yaw);
          const wx = c * dx + s * dy, wz = -s * dx + c * dy;
          const dcol = wx, drow = -wz;                          // a tábla oszlopa +x, a sor (fehér alul) −z irányban nő
          let sc = 0, sr = 0;
          if (Math.abs(dcol) >= Math.abs(drow)) sc = Math.sign(dcol); else sr = Math.sign(drow);
          const key = sc + ',' + sr;
          if (key !== this.rep) { this.rep = key; this.repT = 0.32; return { dc: sc, dr: sr }; }
          this.repT -= dt;
          if (this.repT <= 0) { this.repT = 0.14; return { dc: sc, dr: sr }; }
          return null;
        }

        // Minden képkockában: a főciklus (animate) hívja, szünetben is
        frame(dt) {
          this.read();
          const h = this.h;
          if (!this.pad) {
            if (this.prevBtn.length) this.prevBtn = [];
            this.jumpBuf = 0; this.run = false; this.rep = ''; this.repT = 0;
            h.setPadFire(false);
            if (this.hadPad && h.getInputMode() === 'pad') h.setInputMode('mouse');   // csak ha a kontroller tényleg lecsatlakozott
            this.hadPad = false;
            return;
          }
          this.hadPad = true;
          const stickOn = !!(this.axis(0) || this.axis(1) || this.axis(2) || this.axis(3));
          if (stickOn || this.btn.some(Boolean)) h.setInputMode('pad');
          this.run = !!this.btn[PAD_BTN.L3];

          // Start: szünet / folytatás (szünetben A vagy Start folytat)
          if (h.isPaused()) {
            h.setPadFire(false);
            if (this.edge(PAD_BTN.A) || this.edge(PAD_BTN.START)) h.resume();
            return;
          }
          if (this.edge(PAD_BTN.START) && (h.getMode() === 'CHESS' || h.getMode() === 'DUEL')) { h.pause(); return; }

          if (h.getMode() === 'DUEL') {
            h.setPadFire(!!(this.btn[PAD_BTN.RT] || this.btn[PAD_BTN.RB] || this.btn[PAD_BTN.X]));
            if (this.edge(PAD_BTN.A)) this.jumpBuf = this.TUNE.jumpBuffer;
            if (this.jumpBuf > 0) this.jumpBuf = Math.max(0, this.jumpBuf - dt);
          } else {
            h.setPadFire(false);
            this.jumpBuf = 0;
          }
          if (h.getMode() === 'CHESS') this.chessFrame(dt);
        }

        // ---------- sakk-mód ----------
        chessFrame(dt) {
          const h = this.h, orbit = h.orbit, g = h.game, S = h.settings;
          // jobb kar: kamera forgatása, LB/RB: zoom, Y: kamera-reset
          const ax = this.aimAxis(2), ay = this.aimAxis(3);
          if (ax || ay) { orbit.yaw -= ax * 2.4 * S.padSens * dt; orbit.pitch = Math.max(0.35, Math.min(1.3, orbit.pitch + ay * 1.2 * S.padSens * dt)); }
          if (this.btn[PAD_BTN.LB] || this.btn[PAD_BTN.RB]) {
            const z = (this.btn[PAD_BTN.LB] ? 1 : 0) - (this.btn[PAD_BTN.RB] ? 1 : 0);
            orbit.dist = Math.max(16, Math.min(48, orbit.dist + z * 14 * dt));
          }
          if (this.edge(PAD_BTN.Y)) h.resetCamera();
          if (g.phase !== 'PROMO') this.promoIdx = 0;
          h.promoTypes.forEach((t, i) => h.ui('promo-' + t).classList.toggle('pad-focus', g.phase === 'PROMO' && i === this.promoIdx));
          if (h.getInputMode() !== 'pad') { h.cursorRing().visible = false; return; }
          if (this.cursor < 0) this.cursor = g.lastMove ? g.lastMove.to : (g.playerSide === 0 ? 12 : 51);
          const nav = this.navStep(dt);
          if (g.phase === 'PROMO') {
            if (nav) this.promoIdx = (this.promoIdx + (nav.dc || nav.dr) + 4) % 4;
            if (this.edge(PAD_BTN.A)) h.ui('promo-' + h.promoTypes[this.promoIdx]).click();   // A: választás
            if (this.edge(PAD_BTN.B)) h.ui('promo-cancel').click();                           // B: mégse
          } else {
            if (nav) {
              let col = (this.cursor & 7) + nav.dc, row = (this.cursor >> 3) + nav.dr;
              col = Math.max(0, Math.min(7, col)); row = Math.max(0, Math.min(7, row));
              this.cursor = row * 8 + col;
            }
            if (this.edge(PAD_BTN.A) && g.phase === 'IDLE') h.onSquareClick(this.cursor);      // A: kijelölés / lépés
            if (this.edge(PAD_BTN.B) && g.selected >= 0) h.clearSelection();                    // B: kijelölés törlése
          }
          const p = h.sqPos(this.cursor), ring = h.cursorRing();
          ring.position.set(p.x, h.boardTop + 0.1, p.z);
          ring.visible = true;
        }

        // ---------- auto-aim (csak kontrollerrel, SETTINGS.autoAim esetén) ----------
        // Két célpont: mellkas és fej. A rögzített célpontot csak szándékos, nagy botkar-kitérés oldja fel;
        // a kis mozdulatok (és a holtzóna körüli remegés) nem kapcsolják ki.
        autoAim(dt, manual) {
          const D = this.h.duel, cam = this.h.camera, T = this.TUNE;
          const b = D.bot;
          if (!b || !b.mesh || b.hp <= 0) { this.lock = null; return; }
          const kick = Math.hypot(this.axis(2), this.axis(3));
          if (kick > T.releaseStick) { this.lock = null; return; }     // szándékos kitérés: a játékos vezet

          const c = cam.position;
          const evalPt = key => {
            const tx = b.pos.x, ty = b.pos.y + T.aimPoints[key], tz = b.pos.z;
            const dx = tx - c.x, dy = ty - c.y, dz = tz - c.z, hd = Math.hypot(dx, dz);
            if (hd < 0.5) return null;
            const wantYaw = Math.atan2(-dx, -dz), wantPitch = Math.atan2(dy, hd);
            let dyaw = wantYaw - D.yaw; dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
            const dpit = wantPitch - D.pitch;
            return { key, tx, ty, tz, dyaw, dpit, err: Math.hypot(dyaw, dpit) };
          };
          const cone = this.lock ? T.coneKeep : T.coneAcquire;
          const valid = e => !!e && e.err <= cone && this.h.lineClear(c.x, c.y, c.z, e.tx, e.ty, e.tz);
          const ec = evalPt('chest'), eh = evalPt('head');
          let pick = null;
          if (this.lock) { const cur = this.lock === 'chest' ? ec : eh; if (valid(cur)) pick = cur; }
          if (!pick) pick = [ec, eh].filter(valid).sort((x, y) => x.err - y.err)[0] || null;
          this.lock = pick ? pick.key : null;
          if (!pick) return;
          const k = manual > 0 ? 2.0 : 5.0;                            // aktív kézi célzásnál gyengébb a húzás
          const f = 1 - Math.exp(-k * dt);
          D.yaw += pick.dyaw * f;
          D.pitch = Math.max(-1.25, Math.min(1.25, D.pitch + pick.dpit * f));
        }

        // ---------- kisegítők ----------
        buildToast() {
          const t = document.createElement('div');
          t.id = 'pad-toast';
          t.setAttribute('role', 'status');
          t.style.cssText = 'position:fixed;top:14px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,.94);border:1px solid #FACC15;color:#F8FAFC;padding:8px 14px;border-radius:10px;font:600 14px system-ui,sans-serif;z-index:95;opacity:0;transition:opacity .25s;pointer-events:none;white-space:nowrap';
          document.body.appendChild(t);
          this.toastEl = t;
        }
        toast(msg) {
          const t = this.toastEl;
          t.textContent = msg; t.style.opacity = '1';
          clearTimeout(this.toastT); this.toastT = setTimeout(() => { t.style.opacity = '0'; }, 2600);
        }
        bindEvents() {
          window.addEventListener('gamepadconnected', e => { this.padIdx = e.gamepad.index; this.toast('🎮 Kontroller csatlakoztatva'); });
          window.addEventListener('gamepaddisconnected', e => {
            if (this.padIdx === e.gamepad.index) this.padIdx = -1;
            this.toast('🎮 Kontroller lecsatlakozott');
          });
        }
      }
