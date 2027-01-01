// Les trajets : chaque aménagement fait ce qu'il annonce, et la charge suit la taille de l'hôpital. Usage : node essais/trajets.mjs partie.json…
import "../js/vie.js";
import * as TJ from "../js/trajets.js";
import * as M from "../js/moteur.js";
import * as AC from "../js/acces.js";
import fs from "fs";
let ko = 0;
const oui = (t, c) => {
  console.log(c ? "oui" : "NON", t);
  if (!c) ko++;
};
for (const f of process.argv.slice(2)) {
  const E = M.rouvre(fs.readFileSync(f, "utf8"));
  if (!E) {
    oui("relue " + f, 0);
    continue;
  }
  console.log(
    f.split("/").pop(),
    "jour",
    Math.floor(E.t),
    "demande",
    AC.demande(E),
    TJ.KN.map((n) => n + " " + TJ.charge(E, n).toFixed(2)).join(", "),
  );
  E.argent = 5000;
  E.riv && (E.riv.bo = 20);
  TJ.tj(E);
  for (const n of TJ.KN) E.tj.s[n] = 1;
  const t0 = TJ.temps(E, "amb").p;
  for (const k in TJ.AMEN) {
    const A = TJ.AMEN[k];
    if (A.si && !A.si(E)) continue;
    E.tj.a = {};
    const c0 = TJ.charge(E, A.n);
    E.argent = 5000;
    (E.riv || E.duo).bo = 20;
    const r = TJ.amenage(E, k);
    if (!r) {
      oui(k + " : " + TJ.empeche(E, k), 0);
      continue;
    }
    oui(k + " ouvre un chantier", E.tj.w?.k == k && !TJ.fait(E, A.n));
    E.tj.w.f = E.t;
    TJ.passe(E);
    oui(k + " est en service, charge " + c0.toFixed(2) + " puis " + TJ.charge(E, A.n).toFixed(2), TJ.fait(E, A.n) == k);
  }
  E.tj.a = { quai: "feux" };
  for (const n of TJ.KN) E.tj.s[n] = 1;
  oui("les feux font gagner du temps aux ambulances", TJ.temps(E, "amb").p < t0 * 0.5);
  E.tj.b = { n: "halles", f: E.t + 5, ok: 0 };
  oui("la route s'ouvre une fois", !!TJ.ouvreRoute(E) && !TJ.ouvreRoute(E));
  oui("le calcul reste sain", Number.isFinite(M.resultat(E)));
}
process.exit(ko ? 1 : 0);
