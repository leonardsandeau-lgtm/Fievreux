/* Les crises de la carte : toutes se créent et se finissent, le rouge ne se gagne jamais sans perte, le choix extrême laisse des suites qui ont une fin. */
import assert from "node:assert/strict";
import { test } from "node:test";
import * as CS from "../../js/crises.js";
import * as CAB from "../../js/cables.js";
import * as SU from "../../js/suites.js";
import { partie, casses } from "./outils.mjs";
const joue = (E, k, it) => {
  E.cs = null;
  E.cartes = [];
  (E.csH ??= {}).pl = Object.fromEntries(Object.keys(CS.PLANS).map((z) => [z, 1]));
  CS.commence(E, k, { it });
  const c = E.cs,
    P = CS.plan(c);
  for (let i = 0; i < 9 && !c.fini; i++) {
    P.robot(E, c.cr, 2);
    CS.joue(E);
  }
  return c;
};
test("les vingt-trois crises vont au bout, à chaque vigilance", () => {
  const E = partie("seul");
  for (const k of Object.keys(CS.PLANS))
    for (const it of [0, 1, 2]) {
      const c = joue(E, k, it);
      assert.ok(c?.fini, `${k} ${it}`);
      assert.deepEqual(casses(c), [], k);
    }
});
test("un choix extrême laisse un service à rouvrir, et ses suites s'arrêtent", () => {
  const E = partie("seul");
  CS.commence(((E.cs = null), (E.cartes = []), E), "courant", { it: 2 });
  const c = E.cs,
    id = +Object.keys(c.cr.pm)[0];
  c.cr.gd = 0;
  const avant = { ...c.cr.au },
    A = CAB.aides(c.cr, id);
  assert.ok(CAB.decide(E, c.cr, "extreme", id));
  for (const b of A) assert.equal(c.cr.au[b], avant[b] + 1);
  assert.ok(A.length <= c.cr.be[id] + 1);
  assert.ok(CAB.manque(E, c.cr, "extreme", +Object.keys(c.cr.pm)[1]) || c.cr.xt);
  for (let i = 0; i < 9 && !c.fini; i++) CS.joue(E);
  assert.ok(E.sx.some((s) => s.k == "ouv"));
  assert.ok(E.sx.length <= 3);
  for (let i = 0; i < 90; i++) {
    E.t++;
    SU.passe(E);
  }
  assert.equal(E.sx.length, 0);
  assert.ok(!E.mq.some((m) => m.k == "suite"));
});
