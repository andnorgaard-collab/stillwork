# Sådan arbejder Anders med konsulentopgaver

Metoden er bygget på det første forløb: elevtalsdashboardet til Danske Landbrugsskolers bestyrelse (december 2026). Den er skrevet, så den kan genbruges på næste opgave. Filen ligger i repoet, men udgives ikke (se `.vercelignore`).

## Grundtanken

Et oplæg har to dele, der hænger sammen:

1. **En generisk del om AI.** Hvad AI kan i dag, vist med noget kunden kan genkende, ikke med slides om AI i almindelighed.
2. **En konkret del bygget på kundens egne data.** Det er her, værdien er. Kunden ser sine egne tal, sit eget spørgsmål, og at det kan lade sig gøre.

AI er værktøjet, ikke emnet. Udgangspunktet er altid kundens reelle behov.

## Forløbet i fem trin

### 1. Indledende samtale
Find ud af, hvad kunden faktisk vil, før der tales om AI.
- Hvem skal oplægget eller materialet bruges over for? (bestyrelse, ledelse, medarbejdere)
- Hvilken beslutning eller samtale skal det understøtte?
- Hvilke spørgsmål stiller de sig selv igen og igen, som de ikke har et godt svar på?
- Hvilke data har de allerede, og hvor ligger de? (regneark, rapporter, systemer)
- Hvad må ikke vises? (enkeltpersoner, enkelte afdelinger eller skoler, fortrolige tal)
- Hvornår er deadline, og hvad skal der ligge den dag?

### 2. Version 0.1 på offentlige tal
Byg hurtigt et første udkast kun fra offentlige kilder, før kundens egne data er kommet. Hos landbrugsskolerne tog det omkring fem minutter ("Hvad Claude kunne finde frem på nettet på 5 min").
- Viser, hvad AI kan, med kundens eget emne. Det er den generiske del af oplægget.
- Gør det tydeligt, hvad offentlige tal ikke kan svare på, og hvorfor kundens egne data er nødvendige.
- Alle kilder står på siden.

### 3. Kundens egne data
Bed kunden om det rigtige datasæt. Hos landbrugsskolerne sendte Christian sektorens egne elevtal.
- Arbejd med de data, de har, i den form de har dem. Rens og saml, men skriv ned hvad der er lagt sammen.
- Vis kun det niveau, kunden har sagt ja til (hos landbrugsskolerne: hele sektoren, ingen tal for den enkelte skole).
- Skriv brud i data direkte på siden (fx at man fra 2015 talte fremmødte i stedet for tilmeldte).

### 4. Byg materialet
- Overskrifterne siger fundet, ikke emnet: "EUX fylder mere", "Planter frem, husdyr tilbage", ikke "EUX-andel".
- Hver visning har én kort forklaring af, hvad man ser.
- Medtag et afsnit om det, vi ikke ved endnu. Det giver tillid og peger på næste skridt.
- Kundens egne farver og sprog. Stillworks stil bruges ikke på kundematerialet.
- Tjek alle tal i hånden mod kilden, før kunden ser dem. AI laver det tunge arbejde, Anders står inde for resultatet.

### 5. Oplæg og aflevering
- Oplægget følger rækkefølgen: kundens spørgsmål, version 0.1 (hvad AI fandt på fem minutter), den rigtige version (hvad deres egne data viser), det vi ikke ved, næste skridt.
- Materialet afleveres som en statisk side på en skjult adresse på stillwork.dk med `noindex`, så kunden kan åbne den igen. Den linkes ikke fra andre sider, og casen nævnes kun anonymt på `/consulting/`.
- Aftal, om kunden må nævnes ved navn, og hvornår.

## Tjekliste til en ny opgave
- [ ] Indledende samtale holdt, spørgsmålene ovenfor besvaret
- [ ] Version 0.1 på offentlige tal, med kilder
- [ ] Datasæt modtaget fra kunden, og det er aftalt hvad der må vises
- [ ] Materiale bygget, alle tal tjekket i hånden
- [ ] Afsnit om det, vi ikke ved
- [ ] Skjult side med `noindex` i `vercel.json`, tilføjet i CLAUDE.md
- [ ] Aftalt om casen må nævnes på `/consulting/`

## Erfaringer fra første forløb (gennemgået 21. december 2026)

Det, der virkede og skal gentages:
- **Kunden kom gennem netværket**, ikke gennem siden. Næste kunder kommer også derfra: reference og introduktioner er vigtigere end /consulting/.
- **Version 0.1 mod den rigtige version** var den stærkeste fortælling. Den er billig at lave og viser på én gang, hvad AI kan, og hvorfor kundens egne tal er nødvendige. Brug den som salgsværktøj.
- **"Det ved vi ikke endnu"** giver tillid og er det naturlige næste skridt. Hullerne i data er næste opgave.
- **Kunden fik noget at gøre selv** (gætte tallene, to og to, tirsdag kl. 10.15). Det er det, de husker.

Det, der kostede tid og skal undgås:
- **Den generiske AI-del var den største del af arbejdet** (over 30 slides, mange rettelser dagen før). Den skal være en fast skabelon, der kun tilpasses med kundens spørgsmål og eksempler.
- **Rettelser til sidste øjeblik.** Materialet låses to dage før oplægget. Derefter kun fejlrettelser.
- **Tekst, Anders ikke selv har skrevet**, blev ikke brugt (talenoterne). Claude laver dataarbejdet og udkast. Fortællingen og ordene er Anders'.
- **Vurder ud fra det, kunden ser**, ikke fra noter eller filer ved siden af.
- **Data kom i kundens egen form** med brud og to opgørelser, der ikke passede sammen. Fremover aftales et fast regneark, som kunden udfylder hver gang. Med det og en opskrift kan kunden selv opdatere overblikket med AI, så Anders ikke ender med dataarbejde hvert kvartal.
- **Oplæg og workshops ligger i dagtimerne.** Med et fuldtidsjob er dagtimerne den knappeste ressource. Det første oplæg må gerne være fysisk (det er der, AI-delen sælges), resten foregår på video sidst på eftermiddagen. Højst ét første møde om måneden.
