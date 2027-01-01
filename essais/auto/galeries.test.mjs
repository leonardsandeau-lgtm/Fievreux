/* Les galeries : tracées d'un trait, affectées au propre ou au sale, et ce que le croisement change. */
import assert from "node:assert/strict";
import { test } from "node:test";
import * as M from "../../js/moteur.js";
import * as R from "../../js/reseau.js";
import * as L from "../../js/logistique.js";
import { partie, vit } from "./outils.mjs";

import { N } from "../../js/donnees.js";
/* une partie dont l'argent ne bloque rien, sans sous-sol */
const neuve = () => {
  const E = partie("seul");
  E.argent = 1e6;
  E.ss = undefined;
  E.netV = (E.netV || 0) + 1;
  return E;
};
/* un réseau d'un usage donné qui touche tous les services, décalé d'une case */
const reseau = (E, n, d) => {
  for (const b of E.bats) {
    const c = (b.z + d) * N + b.x + d;
    R.creuseTrace(E, R.tracee(E, R.rampe(E), c), n);
  }
};
test("on creuse depuis n'importe où, sans galerie voisine", () => {
  const E = neuve(),
    a = (E.ile.z0 + 2) * N + E.ile.x0 + 2,
    L1 = R.tracee(E, a, a + 4);
  assert.equal(L1.length, 5);
  const p = R.prixTrace(E, L1);
  assert.equal(p, 5 * R.PRIXGAL);
  const av = E.argent;
  assert.equal(R.creuseTrace(E, L1), p);
  assert.equal(E.argent, av - p);
  assert.ok(!R.net(E).A.has(a), "non reliée à la rampe");
});
test("changer l'usage d'une galerie coûte moins que la creuser, et la rebouche rembourse", () => {
  const E = neuve(),
    a = (E.ile.z0 + 2) * N + E.ile.x0 + 2;
  R.creuseTrace(E, [a], 1);
  assert.equal(R.prixTrace(E, [a], 3), R.PRIXTYPE);
  const av = E.argent;
  assert.ok(R.comble(E, a % N, (a / N) | 0));
  assert.equal(E.argent, av + R.PRIXGAL);
});
/* un local posé au plus près de la rampe, prêt tout de suite ; rend une case libre contre lui */
const local = (E, k) => {
  const r0 = R.rampe(E),
    L = [];
  for (let z = E.ile.z0; z <= E.ile.z1; z++)
    for (let x = E.ile.x0; x <= E.ile.x1; x++)
      if (R.peutLocal(E, k, x, z)) L.push([Math.abs(x - (r0 % N)) + Math.abs(z - ((r0 / N) | 0)), x, z]);
  const [, x, z] = L.sort((a, b) => a[0] - b[0])[0];
  R.poseLocal(E, k, x, z);
  E.ss.r.at(-1).f = E.t;
  const D = R.LOC[k];
  for (let j = -1; j <= D.h; j++)
    for (const i of [-1, D.w]) if (R.creusable(E, (z + j) * N + x + i) && j >= 0 && j < D.h) return (z + j) * N + x + i;
};
const essaie = (deux) => {
  const E = neuve();
  vit(E, 1);
  const q = local(E, "quai"),
    d = local(E, "dec");
  R.creuseTrace(E, R.tracee(E, R.rampe(E), q), 1);
  R.creuseTrace(E, R.tracee(E, R.rampe(E), d), deux ? 3 : 1);
  reseau(E, deux ? 2 : 1, 0);
  if (deux) reseau(E, 3, 1);
  E.netV++;
  const l = R.net(E).RT.filter((r) => r.t == "logi");
  return { E, x: L.croisement(E), bas: l.filter((r) => r.niv).length, n: l.length, rouge: R.net(E).cr.size };
};
test("deux réseaux séparés réduisent le croisement, un seul mélange tout", () => {
  const a = essaie(0),
    b = essaie(1);
  console.log(
    "un réseau",
    a.x.toFixed(2),
    a.bas,
    "/",
    a.n,
    a.rouge,
    "; deux réseaux",
    b.x.toFixed(2),
    b.bas,
    "/",
    b.n,
    b.rouge,
  );
  assert.ok(a.bas > 0 && b.bas > 0);
  assert.ok(b.x < a.x * 0.6);
});
test("une partie avec deux réseaux vit cent jours", () => {
  const { E } = essaie(1);
  vit(E, 100);
  assert.ok(Number.isFinite(E.argent));
});
