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

### Párbaj
* Minden szereplő egységes, komoly **3D taktikai puskát** használ (cső, tár, markolat, torkolattűz, lövedéknyomjelző).
* **Hitmarker és sebzésszám:** találatkor a célkereszt körül `X` villan (fehér normál, arany-piros fejlövésnél), az ellenfél fölött pedig lebegő sebzésszám jelenik meg (`-25`, fejlövésnél nagyobb és arany).
* A piros ⚔ jelölő a sakktáblán csak valódi, szabályosan üthető ellenfél-bábun jelenik meg; üres mezőn csak a sima lépésjelölő látszik.
* Ütésnél és sakkadásnál indul (a bot lépéseire is). **Támadó győz:** a lépés érvényes. **Védő győz:** ütésnél a támadó bábu kiesik, sakknál a lépés visszavonódik (a király támadóként sosem esik ki). Időkorlát 45 mp; lejáratkor a nagyobb életerő-arány nyer, döntetlennél a védő. Fejlövés dupla sebzés.

### Hang
* **Web Audio szintetizátor**, külső fájl nélkül: sakklépés, ütés, sakkadás; párbajban puskalövés, találat, fejlövés-csilingelés, ugrás, győzelmi és vesztes hang.
* **🔊/🔇 gomb** a képernyő jobb szélén; a beállítást a böngésző megjegyzi. A hang az első kattintásra/érintésre indul (iOS Safari feloldás).

### Gyalogátváltozás és lépéskijelzés
* Ha a gyalogod eléri az ellenfél alapsorát, nagy, mobilon is könnyen koppintható ablak nyílik **Királynő / Bástya / Futó / Huszár** választással. A kör csak a választás után folytatódik; ha az átváltozás ütés vagy sakkot ad, utána indul a párbaj. A **Mégse** visszavonja a lépést: az állás változatlan marad, és a gyalog újra ki van jelölve.
* **Bot:** Taktikus és Nagymester szinten mindig Királynőt választ, Újonc szinten néha Huszárt vagy Bástyát.
* **Algebrai lépéskijelzés** a felső sávban (pl. `Utolsó lépés: e2 → e4`; ütésnél `×`, promóciónál a kapott bábu neve, elbukott párbajnál `✗`). Mobilon a sáv teljes szélességű, alatta egymás mellett áll a két veszteség-panel, így semmi nem fedi egymást.

## Irányítás
| Mód | Vezérlés |
| :--- | :--- |
| **Sakk (PC)** | Bal klikk: bábu/mező választás • jobb gomb vagy húzás: kamera forgatás • görgő: nagyítás • `R`: kamera visszaállítása |
| **Párbaj (PC)** | `W A S D` mozgás • egér célzás • bal gomb: lövés • `Shift`: futás • `Space`: ugrás |
| **Mobil / tablet** | Sakk: koppintás + húzás a kamerához • Párbaj: bal joystick = mozgás, **a képernyő megérintése = lövés**, az ujj húzása = célzás, ⤒ ugrás |

**Többujjas érintés:** az ujjak függetlenek (az egyik mozog vagy céloz, a másik lő). A játék letiltja a görgetést és a szövegkijelölést, a párbajban nincs pointer-capture, és a párbaj végén (`endDuel`) a lövés/célzás állapota mindig törlődik, így nem ragad be.

A bot nehézsége (Újonc / Taktikus / Nagymester) a sakkozás erejét és a párbaj-célzást is módosítja.
