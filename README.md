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
- **4 fedezék-elrendezés**, véletlenszerűen, egymás utáni ismétlés nélkül:
  1. **Bunker** – zárt, U-alakú fal, résekkel.
  2. **Raktárcsarnok** – ládák sorban, középen oszlop.
  3. **Rámpás gyakorlótér** – lépcsős blokkok és magas torony (a rámpák csak látványos lejtők, nem járhatók).
  4. **Oszlopcsarnok** – teljes magasságú oszlopok rácsban.
- A határoló falak és az oszlopok ütköznek, takarnak és lövedéket fognak fel. A bot 35% HP alatt fedezéket keres a bejárt elrendezésben.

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
- Bal kar: mozgás és oldalazás; jobb kar: célzás.
- `R2/RT` vagy `A`: lövés; `B` vagy `X`: ugrás; `L3` vagy `LB`: futás.
- **Auto-Aim** (Beállítások, alapból BE): kontrolleres célzásnál lágy célsegítés a ±30°-os kúpban lévő, nem takart ellenfél felé. Egérnél és érintésnél nincs rásegítés.

**Szünet:** `Start` szünetet vált sakkban és párbajban is; szünetben `A` vagy `Start` folytat.

## 3D fejek és arcok
Minden szereplő (32 karakter) valódi 3D fejet kap (`THREE.Group`, `build3DHead`), a lapos arcképek a 3D térből kikerültek. A 2D portrék továbbra is a HUD-on (`#fl-face`, `#fr-face`) látszanak.
- **Fej:** bőrszínű gömb-koponya, két 3D fül, fehér szemgolyók sötét pupillákkal, karakterenként eltérő szögű és vastagságú szemöldökök, kiemelkedő orr.
- **Száj:** többféle forma (mosoly, vigyor, nyitott száj, lapos vonal). Lövéskor a bot nyitott szájjal lő, találatkor lapos vonalra vált, emote közben vigyorog vagy kiabál.
- **Haj és szőrzet:** karakterenként változó frizura (rövid, oldalt fésült, göndör, kontyos, hosszú, borotvált), bajusz vagy szakáll, esetenként szemüvegkeret.
- **Szerepek:** a bástyák vonatvezetői sapkát viselnek (a tábor színű szalaggal), a királyok 3D aranykoronát. A lovas bábu lovasa emberi fej.
- A bábuk és a párbajozó karakterek is ugyanazt a fejet használják.

## Beállítások
A főmenü és a szünet panel **⚙ Beállítások** gombjával érhető el. A beállítások a böngészőben (`localStorage`) mentődnek:
- **Hangerő** (alapértelmezés 80%): a főerősítés azonnal változik.
- **Egér / érintés érzékenység** (alap 1.00×): a nézés sebessége (érintés, egér).
- **Kontroller érzékenység** (alap 1.00×): a jobb kar célzási sebessége.
- **Kontroller holtzóna** (alap 15%, tartomány 5–35%).
- **Auto-Aim** (alap BE): a kontroller/nyilas célsegítés ki- és bekapcsolása.
- **Háttérépület** (alap Országház): az Iskolaépület-váltás előkészítve; jelenleg csak az Országház modell érhető el.
- **Grafikai minőség** (alap Magas): Alacsony / Közepes / Magas – árnyékok be/ki és felbontás, a szikra- és szilánkszám csökkentése.
- **Alapértékek** gomb visszaállítja a fenti értékeket.

### Irányítás súgó
A Beállítások panel alján három rész: **Mobil**, **Egér + billentyűzet** és **Kontroller / Smart TV távirányító** – a legfontosabb gombkiosztás eszközönként.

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
