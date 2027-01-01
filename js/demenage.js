/* Déplacer ou démolir un bâtiment.
   Déplacer suit l'opération tiroir des vrais hôpitaux : on bâtit au nouvel endroit pendant que l'ancien bâtiment travaille, le service déménage, puis l'ancien est démoli. Les patients ne sortent jamais.
   Démolir arrête les admissions, attend le dernier patient, puis libère le terrain.
   État : b.dep = { x, z, d, f }, le nouvel emplacement et les dates du chantier ; b.dem, la démolition demandée. Prix et durées : réglages du jeu. */
import { SERV, ALLEE, N } from "./donnees.js";
import * as M from "./moteur.js";

const PART = 0.35; /* du prix de construction, démolition de l'ancien comprise */
const jour = (E) => Math.floor(E.t),
  valeur = (b) => M.coutTotal(b.k) + (b.niv - 1) * M.coutTotal(b.k, 2);
export const prix = (b) => (b.k == "arb" ? M.coutTotal("arb") : Math.round((valeur(b) * PART) / 10) * 10);
export const duree = (b) => (b.k == "arb" ? 0 : Math.max(28, Math.round(SERV[b.k].j * 0.5)));

export function empecheDep(E, b) {
  if (b.dep) return "Le déménagement est déjà en préparation.";
  if (b.dem) return "Ce bâtiment va être démoli.";
  if (!b.ok || b.ch) return "Attendez la fin du chantier.";
  return M.peutBatir(E, prix(b)) ? "" : "La caisse ne le permet pas.";
}
const change = (E) => {
  E.carte = null;
  E.netV = (E.netV || 0) + 1;
};
const occupe = (E, k, x, z, v) => {
  const t = SERV[k].t;
  for (let j = 0; j < t; j++) for (let i = 0; i < t; i++) E.g[(z + j) * N + x + i] = v;
};
/* signe le déménagement vers [x, z]. Les cases d'arrivée sont réservées tout de suite */
export function deplace(E, b, x, z) {
  if (empecheDep(E, b) || !M.peutPoser(E, b.k, x, z)) return 0;
  const c = prix(b),
    nom = SERV[b.k].nom;
  if (b.k == "arb") {
    M.mouv(E, -c, "Jardin déplacé");
    occupe(E, b.k, b.x, b.z, 0);
    occupe(E, b.k, x, z, -b.id);
    b.x = x;
    b.z = z;
    change(E);
    return 1;
  }
  const L = M.trace(E, b.k, x, z);
  if (!L) return 0;
  for (const q of L) E.g[q] = 1;
  occupe(E, b.k, x, z, -b.id);
  M.mouv(E, -M.acompte(c) - L.length * ALLEE, `${nom} : début du déménagement`);
  b.val = (b.val > 1 ? b.val : SERV[b.k].cout) + c;
  b.du = { t: E.t + duree(b) / 2, m: c - M.acompte(c) };
  b.dep = { x, z, d: E.t, f: E.t + duree(b) };
  change(E);
  return 1;
}
/* on renonce : ce qui est payé est perdu, le second versement n'est plus dû s'il n'est pas tombé */
export function renonce(E, b) {
  if (!b.dep) return 0;
  occupe(E, b.k, b.dep.x, b.dep.z, 0);
  b.dep = b.du = null;
  change(E);
  return 1;
}

export const empecheDem = (b) =>
  b.k == "urg"
    ? "Les urgences ne se démolissent pas : sans elles, l'hôpital ferme. Elles peuvent se déplacer."
    : b.dep
      ? "Un déménagement est en cours."
      : b.ok && b.ch
        ? "Attendez la fin du chantier."
        : "";
/* rend ["fait", somme] si le terrain est libre, ["attend", patients] s'il faut attendre des sorties, null si c'est impossible */
export function demolit(E, b) {
  if (empecheDem(b)) return null;
  if (M.vide(E, b)) {
    const v = M.cede(E, b);
    return v == null ? null : ["fait", v];
  }
  if (!b.som) M.dort(E, b);
  b.dem = 1;
  return ["attend", E.pats.filter((p) => p.b == b.id || p.base == b.id || p.dest == b.id).length];
}
export function passe(E) {
  for (const b of [...E.bats]) {
    const nom = SERV[b.k].nom;
    if (b.dep && E.t >= b.dep.f) {
      const { x, z } = b.dep;
      occupe(E, b.k, b.x, b.z, 0);
      occupe(E, b.k, x, z, -b.id);
      b.x = x;
      b.z = z;
      b.dep = null;
      b.demJ = jour(E);
      change(E);
      E.ev.push(["dit", `${nom} : le service a déménagé, l'ancien bâtiment est démoli. Le terrain est libre.`]);
    }
    if (b.dem && !b.som) b.dem = 0;
    if (b.dem && b.som == 2 && M.vide(E, b)) {
      const v = M.cede(E, b);
      if (v != null)
        E.ev.push([
          "dit",
          `${nom} : le bâtiment est démoli. La revente du matériel rapporte ${v.toLocaleString("fr")}\u00a0000\u00a0€.`,
        ]);
    }
  }
}
