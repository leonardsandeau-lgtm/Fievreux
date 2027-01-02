/* Une ancienne partie garde ses salles d'imagerie deux ans, et une chute de recettes s'explique. */
import assert from "node:assert/strict";
import { test } from "node:test";
import * as M from "../../js/moteur.js";
import * as RC from "../../js/recettes.js";
import * as RE from "../../js/regles.js";
import { partie } from "./outils.mjs";
test("les anciennes salles d'imagerie ferment peu à peu, et la règle ne s'annonce qu'une fois", () => {
  const E = partie("seul"),
    b = E.bats.find((b) => b.k == "ima" && b.ok);
  assert.ok(E.maj);
  if (b) {
    assert.equal(RE.vieux(E, b), 2 * b.niv);
    E.t += 800;
    assert.equal(RE.vieux(E, b), 0);
  }
  const F = M.rouvre(M.range(E));
  assert.equal(F.rg, RE.REG);
  assert.equal(F.maj.n, E.maj.n);
});
test("une baisse nette se voit, une semaine creuse non", () => {
  const E = partie("seul"),
    L = (r, x = {}) => ({ r, s: { med: r }, pl: 100, tr: 5, dh: 1, tj: 2, lg: 1, usa: 60, ...x });
  E.rc = [...Array(9)].map(() => L(1000)).concat(L(700), L(1000), L(1000));
  assert.equal(RC.baisse(E), 0);
  E.rc = [...Array(9)].map(() => L(1000)).concat([...Array(3)].map(() => L(700, { tr: 30 })));
  assert.ok(Math.abs(RC.baisse(E) - 0.3) < 1e-9);
  assert.equal(RC.causes(E)[0].t, "Patients envoyés ailleurs");
});
