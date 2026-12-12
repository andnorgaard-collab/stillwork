const WORLDS = [
  { id:"beads", chapter:1, scene:"beads", name:"Perlepladen", subtitle:"Små ord", icon:"🌈", color:"#f6b9dc", rounds:7, title:"Find de rigtige perler", story:"Skriv ordene, så Charlie og Ophelia kan gøre regnbuen færdig.", prompt:"SKRIV ORDET", reward:"Regnbueperlen", rewardIcon:"🌈", words:["leg","hop","sol","kat","is","ven","perle","søster","farve","glad","lilla","hjerte","mønster","armbånd","fantasi","sammen","hemmelig","smil"] },
  { id:"trampoline", chapter:1, scene:"trampoline", name:"Trampolinen", subtitle:"Længere ord", icon:"🚀", color:"#bde8ff", rounds:7, title:"Hop helt op til skyerne", story:"Hvert ord giver trampolinen mere fart. Kan I nå helt op til månen?", prompt:"SKRIV ORDET", reward:"Måneperlen", rewardIcon:"🌙", words:["trampolin","rumraket","måneskin","stjernestøv","flyvende","springbræt","baglæns","lufttur","astronaut","hemmelighed","superkraft","eventyr","kolbøtte","tyngdekraft","verdensrekord"] },
  { id:"swim", chapter:1, scene:"swim", name:"Svømmehallen", subtitle:"Små sætninger", icon:"🏊‍♀️", color:"#aeece3", rounds:8, title:"Svøm gennem ord-bølgerne", story:"Banen er fuld af ord. Hjælp Charlie med at svømme sikkert til den anden ende.", prompt:"SKRIV SÆTNINGEN", reward:"Havperlen", rewardIcon:"🐚", words:["Charlie svømmer hurtigt","Vandet glimter blåt","Ophelia hepper højt","Vi dykker sammen","Plask i den store bølge","Brillerne sidder helt rigtigt","Nu vender vi ved kanten","Jeg kan svømme langt","Mine fødder sparker i vandet","Vi tæller banerne sammen","Det kilder under tæerne","Charlie finder den røde bold"] },
  { id:"handstand", chapter:1, scene:"handstand", name:"Håndstand", subtitle:"Store bogstaver og tegn", icon:"🤸🏽‍♀️", color:"#ffe29d", rounds:8, title:"Vend verden på hovedet", story:"Her tæller store bogstaver og tegn. Hold balancen hele vejen!", prompt:"SKRIV PRÆCIST", reward:"Balanceperlen", rewardIcon:"⭐", words:["Se, jeg står på hænder!","Charlie tæller: En, to, tre.","Ophelia råber: Igen!","Kan du holde balancen?","Ja, vi gjorde det!","Pas på blomsterne.","Hvem kan stå længst?","Klar, parat, håndstand!","Mine ben peger mod himlen.","Wow, det var højt!","Prøv én gang til."] },
  { id:"sisters", chapter:1, scene:"sisters", name:"Søstermissionen", subtitle:"Den første skat", icon:"👭", color:"#d8c4ff", rounds:8, title:"Find den hemmelige søsterskat", story:"Brug alt det, du har lært, og før jer begge helt frem til skatten.", prompt:"SKRIV HISTORIEN", reward:"Søsterperlen", rewardIcon:"💜", words:["Charlie og Ophelia finder et kort.","Stien går gennem den vilde have.","Under trampolinen ligger en lille nøgle.","Nøglen åbner den lilla skattekiste!","Inde i den ligger to skinnende søsterperler.","Det bedste eventyr er det, vi deler.","Pludselig hører de en mærkelig lyd.","Mon ikke der er gemt en ledetråd mere?","Søstrene griner og løber videre."] },
  { id:"market", chapter:2, scene:"beads", name:"Loppemarkedet", subtitle:"Tal og priser", icon:"🛍️", color:"#ffd1b8", rounds:9, title:"Åbn søstrenes lille butik", story:"Sæt skilte på alle skattene. Nu skal både bogstaver, tal og tegn sidde rigtigt.", prompt:"SKRIV SKILTET", reward:"Købmandsperlen", rewardIcon:"🪙", words:["En lille bil koster 8 kr.","Den røde kjole koster 10 kr.","2 kroner for en fin krone!","Åbent fra kl. 10 til 14.","Charlie sælger 3 perleplader.","Ophelia finder 12 små dyr.","Dagens tilbud: 5 kr.","Vi har tjent 24 kroner!","Skal den koste 6 eller 7 kr.?","Tak for handlen!","Bord nummer 2 er næsten tomt.","Der er 4 kunder i kø."] },
  { id:"dinosaur", chapter:2, scene:"sisters", name:"Dinosaurjagten", subtitle:"Svære ord", icon:"🦖", color:"#bfe0a8", rounds:9, title:"Følg sporene gennem junglen", story:"En kæmpestor dinosaur har gemt næste perle. De lange ord viser vejen.", prompt:"SKRIV SPORORDET", reward:"Dinosaurperlen", rewardIcon:"🦕", words:["dinosaurmuseum","tyrannosaurus","forhistorisk","kæmpemæssig","palæontolog","fodaftryk","bregneskov","vulkanudbrud","forstening","hemmelighedsfuld","eventyrtaske","undersøgelse","dinosaurunge","kæmpetænder","junglesti"] },
  { id:"ferry", chapter:2, scene:"swim", name:"Færgeturen", subtitle:"Tal, tid og komma", icon:"⛴️", color:"#b9dcff", rounds:9, title:"Sejl over det glitrende vand", story:"Færgen sejler snart. Tast billetter, tider og beskeder, så alle kommer med.", prompt:"SKRIV BESKEDEN", reward:"Færgeperlen", rewardIcon:"⚓", words:["Færgen sejler kl. 09.15.","Vi skal være klar om 5 minutter.","Bilen holder i række nummer 3.","Husk vand, frugt og solcreme.","Der er 18 biler på dækket.","Se, en måge flyver over os!","På øen bor der 42 mennesker.","Billetten gælder for 2 børn.","Vandet er roligt, men vinden er stærk.","Er vi fremme kl. 10.30?","Charlie står ved det gule rækværk.","Ophelia vinker til den lille båd."] },
  { id:"lake", chapter:2, scene:"sisters", name:"Søens mysterium", subtitle:"Spørgsmål og svar", icon:"🔎", color:"#c6eddd", rounds:10, title:"Løs gåden ved den stille sø", story:"Nogen har efterladt spor i græsset. Hvert præcist svar bringer jer tættere på løsningen.", prompt:"SKRIV PRÆCIST", reward:"Detektivperlen", rewardIcon:"🔍", words:["Hvem har sat små fodspor i mudderet?","Måske var det en ræv.","Nej, sporene er alt for runde!","Charlie spørger: Hvor fører de hen?","Ophelia svarer: Ned til vandet.","Ved sivene ligger en blå fjer.","Kan den mon komme fra en and?","Pludselig bevæger græsset sig.","Det var bare en meget nysgerrig frø!","Mysteriet er løst, og solen skinner igen.","Søstrene skriver alle sporene ned."] },
  { id:"acrobat", chapter:3, scene:"handstand", name:"Akrobatshowet", subtitle:"Lange sætninger", icon:"🎪", color:"#f7c5d6", rounds:10, title:"Gør banen klar til det store show", story:"Publikum venter. Skriv de lange sætninger roligt og præcist, så forestillingen kan begynde.", prompt:"SKRIV HELE SÆTNINGEN", reward:"Cirkusperlen", rewardIcon:"🎪", words:["Charlie tager en dyb indånding og løfter benene højt.","Ophelia klapper, mens publikum tæller til ti.","Først kommer et hop, så en drejning og til sidst en kolbøtte.","De farvede lamper får hele teltet til at glimte.","Kan Charlie lande sikkert på den bløde, blå måtte?","Ja, hun lander perfekt og bukker for publikum!","Nu balancerer begge søstre på den lange line.","Musikken spiller hurtigere, men de holder rytmen.","Efter showet deler de popcorn med alle deres venner.","Det kræver både mod, øvelse og en god søster."] },
  { id:"story", chapter:3, scene:"sisters", name:"Historieværkstedet", subtitle:"Komma og fortælling", icon:"📚", color:"#e2d1ff", rounds:10, title:"Skriv en helt ny søsterhistorie", story:"Hver sætning bliver til en side i bogen. Husk mellemrum, kommaer og punktummer.", prompt:"SKRIV NÆSTE SIDE", reward:"Forfatterperlen", rewardIcon:"📖", words:["En tidlig morgen fandt Charlie et brev under sin pude.","På brevet stod der: Til de modigste søstre i verden.","Ophelia pakkede en lommelygte, to æbler og et kort.","De listede ud i haven, mens resten af byen sov.","Bag det gamle æbletræ opdagede de en bitte dør.","Døren knirkede, da Charlie forsigtigt skubbede den op.","Indenfor ventede en tunnel med tusind lysende perler.","Hvis de fulgte den blå sti, ville de finde en overraskelse.","For enden stod en kiste, men den havde ingen lås.","Kisten åbnede sig, da søstrene sagde deres hemmelige kode.","Deres største skat var endnu et eventyr sammen."] },
  { id:"master", chapter:3, scene:"trampoline", name:"Tastemesteren", subtitle:"Den store udfordring", icon:"🏆", color:"#ffe58f", rounds:12, title:"Tænd alle stjernerne på himlen", story:"Her blandes ord, tal, store bogstaver og tegn. Tag dig god tid og vis, hvor meget du har lært.", prompt:"MESTERTEKST", reward:"Mesterperlen", rewardIcon:"🏆", goalWpm:11, words:["Mission 12 begynder nu!","Charlie siger: Vi klarer det sammen.","Klokken 16.45 starter det store stjerneshow.","Ophelia har samlet 7 gule, 9 blå og 11 lilla perler.","Kan en trampolin mon hoppe helt op til Månen?","Først svømmer vi 25 meter, og bagefter holder vi pause.","På skiltet står der: Kun for modige søstre!","Vinden suser, stjernerne blinker, og eventyret fortsætter.","Husk: Store bogstaver skal stå på de rigtige steder.","De finder kode nummer 314 under den gamle bænk.","Er det en hemmelig nøgle, eller er det bare en ske?","Charlie griner så højt, at Ophelia også må grine.","Efter 3 forsøg står hun på hænder i 12 sekunder.","Søsterholdet giver aldrig op, når noget er svært.","Den sidste stjerne lyser kun for en ægte tastemester!"] },
  { id:"nightmuseum", chapter:4, scene:"sisters", name:"Nat på museet", subtitle:"Et eventyr i 12 dele", icon:"🏛️", color:"#c9d0f4", rounds:12, sequential:true, goalWpm:11, title:"Da dinosauren vågnede", story:"Museet er lukket, men en klokke ringer inde fra den mørke sal. Skriv historien i den rigtige rækkefølge.", prompt:"NÆSTE DEL AF HISTORIEN", reward:"Museumsperlen", rewardIcon:"🏛️", words:["Klokken var 20.07, da dørene lukkede bag søstrene.","Charlie tændte lommelygten, og Ophelia tog hendes hånd.","Fra dinosaursalen lød der pludselig tre tunge bump.","På gulvet lå et skilt: Rør ikke den røde knap!","Selvfølgelig blinkede den røde knap lige ved siden af dem.","Ophelia hviskede: Tror du, at dinosauren kan høre os?","Et kæmpestort skelet drejede langsomt hovedet mod pigerne.","Det ville ikke spise dem; det manglede bare sin gyldne tand.","Tanden lå i rum 14 mellem en hjelm og et gammelt sværd.","Charlie satte tanden på plads med et forsigtigt klik.","Skelettet bukkede og viste dem en hemmelig udgang.","Udenfor grinede de: Det fortæller vi aldrig de voksne!"] },
  { id:"treehouse", chapter:4, scene:"beads", name:"Trætop-klubben", subtitle:"Koder, bindestreg og kolon", icon:"🌳", color:"#bee2b7", rounds:12, sequential:true, goalWpm:12, title:"Byg et hemmeligt hovedkvarter", story:"En mystisk kasse hænger højt i æbletræet. Kun præcise beskeder kan åbne den.", prompt:"SKRIV KLUBBENS BESKED", reward:"Trætopperlen", rewardIcon:"🍏", words:["Plan A: Find fire brædder og et langt reb.","Ophelia tegner et skilt med ordene: Kun for søstre!","Charlie måler stigen til 2 meter og 30 centimeter.","På den øverste gren sidder en sort-hvid skade.","Fuglen har stjålet kode-kortet fra værktøjskassen.","Kode 1 er 48, men kode 2 mangler stadig.","Under en løs planke finder de tallet 731.","De taster 48-731 på den lille, grønne lås.","Klik! Kassen åbner sig med et blåt lys.","Indeni ligger et flag, to walkie-talkier og en bog.","Klubbens regel nummer 1: Alle idéer må prøves.","Fra trætoppen kan de se hele deres næste eventyr."] },
  { id:"cake", chapter:4, scene:"beads", name:"Kagekuppet", subtitle:"Mål, tal og punktummer", icon:"🧁", color:"#f8c9dc", rounds:12, goalWpm:12, title:"Red den skøre bagekonkurrence", story:"Køkkenuret tikker, og opskriften er blevet blandet rundt. Skriv skiltene, så søstrene når det i tide.", prompt:"SKRIV OPSKRIFTEN", reward:"Kageperlen", rewardIcon:"🧁", words:["Tænd ovnen på 180 grader.","Pisk 2 æg med 125 gram sukker.","Tilsæt 75 gram smør og 1 deciliter mælk.","Skålen er næsten fuld, så rør langsomt!","Kagen skal bage fra kl. 15.20 til kl. 15.47.","Ophelia finder 16 jordbær og 8 blåbær.","Charlie skriver: Smag først, pynt bagefter.","Ups! Der kom salt i den forkerte skål.","De begynder igen med præcis 200 gram mel.","Nu dufter hele køkkenet af vanilje og citron.","Dommeren spørger: Hvem har lavet den flotte stjernekage?","Søstrene svarer samtidig: Det har vi!"] },
  { id:"weather", chapter:5, scene:"trampoline", name:"Stormstationen", subtitle:"Lange sammensatte ord", icon:"🌩️", color:"#b9d6e8", rounds:13, goalWpm:13, title:"Send vejrmeldingen før stormen", story:"En storm nærmer sig byen. Charlie og Ophelia skal reparere vejrstationen og advare alle i tide.", prompt:"SEND VEJRMELDINGEN", reward:"Stormperlen", rewardIcon:"⚡", words:["Vejrudsigten lover kraftige vindstød fra nordvest.","Regnmåleren viser 24 millimeter siden midnat.","Charlie kontrollerer temperaturmåleren én gang til.","Ophelia opdager en løs forbindelse i antennekablet.","På computerskærmen blinker en gul advarselstrekant.","Besked til alle: Husk regntøj, gummistøvler og paraply!","Vindhastigheden stiger fra 12 til 19 meter i sekundet.","Søstrene spænder trampolinen fast med fire stærke reb.","Pludselig forsvinder strømmen i hele vejrstationen.","Nødgeneratoren starter efter præcis 7 sekunder.","Nu kan de sende stormvarslet til hele byen.","Da regnen rammer ruden, er alle kommet sikkert indenfor.","Missionen lykkedes, fordi de holdt hovedet koldt."] },
  { id:"underwater", chapter:5, scene:"swim", name:"Byen under vandet", subtitle:"Fortælling med svære tegn", icon:"🐙", color:"#9fe0de", rounds:13, sequential:true, goalWpm:13, title:"Dyk ned til den forsvundne by", story:"På bunden af svømmehallen åbner en hemmelig dør. Bag den venter en hel by under vandet.", prompt:"SKRIV DYKKERLOGGEN", reward:"Dybvandsperlen", rewardIcon:"🐙", words:["Dykkerlog, dag 1: Vi fandt en dør under bassinet.","Bag døren begyndte en tunnel, der lyste turkisgrønt.","Charlie svømmede forrest; Ophelia fulgte lige bagved.","Et skilt sagde: Velkommen til Bobleby - husk at trække vejret!","Hvordan kunne de trække vejret under vandet?","En venlig blæksprutte gav dem hver en magisk luftboble.","På byens torv ventede 63 bekymrede havdyr.","Den store boblemaskine var stoppet kl. 08.32.","Charlie fandt fejlen: Et tandhjul sad helt skævt.","Ophelia talte: Tre, to, en - start!","Maskinen brummede, og tusind bobler steg mod overfladen.","Borgmesteren gav dem byens fineste muslingemedalje.","Tilbage i hallen var der kun gået 4 minutter."] },
  { id:"newspaper", chapter:5, scene:"sisters", name:"Søster-Avisen", subtitle:"Citater og spørgsmål", icon:"📰", color:"#f5dfad", rounds:13, goalWpm:14, title:"Find sandheden om den flyvende cykel", story:"Nogen har set en cykel flyve over mosen. Søstrene starter en avis og undersøger sagen.", prompt:"SKRIV AVISENS LINJE", reward:"Reporterperlen", rewardIcon:"📰", words:["EKSTRA! En flyvende cykel er set over mosen.","Vidne nummer 1 siger: Den havde vinger som en ørn.","Men kan en almindelig cykel virkelig flyve?","Charlie interviewer en mand med en meget våd hund.","Han fortæller: Jeg så den kl. 07.05 ved den gamle bro.","Ophelia noterer hvert eneste ord i sin grønne bog.","Ved broen finder de et tyndt, sølvfarvet kabel.","Kablet fører hen til et højt træ bag legepladsen.","Der sidder cyklen - men den har slet ingen vinger!","En drage har viklet sin snor rundt om styret.","Avisens overskrift bliver: Mysteriet er landet igen.","Under billedet skriver de: Ingen kom til skade.","Søster-Avisen udkommer i præcis 25 eksemplarer."] },
  { id:"timeportal", chapter:5, scene:"handstand", name:"Tidsportalen", subtitle:"Tempo og fuld præcision", icon:"⏳", color:"#d6c5f2", rounds:14, sequential:true, goalWpm:14, title:"Hop gennem tiden før portalen lukker", story:"Et håndstandsforsøg vender uret baglæns. Nu skal søstrene skrive sig hjem gennem fire forskellige tider.", prompt:"TAST TIDSKODEN", reward:"Tidsperlen", rewardIcon:"⏳", words:["År 2126: En robot afleverer et brev til Charlie.","Brevet siger: Find år 1937, før sandet løber ud.","Portalen åbner om 10 sekunder - klar, parat, hop!","År 1937: Huset er nyt, og haven er helt tom.","Ophelia gemmer en lille stjerne under gulvbræt nummer 6.","Et nyt lys viser dem vejen til år 1888.","Her kører hestevogne gennem de brostensbelagte gader.","De må finde den blå dør inden kl. 12.00.","Bag døren står et ur med 9 visere og 31 tal.","Charlie drejer den mindste viser mod nord-nordøst.","Bum! Nu lander de midt i deres egen have.","Men kalenderen viser tirsdag den 32. august.","Ophelia opdager fejlen: Koden mangler et punktum.","De taster 16.08.2026, og tiden falder på plads igen."] },
  { id:"moon", chapter:5, scene:"trampoline", name:"Månebasen", subtitle:"Meget lange sætninger", icon:"🌕", color:"#c6d0f2", rounds:14, goalWpm:15, title:"Start den hemmelige søsterraket", story:"Trampolinen har gemt en raketmotor. Månebasen kalder, men kun lange og præcise beskeder kan holde kursen.", prompt:"SKRIV RUMLOGGEN", reward:"Månebaseperlen", rewardIcon:"🌕", words:["Rumlog 01: Raketten starter fra trampolinen kl. 21.14.","Charlie er kaptajn, mens Ophelia passer det blinkende kontrolpanel.","De flyver 384.400 kilometer gennem et hav af klare stjerner.","Halvvejs begynder motor nummer 2 pludselig at hoste og blinke.","På skærmen står der: Tryk ikke på den lilla knap under turbulens!","Ophelia finder håndbogen, men side 17 er skrevet på hovedet.","Charlie står på hænder og læser: Drej ventilen mod venstre.","Motoren summer igen, og raketten fortsætter mod Månens bagside.","I det grå månestøv opdager de fodspor, som ikke er deres egne.","Sporene ender ved en bitte kiosk med skiltet: IS - ALTID ÅBENT.","Kioskejeren er en grøn robot, der kun forstår perfekte sætninger.","De bestiller 2 jordbæris, 1 raketis og 4 servietter.","Før hjemturen planter de et flag med et stort C og et lille O.","Raketten lander blødt, lige før far kalder dem ind til aftensmad."] },
  { id:"finale", chapter:5, scene:"sisters", name:"Stjernekompasset", subtitle:"Det største søstereventyr", icon:"🧭", color:"#ffcf8f", rounds:15, sequential:true, goalWpm:15, title:"Find hjertet i Søsterstjernerne", story:"Alle perlerne danner et kompas, der peger mod en sidste hemmelighed. Her skal alt, Charlie har lært, bruges.", prompt:"SKRIV DEN SIDSTE FORTÆLLING", reward:"Stjernekompasset", rewardIcon:"🧭", words:["De 19 perler løfter sig og danner et lysende kompas.","Nålen peger først mod nord, så mod haven og til sidst mod himlen.","En stemme hvisker: Kun det stærkeste søsterhold kan finde hjertet.","Charlie pakker kortet, mens Ophelia tæller alle deres ledetråde.","Ledetråd 1 lyder: Find stedet, hvor I hoppede højere end skyerne.","Under trampolinen åbner en trappe med præcis 99 trin.","Forneden venter en sølvfarvet båd på en underjordisk sø.","De sejler gennem mørket, men perlerne lyser vejen frem.","På en ø står tre døre: én rød, én blå og én uden farve.","Over dørene står der: Den modigste vælger ikke altid den største.","Ophelia vælger den lille dør, og Charlie drejer forsigtigt håndtaget.","Bag døren findes ingen skattekiste, kun et spejl og et brev.","I brevet står: Eventyrets hjerte er alt det, I tør gøre sammen.","Søstrene ser på hinanden, smiler og ved, at svaret er rigtigt.","Kompasset lyser: EVENTYRET ER ALDRIG HELT SLUT!"] },
  { id:"endless", chapter:6, scene:"sisters", name:"Stjernejagten", subtitle:"Ny svær blanding hver gang", icon:"✨", color:"#c9c5ff", rounds:14, repeatable:true, goalWpm:14, title:"Fortsæt så længe du har lyst", story:"Stjernehimlen laver en ny blanding af de sværeste udfordringer hver gang. Denne bane kan aldrig blive helt færdig.", prompt:"DAGENS BLANDING", reward:"Stjerneperlen", rewardIcon:"✨", words:[] }
];

const CHAPTERS = { 1:["KAPITEL 1","De kendte eventyr"], 2:["KAPITEL 2","Nye steder og nye taster"], 3:["KAPITEL 3","Charlies mesterskole"], 4:["KAPITEL 4","Mysterier efter mørkets frembrud"], 5:["KAPITEL 5","De store søstermissioner"], 6:["BONUSBANE","Eventyret fortsætter for altid"] };

const STORAGE_KEY = "sisterStarsProgress";
const DEFAULT_STATE = { level:1, stars:0, unlocked:1, completed:[], badges:[], rounds:0, totalCorrect:0, totalErrors:0, weakLetters:{}, lastPlayed:null, streak:0, bestStreak:0, playDays:[], sound:true, bestWpm:0, worldBests:{}, records:{ combo:0, perfect:0 }, masters:[] };
const COMBO_TIERS = [
  { at:10, icon:"⭐", text:"10 i træk!" },
  { at:25, icon:"🔥", text:"Varme fingre!" },
  { at:50, icon:"🔥", text:"Ildfingre! 50 i træk" },
  { at:100, icon:"🌠", text:"Stjerneregn! 100 i træk" },
  { at:150, icon:"🚀", text:"Raketfingre! 150 i træk" },
  { at:200, icon:"🏆", text:"Legendarisk! 200 i træk" },
  { at:300, icon:"👑", text:"Tastedronning! 300 i træk" }
];
const STREAK_GOALS = [2, 3, 5, 7, 10, 14, 21, 30, 50, 75, 100, 150, 200, 365];
const WEEKDAYS = ["S","M","T","O","T","F","L"];
let state = loadState();
let session = null;
let audioContext = null;
let timerId = null;
let hypeTimer = null;

const $ = selector => document.querySelector(selector);
const els = {
  home:$("#homeView"), game:$("#gameView"), grid:$("#missionGrid"), level:$("#levelValue"), stars:$("#starsValue"), streak:$("#streakValue"), streakPill:$("#streakPill"), shelf:$("#badgeShelf"), continue:$("#continueButton"), overall:$("#overallProgressBar"), overallText:$("#missionProgressText"), input:$("#typingInput"), target:$("#targetText"), typed:$("#typedDisplay"), typeBox:$("#typeBox"), keyboard:$("#keyboardHelp"), progress:$("#roundProgressBar"), progressText:$("#roundProgressText"), roundStars:$("#roundStars"), worldChip:$("#worldChip"), storyTitle:$("#storyTitle"), storyText:$("#storyText"), promptKind:$("#promptKind"), scene:$("#sceneStage"), sceneAction:$("#sceneAction"), combo:$("#comboLabel"), encouragement:$("#encouragement"), result:$("#resultModal"), grownup:$("#grownupModal"), toast:$("#toast"), hype:$("#hype"), race:$("#race"), raceMe:$("#raceMe"), raceGhost:$("#raceGhost"), raceText:$("#raceText"), recordList:$("#recordList"), confetti:$("#confetti")
};

function loadState() { try { return { ...DEFAULT_STATE, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) }; } catch { return { ...DEFAULT_STATE }; } }
function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} }
function normalizeState() {
  state.completed = Array.isArray(state.completed) ? state.completed : [];
  state.badges = Array.isArray(state.badges) ? state.badges : [];
  state.playDays = Array.isArray(state.playDays) ? state.playDays.slice(-90) : [];
  state.masters = Array.isArray(state.masters) ? state.masters : [];
  state.records = { combo:0, perfect:0, ...(state.records || {}) };
  state.worldBests ||= {};
  state.bestWpm ||= 0;
  state.bestStreak = Math.max(state.bestStreak || 0, state.streak || 0);
  state.unlocked = Math.max(1, state.unlocked || 1, Math.min(WORLDS.length, state.completed.length + 1));
  if (state.completed.includes("finale")) state.unlocked = WORLDS.length;
  saveState();
}

/* Dage regnes i lokal tid, så en runde kl. 00.30 tæller på den rigtige dag. */
function dayKey(date = new Date()) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`; }
function daysBetween(a, b) { return Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 86400000); }
function liveStreak() { if (!state.lastPlayed) return 0; return daysBetween(state.lastPlayed, dayKey()) <= 1 ? state.streak : 0; }
function playedToday() { return state.lastPlayed === dayKey(); }
function registerPlayDay() {
  const today = dayKey();
  if (state.lastPlayed === today) return { started:false };
  const before = state.bestStreak;
  if (!state.lastPlayed || daysBetween(state.lastPlayed, today) !== 1) state.streak = 1; else state.streak += 1;
  state.lastPlayed = today;
  if (!state.playDays.includes(today)) state.playDays.push(today);
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  return { started:true, newBest:state.streak > 1 && state.streak > before, milestone:STREAK_GOALS.includes(state.streak) };
}
function dayWord(n) { return n === 1 ? "dag" : "dage"; }

function renderHome() {
  normalizeState();
  const live = liveStreak();
  els.level.textContent = state.level;
  els.stars.textContent = state.stars;
  els.streak.textContent = live;
  els.streakPill.classList.toggle("cold", !playedToday());
  els.grid.innerHTML = Object.keys(CHAPTERS).map(chapter => {
    const [kicker, title] = CHAPTERS[chapter];
    const cards = WORLDS.map((world, index) => ({ world, index })).filter(item => String(item.world.chapter) === chapter).map(({ world, index }) => {
      const locked = index >= state.unlocked;
      const done = state.completed.includes(world.id);
      const best = state.worldBests[world.id];
      const master = state.masters.includes(world.id);
      const challenge = world.goalWpm ? `<span class="challenge-goal">Mål: ${world.goalWpm} ord/min</span>` : "";
      const bestLine = best ? `<em>Rekord: ${best.accuracy}% · ${best.fastest || best.wpm} ord/min</em>` : "";
      return `<button class="mission-card ${locked ? "locked" : ""} ${world.repeatable ? "repeatable" : ""}" data-index="${index}" ${locked ? "aria-disabled='true'" : ""} style="--card-bg:${world.color}"><div class="mission-art"><img src="assets/missions/${world.id}.webp" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:'${world.icon}'}))">${locked ? '<i class="mission-lock">🔒</i>' : ""}${master ? '<i class="mission-master" title="Mestermærke">🏅</i>' : ""}</div><div class="mission-copy"><small>${world.repeatable ? "BONUSBANE" : `MISSION ${index + 1}`}</small><h3>${world.name}</h3><p>${world.subtitle}</p>${challenge}${bestLine}</div>${done && !world.repeatable ? '<i class="mission-done">✓</i>' : ""}</button>`;
    }).join("");
    return `<section class="mission-chapter"><div class="chapter-heading"><span>${kicker}</span><h3>${title}</h3></div><div class="chapter-cards">${cards}</div></section>`;
  }).join("");
  const opened = Math.min(state.unlocked, WORLDS.length);
  els.overallText.textContent = `${opened} af ${WORLDS.length} åbnet`;
  els.overall.style.width = `${opened / WORLDS.length * 100}%`;
  els.shelf.innerHTML = WORLDS.filter(world => !world.repeatable).map(world => { const found = state.badges.includes(world.id); return `<div class="badge ${found ? "" : "empty"}" title="${found ? world.reward : "Ikke fundet endnu"}">${found ? world.rewardIcon : "?"}</div>`; }).join("");
  const next = Math.min(state.completed.length, WORLDS.length - 1);
  const allDone = state.completed.includes("finale");
  $("#heroMessage").textContent = allDone ? "Stjernekompasset er fundet! Stjernejagten laver en ny, svær udfordring hver gang." : state.rounds ? `Ophelia er klar. Næste stop er ${WORLDS[next].name.toLowerCase()}!` : "Ophelia har fundet en hemmelig sti. Kun ord kan få jer videre!";
  els.continue.querySelector("span").textContent = allDone ? "Start en ny stjernejagt" : "Fortsæt eventyret";
  renderStreakCard(live);
  renderRecordBook();
  updateAdultView();
}

function renderStreakCard(live) {
  const today = dayKey();
  const card = $("#streakCard");
  card.classList.toggle("lit", playedToday());
  card.classList.toggle("cold", !live);
  $("#streakBig").textContent = live;
  $("#streakUnit").textContent = `${dayWord(live)} i træk`;
  $("#bestStreakValue").textContent = state.bestStreak;
  const goal = STREAK_GOALS.find(n => n > live);
  let message;
  if (playedToday()) message = live > 1 ? `Ilden brænder! Kom igen i morgen, så bliver det ${live + 1} dage i træk.` : "Ilden er tændt! Kom igen i morgen, så bliver det 2 dage i træk.";
  else if (live > 0) message = `Du har ${live} ${dayWord(live)} i træk. Spil én mission i dag, så går ilden ikke ud!`;
  else if (state.rounds) message = "Ilden er gået ud. Spil én mission i dag og tænd den igen!";
  else message = "Spil én mission om dagen og se ilden vokse.";
  $("#streakMessage").textContent = message;
  $("#streakGoal").textContent = goal ? `Næste flammemål: ${goal} dage` : "Du har nået alle flammemål!";
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(); date.setDate(date.getDate() - i);
    const key = dayKey(date);
    const played = state.playDays.includes(key);
    days.push(`<div class="week-day ${played ? "played" : ""} ${key === today ? "today" : ""}"><span>${played ? "🔥" : ""}</span><small>${key === today ? "I dag" : WEEKDAYS[date.getDay()]}</small></div>`);
  }
  $("#weekStrip").innerHTML = days.join("");
}

function renderRecordBook() {
  const masterable = WORLDS.filter(world => !world.repeatable).length;
  const tiles = [
    ["🔥", "Flest dage i træk", state.bestStreak, dayWord(state.bestStreak)],
    ["⚡", "Længste serie", state.records.combo, "taster i træk"],
    ["🚀", "Hurtigste fart", state.bestWpm, "ord/min"],
    ["✨", "Fejlfri sætninger", state.records.perfect, "i træk"],
    ["🏅", "Mestermærker", `${state.masters.length}`, `af ${masterable}`],
    ["⌨️", "Rigtige taster", state.totalCorrect.toLocaleString("da-DK"), "i alt"]
  ];
  $("#recordGrid").innerHTML = tiles.map(([icon, label, value, unit]) => `<div class="record-tile"><span>${icon}</span><small>${label}</small><strong>${value || 0}</strong><em>${unit}</em></div>`).join("");
}

function selectPrompts(world) {
  const source = world.repeatable ? WORLDS.filter(item => item.id !== "endless").flatMap(item => item.words).filter(text => text.length >= 42) : world.words;
  if (world.sequential) return source.slice(0, world.rounds);
  let pool = [...source];
  const weak = Object.entries(state.weakLetters).sort((a,b) => b[1] - a[1]).slice(0,4).map(([letter]) => letter);
  const score = text => weak.reduce((sum, letter) => sum + (text.toLowerCase().includes(letter) ? 2 : 0), 0) + Math.random();
  pool.sort((a,b) => score(b) - score(a));
  const chosen = [];
  while (chosen.length < world.rounds) {
    if (!pool.length) pool = [...source].sort(() => Math.random() - .5);
    const candidate = pool.splice(Math.floor(Math.random() * Math.min(pool.length, 7)), 1)[0];
    if (candidate && !chosen.includes(candidate)) chosen.push(candidate);
  }
  return chosen;
}

function startGame(index) {
  if (index >= state.unlocked) { showToast("Den mission er ikke åben endnu ✨"); return; }
  const world = WORLDS[index];
  const prompts = selectPrompts(world);
  const best = state.worldBests[world.id];
  session = {
    index, world, prompts, promptIndex:0, typed:"", correct:0, errors:0, stars:0, combo:0, bestCombo:0, started:Date.now(), locked:false,
    lineErrors:0, perfectRun:0, bestPerfect:0, doneChars:0, totalChars:prompts.join("").length,
    ghostWpm: best ? (best.fastest || best.wpm || 0) : 0,
    startRecords:{ combo:state.records.combo, perfect:state.records.perfect, bestWpm:state.bestWpm, world:best ? { ...best } : null },
    comboRecordShown:false, perfectRecordShown:false, ghostPassed:false
  };
  els.home.classList.remove("active");
  els.game.classList.add("active");
  els.worldChip.textContent = world.name.toUpperCase();
  els.storyTitle.textContent = world.title;
  els.storyText.textContent = world.story;
  els.promptKind.textContent = world.prompt;
  els.scene.dataset.world = world.scene;
  els.encouragement.innerHTML = `<span>💡</span><p>${session.ghostWpm ? `Din rekord her er ${session.ghostWpm} ord/min. Den gule stjerne løber i dit rekordtempo.` : "Start roligt. Farten kommer helt af sig selv."}</p>`;
  els.race.hidden = !session.ghostWpm;
  els.race.classList.remove("ahead");
  setupScene(world.scene);
  renderPrompt();
  clearInterval(timerId);
  timerId = setInterval(updateLiveStats, 400);
  window.scrollTo({ top:0 });
  setTimeout(() => els.input.focus(), 150);
}

const SPRITE = name => `assets/sprites/${name}.webp`;
const SCENES = {
  beads:{ bg:"bg-beads", html:() => `<img class="sprite c" data-pose="c-stand" data-cheer="c-cheer" src="${SPRITE("c-stand")}" alt=""><img class="sprite o" data-pose="o-stand" data-cheer="o-cheer" src="${SPRITE("o-stand")}" alt=""><div class="bead-grid">${Array(20).fill(0).map((_,i) => `<i class="bead" style="--bead:${["#ff725f","#ffc940","#22b8ae","#8e79e9"][i%4]}"></i>`).join("")}</div>` },
  trampoline:{ bg:"bg-trampoline", html:() => `<img class="sprite jumper" src="${SPRITE("c-jump")}" alt=""><img class="sprite o" data-pose="o-stand" data-cheer="o-cheer" src="${SPRITE("o-stand")}" alt="">` },
  swim:{ bg:"bg-swim", html:() => `<img class="sprite swimmer" src="${SPRITE("c-swim")}" alt=""><img class="sprite o" data-pose="o-stand" data-cheer="o-cheer" src="${SPRITE("o-stand")}" alt="">` },
  handstand:{ bg:"bg-handstand", html:() => `<img class="sprite o" data-pose="o-stand" data-cheer="o-cheer" src="${SPRITE("o-stand")}" alt=""><img class="sprite handstand" src="${SPRITE("c-hand")}" alt="">` },
  sisters:{ bg:"bg-sisters", html:() => `<img class="sprite walkers" src="${SPRITE("both-run")}" alt="">` }
};
["c-cheer","o-cheer"].forEach(name => { const img = new Image(); img.src = SPRITE(name); });

function setupScene(scene) {
  const def = SCENES[scene];
  els.scene.style.setProperty("--scene-bg", `url("assets/scenes/${def.bg}.webp")`);
  els.sceneAction.innerHTML = def.html() + '<div class="sparkles"></div>';
  setSceneProgress(0);
}

function setSceneProgress(ratio) {
  els.scene.style.setProperty("--p", ratio.toFixed(3));
}

function sparkleBurst() {
  const box = els.sceneAction.querySelector(".sparkles");
  if (!box) return;
  box.innerHTML = Array.from({ length:14 }, (_, i) => { const angle = (i / 14) * Math.PI * 2; const dist = 50 + Math.random() * 50; return `<i style="--x:${Math.cos(angle) * dist}px;--y:${Math.sin(angle) * dist - 20}px;--d:${(Math.random() * .15).toFixed(2)}s">${i % 3 ? "✦" : "★"}</i>`; }).join("");
}

function currentTarget() { return session.prompts[session.promptIndex]; }
function currentWpm() { const minutes = Math.max((Date.now() - session.started) / 60000, 1/60); return Math.round((session.correct / 5) / minutes); }
function comboTier(combo) { let tier = 0; COMBO_TIERS.forEach((t, i) => { if (combo >= t.at) tier = i + 1; }); return tier; }
function updateLiveStats() {
  if (!session) return;
  if (!session.locked) {
    const tier = comboTier(session.combo);
    els.combo.innerHTML = `${currentWpm()} ord/min · <b>${session.combo}</b> i træk${tier >= 2 ? " 🔥" : ""}`;
    els.combo.dataset.tier = Math.min(tier, 4);
  }
  updateRace();
}
function updateRace() {
  if (!session || !session.ghostWpm) return;
  const mine = Math.min(1, (session.doneChars + session.typed.length) / session.totalChars);
  const minutes = (Date.now() - session.started) / 60000;
  const ghost = Math.min(1, session.ghostWpm * 5 * minutes / session.totalChars);
  els.raceMe.style.left = `${mine * 100}%`;
  els.raceGhost.style.left = `${ghost * 100}%`;
  const ahead = mine >= ghost;
  els.race.classList.toggle("ahead", ahead);
  els.raceText.textContent = ghost >= 1 && !ahead ? "Rekordstjernen er i mål. Bare tag den med ro!" : ahead ? "Du er foran din rekord!" : "Rekordstjernen er lige foran dig";
  if (ahead && !session.ghostPassed && mine > .15) { session.ghostPassed = true; hype("🌟", "Du er foran din rekord!"); }
}
function escapeHtml(char) { return char.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/ /g,"&nbsp;"); }

function renderPrompt(errorIndex = -1) {
  const target = currentTarget();
  els.target.innerHTML = [...target].map((char,i) => `<span class="target-char ${i < session.typed.length ? "done" : i === session.typed.length ? "current" : ""} ${i === errorIndex ? "error" : ""}">${escapeHtml(char)}</span>`).join("");
  els.target.classList.toggle("long", target.length > 48);
  els.typed.textContent = session.typed || "Skriv her…";
  els.typed.classList.toggle("placeholder", !session.typed);
  els.progress.style.width = `${session.promptIndex / session.prompts.length * 100}%`;
  els.progressText.textContent = `${session.promptIndex + 1} / ${session.prompts.length}`;
  els.roundStars.textContent = session.stars;
  updateLiveStats();
  renderKeyboard(target[session.typed.length]);
}

function renderKeyboard(next) {
  if (!next) { els.keyboard.innerHTML = ""; return; }
  let keys = ["A","S","D","F","J","K","L","Æ"];
  const upper = next === next.toUpperCase() && next !== next.toLowerCase();
  if (upper) keys = ["⇧", ...keys.slice(0,6)];
  const normalized = next.toUpperCase();
  if (!keys.includes(normalized) && next !== " ") keys[3] = normalized;
  if (next === " ") keys = ["mellemrum"];
  els.keyboard.innerHTML = keys.map(key => `<span class="keycap ${(key === normalized || (key === "⇧" && upper) || (key === "mellemrum" && next === " ")) ? "next" : ""}">${key}</span>`).join("");
}

function hype(icon, text, kind = "") {
  clearTimeout(hypeTimer);
  els.hype.className = `hype ${kind}`;
  els.hype.innerHTML = `<span>${icon}</span><strong>${text}</strong>`;
  void els.hype.offsetWidth;
  els.hype.classList.add("show");
  hypeTimer = setTimeout(() => els.hype.classList.remove("show"), 1700);
}

function handleTyping(event) {
  if (!session || session.locked || !els.game.classList.contains("active")) return;
  if (event.key === "Tab" || event.metaKey || event.ctrlKey || event.altKey) return;
  const target = currentTarget();
  if (event.key === "Backspace") { event.preventDefault(); session.typed = session.typed.slice(0,-1); renderPrompt(); return; }
  if (event.key.length !== 1) return;
  event.preventDefault();
  const expected = target[session.typed.length];
  if (event.key === expected) {
    session.typed += event.key;
    session.correct += 1;
    session.combo += 1;
    session.bestCombo = Math.max(session.bestCombo, session.combo);
    if (session.combo % 8 === 0) session.stars += 1;
    playTone(560 + Math.min(session.combo,12) * 22, .045);
    checkComboMilestones();
    if (session.typed === target) completePrompt(); else renderPrompt();
  } else {
    session.errors += 1;
    session.lineErrors += 1;
    session.combo = 0;
    const letter = expected.toLowerCase();
    if (/^[a-zæøå]$/i.test(letter)) state.weakLetters[letter] = (state.weakLetters[letter] || 0) + 1;
    els.typeBox.classList.remove("wrong");
    void els.typeBox.offsetWidth;
    els.typeBox.classList.add("wrong");
    renderPrompt(session.typed.length);
    playTone(160,.08,"square");
  }
}

function checkComboMilestones() {
  const combo = session.combo;
  const previous = session.startRecords.combo;
  if (combo > state.records.combo) state.records.combo = combo;
  if (!session.comboRecordShown && previous >= 10 && combo === previous + 1) {
    session.comboRecordShown = true;
    hype("🏆", `Ny rekord! ${combo} i træk`, "gold");
    playFanfare();
    return;
  }
  const tierIndex = COMBO_TIERS.findIndex(t => t.at === combo);
  if (tierIndex >= 0) {
    const bonus = tierIndex + 1;
    session.stars += bonus;
    hype(COMBO_TIERS[tierIndex].icon, `${COMBO_TIERS[tierIndex].text} +${bonus} ★`, tierIndex >= 1 ? "hot" : "");
    playSuccess();
  }
}

function completePrompt() {
  session.locked = true;
  session.stars += 2;
  session.doneChars += currentTarget().length;
  const perfect = session.lineErrors === 0;
  session.perfectRun = perfect ? session.perfectRun + 1 : 0;
  session.bestPerfect = Math.max(session.bestPerfect, session.perfectRun);
  session.lineErrors = 0;
  els.progress.style.width = `${(session.promptIndex + 1) / session.prompts.length * 100}%`;
  animateScene();
  const messages = ["Sådan! Ophelia følger lige efter.","Yes! Den sad lige i skabet.","Stærke fingre, Charlie!","Søsterholdet rykker!","Ordene flyver ud af fingrene!","Præcist ramt, tastemester!"];
  let note = messages[session.promptIndex % messages.length];
  let icon = "✨";
  if (session.perfectRun >= 2) { note = `${session.perfectRun} fejlfri i træk! ${note}`; icon = "💎"; }
  els.encouragement.innerHTML = `<span>${icon}</span><p>${note}</p>`;
  if (session.perfectRun > state.records.perfect) {
    state.records.perfect = session.perfectRun;
    if (!session.perfectRecordShown && session.startRecords.perfect >= 2 && session.perfectRun === session.startRecords.perfect + 1) {
      session.perfectRecordShown = true;
      hype("💎", `Ny rekord! ${session.perfectRun} fejlfri i træk`, "gold");
      playFanfare();
    }
  } else if (perfect && session.perfectRun >= 3 && session.perfectRun % 3 === 0) {
    hype("💎", `${session.perfectRun} fejlfri sætninger i træk!`);
  }
  playSuccess();
  setTimeout(() => { if (!session) return; session.promptIndex += 1; session.typed = ""; session.locked = false; els.scene.classList.remove("celebrate"); if (session.promptIndex >= session.prompts.length) finishRound(); else renderPrompt(); }, 680);
}

function animateScene() {
  els.scene.classList.remove("celebrate");
  void els.scene.offsetWidth;
  els.scene.classList.add("celebrate");
  const ratio = (session.promptIndex + 1) / session.prompts.length;
  setSceneProgress(ratio);
  sparkleBurst();
  if (session.world.scene === "beads") els.sceneAction.querySelectorAll(".bead").forEach((bead,i) => bead.classList.toggle("filled", i < Math.ceil(ratio * 20)));
  els.sceneAction.querySelectorAll("[data-cheer]").forEach(img => { img.src = SPRITE(img.dataset.cheer); setTimeout(() => { img.src = SPRITE(img.dataset.pose); }, 650); });
}

function finishRound() {
  clearInterval(timerId);
  const world = session.world;
  const total = session.correct + session.errors;
  const accuracy = total ? Math.round(session.correct / total * 100) : 100;
  const wpm = currentWpm();
  const start = session.startRecords;
  session.stars += accuracy >= 97 ? 6 : accuracy >= 90 ? 4 : 2;
  const paceWon = !world.goalWpm || wpm >= world.goalWpm;
  const records = [];

  const day = registerPlayDay();
  if (day.started) {
    if (day.newBest) records.push(["🔥", `Ny dagsrekord: ${state.streak} dage i træk!`, "gold"]);
    else records.push(["🔥", state.streak > 1 ? `${state.streak} dage i træk. Ilden brænder!` : "Dagens ild er tændt!", ""]);
    if (day.milestone && state.streak > 1) session.stars += state.streak;
  }

  if (start.world && wpm > (start.world.fastest || start.world.wpm || 0)) records.push(["🚀", `Ny banerekord: ${wpm} ord/min`, "gold"]);
  if (start.world && accuracy > start.world.accuracy) records.push(["🎯", `Bedste præcision på banen: ${accuracy}%`, "gold"]);
  if (start.bestWpm > 0 && wpm > start.bestWpm) records.push(["⚡", "Hurtigste fart nogensinde!", "gold"]);
  if (start.combo > 0 && session.bestCombo > start.combo) records.push(["🏆", `Længste serie nogensinde: ${session.bestCombo} i træk`, "gold"]);
  if (start.perfect > 0 && session.bestPerfect > start.perfect) records.push(["💎", `Flest fejlfri sætninger i træk: ${session.bestPerfect}`, "gold"]);
  if (accuracy >= 97 && paceWon && !world.repeatable && !state.masters.includes(world.id)) { state.masters.push(world.id); records.push(["🏅", "Nyt mestermærke på banen!", "gold"]); }
  if (!start.world) records.push(["📒", "Første rekord sat på banen. Prøv at slå den!", ""]);

  state.stars += session.stars;
  state.rounds += 1;
  state.totalCorrect += session.correct;
  state.totalErrors += session.errors;
  if (!world.repeatable && !state.completed.includes(world.id)) state.completed.push(world.id);
  if (!world.repeatable && !state.badges.includes(world.id)) state.badges.push(world.id);
  state.unlocked = Math.max(state.unlocked, Math.min(WORLDS.length, session.index + 2));
  if (accuracy >= 92) state.level += 1;
  state.bestWpm = Math.max(state.bestWpm, wpm);
  const previous = state.worldBests[world.id];
  const best = previous && !(accuracy > previous.accuracy || (accuracy === previous.accuracy && wpm > previous.wpm)) ? { ...previous } : { accuracy, wpm };
  best.fastest = Math.max(previous?.fastest || previous?.wpm || 0, wpm);
  best.combo = Math.max(previous?.combo || 0, session.bestCombo);
  state.worldBests[world.id] = best;
  saveState();

  $("#resultAccuracy").textContent = `${accuracy}%`;
  $("#resultStars").textContent = `+${session.stars}`;
  $("#resultCombo").textContent = session.bestCombo;
  $("#resultWpm").textContent = wpm;
  $("#rewardEmoji").textContent = world.rewardIcon;
  $("#newBadge").innerHTML = `<span>${world.rewardIcon}</span><p><small>${world.repeatable ? "STJERNEJAGT KLARET" : "PERLESKAT FUNDET"}</small><strong>${world.reward}</strong></p>`;
  $("#resultTitle").textContent = accuracy >= 97 && paceWon ? "Mestermærke vundet!" : accuracy >= 97 ? "Wow, tastemester!" : "Mission klaret!";
  $("#resultMessage").textContent = accuracy >= 97 && paceWon && world.goalWpm ? `Du klarede både præcisionen og fartmålet på ${world.goalWpm} ord i minuttet.` : accuracy >= 92 ? `Du ramte ${accuracy}% rigtigt med ${wpm} ord i minuttet.` : "I kom hele vejen frem. De svære taster øver vi igen næste gang.";
  els.recordList.innerHTML = records.map(([icon, text, kind]) => `<li class="${kind}"><span>${icon}</span>${text}</li>`).join("");
  els.recordList.hidden = !records.length;
  const party = records.some(r => r[2] === "gold");
  els.result.querySelector(".result-card").classList.toggle("party", party);
  els.result.classList.add("open");
  els.result.setAttribute("aria-hidden","false");
  if (party) { launchConfetti(); setTimeout(playFanfare, 250); }
}

function launchConfetti() {
  const colors = ["#ff725f","#ffc940","#22b8ae","#8e79e9","#69c46c","#f6b9dc"];
  els.confetti.innerHTML = Array.from({ length:42 }, () => `<i style="left:${Math.random() * 100}%;background:${colors[Math.floor(Math.random() * colors.length)]};animation-delay:${(Math.random() * .6).toFixed(2)}s;animation-duration:${(1.6 + Math.random() * 1.4).toFixed(2)}s;--spin:${Math.floor(Math.random() * 720 - 360)}deg"></i>`).join("");
  setTimeout(() => { els.confetti.innerHTML = ""; }, 3400);
}

function exitGame() { clearInterval(timerId); session = null; els.game.classList.remove("active"); els.home.classList.add("active"); renderHome(); }
function playTone(freq,duration,type="sine") {
  if (!state.sound) return;
  try { audioContext ||= new (window.AudioContext || window.webkitAudioContext)(); const osc = audioContext.createOscillator(); const gain = audioContext.createGain(); osc.type = type; osc.frequency.value = freq; gain.gain.setValueAtTime(.055,audioContext.currentTime); gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime + duration); osc.connect(gain).connect(audioContext.destination); osc.start(); osc.stop(audioContext.currentTime + duration); } catch {}
}
function playSuccess() { [0,90,180].forEach((delay,i) => setTimeout(() => playTone([520,650,780][i],.1),delay)); }
function playFanfare() { [0,110,220,360].forEach((delay,i) => setTimeout(() => playTone([523,659,784,1047][i], i === 3 ? .3 : .12),delay)); }
function updateAdultView() {
  $("#adultRounds").textContent = state.rounds;
  $("#adultLevel").textContent = state.level;
  $("#adultWpm").textContent = state.bestWpm || "–";
  const total = state.totalCorrect + state.totalErrors;
  $("#adultAccuracy").textContent = total ? `${Math.round(state.totalCorrect / total * 100)}%` : "–";
  const focus = Object.entries(state.weakLetters).sort((a,b) => b[1] - a[1]).slice(0,5).map(([letter]) => letter.toUpperCase());
  $("#focusLetters").textContent = focus.length ? `Lige nu kan ${focus.join(", ")} godt bruge lidt ekstra træning. Spillet sniger dem automatisk ind i kommende runder.` : "Spil den første runde, så finder spillet de bogstaver, der skal have lidt ekstra kærlighed.";
  $("#adultDays").textContent = `${state.playDays.length} ${dayWord(state.playDays.length)} spillet, længste serie ${state.bestStreak} ${dayWord(state.bestStreak)}.`;
}
function showToast(message) { els.toast.textContent = message; els.toast.classList.add("show"); setTimeout(() => els.toast.classList.remove("show"),2200); }

els.grid.addEventListener("click", event => { const card = event.target.closest(".mission-card"); if (card) startGame(Number(card.dataset.index)); });
els.continue.addEventListener("click", () => startGame(state.completed.includes("finale") ? WORLDS.length - 1 : Math.min(state.completed.length,state.unlocked - 1)));
$("#exitGameButton").addEventListener("click",exitGame);
$("#homeButton").addEventListener("click",() => { if (els.game.classList.contains("active")) exitGame(); });
$("#finishButton").addEventListener("click",() => { els.result.classList.remove("open"); els.result.setAttribute("aria-hidden","true"); exitGame(); });
$("#againButton").addEventListener("click",() => { const index = session.index; els.result.classList.remove("open"); els.result.setAttribute("aria-hidden","true"); exitGame(); startGame(index); });
$("#soundButton").addEventListener("click",event => { state.sound = !state.sound; saveState(); event.currentTarget.classList.toggle("muted",!state.sound); event.currentTarget.setAttribute("aria-label",state.sound ? "Slå lyd fra" : "Slå lyd til"); showToast(state.sound ? "Lyden er tændt ♪" : "Lyden er slukket"); });
$("#grownupButton").addEventListener("click",() => { updateAdultView(); els.grownup.classList.add("open"); els.grownup.setAttribute("aria-hidden","false"); });
$("#closeGrownup").addEventListener("click",() => { els.grownup.classList.remove("open"); els.grownup.setAttribute("aria-hidden","true"); });
$("#resetProgress").addEventListener("click",() => { if (confirm("Vil du nulstille alle Charlies stjerner, missioner og rekorder?")) { state = { ...DEFAULT_STATE, completed:[], badges:[], weakLetters:{}, worldBests:{}, playDays:[], masters:[], records:{ combo:0, perfect:0 } }; saveState(); renderHome(); els.grownup.classList.remove("open"); showToast("Fremgangen er nulstillet"); } });
els.typeBox.addEventListener("click",() => els.input.focus());
els.input.addEventListener("input",() => { els.input.value = ""; });
document.addEventListener("keydown",handleTyping);
document.addEventListener("visibilitychange",() => { if (!document.hidden && session) els.input.focus(); if (!document.hidden && !session) renderHome(); });
/* Intro-video: vises første gang hver dag, og kan altid ses igen fra forsiden. */
const intro = { el:$("#intro"), video:$("#introVideo") };
function introSeenToday() { try { return localStorage.getItem("sisterStarsIntro") === dayKey(); } catch { return false; } }
function openIntro() {
  intro.el.hidden = false;
  intro.el.className = "intro";
  intro.video.currentTime = 0;
  requestAnimationFrame(() => intro.el.classList.add("open"));
}
function closeIntro() {
  try { localStorage.setItem("sisterStarsIntro", dayKey()); } catch {}
  intro.video.pause();
  intro.el.classList.add("closing");
  setTimeout(() => { intro.el.hidden = true; intro.el.className = "intro"; }, 600);
}
$("#introStart").addEventListener("click", () => {
  intro.video.muted = !state.sound;
  intro.el.classList.add("playing");
  intro.video.play().catch(() => { intro.video.muted = true; intro.video.play().catch(closeIntro); });
});
intro.video.addEventListener("timeupdate", () => { if (intro.video.currentTime > 6.8) intro.el.classList.add("titled"); });
intro.video.addEventListener("ended", () => { intro.el.classList.add("titled"); setTimeout(closeIntro, 1800); });
$("#introSkip").addEventListener("click", closeIntro);
$("#introReplay").addEventListener("click", openIntro);
document.addEventListener("keydown", event => { if (!intro.el.hidden && event.key === "Escape") closeIntro(); });
if (!introSeenToday()) openIntro();

renderHome();
$("#soundButton").classList.toggle("muted",!state.sound);
