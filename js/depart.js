/* Le bilan du départ. Cinq ou six critères notés, chacun avec ce qui l'a fait monter et ce qui a manqué.
   Il lit les années archivées : l'année 1, l'année 5, puis l'année sans vous. Barème : réglage du jeu. */
import { SERV } from "./donnees.js";
const AN = 364,
  lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  pct = (v) => (v * 100).toLocaleString("fr", { maximumFractionDigits: 1 }) + "\u00a0%",
  ln = (v) => Math.round(v).toLocaleString("fr"),
  nb = (n, m) => `${ln(n)} ${m}${n > 1 ? "s" : ""}`;
const eur = (k) =>
  (k < 0 ? "−" : "+") +
  (Math.abs(k) >= 1000
    ? (Math.abs(k) / 1000).toLocaleString("fr", { maximumFractionDigits: 1 }) + "\u00a0M€"
    : ln(Math.abs(k)) + "\u00a0000\u00a0€");
const ail = (A) => (A.partis + A.transf) / Math.max(1, A.sorties + A.partis + A.transf),
  marge = (A) => A.res / Math.max(1, A.rec + A.dot);
/* une part de note : [points obtenus, points possibles, ce que l'on dit s'il en manque] */
const part = (v, max, dit) => [lim(v) * max, max, dit];
export const peut = (E) => E.passe.length >= 6 && !!E.termine;
export function juge(E, projet) {
  const P = E.passe,
    d = P[0],
    a = P[4],
    s = P[5],
    B = E.bats.filter((b) => SERV[b.k].g != "appui" || b.k != "arb").filter((b) => b.k != "arb" && b.ok),
    ouv = (t) => B.filter((b) => ((b.dates || [])[0] ?? 0) <= t).length,
    o1 = Math.max(1, ouv(AN)),
    o5 = Math.max(o1, ouv(5 * AN));
  const cum = P.slice(0, 5).reduce((t, x) => t + x.res, 0),
    cr = a.sorties / Math.max(1, d.sorties),
    L = [];
  const met = (t, x, parts) => {
    const n = parts.reduce((q, z) => q + z[0], 0),
      max = parts.reduce((q, z) => q + z[1], 0),
      pire = [...parts].sort((y, z) => z[1] - z[0] - (y[1] - y[0]))[0];
    L.push({ t, x, n: Math.round(n), max, manque: pire[1] - pire[0] >= 1.5 ? pire[2] : "" });
  };
  met("Les patients", `${pct(ail(a))} repartis ou transférés la dernière année, contre ${pct(ail(d))} la première.`, [
    part(
      (0.3 - ail(a)) / 0.28,
      16,
      `Trop de patients se sont fait soigner ailleurs : ${ln(a.partis)} partis sans être vus et ${ln(a.transf)} transférés la dernière année.`,
    ),
    part(
      ail(a) < 0.05 ? 1 : (ail(d) - ail(a)) / 0.25,
      9,
      "La part de patients soignés ailleurs a peu baissé en cinq ans.",
    ),
    part((a.conf.usa - 25) / 45, 5, `La confiance des habitants est restée à ${Math.round(a.conf.usa)} sur 100.`),
  ]);
  met(
    "Les équipes",
    `Confiance des soignants à ${Math.round(a.conf.soi)}, contre ${Math.round(d.conf.soi)} la première année. ${nb(a.parS, "départ")} la dernière année.`,
    [
      part((a.conf.soi - 30) / 50, 12, `La confiance des soignants est restée à ${Math.round(a.conf.soi)} sur 100.`),
      part((70 - (a.fat ?? 50)) / 30, 3, "La fatigue des équipes est restée élevée."),
      part((a.conf.med - 30) / 50, 5, `La confiance des médecins est restée à ${Math.round(a.conf.med)} sur 100.`),
    ],
  );
  met(
    "Les comptes",
    `${eur(a.res)} la dernière année, ${eur(cum)} en cinq ans, ${a.argent < 0 ? "−" : ""}${eur(Math.abs(a.argent)).slice(1)} en caisse.`,
    [
      part(
        (marge(a) + 0.03) / 0.06,
        10,
        marge(a) < 0
          ? "La dernière année a fini en déficit."
          : "L'excédent de la dernière année est resté mince. À partir de 3 % des recettes, il donne tous les points.",
      ),
      part(
        cum / Math.max(1, a.rec + a.dot) / 0.04 + 0.5,
        5,
        cum < 0 ? "Les cinq années ajoutées restent en déficit." : "Les cinq années ajoutées dégagent peu d'excédent.",
      ),
      part((a.argent + 1000) / 1500, 5, "La caisse était presque vide."),
    ],
  );
  met(
    "Le chemin parcouru",
    `${nb(d.sorties, "patient")} soignés la première année, ${ln(a.sorties)} la dernière. ${nb(o5, "service")} ouverts.`,
    [
      part((cr - 1) / 2, 12, "L'activité a peu augmenté depuis la première année."),
      part((o5 - 3) / 9, 8, "Peu de services ont ouvert."),
    ],
  );
  met(
    "Un an sans vous",
    `${eur(s.res)}, contre ${eur(a.res)} avec vous. ${pct(ail(s))} de patients soignés ailleurs. Confiance des soignants à ${Math.round(s.conf.soi)}.`,
    [
      part((marge(s) + 0.04) / 0.05, 5, "Les comptes se sont dégradés après votre départ."),
      part((ail(a) + 0.12 - ail(s)) / 0.1, 5, "Sans vous, davantage de patients sont repartis ailleurs."),
      part(
        (s.conf.soi - 20) / 25,
        5,
        E.relais
          ? "La confiance des équipes a baissé après votre départ."
          : "La relève n'était pas préparée : proposer un an de tuilage aux chefs de service aide les équipes à tenir.",
      ),
    ],
  );
  if (projet) {
    const [t, v, but, nom, ok, n] = projet;
    met(t, `Cible tenue ${ok} ${ok > 1 ? "années" : "année"} sur ${n}.`, [
      part(ok / Math.max(1, n), 10, `Le projet d'établissement visait ${pct(but)} ${nom}. Vous avez fini à ${pct(v)}.`),
    ]);
  }
  const n = L.reduce((q, z) => q + z.n, 0),
    max = L.reduce((q, z) => q + z.max, 0),
    note = Math.round((n / max) * 100);
  return { L, note, rang: rang(note) };
}
export const RANGS = [
  [0, "Il ne reste que les murs", "#8f1f19"],
  [35, "Une maison fragile", "#8f1f19"],
  [50, "Une maison qui se construit", "#23479a"],
  [65, "Un hôpital solide", "#197754"],
  [82, "Un hôpital qui peut se passer de vous", "#197754"],
];
const rang = (n) => RANGS.filter((r) => n >= r[0]).at(-1);
export function page(E, J, photos) {
  const R = J.rang,
    suiv = RANGS.find((r) => r[0] > J.note),
    bas = [...J.L].filter((z) => z.manque).sort((a, b) => b.max - b.n - (a.max - a.n))[0];
  return `<h1>${R[1]}</h1><p class="note"><b>${J.note}</b> sur 100</p><p>${suiv ? `« ${suiv[1]} » commence à ${suiv[0]}. ${bas ? `C'est « ${bas.t} » qui vous a coûté le plus de points.` : ""}` : "C'est le meilleur bilan."}</p>${photos}<div class="ve nt">${J.L.map((z) => `<div class="${z.n >= z.max * 0.5 ? "o" : "n"}"><b>${z.t}<em>${z.n} sur ${z.max}</em></b><i class="jn"><i style="width:${((z.n / z.max) * 100).toFixed(0)}%"></i></i><span>${z.x}</span>${z.manque ? `<span><strong>Ce qui a manqué.</strong> ${z.manque}</span>` : ""}</div>`).join("")}</div>`;
}
