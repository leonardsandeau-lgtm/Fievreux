// Une partie mal engagée : trop de plateau technique, peu de lits. Compare trois réactions au jour 300. Usage : node essais/rattrapage.mjs [graine]
import * as M from "../js/moteur.js";
import * as V from "../js/vie.js";
const gr = +process.argv[2] || 5,
  pose = (E, k) => {
    for (let z = E.ile.z0; z <= E.ile.z1; z++)
      for (let x = E.ile.x0; x <= E.ile.x1; x++)
        if (M.peutPoser(E, k, x, z) && M.trace(E, k, x, z)) {
          const b = M.construit(E, k, x, z);
          if (b) return b;
        }
    return null;
  };
const agit = {
  rien: () => {},
  "sommeil et aval loué": (E) => {
    M.relais(E, "had", 8);
    M.relais(E, "ville", 6);
  },
  "sommeil seul": () => {},
};
for (const nom in agit) {
  M.graine(gr);
  const E = M.neuf();
  E.grain = gr;
  E.seul = 1;
  const pas = (j) => {
    while (E.t < j && !E.fini) {
      M.avance(E, 0.05);
      V.vie(E);
      if (E.cartes?.length) E.cartes = [];
      if (E.nuit) E.nuit = null;
      E.ev = [];
    }
  };
  E.etape = 6;
  for (const k of ["ima", "lab", "med"]) pose(E, k);
  pas(60);
  for (const b of E.bats) if (b.k == "ima" || b.k == "lab") M.agrandit(E, b);
  pas(150);
  pose(E, "smr");
  pas(300);
  if (nom != "rien") for (const b of E.bats) if (["ima", "lab"].includes(b.k)) M.dort(E, b);
  agit[nom](E);
  const a0 = E.argent,
    s0 = E.sorties,
    r0 = E.transf;
  pas(664);
  console.log(
    nom.padEnd(22),
    "jour",
    E.t | 0,
    "caisse",
    Math.round(a0),
    "puis",
    Math.round(E.argent),
    "soignés",
    E.sorties - s0,
    "transférés",
    E.transf - r0,
    "box bloqués",
    E.pats.filter((p) => p.et == "bloque").length,
    E.fini || "",
  );
}
