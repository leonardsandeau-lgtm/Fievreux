/* Le bilan d'une crise, dans le panneau de droite : le résultat, le point où tout s'est joué, et ce qu'il faut en retenir. La crise elle-même se joue sur la carte (criseplan.js). */
import * as CS from "./crises.js";
import { SAVOIR as SQ } from "./metier.js";
import { NOTIONS as SV } from "./socle.js";

const CO = ["#197754", "#197754", "#a85a12", "#8f1f19"];
const FAIRE = {
  part: {
    renforcer: (n) => `renforcer ${n}`,
    soulager: (n) => `désengorger ${n}`,
    orienter: (n, v) => `transférer ce qui arrivait à ${n} vers ${v}`,
  },
  front: {
    renforcer: (n) => `protéger ${n}`,
    soulager: (n) => `assainir ${n}`,
    couper: (n, v) => `fermer le passage entre ${n} et ${v}`,
  },
  enq: { verifier: (n) => `vérifier ${n}` },
  cher: {
    renforcer: (n) => `sécuriser ${n}`,
    soulager: (n) => `calmer ${n}`,
    couper: (n, v) => `fermer le passage entre ${n} et ${v}`,
    verifier: (n) => `fouiller ${n}`,
  },
};
const faire = (c, o) => {
  const m = CS.mode(c),
    f = FAIRE[m]?.[o.a] || FAIRE.part[o.a];
  return f(`« ${c.S[o.p].n} »`, o.v != null ? `« ${c.S[o.v].n} »` : "");
};
/* la phrase du tournant : un fait, puis l'ordre qui aurait changé la suite */
export function phrase(c) {
  const m = CS.mode(c);
  if ((m == "enq" || m == "cher") && !c.gagne)
    return m == "enq"
      ? `La cause était à « ${c.S[c.ca].n} » depuis le début. Deux vérifications au même endroit suffisent : les lieux les plus chargés sont les premiers à vérifier.`
      : "Deux équipes qui fouillent ensemble, là où il vient d'être aperçu, terminent la recherche. Fermer un passage l'empêche de repartir.";
  const t = CS.tournant(c);
  if (!t)
    return c.hr
      ? "Aucun autre ordre n'aurait évité ces pertes : il manquait des équipes. Une alerte déclenchée plus tôt en aurait donné."
      : "Tous les ordres utiles ont été donnés.";
  const p = c.hi.find((h) => h.t == t.t).ced.length,
    ev =
      t.g >= p
        ? p > 1
          ? `${["", "", "les deux", "les trois"][p] || "les " + p} lieux`
          : "ce lieu"
        : `${t.g} lieu${t.g > 1 ? "x" : ""} sur ${p}`;
  return `Au point ${t.t + 1}, ${p > 1 ? p + " lieux ont" : "un lieu a"} cédé. ${t.n ? `${t.n} équipe${t.n > 1 ? "s étaient" : " était"} sans ordre. ` : ""}Il fallait ${faire(c, t.o)} : cela aurait évité de perdre ${ev}, avec les mêmes équipes.`;
}
const alerteT = (c) =>
  c.niv == 0 && !c.ju
    ? "Gérer la crise sur place suffisait."
    : c.ju > 0
      ? `« ${CS.ALERTE[c.niv].t} » était plus que nécessaire. L'ARS l'a noté.`
      : c.ju < 0
        ? `« ${CS.ALERTE[c.niv].t} » ne suffisait pas pour une crise de cette ampleur.`
        : `« ${CS.ALERTE[c.niv].t} » était proportionné à la situation.`;
/* une crise jouée sur les cases : ce qui a été évité, ce que l'on aurait pu faire de mieux, et la leçon de terrain */
/* la crise en trois barres : sans rien faire, votre partie, la meilleure trouvée */
const barres = (c, P, j) => {
  const n = P.total(j),
    L = [
      ["Sans rien faire", Math.round(j.rien * n), "#c9c8c2"],
      ["Vous", j.per, "#1a2a5e"],
      ...(c.it && j.mi != null ? [["Meilleur résultat trouvé", Math.min(j.per, Math.round(j.mi * n)), "#197754"]] : []),
    ],
    M = Math.max(1, ...L.map((l) => l[1])),
    u = P.VU.mal?.(j) || "patients en danger";
  return `<h3>${u.replace(/^./, (x) => x.toUpperCase())}, sur ${n}</h3><dl class="cb3">${L.map(([t, v, k]) => `<dt>${t}</dt><dd><i style="width:${Math.round((v / M) * 78)}%;background:${k}"></i><b>${v}</b></dd>`).join("")}</dl>`;
};
const surCases = (c) => {
  const P = CS.plan(c),
    j = c.cr,
    X = j.xt && c.S.find((s) => s.b == j.xt.b)?.n,
    seul = P.VU.muet?.(j) || j.rien == null;
  return `${seul ? `<p>${P.phrase(j)}</p>` : `${P.debut ? `<p>${P.debut(j)}</p>` : ""}${barres(c, P, j)}`}${j.xt ? `<p>Votre choix extrême a mis ${j.xt.n} patient${j.xt.n > 1 ? "s" : ""} en danger${X ? ` : ${X}` : ""}.</p>` : ""}${c.sx?.length ? `<h3>Sur la carte, il reste à</h3><p>${c.sx.join("<br>")}</p>` : ""}<h3>À retenir de cette carte</h3><p>${P.conseil(j)}</p>${c.niv ? `<h3>Le niveau d'alerte</h3><p>${alerteT(c)}</p>` : ""}`;
};
export function fiche(E, entete, eur) {
  const c = E.cs,
    F = CS.FAM[c.k],
    te = entete(CS.titre(E), c.fini ? CO[c.g] : "#8f1f19");
  if (!c.fini)
    return te + `<section><p>${c.lg[0][2]}</p><button class="bt j" data-cz="plan">Gérer la crise</button></section>`;
  const S = CS.SAVOIR[F.not] || SQ[F.not] || SV[F.not],
    hi = c.hi?.length;
  return (
    te +
    `<section><p class="cg" style="--c:${CO[c.g]}">${CS.NOTES[c.g]}</p>${c.pl ? surCases(c) : ""}${hi && !c.pl ? `<div class="bpt" role="img" aria-label="Lieux perdus à chaque point">${c.hi.map((h) => `<i class="${h.ced.length ? "k" : ""}">${h.ced.length}</i>`).join("")}</div><p class="bl">Lieux perdus à chaque point</p><h3>Le tournant</h3><p>${phrase(c)}</p><button class="bt" data-cz="revoir">Revoir la crise</button><h3>Le niveau d'alerte</h3><p>${alerteT(c)}</p>` : ""}${S ? `<div class="ret"><h3>${S[0]}</h3><p>${S[1]}</p><small>Source : ${S[2]}</small></div>` : ""}<dl class="cq"><dt>Dégâts</dt><dd>${c.hr}</dd><dt>Décès</dt><dd class="${c.mo ? "m" : ""}">${c.mo}</dd><dt>Dépenses de crise</dt><dd>${eur(c.co2)}</dd>${c.rb ? `<dt>Remboursé par l'ARS</dt><dd class="p">${eur(c.rb)}</dd>` : ""}</dl>${c.su ? `<p>${c.su}</p>` : ""}<button class="bt j" data-cz="fin">Reprendre</button><details class="mcd"><summary>Main courante</summary><dl class="mc cj">${c.lg.map(([, h, t]) => `<dt>${h}</dt><dd>${t}</dd>`).join("")}</dl></details></section>`
  );
}
export function geste(E, x) {
  if (!E.cs) return null;
  if (x == "fin") {
    CS.range(E);
    return "fin";
  }
  return x;
}
