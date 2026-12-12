/* Skriver alle sætninger, Ophelias spil kan sige, som JSON-liste til stdout.
   Bruges af lav-tale.py. Kør: node tools/saetninger.js */
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "..");
const { SAY, sentences } = require(path.join(dir, "tale.js"));

const oph = fs.readFileSync(path.join(dir, "ophelia.js"), "utf8");
const words = [...oph.slice(oph.indexOf("const O_WORDS"), oph.indexOf("const O_ROUND")).matchAll(/\["([^"]+)","/g)].map(m => m[1]);
const keys = [...oph.match(/const O_ROWS = \[([^\]]+)\]/)[1].replace(/[",\s]/g, "")];
const tal = fs.readFileSync(path.join(dir, "tal.js"), "utf8");
const things = [...tal.slice(tal.indexOf("const N_THINGS"), tal.indexOf("];", tal.indexOf("const N_THINGS"))).matchAll(/\["[^"]+","([^"]+)"\]/g)].map(m => m[1]);
const nums = Array.from({ length:20 }, (_, i) => i + 1);

const trains = [];
for (const max of [5, 10, 15, 20]) {
  const len = Math.min(5, max);
  for (let lo = 1; lo <= max - len + 1; lo++) trains.push(Array.from({ length:len }, (_, k) => lo + k));
}

const out = new Set();
const add = (key, ...args) => SAY[key].forEach(fn => sentences(fn(...args)).forEach(s => out.add(s)));
for (const w of words) {
  const L = w[0].toUpperCase();
  add("oAsk", w); add("oRight", w, L); add("oHelp", w, L);
  for (const X of keys) add("oWrong", w, X);
}
add("oDone"); add("oDonePerfect"); add("nCountAlong"); add("nDone"); add("nDonePerfect");
for (const p of things) add("nAskCount", p);
for (const n of nums) { add("nNumber", n); add("nCounted", n); add("nAskFind", n); add("nRight", n); add("nWrong", n); add("nHelpCount", n); add("nHelpFind", n); add("nLevelUp", n); }
for (const cars of trains) { add("nRightTrain", cars); for (const gap of cars) { add("nAskTrain", cars, gap); add("nHelpTrain", cars, gap); } }
process.stdout.write(JSON.stringify([...out].sort((a, b) => a.localeCompare(b, "da")), null, 1));
