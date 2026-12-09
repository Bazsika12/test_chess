> **Fontos jogi nyilatkozat (Disclaimer):** Ez egy **kitalált, szórakoztató célú játék**. A szereplők (Narancs és Zöld tábor bábui) kitalált karakterek, a Parlament csupán díszlet. A játék nem kapcsolódik valós eseményekhez, pártokhoz, szervezetekhez vagy közszereplőkhöz.

# FPS Sakk – Parlament tér

Böngészőben futó 3D sakkjáték a Parlament előtt. A sakk szabályos (sáncolás, en passant, matt, patt), de **ha egy lépés ütés, vagy sakkot ad, lövöldözős párbaj dönt** a támadó és a védő bábu között – te mindig a saját bábuddal harcolsz a bot ellen.

## Szereplők és emote-ok
* **32 kitalált szereplő** (16 Narancs, 16 Zöld) saját nevvel és **egyedi, procedurálisan rajzolt rajzfilmarccal** – a bábuk fölött arcportré lebeg, a párbajban pedig az arc a harcos fején és a HUD-on is látszik. A bástyák vonatvezetők (sapkával), a királyok koronát viselnek.
* **Győzelmi emote:** a párbaj végén a győztes **külső nézetből, 3 másodpercig** véletlenszerű, vicces emote-ot játszik el (abszolút mozi popcornnal, tánc, szuperhős, pörgetés, kakastánc). Mindenki véletlenszerű emote-ot kap.
* **Király-gegek:** a Narancs király nagy hasú, és kolbászfegyvert használ; a Zöld király gumikacsát lő, és mindig az „abszolút mozi" emote-ot játssza.

## Párbaj szabályai
* **Mikor indul?** Ütésnél (pl. gyalog ütné a gyalogot) és sakkadásnál (pl. a királynő sakkot ad a királynak). Ez a bot lépéseire is igaz.
* **Támadó győz:** a lépés érvényes (az ütés megtörténik / a sakk megmarad).
* **Védő győz:** ütésnél a támadó bábu kiesik; sakknál a lépés visszavonódik. A király támadóként sosem esik ki, csak a lépése vonódik vissza.
* **Időkorlát:** 45 mp; lejáratkor a nagyobb életerő-arány nyer, döntetlennél a védő.
* A bábutípus határozza meg az életerőt, sebességet és sebzést (a királynő erős, a gyalog gyenge). Fejlövés dupla sebzés.

## Irányítás
| Mód | Vezérlés |
| :--- | :--- |
| **Sakk (PC)** | Bal klikk: bábu/mező választás • jobb gomb vagy húzás: kamera forgatás • görgő: nagyítás • `R`: kamera visszaállítása |
| **Párbaj (PC)** | `W A S D` mozgás • egér célzás • bal gomb: lövés • `Shift`: futás • `Space`: ugrás |
| **Mobil / tablet** | Sakk: koppintás + húzás a kamerához • Párbaj: bal joystick, jobb oldal húzása = nézés, 🔥 lövés, ⤒ ugrás |

A bot nehézsége (Újonc / Taktikus / Nagymester) a sakkozás erejét és a párbaj-célzást is módosítja.
