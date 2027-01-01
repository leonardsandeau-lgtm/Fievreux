/* Vérifie l'organisation du code : aucun fichier de js/ ne dépend de lui-même en passant par d'autres, et les règles ne dépendent jamais du dessin.
   node outils/dependances.mjs : sort en erreur si l'une des deux règles est enfreinte. */
import { readFileSync, readdirSync } from "node:fs";
const D = new URL("../js/", import.meta.url),
  G = {};
for (const f of readdirSync(D).filter((f) => f.endsWith(".js") && f != "trois.js"))
  G[f] = [
    ...readFileSync(new URL(f, D), "utf8").matchAll(/^(?:import|export)\s(?:[^;"]*?\sfrom\s)?"\.\/([\w-]+\.js)"/gm),
  ].map((m) => m[1]);
/* tout ce qu'un fichier charge, avec le chemin qui y mène */
const atteint = (a) => {
  const V = new Map([[a, [a]]]),
    F = [a];
  while (F.length) {
    const f = F.shift();
    for (const g of G[f] || []) {
      if (g == a) V.boucle ??= [...V.get(f), a];
      if (!V.has(g)) {
        V.set(g, [...V.get(f), g]);
        F.push(g);
      }
    }
  }
  return V;
};
const ER = new Set();
for (const f in G)
  for (const g of G[f]) if (g != "trois.js" && !G[g]) ER.add(`Fichier absent : ${g}, demandé par ${f}`);
for (const f of Object.keys(G)) {
  const b = atteint(f).boucle;
  if (b) ER.add(`Dépendance circulaire : ${b.join(" → ")}`);
}
/* le moteur, tel que Node le charge pour les essais : vie.js et duel.js, sans écran */
for (const f of ["vie.js", "duel.js"]) {
  const c = atteint(f).get("trois.js");
  if (c) ER.add(`Les règles dépendent du dessin : ${c.join(" → ")}`);
}
if (ER.size) {
  console.error([...ER].join("\n"));
  process.exitCode = 1;
} else console.log(`${Object.keys(G).length} fichiers : aucune dépendance circulaire, aucun dessin dans les règles.`);
