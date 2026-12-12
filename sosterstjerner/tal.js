/* Ophelias taltog: tæl ting, find tallet, og fyld hullet i toget.
   Kobler det, hun allerede kan (at tælle højt), til hvordan tallene ser ud og står i rækkefølge.
   Bruger oState, oSave, say, playSuccess m.fl. fra app.js og ophelia.js. Gemmer i samme nøgle som bogstavjagten. */

const N_WORDS = ["nul","en","to","tre","fire","fem","seks","syv","otte","ni","ti","elleve","tolv","tretten","fjorten","femten","seksten","sytten","atten","nitten","tyve"];
const N_TOP = 20;
const N_ROUND = 8;
const N_STEP = 5;
const N_THINGS = [
  ["🦆","ænder"],["🐟","fisk"],["🍓","jordbær"],["⭐","stjerner"],["🐞","mariehøns"],
  ["🍎","æbler"],["🎈","balloner"],["🐱","katte"],["🚗","biler"],["🌸","blomster"],["🧁","kager"],["🐸","frøer"]
];

oState.numFound = oState.numFound || {};
oState.numMisses = oState.numMisses || {};
oState.numMax = oState.numMax || N_STEP;
oState.numRounds = oState.numRounds || 0;

let nRound = null;
const nRand = n => Math.floor(Math.random() * n);
const nShuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);

/* Et tal er "kendt", når hun har ramt det to gange. Når alle tal i rækken er kendt, kommer de næste fem med. */
function nKnown(n) { return (oState.numFound[n] || 0) >= 2; }
function nMaybeLevelUp() {
  const max = oState.numMax;
  if (max >= N_TOP) return false;
  for (let n = 1; n <= max; n++) if (!nKnown(n)) return false;
  oState.numMax = Math.min(N_TOP, max + N_STEP);
  return true;
}

function nRenderHome() {
  const max = oState.numMax;
  const known = Array.from({ length:N_TOP }, (_, i) => i + 1).filter(nKnown).length;
  oEl("nAlbumTitle").textContent = `${known} af ${N_TOP} tal kendt`;
  oEl("nAlbum").innerHTML = Array.from({ length:N_TOP }, (_, i) => {
    const n = i + 1;
    const cls = nKnown(n) ? "found" : n <= max ? "open" : "locked";
    return `<button class="n-tile ${cls}" data-n="${n}" ${n > max ? "disabled" : ""} aria-label="${N_WORDS[n]}">${n}</button>`;
  }).join("");
}

/* Vælg hvilke tal runden skal handle om: dem hun ikke kender endnu, og dem hun har ramt forkert, kommer oftere. */
function nPickTargets() {
  const max = oState.numMax;
  const score = n => (nKnown(n) ? 0 : 3) + (oState.numMisses[n] || 0) * 1.2 + (n > max - N_STEP ? 1.5 : 0) + Math.random() * 3;
  const pool = Array.from({ length:max }, (_, i) => i + 1).sort((a, b) => score(b) - score(a));
  const picked = [];
  while (picked.length < N_ROUND) picked.push(pool[picked.length % pool.length]);
  return nShuffle(picked);
}

function nOptions(answer, count) {
  const max = oState.numMax;
  const near = [answer - 1, answer + 1, answer - 2, answer + 2].filter(n => n >= 1 && n <= max);
  const rest = nShuffle(Array.from({ length:max }, (_, i) => i + 1).filter(n => n !== answer && !near.includes(n)));
  const others = [...nShuffle(near).slice(0, 1), ...nShuffle([...near.slice(1), ...rest])].filter((n, i, a) => a.indexOf(n) === i);
  return nShuffle([answer, ...others.slice(0, count - 1)]);
}

function nMakeTasks() {
  const kinds = ["count", "find", "train"];
  return nPickTargets().map((n, i) => {
    let kind = kinds[i % 3];
    if (kind === "count" && n > 10) kind = i % 2 ? "find" : "train";
    if (kind === "train" && oState.numMax < 4) kind = "find";
    const task = { kind, answer:n };
    if (kind === "count") task.thing = N_THINGS[nRand(N_THINGS.length)];
    if (kind === "train") {
      const len = Math.min(5, oState.numMax);
      const lo = Math.max(1, Math.min(n - nRand(len), oState.numMax - len + 1));
      task.cars = Array.from({ length:len }, (_, k) => lo + k);
    }
    task.options = nOptions(n, kind === "find" ? 4 : 3);
    return task;
  });
}

function nStartRound() {
  oGame = "numbers";
  nRound = { tasks:nMakeTasks(), index:0, tries:0, firstTry:0, done:[], locked:false, counted:0, levelUp:false };
  oEl("oHome").hidden = true; oEl("oPlay").hidden = true; oEl("oDone").hidden = true; oEl("nPlay").hidden = false;
  nShowTask();
}

function nTask() { return nRound.tasks[nRound.index]; }

function nQuestion(task) {
  if (task.kind === "count") return `Hvor mange ${task.thing[1]}?`;
  if (task.kind === "find") return `Find tallet ${N_WORDS[task.answer]}`;
  return "Hvilket tal mangler i toget?";
}

function nShowTask() {
  const task = nTask();
  nRound.tries = 0; nRound.locked = false; nRound.counted = 0;
  const card = oEl("nCard");
  card.classList.remove("right", "pop", "drive");
  card.querySelectorAll(".o-spark").forEach(s => s.remove());
  void card.offsetWidth;
  card.classList.add("pop");
  card.dataset.kind = task.kind;
  const stage = oEl("nStage");
  if (task.kind === "count") {
    const items = Array.from({ length:task.answer }, (_, i) => `<button class="n-thing" data-i="${i}" aria-label="${task.thing[1]}">${task.thing[0]}<b></b></button>`);
    const rows = [];
    for (let i = 0; i < items.length; i += 5) rows.push(`<div class="n-row">${items.slice(i, i + 5).join("")}</div>`);
    stage.innerHTML = `<div class="n-things">${rows.join("")}</div>`;
  } else if (task.kind === "find") {
    stage.innerHTML = `<div class="n-ear">👂<span>${N_WORDS[task.answer]}</span></div>`;
  } else {
    stage.innerHTML = `<div class="n-train"><span class="n-engine">🚂</span>${task.cars.map(n => n === task.answer ? `<b class="n-car gap" data-n="${n}">?</b>` : `<b class="n-car" data-n="${n}">${n}</b>`).join("")}</div>`;
  }
  oEl("nHint").textContent = nQuestion(task) + (task.kind === "count" ? " Tryk og tæl." : "");
  oEl("nOptions").innerHTML = task.options.map(n => `<button class="nkey" data-n="${n}">${n}</button>`).join("");
  oEl("nOptions").classList.toggle("four", task.options.length === 4);
  oEl("nBuddy").src = "assets/sprites/o-stand.webp";
  oEl("nProgress").innerHTML = nRound.tasks.map((_, i) => `<i class="${i < nRound.index ? "done" : i === nRound.index ? "now" : ""}">${i < nRound.index ? "★" : ""}</i>`).join("");
  setTimeout(() => nSayQuestion(), 250);
}

function nSayQuestion() {
  const task = nTask();
  if (task.kind === "train") say(`Tøf tøf! ${task.cars.map(n => n === task.answer ? "hmm" : N_WORDS[n]).join(", ")}. Hvilket tal mangler?`);
  else say(nQuestion(task));
}

/* Tæl ved at trykke: hver ting får sit tal og bliver sagt højt. */
function nTapThing(btn) {
  if (!nRound || nRound.locked || btn.classList.contains("counted")) return;
  nRound.counted += 1;
  btn.classList.add("counted");
  btn.querySelector("b").textContent = nRound.counted;
  playTone(400 + nRound.counted * 30, .08, "triangle");
  say(N_WORDS[nRound.counted]);
  if (nRound.counted === nTask().answer) setTimeout(() => { if (!nRound.locked) { oEl("nHint").textContent = `Der er ${nRound.counted}. Find tallet ${nRound.counted}!`; say(`Der er ${N_WORDS[nRound.counted]}. Find tallet.`); } }, 700);
}

/* Hjælp efter to forkerte: Ophelia tæller op til tallet, og den rigtige knap lyser. */
function nHelp() {
  const task = nTask();
  const glow = () => oEl("nOptions").querySelector(`[data-n="${task.answer}"]`)?.classList.add("glow");
  if (task.kind === "count") {
    const things = [...oEl("nStage").querySelectorAll(".n-thing")];
    things.forEach(t => { t.classList.remove("counted"); t.querySelector("b").textContent = ""; });
    nRound.counted = 0;
    oEl("nHint").textContent = "Vi tæller sammen!";
    say(things.map((_, i) => N_WORDS[i + 1]).join(", "));
    things.forEach((t, i) => setTimeout(() => { if (nRound && !nRound.locked) { t.classList.add("counted"); t.querySelector("b").textContent = i + 1; nRound.counted = i + 1; } }, 500 + i * 650));
    setTimeout(() => { if (nRound && !nRound.locked) { glow(); oEl("nHint").textContent = `Der er ${task.answer}. Find den, der lyser!`; } }, 600 + things.length * 650);
  } else if (task.kind === "train") {
    const upto = task.cars.filter(n => n <= task.answer);
    oEl("nHint").textContent = `Tæl med: ${upto.join(", ")}`;
    say(`${upto.map(n => N_WORDS[n]).join(", ")}. Det mangler ${N_WORDS[task.answer]}. Find den, der lyser!`);
    glow();
  } else {
    oEl("nHint").textContent = `${N_WORDS[task.answer]} ser sådan ud: ${task.answer}`;
    say(`${N_WORDS[task.answer]}. Find den, der lyser!`);
    glow();
  }
}

function nPress(n) {
  if (!nRound || nRound.locked) return;
  const task = nTask();
  const key = oEl("nOptions").querySelector(`[data-n="${n}"]`);
  if (!key) return;
  if (n === task.answer) {
    nRound.locked = true;
    const stars = nRound.tries === 0 ? 2 : 1;
    if (nRound.tries === 0) nRound.firstTry += 1;
    oState.stars += stars;
    oState.numFound[n] = (oState.numFound[n] || 0) + 1;
    nRound.done.push(n);
    key.classList.add("right");
    const card = oEl("nCard");
    card.classList.add("right");
    if (task.kind === "train") {
      const gap = oEl("nStage").querySelector(".n-car.gap");
      gap.textContent = n; gap.classList.remove("gap"); gap.classList.add("filled");
      setTimeout(() => card.classList.add("drive"), 700);
    }
    oEl("nBuddy").src = "assets/sprites/o-cheer.webp";
    oEl("nHint").textContent = `Ja! Det er ${n}! +${stars} ★`;
    oSparkleIn(card);
    playSuccess();
    say(task.kind === "train" ? `Ja! ${task.cars.map(c => N_WORDS[c]).join(", ")}!` : `Ja! ${N_WORDS[n]}!`);
    oSave(); oRenderPills();
    setTimeout(() => { nRound.index += 1; if (nRound.index >= nRound.tasks.length) nFinish(); else nShowTask(); }, task.kind === "train" ? 2600 : 1900);
  } else {
    nRound.tries += 1;
    oState.numMisses[task.answer] = (oState.numMisses[task.answer] || 0) + 1;
    key.classList.remove("wrong"); void key.offsetWidth; key.classList.add("wrong");
    playTone(200, .1, "triangle");
    if (nRound.tries >= 2) nHelp();
    else {
      oEl("nHint").textContent = `Det var ${n}. Prøv igen!`;
      say(`Det var ${N_WORDS[n]}. Prøv igen!`);
    }
    oSave();
  }
}

function oSparkleIn(card) {
  card.querySelectorAll(".o-spark").forEach(s => s.remove());
  const box = document.createElement("div");
  box.className = "o-spark";
  box.innerHTML = Array.from({ length:16 }, (_, i) => { const a = i / 16 * Math.PI * 2, d = 90 + Math.random() * 70; return `<i style="--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d}px">${i % 2 ? "★" : "✦"}</i>`; }).join("");
  card.appendChild(box);
}

function nFinish() {
  nRound.locked = true;
  oState.numRounds += 1;
  oRegisterDay();
  oState.stars += 3;
  const levelUp = nMaybeLevelUp();
  oSave(); oRenderPills();
  oEl("nPlay").hidden = true; oEl("oDone").hidden = false;
  const perfect = nRound.firstTry === nRound.tasks.length;
  oEl("oDoneTitle").textContent = levelUp ? "Nye tal i toget!" : perfect ? "Alle i første forsøg!" : "Flot, Ophelia!";
  const streak = oState.streak > 1 ? `Det er ${oState.streak} dage i træk! 🔥` : "Ilden er tændt i dag! 🔥";
  oEl("oDoneText").textContent = levelUp ? `Nu kører toget helt til ${oState.numMax}. ${streak}` : `Du klarede ${nRound.tasks.length} tal. ${streak}`;
  oEl("oDoneLetters").innerHTML = [...new Set(nRound.done)].sort((a, b) => a - b).map(n => `<span class="found">${n}</span>`).join("");
  launchConfetti();
  playFanfare();
  say(levelUp ? `Sådan, Ophelia! Nu kan toget køre helt til ${N_WORDS[oState.numMax]}!` : perfect ? "Alle i første forsøg! Sådan, Ophelia!" : "Flot, Ophelia! Du klarede alle tallene!");
}

/* Hændelser */
oEl("nStart").addEventListener("click", nStartRound);
oEl("nStage").addEventListener("click", e => { const t = e.target.closest(".n-thing"); if (t) nTapThing(t); const c = e.target.closest(".n-car:not(.gap)"); if (c) say(N_WORDS[+c.dataset.n]); });
oEl("nOptions").addEventListener("click", e => { const k = e.target.closest(".nkey"); if (k) nPress(+k.dataset.n); });
oEl("nSpeak").addEventListener("click", () => { if (nRound) nSayQuestion(); });
oEl("nAlbum").addEventListener("click", e => { const t = e.target.closest(".n-tile"); if (t && !t.disabled) { say(N_WORDS[+t.dataset.n]); t.classList.remove("said"); void t.offsetWidth; t.classList.add("said"); } });
document.addEventListener("keydown", e => {
  if (!document.body.classList.contains("ophelia-mode") || !nRound || oEl("nPlay").hidden) return;
  if (e.metaKey || e.ctrlKey || e.altKey || !/^[0-9]$/.test(e.key)) return;
  e.preventDefault();
  nPress(+e.key);
});
if (!oEl("oHome").hidden) nRenderHome();
