/* Les parties commencées dans une version précédente doivent continuer. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { PARTIES, casses, partie, vit } from "./outils.mjs";

for (const n of PARTIES)
  test(`la partie « ${n} » de la version 18 reprend et vit 120 jours`, () => {
    const E = partie(n),
      t = E.t,
      b = E.bats.length;
    vit(E, 120);
    assert.ok(E.t > t + 119);
    assert.ok(E.bats.length >= b, "un bâtiment a disparu");
    assert.deepEqual(casses(E), []);
    const F = JSON.parse(JSON.stringify(E, (k, v) => (k == "net" || k == "carte" ? undefined : v)));
    assert.deepEqual(casses(F), []);
  });
