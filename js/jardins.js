/* Les jardins : cinq modèles d'une case, orientables. Chacun a un effet léger, plafonné dans le moteur. */
/* us : confiance des habitants. so : confiance des soignants. pres : gain en plus à trois cases d'un service de séjour */
export const JARDINS = {
  banc: {
    nom: "Square",
    us: 1.2,
    so: 0,
    quoi: "Un banc à l'ombre d'un arbre. Dans le jeu, les services voisins gagnent un peu de confiance des habitants.",
  },
  soin: {
    nom: "Jardin de soins",
    us: 1.2,
    so: 0,
    pres: 1.2,
    quoi: "Un chemin en boucle, sans escalier, avec une rampe pour se tenir. Les bacs de plantes sont surélevés : on jardine depuis un fauteuil roulant. Dans le jeu, son effet double à moins de quatre cases de la médecine, de la gériatrie ou de la réadaptation.",
  },
  potager: {
    nom: "Potager",
    us: 0.6,
    so: 0.8,
    quoi: "Quatre carrés de légumes cultivés par les équipes et les patients. L'épouvantail porte une blouse du docteur Roche.",
  },
  terrasse: {
    nom: "Terrasse",
    us: 0.4,
    so: 1,
    quoi: "Des tables où les équipes prennent leur pause, les jours où elles en ont une.",
  },
  fumeurs: {
    nom: "Coin fumeurs",
    us: -0.6,
    so: 1,
    quoi: "Un abri et un cendrier, sous un panneau qui interdit de fumer. Les équipes apprécient d'y discuter. Les usagers se plaignent de la fumée.",
  },
};
export const MODJ = (b) => (JARDINS[b.mod] ? b.mod : "banc");
const SEJ = ["med", "ger", "smr"];
/* ce que les jardins ajoutent aux deux confiances */
export function effetsJ(E, SERV) {
  let us = 0,
    so = 0;
  for (const b of E.bats)
    if (b.k == "arb" && b.ok) {
      const D = JARDINS[MODJ(b)];
      us += D.us;
      so += D.so;
      if (D.pres && E.bats.some((z) => SEJ.includes(z.k) && z.ok && distJ(b, z, SERV[z.k].t) <= 3)) us += D.pres;
    }
  return { us: Math.max(-4, Math.min(9, us)), so: Math.min(5, so) };
}
const distJ = (b, z, t) => Math.max(0, z.x - b.x, b.x - z.x - t + 1) + Math.max(0, z.z - b.z, b.z - z.z - t + 1);
