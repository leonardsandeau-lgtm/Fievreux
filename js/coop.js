/* Les coopérations : des accords avec d'autres maisons, ouverts par le rang de l'hôpital. Pas de vote, un engagement d'un an, et un partenaire qui peut revenir négocier.
   Les effets chiffrés sont des réglages du jeu. */
import { qui as leQui } from "./gens.js";
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import * as P from "./relations.js";
import { RANGS, rang } from "./echelons.js";
import * as CQ from "./clinique.js";
const AN = 364,
  nb = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`,
  a = (E, k) => E.bats.some((b) => b.k == k && b.ok && !b.som);
/* r : rang demandé. s : service demandé. an : coût par an, négatif s'il rapporte. m : effets, e : les mêmes en mots */
export const COOP = {
  ehpad: {
    r: 1,
    s: "ger",
    t: "Une astreinte pour les maisons de retraite",
    p: "Neuf maisons de retraite",
    x: "Un gériatre répond au téléphone, avant l'ambulance.",
    an: 90,
    m: [
      ["p:chute", 0.85],
      ["usa", 1],
    ],
    e: "15 % de chutes à domicile en moins aux urgences, confiance des habitants +1.",
    c: "#f0b91e",
  },
  ville: {
    r: 1,
    t: "Un compte rendu envoyé le jour même",
    p: "Les médecins de ville",
    x: "Le médecin traitant sait que son patient rentre, avant son patient.",
    an: 60,
    m: [
      ["los", 0.99],
      ["usa", 2],
    ],
    e: "Séjours plus courts de 1 %, confiance des habitants +2.",
    c: "#4fae88",
  },
  achats: {
    r: 1,
    s: "log",
    t: "Un groupement d'achats",
    p: "Les hôpitaux voisins",
    x: "Douze hôpitaux commandent les mêmes compresses, après une réunion sur la couleur du paquet.",
    an: 30,
    m: [
      ["ch", 0.985],
      ["usa", -1],
    ],
    e: "Frais de structure −1,5 %. Confiance des habitants −1 : les fournisseurs d'ici perdent un client.",
    c: "#8d8b85",
  },
  tele: {
    r: 2,
    s: "ima",
    t: "Vos radiologues lisent les images des voisins",
    p: "Trois petits hôpitaux",
    x: "Les clichés arrivent la nuit. Les questions aussi.",
    an: -170,
    m: [
      ["dlab", 1.03],
      ["fat", 1],
    ],
    e: "170 000 € par an. Fatigue +1.",
    c: "#5b9bcf",
  },
  avance: {
    r: 2,
    t: "Des consultations chez les voisins",
    p: "Deux hôpitaux de la côte",
    x: "Un médecin d'ici consulte là-bas le jeudi. Les patients le suivent.",
    an: 60,
    m: [
      ["vague", 1.03],
      ["tut", 2],
    ],
    e: "3 % de patients en plus, confiance de l'ARS +2.",
    c: "#d06a12",
  },
  prison: {
    r: 2,
    t: "Une unité de soins à la maison d'arrêt",
    p: "L'administration pénitentiaire",
    x: "Une équipe de l'hôpital soigne sur place, derrière onze portes.",
    an: -140,
    m: [
      ["tut", 2],
      ["fat", 1],
    ],
    e: "140 000 € par an, confiance de l'ARS +2, fatigue +1.",
    c: "#44443f",
  },
  linge: {
    r: 2,
    s: "log",
    t: "Une blanchisserie commune",
    p: "Les hôpitaux du groupement",
    x: "Le linge part en camion et revient propre. Il revient presque toujours au bon hôpital.",
    an: -90,
    m: [
      ["ch", 0.99],
      ["soi", -1],
    ],
    e: "Frais de structure −1 %, 90 000 € par an. Confiance des soignants −1.",
    c: "#2a8c8c",
  },
  simu: {
    r: 3,
    s: "ifsi",
    t: "Un centre de simulation partagé",
    p: "Six hôpitaux de la région",
    x: "On s'exerce sur un mannequin qui parle, et qui se plaint.",
    an: 130,
    m: [
      ["ei", 0.9],
      ["rec", 1.03],
    ],
    e: "Erreurs évitables −10 %, candidats +3 %.",
    c: "#197754",
  },
  organes: {
    r: 3,
    s: "rea",
    t: "Une coordination des prélèvements d'organes",
    p: "L'Agence de la biomédecine",
    x: "Une équipe formée accompagne les familles et organise les greffes avec les autres hôpitaux.",
    an: -120,
    m: [
      ["tut", 2],
      ["med", 1],
    ],
    e: "120 000 € par an, confiance de l'ARS +2, des médecins +1.",
    c: "#23479a",
  },
  monde: {
    r: 3,
    t: "Un jumelage avec un hôpital étranger",
    p: "L'hôpital de Porto Alto",
    x: "Des équipes partent trois semaines, d'autres viennent. Chacun rapporte une idée et un fromage.",
    an: 80,
    m: [
      ["soi", 3],
      ["rec", 1.02],
    ],
    e: "Confiance des soignants +3, candidats +2 %.",
    c: "#c2409a",
  },
  essais: {
    r: 4,
    t: "Des essais cliniques avec d'autres CHU",
    p: "Quatre CHU",
    x: "Des patients volontaires reçoivent des traitements à l'étude, dans un cadre strict.",
    an: -260,
    m: [
      ["med", 2],
      ["los", 1.01],
    ],
    e: "260 000 € par an, confiance des médecins +2. Séjours plus longs de 1 %.",
    c: "#6a3f9c",
  },
  rares: {
    r: 4,
    t: "Un centre de référence pour une maladie rare",
    p: "Le ministère et les associations de patients",
    x: "Quarante patients viennent de toute la France. Certains voient un médecin qui connaît leur maladie pour la première fois.",
    an: -200,
    m: [
      ["usa", 2],
      ["tut", 2],
      ["fat", 1],
    ],
    e: "200 000 € par an, confiance des habitants et de l'ARS +2. Fatigue +1.",
    c: "#c22d25",
  },
};
/* qui approuve et qui s'inquiète : chaque signature se voit en politique */
const AV = {
  ehpad: { maire: 3, francoise: 2 },
  ville: { maire: 3, kergoat: -5 },
  achats: { victor: 5, maire: -4 },
  tele: { castaing: 2, kergoat: -4 },
  avance: { castaing: 3, kergoat: -5 },
  prison: { castaing: 3, nadia: -3 },
  linge: { victor: 4, nadia: -4 },
  simu: { francoise: 3, roche: 2 },
  organes: { roche: 3, solene: 2 },
  monde: { solene: 2, victor: -2 },
  essais: { roche: 5, nadia: -2 },
  rares: { solene: 3, roche: 2 },
};
const noms = (E, k, s) =>
  Object.keys(AV[k])
    .filter((q) => AV[k][q] * s > 0)
    .map((q) => leQui(E, q).n)
    .join(" et ");
const reagit = (E, k, s) => {
  for (const q in AV[k])
    P.bouge(
      E,
      q,
      AV[k][q] * s,
      `${s > 0 ? "Accord signé" : "Accord terminé"} : ${COOP[k].t.replace(/^./, (c) => c.toLowerCase())}`,
    );
};
const L = (E) => (E.coop ??= []);
export const places = (E) => [0, 2, 3, 5, 7][rang(E)],
  ouvert = (E) => rang(E) > 0,
  signes = (E) => E.coop || [];
export const peut = (E, k) => {
  const C = COOP[k];
  return (
    rang(E) >= C.r &&
    signes(E).length < places(E) &&
    !signes(E).some((z) => z.k == k) &&
    (!C.s || a(E, C.s)) &&
    P.pol(E).ag >= 1 &&
    !(P.pol(E).parT > E.t) &&
    E.t >= (E.coopR?.[k] ?? -1)
  );
};
export function signe(E, k) {
  if (!peut(E, k)) return null;
  P.pol(E).ag--;
  L(E).push({ k, t0: E.t, x: 0 });
  V.apprends(E, "coop");
  reagit(E, k, 1);
  const re = CQ.rend(E, k);
  P.journal(E, `${COOP[k].t} : accord signé.`, COOP[k].c);
  return `${COOP[k].p} : accord signé pour un an au moins.${re ? " La clinique perd ce partenaire." : ""}`;
}
export function rompt(E, k, parEux) {
  const z = signes(E).find((z) => z.k == k);
  if (!z || (!parEux && E.t < z.t0 + AN)) return null;
  E.coop = E.coop.filter((y) => y != z);
  (E.coopR ??= {})[k] = E.t + 182;
  if (!parEux) V.conf(E, "tut", -2);
  reagit(E, k, -0.5);
  if (parEux == 2 || (!parEux && CQ.dispute(E, k))) {
    CQ.prend(E, k);
    P.journal(E, `${COOP[k].p} : accord signé avec la clinique.`, "#c2409a");
  }
  P.journal(E, `${COOP[k].t} : accord terminé.`, "#8f1f19");
  return `${COOP[k].t} : accord terminé.`;
}
export const modifs = (E) =>
  signes(E).flatMap((z) => [...COOP[z.k].m.map(([cle, v]) => ({ cle, v })), { cle: "dot", v: -COOP[z.k].an - z.x }]);
const enJeu = (E) => signes(E).find((z) => z.k == E.coopQ);
export function passe(E) {
  const j = Math.floor(E.t);
  if (E.seul || E.nuit || E.noir || E.inc || E.pol?.gr || E.cartes?.length || j < (E.coopT ?? 0)) return;
  const V0 = signes(E).filter((z) => E.t > z.t0 + 200 && !z.r);
  if (!V0.length) return;
  const z = V0[Math.floor(V.de1(E, "co" + j) * V0.length)];
  E.coopQ = z.k;
  E.coopC = CQ.dispute(E, z.k) ? 1 : 0;
  E.coopT = j + 230;
  V.pose(E, "accord");
}
const prixA = (E) => (E.coopC ? 80 : 50);
export const CARTE = {
  accord: {
    t: (E) => (E.coopC ? "La clinique démarche votre partenaire" : "Un partenaire veut rouvrir l'accord"),
    j: 21,
    d: 1,
    txt: (E) => {
      const z = enJeu(E);
      return z && E.coopC
        ? `${COOP[z.k].p}. La clinique lui propose le même accord, en mieux. Accord concerné : ${COOP[z.k].t.charAt(0).toLowerCase() + COOP[z.k].t.slice(1)}. Cause : ${CQ.humeur(E) < 45 ? "son directeur vous en veut" : CQ.force(E) > 58 ? "elle a les moyens de s'étendre" : "vous lui prenez trop de patients"}.`
        : z
          ? `${COOP[z.k].p}. Accord concerné : ${COOP[z.k].t.charAt(0).toLowerCase() + COOP[z.k].t.slice(1)}. Vos partenaires estiment que vous y gagnez davantage qu'eux. Ils ont un graphique.`
          : "Un partenaire demande un rendez-vous.";
    },
    c: [
      {
        t: (E) => (E.coopC ? "Proposer autant que la clinique" : "Payer un peu plus"),
        e: (E) => `${prixA(E)} 000 € de plus par an. L'accord continue.`,
        f: (E) => {
          const z = enJeu(E);
          if (z) {
            z.x += prixA(E);
            z.r = 1;
          }
          return E.coopC
            ? "L'accord continue. La clinique félicite votre partenaire, par écrit et sans chaleur."
            : "L'accord continue. Le graphique est encadré chez eux.";
        },
      },
      {
        t: "Y aller en personne",
        e: "Une demi-journée de votre agenda. L'accord continue au même prix.",
        si: (E) => P.pol(E).ag >= 1,
        f: (E) => {
          const z = enJeu(E);
          P.pol(E).ag--;
          if (z) z.r = 1;
          return "Un déjeuner, deux silences, un accord inchangé.";
        },
      },
      {
        t: "Laisser partir le partenaire",
        e: (E) =>
          E.coopC
            ? "Il signe avec la clinique, qui devient plus forte. Vous pourrez le reprendre dans six mois."
            : "L'accord s'arrête. Vous pourrez le proposer de nouveau dans six mois.",
        f: (E) => rompt(E, E.coopQ, E.coopC ? 2 : 1) || "",
      },
      {
        t: "Demander au maire de trancher",
        e: "Gratuit. Demande une relation de 55 avec le maire : elle baisse de 8, et le directeur de la clinique s'en souviendra.",
        si: (E) => !!E.coopC && P.pol(E).g.maire.r >= 55,
        f: (E) => {
          const z = enJeu(E);
          if (z) z.r = 1;
          P.bouge(E, "maire", -8, "Vous lui avez demandé de trancher contre la clinique");
          P.bouge(E, "kergoat", -5, "Le maire a tranché en votre faveur");
          return "Le maire a reçu les deux directeurs. L'accord reste chez vous. Il a gardé les deux discours.";
        },
      },
    ],
  },
};
export const SAVOIR = {
  coop: [
    "Coopérer sans fusionner",
    "Depuis 2016, chaque hôpital public, sauf dérogation, fait partie d'un groupement hospitalier de territoire, qui partage un projet médical et certaines fonctions, dont les achats. Les hôpitaux signent aussi des conventions entre eux ou avec la médecine de ville. Dans le jeu, chaque rang ouvre de nouveaux accords.",
    "Loi du 26 janvier 2016 de modernisation de notre système de santé, article 107",
  ],
};
export function fiche(E, entete, eur) {
  const n = rang(E),
    S = signes(E),
    pl = places(E),
    ag = P.pol(E).ag;
  const carte = (k) => {
    const C = COOP[k],
      z = S.find((z) => z.k == k),
      an = C.an + (z?.x || 0),
      prix = an > 0 ? `${eur(an)} par an. ` : "";
    if (z)
      return `<div class="amf ok"><b>${C.t}</b><span>${E.t < z.t0 + AN ? `Engagé encore ${nb(Math.max(1, Math.ceil((z.t0 + AN - E.t) / 30)), "mois").replace("moiss", "mois")}` : ""}</span><p>${C.e} ${an > 0 ? prix : ""}</p>${E.t >= z.t0 + AN ? `<button class="bt g" data-co="rompt:${k}">Mettre fin à l'accord</button>` : ""}</div>`;
    const m =
      C.s && !a(E, C.s)
        ? `Il faut le service « ${SERV[C.s].nom} ».`
        : S.length >= pl
          ? "Aucune place libre pour un accord de plus."
          : E.t < (E.coopR?.[k] ?? -1)
            ? "Pas avant quelques mois."
            : ag < 1
              ? "Votre agenda est plein."
              : "";
    return `<button class="bt ch g" data-co="signe:${k}" ${peut(E, k) ? "" : "disabled"}>${C.t}<small>${C.x}<br><b>${prix}${C.e}</b><br>${noms(E, k, 1)} : pour.${noms(E, k, -1) ? ` ${noms(E, k, -1)} : contre.` : ""}${CQ.elleA(E).includes(k) ? "<br>Aujourd'hui chez la clinique." : ""}${m ? `<br>${m}` : ""}</small></button>`;
  };
  return (
    entete("Coopérations", RANGS[n].c) +
    `<section><p class="gr"><b>${nb(S.length, "accord signé").replace("accord signés", "accords signés")} sur ${pl}.</b> Chaque accord demande une demi-journée de votre agenda et vous engage un an.</p>${CQ.etat(E, COOP, E.gs?.n?.clin || 0)}</section>` +
    [1, 2, 3, 4]
      .map((r) => {
        const K = Object.keys(COOP).filter((k) => COOP[k].r == r);
        return r <= n
          ? `<section><h3>${RANGS[r].t}</h3>${K.map(carte).join("")}</section>`
          : r == n + 1
            ? `<section><h3>Au rang suivant, ${RANGS[r].t.toLowerCase()}</h3><p>${K.map((k) => COOP[k].t).join(". ")}.</p></section>`
            : "";
      })
      .join("")
  );
}
/* sur l'île : un fanion par accord, le long du rivage */
