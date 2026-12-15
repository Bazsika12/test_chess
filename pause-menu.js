// ===== SZÜNET-MENÜ (pause-menu.js) =====
// Globális szüneteltetés: ESC / P / kontroller Start. Szünetben a főciklus dt = 0, így minden időzítő,
// lövedék, bot és animáció megáll; a PointerLock elengedődik, hogy a menü egérrel is használható legyen.
// A Folytatás / ESC / P / Start újbóli megnyomására a játék azonnal folytatódik, és párbajban visszakéri a PointerLock-ot.
      function clearPause() { gamePaused = false; ui('pause-screen').classList.add('hidden'); closeSettings(); }
      function abortDuel() {                                    // párbaj megszakítása (Főmenü) – onEnd nélkül
        logEvent('duel_abort', { playerHp: duel.player ? Math.round(duel.player.hp) : null, botHp: duel.bot ? Math.round(duel.bot.hp) : null, timeLeft: Math.round(duel.timeLeft * 10) / 10, stats: duel.stats || null, aimCal: Object.assign({}, aimCal) });
        clearFire();
        resetAds();
        hideUndergroundArena();                                   // a csarnok elrejtése + a napfény visszaállítása
        if (duel.bot && duel.bot.mesh) { scene.remove(duel.bot.mesh); duel.bot.mesh = null; }
        if (duel.playerMesh) { scene.remove(duel.playerMesh); duel.playerMesh = null; }
        duel.projectiles.forEach(p => scene.remove(p.mesh));
        duel.projectiles.length = 0;
        weaponGroup.visible = false;
        ui('duel-hud').classList.add('hidden');
        ui('touch-controls').classList.add('hidden');
        ui('lock-hint').classList.add('hidden');
        setBanner('');
        duel.phase = '';
      }
      function pauseGame() {
        if (gamePaused || (mode !== 'CHESS' && mode !== 'DUEL')) return;
        gamePaused = true;
        logEvent('pause', { mode });
        releaseAds();
        resetChessGestures();
        try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (err) {}   // Space/Enter ne nyomjon meg gombot
        clearFire();
        for (const k in keys) keys[k] = false;
        touchMove.x = 0; touchMove.z = 0; joyId = null; joyKnob.style.transform = 'translate(0,0)';
        ui('pause-screen').classList.remove('hidden');
        ui('lock-hint').classList.add('hidden');
        try { if (document.pointerLockElement && document.exitPointerLock) document.exitPointerLock(); } catch (err) {}
        try { if (audioCtx && audioCtx.suspend) audioCtx.suspend(); } catch (err) {}
      }
      function resumeGame() {
        if (!gamePaused) return;
        gamePaused = false;
        stallSkip = true;
        logEvent('resume', { mode });
        ui('pause-screen').classList.add('hidden');
        try { if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume(); } catch (err) {}
        if (mode === 'DUEL' && !touchDevice && inputMode !== 'pad') lockPointer();          // a #lock-hint-et csak a pointerlockchange kezeli
      }
      ui('btn-resume').addEventListener('click', resumeGame);
      ui('btn-pause').addEventListener('click', pauseGame);
      ui('btn-pause-duel').addEventListener('click', pauseGame);
      ui('btn-pause-menu').addEventListener('click', () => {        // Kilépés: vissza a főmenübe
        if (mode === 'DUEL') abortDuel();
        toMenu();
      });
      ui('btn-restart').addEventListener('click', () => {          // Újraindítás: új játék ugyanazzal az oldallal
        if (mode === 'DUEL') abortDuel();
        newGame();
      });
      // egységes váltás: ESC / P / Start
      function togglePause() { if (gamePaused) resumeGame(); else pauseGame(); }

