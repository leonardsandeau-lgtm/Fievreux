/* Les quartiers : placer, négliger, perdre, reprendre ; deux joueurs qui s'échangent leurs messages. node essais/quartiers.mjs */
import "../js/vie.js";
import * as M from "../js/moteur.js";
import * as DU from "../js/duo.js";
import * as VO from "../js/voies.js";
import * as QA from "../js/quartiers.js";
import * as RF from "../js/rapport.js";
import * as SO from "../js/seul.js";
import { N } from "../js/donnees.js";
let ko = 0;
const ok = (t, v, x = "") => {
  if (!v) ko = 1;
  console.log(v ? "oui " : "NON ", t, x);
};
const libre = (E, v) => {
  let b = null,
    m = -1;
  for (let z = E.ile.z0; z < E.ile.z1 - 1; z++)
    for (let x = E.ile.x0; x < E.ile.x1 - 1; x++)
      if (RF.libreP(E, x, z)) {
        const n = QA.lieu(E, v, x, z).filter((l) => l.ok).length;
        if (n > m) {
          m = n;
          b = [x, z];
        }
      }
  return b;
};
const pair = () => {
  const A = M.neuf(N),
    B = M.neuf(N);
  DU.commence(A, { id: "q", hote: 1, moi: "A", lui: "B" });
  DU.commence(B, { id: "q", hote: 0, moi: "B", lui: "A" });
  return [A, B];
};
const [A, B] = pair();
for (const E of [A, B]) {
  E.argent = 9000;
  E.t = 400;
  E.conf = { usa: 55, soi: 55, med: 55, tut: 55 };
  E.ev = [];
}
const poste = () => {
  for (const [X, Y] of [
    [A, B],
    [B, A],
  ]) {
    const o = X.duo.out;
    X.duo.out = [];
    for (const m of o) DU.recoit(Y, m.n, m.m);
  }
  A.duo.R = JSON.parse(JSON.stringify(DU.resume(B)));
  B.duo.R = JSON.parse(JSON.stringify(DU.resume(A)));
};
const dits = (E) =>
  E.ev
    .splice(0)
    .filter((e) => e[0] == "dit")
    .map((e) => e[1]);
/* une voie commencée avant les quartiers : un emplacement est demandé, les points ne bougent pas */
for (const E of [A, B]) {
  VO.vo(E).n.prox = E == B ? 1 : 2;
  const p0 = VO.points(E)[2];
  QA.passe(E);
  const q = QA.quartier(E, "prox");
  ok("ancienne voie : quartier à placer, mêmes points", q?.att && VO.points(E)[2] == p0, p0);
  const b = libre(E, "prox");
  ok("placé", !!RF.placeP(E, q.id, ...b), b);
  E.t += 29;
  for (const p of E.par.L)
    if (E.t >= p.f) {
      p.ok = 1;
      p.anc = 0;
    }
}
poste();
ok("l'autre voit le quartier", QA.chezLui(A, "prox")?.so == 80);
const jours = (n, f) => {
  for (let i = 0; i < n; i++) {
    A.t++;
    B.t++;
    VO.passe(A);
    VO.passe(B);
    poste();
    if (f?.(i)) return i;
  }
  return n;
};
/* B tient mal : on force la perte des preuves */
const s0 = QA.quartier(B, "prox").so;
A.duo.bo = 10;
ok("recruter", !!QA.raid(A, "prox"));
poste();
ok("camionnette visible", QA.quartier(B, "prox").rd > B.t);
const cf = B.conf;
B.conf = { ...cf, usa: 20 };
B.attU = 0.4;
let signe = 0;
const p = QA.quartier(B, "prox");
const n = jours(200, (i) => {
  if (p.al && !signe) signe = i;
  return p.oc;
});
ok("perdu, pas avant soixante jours après le premier signe", p.oc && n - signe >= 60, `signe ${signe}, perte ${n}`);
console.log(dits(B).join("\n"));
ok("le rival touche la moitié", QA.prises(A).length == 1, VO.points(A)[2]);
ok("plus rien pour lui", VO.points(B)[2] == 0);
B.conf = cf;
B.attU = 0.01;
B.argent = 5000;
ok("reprendre", !!QA.tenir(B, "prox"));
const r = jours(200, () => !p.oc);
ok("repris", !p.oc && r < 120, r + " jours");
ok("les points reviennent", VO.points(B)[2] > 0 && QA.prises(A).length == 0);
console.log(dits(B).join("\n"));
B.conf = { ...cf, usa: 20 };
B.attU = 0.4;
const r2 = jours(290, () => p.oc);
ok("protégé après une perte", !p.oc);
/* renoncer libère le terrain */ VO.vo(B).ch = 0;
VO.renonce(B, "prox");
VO.renonce(B, "prox");
ok("terrain libéré", !QA.quartier(B, "prox") && !B.g.includes(5));
/* ouvrir un quartier neuf, puis se raviser */ A.argent = 5000;
A.attU = 0.01;
A.conf.usa = 60;
VO.vo(A).n = {};
for (const q of [...RF.listeP(A)]) QA.retire(A, q.k.slice(2));
const c0 = A.argent;
console.log(VO.empeche(A, "prox") || "possible");
ok("ouvrir", !!VO.monte(A, "prox"));
ok("annuler rembourse", !!VO.annule(A, "prox") && Math.abs(A.argent - c0) < 1, A.argent - c0);
VO.monte(A, "prox");
const b = libre(A, "prox");
RF.placeP(A, QA.quartier(A, "prox").id, ...b);
for (let i = 0; i < 31; i++) {
  A.t++;
  for (const p of A.par.L) if (p.f && A.t >= p.f) p.ok = 1;
  VO.passe(A);
}
ok("ouvert au niveau 1", VO.niv(A, "prox") == 1 && VO.points(A)[2] >= 1.2, VO.points(A)[2]);
process.exit(ko);
