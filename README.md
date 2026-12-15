> **Fontos jogi nyilatkozat (Disclaimer):** Ez egy **kitalált, nem valós, szórakoztató célú politikai szatíra / paródia**. A szereplők kitalált karakterek, nem valós személyek ábrázolásai. A két tábor a **Fidesz** és a **Tisza Párt** nevét és egyszerűsített logóját viseli, de a játék nem áll kapcsolatban a pártokkal vagy bárki valós személlyel, és nem valós eseményeket ábráz. A Parlament csupán díszlet.

# FPS Sakk – Parlament tér

Böngészőben futó 3D sakkjáték a Parlament előtt, egyetlen `index.html` fájlban (three.js r128, külső keretrendszer és külső hangfájlok nélkül).

**Élő tesztoldal:** https://bazsika12.github.io/test_chess/

Szabályos sakk a bot ellen (sáncolás, en passant, gyalogátváltozás, matt, patt, döntetlen), de **ha egy lépés ütés vagy sakkot ad, lövöldözős párbaj dönt** a támadó és a védő bábu között – te mindig a saját bábuddal harcolsz.

## Funkciók

### Táborok és logók
* **Fidesz tábor** (`#FF6900`, világos bábuk, te lépsz először) és **Tisza Párt tábor** (`#23B472`, sötét bábuk, a bot kezd).
* A párt-logók inline SVG-ként látszanak a **főmenü** táborválasztó gombjain és a **párbaj HUD** fejlécében; az **3D aréna** négy sarokoszlopán kétoldalas logótábla áll (Fidesz az egyik, Tisza Párt a másik térfélen).

### Szereplők és emote-ok
* **32 kitalált szereplő** (16 Fidesz, 16 Tisza Párt) saját nevvel és egyedi, procedurálisan rajzolt rajzfilmarccal. A bábuk fölött arcportré lebeg, a párbajban az arc a harcos fején és a HUD-on is látszik.
* **Bábunkénti 3 egyedi emote** (szövegbuborék + animáció). Lépés, ütés, sakk, találat vagy üresjárat közben a játék `Math.random()`-mal választ közülük, és nem ismétli egymás után ugyanazt. A párbaj végén a győztes külső nézetből, 3 másodpercig játssza az egyiket.

* **Győzelmi emote-ok:** minden szereplőnek (a huszároknak/lovaknak is) 5 saját, vicces győzelmi beszólása van (2 a bábutípusához illő, 3 általános), és mind az 5 3D animáció (`cinema`, `dance`, `hero`, `spin`, `rooster`) elérhető számára. A játék karakterenként megjegyzi az utoljára használt animációt és szöveget (`lastAnim`, `lastQuote`), így **egymás után soha nem ismétlődik** sem a mozdulat, sem a szöveg.

### Párbaj
* Minden szereplő egységes, komoly **3D taktikai puskát** használ (cső, tár, markolat, torkolattűz, lövedéknyomjelző).
* **Hitmarker és sebzésszám:** találatkor a célkereszt körül `X` villan (fehér normál, arany-piros fejlövésnél), az ellenfél fölött pedig lebegő sebzésszám jelenik meg (`-25`, fejlövésnél nagyobb és arany).
* **Okosabb bot a párbajban:** cikkcakkban oldalaz, rövid időközönként irányt vált, időnként ugrik (gravitációval), az akadályoknál nem akad be (irányt vált, gyakran átugorja), 35% életerő alatt pedig fedezék mögé húzódik, majd időnként kikukucskál.
* **Változatos sakk-bot:** ha több közel egyenértékű jó lépése van, súlyozott véletlennel választ közülük, így nem nyit mindig ugyanazzal; mattot viszont mindig megtalál.
* **Találat-effektek:** az ellenfélen 8–12 izzó szikra pattan szét a becsapódás pontjából, a modellje ~100 ms-ra pirosan (fejlövésnél fehéren) felvillan és rövid hátralökést kap. A játékos találatánál a piros képernyővillanás mellett feszes, gyorsan lecsengő kamerarázkódás van.
* **Bábu-összetörés:** amikor egy sakkbábu kiesik (a levert védő, vagy az elbukott ütésű támadó), 12–16 szilánkra törik a saját csapatszínében. A szilánkok pörögve szállnak szét, egyet pattannak a táblán, majd ~1,3 mp alatt zsugorodva eltűnnek, törés-/reccsenéshanggal.
* A piros ⚔ jelölő a sakktáblán csak valódi, szabályosan üthető ellenfél-bábun jelenik meg; üres mezőn csak a sima lépésjelölő látszik.
* Ütésnél és sakkadásnál indul (a bot lépéseire is). **Támadó győz:** a lépés érvényes. **Védő győz:** ütésnél a támadó bábu kiesik, sakknál a lépés visszavonódik (a király támadóként sosem esik ki). Időkorlát 45 mp; lejáratkor a nagyobb életerő-arány nyer, döntetlennél a védő. Fejlövés dupla sebzés.

### Hang
* **Web Audio szintetizátor**, külső fájl nélkül: sakklépés, ütés, sakkadás; párbajban puskalövés, találat, fejlövés-csilingelés, ugrás, győzelmi és vesztes hang.
* **🔊/🔇 gomb** a képernyő jobb szélén; a beállítást a böngésző megjegyzi. A hang az első kattintásra/érintésre indul (iOS Safari feloldás).

### Gyalogátváltozás és lépéskijelzés
* Ha a gyalogod eléri az ellenfél alapsorát, nagy, mobilon is könnyen koppintható ablak nyílik **Királynő / Bástya / Futó / Huszár** választással. A kör csak a választás után folytatódik; ha az átváltozás ütés vagy sakkot ad, utána indul a párbaj. A **Mégse** visszavonja a lépést: az állás változatlan marad, és a gyalog újra ki van jelölve.
* **Bot:** Taktikus és Nagymester szinten mindig Királynőt választ, Újonc szinten néha Huszárt vagy Bástyát.
* **Algebrai lépéskijelzés** a felső sávban (pl. `Utolsó lépés: e2 → e4`; ütésnél `×`, promóciónál a kapott bábu neve, elbukott párbajnál `✗`). Mobilon a sáv teljes szélességű, alatta egymás mellett áll a két veszteség-panel, így semmi nem fedi egymást.

## Föld alatti harctér
A párbaj nem a felszínen zajlik, hanem a sakktábla alatt, egy zárt föld alatti csarnokban (`undergroundArena`). A padló `y = -11`, a mennyezet `y = -2` (a tartógerendák alja), a csarnok 32×32 egység.
- **Sakk módban a csarnok láthatatlan**, a felszíni talaj és a tábla takarja.
- **Párbaj indulásakor** a csarnok megjelenik, a párbaj végén (vagy Főmenüben) újra eltűnik.
- A csarnokot pontlámpák világítják meg, a napfény nem éri (csak árnyék).
- **Külön modul (`underground-arena.js`):** a csarnok építése és a láthatóság-kezelés egy helyen van: `showUndergroundArena()` (megjelenít és spawn-tiszta elrendezést választ), `hideUndergroundArena()` (elrejt), `spawnLaneClear(idx)` (a spawn-sáv ellenőrzése).
- **Spawn-tisztás:** a játékos és a bot kezdőpontja (z = ±12) és a középpont közötti sáv (|x| ≤ 1.8) minden elrendezésben szabad. A szabályt sértő elrendezés nem kerül sorsolásra (a Bunker két fedezékét így széthúztuk).
- **Rejtett állapotban** a csarnok nincs a renderelőben, a fénypontjai nem számítanak a fényszámításba, az ütközési és lövedék-logika csak párbajban fut.
- **4 fedezék-elrendezés**, véletlenszerűen, egymás utáni ismétlés nélkül:
  1. **Bunker** – zárt, U-alakú fal, résekkel.
  2. **Raktárcsarnok** – ládák sorban, középen oszlop.
  3. **Rámpás gyakorlótér** – lépcsős blokkok és magas torony (a rámpák csak látványos lejtők, nem járhatók).
  4. **Oszlopcsarnok** – teljes magasságú oszlopok rácsban.
- A határoló falak és az oszlopok ütköznek, takarnak és lövedéket fognak fel. A bot 35% HP alatt fedezéket keres a bejárt elrendezésben.

## Párbaj-helyszínek: belső terek (v31)
A párbaj helyszíne a **Beállítások → Helyszín (háttér és párbaj)** (`SETTINGS.bgBuilding`) szerint változik:
- **Országház** (alap): a párbaj az *Országház – Kupolacsarnok* belső terében zajlik (`parliament-interior-3d.js`, `buildParliamentInterior`).
- **Iskolaépület**: a párbaj az *Iskolaépület – Aula és folyosó* helyszínen zajlik (`school-interior-3d.js`, `buildSchoolInterior`).
- **Mindkettő**: párbajonként felváltva az Országház és az Aula.
- **Visszaesés:** ha valamelyik belső tér nem épül fel (hiányzó vagy hibás modul), a játék a korábbi föld alatti arénát használja, négy elrendezéssel.

Működés: mindkét belső tér egyszer épül fel induláskor, alapból rejtve (`visible = false`). Párbaj alatt csak az aktív belső tér csoportja látszik; a föld alatti csarnok héja (padló, mennyezet, gerendák, falak) és az elrendezés-csoport ilyenkor rejtett. Az ütközők (`arenaObstacles`) az aktív belső tér `{ x, z, hx, hz, top }` listáját veszik át, a (0, ±12) spawn-pontok és a spawn-sáv szabadok. A sarokoszlopok logókkal és a pontfények minden helyszínen közösek, így a belső terek is meg vannak világítva. A banner terepneve a tényleges helyszín neve. Ellenőrzés: `venue_test.js` (22 ellenőrzés).

**Összevont statikus geometria (v32):** a belső terek felépítése után az `underground-arena.js` közös `mergeStaticInterior()` függvénye a `group` meshjeit (anyag + `castShadow` + `receiveShadow` kulcs szerint) egy-egy összevont `BufferGeometry` meshbe vonja (pozíció, forgatás, skálázás, beágyazott csoportok, indexelt és nem indexelt geometria is). Az Országház-belső 97 meshből 13, az Aula 98-ból 17 lett. Az összevont meshek csúcsai már a `group` terében vannak, így egyszer `updateMatrix()`, majd `matrixAutoUpdate = false`; a többi (textúrás anyag, rejtett elem) a helyén marad, befagyasztott mátrixszal. Az `obstacles` lista változatlan (bit-azonos a v31-gyel). Ellenőrzés: `merge_test.js`.

**Árnyékvetés a belső terekben (v33):** az `underground-arena.js` `INTERIOR_CAST_SHADOW = false` kapcsolója kikapcsolja a `castShadow`-ot a zárt aréna összes statikus meshén (belső terek, föld alatti héj, fedezék-elrendezések, sarokoszlopok). A mennyezet és a felszín alatti `roof` elzárja a nap fényét, a belső `PointLight`-ok pedig nem vetnek árnyékot, így az árnyéktérkép-renderelés itt felesleges volt. Az összevonás előtt fut, ezért az Aula 17 helyett 14 meshre olvad. A harcosok (`buildFighterMesh`) és a `roof` mesh továbbra is vet árnyékot. Visszakapcsolás: `INTERIOR_CAST_SHADOW = true`.

**Árnyékmintavétel és nap párbaj alatt (v34):** az `INTERIOR_RECEIVE_SHADOW = false` kapcsoló az `applyInteriorShadowRule()`-ban (az összevonás előtt) kikapcsolja a `receiveShadow`-ot a belső terek, a föld alatti héj és az elrendezések statikus meshein. A `startDuel()` a `sun.intensity`-t 0-ra állítja (a `sun.visible` `true` marad, így nincs shader-újrafordítás), az `endDuel()` 1.0-ra vissza; a `hideUndergroundArena()` (főmenü, új játék, párbaj-megszakítás) is visszaállítja. Visszakapcsolás: `INTERIOR_RECEIVE_SHADOW = true`.

**Diagnosztika (`#stats`, `fpsChessStats()`):** párbaj közben a kimenet `venue` mezője és a bal felső kijelző külön sora megadja a látható párbaj-tér (`ParliamentInterior`, `SchoolInterior` vagy `undergroundArena`) aktív mesh- és háromszögszámát, a vető és fogadó meshek számát, valamint a nap intenzitását. Sakk módban a `venue` értéke `null`.

**Bot-mozgás és találati rázkódás (v35):** a Kupolacsarnok 4 pillérjének ütközője 2,05×2,05 (a lábazat szélessége; a látható törzs 1,7 marad), így a bot nem lép vizuálisan a kőtalapzatba. Beakadáskor (`moved < step * 0.4`) a bot nullázza a fal felé mutató simított sebességkomponenst (`vmx`/`vmz`), irányt vált és határozott kitérőt kap (`strafeT = 1,2–2,0 s`); 2,5 egységnél magasabb akadálynál nem ugrál. A fedezékből kikukucskálás ritkább és hosszabb (`coverT > 2,4` után `peekT = 1,8`). A játékost érő találat kamerarázkódása kb. harmadára csökkent (0,14 s, amplitúdó 0,011 + max 0,014; a dőlés `1,2·j`), így a célkereszt találatkor is tartható.

**Sakk mód: zoom és buborékok (v36):** mobilon kétujjas csippentéssel nagyítható/kicsinyíthető a tábla (`orbit.dist`, 13–48; széthúzás = nagyítás), miközben az első ujj tovább forgatja a kamerát; pinch közben és után nincs bábu-kiválasztás. Az egérgörgő is a 13–48 tartományban dolgozik. A szövegbuborékok 960×200-as vásznon, 56 px vastag betűvel, világos glóriával, sötét árnyékkal és sötét kerettel készülnek; a táblán álló bábu feletti buborék 9,4×1,95 méretű és 4,2 s-ig látszik (a párbaj-harcosok feletti buborék a korábbi világméretben marad). A bábuk sakkban 9–18 másodpercenként (korábban 4–9) szólalnak meg. Ellenőrzés: `pinch_test.js`.

**Finomabb rázkódás és Easter egg (v37):** a játékost érő találat kamerarázkódása újra felére csökkent (0,09 s, amplitúdó 0,0045 + max 0,006, a dőlés `0,4·j`). Rejtett „vicces bug”: ha sakk módban valaki 3 másodpercen belül egymás után 5-ször a saját királyára koppint, a király megnő, a bábuk ~3 másodpercig táncolnak, és a király beszól egy sort. Az effekt tisztán vizuális (csak `scale` és `rotation.z`), a játékállást, a lépéslogikát és az ütközőket nem érinti, a végén minden visszaáll; másik mezőre koppintás nullázza a számlálót.

**Állapot-tisztítás (v38):** új játék közben megszakadó királytánc után az Easter egg újra indítható, a bábuk alaphelyzetbe állnak (`cancelKingParty`). Új játék, szünet és párbaj-indítás kiüríti a kétujjas érintések tárolóját és a pinch segédváltozóit (`resetChessGestures`), így visszatéréskor egyetlen ujj sem ragad pinch-módba.

**Szivárgás-javítások (v39):** a szövegbuborékokat az `activeBubbleSet` tárolja, a `clearBubbles()` az új játék, a főmenü és a párbaj indításakor minden buborékot eltávolít és felszabadít, a lecsengő tween nem von le kétszer, így megszakított buborékok után sem tiltódik le az `activeBubbles >= 5` korlát. A `toMenu()` is hívja a `cancelKingParty()` és `resetChessGestures()` függvényeket, a félbemaradt királytánc-tween pedig tokennel leáll. Fókuszvesztéskor (`blur`) és rejtetté váláskor (`visibilitychange`) a `releaseAllInput()` elengedi a billentyűket, a tüzet, a sakk-gesztusokat, a pinch állapotot, az érintéses párbaj-vezérlést (`touchIds` időzítők) és a virtuális joysticket.

**Perem-hibák (v40):** a `toMenu()` bezárja a nyitott gyalog-átváltoztatás ablakot (`promoMove = null; closePromo();`) és üríti a késleltetett időzítőket (`laterQ.length = 0`), így szünet vagy főmenü után nem ragad a `#promo-screen`. A `pauseGame()` és a `releaseAllInput()` (blur, rejtett lap) a `releaseAds()`-szal elengedi a jobb gombos célzást: az `adsMouse` hamis lesz, párbajban a zoom és a látószög is alaphelyzetbe áll, sakk módban a kamera FOV-ja érintetlen marad.

**Adaptív érzékenység-kalibrátor (v41):** párbajban a játék a lövések tényleges eredményéből finomhangolja az érzékenységet. A kamera utolsó, irányváltás nélküli vízszintes fordulását (`swipeYaw`, 280 ms-os gördülő ablak, egér, érintés és kontroller is) és a bot irányához képesti szögeltérést (`errYaw`) minden lövedék `aimMeta`-ként viszi magával. A lövedék sorsa dönt:
- **Találat:** `hitStreak++`, `missBias = 0`, az `adaptGain` csökken (`×0,65`, alsó határ 0,25), így a beállt érték stabil marad.
- **Mellélövés** (fal, akadály vagy lejárat; csak ha `|swipeYaw| ≥ 0,06` és `|errYaw| ≥ 0,065`): alulcélzásnál (a húzás a bot felé tartott, de lemaradt) két egymás utáni eset után, vagy 0,25 rad feletti lemaradásnál az érzékenység +0,06…+0,18-cal nő; túlcélzásnál (áthúzta a célkeresztet) két eset után −0,05…−0,12-vel csökken, mindkettő az `adaptGain`-nel szorozva.
- **Határok:** érintés `lookSens` 0,55–1,85, egér `lookSens` 0,45–1,45, kontroller `padSens` 0,45–1,50; kerekítés 2 tizedesre, mentés, a Beállítások nyitva tartott ablakának frissítése és a tipp: „Érzékenység finomhangolva: X×”.
- **Kézi zárolás:** ha a játékos a `set-look` vagy `set-pad` csúszkát elhúzza, a `manualSensLock` igaz lesz (a beállításokkal együtt mentődik), és az automatika nem ír felül; az „Alapértékek” gomb feloldja.
- **Néma mentés:** a `saveSettings()` a `localStorage` mellett 1 éves, funkcionális `fpsChessSettings` sütibe is ment (`path=/; max-age=31536000; SameSite=Lax`); a `loadSettings()` ebből tölt, ha a `localStorage` üres vagy nem elérhető. Cookie-kérdező ablak nincs; a süti csak a játékbeállításokat tartalmazza, személyes adatot nem.

**Hibakereső napló (v42, `debug-logger.js`):** különálló, opcionális modul (`window.GameDebug`). Az `index.html` egyetlen sorban tölti be (`<script src="debug-logger.js"></script>`); ennek a sornak vagy a fájlnak a törlése után is hibátlanul fut a játék (a `logEvent(type, data)` segédfüggvény `window.GameDebug` nélkül nem csinál semmit). Központi kapcsoló a fájl tetején: `DEBUG_ENABLED`. Funkciók:
- legfeljebb 2000 bejegyzéses körkörös puffer (időbélyeg, típus, JSON-adat), legfeljebb 1,5 másodpercenként egyszer mentve a `localStorage` `fpsChessDebugLog` kulcsába; újratöltéskor az előző munkamenet naplója betöltődik;
- induláskor környezet-pillanatkép (képernyő, `devicePixelRatio`, User-Agent, WebGL renderer/GPU), majd minden kezeletlen hiba, `unhandledrejection`, `console.error` és `console.warn` stack trace-szel;
- bal alsó sarokban `🐞 LOG (n)` gomb (és `F9`): letölti a naplót `fps-sakk-log-YYYY-MM-DD-HHmm.log` néven; a `✕` törli a puffert; kezeletlen hibánál a gomb kerete piros;
- a gomb láthatósága: `?debug=1` / `?debug=0` (a `localStorage` `fpsChessDebug` kulcsában megjegyezve), alapértelmezetten látható; a naplózás a gomb nélkül is fut.
**Naplózott események (v42):** a `logEvent(type, data)` hívások a játék kulcspontjain írnak a naplóba.
- Sakk: `new_game` (oldal, nehézség, beállítás-pillanatkép), `move` (pl. `e4d5`, ütés-jelzéssel), `promo_open`, `promo_choice`, `promo_cancel`.
- Párbaj: `duel_start` (támadó, védő, helyszín), `shots_summary` (10 lövésenként), `sens_change` (minden érzékenység-változás az `aimCal` állapotával), `duel_end` és `duel_abort` (nyertes, HP, hátralévő idő, lövés/találat/fejlövés/mellé összesítés).
- Rendszer: `pause`, `resume`, `blur`, `visibility`, `stuck_touch` (az utolsó ujj felengedése után is maradt érintés; csak naplóz), `ads` (jobb gombos célzás ki/be), `frame_stall` (kockánként több mint 0,1 s; szünet, fülváltás után kihagyva, 0,5 s-onként legfeljebb egy).

**Kikapcsolás és eltávolítás:** a napló gombját a `?debug=0` címkapcsoló rejti el (a naplózás ilyenkor is fut, de nem látszik). A naplózás teljesen kikapcsolható, ha a `debug-logger.js` tetején a `DEBUG_ENABLED` értéke `false`. A modul végleges eltávolításához elég törölni az `index.html` egyetlen sorát: `<script src="debug-logger.js"></script>`. Ezután a `debug-logger.js` fájl is törölhető, a játék változatlanul működik.

Az auto-sensitivity fejlesztés lezárva (v50): a kalibrátor sorozatlövés-deduplikációval (`swipeId`), 1,5 s-os hűtési idővel, a nyílgombos forgatás kizárásával, oszcilláció-védelemmel (`osc >= 3`), külön `touchSens` / `lookSens` mentéssel és `manualSensLock` zárolással működik. Egyetlen szimulációban ellenőrzi mindet az `aim_cal_test.js` (a részletek a `pinch_test.js`-ben és a `touch_ui_test.js`-ben).

Külön érintős érzékenység (v49): a `SETTINGS.touchSens` (alapérték 1.0, a cookie/localStorage is menti) az érintőképernyős kameramozgatást és az érintős auto-hangolást vezérli, így a mobilos finomhangolás nem írja felül az asztali egér `lookSens` értékét. A Beállítások „Egér / érintés érzékenység” csúszkája érintős eszközön a `touchSens`-t, asztali nézetben a `lookSens`-t állítja. Az „Alapértékek” gomb mindkettőt 1.0-ra állítja, a `duel_start` napló `sens.touch` mezőt is tartalmaz. Ellenőrzés: `pinch_test.js`, `touch_ui_test.js`.

Oszcilláció-védelem és kiváltó ok (v48): ha a játékos egymás után ellentétes irányba hibázik (alul-, majd túlhúzás, vagy fordítva), az `aimCal.osc` számláló nő (azonos irányú hibánál, találatnál, új párbajnál és az „Alapértékek” gombnál nullázódik, a `lastMissDir`-rel együtt). Háromszori irányváltás (`osc >= 3`) után az érzékenység `-0.06 * adaptGain`-nel csökken. Az `applySensDelta(delta, reason)` az okot (`under`, `over`, `oscillation`) a `sens_change` naplóbejegyzésbe is beírja.

Nyílgombos forgatás (v47): a `←` / `→` billentyűs kamerafordulás nem kerül a `swipe` mintákba, és amíg valamelyik le van nyomva, a lövedék nem kap kalibrációs `aimMeta`-t, így billentyűzetes célzásnál az `aimMiss` nem módosítja az érzékenységet. Egér, érintés és botkormány mérése változatlan.

Hűtési idő és zárolásvédelem (v46): az érzékenység automatikus módosítása legfeljebb 1,5 másodpercenként történhet (`aimCal.lastAdjustT`, új párbajnál és az „Alapértékek” gombnál `-10`-re áll vissza), és kézi zárolás (`manualSensLock`) mellett az `aimHit()` sem számol tovább.

Sorozatlövés-deduplikáció (v45): minden swipe-nak azonosítója van (`swipe.id`, új párbajnál és irányváltáskor nő), a lövedék `aimMeta.swipeId` mezőben viszi, és az `aimMiss` ugyanabból a swipe-ból csak egy mellélövést dolgoz fel (`aimCal.lastSwipeId`).

Az „Alapértékek” gomb az `aimCal` kalibrátor-állapotot is nullázza. Ellenőrzés: `debug_test.js`. Közzétételnél a `debug-logger.js`-nek az `index.html` mellett kell lennie, vagy a `DEBUG_ENABLED` állítható `false`-ra.

## Kompakt mobil HUD
Fekvő telefonon (`max-width: 960px` és `max-height: 540px`) és keskeny kijelzőn (`max-width: 760px`) a HUD kisebb és kevesebb helyet takar:
- **Sakk:** keskeny állapotsáv (`padding: 4px 10px`), a jelmagyarázat rejtett, a gombok kisebbek és áttetszőbbek, az üres veszteség-dobozok (amíg nincs leütött bábu) nem foglalnak helyet. Fekvő telefonon az állapotsáv középen, a veszteség-dobozok két oldalon állnak.
- **Párbaj:** kisebb harcos-panelek (`min(210px, 31vw)`, 32×32 avatar), kis időzítő, a szünet gomb az időzítő alatt, a banner (`top: 30%`) kisebb betűkkel az időzítő és a szünet gomb alatt ér véget. A kezelési tipp (`#duel-hint`) párbaj alatt rejtett.
- **Terep:** a párbaj-indításkor nincs felső toast; a terep neve a banner alsó sorában látszik.
- **Promóció-választó:** fekvő telefonon 4 oszlopos, hogy kiférjen.
- Az elrendezést valódi Chromiumban ellenőrzi a `layout.js` hat méreten (álló: 375×812, 360×800; fekvő: 844×390, 740×360, 667×375; asztali: 1280×720).

## Háttér-épületek (buildings-environment.js)
A sakktábla mögött a központi helyszínen két 3D épület áll: az Országház (`parliament-3d.js`) és a szegedi iskolaépület (`school-campus.js`). A beállításokban választható, hogy csak az egyik, vagy mindkettő (kombinált) látszódjon, egymás mellett.
- **Elhelyezés:** a helyszín középpontja (0, -122). Kombinált módban az Országház x = -70, az iskola x = 70 pontban áll, a homlokzatok a tábla felé néznek.
- **Összevonás (draw call-optimalizálás):** az épületek dobozos elemei anyag és árnyék-beállítás szerint egy geometriába vannak összevonva (`optimizeBuilding`). Az épület-meshek száma 1211-ről 362-re csökkent (ez az épületek saját elemszáma, nem a teljes renderer draw call-szám; a teljes jelenetben a valós érték többszöröse ennek, és élő böngészőben kell mérni).
- **Árnyékoptimalizálás:** csak a szerkezeti elemek (falak, pillérek, lépcsők) vetnek árnyékot, a díszítő elemek nem.
- **Statikus épületek:** a távoli épületek elemeinek mátrixa befagyasztva (`matrixAutoUpdate = false`), az épületek nem fogadnak és nem vetnek árnyékot (`BLDG_RECEIVE_SHADOW`, `BLDG_CAST_SHADOW`, valamint a `parliament-3d.js` és a `school-campus.js` modul-szintű kapcsolói). A nap (45, 75, 40) felől világít, az épületek árnyéka a játéktértől elfelé esne.
- **Árnyékkamera:** ±60-as keret (2048×2048-as térkép), `near = 20`, `far = 200`; a mélységtartomány a számolt fényirányból származik. A fák csak akkor vetnek árnyékot, ha az árnyékuk a ±60-as játéktérre esik.
- **Statikus környezet összevonása:** a fák (54 elem), a lámpák (32), a zászlók (8) és a tábla-keret (5) közös anyagot használnak, és a `flushStaticParts()` anyagonként, `castShadow`/`receiveShadow` szerint egy-egy `BufferGeometry`-be vonja össze őket: 99 mesh helyett 13. Az összevont meshek mátrixa befagyasztva; a talaj és a pázsit mátrixa is. A sakkmezők (interaktívak) és a bábuk nem vonódnak össze.
- **Árnyék-acne védelem:** `sun.shadow.bias = -0.0004`, `normalBias = 1.4 texel` (a texel = 120 egység / térkép-mérete), a minőségváltással (2048 / 1024) együtt frissül. A pontos érték élő böngészőben finomhangolható.
- **Diagnosztika:** a böngésző konzoljában `fpsChessStats()` visszaadja az aktív meshek, a háromszögek és a `castShadow` meshek számát, bontva statikus környezetre és dinamikus elemekre (bábuk, harcosok), gyökerenkénti bontással, és a valódi `renderer.info` értékeit (draw calls, háromszög). Az oldal címéhez `#stats`-ot fűzve (`index.html#stats`) másodpercenként frissülő kijelző jelenik meg a bal felső sarokban.
- **Ütközés:** pontos AABB (tengelyhez igazított doboz) ütközési lista épül a falakból, oszlopokból és lépcsőkből; a hengeres és kúpos elemek, valamint a kupola, timpanon, támpillérek és fák befoglaló dobozukkal szerepelnek. A vékony díszelemek (0.3 egységnél keskenyebb) nem ütköznek. Az ütközés-lista a világkoordinátákban van, az elforgatás és az eltolás után.
- **Kamera-ütközés:** a sakk-kamera nem megy át az épületen; a kamera a legelső ütközési pontig húzódik vissza (`clampCameraToBuildings`).
- **Korlát:** a sakk-kamera továbbra is körpályán (orbit) mozog a tábla körül; az épületek közé szabad sétálás nincs.

## Szünet
A **⏸ Szünet** gomb a sakk-HUD-on és a párbaj-HUD tetején látható (mobilon és PC-n is). `ESC` vagy `P` szintén megállítja a játékot; szünetben mindkettő folytatja. Párbajban bármely fázisban (visszaszámlálás, harc, kimenetel, emote) a pointer lock megszűnése (pl. ESC) automatikusan szünetet vált ki. Szünet alatt a kurzor szabad, a `#lock-hint` nem látszik, és minden megáll: a sakkbot gondolkodása, a párbaj visszaszámlálója, a bot mozgása és lövései, a lövedékek, animációk, effektek és a hangok. A sötét **SZÜNET** panelen a **Folytatás** újraindítja a játékot (visszakéri a pointer lockot és a hangot), a **Főmenü** megszakítja a futó játékot. Főmenübe lépéskor, új játék és párbaj indításakor a szünet állapota alaphelyzetbe áll.

## Kontroller (Gamepad API)
A kontroller automatikusan csatlakozik (a csatlakozáskor **🎮 Kontroller csatlakoztatva** felirat jelenik meg). Minden képkockában olvasva, a Beállítások holtzónája és kontroller-érzékenysége szerint.

**Sakk:**
- Bal kar / D-Pad: kék 3D kijelölő mozgatása a mezőkön (kamera-relatív, tartásnál ismétlődik).
- `A`: bábu kijelölése, illetve lépés a kijelölt mezőre; gyalogátváltozásnál a kiemelt típus választása.
- `B`: kijelölés törlése, illetve *Mégse* a gyalogátváltozásnál.
- Jobb kar: kamera forgatása; `LB` / `RB`: zoom; `Y`: kamera-reset.

**Párbaj:**
- Bal kar: mozgás és oldalazás; jobb kar: célzás (a holtzónán túli kitérés exponenciális görbével, így a finom célzás is pontos).
- `A`: ugrás. Az ugrás-kérés rövid ideig él: ha a landolás előtt nyomod meg, a földet érés után is elugrik.
- `RT`, `RB` vagy `X`: lövés. `LT`: célzás (ADS). `L3`: futás. `Start`: szünet.
- **Auto-Aim** (Beállítások, alapból BE): kontrolleres célzásnál lágy célsegítés a ±30°-os kúpban lévő, nem takart ellenfél felé. Két célpontra (mellkas és fej) céloz; a rögzített célpontot a jobb kar kis mozgása nem old fel, csak szándékos, nagy kitérés. Egérnél és érintésnél nincs rásegítés.

**Szünet:** `Start` szünetet vált sakkban és párbajban is; szünetben `A` vagy `Start` folytat.

## 3D fejek és arcok
Minden szereplő (32 karakter) valódi 3D fejet kap (`THREE.Group`, `build3DHead`, a `character-heads.js` modulban). A 2D portrék a HUD-on (`#fl-face`, `#fr-face`) látszanak.
- **Egységes külső:** a bőrszín, a haj, a szemszín, a szemüveg, a szőrzet és a hangulat egyetlen forrásból (`charLook`) jön. A 2D HUD-portré és a 3D fej ugyanezt olvassa, így a karakter a táblán, a párbajban és a HUD-on is ugyanúgy néz ki.
- **Fej:** bőrszínű gömb-koponya, két 3D fül, fehér szemgolyók sötét pupillákkal, karakterenként eltérő szögű és vastagságú szemöldökök, kiemelkedő orr.
- **Száj:** többféle forma (mosoly, vigyor, nyitott száj, lapos vonal). Lövéskor a bot nyitott szájjal lő, találatkor lapos vonalra vált, emote közben vigyorog vagy kiabál.
- **Haj és szőrzet:** karakterenként változó frizura (rövid, oldalt fésült, göndör, kontyos, hosszú, borotvált), bajusz, szakáll vagy borosta, esetenként szemüvegkeret.
- **Szerepek:** a bástyák vonatvezetői sapkát viselnek (a tábor színű szalaggal), a királyok 3D aranykoronát, a vezérek arany diadémet. A mozdonyvezető-szereplők mindig sapkát viselnek. A lovas bábu lovasa emberi fej.
- **Illesztés (`HEAD_FIT`):** minden bábun a fej alja a törzs tetejébe süllyed néhány tizedet (nyak), így nem lebeg és nem is áll bele a testbe. A bástya fejét a merlonok közé illesztettük, a huszár füleit a lovasfej mellé tettük.
- A bábuk és a párbajozó karakterek is ugyanazt a fejet használják.

## Fejlövés (v18)
- **Fej-hitbox:** a fej külön gömb (`HEADSHOT.radius` = 0.3), a fej középpontja a harcos gyökeréhez képest 1.85 magasan van, így ugrás közben is a fejet követi.
- **Sorrend:** ha a lövedék a fej gömbjén halad át (vagy a pályája a fejen megy át), az fejlövés, még akkor is, ha a törzs-henger előbb érné. A törzs-találat az alap sebzés.
- **Sebzés:** fejlövésnél `HEADSHOT.mult` = 1.6× sebzés, a sebzésszám arany színű és `FEJLÖVÉS` felirattal jelenik meg, a találat hangja és a célkereszt-jelzés is külön van.
- **Játékos feje:** a bot lövései ugyanígy számítanak, a játékos fejét a szeme alatt lévő gömb jelzi.

## Célzás és lövés (v15)
- **Célzás (ADS):** jobb egérgomb (párbajban), gamepad `LT` (6). A nézet szűkül, a fegyver a szemhez mozdul, és a nézési érzékenység lassabb a pontosabb célzásért.
- **Lövés:** bal egérgomb, `F`, `R2/RT` vagy `A` – a célzástól függetlenül.
- **Találat:** a lövedék minden lépésben szakaszként (az előző és az aktuális pozíció között) vizsgálja a célpontot, így gyors lövés sem ugrik át ellenfelet. Akadályba csapódáskor szikra jelzi a becsapódást.
- **Botok:** simább mozgás – az oldalazás lassabban, fokozatosan vált, a cikkcakk lassabb, az ugrás ritkább.

## Mobil és kiegészítések (v15)
- Érintőképernyőn és gamepad-használatkor a `#lock-hint` tipp rejtve van, nem takarja a képernyőt.
- A bástyák és a lovasok fejei a törzs/ló tetején ülnek, nem süllyednek bele.
- A párbaj-aréna kezdőpontjai előtt szabad a kilátás: a fedezékek nem állnak a játékos és a bot elé.
- A győzelmi emote-kamera fix magasságban, biztonságos távolságból nézi a győztest, és nem kerül falba vagy akadályba.

## Bábuk (chess-pieces.js, v44)
A bábuk 3D építése (`buildPieceMesh`, `PIECE_TOPS`, geometria- és anyag-gyorsítótár) külön forrásfájlban van (`chess-pieces.js`, a `scene.js` után töltődik be). A bástya stilizált mozdony: kerekes alváz, ütközők, előrenyúló géptér kéménnyel és fényszóróval, hátul nyitott oldalú vezetőfülke. A fülkeablakban a szereplő 3D feje (vasutas sapkával) kihajol, mindkét tábornál a tábla bal széle (az a-vonal, a néző) felé: a világos mozdony a `+x`, a sötét a `-x` oldali ablakon néz ki; a mozdony az ellenfél térfele felé néz. Méretei: legfeljebb 1,7 széles, 2,65 hosszú és 3,2 magas. A két mozdonyvezető kitalált szereplő (Mozdonyi Jenő, Vasúti Dávid). Ellenőrzés: `loco_test.js`.

## Szünet-menü (pause-menu.js)
A szüneteltetés logikája külön forrásfájlban van (`pause-menu.js`, a játék kódjának végén töltődik be).
- **Megnyitás / bezárás:** `ESC`, `P`, kontroller `Start`, vagy a ⏸ Szünet gomb.
- **Megáll:** a főciklus léptetése (dt = 0), az időzítők, a lövedékek, a bot AI és a karakteranimációk. A hangok is szünetelnek.
- **Egérkurzor:** a szünet alatt a PointerLock elengedődik, a menü egérrel is használható.
- **Gombok:** ▶ Folytatás, ⚙ Beállítások, ↻ Újraindítás (új játék ugyanazzal az oldallal), ⌂ Kilépés a főmenübe.
- **Folytatás:** a Folytatás gombbal, `P`-vel vagy `Start`-tal; párbajban a PointerLock visszakérése is megtörténik.

*Megjegyzés:* böngészőtől függően az `ESC` először a böngésző egérzárát oldja fel (ez is szünetet vált ki). Ha a zárat újra kell kérni, a `P`, a `Start` vagy a Folytatás gomb a megbízhatóbb.

## Beállítások
A főmenü és a szünet panel **⚙ Beállítások** gombjával érhető el. A beállítások a böngészőben (`localStorage`) mentődnek:
- **Hangerő** (alapértelmezés 80%): a főerősítés azonnal változik.
- **Egér / érintés érzékenység** (alap 1.00×): a nézés sebessége (érintés, egér).
- **Kontroller érzékenység** (alap 1.00×): a jobb kar célzási sebessége.
- **Kontroller holtzóna** (alap 15%, tartomány 5–35%).
- **Auto-Aim** (alap BE): a kontroller/nyilas célsegítés ki- és bekapcsolása.
- **Helyszín (háttér és párbaj)** (alap Országház): Országház, Iskolaépület vagy Mindkettő – a háttér azonnal változik, a párbaj-aréna a következő párbajtól (lásd: Párbaj-helyszínek).
- **Grafikai minőség** (alap Magas): Alacsony / Közepes / Magas – árnyékok be/ki és felbontás, a szikra- és szilánkszám csökkentése.
- **Alapértékek** gomb visszaállítja a fenti értékeket.

### Irányítás súgó
A Beállítások panel alján három rész: **Mobil**, **Egér + billentyűzet** és **Kontroller / Smart TV távirányító** – a legfontosabb gombkiosztás eszközönként.

## Irányítás
| Eszköz | Sakk | Párbaj |
| :--- | :--- | :--- |
| **PC** | Bal klikk: választás • jobb gomb/húzás: kamera • görgő: nagyítás • `R`: kamera-reset | `W A S D` mozgás • egér célzás • **bal gomb vagy `F`**: lövés • `Shift` futás • `Space`: ugrás |
| **Mobil / tablet** | Koppintás: választás • húzás: kamera | Bal joystick: mozgás • **a kijelző húzása: célzás** • **rövid koppintás: egy lövés** • **az ujj nyomva tartása (140 ms után): folyamatos sorozatlövés** • ⤒ ugrás |
| **Smart TV távirányító / csak billentyűzet** | – | `↑`/`↓` mozgás • `←`/`→` fordulás • `Enter` / `OK` / `F`: lövés • `Space` vagy `0`: ugrás |
| **Kontroller (Gamepad)** | – | Bal kar: mozgás • jobb kar: célzás • `RT`/`RB`/`X`: lövés • `A`: ugrás • `LT`: célzás (ADS) |

* **Többujjas érintés:** az egyik ujj a joystickkal mozog, a másik a kijelzőt húzva céloz, a másik ujj koppintva vagy tartva lő. Rövid koppintás (140 ms-nál rövidebb, 14 px-nél kisebb elmozdulás) egy azonnali lövés; ha az ujj 140 ms-nál tovább a kijelzőn marad (akár célzás közben húzva is), folyamatos tűz indul a felengedésig. A megszakadt érintés (pointercancel) leállítja a tüzet és nem lő; több ujjnál a sorozat addig tart, amíg legalább egy tartó ujj a kijelzőn van. Dedikált tűz gomb nincs. A játék letiltja a görgetést és a szövegkijelölést, és a párbaj végén (`endDuel`) a lövés/célzás állapota mindig törlődik.
* **Auto-Aim:** nyílgombokkal, távirányítóval vagy kontrollerrel játszva lágy célzásrásegítés kapcsol be: ha az ellenfél a célkeresztől kb. ±30°-os kúpban van és nincs takarásban, a célkereszt finoman rásimul. Egérrel és érintéssel nincs rásegítés.
* **Telefon:** a vezérlők `100dvh` magasságra és biztonságos alsó margóra (`safe-area-inset-bottom`) igazodnak, így az ugrás gomb nem tűnik el a böngésző alsó sávja mögött.
* **Álló képernyő:** portré képaránynál a sakk-kamera automatikusan távolabb megy, így az egész 8×8-as tábla egyben látszik.

A bot nehézsége (Újonc / Taktikus / Nagymester) a sakkozás erejét és a párbaj-célzást is módosítja.
