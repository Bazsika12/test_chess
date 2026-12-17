> **Fontos jogi nyilatkozat (Disclaimer):** Ez egy **kitalált, nem valós, szórakoztató célú politikai szatíra / paródia**. A szereplők kitalált karakterek, nem valós személyek ábrázolásai. A két tábor a **Fidesz** és a **Tisza Párt** nevét és egyszerűsített logóját viseli, de a játék nem áll kapcsolatban a pártokkal vagy bárki valós személlyel, és nem valós eseményeket ábráz. A Parlament csupán díszlet.

# FPS Sakk – Parlament tér (v58)

Böngészőben futó 3D sakkjáték a Parlament előtt, külső keretrendszer és hangfájlok nélkül (three.js r128, a hangok Web Audio-val szólnak). Szabályos sakk a bot ellen, de **ha egy lépés ütés vagy sakkot ad, lövöldözős párbaj dönt**: te mindig a saját bábuddal harcolsz.

**Élő tesztoldal:** https://bazsika12.github.io/test_chess/

## Főbb funkciók
- **Sakk:** sáncolás, en passant, gyalogátváltozás, matt, patt, döntetlen; három bot-nehézség (Újonc / Taktikus / Nagymester), 3D tábla, utolsó lépés jelölése.
- **FPS párbaj:** taktikai puska, hitmarker, sebzésszám, fejlövés, okos bot, találat-effektek, a kiesett bábu szilánkokra törik, szünet-menü.
- **32 kitalált szereplő:** egyedi 3D fej és arc, bábunkénti emote-ok és győzelmi beszólások.
- **Négy vonatmodell a bástyákon** (`chess-pieces.js`): THURBO Stadler GTW, MÁV M61 Nohab, MÁV-START Fecske, ÖBB Railjet. A vezető kihajol az ablakon. Bástya-lépéskor (sáncolásnál is) megszólal a vonat kürtje és felvillannak a fényszórói. Kijelöléskor a státuszsor kiírja a típus nevét. A Nohab lépésekor sötét dízelfüst száll fel, a többi típusnál kék-fehér ívszikrák pattannak a tetőről; ha bástya nyeri a párbajt, a győzelmi animáció alatt is megszólal a kürtje.
- **Helyszínek:** a párbaj a Parlament vagy az iskola belső terében, illetve föld alatti arénában zajlik; a háttér-épületek a Beállításokban választhatók.
- **Adaptív célzás:** a játék a lövések eredményéből finomhangolja az érzékenységet (hűtési idő, sorozatlövés-szűrés, oszcilláció-védelem, külön egér/érintés/kontroller érték). A Beállításokban *Automatikus* vagy *Manuális* mód választható.
- **Beállítások:** hangerő, érzékenység, holtzóna, Auto-Aim, helyszín, grafikai minőség; a beállítások mentődnek.
- **Hibakereső napló** (`debug-logger.js`): minden oldalbetöltéskor tiszta napló indul. Kikapcsolás: `?debug=0` vagy `DEBUG_ENABLED = false`; teljes eltávolítás: az `index.html` egyetlen `<script src="debug-logger.js">` sorának törlése.
- **Mobil:** csippentéses nagyítás, kompakt HUD, az érintős eszköz már betöltéskor érintős módban indul.

## Irányítás
| Eszköz | Sakk | Párbaj |
| :--- | :--- | :--- |
| **PC (egér, billentyűzet)** | Bal klikk: választás • jobb gomb/húzás: kamera • görgő: nagyítás • `R`: kamera-reset | `W A S D` mozgás • egér célzás • bal gomb vagy `F`: lövés • jobb gomb: célzás • `Shift` futás • `Space` ugrás |
| **Érintőképernyő** | Koppintás: választás • húzás: kamera • két ujj: nagyítás | Bal joystick: mozgás • kijelző húzása: célzás • koppintás: lövés • nyomva tartás: sorozat • ⤒ ugrás |
| **Csak billentyűzet / TV távirányító** | – | `↑`/`↓` mozgás • `←`/`→` fordulás • `Enter` vagy `F`: lövés • `Space`: ugrás |
| **Kontroller** | Bal kar/D-Pad: kijelölő • `A`: választás • `B`: mégse • jobb kar: kamera | Bal kar: mozgás • jobb kar: célzás • `RT`/`RB`/`X`: lövés • `A`: ugrás • `LT`: célzás • `Start`: szünet |

Szünet: `ESC`, `P` vagy a ⏸ gomb.

## Fájlok
| Fájl | Szerep |
| :--- | :--- |
| `index.html` | A teljes játék egyben (a modulok beépítve), ezt kell megnyitni |
| `chess-pieces.js` | Bábuk és vonatmodellek 3D építése |
| `character-heads.js` | Kitalált szereplők 3D feje |
| `parliament-3d.js`, `school-campus.js`, `buildings-environment.js` | Háttér-épületek |
| `parliament-interior-3d.js`, `school-interior-3d.js`, `underground-arena.js` | Párbaj-helyszínek |
| `gamepad-controls.js` | Bemenetkezelő (`InputManager`), kontroller |
| `pause-menu.js` | Szünet-menü |
| `debug-logger.js` | Hibakereső napló |
| `README.md` | Ez a leírás |

A modulok forrásfájlként is mellékelve vannak, tartalmuk szóról szóra megegyezik az `index.html` beépített részével.
