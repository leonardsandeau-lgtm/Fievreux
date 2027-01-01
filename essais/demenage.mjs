/* Déplacer et démolir : les patients restent, le terrain se libère, la caisse paie, la sauvegarde reprend.
   node --import ./essais/graine.mjs essais/demenage.mjs */
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";
import * as M from "../js/moteur.js";
import * as V from "../js/vie.js";
import * as DE from "../js/demenage.js";
import { SERV } from "../js/donnees.js";
let E = M.rouvre(gunzipSync(readFileSync(new URL("./parties/v18-seul.json.gz", import.meta.url))).toString());
const cases = (b) => E.g.filter((c) => c == -b.id).length;
const jours = (n) => {
  for (let i = 0; i < n * 20; i++) {
    M.avance(E, 0.05);
    V.vie(E);
    E.ev.length = 0;
    for (const c of [...E.cartes]) V.repond(E, c, 0);
  }
};
const place = (k) => {
  for (let z = E.ile.z0; z <= E.ile.z1; z++)
    for (let x = E.ile.x0; x <= E.ile.x1; x++) if (M.peutPoser(E, k, x, z) && M.trace(E, k, x, z)) return [x, z];
};
E.argent = 90000;
let b = E.bats
  .filter((b) => b.ok && !b.ch && SERV[b.k].g == "soin" && b.occ > 3 && place(b.k))
  .sort((a, c) => c.occ - a.occ)[0];
const [x, z] = place(b.k),
  t2 = SERV[b.k].t ** 2,
  av = [b.x, b.z],
  c0 = E.argent,
  occ = b.occ;
assert.equal(DE.deplace(E, b, x, z), 1);
assert.equal(cases(b), 2 * t2, "les deux emplacements sont réservés");
assert.ok(E.argent < c0, "la caisse paie");
jours(Math.ceil(DE.duree(b) / 2));
assert.deepEqual([b.x, b.z], av, "il travaille à sa place pendant le chantier");
assert.ok(b.occ > occ / 3, "il garde ses patients");
/* la partie est enregistrée puis reprise au milieu du chantier */
E = M.rouvre(M.range(E));
const id = b.id;
b = E.bats.find((b) => b.id == id);
jours(Math.ceil(DE.duree(b) / 2) + 2);
assert.deepEqual([b.x, b.z], [x, z], "il a déménagé");
assert.equal(cases(b), t2, "l'ancien terrain est libre");
assert.ok(b.occ > 0 && M.relie(E, b), "il soigne au nouvel endroit");
jours(10);
assert.ok(b.occ > occ / 3, "les patients arrivent toujours");
/* renoncer */
const q = place(b.k);
if (q) {
  assert.equal(DE.deplace(E, b, ...q), 1);
  assert.equal(DE.renonce(E, b), 1);
  assert.equal(cases(b), t2);
}
/* démolir un service plein : attendre le dernier patient */
const n = E.bats.length,
  r = DE.demolit(E, b);
assert.equal(r[0], "attend");
let j = 0;
while (E.bats.includes(b) && j++ < 200) jours(1);
assert.equal(E.bats.length, n - 1, "le bâtiment est démoli");
assert.equal(cases(b), 0);
console.log(`déplacement de ${b.k} en ${DE.duree(b)} jours pour ${DE.prix(b)} k€, démolition après ${j} jours`);
assert.equal(
  DE.demolit(
    E,
    E.bats.find((b) => b.k == "urg"),
  ),
  null,
  "les urgences ne se démolissent pas",
);
console.log("oui");
