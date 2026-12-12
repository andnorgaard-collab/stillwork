# Danske Landbrugsskoler: materiale til oplægget 15. december 2026

Kopier af det, der blev lavet i claude.ai til bestyrelsesoplægget i Dalum. Mappen udgives ikke (`docs/` står i `.vercelignore`). Originalerne ligger stadig som artifacts i claude.ai og er dem, der bruges ved oplægget.

| Mappe | Hvad | Original |
|---|---|---|
| `praesentation/` | Slides-præsentationen "AI i ledelsen, Danske Landbrugsskoler": `deck.json` (rækkefølge og sektioner), `deck.css`, `slides/*.html` med talenoter i `<aside>`, og Stillwork-tokens i `ds/` | https://claude.ai/artifact/HLE8gL39i983TGBqK9yFK7 |
| `dashboard-v2-supersnedig/` | Datasættene bag "Christian Schultz' supersnedige dashboard" (sekretariatets elevtal, kun hele sektoren) | https://claude.ai/artifact/WHazkexXcXK38pVRV76d3j (offentlig) |
| `dashboard-tidlig-landbrugsskolerne-i-tal/` | Datasættene bag den tidlige version "Landbrugsskolerne i tal" (offentlige tal fra årsrapporter og ministeriets talmateriale, med tal for enkelte skoler) | https://claude.ai/artifact/AnsvnCjPwZXAydy19omWGy (privat) |
| `gennemgang.md` | Kritisk gennemgang af præsentationen ud fra `docs/konsulent-metode.md` | |

Bemærk:
- Selve siden til det supersnedige dashboard ligger allerede udgivet som statisk kopi i `/christianschultzsupersnedigedashboard/`, med samme data. Her ligger kun CSV-filerne og `datasets.json`, så tallene kan tjekkes og genbruges.
- Den tidlige version viser tal for enkelte skoler (Dalum, Gråsten, Kold College). Det er i strid med aftalen om kun at vise hele sektoren, så den skal ikke vises ved oplægget. Siden selv (HTML og diagrammer) er ikke kopieret, kun data og kildehenvisninger i `datasets.json`.
- Version 0.1 på offentlige tal ligger udgivet i `/hvadclaudekunnefindepaa5min/`.
- CSV-filerne er kontrolleret byte for byte mod originalerne (sha256).
