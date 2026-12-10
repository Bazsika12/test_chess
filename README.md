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

## Szünet
`ESC` vagy `P` megállítja a játékot (`P` újra megnyomva folytatja); párbajban az `ESC` miatt megszűnő pointer lock is szünetet vált ki. Szünet alatt az időlépés 0, így megáll a párbaj visszaszámlálója, a bot mozgása és lövései, a lövedékek, az animációk, az effektek és a sakkbot gondolkodása is, a hangok pedig felfüggesztődnek. A sötét **SZÜNET** panelen a **Folytatás** újraindítja a játékot (párbajban visszakéri a pointer lockot), a **Főmenü** megszakítja a futó játékot.

## Irányítás
| Eszköz | Sakk | Párbaj |
| :--- | :--- | :--- |
| **PC** | Bal klikk: választás • jobb gomb/húzás: kamera • görgő: nagyítás • `R`: kamera-reset | `W A S D` mozgás • egér célzás • **bal gomb vagy `F`**: lövés • `Shift` futás • `Space`: ugrás |
| **Mobil / tablet** | Koppintás: választás • húzás: kamera | Bal joystick: mozgás • **a kijelző húzása csak céloz** • **lőni kizárólag a 🔥 LÖVÉS gombbal lehet** • ⤒ ugrás |
| **Smart TV távirányító / csak billentyűzet** | – | `↑`/`↓` mozgás • `←`/`→` fordulás • `Enter` / `OK` / `F`: lövés • `Space` vagy `0`: ugrás |
| **Kontroller (Gamepad)** | – | Bal kar: mozgás • jobb kar: célzás • `R2`/`RT`/`A`: lövés • `B`/`X`: ugrás |

* **Többujjas érintés:** az egyik ujj a joystickkal mozog, a másik a kijelzőt húzva céloz, a harmadik a 🔥 gombbal lő – véletlen lövés nélkül, mert a kijelző érintése sosem lő. A játék letiltja a görgetést és a szövegkijelölést, és a párbaj végén (`endDuel`) a lövés/célzás állapota mindig törlődik.
* **Auto-Aim:** nyílgombokkal, távirányítóval vagy kontrollerrel játszva lágy célzásrásegítés kapcsol be: ha az ellenfél a célkeresztől kb. ±30°-os kúpban van és nincs takarásban, a célkereszt finoman rásimul. Egérrel és érintéssel nincs rásegítés.
* **Telefon:** a vezérlők `100dvh` magasságra és biztonságos alsó margóra (`safe-area-inset-bottom`) igazodnak, így a 🔥 gomb nem tűnik el a böngésző alsó sávja mögött.
* **Álló képernyő:** portré képaránynál a sakk-kamera automatikusan távolabb megy, így az egész 8×8-as tábla egyben látszik.

A bot nehézsége (Újonc / Taktikus / Nagymester) a sakkozás erejét és a párbaj-célzást is módosítja.
