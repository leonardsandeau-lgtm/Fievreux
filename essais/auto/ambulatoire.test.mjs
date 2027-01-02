/* l'hôpital de jour : aucun réglage ne gagne à tous les coups, et l'image dit ce que font les règles */
import test from "node:test";
import assert from "node:assert/strict";
import * as HJ from "../../js/ambulatoire.js";
import * as CS from "../../js/crises.js";
import { readFileSync } from "node:fs";
import { brute } from "./outils.mjs";

const hj = (o = {}) => ({
  h: 0,
  s: 0,
  a: 0,
  c: 0,
  n: 3,
  q: 20,
  qa: 0,
  abs: 0,
  nuit: 0,
  ca: 0,
  plein: 0,
  dl: 9,
  ve: 0,
  ...o,
});
const E = (o) => {
  const d = JSON.parse(brute("seul"));
  d.liste = { ...d.liste, cataracte: 10, chimio: 10, bilan: 60 };
  return { ...d, m: d.m || {}, hj: hj(o) };
};
test("un bilan à quatre examens rapporte plus, mais reçoit moins de malades", () => {
  const [a, b, c] = [2, 3, 4].map((n) => HJ.journee(E({ n })).venus);
  assert.ok(a >= b && b > c, `${a} ${b} ${c}`);
});
test("des rendez-vous en trop remplissent les fauteuils, et débordent certains jours", () => {
  assert.equal(HJ.journee(E()).pire, 0);
  assert.ok(HJ.journee(E({ s: 2 })).pire > 0);
  assert.ok(HJ.journee(E({ s: 1 })).venus >= HJ.journee(E()).venus);
});
test("chaque crise a sa scène sur la carte", () => {
  const src = readFileSync(new URL("../../js/sinistres.js", import.meta.url), "utf8");
  for (const k of Object.keys(CS.FAM)) assert.match(src, new RegExp(`\n  ${k}: \\{`), k);
});
