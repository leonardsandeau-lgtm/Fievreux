/* Les essais écrits au fil des versions, rejoués tels quels avec un hasard fixe. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { OBJ } from "../../js/estacade.js";
import { OBJETS } from "../../js/traces.js";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { brute, lance, PARTIES } from "./outils.mjs";

const dos = mkdtempSync(tmpdir() + "/plan-blanc-"),
  FICH = PARTIES.slice(0, 3).map((n) => {
    writeFileSync(`${dos}/${n}.json`, brute(n));
    return `${dos}/${n}.json`;
  });
const G = ["--import", "./essais/graine.mjs"],
  L = [
    ["organisation du code", ["outils/dependances.mjs"], /aucune dépendance circulaire, aucun dessin dans les règles/],
    ["textes hors de propos", [...G, "essais/propos.mjs", "1"], / relus, 0 hors de propos/],
    ["dessins", [...G, "essais/dessins.mjs"], / dessins, 0 en échec/],
    ["déplacer et démolir", [...G, "essais/demenage.mjs"], /^oui/m],
    ["quartiers", [...G, "essais/quartiers.mjs"], /^oui/m],
    ["trafic", [...G, "essais/trajets.mjs", ...FICH], /^oui/m],
    ["crue", [...G, "essais/crises.mjs", "0"], /./],
  ];
for (const [nom, args, attendu] of L)
  test(nom, { concurrency: true }, async () => {
    const { code, t } = await lance(args);
    assert.equal(code, 0, t.slice(-600));
    assert.match(t, attendu);
    assert.doesNotMatch(t, /^(non|NON)\b/m);
  });
test("chaque objet promis par les règles a son dessin", () => {
  for (const k of OBJETS) assert.ok(OBJ["d_" + k] || OBJ[k], k);
});
