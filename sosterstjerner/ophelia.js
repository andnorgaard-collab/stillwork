/* Ophelias bogstavjagt: se et billede, find ordets første bogstav på tastaturet.
   Bruger dayKey og daysBetween fra app.js. Gemmer kun i localStorage. */

const O_WORDS = [
  ["abe","🐒"],["and","🦆"],["agurk","🥒"],
  ["bil","🚗"],["bold","⚽"],["banan","🍌"],["bamse","🧸"],
  ["dino","🦕"],["dør","🚪"],
  ["elefant","🐘"],["egern","🐿️"],
  ["fisk","🐟"],["fugl","🐦"],["frø","🐸"],
  ["gris","🐷"],["gave","🎁"],["gulerod","🥕"],
  ["hund","🐶"],["hest","🐴"],["hus","🏠"],["hjerte","❤️"],
  ["is","🍦"],["isbjørn","🐻‍❄️"],
  ["jordbær","🍓"],["juletræ","🎄"],
  ["kat","🐱"],["ko","🐮"],["kage","🍰"],["krone","👑"],
  ["løve","🦁"],["lampe","💡"],
  ["mus","🐭"],["måne","🌙"],["mælk","🥛"],
  ["næse","👃"],["nisse","🎅"],
  ["ost","🧀"],["orm","🪱"],["Ophelia","img:assets/sprites/o-stand.webp"],
  ["pige","👧"],["pizza","🍕"],["pingvin","🐧"],
  ["raket","🚀"],["regnbue","🌈"],["ræv","🦊"],
  ["sol","☀️"],["sko","👟"],["stjerne","⭐"],["slange","🐍"],
  ["tog","🚂"],["tiger","🐯"],["tand","🦷"],["træ","🌳"],
  ["ugle","🦉"],["ur","⌚"],
  ["vand","💧"],["vulkan","🌋"],
  ["zebra","🦓"],
  ["æble","🍎"],["æg","🥚"],
  ["øre","👂"],["ørn","🦅"],
  ["Charlie","img:assets/sprites/c-cheer.webp"]
];
const O_ROUND = 8;
const O_ROWS = ["QWERTYUIOPÅ", "ASDFGHJKLÆØ", "ZXCVBNM"];
const O_LETTERS = [...new Set(O_WORDS.map(([w]) => w[0].toUpperCase()))].sort((a, b) => a.localeCompare(b, "da"));
const O_DEFAULT = { stars:0, rounds:0, streak:0, bestStreak:0, lastPlayed:null, playDays:[], found:{}, misses:{}, hard:false };
const O_KEY = "sisterStarsOphelia";

let oState = oLoad();
let oRound = null;
let oGame = "letters";

const oEl = id => document.getElementById(id);
function oLoad() { try { return { ...O_DEFAULT, ...JSON.parse(localStorage.getItem(O_KEY)) }; } catch { return { ...O_DEFAULT }; } }
function oSave() { try { localStorage.setItem(O_KEY, JSON.stringify(oState)); } catch {} }
function oLiveStreak() { if (!oState.lastPlayed) return 0; return daysBetween(oState.lastPlayed, dayKey()) <= 1 ? oState.streak : 0; }
function oRegisterDay() {
  const today = dayKey();
  if (oState.lastPlayed === today) return;
  oState.streak = oState.lastPlayed && daysBetween(oState.lastPlayed, today) === 1 ? oState.streak + 1 : 1;
  oState.lastPlayed = today;
  oState.playDays = [...(oState.playDays || []).slice(-90), today];
  oState.bestStreak = Math.max(oState.bestStreak || 0, oState.streak);
}

/* Oplæsning på dansk, hvis enheden har en dansk stemme. */
function say(text) {
  if (!state.sound || !("speechSynthesis" in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "da-DK";
    u.rate = .85;
    const voice = speechSynthesis.getVoices().find(v => (v.lang || "").toLowerCase().startsWith("da"));
    if (voice) u.voice = voice;
    speechSynthesis.speak(u);
  } catch {}
}
if ("speechSynthesis" in window) { try { speechSynthesis.getVoices(); } catch {} }

/* Visninger */
function showView(id) {
  document.querySelectorAll(".app-shell > .view").forEach(view => view.classList.toggle("active", view.id === id));
  document.body.classList.toggle("ophelia-mode", id === "opheliaView");
  document.body.classList.toggle("picking", id === "pickView");
  window.scrollTo({ top:0 });
}
function pickPlayer(player) {
  try { sessionStorage.setItem("sisterStarsPlayer", player); } catch {}
  if (player === "ophelia") { showView("opheliaView"); oShowHome(); }
  else { showView("homeView"); renderHome(); }
}
function openPicker() {
  if (session) exitGame();
  oRound = null;
  if (typeof nRound !== "undefined") nRound = null;
  showView("pickView");
}

function oRenderPills() {
  oEl("oStars").textContent = oState.stars;
  oEl("oStreak").textContent = oLiveStreak();
  oEl("oStreakPill").classList.toggle("cold", oState.lastPlayed !== dayKey());
}
function letterTiles(letters, found) {
  return letters.map(l => `<span class="${found[l] ? "found" : ""}">${l}</span>`).join("");
}
function oShowHome() {
  oRound = null;
  if (typeof nRound !== "undefined") nRound = null;
  oEl("oHome").hidden = false; oEl("oPlay").hidden = true; oEl("oDone").hidden = true; oEl("nPlay").hidden = true;
  const count = O_LETTERS.filter(l => oState.found[l]).length;
  oEl("oAlbumTitle").textContent = `${count} af ${O_LETTERS.length} bogstaver fundet`;
  oEl("oAlbum").innerHTML = letterTiles(O_LETTERS, oState.found);
  oEl("oHard").checked = !!oState.hard;
  if (typeof nRenderHome === "function") nRenderHome();
  oRenderPills();
}

function oPickWords() {
  const score = ([word]) => {
    const l = word[0].toUpperCase();
    return (oState.found[l] ? 0 : 3) + (oState.misses[l] || 0) * 1.5 + Math.random() * 4;
  };
  const pool = [...O_WORDS].sort((a, b) => score(b) - score(a));
  const chosen = [];
  const usedLetters = new Set();
  for (const item of pool) {
    const l = item[0][0].toUpperCase();
    if (usedLetters.has(l)) continue;
    usedLetters.add(l); chosen.push(item);
    if (chosen.length === O_ROUND) break;
  }
  return chosen.sort(() => Math.random() - .5);
}

function oStartRound() {
  oGame = "letters";
  oRound = { words:oPickWords(), index:0, tries:0, firstTry:0, letters:[], locked:false };
  oEl("oHome").hidden = true; oEl("oPlay").hidden = false; oEl("oDone").hidden = true;
  oRenderKeyboard();
  oShowWord();
}

function oCurrent() { return oRound.words[oRound.index]; }
function oShowWord() {
  const [word, pic] = oCurrent();
  const first = word[0].toUpperCase();
  oRound.tries = 0; oRound.locked = false;
  oEl("oPicture").innerHTML = pic.startsWith("img:") ? `<img src="${pic.slice(4)}" alt="">` : `<span>${pic}</span>`;
  const rest = word.slice(1).toUpperCase();
  oEl("oWord").innerHTML = `<b class="first ${oState.hard ? "hidden" : ""}">${oState.hard ? "?" : first}</b>${rest}`;
  oEl("oHint").textContent = "Hvilket bogstav starter ordet med?";
  oEl("oBuddy").src = "assets/sprites/o-stand.webp";
  oEl("oCard").classList.remove("right", "pop");
  void oEl("oCard").offsetWidth;
  oEl("oCard").classList.add("pop");
  oEl("oKeyboard").querySelectorAll(".okey").forEach(k => k.classList.remove("glow", "right", "wrong"));
  oEl("oProgress").innerHTML = oRound.words.map((_, i) => `<i class="${i < oRound.index ? "done" : i === oRound.index ? "now" : ""}">${i < oRound.index ? "★" : ""}</i>`).join("");
  setTimeout(() => say(`${word}. Hvad starter ${word} med?`), 250);
}

function oRenderKeyboard() {
  oEl("oKeyboard").innerHTML = O_ROWS.map(row => `<div class="okey-row">${[...row].map(l => `<button class="okey" data-l="${l}">${l}</button>`).join("")}</div>`).join("");
}

function oPress(letter) {
  if (!oRound || oRound.locked) return;
  const [word] = oCurrent();
  const first = word[0].toUpperCase();
  const key = oEl("oKeyboard").querySelector(`[data-l="${letter}"]`);
  if (letter === first) {
    oRound.locked = true;
    const stars = oRound.tries === 0 ? 2 : 1;
    if (oRound.tries === 0) oRound.firstTry += 1;
    oState.stars += stars;
    oState.found[first] = (oState.found[first] || 0) + 1;
    oRound.letters.push(first);
    key?.classList.add("right");
    oEl("oWord").querySelector(".first").textContent = first;
    oEl("oWord").querySelector(".first").classList.remove("hidden");
    oEl("oCard").classList.add("right");
    oEl("oBuddy").src = "assets/sprites/o-cheer.webp";
    oEl("oHint").textContent = `Ja! ${first} som i ${word.toUpperCase()}! +${stars} ★`;
    oSparkle();
    playSuccess();
    say(`Ja! ${first}, som i ${word}!`);
    oSave(); oRenderPills();
    setTimeout(() => { oRound.index += 1; if (oRound.index >= oRound.words.length) oFinish(); else oShowWord(); }, 1900);
  } else {
    oRound.tries += 1;
    oState.misses[first] = (oState.misses[first] || 0) + 1;
    if (key) { key.classList.remove("wrong"); void key.offsetWidth; key.classList.add("wrong"); }
    playTone(200, .1, "triangle");
    if (oRound.tries >= 2) {
      oEl("oKeyboard").querySelector(`[data-l="${first}"]`)?.classList.add("glow");
      oEl("oHint").textContent = `${word.toUpperCase()} starter med ${first}. Find den, der lyser!`;
      say(`${word} starter med ${first}. Find den, der lyser!`);
    } else {
      oEl("oHint").textContent = `Det var ${letter}. Prøv igen!`;
      say(`Det var ${letter}. Prøv igen!`);
    }
    oSave();
  }
}

function oSparkle() {
  const card = oEl("oCard");
  card.querySelectorAll(".o-spark").forEach(s => s.remove());
  const box = document.createElement("div");
  box.className = "o-spark";
  box.innerHTML = Array.from({ length:16 }, (_, i) => { const a = i / 16 * Math.PI * 2, d = 90 + Math.random() * 70; return `<i style="--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px">${i % 2 ? "★" : "✦"}</i>`; }).join("");
  card.appendChild(box);
}

function oFinish() {
  oRound.locked = true;
  oState.rounds += 1;
  oRegisterDay();
  oState.stars += 3;
  oSave(); oRenderPills();
  oEl("oPlay").hidden = true; oEl("oDone").hidden = false;
  const perfect = oRound.firstTry === oRound.words.length;
  oEl("oDoneTitle").textContent = perfect ? "Alle i første forsøg!" : "Flot, Ophelia!";
  oEl("oDoneText").textContent = `Du fandt ${oRound.words.length} bogstaver. ${oState.streak > 1 ? `Det er ${oState.streak} dage i træk! 🔥` : "Ilden er tændt i dag! 🔥"}`;
  oEl("oDoneLetters").innerHTML = oRound.letters.map(l => `<span class="found">${l}</span>`).join("");
  launchConfetti();
  playFanfare();
  say(perfect ? "Alle i første forsøg! Sådan, Ophelia!" : "Flot, Ophelia! Du fandt alle bogstaverne!");
}

/* Hændelser */
document.querySelectorAll(".pick-card").forEach(card => card.addEventListener("click", () => pickPlayer(card.dataset.player)));
oEl("switchButton").addEventListener("click", openPicker);
oEl("oSwitch").addEventListener("click", openPicker);
oEl("oStart").addEventListener("click", oStartRound);
oEl("oAgain").addEventListener("click", () => oGame === "numbers" ? nStartRound() : oStartRound());
oEl("oHomeBtn").addEventListener("click", oShowHome);
oEl("oSpeak").addEventListener("click", () => { if (oRound) { const [w] = oCurrent(); say(`${w}. Hvad starter ${w} med?`); } });
oEl("oHard").addEventListener("change", e => { oState.hard = e.target.checked; oSave(); });
oEl("oKeyboard").addEventListener("click", e => { const k = e.target.closest(".okey"); if (k) oPress(k.dataset.l); });
document.addEventListener("keydown", e => {
  if (!document.body.classList.contains("ophelia-mode") || !oRound || oEl("oPlay").hidden) return;
  if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
  const l = e.key.toUpperCase();
  if (!/^[A-ZÆØÅ]$/.test(l)) return;
  e.preventDefault();
  oPress(l);
});

/* Direkte link: #ophelia eller #charlie springer valget over. */
(function initPlayer() {
  const hash = location.hash.replace("#", "");
  if (hash === "ophelia" || hash === "charlie") pickPlayer(hash);
  else showView("pickView");
})();
