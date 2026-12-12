/* Ophelias oplæsning.
   Alle replikker står her. Hver replik findes i flere varianter, så spillet ikke siger det samme hver gang.
   Oplæsningen bruger enhedens danske stemme og vælger en forbedret stemme (fx "Sara (forbedret)" på iPad),
   hvis den er hentet. Hver sætning siges for sig med en lille pause imellem. */

const TAL = ["nul","én","to","tre","fire","fem","seks","syv","otte","ni","ti","elleve","tolv","tretten","fjorten","femten","seksten","sytten","atten","nitten","tyve"];
const cap = text => text.charAt(0).toUpperCase() + text.slice(1);
const talrække = list => cap(list.map(n => TAL[n]).join(", "));

const SAY = {
  /* Bogstavjagten. w er ordet, L det rigtige bogstav, X det bogstav, hun trykkede på. */
  oAsk: [
    w => `${cap(w)}. Hvad begynder ${w} med?`,
    w => `Hør her: ${w}. Hvilket bogstav kommer først?`,
    w => `${cap(w)}! Kan du finde det første bogstav?`
  ],
  oRight: [
    (w, L) => `Ja! ${cap(w)} starter med ${L}.`,
    (w, L) => `Rigtigt! ${L}, ligesom i ${w}.`,
    (w, L) => `Sådan! ${L} for ${w}.`
  ],
  oWrong: [
    (w, X) => `Hov, det er ${X}. Prøv igen.`,
    (w, X) => `Næ, det der er ${X}. Prøv en gang til.`,
    (w, X) => `Det er ${X}. Lyt lige igen: ${w}.`
  ],
  oHelp: [
    (w, L) => `${cap(w)} starter med ${L}. Kan du finde den, der lyser?`,
    (w, L) => `Det er ${L}. Se, den lyser. Tryk på den.`
  ],
  oDone: [() => "Godt gået, Ophelia! Du fandt alle bogstaverne.", () => "Flot, Ophelia! Det var alle bogstaverne."],
  oDonePerfect: [() => "Hold da op! Du fik dem alle sammen i første forsøg."],

  /* Taltoget. n er tallet, p er tingene i flertal, x det tal, hun trykkede på. */
  nNumber: [n => cap(TAL[n])],
  nAskCount: [p => `Hvor mange ${p} er der?`, p => `Hvor mange ${p} kan du se? Tryk på dem og tæl.`],
  nCounted: [n => `Der er ${TAL[n]}. Kan du finde tallet ${TAL[n]}?`],
  nAskFind: [n => `Find tallet ${TAL[n]}.`, n => `Hvor er ${TAL[n]}?`, n => `Kan du finde ${TAL[n]}?`],
  nAskTrain: [(cars, gap) => {
    const before = cars.filter(n => n < gap), after = cars.filter(n => n > gap);
    return ["Tøf tøf!", before.length ? `${talrække(before)}, og så?` : "Hvad står forrest?", after.length ? `${talrække(after)}.` : "", "Hvilket tal mangler?"];
  }],
  nRight: [n => `Ja! Det er ${TAL[n]}.`, n => `Rigtigt, det er ${TAL[n]}!`, n => `Sådan! ${cap(TAL[n])}.`],
  nRightTrain: [cars => ["Ja!", `${talrække(cars)}.`, "Nu kan toget køre!"]],
  nWrong: [x => `Hov, det er ${TAL[x]}. Prøv igen.`, x => `Næ, det der er ${TAL[x]}. Prøv en gang til.`],
  nHelpCount: [n => `Der er ${TAL[n]}. Kan du finde den, der lyser?`],
  nHelpTrain: [(cars, gap) => [`${talrække(cars.filter(c => c <= gap))}.`, `Så der mangler ${TAL[gap]}.`, "Find den, der lyser."]],
  nHelpFind: [n => `Se, ${TAL[n]} lyser nu. Tryk på den.`],
  nCountAlong: [() => "Vi tæller sammen."],
  nDone: [() => "Godt gået, Ophelia! Du klarede alle tallene.", () => "Flot, Ophelia! Det var alle tallene."],
  nDonePerfect: [() => "Hold da op! Du fik dem alle sammen i første forsøg."],
  nLevelUp: [max => `Sådan, Ophelia! Nu kører toget helt op til ${TAL[max]}.`]
};

const pick = list => list[Math.floor(Math.random() * list.length)];
function line(key, ...args) { return pick(SAY[key])(...args); }

/* En replik deles i sætninger, og hver sætning siges for sig med en lille pause imellem. */
function sentences(parts) {
  return (Array.isArray(parts) ? parts : [parts])
    .flatMap(p => String(p).match(/[^.!?]+[.!?]*/g) || [])
    .map(p => p.trim()).filter(Boolean);
}

if (typeof window !== "undefined") {
  var taleQueue = [];
  var taleTimer = null;
  var taleTurn = 0;
  var daVoice = null;
  var findVoice = function () {
    try {
      const hints = [/premium|enhanced|forbedret|natural|neural/i, /online|google/i, /sara|christel|naja|helle|magnus/i];
      const score = v => hints.reduce((sum, re, i) => sum + (re.test(v.name) ? 30 - i * 10 : 0), 0);
      daVoice = speechSynthesis.getVoices().filter(v => (v.lang || "").toLowerCase().replace("_", "-").startsWith("da")).sort((a, b) => score(b) - score(a))[0] || null;
    } catch { daVoice = null; }
  };
  if ("speechSynthesis" in window) { try { findVoice(); speechSynthesis.addEventListener("voiceschanged", findVoice); } catch {} }

  var speakFallback = function (text, done) {
    if (!("speechSynthesis" in window)) return done();
    try {
      if (!daVoice) findVoice();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "da-DK";
      if (daVoice) u.voice = daVoice;
      u.rate = .95; u.pitch = text.endsWith("?") ? 1.12 : 1.05;
      u.onend = u.onerror = done;
      speechSynthesis.speak(u);
    } catch { done(); }
  };

  var playNext = function () {
    clearTimeout(taleTimer);
    const text = taleQueue.shift();
    if (!text) return;
    const turn = taleTurn;
    const next = () => { if (turn === taleTurn) taleTimer = setTimeout(playNext, 140); };
    speakFallback(text, next);
  };

  var hush = function () {
    taleTurn += 1; taleQueue = []; clearTimeout(taleTimer);
    try { speechSynthesis.cancel(); } catch {}
  };

  var say = function (parts) {
    hush();
    if (!state.sound) return;
    taleQueue = sentences(parts);
    playNext();
  };
}

if (typeof module !== "undefined") module.exports = { SAY, TAL, sentences };
