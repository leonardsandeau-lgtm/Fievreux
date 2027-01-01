/* Logistique, hôpital de jour, cadres de pôle : le point neutre, et le sens de chaque choix. */
import assert from "node:assert/strict";
import { test } from "node:test";
import * as HJ from "../../js/ambulatoire.js";
import * as LO from "../../js/logistique.js";
import * as M from "../../js/moteur.js";
import * as PL from "../../js/poles.js";
import { effet } from "../../js/socle.js";
import { partie, vit } from "./outils.mjs";

const val = (L, cle) => L.filter((z) => z.cle == cle).reduce((s, z) => s + z.v, 0);
test("sans aucun réglage, la logistique ne change presque rien", () => {
  const E = vit(partie("seul"), 30),
    m = LO.modifs(E);
  assert.equal(val(m, "dot"), 0);
  for (const k of ["los", "ei", "dima", "dbloc"]) assert.ok(Math.abs(val(m, k) - 1) < 0.06, `${k} : ${val(m, k)}`);
  for (const k of ["fat", "usa"]) assert.ok(Math.abs(val(m, k)) < 1.2, `${k} : ${val(m, k)}`);
});
test("avec trop peu d'agents, les sacs s'entassent et les séjours s'allongent", () => {
  const E = vit(partie("seul"), 10);
  LO.regle(E, "plus:-5");
  vit(E, 40);
  assert.ok(E.lg.p.dec < 0.7);
  assert.ok(LO.tas(E)[1] >= 2);
  assert.ok(val(LO.modifs(E), "los") > 1.02);
  assert.ok(val(LO.modifs(E), "dot") > 0, "moins d'agents coûte moins");
});
test("un circuit prioritaire est servi avant les autres", () => {
  const E = vit(partie("seul"), 10);
  LO.regle(E, "plus:-4");
  LO.regle(E, "d:med:2");
  const r = LO.partage(E);
  assert.ok(r.med > r.lin * 1.3);
});
test("séparer le propre du sale se voit", () => {
  const E = vit(partie("seul"), 10);
  assert.equal(LO.croisement(E), 0.5);
  LO.regle(E, "h:dec:4");
  LO.regle(E, "h:lin:1");
  LO.regle(E, "h:med:3");
  assert.equal(LO.croisement(E), 0);
});
test("les anciennes livraisons de nuit sont gardées", () => {
  const E = partie("seul");
  E.fx.liv = 2;
  vit(E, 2);
  assert.equal(E.lg.h.lin, 4);
  assert.equal(E.fx.liv, 0);
});
test("l'hôpital de jour ne reçoit personne le week-end", () => {
  const E = vit(partie("seul"), 8);
  let w = 0,
    s = 0,
    avant = E.hj.ve;
  vit(E, 28, () => {
    /* le compteur du jour qui vient de finir */
    const j = (Math.floor(E.t) + 6) % 7,
      n = Math.max(0, E.hj.ve - avant);
    avant = E.hj.ve;
    if (j > 4) w += n;
    else s += n;
  });
  assert.ok(s > 20, `${s} venues en semaine`);
  assert.ok(w <= s * 0.03, `${w} venues le week-end`);
});
test("quatre examens par bilan rapportent plus que deux", () => assert.ok(HJ.BILANS[4][1] > HJ.BILANS[2][1] * 3));
test("un cadre change les chiffres de son pôle, et de lui seul", () => {
  const E = vit(partie("seul"), 2),
    med = E.bats.find((b) => b.k == "med"),
    chir = E.bats.find((b) => b.k == "chir");
  assert.equal(M.lien.pole(E, med), null);
  const i = PL.candidats(E, "med").findIndex((c) => c.tp != "forme");
  assert.ok(PL.prend(E, "med", i));
  assert.ok(M.lien.pole(E, med));
  assert.equal(M.lien.pole(E, chir), null);
});
test("les effets à durée limitée s'arrêtent", () => {
  const E = partie("seul");
  effet(E, "fat", 5, 3);
  const n = E.m.fat;
  vit(E, 6);
  assert.ok(E.tmp.every((z) => !(z.cle == "fat" && z.v == 5)));
  assert.ok(n >= 5 || n !== undefined);
});
