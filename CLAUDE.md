# Stillwork (stillwork.dk)

Anders Nørgaard-Carlsens personlige site og hjem for hans små apps og projekter. Siden præsenterer ham som person, ikke som et studie.

Personlige præferencer (sprog, tone, ingen tankestreger) står i Claudes hukommelse og gentages ikke her. Filen her rummer kun det, der gælder for selve repoet.

Claude holder filen opdateret: når en ændring tilføjer, flytter eller fjerner en side, en tabel eller en konvention, opdateres CLAUDE.md i samme commit.

## Sådan arbejder vi
- Vis resultatet med et mobil-screenshot (ca. 390 px bredt).
- Alt arbejde skal ende i repoet. Filer, der kun ligger i arbejdsområdet, er væk, når sessionen slutter. Commit og push til `main`, når en ændring er færdig og tjekket.
- Vercel bygger og udgiver automatisk ved push til `main` (Hobby-plan). Domæne og DNS ligger hos Simply.com.

## Opbygning
- Ren statisk HTML, ingen build-step og ingen package.json. Hver side er en mappe med `index.html`.
- Fælles filer: `style.css` (identitet og design tokens), `site.js` (header, årstal, nav-prik), `favicon.svg`.
- Kernesiderne bruger det fælles header-markup med SVG-wordmark og nav (About, Work, Consulting, Contact). Kopiér det fra en eksisterende side, når du laver en ny.
- `docs/` rummer interne noter, som ikke udgives (står i `.vercelignore`). `docs/konsulent-metode.md` er metoden for konsulentopgaver: læs den, før en ny opgave går i gang. `docs/forretning/forloeb.md` er salgsforløbet fra første kontakt til abonnement: én pakke, "AI i ledelsen" (opstart 15.000 kr. plus Kvartalet 2.500 kr. pr. kvartal, 12 måneders binding, besluttet 21. december 2026). Læringen er det faste produkt, og overblikket er indgangen: det bygges i opstarten og overdrages, så kunden selv holder det ved lige med AI. Kvartalet er et læringsmøde på 60 minutter med ét fælles tema pr. kvartal for alle kunder (temaerne står i filen). Filen har også afklaring, oplægget ved første møde, skabeloner til beskeder og tilbud, workshop kun på forespørgsel og pipeline. Hold priser og trin i den i takt med beslutningerne. Metoden slutter med erfaringerne fra første forløb. `docs/consulting/landbrugsskoler/` rummer kopier af præsentation og dashboard-data til Danske Landbrugsskoler plus en gennemgang af præsentationen.
- `vercel.json` sætter `noindex`-headers. `middleware.js` beskytter `/mellemvangen` med Basic Auth via Vercel-miljøvariablerne `MELLEMVANGEN_USER` og `MELLEMVANGEN_PASS`, og `/besog` plus `/api/besog` kun hvis `BESOG_USER`/`BESOG_PASS` er sat. Uden dem er besøgssiden åben, fordi Anders ville have den uden login.
- `api/` rummer Vercel-funktioner (edge, ingen afhængigheder). `api/besog.js` henter Web Analytics fra Vercels REST API med `VERCEL_ANALYTICS_TOKEN` (valgfrit `VERCEL_ANALYTICS_PROJECT`, standard `stillwork`, og `VERCEL_ANALYTICS_TEAM`).
- Vercel Web Analytics er lagt ind i `<head>` på alle sider undtagen `/besog/`. Tag det med på nye sider:
  ```html
  <script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
  <script defer src="/_vercel/insights/script.js"></script>
  ```

## Sider
| Sti | Hvad | Sprog | Bemærk |
|---|---|---|---|
| `/` | Forside for Stillwork som virksomhed: bestyrelsespakken (se tallene, forstå dem, beslut), skrevet som "we" | en | Egen stil fra redesignet i december 2026 (Public Sans, hvid side på gråt skrivebord, grøn datafarve, gul overstregning, lys og mørk tilstand). Øverst en kort scroll (20. december 2026): rodede regnearksceller regner ned med fysik og kan kastes rundt. Når man scroller (ca. halvanden skærmhøjde, introen står fast imens, og når scrollen stopper inde i introen, glider siden til nærmeste trin), går de gennem fire trin, som også er knapper: Raw, Clean (cellerne bliver til en tabel, og de ødelagte celler markeres som rettet), See (søjlediagram over ni år, nysalg og genkøb) og Decide (genkøb farves, noterne Why? og Next move popper frem). Overskriften "Bring data and AI into how you run and grow the business." står fast, og linjen under skifter med en afkodning pr. trin og ender i "Then decide what to invest in." Ordene bygger på det, kundetypen selv beder om: data og AI i drift og udvikling, overblik og beslutningsgrundlag, værktøjer ledelsen selv kan bruge, og om der skal investeres. Anders sælger hjælp til selvhjælp, ikke kun tal. Tonen må ikke antyde, at ledelsen ikke forstår sine tal. Al logik står i scriptet i `index.html`. Forsiden er bevidst ren (december 2026): scroll-introen, tre store linjer (See, Understand, Decide), der farves ord for ord én gang, når de kommer ind på skærmen, og bliver farvet, to knapper (Consulting og Contact). Forsiden har ingen linje om Anders og intet slogan (december 2026): det står på About. Positioneringen følger den korte, direkte "I help ..."-form, Anders kan lide, men uden kursus- og undervisningsord. Dybde, demoer og forløb hører til på /consulting/ og må ikke gentages på forsiden. Versionen før redesignet er commit `9316e6f` |
| `/about/`, `/work/`, `/contact/` | Kernesider | en | Work viser projekterne med filtre og tegninger, der tegner sig selv. About er Anders i første person med en tidslinje, der følger scroll. Contact har en lille skriveassistent, der foreslår en første besked til LinkedIn |
| `/brand/` | Stillwork-identiteten | en | |
| `/consulting/` | "Data and AI for leadership", skrevet i første person: "I help leadership teams bring data and AI into how they run and grow the business." Retningen, stillwork skal pege i | en | Fælles stil. Strammet op 20. december 2026, fordi siden "sejlede": intro med kontaktknap, "What leadership teams ask for" (overblik at beslutte ud fra, værktøjer de selv kan bruge, hvor AI kan tage arbejde), en interaktiv demo ("Try it") med See, Understand og Decide på samme eksempeltal som forsiden (i Decide ændrer de valgte træk en stiplet søjle for 2027 og overskriften, med eksempel-effekter i `effects`), "How it runs" i fire trin (samtale, tallene på én side, overdragelse så de selv opdaterer med AI, en time hvert kvartal med AI på egne tal og beslutninger) og "Why me". I nav og footer, linkes fra forsiden, About og Contact. Ingen priser på siden. Forløbet følger metoden i `docs/konsulent-metode.md` |
| `/projects/`, `/projects/holdaand/`, `/madtruck/` | Tidligere projekter | en | Billeder og video i `img/` og `video/` |
| `/projects/sosterstjerner/` | Forklaringsside om Søsterstjerner | en | Work-kortet linker hertil, og siden linker videre til spillet. Pigerne nævnes uden navne. Screenshots i `img/` |
| `/sitefellow/` | Software-idé til håndværkere | en | Egen stil |
| `/coffeebuddies/` | Kaffe-rating-app | en | Egen Supabase-instans, egen stil |
| `/eagles/` | Dragør Eagles' check-in (tirsdag 20:00) | en | Holdets egen side. Tabeller `hoops_*`, SQL i `eagles/setup.sql`. Enkelte tirsdage med andet tidspunkt eller arrangement lægges i `SPECIAL` i scriptet: giver banner, starttid og nedtælling og skjuler sig selv bagefter. Ferier (fx jul) lægges i `BREAKS`: de tirsdage springes over ved check-in, tæller ikke som misset, og et banner viser næste træning, indtil den er spillet |
| `/talons/` | Offentlig demo-klon af Eagles | en | Det er den, Work linker til. Tabeller `talons_*` |
| `/selskabet/` | Forsikringsspil i 80'erne, en gave til Melanie | da | Egen stil i tre epoker. Må ikke linkes fra andre sider. `noindex`. Logik i `engine.js`, tekster i `content.js`, skærme i `ui.js`. Gemmer kun i localStorage |
| `/blindet/` | RTSM-spil om et klinisk studie i et moderne system, til kolleger i Clinical Supplies | en | Søster til Selskabet, egen stil med lys og mørk tilstand. Alt, spilleren ser, er på engelsk. Må ikke linkes fra andre sider. `noindex`. Logik i `engine.js` (kan køres i Node), begrebskort i `content.js`, skærme i `ui.js`. Gemmer kun i localStorage |
| `/sosterstjerner/` | Søsterstjerner: tastaturspil til Charlie, bogstavjagt og taltog til Ophelia (5 år). Starter med "Hvem spiller?", `#charlie`/`#ophelia` springer valget over | da | Egen stil, kun lys tilstand. Linkes kun fra forklaringssiden `/projects/sosterstjerner/` (via Work), ikke fra nav. Beholder `noindex`, så pigernes navne ikke dukker op i søgninger. Missioner og logik i `app.js`, gemmer kun i localStorage (nøgle `sisterStarsProgress`): dagserie, rekorder, mestermærker. Grafik fra Higgsfield i `assets/` (`sprites/` figurer, `scenes/` baner, `missions/` kort pr. mission-id, `intro.mp4` vises én gang om dagen). Ophelias spil ligger i `ophelia.js` med egen nøgle `sisterStarsOphelia`, bruger emojis. Oplæsningen står i `tale.js`: alle replikker i flere varianter, sagt én sætning ad gangen med enhedens danske stemme. En forbedret stemme ("Sara (forbedret)") vælges, hvis den er hentet på iPad'en. Piper-stemmen er prøvet og fravalgt, fordi tonefaldet lød forkert Taltoget (tal 1–20: tæl ting, find tallet, fyld hullet i toget) ligger i `tal.js` og gemmer i samme nøgle; nye tal låses op fem ad gangen, når de forrige er ramt to gange. Charlies regnedel "Stævnedagen" (svømmeregning på 3.-klasses niveau: otte opgaver om tider, baner og holdkap, tre niveauer, egne rigtige tider kan skrives ind; hendes bedste tider fra stævneresultaterne står som startværdi i `S_KNOWN`, kun som hele sekunder og uden navn eller klub) ligger i `svom.js` og `svom.css`, gemmer i nøglen `sisterStarsSwim` og lægger stjerner og dagserie i Charlies fælles state. `#svom` åbner den direkte. Den bruger ikke oplæsning. Der laves ikke nye billeder eller video til Ophelia |
| `/foremind/` | Skjult salgsside for Foremind | da | Må aldrig linkes fra andre sider. `noindex` |
| `/mellemvangen/` | Privat byggesagsdashboard | da | Login og `noindex`. `data.js` opdateres dagligt af en planlagt opgave |
| `/besog/` | Privat besøgsdashboard: besøg pr. projekt de sidste 30 dage, hvor folk kommer fra, lande, telefon/computer | da | Åben uden login (login kan slås til med `BESOG_USER`/`BESOG_PASS`), `noindex`, må ikke linkes. Har ikke analytics-scriptet. Data fra `/api/besog`. Grupperingen af adresser i projekter står i `GROUPS` øverst i scriptet: nye sider skal tilføjes der. `?demo` viser eksempeldata |
| `/christianschultzsupersnedigedashboard/` | Elevtalsdashboard til Danske Landbrugsskolers bestyrelse (oplæg 15. december 2026) | da | Skjult adresse, må ikke linkes fra andre sider. `noindex`. Egen stil i landbrugsskolernes farver. Statisk kopi af Claude-dashboardet: data ligger direkte i `index.html`, en lille erstatning for dashboard-runtimen står øverst, `d3.min.js` ligger i mappen |
| `/hvadclaudekunnefindepaa5min/` | Version 0.1 af landbrugsskole-dashboardet, kun med offentlige tal ("Hvad Claude kunne finde frem på nettet på 5 min") | da | Skjult adresse, må ikke linkes fra andre sider. `noindex`. Samme stil som dashboardet ovenfor. Ren HTML og lidt JavaScript, data og kilder står direkte i `index.html` |

## Identitet
- Design tokens står øverst i `style.css` med dark mode via `prefers-color-scheme`. Fra december 2026 (v3, "one page"): `--paper` er det grå skrivebord, `--surface` det hvide ark, `--ember` er datagrøn accent, `--cobalt` er gul overstregning. Navnene er beholdt, værdierne er nye. Brug variablerne, ikke nye farver. `.sheet` er et hvidt ark, `.rv` glider ind, når det kommer på skærmen (styres af `site.js`).
- Skrift: Public Sans fra Google Fonts, kraftige overskrifter (vægt 900). Instrument og IBM Plex er udfaset på kernesiderne.
- Forsiden har sin egen CSS i samme udtryk. Brand-siden beskriver stadig den gamle identitet.
- Eksempler og eksempeltal er generiske fra erhvervslivet (omsætning, kunder, salg). Ingen skoler, elever, klubber eller landbrugsskole-casen på de offentlige sider.
- Skriv "leadership" eller "leadership team", ikke "board", når det handler om kunderne. Anders vil ikke have ordet board.
- Wordmarket er det originale serif-wordmark. Håndtegnede versioner er afvist.
- Sloganet står kun på About (december 2026), ikke på forsiden eller i de andre siders footer. Det skal stå med "still work" i den rækkefølge: "I like having fun, so I make things that are fun. Every now and then I have to remind myself: this is still work."
- Stillwork-siderne og Blindet er på engelsk. Foremind, Mellemvangen, Selskabet, Søsterstjerner og de to landbrugsskole-dashboards er på dansk.
- Tonen er rolig, ærlig og uden salgssprog.

## Data
- Supabase-apps bruger den offentlige anon-nøgle i klienten. Sikkerheden ligger i row level security, så nye tabeller skal altid have RLS slået til og eksplicitte policies.
- Gem SQL for nye tabeller i appens mappe, som `eagles/setup.sql`.
- Læg aldrig hemmeligheder (service role-nøgler, adgangskoder) i repoet. De hører hjemme i Vercels miljøvariabler.

## Før push
- Tjek siden i mobilbredde og i både lys og mørk tilstand.
- Tjek, at links virker, og at skjulte sider ikke er kommet med i nav eller på Work.
