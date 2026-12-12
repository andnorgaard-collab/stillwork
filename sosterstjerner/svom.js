/* Charlies svømmeregning: Stævnedagen. Otte opgaver i rækkefølge gennem en stævnedag,
   fra bussen ankommer til træningsplanen bagefter. 3. klasses niveau i tre trin.
   Ingen oplæsning her. Stjerner og dagserie lægges i Charlies fælles state fra app.js,
   resten gemmes i sin egen nøgle (sisterStarsSwim). Opgavedelen kan køres i Node. */

const S_KEY = "sisterStarsSwim";
const S_LEVELS = [null,
  { name:"Opvarmning", text:"Tal op til 100" },
  { name:"Stævne", text:"Tal op til 200" },
  { name:"Mesterskab", text:"Tal op til 1000" }
];
const S_MATES = ["Ida","Freja","Alma","Ella","Maja","Clara","Liva","Nora","Agnes","Emma","Sofie","Karla"];
const S_MINE = [["50fri","50 m fri"],["50ryg","50 m ryg"],["50bryst","50 m bryst"],["25fly","25 m butterfly"],["50fly","50 m butterfly"],["100fri","100 m fri"]];
/* Charlies egne bedste tider fra stævneresultaterne (25 m bassin, september 2026), afrundet til hele sekunder.
   Gælder, indtil der skrives en nyere tid under "Dine bedste tider". */
const S_KNOWN = { "50ryg":52, "50bryst":59, "25fly":25, "50fly":58, "100fri":99 };
const S_RIGHT = ["Ja! Lige i mål!","Sådan! Det passer!","Plask! Rigtigt!","Flot regnet!","Topsvømmet!","Præcis!"];

const sRnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sPick = list => list[Math.floor(Math.random() * list.length)];
const sShuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
const sClock = mins => `${Math.floor(mins / 60)}.${String(mins % 60).padStart(2, "0")}`;
function sMates(n) { return sShuffle(S_MATES).slice(0, n); }
function sDistinct(n, lo, hi) { const out = new Set(); while (out.size < n) out.add(sRnd(lo, hi)); return [...out]; }
function sMinSek(sec) { const m = Math.floor(sec / 60), s = sec % 60; return m ? `${m} min og ${s} sek` : `${s} sek`; }

/* ---------- Opgaverne. Hver giver tekst, svar, et tip efter første fejl og en udregning efter anden. ---------- */

function sTaskClock(l) {
  let start, wait;
  if (l === 1) { start = sRnd(8, 10) * 60 + sPick([0, 5, 10, 15, 20]); wait = sPick([10, 15, 20, 25, 30, 35]); }
  else if (l === 2) { start = sRnd(8, 10) * 60 + sPick([30, 35, 40, 45, 50]); wait = sPick([15, 20, 25, 30, 35, 40]); if ((start % 60) + wait <= 60) wait += 20; }
  else { start = sRnd(8, 9) * 60 + sPick([35, 40, 45, 50, 55]); wait = sRnd(9, 20) * 5; }
  const end = start + wait;
  const parts = [];
  let t = start;
  while (t < end) { const next = Math.min(end, (Math.floor(t / 60) + 1) * 60); parts.push([t, next]); t = next; }
  const steps = parts.length === 1
    ? `Tæl i femmere: ${Array.from({ length:wait / 5 }, (_, i) => sClock(start + (i + 1) * 5)).join(", ")}. Det er ${wait / 5} femmere, og ${wait / 5} × 5 = ${wait} minutter.`
    : parts.map(([a, b]) => `Fra ${sClock(a)} til ${sClock(b)} er ${b - a} min.`).join(" ") + ` ${parts.map(([a, b]) => b - a).join(" + ")} = ${wait}.`;
  return {
    kind:"clock", kicker:`KL. ${sClock(start)} · ANKOMST`,
    story:`Bussen holder foran svømmehallen kl. <b>${sClock(start)}</b>. Charlies første løb starter kl. <b>${sClock(end)}</b>.`,
    question:"Hvor mange minutter er der, til hun skal svømme?", answer:wait, unit:"min",
    hint: parts.length === 1 ? "Tæl op i femmere fra det første klokkeslæt." : `Tæl først op til kl. ${sClock(parts[0][1])}. Læg så resten til.`,
    steps
  };
}

function sTaskLaps(l) {
  const pool = l === 3 && Math.random() < .4 ? 50 : 25;
  const n = l === 1 ? sRnd(2, 4) : l === 2 ? sRnd(3, 8) : pool === 50 ? sRnd(3, 10) : sRnd(6, 16);
  const seq = Array.from({ length:n }, (_, i) => (i + 1) * pool);
  const count = n <= 10 ? `Tæl ${pool} ad gangen: ${seq.join(", ")}.` : `${n} × ${pool} = ${n * pool}.`;
  if (Math.random() < .5) {
    return {
      kind:"laps", kicker:"OPVARMNING",
      story:`Til opvarmningen svømmer Charlie <b>${n} baner</b>. Bassinet er <b>${pool} meter</b> langt.`,
      question:"Hvor mange meter svømmer hun i alt?", answer:n * pool, unit:"m",
      hint:`Hver bane er ${pool} m. Tæl ${pool} ad gangen, én gang for hver bane.`,
      steps:`${count} ${n} × ${pool} = ${n * pool} m.`
    };
  }
  return {
    kind:"laps", kicker:"OPVARMNING",
    story:`Træneren råber: "Svøm <b>${n * pool} meter</b>!" Bassinet er <b>${pool} meter</b> langt.`,
    question:"Hvor mange baner skal Charlie svømme?", answer:n, unit:"baner",
    hint:`Tæl ${pool}, ${pool * 2}, ${pool * 3} … og hold styr på, hvor mange gange du tæller.`,
    steps:`${count} Det var ${n} gange. ${n} × ${pool} = ${n * pool}.`
  };
}

function sMakeHeat(l) {
  const n = l === 1 ? 3 : 4;
  const [lo, hi, event] = l === 1 ? [18, 34, "25 m fri"] : l === 2 ? [38, 72, sPick(["50 m fri", "50 m ryg", "50 m bryst"])] : [78, 140, sPick(["100 m fri", "100 m ryg", "100 m medley"])];
  let times;
  do { times = sDistinct(n, lo, hi); } while (l === 1 && Math.abs([...times].sort((a, b) => a - b)[1] - Math.min(...times)) > 9);
  const names = ["Charlie", ...sMates(n - 1)];
  const lanes = sShuffle(names.map((name, i) => ({ name, time:times[i] }))).map((s, i) => ({ ...s, lane:i + 1 }));
  return { event, lanes, sorted:[...lanes].sort((a, b) => a.time - b.time) };
}
function sBoard(heat) {
  return `<div class="s-board"><div class="s-board-head"><span>HEAT 1 · ${heat.event.toUpperCase()}</span><span>TID</span></div>${heat.lanes.map(s => `<div class="s-board-row ${s.name === "Charlie" ? "me" : ""}"><span><i>${s.lane}</i>${s.name}</span><b>${s.time} sek</b></div>`).join("")}</div>`;
}

function sTaskHeat(l, ctx) {
  const heat = ctx.heat;
  const win = heat.sorted[0];
  return {
    kind:"heat", kicker:`HEAT 1 · ${heat.event.toUpperCase()}`,
    story:`Resultattavlen lyser op efter første heat.${sBoard(heat)}`,
    question:"Hvem vandt heatet?", choices:heat.lanes.map(s => s.name), answer:win.name,
    hint:"I svømning vinder den laveste tid. Find det mindste tal på tavlen.",
    steps:`${win.time} sek er den laveste tid. ${win.name} vandt.`
  };
}

function sTaskGap(l, ctx) {
  const heat = ctx.heat;
  const a = heat.sorted[0], b = l === 1 ? heat.sorted[1] : heat.sorted[heat.sorted.length - 1];
  const d = b.time - a.time;
  const up = Math.ceil(a.time / 10) * 10;
  const steps = up > a.time && up < b.time
    ? `Fra ${a.time} til ${up} er ${up - a.time}. Fra ${up} til ${b.time} er ${b.time - up}. ${up - a.time} + ${b.time - up} = ${d}.`
    : `${b.time} − ${a.time} = ${d}.`;
  return {
    kind:"gap", kicker:`HEAT 1 · ${heat.event.toUpperCase()}`,
    story:`Samme heat. ${a.name} kom først i mål, og ${b.name} kom ${l === 1 ? "lige efter" : "sidst"}.${sBoard(heat)}`,
    question:`Hvor mange sekunder hurtigere var ${a.name} end ${b.name}?`, answer:d, unit:"sek",
    hint:`Tæl op fra ${a.time} til ${b.time}. Det er nemmest at hoppe til ${up > a.time && up < b.time ? up : "næste tier"} først.`,
    steps
  };
}

function sTaskImprove(l, ctx) {
  const mine = S_MINE.filter(([id]) => ctx.mine[id] > 0);
  const d = l === 1 ? sRnd(1, 5) : l === 2 ? sRnd(3, 9) : sRnd(6, 19);
  if (mine.length && Math.random() < .75) {
    const d = l === 1 ? sRnd(1, 3) : l === 2 ? sRnd(2, 6) : sRnd(3, 9);
    const [id, label] = sPick(mine);
    const t = ctx.mine[id];
    if (t - d > 5 && Math.random() < .5) {
      return {
        kind:"improve", kicker:`DIN TID · ${label.toUpperCase()}`,
        story:`Din rekord i <b>${label}</b> er <b>${t} sek</b>. Træneren tror på, at du kan svømme <b>${d} sekunder hurtigere</b> i dag.`,
        question:"Hvad bliver din nye rekord så?", answer:t - d, unit:"sek",
        hint:`Hurtigere betyder en lavere tid. Træk ${d} fra ${t}.`,
        steps:`${t} − ${d} = ${t - d}. Din nye rekord bliver ${t - d} sek.`
      };
    }
    if (t - d > 5) {
      return {
        kind:"improve", kicker:`DIN TID · ${label.toUpperCase()}`,
        story:`Din rekord i <b>${label}</b> er <b>${t} sek</b>. Dit mål til næste stævne er <b>${t - d} sek</b>.`,
        question:"Hvor mange sekunder skal du blive hurtigere?", answer:d, unit:"sek",
        hint:`Tæl op fra ${t - d} til ${t}.`,
        steps:`${t} − ${t - d} = ${d}.`
      };
    }
  }
  const [lo, hi, event] = l === 1 ? [24, 45, "25 m ryg"] : l === 2 ? [48, 79, "50 m bryst"] : [96, 160, "100 m fri"];
  let last = sRnd(lo, hi);
  if (l > 1 && last % 10 >= d) last = last - (last % 10) + sRnd(0, d - 1);
  const now = last - d;
  return {
    kind:"improve", kicker:`CHARLIES LØB · ${event.toUpperCase()}`,
    story:`Ved sidste stævne svømmede Charlie ${event} på <b>${last} sek</b>. I dag stopper uret på <b>${now} sek</b>. Ny rekord!`,
    question:"Hvor mange sekunder hurtigere var hun i dag?", answer:d, unit:"sek",
    hint:`Tæl op fra ${now} til ${last}.`,
    steps:`${last} − ${now} = ${d}. Hun var ${d} sek hurtigere.`
  };
}

function sTaskMinSek(l) {
  const name = sPick(["Charlie", ...sMates(2)]);
  const event = sPick(["100 m ryg", "100 m fri", "100 m bryst", "200 m fri"]);
  const forward = l === 1 || Math.random() < .55;
  const mins = l === 3 ? sRnd(1, 2) + (Math.random() < .2 ? 1 : 0) : 1;
  const s = l === 1 ? sRnd(2, 29) : sRnd(5, 59);
  const total = mins * 60 + s;
  const sixties = Array(mins).fill(60).join(" + ");
  if (forward) {
    return {
      kind:"minsek", kicker:`LANG DISTANCE · ${event.toUpperCase()}`,
      story:`${name} svømmer ${event} på <b>${mins} min og ${s} sek</b>. Speakeren vil råbe tiden i sekunder.`,
      question:"Hvor mange sekunder er det?", answer:total, unit:"sek",
      hint:`1 minut er 60 sekunder.${mins > 1 ? ` ${mins} minutter er ${mins} gange 60.` : ""} Læg sekunderne til bagefter.`,
      steps:`${mins > 1 ? `${sixties} = ${mins * 60}.` : "1 minut er 60 sek."} ${mins * 60} + ${s} = ${total} sek.`
    };
  }
  return {
    kind:"minsek", kicker:`LANG DISTANCE · ${event.toUpperCase()}`,
    story:`Uret viser <b>${total} sek</b>, da ${name} slår ud i ${event}. Træneren skriver det som minutter og sekunder.`,
    question:`${mins} min og hvor mange sekunder?`, answer:s, unit:"sek",
    hint:`1 minut er 60 sekunder. Træk ${mins > 1 ? `${mins} × 60 = ${mins * 60}` : "60"} fra ${total}.`,
    steps:`${total} − ${mins * 60} = ${s}. Det er ${mins} min og ${s} sek.`
  };
}

function sTaskRelay(l) {
  const n = l === 1 ? 2 : l === 2 ? 3 : 4;
  const [lo, hi, leg] = l === 1 ? [18, 29, 25] : l === 2 ? [17, 32, 25] : [36, 58, 50];
  const team = sShuffle(["Charlie", ...sMates(n - 1)]).map(name => ({ name, time:sRnd(lo, hi) }));
  const total = team.reduce((s, m) => s + m.time, 0);
  let run = team[0].time;
  const steps = team.slice(1).map(m => { const line = `${run} + ${m.time} = ${run + m.time}.`; run += m.time; return line; }).join(" ");
  return {
    kind:"relay", kicker:`HOLDKAP · ${n} × ${leg} M`,
    story:`Charlies hold svømmer holdkap. Hver svømmer tager ${leg} m.<div class="s-relay">${team.map((m, i) => `<div class="${m.name === "Charlie" ? "me" : ""}"><small>${i + 1}. SVØMMER</small><strong>${m.name}</strong><b>${m.time} sek</b></div>`).join("")}</div>`,
    question:"Hvad bliver holdets samlede tid?", answer:total, unit:"sek",
    hint: n === 2 ? "Læg de to tider sammen. Start med tierne, så enerne." : "Læg to tider sammen ad gangen, og læg så den næste til.",
    steps
  };
}

function sTaskTraining(l) {
  if (l === 1) {
    const v = sRnd(0, 2);
    if (v === 0) { const w = sRnd(2, 5); return { kind:"training", kicker:"EFTER STÆVNET", story:`Charlie træner <b>2 gange</b> om ugen.`, question:`Hvor mange træninger bliver det på ${w} uger?`, answer:2 * w, unit:"gange", hint:`Tæl 2 ad gangen, én gang for hver uge.`, steps:`${Array.from({ length:w }, (_, i) => (i + 1) * 2).join(", ")}. ${w} × 2 = ${2 * w}.` }; }
    const per = v === 1 ? 10 : 5, n = sRnd(2, 6);
    return { kind:"training", kicker:"EFTER STÆVNET", story:`Til hver træning svømmer Charlie <b>${per} baner</b>.`, question:`Hvor mange baner svømmer hun på ${n} træninger?`, answer:per * n, unit:"baner", hint:`Tæl ${per} ad gangen, én gang for hver træning.`, steps:`${Array.from({ length:n }, (_, i) => (i + 1) * per).join(", ")}. ${n} × ${per} = ${per * n}.` };
  }
  if (l === 2) {
    const a = sPick([2, 3, 4, 5, 10]), b = sRnd(3, 10);
    if (Math.random() < .5) return { kind:"training", kicker:"EFTER STÆVNET", story:`Træneren deler <b>${a * b} svømmebriller</b> ud. Der er <b>${a}</b> i hver pose.`, question:"Hvor mange poser er der?", answer:b, unit:"poser", hint:`Hvor mange gange ${a} giver ${a * b}? Tæl ${a} ad gangen.`, steps:`${Array.from({ length:b }, (_, i) => (i + 1) * a).join(", ")}. Det er ${b} gange. ${a * b} : ${a} = ${b}.` };
    return { kind:"training", kicker:"EFTER STÆVNET", story:`Charlie svømmer <b>${b} baner</b> til hver træning. Hun træner <b>${a} gange</b> i denne uge.`, question:"Hvor mange baner bliver det i alt?", answer:a * b, unit:"baner", hint:`Det er ${a} × ${b}. Brug tabellen, eller læg ${b} sammen ${a} gange.`, steps:`${Array(a).fill(b).join(" + ")} = ${a * b}. ${a} × ${b} = ${a * b}.` };
  }
  const v = sRnd(0, 2);
  if (v === 0) { const n = sRnd(4, 12), t = sRnd(2, 3); return { kind:"training", kicker:"EFTER STÆVNET", story:`Charlie svømmer <b>${n} baner à 25 m</b> til hver træning. Hun træner <b>${t} gange</b> om ugen.`, question:"Hvor mange meter svømmer hun på en uge?", answer:n * 25 * t, unit:"m", hint:"Find først, hvor mange meter én træning er. Gang så med antal træninger.", steps:`${n} × 25 = ${n * 25} m pr. træning. ${n * 25} × ${t} = ${n * 25 * t} m.` }; }
  const a = sRnd(3, 9), b = sRnd(4, 10);
  if (v === 1) return { kind:"training", kicker:"EFTER STÆVNET", story:`Klubben har <b>${a * b} badehætter</b>. De skal fordeles ligeligt på <b>${a} hold</b>.`, question:"Hvor mange badehætter får hvert hold?", answer:b, unit:"stk", hint:`Hvilket tal gange ${a} giver ${a * b}?`, steps:`${a} × ${b} = ${a * b}, så ${a * b} : ${a} = ${b}.` };
  return { kind:"training", kicker:"EFTER STÆVNET", story:`Holdet træner <b>${a} gange</b> om ugen i <b>${b} uger</b> op til næste stævne.`, question:"Hvor mange træninger er det?", answer:a * b, unit:"gange", hint:`Det er ${a} × ${b}.`, steps:`${a} × ${b} = ${a * b}.` };
}

/* En stævnedag: altid samme rækkefølge, så det føles som en historie. */
function sMakeMeet(level, mine = {}) {
  const ctx = { mine, heat:sMakeHeat(level) };
  return [sTaskClock, sTaskLaps, sTaskHeat, sTaskGap, sTaskImprove, sTaskMinSek, sTaskRelay, sTaskTraining].map(fn => fn(level, ctx));
}
function sMedal(firstTry) { return firstTry >= 7 ? "gold" : firstTry >= 5 ? "silver" : "bronze"; }
/* Tider skrives som "47" eller "1:05" / "1.05". */
function sParseTime(text) {
  const t = String(text || "").trim().replace(",", ".");
  if (!t) return 0;
  const m = t.match(/^(\d{1,2})[:.](\d{1,2})$/);
  if (m) return +m[1] * 60 + +m[2];
  return /^\d{1,3}$/.test(t) ? +t : NaN;
}

if (typeof module !== "undefined") module.exports = { sMakeMeet, sMedal, sParseTime };

/* ---------- Skærmene ---------- */
if (typeof document !== "undefined") (function swimUi() {
  const S_DEFAULT = { level:1, unlocked:1, meets:0, medals:{ gold:0, silver:0, bronze:0 }, bestFirstTry:0, mine:{} };
  const MEDAL = { gold:["🥇","Guld"], silver:["🥈","Sølv"], bronze:["🥉","Bronze"] };
  const el = id => document.getElementById(id);
  let s = load();
  let meet = null;

  function load() { try { const v = JSON.parse(localStorage.getItem(S_KEY)) || {}; return { ...S_DEFAULT, ...v, medals:{ ...S_DEFAULT.medals, ...(v.medals || {}) }, mine:{ ...S_KNOWN, ...(v.mine || {}) } }; } catch { return { ...S_DEFAULT, medals:{ ...S_DEFAULT.medals }, mine:{ ...S_KNOWN } }; } }
  function save() { try { localStorage.setItem(S_KEY, JSON.stringify(s)); } catch {} }
  function medalLine() { const m = s.medals; return s.meets ? `${m.gold} 🥇 · ${m.silver} 🥈 · ${m.bronze} 🥉` : "Ingen stævner endnu"; }

  function renderEntry() { const e = el("swimEntryMedals"); if (e) e.textContent = medalLine(); }

  function showHome() {
    meet = null;
    el("sHome").hidden = false; el("sPlay").hidden = true; el("sDone").hidden = true;
    el("sLevelChip").textContent = `NIVEAU ${s.level} · ${S_LEVELS[s.level].name.toUpperCase()}`;
    el("sLevels").innerHTML = [1, 2, 3].map(n => `<button class="s-level ${n === s.level ? "on" : ""}" data-l="${n}" ${n > s.unlocked ? "disabled" : ""}><strong>${n > s.unlocked ? "🔒" : n}</strong><span>${S_LEVELS[n].name}</span><small>${n > s.unlocked ? "Vind guld for at åbne" : S_LEVELS[n].text}</small></button>`).join("");
    el("sMedalCount").innerHTML = ["gold", "silver", "bronze"].map(k => `<div><span>${MEDAL[k][0]}</span><strong>${s.medals[k]}</strong><small>${MEDAL[k][1].toUpperCase()}</small></div>`).join("") + `<div><span>🏊‍♀️</span><strong>${s.meets}</strong><small>STÆVNER</small></div>`;
    el("sMine").innerHTML = S_MINE.map(([id, label]) => `<label><span>${label}</span><input inputmode="decimal" data-id="${id}" placeholder="–" value="${s.mine[id] ? (s.mine[id] >= 60 ? `${Math.floor(s.mine[id] / 60)}:${String(s.mine[id] % 60).padStart(2, "0")}` : s.mine[id]) : ""}"></label>`).join("");
    renderEntry();
  }

  function open() {
    showView("swimView");
    document.body.classList.add("swim-mode");
    showHome();
  }
  function close() {
    document.body.classList.remove("swim-mode");
    showView("homeView");
    renderHome();
  }

  function start() {
    meet = { tasks:sMakeMeet(s.level, s.mine), index:0, tries:0, firstTry:0, stars:0, typed:"", locked:false, level:s.level };
    el("sHome").hidden = true; el("sDone").hidden = true; el("sPlay").hidden = false;
    show();
    window.scrollTo({ top:0 });
  }
  const task = () => meet.tasks[meet.index];

  function renderPool() {
    const n = meet.tasks.length;
    el("sPool").style.setProperty("--p", meet.index / n);
    el("sPoolMarks").innerHTML = meet.tasks.map((_, i) => `<i class="${i < meet.index ? "done" : i === meet.index ? "now" : ""}"></i>`).join("");
  }

  function show() {
    const t = task();
    meet.tries = 0; meet.typed = ""; meet.locked = false;
    const card = el("sCard");
    card.classList.remove("right", "pop", "help");
    void card.offsetWidth; card.classList.add("pop");
    el("sKicker").textContent = `${meet.index + 1} / ${meet.tasks.length} · ${t.kicker}`;
    el("sStory").innerHTML = t.story;
    el("sQuestion").textContent = t.question;
    el("sFeedback").className = "s-feedback"; el("sFeedback").textContent = "";
    el("sAnswer").hidden = !!t.choices;
    if (t.choices) el("sPad").innerHTML = `<div class="s-choices">${t.choices.map(c => `<button class="s-choice" data-c="${c}">${c}</button>`).join("")}</div>`;
    else el("sPad").innerHTML = `<div class="s-keys">${[1,2,3,4,5,6,7,8,9].map(n => `<button class="s-key" data-k="${n}">${n}</button>`).join("")}<button class="s-key fn" data-k="back" aria-label="Slet">⌫</button><button class="s-key" data-k="0">0</button><button class="s-key ok" data-k="ok">OK</button></div>`;
    renderTyped();
    renderPool();
  }

  function renderTyped() {
    const t = task();
    el("sTyped").textContent = meet.typed || "?";
    el("sTyped").classList.toggle("empty", !meet.typed);
    el("sUnit").textContent = t.unit || "";
  }

  function key(k) {
    if (!meet || meet.locked || task().choices) return;
    if (k === "back") meet.typed = meet.typed.slice(0, -1);
    else if (k === "ok") { if (meet.typed) answer(+meet.typed); return; }
    else if (meet.typed.length < 4) meet.typed = (meet.typed === "0" ? "" : meet.typed) + k;
    renderTyped();
  }

  function answer(value) {
    const t = task();
    if (meet.locked) return;
    const fb = el("sFeedback");
    if (value === t.answer || String(value) === String(t.answer)) {
      meet.locked = true;
      const stars = meet.tries === 0 ? 3 : meet.tries === 1 ? 2 : 1;
      if (meet.tries === 0) meet.firstTry += 1;
      meet.stars += stars;
      state.stars += stars; saveState();
      const starsEl = document.getElementById("starsValue"); if (starsEl) starsEl.textContent = state.stars;
      el("sCard").classList.add("right");
      fb.className = "s-feedback good";
      fb.innerHTML = `<strong>${sPick(S_RIGHT)}</strong> +${stars} ★`;
      if (t.choices) el("sPad").querySelector(`[data-c="${t.answer}"]`)?.classList.add("right");
      playSuccess();
      meet.index += 1;
      renderPool();
      setTimeout(() => { if (!meet) return; if (meet.index >= meet.tasks.length) finish(); else show(); }, 1700);
      return;
    }
    meet.tries += 1;
    playTone(200, .1, "triangle");
    const card = el("sCard");
    card.classList.remove("shake"); void card.offsetWidth; card.classList.add("shake");
    if (t.choices) el("sPad").querySelector(`[data-c="${value}"]`)?.classList.add("wrong");
    meet.typed = ""; if (!t.choices) renderTyped();
    if (meet.tries === 1) { fb.className = "s-feedback tip"; fb.innerHTML = `<strong>Ikke helt. Tip:</strong> ${t.hint}`; }
    else { card.classList.add("help"); fb.className = "s-feedback help"; fb.innerHTML = `<strong>Sådan regner man den:</strong> ${t.steps} <em>${t.choices ? "Tryk på det rigtige navn." : "Skriv svaret og tryk OK."}</em>`; }
  }

  function finish() {
    const medal = sMedal(meet.firstTry);
    s.meets += 1; s.medals[medal] += 1;
    s.bestFirstTry = Math.max(s.bestFirstTry || 0, meet.firstTry);
    let unlocked = false;
    if (medal === "gold" && meet.level === s.unlocked && s.unlocked < 3) { s.unlocked += 1; unlocked = true; }
    save();
    state.stars += 5;
    const day = registerPlayDay(); saveState();
    const starsEl = document.getElementById("starsValue"); if (starsEl) starsEl.textContent = state.stars;
    const streakEl = document.getElementById("streakValue"); if (streakEl) streakEl.textContent = liveStreak();
    document.getElementById("streakPill")?.classList.toggle("cold", !playedToday());
    el("sPlay").hidden = true; el("sDone").hidden = false;
    el("sDoneMedal").textContent = MEDAL[medal][0];
    el("sDoneTitle").textContent = medal === "gold" ? "Guld til Charlie!" : medal === "silver" ? "Sølv! Flot stævne!" : "Bronze! Du kom i mål!";
    const streak = day.started ? (state.streak > 1 ? ` Det er ${state.streak} dage i træk! 🔥` : " Ilden er tændt i dag! 🔥") : "";
    el("sDoneText").textContent = `${meet.firstTry} af ${meet.tasks.length} rigtige i første forsøg og ${meet.stars + 5} stjerner.${streak}`;
    el("sDoneNext").textContent = unlocked ? `Nyt niveau åbnet: ${S_LEVELS[s.unlocked].name}! Du kan vælge det på forsiden af stævnet.` : medal === "gold" ? "Guld giver point til holdet. Prøv et nyt stævne, opgaverne er nye hver gang." : "Hver gang du regner, bliver det lidt lettere. Ligesom træning i vandet.";
    if (unlocked) s.level = s.unlocked, save();
    launchConfetti(); playFanfare();
    meet = null;
  }

  /* Hændelser */
  el("swimEntry").addEventListener("click", open);
  el("sBack").addEventListener("click", () => { if (meet && !el("sPlay").hidden) showHome(); else close(); });
  el("sStart").addEventListener("click", start);
  el("sAgain").addEventListener("click", start);
  el("sDoneHome").addEventListener("click", showHome);
  el("sLevels").addEventListener("click", e => { const b = e.target.closest(".s-level"); if (b && !b.disabled) { s.level = +b.dataset.l; save(); showHome(); } });
  el("sPad").addEventListener("click", e => {
    const k = e.target.closest(".s-key"); if (k) return key(k.dataset.k);
    const c = e.target.closest(".s-choice"); if (c && meet && !meet.locked && !c.classList.contains("wrong")) answer(c.dataset.c);
  });
  el("sMine").addEventListener("change", e => {
    const input = e.target.closest("input"); if (!input) return;
    const v = sParseTime(input.value);
    if (Number.isNaN(v) || v > 600) { input.classList.add("bad"); return; }
    input.classList.remove("bad");
    if (v) s.mine[input.dataset.id] = v; else delete s.mine[input.dataset.id];
    save();
    el("sMineSaved").textContent = "Gemt. Dine tider dukker op i opgaverne.";
  });
  el("homeButton").addEventListener("click", () => { if (document.body.classList.contains("swim-mode")) close(); });
  document.addEventListener("keydown", e => {
    if (!document.body.classList.contains("swim-mode") || !meet || el("sPlay").hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest && e.target.closest("input")) return;
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); key(e.key); }
    else if (e.key === "Backspace") { e.preventDefault(); key("back"); }
    else if (e.key === "Enter") { e.preventDefault(); key("ok"); }
  });
  /* Ny visning skifter væk fra svømning: fjern klassen, så tasterne ikke fanges. */
  document.querySelectorAll("#switchButton, .pick-card").forEach(b => b.addEventListener("click", () => document.body.classList.remove("swim-mode")));
  renderEntry();
  if (location.hash === "#svom") open();
})();
