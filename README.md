# Ginekes Wandeling 2027

Winterwandelapp voor Plagne Montalbert: wandelingen vanaf de voet van de lift, restaurants en winkels met looptijden, en meelopen met gps. Alles te voet, zonder liften.

- **Meelopen met gps:** de locatie blijft in de browser van de telefoon en wordt nergens opgeslagen of verstuurd.
- **Zonder bereik:** na het eerste bezoek werkt de app ook offline (`sw.js`). Verhoog `VERSIE` in `sw.js` bij elke wijziging.
- **Gps-bestanden:** in `gpx` staat elke wandeling als GPX, bijvoorbeeld voor OsmAnd.

## Online

Settings > Pages > Deploy from a branch, branch `main`, map `/ (root)`. De app staat dan op `https://snzt-terlet.github.io/ginekes-wandeling/`.

Op Android: open de link in Chrome en kies in het menu **Toevoegen aan startscherm**.

## Gegevens

`kaart.json` en `kaart.jpg` bevatten paden, pistes en gebouwen uit OpenStreetMap (© OpenStreetMap-bijdragers, ODbL) via Overture Maps, met hoogtes uit Terrain Tiles (Mapzen/AWS). `wandelingen.json` en `plekken.json` komen uit informatie van het toeristenbureau van La Plagne, bekeken op 30 december 2026. De routelijnen zijn waar mogelijk vergeleken met gps-tracks van het toeristenbureau; per wandeling staat in `gps` wat wel en niet is gecontroleerd.

Dit is geen officiële app van La Plagne. Volg ter plaatse altijd de borden.
