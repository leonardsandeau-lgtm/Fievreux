/* La vie de l'hôpital : ce qui arrive, ce que l'on décide, et ce que cela change dans les flux.
   Une carte laisse du temps. Sans réponse à l'échéance, son choix par défaut s'applique. */
import * as NO from "./nouveau.js";
import * as CX from "./annee.js";
import { SERV, PAT, SAL } from "./donnees.js";
import * as TR from "./trio.js";
import * as M from "./moteur.js";
import * as SV from "./services.js";
import * as CS from "./crises.js";
import * as Q from "./metier.js";
import * as P from "./politique.js";
import * as LV from "./leviers.js";
import * as RS from "./reseau.js";
import * as DC from "./deces.js";
import * as TE from "./terrains.js";
import * as SN from "./station.js";
import * as EN from "./entrees.js";
import * as AC from "./acces.js";
import * as RP from "./rapport.js";
import * as AP from "./appuis.js";
import * as GD from "./grande.js";
import * as RG from "./rang.js";
import * as CO from "./coop.js";
import * as VO from "./voies.js";
import * as DU from "./duo.js";
import * as SO from "./seul.js";
import * as CA from "./cadres.js";
import * as GR from "./grands.js";
import * as VI from "./ville.js";
import * as CZ from "./curieux.js";
import * as MJ from "./minijeux.js";
import * as EC from "./ecologie.js";
import * as MR from "./maire.js";
import * as SJ from "./duree.js";
import { DOSSIERS } from "./gens.js";
import { DOS as DOSQ } from "./quartiers.js";
import * as TJ from "./trajets.js";
import { HIST } from "./histoires.js";
const AN = 364,
  B = (E, k) => E.bats.filter((b) => b.k == k && b.ok),
  a = (E, k) => B(E, k).some((b) => M.actif(E, b)),
  soin = (E) => E.bats.filter((b) => SERV[b.k].g == "soin" && b.ok);
const nb = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`;
/* les lits qui ne servent pas : la moyenne de chaque service, avec une marge d'un quart. Un service ouvert depuis moins de sept semaines n'est pas compté */
export function lits(E) {
  const v = { o: 0, p: 0, f: 0, c: 0, L: [] };
  for (const b of E.bats) {
    const D = SERV[b.k];
    if (D.g != "soin" || !D.lits || ["urg", "rea", "mat"].includes(b.k) || !b.ok || b.som || b.ch) continue;
    const p = M.places(E, b),
      o = (b.oc ?? 1) * p;
    v.o += o;
    v.p += p;
    if ((b.dates || [0]).at(-1) > E.t - 49) continue;
    const n = Math.min(b.ouv, Math.max(4, 2 * Math.ceil((o * 1.25 + 2) / 2)));
    if (b.ouv - n >= 4) {
      v.L.push([b, n]);
      v.f += b.ouv - n;
      v.c += ((b.ouv - n) / M.baties(b)) * b.niv * (D.S * SAL.S + D.M * SAL.M);
    }
  }
  v.o = Math.round(v.o);
  return v;
}
/* un effet : une clé, une valeur, une durée en jours. Les facteurs se multiplient, les points s'ajoutent */
/* trois caps. Chacun aide un flux, en charge un autre, et se mesure sur les patients de l'année */
export const PROJETS = {
  vite: {
    t: "Voir tout le monde à temps",
    e: "Un accord avec les médecins de ville : 6 % d'arrivées en moins aux urgences, 120 000 € par an. Cible : 10 % de départs sans soins au plus en année 2, 3 % en année 5.",
    nom: "partis sans être vus",
    m: [
      ["vague", 0.94],
      ["dot", -120],
    ],
    qui: "usa",
    sens: -1,
    but: [0.1, 0.08, 0.05, 0.03],
    v: (A) => A.partis / Math.max(1, A.sorties + A.partis),
    r: "Le cap est voté. Tout ce qui ralentit la porte des urgences sera regardé.",
  },
  place: {
    t: "Soigner sur place",
    e: "Les candidats viennent plus volontiers, 15 % de plus, et les frais de structure montent de 3 %. Cible : 8 % de transferts au plus en année 2, 2 % en année 5.",
    nom: "transférés ailleurs",
    m: [
      ["rec", 1.15],
      ["ch", 1.03],
    ],
    qui: "med",
    sens: -1,
    but: [0.08, 0.04, 0.03, 0.02],
    v: (A) => A.transf / Math.max(1, A.sorties + A.partis),
    r: "Le cap est voté. Chaque transfert dira ce qui manque encore sur l'île.",
  },
  jour: {
    t: "Rentrer dormir chez soi",
    e: "La ville adresse 30 % de patients d'un jour en plus. Il faudra des places pour les recevoir. Cible : un séjour sur quatre sans nuit en année 2, quatre sur dix en année 5.",
    nom: "de séjours sans nuit",
    m: [["jour", 1.3]],
    qui: "soi",
    sens: 1,
    but: [0.25, 0.33, 0.37, 0.4],
    v: (A) => A.jour / Math.max(1, A.sej),
    r: "Le cap est voté. Tout service qui évite une nuit sera le premier bâti, ou le premier débordé.",
  },
};
/* les projets uniques se bâtissent comme les partenariats */
Object.assign(DOSSIERS, VO.UNI, DOSQ);
const PTS = new Set(["fat", "tut", "soi", "med", "usa", "dot", "decl"]);
export function effet(E, cle, v, j = 9999) {
  (E.tmp ??= []).push({ cle, v, fin: E.t + j });
  calcule(E);
}
function calcule(E) {
  E.tmp = (E.tmp || []).filter((z) => z.fin > E.t);
  const m = {};
  for (const { cle, v } of [
    ...E.tmp,
    ...Q.modifs(E),
    ...P.modifs(E),
    ...RS.modifs(E),
    ...LV.modifs(E),
    ...DC.modifs(E),
    ...TE.modifs(E),
    ...SN.modifs(E),
    ...EN.modifs(E),
    ...AC.modifs(E),
    ...TJ.modifs(E),
    ...RP.modifs(E),
    ...AP.modifs(E),
    ...GD.modifs(E),
    ...RG.modifs(E),
    ...CO.modifs(E),
    ...VO.modifs(E),
    ...DU.modifs(E),
    ...VI.modifs(E),
    ...EC.modifs(E),
    ...CX.modifs(E),
    ...CA.modifs(E),
    ...GR.modifs(E),
    ...SV.modifs(E),
    ...SJ.modifs(E),
    ...actives(E).flatMap((r) => Object.entries(REGLES[r.k].m(E, r)).map(([cle, v]) => ({ cle, v }))),
  ])
    m[cle] = PTS.has(cle) ? (m[cle] || 0) + v : (m[cle] ?? 1) * v;
  E.m = m;
}
export const conf = (E, k, v) => {
  if (k == "med" && E.medH != null) E.medH = Math.max(0, Math.min(100, E.medH + v));
  if (k == "usa" && E.usaH != null) E.usaH = Math.max(0, Math.min(100, E.usaH + v));
  E.conf[k] = Math.max(0, Math.min(100, E.conf[k] + v));
  P.echo(E, k, v);
};
const abs = (E, v, j) => {
  E.absT = E.t + j;
  soin(E)
    .concat(B(E, "bloc"))
    .forEach((b) => (b.abs = v));
};
const grand = (E) =>
  soin(E)
    .filter((b) => b.k != "urg")
    .sort((x, y) => y.m - x.m)[0];
const eur = (k) =>
  Math.abs(k) >= 1000
    ? (Math.abs(k) / 1000).toLocaleString("fr", { maximumFractionDigits: 1 }) + " M€"
    : Math.round(Math.abs(k)) + " 000 €";

/* ---------- les règles de la maison : peu nombreuses, durables, chacune avec son prix. Quatre semaines avant d'agir */
export const REGLES = {
  midi: {
    t: "Sorties préparées avant midi",
    e: "Séjours plus courts de 5 %. Un effort de plus chaque matin.",
    m: () => ({ los: 0.95, fat: 3, dot: -60 }),
    c: 60,
  },
  tri: {
    t: "Un médecin de tri à l'entrée",
    e: "Les petites blessures repartent un tiers plus vite, et les erreurs de tri diminuent.",
    m: () => ({ tri: 0.67, trie: 0.4, dot: -260 }),
    c: 260,
  },
  pool: {
    t: "Un pool de volontaires",
    e: "Plus de rappels subis. La fatigue baisse partout.",
    m: () => ({ fat: -7, dot: -190 }),
    c: 190,
  },
  decl: {
    t: "Déclarer sans sanctionner",
    e: "Le nombre d'événements déclarés va monter. Celui des accidents baissera, d'année en année.",
    m: (E, r) => ({ decl: 0.58, ei: Math.max(0.45, 1 - ((E.t - r.t0) / 364) * 0.3), soi: 4, dot: -40 }),
    c: 40,
  },
  ambu: {
    t: "La chirurgie de jour d'abord",
    e: "Un cinquième de nuits en moins en chirurgie. Les chirurgiens doivent changer leurs habitudes.",
    m: () => ({ ambu: 0.8, med: -5 }),
    c: 0,
  },
  achats: {
    t: "Acheter avec les hôpitaux voisins",
    e: "Médicaments et matériel, 8 % de moins. Moins de choix pour les médecins.",
    m: () => ({ cv: 0.92, med: -4 }),
    c: 0,
  },
  sobre: {
    t: "Isoler, réparer, éteindre",
    e: "L'énergie et l'entretien baissent peu à peu, jusqu'à 12 %.",
    m: (E, r) => ({ ch: Math.max(0.88, 1 - ((E.t - r.t0) / 364) * 0.05), dot: -90 }),
    c: 90,
  },
};
const actives = (E) => (E.regles || []).filter((r) => E.t >= r.t0 + 28);
export const emplacements = (E) => Math.min(4, 1 + M.annee(E));
export function regle(E, k) {
  const L = (E.regles ??= []),
    i = L.findIndex((r) => r.k == k);
  if (i >= 0) {
    L.splice(i, 1);
    calcule(E);
    return "La règle est abandonnée. Il faudra tout reprendre pour y revenir.";
  }
  if (L.length >= emplacements(E) || (k == "pool" && E.pool)) return null;
  L.push({ k, t0: E.t });
  apprends(E, k == "decl" ? "decl" : "regle");
  return "Quatre semaines pour l'expliquer aux équipes, puis elle s'applique.";
}

/* ---------- les cartes : titre, situation, choix. j : jours pour répondre. d : choix par défaut */
/* un seul pool de volontaires à la fois, quelle que soit la voie qui l'a créé */
export const aPool = (E) => !!E.pool || (E.regles || []).some((r) => r.k == "pool");
const aGarder = (E) =>
  Math.min(
    10,
    B(E, "med").reduce((s, b) => s + Math.floor(M.places(E, b) * 0.4), 0),
  );
/* l'automne : trois services demandent, le budget en suit un. Les demandes viennent de l'état réel */
const DEM = {
  nuit: {
    t: "Deux soignants de plus la nuit",
    x: "Son équipe est la plus fatiguée",
    n: 110,
    f: (b) => {
      b.renf = (b.renf || 0) + 14;
    },
  },
  sortie: {
    t: "Un médecin de sortie chaque matin",
    x: "Ses lits servent",
    n: 120,
    f: (b) => {
      b.vit = (b.vit || 1) * 0.9;
    },
  },
  echo: {
    t: "Un échographe au lit du patient",
    x: "Les diagnostics y prennent le plus de temps",
    n: 70,
    f: (b) => {
      b.vit = (b.vit || 1) * 0.9;
    },
  },
};
function demandes(E) {
  const L = soin(E).filter((b) => M.actif(E, b)),
    pris = new Set(),
    D = [],
    met = (k, l) => {
      const b = l.find((b) => !pris.has(b.id) && !(b.acc || []).some((z) => z[0] == DEM[k].t));
      if (b) {
        pris.add(b.id);
        D.push([k, b.id]);
      }
    };
  met(
    "echo",
    L.filter((b) => b.k == "urg"),
  );
  met(
    "nuit",
    [...L].sort((a, b) => b.fat - a.fat),
  );
  const S = () =>
    met(
      "sortie",
      L.filter((b) => ["med", "ger", "chir", "smr", "mat", "rea"].includes(b.k))
        .filter((b) => (b.oc || 0) > 0.55)
        .sort((a, b) => (b.oc || 0) - (a.oc || 0)),
    );
  S();
  if (D.length < 3) S();
  if (D.length < 3) met("nuit", L);
  E.dem = D;
}
const dem = (E, i) => {
  const z = E.dem?.[i],
    b = z && E.bats.find((q) => q.id == z[1]);
  return b && { D: DEM[z[0]], b };
};
const demande = (i) => ({
  t: (E) => {
    const q = dem(E, i);
    return q ? `${SERV[q.b.k].nom} : ${q.D.t.toLowerCase()}` : "Aucune autre demande";
  },
  e: (E) => {
    const q = dem(E, i);
    return q
      ? `${q.D.x}${q.D == DEM.sortie ? `, ${Math.round((q.b.oc || 0) * 100)} % en moyenne` : q.D == DEM.nuit ? `, ${Math.round(q.b.fat)} %` : ""}. ${q.D.n}\u00a0000\u00a0€ par an.`
      : "";
  },
  si: (E) => !!dem(E, i),
  f: (E) => {
    const q = dem(E, i);
    q.D.f(q.b);
    (q.b.acc ??= []).push([q.D.t, M.annee(E)]);
    effet(E, "dot", -q.D.n);
    conf(E, "med", 2);
    return `Accordé ${SERV[q.b.k].de}. Les autres chefs de service demanderont pourquoi.`;
  },
});
export const texte = (z, E) => (typeof z == "function" ? z(E) : z);
export const CARTES = {
  ete: {
    t: "Les congés d'été",
    j: 21,
    d: 2,
    txt: () => "En juillet et en août, un soignant sur sept sera absent. Les patients, eux, ne prennent pas de congés.",
    c: [
      {
        t: "Fermer un lit sur six, partout",
        e: "Les équipes tiennent. Les urgences attendent davantage.",
        f: (E) => {
          abs(E, 0.14, 62);
          soin(E).forEach((b) => {
            if (b.k != "urg" && b.k != "rea") {
              b.avant = b.ouv;
              M.regleLits(E, b, Math.round(b.ouv * 0.84));
            }
          });
          E.rouvre = E.t + 62;
          return "Les lits rouvriront le 1er septembre.";
        },
      },
      {
        t: "Remplacer par de l'intérim",
        e: (E) => `Environ ${eur((E.bats.reduce((s, b) => s + b.s, 0) * 0.14 * 55 * 2.1) / 6)} pour l'été.`,
        f: (E) => {
          abs(E, 0.14, 62);
          E.bats.forEach((b) => {
            if (b.s && !b.int) b.int = 2;
          });
          return "Les remplaçants arrivent, au double du tarif.";
        },
      },
      {
        t: "Rappeler sur les repos",
        e: "Gratuit cet été. La fatigue montera jusqu'à l'automne.",
        f: (E) => {
          effet(E, "fat", 17, 95);
          conf(E, "soi", -5);
          return "Les postes sont tenus par les mêmes agents.";
        },
      },
    ],
  },
  tarif: {
    t: "La campagne tarifaire",
    j: 21,
    d: 0,
    txt: (E) =>
      `Tous les hôpitaux ont soigné davantage. L'enveloppe nationale, elle, est fixée d'avance : le prix de chaque séjour baisse de ${E.baisse.toLocaleString("fr")} %.`,
    avant: (E) => {
      E.baisse = [0.6, 0.9, 1.2, 0.8, 1.4][M.annee(E) % 5];
    },
    c: [
      {
        t: "Absorber la baisse",
        e: "Rien ne change ce matin. Il faudra soigner un peu plus pour gagner autant.",
        f: (E) => {
          E.tarif = (E.tarif || 1) * (1 - E.baisse / 100);
          return "Le nouveau tarif s'applique à tous les séjours de l'année.";
        },
      },
      {
        t: "Revoir les actes inutiles avec les médecins",
        e: "Séjours plus courts, dépenses en baisse. Demande une confiance médicale de 50.",
        si: (E) => E.conf.med >= 50,
        f: (E) => {
          E.tarif = (E.tarif || 1) * (1 - E.baisse / 100);
          effet(E, "los", 0.96);
          conf(E, "med", -3);
          return "Les durées de séjour reculent de 4 %, sans fermer un lit.";
        },
      },
    ],
  },
  eau: {
    t: "Bouteilles d'eau",
    j: 28,
    d: 2,
    txt: () =>
      "Des palettes de bouteilles arrivent chaque semaine à l'entrée. Les chariots qui les montent croisent les brancards. Un médecin propose des carafes.",
    c: [
      {
        t: "Partout, dès lundi",
        e: "Le plus rapide.",
        f: (E) => {
          conf(E, "soi", -4);
          return "Il manquait des carafes, des bouchons et l'accord des étages. Tout le monde est revenu aux bouteilles.";
        },
      },
      {
        t: "Deux services volontaires, puis les autres",
        e: "Moins de chariots : les patients circulent 6 % plus vite.",
        f: (E) => {
          effet(E, "pas", 1.06);
          effet(E, "dot", 35);
          E.eau = 1;
          return "Les volontaires ont corrigé les défauts avant tout le monde. Les palettes disparaissent de l'entrée.";
        },
      },
      { t: "Plus tard", e: "", f: () => "Les palettes restent à l'entrée." },
    ],
  },
  demandes: {
    t: "Trois demandes, un budget",
    j: 28,
    d: 3,
    avant: demandes,
    txt: () =>
      "Le budget de l'an prochain se prépare. Trois chefs de service arrivent avec une demande chacun. Une seule peut être financée.",
    c: [
      demande(0),
      demande(1),
      demande(2),
      {
        t: "Aucune cette année",
        e: "Aucune dépense nouvelle. La confiance des médecins baisse.",
        f: (E) => {
          conf(E, "med", -7);
          return "Les trois dossiers sont reportés d'un an.";
        },
      },
    ],
  },
  projet: {
    t: "Le projet d'établissement",
    j: 35,
    d: 1,
    txt: () =>
      "La communauté médicale, les équipes et la ville attendent un cap. Il sera mesuré chaque année, jusqu'à votre départ. La cible ne compte que si 15 % des patients au plus repartent sans soins ou transférés (réglage du jeu).",
    c: Object.entries({ vite: 0, place: 0, jour: 0 }).map(([k]) => ({
      t: PROJETS[k].t,
      e: PROJETS[k].e,
      f: (E) => {
        E.projet = { k, ok: 0, n: 0 };
        for (const [c, v] of PROJETS[k].m) effet(E, c, v);
        return PROJETS[k].r;
      },
    })),
  },
  banderole: {
    t: "Une voiture sur la pelouse",
    j: 4,
    d: 2,
    objet: "voiture",
    txt: () =>
      "Un ancien patient, en conflit avec un autre hôpital, a garé sa voiture devant l'entrée et déplié une banderole. Aucun danger constaté. Il parle de douleurs.",
    c: [
      {
        t: "Demander à la police de faire enlever la voiture",
        e: "La pelouse est libre dans l'heure. Rien ne gênait les secours.",
        f: (E) => {
          conf(E, "usa", -9);
          conf(E, "soi", -3);
          return "La dépanneuse a été filmée. La banderole compte maintenant douze signataires.";
        },
      },
      {
        t: "Aller lui parler",
        e: "Une heure de votre temps. Accès des pompiers vérifié, évaluation médicale proposée.",
        f: (E) => {
          conf(E, "usa", 5);
          return "Un médecin l'a reçu. Il a replié sa banderole lui-même.";
        },
      },
      {
        t: "Attendre",
        e: "",
        f: (E) => {
          conf(E, "usa", -4);
          return "Il est resté quatre jours. La presse locale, une matinée.";
        },
      },
    ],
  },
  greve: {
    t: "Préavis de grève",
    j: 5,
    d: 2,
    txt: () =>
      "Cinq jours francs avant la grève. La loi oblige à négocier pendant le préavis. Les équipes demandent des repos garantis.",
    c: [
      {
        t: (E) => (aPool(E) ? "Garantir les repos par écrit" : "Garantir les repos, avec un pool de volontaires"),
        e: (E) =>
          aPool(E)
            ? "250 000 € par an. Votre pool existe déjà : la fatigue ne baissera pas davantage."
            : "250 000 € par an. La fatigue baisse partout.",
        f: (E) => {
          effet(E, "dot", -250);
          if (!aPool(E)) {
            effet(E, "fat", -9);
            E.pool = 1;
          }
          conf(E, "soi", 14);
          return "Le préavis est levé. Les rappels sur repos s'arrêtent.";
        },
      },
      {
        t: "Verser une prime",
        e: "400 000 €, une fois.",
        f: (E) => {
          M.verse(E, -400);
          conf(E, "soi", 8);
          effet(E, "soi", 6, 180);
          return "Le préavis est levé. Les plannings n'ont pas changé.";
        },
      },
      {
        t: "Laisser la grève commencer",
        e: "Un tiers des postes vides pendant trois semaines, hors service minimum.",
        f: (E) => {
          abs(E, 0.33, 21);
          conf(E, "soi", -6);
          return "Les agents indispensables sont assignés un par un. Le reste de l'hôpital ralentit.";
        },
      },
    ],
  },
  panne: {
    t: "La clinique ferme ses urgences",
    j: 21,
    d: 1,
    txt: () => "En face, la clinique arrête ses urgences le mois prochain. Ses patients viendront chez vous.",
    c: [
      {
        t: "Signer une convention avec elle",
        e: "300 000 € par an. Elle garde des lits pour vos patients guéris : séjours plus courts de 5 %. Son directeur vous en sera reconnaissant.",
        f: (E) => {
          P.bouge(E, "kergoat", 8, "Vous avez signé quand ses urgences fermaient");
          E.voisinFerme = 1;
          E.pop *= 1.14;
          effet(E, "dot", -300);
          effet(E, "los", 0.95);
          return "Vos patients sortent plus vite. La clinique a remplacé son enseigne « Urgences » par « Convalescence ».";
        },
      },
      {
        t: "Les accueillir seul",
        e: "Un patient de plus sur sept, sans moyen nouveau.",
        f: (E) => {
          E.voisinFerme = 1;
          E.pop *= 1.14;
          conf(E, "usa", 3);
          return "Les premières ambulances sont arrivées avant le courrier.";
        },
      },
      {
        t: "Demander des moyens à l'ARS",
        e: "Une dotation si sa confiance dépasse 55.",
        f: (E) => {
          E.voisinFerme = 1;
          E.pop *= 1.14;
          if (E.conf.tut >= 55) {
            effet(E, "dot", 600);
            return "L'ARS accorde 600 000 € par an.";
          }
          conf(E, "tut", -3);
          return "L'ARS répond qu'elle étudiera la demande, une fois vos comptes redressés.";
        },
      },
    ],
  },
  normes: {
    t: "Remettre les urgences aux normes",
    j: 28,
    d: 1,
    txt: () => "La commission de sécurité donne un an. Il faut travailler dans un service qui ne ferme jamais.",
    c: [
      {
        t: "Par moitié, en restant ouvert",
        e: "900 000 €, et la moitié des box fermée dix semaines.",
        f: (E) => {
          const u = B(E, "urg")[0];
          M.investit(E, u, 900);
          if (u) {
            u.avant = u.ouv;
            M.regleLits(E, u, Math.ceil(u.ouv / 2));
            E.rouvre = E.t + 70;
          }
          return "Le chantier avance derrière une cloison.";
        },
      },
      {
        t: "La nuit et les week-ends",
        e: "1,6 M€. Aucun box fermé, des équipes qui dorment mal.",
        f: (E) => {
          M.investit(E, B(E, "urg")[0], 1600);
          effet(E, "fat", 8, 130);
          return "Les urgences restent ouvertes, au son des perceuses.";
        },
      },
      {
        t: "Demander un délai",
        e: "Les travaux auront lieu l'an prochain. La confiance de l'ARS baisse, et ses réponses ralentissent.",
        si: (E) => !E.delai,
        f: (E) => {
          E.delai = 1;
          conf(E, "tut", -14);
          return "Un an de plus. La commission reviendra en janvier.";
        },
      },
    ],
  },
  cyber: {
    t: "Les écrans sont noirs",
    j: 2,
    d: 1,
    crise: 1,
    txt: () =>
      "Un logiciel malveillant chiffre les serveurs depuis 4 h du matin. Les compteurs de l'hôpital ne répondent plus, les vôtres non plus.",
    c: [
      {
        t: "Isoler tout le réseau et passer au papier",
        e: "Le retour sera lent, et sûr. Les patients restent un peu plus longtemps.",
        f: (E) => {
          E.noir = E.t + (E.sauve ? 24 : 46);
          effet(E, "los", 1.12, E.sauve ? 24 : 46);
          return "L'ARS et l'agence de sécurité des systèmes sont prévenues. Il vous reste vos yeux : les fenêtres allumées sont des lits occupés.";
        },
      },
      {
        t: "Garder les serveurs utiles en marche",
        e: "Les écrans pourraient revenir plus tôt.",
        f: (E) => {
          E.noir = E.t + 70;
          effet(E, "los", 1.18, 70);
          M.verse(E, -500);
          return "L'attaque s'est étendue pendant la nuit. Il faut tout reconstruire.";
        },
      },
    ],
  },
  sauvegarde: {
    t: "Un exercice de panne informatique",
    j: 28,
    d: 1,
    txt: () => "Le responsable informatique propose une journée sans écran, et des sauvegardes hors réseau.",
    c: [
      {
        t: "Faire l'exercice",
        e: "180 000 €, et une journée pénible.",
        f: (E) => {
          M.verse(E, -180);
          E.sauve = 1;
          return "Trois services n'avaient plus de formulaires papier. Ils en ont.";
        },
      },
      { t: "Reporter", e: "", f: () => "L'agenda est chargé pour tout le monde." },
    ],
  },
  canicule: {
    t: "Alerte canicule",
    j: 5,
    d: 1,
    txt: (E) =>
      `Dix jours à plus de 36 degrés. Les personnes âgées arriveront d'abord.${B(E, "arb").length >= 5 ? " Vos jardins gardent de l'ombre autour des services." : ""}`,
    c: [
      {
        t: "Rafraîchir une salle par service",
        e: "120 000 €.",
        f: (E) => {
          M.verse(E, -120);
          effet(E, "p:chute", 1.4, 14);
          conf(E, "usa", 3);
          return "Les chambres du dernier étage ont été vidées à temps.";
        },
      },
      {
        t: "Appliquer le protocole habituel",
        e: "",
        f: (E) => {
          const j = B(E, "arb").length >= 5;
          effet(E, "p:chute", j ? 1.4 : 2.1, 16);
          effet(E, "fat", j ? 3 : 9, 20);
          return j
            ? "Les arbres plantés les années passées ont fait une partie du travail."
            : "Il a fait 31 degrés dans les chambres, la nuit.";
        },
      },
    ],
  },
  grippe: {
    t: "La grippe monte",
    j: 14,
    d: 2,
    crise: 1,
    txt: () =>
      "Le SAMU et les médecins de ville comptent deux fois plus de fièvres. Le pic est attendu dans trois semaines.",
    c: [
      {
        t: (E) => `Garder ${nb(aGarder(E), "lit")} de médecine vides jusqu'au pic`,
        e: (E) =>
          `Trois semaines sans les remplir : la file s'allonge, puis ils ouvrent d'un coup.${a(E, "bloc") ? " Les opérations non urgentes sont reportées." : ""}`,
        si: (E) => aGarder(E) > 0,
        f: (E) => {
          E.pret = 1;
          let n = aGarder(E);
          E.pretN = n;
          E.gardeFin = E.t + 26;
          for (const b of B(E, "med")) {
            const v = Math.min(n, Math.floor(M.places(E, b) * 0.4));
            b.garde = v;
            n -= v;
          }
          if (a(E, "bloc")) E.stopProg = E.t + 35;
          effet(E, "p:infection", 1.5, 42);
          return `${E.pretN} lits restent faits et vides en médecine. Regardez ses fenêtres.`;
        },
      },
      {
        t: "Vacciner et former les équipes",
        e: "90 000 €. Moins d'absences pendant le pic.",
        f: (E) => {
          M.verse(E, -90);
          E.pret = 2;
          effet(E, "p:infection", 1.5, 42);
          effet(E, "fat", -6, 45);
          return "Quatre agents sur dix se font vacciner. L'an dernier, deux.";
        },
      },
      {
        t: "Attendre de voir",
        e: "",
        f: (E) => {
          E.pret = 0;
          abs(E, 0.1, 30);
          effet(E, "p:infection", 1.5, 42);
          return "Un soignant sur dix est malade la semaine suivante.";
        },
      },
    ],
  },
  brancard: {
    t: "Douze kilomètres par jour",
    j: 21,
    d: 2,
    txt: (E) =>
      `Un brancardier vous montre son podomètre. Votre service le plus éloigné est à ${ailleurs(E)} cases des urgences, et chaque trajet garde un lit occupé des deux côtés.`,
    c: [
      {
        t: "Deux brancardiers de plus",
        e: "110 000 € par an. Les trajets sont un quart plus rapides.",
        f: (E) => {
          effet(E, "pas", 1.27);
          effet(E, "dot", -110);
          return "Regardez les allées : les lits passent plus vite.";
        },
      },
      {
        t: "Tenir compte des distances au prochain chantier",
        e: "Gratuit, si vous vous en souvenez.",
        f: (E) => {
          conf(E, "soi", 2);
          return "Il a noté la date. Il repassera au prochain permis de construire.";
        },
      },
      { t: "Le remercier", e: "", f: () => "Il est reparti. Treize kilomètres, ce jour-là." },
    ],
  },
  heberge: {
    t: "Le médecin qui cherche ses patients",
    j: 21,
    d: 1,
    txt: (E) =>
      `${E.an.heb} patients ont dormi cette année dans un service qui n'est pas le leur. Une interne de médecine fait le tour des étages chaque matin pour les retrouver.`,
    c: [
      {
        t: "Une équipe mobile pour les patients hébergés",
        e: "140 000 € par an. Leurs séjours redeviennent presque normaux.",
        f: (E) => {
          effet(E, "heb", 0.85);
          effet(E, "dot", -140);
          conf(E, "med", 5);
          return "Chaque patient hébergé est vu avant 10 h.";
        },
      },
      {
        t: "Agrandir plutôt le service qui manque de lits",
        e: "La cause est là. Le délai aussi.",
        f: (E) => {
          conf(E, "med", 1);
          return "Le panneau d'un service plein propose un niveau de plus.";
        },
      },
    ],
  },
  ville: {
    t: "Les médecins de la ville proposent un numéro",
    j: 21,
    d: 1,
    txt: () =>
      "Une partie des personnes qui attendent dehors aurait pu être vue en ville. Il faut quelqu'un au téléphone.",
    c: [
      {
        t: "Ouvrir la ligne avec eux",
        e: "130 000 € par an. Un quart de petites blessures en moins aux urgences.",
        f: (E) => {
          effet(E, "p:bobo", 0.75);
          effet(E, "dot", -130);
          return "La file raccourcit. Les recettes des petits passages aussi.";
        },
      },
      { t: "Laisser chacun chez soi", e: "", f: () => "Le numéro existait déjà. Personne ne le connaissait." },
    ],
  },
  pontdor: {
    t: "La clinique appelle vos médecins",
    j: 14,
    d: 2,
    txt: () => "Un tiers de salaire en plus, et pas de gardes. Deux de vos médecins hésitent.",
    c: [
      {
        t: "Leur confier un projet de service",
        e: "150 000 € par an. Demande une confiance médicale de 45.",
        si: (E) => E.conf.med >= 45,
        f: (E) => {
          effet(E, "dot", -150);
          conf(E, "med", 8);
          return "Ils restent. L'un des deux a déjà changé trois plannings.";
        },
      },
      {
        t: "Appeler deux intérimaires",
        e: "Ils travaillent bien, et repartent. Le service passe en intérim.",
        f: (E) => {
          const b = grand(E);
          b.m = Math.max(0, b.m - 2);
          b.int = 1;
          conf(E, "med", -3);
          return `Deux médecins partent ${SERV[b.k].de}. Des remplaçants arrivent au double du tarif.`;
        },
      },
      {
        t: "Les laisser partir",
        e: "Des lits s'éteindront le temps de recruter.",
        f: (E) => {
          const b = grand(E);
          b.m = Math.max(0, b.m - 2);
          conf(E, "med", -5);
          return `Deux médecins partent ${SERV[b.k].de}. Comptez les fenêtres sombres.`;
        },
      },
    ],
  },
  maire: {
    t: "Le maire veut une maternité",
    j: 28,
    d: 1,
    txt: () =>
      "Les naissances de la ville se font à quarante minutes de route. Il vous demande une date, devant la presse.",
    c: [
      {
        t: "Promettre une ouverture dans dix-huit mois",
        e: "La ville vous soutient tout de suite. Une promesse se tient.",
        f: (E) => {
          E.promesse = Math.floor(E.t) + 546;
          conf(E, "usa", 8);
          return "La date est en une du journal. Elle est aussi dans le carnet du maire.";
        },
      },
      {
        t: "Expliquer pourquoi c'est trop tôt",
        e: "Il faut au moins trois cents naissances par an, sauf isolement reconnu par l'ARS, et une équipe jour et nuit.",
        f: (E) => {
          conf(E, "usa", -3);
          conf(E, "tut", 3);
          return "Le maire est déçu. L'ARS a apprécié la réponse.";
        },
      },
    ],
  },
  robot: {
    t: "Le robot du bloc",
    j: 28,
    d: 1,
    txt: () =>
      "La clinique a le sien. Vos chirurgiens ont apporté la brochure, et deux signatures de confrères prêts à venir.",
    c: [
      {
        t: "L'acheter",
        e: "1,7 M€, puis 160 000 € d'entretien par an.",
        f: (E) => {
          M.investit(E, B(E, "bloc")[0], 1700);
          effet(E, "dot", -160);
          effet(E, "ambu", 0.88);
          conf(E, "med", 12);
          return "Les patients opérés rentrent un peu plus tôt. Le contrat d'entretien, lui, reste vingt ans.";
        },
      },
      {
        t: "Demander d'abord combien de patients en ont besoin",
        e: "Les chirurgiens comptent.",
        f: (E) => {
          conf(E, "med", -2);
          conf(E, "tut", 3);
          return "Quarante par an. La clinique accepte de partager le sien le jeudi.";
        },
      },
    ],
  },
  plan: {
    t: "Les chantiers sont gelés",
    j: 21,
    d: 0,
    crise: 1,
    txt: (E) =>
      `La caisse est à ${E.argent < 0 ? "−" : ""}${eur(E.argent)}. L'ARS propose une aide de trésorerie, une seule fois, contre un plan de redressement.`,
    c: [
      {
        t: "Signer le plan de redressement",
        e: "4 M€ versés maintenant. Les lits qui ne servent pas ferment, les lits fermés d'un service plein rouvrent. Pendant un an, les agents en trop rejoignent d'autres hôpitaux.",
        f: (E) => {
          M.mouv(E, 4000, "Aide de trésorerie de l'ARS");
          E.redress = 1;
          E.planFin = E.t + 364;
          for (const b of soin(E))
            if (b.ok && !["urg", "rea", "mat"].includes(b.k)) {
              const o = b.oc ?? 1;
              if (o > 0.8) M.regleLits(E, b, 99);
              else if (o < 0.6) M.regleLits(E, b, Math.max(2, Math.ceil((M.places(E, b) * (o + 0.1)) / 0.85)));
            }
          conf(E, "soi", -4);
          return "L'aide est versée. Le résultat devra redevenir positif : elle ne reviendra pas.";
        },
      },
      {
        t: "Tenir sans aide",
        e: "Vous gardez tous vos lits. La caisse n'a plus de secours avant −4,5 M€.",
        f: (E) => {
          conf(E, "tut", -4);
          return "L'ARS prend note de votre refus.";
        },
      },
    ],
  },
  lits: {
    t: "Trop de lits pour vos patients",
    j: 28,
    d: 0,
    txt: (E) => {
      const v = lits(E);
      return `En moyenne, ${v.o} lits occupés sur ${v.p}. Les équipes sont payées pour tous les lits : les ${v.f} lits de trop coûtent environ ${eur(v.c)} par an.`;
    },
    c: [
      {
        t: "Fermer les lits de trop",
        e: "Les agents rejoignent les postes vides, puis d'autres hôpitaux, en quelques semaines. Vous pourrez rouvrir ces lits depuis la fiche de chaque service.",
        f: (E) => {
          const v = lits(E);
          for (const [b, n] of v.L) M.regleLits(E, b, n);
          conf(E, "soi", -2);
          return `${v.f} lits ferment. Aucun patient ne perd sa place.`;
        },
      },
      {
        t: "Garder tous les lits ouverts",
        e: "Utile si vous attendez plus de patients. La dépense continue.",
        f: () => "Les chambres restent prêtes, et les équipes aussi.",
      },
    ],
  },
  vide: {
    t: "Un étage de chirurgie sans opérés",
    j: 28,
    d: 1,
    txt: (E) =>
      `L'ARS visite la chirurgie : ${nb(E.bats.find((b) => b.k == "chir")?.ouv || 0, "lit")}, une équipe complète, aucun bloc sur l'île. Personne ne peut y être opéré.`,
    c: [
      {
        t: "Demander une aide pour bâtir le bloc",
        e: "3 M€ versés maintenant. 200 000 € de dotation en moins chaque année.",
        f: (E) => {
          M.mouv(E, 3000, "Aide de l'ARS pour le bloc");
          effet(E, "dot", -200);
          conf(E, "tut", -3);
          return "L'aide est versée. L'ARS reviendra voir la première opération.";
        },
      },
      {
        t: "Fermer ces lits en attendant",
        e: "Leur équipe ira sur les postes vides. Le bloc attendra.",
        f: (E) => {
          const b = E.bats.find((b) => b.k == "chir");
          if (b) {
            M.regleLits(E, b, 0);
            for (const q of ["S", "M"]) {
              const s = q.toLowerCase();
              E["volant" + q] = (E["volant" + q] || 0) + b[s];
              b[s] = 0;
            }
          }
          return "Les fenêtres de la chirurgie s'éteignent. Vous rouvrirez les lits depuis sa fiche.";
        },
      },
    ],
  },
  certif: {
    t: "La certification approche",
    j: 28,
    d: 1,
    txt: () => "Une visite dans trois mois. Les évaluateurs choisiront un patient et referont son trajet, pas à pas.",
    c: [
      {
        t: "Refaire le trajet d'un patient avec les équipes",
        e: "60 000 €, et des vérités utiles.",
        f: (E) => {
          M.verse(E, -60);
          effet(E, "los", 0.97, 364);
          conf(E, "soi", 4);
          return "Entre les urgences et l'étage, personne ne savait qui prévenait qui.";
        },
      },
      {
        t: "Mettre à jour les classeurs",
        e: "Trois cents pages.",
        f: (E) => {
          conf(E, "soi", -3);
          return "Les classeurs sont parfaits. Ils ne marchent pas.";
        },
      },
    ],
  },
  depart: {
    t: "Votre poste est publié",
    j: 28,
    d: 1,
    txt: () => "Vous quittez l'hôpital le 31 décembre. Il continuera sans vous : que laissez-vous derrière ?",
    c: [
      {
        t: "Un an de tuilage avec les chefs de service",
        e: "Vos règles deviennent les leurs.",
        f: (E) => {
          E.relais = 1;
          conf(E, "med", 5);
          conf(E, "soi", 5);
          return "Les décisions prises avec les équipes leur survivront.";
        },
      },
      {
        t: "Un dernier grand chantier",
        e: "1 M€ de l'ARS, à dépenser avant de partir.",
        f: (E) => {
          M.mouv(E, 1000, "Aide de l'ARS");
          E.relais = 0;
          return "Le ruban sera coupé en votre absence.";
        },
      },
    ],
  },
};
Object.assign(CARTES, Q.CART);
/* le carnet : la notion de cours derrière chaque moment vécu, avec son unité d'enseignement */
export const NOTIONS = {
  projet: [
    "Un cap, cinq ans au plus",
    "Le projet d'établissement fixe la politique générale de l'hôpital, pour cinq ans au maximum, et s'appuie sur un projet médical. Il sert à refuser autant qu'à choisir. Le jeu le réduit à un seul indicateur.",
    "UE 04.04 ; durée : code de la santé publique, L. 6143-2",
  ],
  dossier: [
    "Deux fenêtres par an",
    "Les demandes d'autorisation se déposent pendant deux fenêtres annuelles, puis six mois d'instruction et une visite de conformité. Le jeu ramène l'instruction à trois mois, et n'applique les fenêtres qu'à trois activités. La médecine et les urgences sont aussi soumises à autorisation : le jeu les suppose accordées.",
    "UE 04.04",
  ],
  demandes: [
    "Financer, c'est refuser",
    "Chaque demande est fondée. La comparer aux autres oblige à dire quel blocage compte le plus pour les patients. Le jeu simplifie : dans la réalité, un pôle peut décider de ses recrutements s'il les finance.",
    "UE 20.04",
  ],
  nuit: [
    "Un lit donné à 21 h manque à 1 h",
    "À 17 h, on compte les patients à hospitaliser. À 21 h, on compte ce qu'il restera pour l'urgence de 1 h. Le directeur organise les moyens, les médecins décident des priorités, de l'orientation et des sorties.",
    "Garde de direction",
  ],
  afflux: [
    "Répartir, puis informer",
    "Le plan blanc est le second niveau, après la mobilisation interne. Le directeur le déclenche et informe l'ARS sans délai, qui informe le préfet. Un exercice a lieu chaque année.",
    "UE 14.01",
  ],
  ete: [
    "La dette des rappels",
    "Solliciter toujours les mêmes agents remplit le planning ce soir et vide les équipes plus tard. Un pool de volontaires, qui choisissent leurs créneaux, supprime les rappels subis.",
    "UE 09.02 et cas Bouvret",
  ],
  tarif: [
    "La régulation prix-volume",
    "L'enveloppe nationale est fixée d'avance. Quand l'activité prévue de tous les hôpitaux augmente, les tarifs montent moins, ou baissent. Les baisses du jeu sont un réglage : en 2026, le ministère a annoncé des tarifs stabilisés, et en 2021 et 2023 ils avaient fortement augmenté.",
    "UE 07.02",
  ],
  eau: [
    "Tester petit, persévérer",
    "Un hôpital indique être passé de 177 000 à 13 000 bouteilles. Une première tentative avait été bloquée par les syndicats. La seconde a commencé par des tests, et le cours conseille d'éviter l'été.",
    "UE 24.03",
  ],
  banderole: [
    "Qualifier, sécuriser, alerter, tracer",
    "Une mesure de garde doit rester proportionnée. L'enlèvement immédiat traite la voiture et laisse le conflit entier. Sur la voie publique, il relève de la police. Sans danger ni accès bloqué, le dialogue passe d'abord.",
    "Garde de direction",
  ],
  greve: [
    "Le préavis sert à négocier",
    "Cinq jours francs, avec obligation de négocier. L'assignation par le directeur se limite aux agents indispensables. La réquisition relève du préfet.",
    "UE 09.07",
  ],
  panne: [
    "Coopérer, du plus souple au plus intégré",
    "Convention, groupement de coopération, groupement d'intérêt public. Un voisin traité en partenaire aide quand vos lits sont pleins.",
    "UE 06.03",
  ],
  maire: [
    "Trois cents naissances",
    "Une maternité doit prévoir au moins trois cents naissances par an. L'ARS peut y déroger si les autres sont trop loin pour une part importante de la population. Sans maternité, un centre périnatal de proximité assure les consultations.",
    "UE 04.02 ; code de la santé publique, R. 6123-50",
  ],
  plan: [
    "Le plan de redressement",
    "L'ARS le demande quand la situation financière l'exige. S'il échoue, elle peut placer l'hôpital sous administration provisoire. L'aide unique de 4 M€ est un réglage du jeu.",
    "UE 07.05 ; code de la santé publique, L. 6143-3 et L. 6143-3-1",
  ],
  normes: [
    "Payer une fois, amortir longtemps",
    "Dans un exercice du cours, un bâtiment de 1,4 M€ amorti sur vingt ans pèse 70 000 € par an sur le résultat. La caisse, elle, se vide le jour du paiement. Le jeu amortit tout sur vingt-huit ans, même un robot, qui s'use plus vite.",
    "UE 07, livret d'exercices",
  ],
  cyber: [
    "Isoler, alerter, passer au papier",
    "Après une attaque, compter un mois pour la messagerie, trois mois pour les applications critiques, plus de neuf mois pour tout retrouver. Le jeu raccourcit ces délais.",
    "UE 12.03",
  ],
  sauvegarde: [
    "S'exercer avant la crise",
    "Un plan jamais essayé reste un classeur. L'exercice montre ce qui manque, au moment où l'on peut encore l'acheter.",
    "UE 14.01",
  ],
  canicule: [
    "Le bâtiment soigne aussi",
    "Bloc, dialyse et chambres froides sont exposés à la chaleur. L'isolation et les arbres comptent, à condition d'avoir été prévus des années plus tôt.",
    "UE 17.04",
  ],
  grippe: [
    "Préparer avant le pic",
    "Une vague annoncée laisse le temps de vacciner, de garder des lits et de reporter des opérations. Si cela ne suffit pas, le plan de mobilisation interne vient d'abord, le plan blanc ensuite.",
    "UE 14.01",
  ],
  certif: [
    "Le patient traceur",
    "La certification revient tous les quatre ans. Les évaluateurs refont le parcours d'un patient : ils voient l'organisation réelle. Une vraie visite suit plusieurs patients et contrôle aussi des critères impératifs. Le jeu retient un seul trajet.",
    "UE 13.01",
  ],
  depart: [
    "La robustesse est dans l'organisation",
    "Une maison qui tient grâce à une seule personne ne tient pas. Ce qui reste : des règles partagées, des équipes stables, des marges.",
    "UE 20.05",
  ],
  cle: [
    "La clé de répartition",
    "Il existe autant de coûts complets que de façons de partager les frais communs. Fermer un service qui paraît en déficit laisse ces frais aux autres.",
    "UE 08.02 et 08.03",
  ],
  poste: [
    "Un poste, six personnes",
    "Tenir un poste jour et nuit, toute l'année, demande environ 6,05 équivalents temps plein.",
    "UE 09.09",
  ],
  decl: [
    "Le service qui ne déclare rien",
    "Beaucoup de déclarations peut signaler une équipe où l'on ose parler. Une étude de 1996, sur huit équipes, trouvait davantage d'erreurs détectées là où l'encadrement était mieux noté. Elle ne dit pas si ces équipes se trompent moins. Zéro déclaration est un signal d'alerte.",
    "UE 26.02",
  ],
  regle: [
    "Trois questions avant de décider",
    "Quel comportement cette règle encourage-t-elle ? Quels effets apparaîtront plus tard ? Où est le vrai point de levier ?",
    "UE 20.01",
  ],
  fir: [
    "L'argent fléché",
    "Le fonds d'intervention régional se verse par convention : un objet, une évaluation, des engagements. Si l'engagement n'est pas tenu, les sommes peuvent être reprises, après échange avec l'établissement. L'aide à l'investissement, elle, demande des efforts d'efficience et des fonctions support partagées. Les montants sont des réglages du jeu.",
    "code de la santé publique, R. 1435-33 ; instruction DGOS du 11 mai 2026",
  ],
  titre3: [
    "Les recettes de la maison",
    "Chambres particulières, stationnement, prestations vendues : ces recettes ne viennent pas de l'assurance maladie obligatoire. La chambre particulière se facture si le patient l'a demandée. Les prix sont des réglages du jeu.",
    "DREES, La complémentaire santé, édition 2024, fiche 21",
  ],
  mecenat: [
    "Donner un sens au don",
    "Un don finance un projet précis, visible par ceux qui donnent. Il ne paie pas durablement une équipe.",
    "règle de prudence du jeu",
  ],
  sommeil: [
    "Fermer pour un temps",
    "L'autorisation d'une activité de soins devient caduque après plus de six mois sans activité, sauf accord de l'ARS. Les murs, eux, continuent de s'amortir.",
    "code de la santé publique, L. 6122-11",
  ],
  relais: [
    "L'aval se loue aussi",
    "Un lit qui se libère plus tôt vaut un lit de plus. L'hospitalisation à domicile et les conventions avec la ville ouvrent en quelques semaines, un bâtiment en plusieurs mois. Les prix et les délais sont des réglages du jeu.",
    "réglage du jeu",
  ],
  heliport: [
    "L'hélicoptère sert aussi à partir",
    "En 2013, 40 % des missions de secours et d'aide médicale urgente des trois principales flottes étaient des transferts en urgence d'un hôpital à un autre. C'était l'activité principale des hélicoptères des SMUR. Le seuil, le prix et les effets de l'héliport sont des réglages du jeu.",
    "IGA, IGAS, CGEFi et CGA, Les hélicoptères de service public, mai 2016, page 24",
  ],
  dragon: [
    "Trois façons d'arriver",
    "En 2023, sept patients sur dix venaient aux urgences par leurs propres moyens ou avec un proche, un quart en ambulance ou avec les pompiers, un sur cent avec le SMUR. L'hélicoptère ne sert qu'à quelques-uns, à condition qu'un bloc et un lit de soins critiques les attendent.",
    "DREES, Études et résultats, n° 1334",
  ],
  eprd: [
    "Le budget prévisionnel",
    "L'EPRD part au plus tard le 1er janvier. Sans réponse de l'ARS sous trente jours, il est approuvé. Un hôpital sous plan de redressement attend, lui, un accord exprès. Le seuil de déficit est de 3 % des produits, et de 2 % pour les CHU et les établissements dirigés par un emploi fonctionnel. Le compte financier vient en juin.",
    "UE 07.05",
  ],
};
Object.assign(
  NOTIONS,
  SV.SAVOIR,
  Q.SAVOIR,
  P.SAVOIR,
  RS.SAVOIR,
  DC.SAVOIR,
  TE.SAVOIR,
  EN.SAVOIR,
  AC.SAVOIR,
  TJ.SAVOIR,
  RP.SAVOIR,
  AP.SAVOIR,
  GD.SAVOIR,
  RG.SAVOIR,
  CO.SAVOIR,
  SJ.SAVOIR,
  VI.SAVOIR,
  CS.SAVOIR,
  EC.SAVOIR,
  MR.SAVOIR,
  CA.SAVOIR,
  GR.SAVOIR,
);
M.lien.sortie = SJ.sortie;
Object.assign(
  CARTES,
  P.CARTE,
  RP.CARTE,
  AP.CARTE,
  GD.CARTE,
  RG.CARTE,
  CO.CARTE,
  DU.CARTE,
  VI.CARTE,
  EC.CARTE,
  MR.CARTE,
  CX.CARTE,
  CA.CARTE,
  GR.CARTE,
  CZ.CARTE,
  DC.CARTES,
  HIST,
  CS.CARTE,
);
export const apprends = (E, k) => {
  E.carnet ??= [];
  if (NOTIONS[k] && !E.carnet.includes(k)) {
    E.carnet.push(k);
    return 1;
  }
  return 0;
};
/* le calendrier du mandat : [année, jour, carte, condition] */
const CAL = [
  [1, 152, "ete", (E) => soin(E).length > 1],
  [1, 225, "projet", (E) => soin(E).length > 1],
  [1, 300, "demandes", (E) => soin(E).length > 2],
  [2, 300, "demandes"],
  [3, 300, "demandes"],
  [4, 300, "demandes"],
  [2, 2, "grippe"],
  [2, 66, "tarif"],
  [2, 110, "sauvegarde"],
  [2, 152, "ete"],
  [2, 250, "banderole"],
  [3, 20, "normes"],
  [3, 118, "eau"],
  [4, 24, "normes", (E) => E.delai],
  [4, 6, "grippe"],
  [4, 66, "tarif"],
  [4, 95, "panne"],
  [4, 152, "ete"],
  [5, 12, "certif"],
  [5, 240, "depart"],
];
/* ce qui revient sans être redemandé : le tarif de mars, et l'été réglé comme l'an dernier */
const HAB = [
  [
    3,
    66,
    (E) => {
      CARTES.tarif.avant(E);
      E.tarif = (E.tarif || 1) * (1 - E.baisse / 100);
      return `Campagne tarifaire : le prix des séjours baisse encore de ${E.baisse.toLocaleString("fr")} %.`;
    },
  ],
  [3, 170, ete2],
  [
    5,
    66,
    (E) => {
      CARTES.tarif.avant(E);
      E.tarif = (E.tarif || 1) * (1 - E.baisse / 100);
      return `Campagne tarifaire : le prix des séjours baisse encore de ${E.baisse.toLocaleString("fr")} %.`;
    },
  ],
  [5, 170, ete2],
];
function ete2(E) {
  const m = [...(E.memo || [])].reverse().find((z) => z.k == "ete"),
    o = CARTES.ete.c[m ? m.i : 2];
  o.f(E);
  return `Congés d'été, comme l'an dernier : ${o.t.toLowerCase()}.`;
}
/* entre deux échéances, l'hôpital vient vous parler de ce qu'il est devenu. Chaque visite suit l'état réel */
const ailleurs = (E) => {
  const u = B(E, "urg")[0];
  return u
    ? Math.max(
        0,
        ...soin(E)
          .filter((b) => b != u)
          .map((b) => M.distance(E, u, b)),
      )
    : 0;
};
const VISITES = [
  ...Q.VENUES,
  [
    "vide",
    (E) => !E.bats.some((b) => b.k == "bloc") && E.bats.some((b) => b.k == "chir" && b.ok && !b.ars && b.ouv > 0),
  ],
  ["brancard", (E) => ailleurs(E) >= 9],
  ["heberge", (E) => (E.an.heb || 0) > 25],
  ["ville", (E) => E.bats[0].file.length > 3 || E.an.partis > 150],
  ["pontdor", (E) => soin(E).some((b) => b.k != "urg" && b.m > 1)],
  ["maire", (E) => M.permis(E).has("mat") && !E.bats.some((b) => b.k == "mat") && M.annee(E) < 4],
  ["robot", (E) => a(E, "bloc")],
];
/* chaque année pose son problème */
/* deux traits tirés au sort font de Port-Clair une ville différente à chaque partie */
export const TRAITS = {
  age: { t: "une ville âgée", x: "La ville est âgée : un tiers de chutes en plus.", m: [["p:chute", 1.33]] },
  plage: {
    t: "une station balnéaire",
    x: "La plage attire du monde : 15 % de patients en plus en juillet et en août.",
    m: [["ete", 1.25]],
  },
  usine: {
    t: "un port industriel",
    x: "Le port travaille : un tiers de fractures en plus.",
    m: [["p:fracture", 1.33]],
  },
  desert: {
    t: "peu de médecins de ville",
    x: "Les médecins de ville manquent : un quart de petites blessures en plus.",
    m: [["p:bobo", 1.25]],
  },
  fac: {
    t: "une école de santé voisine",
    x: "Une école de santé est voisine : un cinquième de candidats en plus.",
    m: [["rec", 1.2]],
  },
  ouvrages: {
    t: "un climat humide",
    x: "Le climat est humide : un cinquième d'infections en plus.",
    m: [["p:infection", 1.2]],
  },
};
export function territoire(E, g = (Math.random() * 1e6) | 0) {
  E.grain = g + 1;
  const K = Object.keys(TRAITS);
  K.sort((x, y) => de1(E, x) - de1(E, y));
  E.traits = K.slice(0, 2);
  for (const k of E.traits) for (const [c, v] of TRAITS[k].m) effet(E, c, v, 9e9);
  return E;
}
/* un tirage stable, propre à la partie : le même mot donne toujours la même valeur, entre 0 et 1 */
export const de1 = (E, s) => {
  let h = E.grain || 0;
  for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const LIBRE = new Set(["sauvegarde", "banderole", "normes", "eau", "cyber", "panne", "canicule", "demandes", "projet"]);
const quand = (E, y, q, k) =>
  E.grain && LIBRE.has(k)
    ? q +
      Math.round(
        (de1(E, y + k) - 0.5) * (k == "cyber" || k == "banderole" || k == "eau" ? 80 : k == "canicule" ? 24 : 36),
      )
    : q;
export const ANNEES = [
  ["Tenir", "Le bâtiment est neuf et vide. Ouvrez des lits, sans vider la caisse."],
  [
    "Trouver des équipes",
    "Les hôpitaux voisins recrutent aussi. Les candidats seront un quart de moins, toute l'année.",
  ],
  [
    "Bâtir sans fermer",
    "La commission de sécurité s'annonce. Il faudra faire des travaux pendant que les patients arrivent.",
  ],
  [
    "Compter avec le territoire",
    "La clinique d'en face va mal. Ce qui ferme là-bas arrive ici par le pont. La ville vieillit : les lits et l'aval se remplissent.",
  ],
  ["Laisser une maison qui tient", "La certification, puis votre départ. Après vous, l'hôpital vivra un an sans vous."],
];

export function vie(E, dt) {
  const j = Math.floor(E.t);
  E.cartes ??= [];
  E.fait ??= {};
  if (E.cs) CS.pas(E);
  if (j != E.jv) {
    E.jv = j;
    Q.jour(E, j);
    CS.passe(E, j);
    if (E.duo) VO.passe(E);
    else SO.passe(E);
    P.jour(E, j);
    RP.jour(E, j);
    RS.jour(E);
    LV.passe(E);
    DC.passe(E);
    TE.passe(E);
    SN.passe(E);
    EN.passe(E);
    SJ.passe(E);
    AC.passe(E);
    TJ.passe(E);
    AP.passe(E);
    GD.passe(E);
    RG.passe(E);
    CO.passe(E);
    DU.passe(E);
    VI.passe(E);
    MR.passe(E);
    EC.passe(E);
    CX.passe(E);
    CA.passe(E);
    GR.passe(E);
    SV.passe(E, apprends);
    MJ.passe(E);
    NO.passe(E);
    calcule(E);
    const an = M.annee(E),
      d = j % AN;
    /* à deux, la partie continue : après la cinquième année, le calendrier des années 2 à 5 revient */
    const ya = an > 5 ? 2 + ((an - 2) % 4) : an,
      ck = an > 5 ? an + "x" : "";
    for (const [y, q0, k, si] of CAL) {
      const q = quand(E, y, q0, k);
      if (ya == y && d >= q && d < q + 21 && !E.fait[ck + y + k]) {
        if (k == "grippe" || !CARTES[k].crise || calmeE(E)) {
          E.fait[ck + y + k] = 1;
          if (!si || si(E)) pose(E, k);
        }
      }
    }
    for (const [y, q, f] of HAB)
      if (an == y && d == q && !E.fait["h" + y + q]) {
        E.fait["h" + y + q] = 1;
        E.ev.push(["dit", f(E)]);
      }
    if (E.cartes.some((c) => !c.p)) E.derC = j;
    else if (!E.nuit && j - (E.derC || 20) >= 38) {
      const v = [...VISITES]
        .sort((x, y) => (E.grain ? de1(E, x[0]) - de1(E, y[0]) : 0))
        .find(([k, si]) => !E.fait["v" + k] && si(E));
      if (v) {
        E.fait["v" + v[0]] = 1;
        pose(E, v[0]);
      } else E.derC = j - 14;
    }
    if (E.promesse && (j >= E.promesse || a(E, "mat"))) {
      const t = a(E, "mat");
      E.promesse = 0;
      conf(E, "usa", t ? 12 : -14);
      E.ev.push([
        "dit",
        t
          ? "La maternité ouvre, comme promis. Le maire coupe le ruban, et la file."
          : "La date promise pour la maternité est passée. La ville s'en souvient.",
      ]);
    }
    if (an == 2 && !E.fait.rec) {
      E.fait.rec = 1;
      effet(E, "rec", 0.75, AN);
    }
    if (E.t > (E.litT || 0) && !E.cartes.some((c) => c.k == "lits")) {
      const v = lits(E);
      if (v.p >= 60 && v.o < v.p * 0.58 && v.f >= 12) {
        E.litT = E.t + 120;
        pose(E, "lits");
      }
    }
    if (E.gel && !E.fait.plan) {
      E.fait.plan = 1;
      pose(E, "plan");
    }
    if (E.absT && E.t >= E.absT) {
      E.absT = 0;
      E.bats.forEach((b) => {
        b.abs = 0;
        if (b.int == 2) b.int = 0;
      });
    }
    if (E.rouvre && E.t >= E.rouvre) {
      E.rouvre = 0;
      E.bats.forEach((b) => {
        if (b.avant) {
          M.regleLits(E, b, Math.max(b.ouv, b.avant));
          b.avant = 0;
        }
      });
      E.ev.push(["dit", "Les lits fermés rouvrent."]);
    }
    if ([56, 238].includes(d) && E.fait.fen != j) {
      E.fait.fen = j;
      const L = [...M.permis(E)].filter(
        (k) => M.AFENETRE.has(k) && E.dos?.[k] == null && !E.bats.some((b) => b.k == k),
      );
      if (L.length)
        E.ev.push([
          "dit",
          `L'ARS reçoit les dossiers pendant dix semaines : ${L.map((k) => SERV[k].nom.replace(/^./, (c) => c.toLowerCase())).join(", ")}.`,
        ]);
    }
    for (const k in E.dos || {})
      if (E.dos[k] <= E.t && !E.fait["acc" + k]) {
        E.fait["acc" + k] = 1;
        if (!E.bats.some((b) => b.k == k))
          E.ev.push([
            "dit",
            `L'ARS autorise ${{ mat: "la maternité", dia: "la dialyse", psy: "la psychiatrie", rea: "les soins critiques" }[k]}. Il reste à bâtir.`,
          ]);
      }
    if (E.stopProg && E.t >= E.stopProg) E.stopProg = 0;
    if (E.noir && E.t >= E.noir) {
      E.noir = 0;
      E.ev.push(["dit", "Les écrans se rallument. Certains chiffres vous manquaient, d'autres non."]);
    }
    if (
      ((an == 2 && d >= 24 && d < 40) || (an == 4 && d >= 270 && d < 290)) &&
      d % 7 == 4 &&
      !E.duo /* la garde de nuit arrête le temps : jamais à deux */ &&
      !E.fait["nuit" + an] &&
      E.bats.length > 4
    ) {
      E.fait["nuit" + an] = 1;
      nuit(E, an == 4 ? 1 : 0);
    }
    if (an == 5 && d == 110 && !E.fait.visite) {
      E.fait.visite = 1;
      visite(E);
    }
    /* à deux, une carte attend au moins trente-six vraies secondes : c.r les compte */ for (const c of [...E.cartes])
      if (E.t >= c.fin && (!E.duo || (c.r ?? 99) >= 36)) repond(E, c, CARTES[c.k].d, 1);
  }
  if (E.nuit) veille(E);
}
const calmeE = (E) => E.argent > -1200;
/* à trois, une carte garde le rival dont elle parle : c.l */
export function pose(E, k) {
  if (E.duo && DU.SANS.has(k)) return;
  if (CA.traite(E, k)) return;
  const c = { id: E.nid++, k, t0: E.t, fin: E.t + CARTES[k].j, ...(E.tri ? { l: E.tri.f } : {}) };
  CARTES[k].avant?.(E);
  E.cartes.push(c);
  E.ev.push(["carte", c.id]);
}
export function repond(E, c, i, oblige) {
  return TR.avec(E, c.l, () => repond1(E, c, i, oblige));
}
function repond1(E, c, i, oblige) {
  const C = CARTES[c.k],
    o = C.c[i];
  if (!oblige && o.si && !o.si(E)) return null;
  P.pol(E).ctx = texte(C.t, E) + " : " + texte(o.t, E).replace(/^./, (z) => z.toLowerCase());
  E.cartes = E.cartes.filter((z) => z != c);
  const r = o.f(E);
  P.pol(E).ctx = "";
  calcule(E);
  apprends(E, c.k);
  (E.memo ??= []).push({ t: E.t, k: c.k, i, r });
  E.ev.push(["reponse", texte(C.t, E), r]);
  return r;
}

/* ---------- la nuit sans lit : l'heure remplace la semaine, sur l'hôpital tel qu'il est bâti */
export const heure = (E) => 17 + (E.t - E.nuit.t0) * 24;
export const hh = (h) =>
  `${Math.floor(h) % 24} h${h % 1 > 0.02 ? " " + String(Math.floor((h % 1) * 60)).padStart(2, "0") : ""}`;
const lib = (E, k) => B(E, k).reduce((s, b) => s + Math.max(0, M.libres(E, b)), 0),
  att = (E) => E.pats.filter((p) => p.et == "bloque" && B(E, "urg").some((b) => b.id == p.b)).length;
export function nuit(E, s = 0) {
  E.nuit = {
    s,
    t0: E.t,
    i: 0,
    q: 0,
    log: [],
    av: { tr: E.an.transf, gr: E.an.graves, pa: E.an.partis, so: E.sorties },
  };
  if (s) {
    for (let i = 0; i < 4; i++) M.arrive(E, ["infection", "chute", "radio", "bobo"][i]);
    E.ev.push(["nuit"]);
    return;
  }
  if (E.pret == 1 && E.gardeFin > E.t) {
    E.nuit.gardes = E.pretN;
    E.gardeFin = 0;
    E.bats.forEach((b) => (b.garde = 0));
  }
  effet(E, "vague", 1.35, 0.42);
  effet(E, "p:infection", 2.2, 0.6);
  effet(E, "p:chute", 1.6, 0.6);
  for (let i = 0; i < 14; i++)
    M.arrive(E, ["infection", "infection", "chute", "radio", "infection", "bobo", "chute", "coeur"][i % 8]);
  E.ev.push(["nuit"]);
}
const note = (E, t) => E.nuit.log.push([hh(heure(E)), t]);
/* qui prête des lits à la médecine cette nuit : la chirurgie, sinon la gériatrie, sinon des chambres doublées */
const preteur = (E) => ["chir", "ger"].find((k) => a(E, k) && lib(E, k) > 0) || ["chir", "ger"].find((k) => a(E, k));
const double = (E, n) => {
  const b = B(E, "med").find((b) => M.actif(E, b));
  if (b) b.appoint = (b.appoint || 0) + n;
  return b;
};
const PR = { chir: ["de chirurgie", "en chirurgie"], ger: ["de gériatrie", "en gériatrie"] };
/* les moments où le directeur de garde décide de moyens. Les médecins gardent les priorités et les sorties */
export const GARDE = [
  {
    h: 17.4,
    t: (E) =>
      `${E.pats.filter((p) => p.et != "marche" || !p.sort).filter((p) => B(E, "urg").some((b) => b.id == p.b || b.id == p.dest)).length} patients aux urgences`,
    x: (E) =>
      `Les médecins estiment qu'il faudra hospitaliser la moitié d'entre eux. Il reste ${nb(lib(E, "med"), "lit")} en médecine${preteur(E) ? ` et ${lib(E, preteur(E))} ${PR[preteur(E)][1]}` : ""}.${E.nuit.gardes ? ` Les ${E.nuit.gardes} lits gardés depuis l'alerte grippe viennent d'ouvrir.` : ""}`,
    c: [
      {
        t: "Appeler les services pour connaître les sorties possibles",
        e: "Les médecins décident des sorties. Vous organisez les transports.",
        f: (E) => {
          let n = 0;
          for (const p of E.pats)
            if (
              p.et == "soin" &&
              p.f < 1.3 &&
              !["urg", "bloc", "ima", "lab"].includes(E.bats.find((b) => b.id == p.b)?.k)
            ) {
              p.f = 0.03 + n * 0.012;
              n++;
            }
          return n
            ? `${n} sortie${n > 1 ? "s validées" : " validée"} par les médecins. ${n > 1 ? "Ces lits se libèrent" : "Ce lit se libère"} avant 20 h.`
            : "Aucune sortie n'est possible ce soir.";
        },
      },
      {
        t: "Rappeler des soignants sur leurs repos",
        e: "Dans le respect des repos obligatoires. Les lits sans équipe s'ouvrent. La fatigue monte pour des semaines.",
        f: (E) => {
          let n = 0;
          for (const b of soin(E)) {
            const v = M.cible(b, "S") - b.s * (1 - (b.abs || 0));
            if (v > 0) {
              b.rap = Math.ceil(v);
              n += b.rap;
            }
            b.fat += 6;
          }
          E.finRap = E.t + 3;
          return n
            ? `${nb(n, "agent")} ${n > 1 ? "reviennent" : "revient"} pour la nuit.`
            : "Les équipes étaient au complet. Elles ont compris le message.";
        },
      },
      { t: "Laisser les urgences gérer", e: "", f: () => "Vous laissez votre numéro au cadre de garde." },
    ],
  },
  {
    h: 21,
    t: () => "L'étage de médecine se remplit",
    x: (E) =>
      `${lib(E, "med")} lit${lib(E, "med") > 1 ? "s libres" : " libre"} en médecine${preteur(E) ? `, ${lib(E, preteur(E))} ${PR[preteur(E)][1]}` : ""}. ${nb(att(E), "patient")} ${att(E) > 1 ? "attendent" : "attend"} un lit dans un box.`,
    c: [
      {
        t: (E) =>
          preteur(E) ? `Ouvrir tous les lits ${PR[preteur(E)][0]} à la médecine` : "Doubler six chambres de médecine",
        e: "Avec l'accord des médecins. Les box se vident tout de suite. Rien ne reste pour la nuit.",
        f: (E) => {
          const k = preteur(E);
          E.garde = 0;
          effet(E, "cellule", 1, 0.6);
          if (!k) {
            double(E, 6);
            return "Six lits d'appoint sont installés. Tous seront pris avant minuit.";
          }
          return `Les patients montent ${PR[k][1]}.`;
        },
      },
      {
        t: (E) =>
          preteur(E)
            ? `Garder deux lits ${PR[preteur(E)][0]} pour la nuit`
            : "Doubler six chambres, en garder deux vides",
        e: "Deux personnes de plus dormiront aux urgences.",
        f: (E) => {
          const k = preteur(E);
          E.preteur = k || "med";
          E.garde = 2;
          E.nuit.gl = 2;
          if (!k) {
            double(E, 4);
            return "Quatre lits d'appoint servent, deux restent vides.";
          }
          return "Deux lits restent vides, et tout le monde vous demande pourquoi.";
        },
      },
      {
        t: "Déclencher le plan de mobilisation interne",
        e: "Renforts et lits d'appoint. L'ARS est informée sans délai.",
        f: (E) => {
          E.nuit.plan = 1;
          const k = preteur(E);
          E.preteur = k || "med";
          E.garde = 2;
          E.nuit.gl = 2;
          double(E, 3);
          for (const b of soin(E)) {
            b.fat += 5;
            if (b.s < M.cible(b, "S")) b.rap = M.cible(b, "S") - b.s;
          }
          E.finRap = E.t + 3;
          M.verse(E, -140, "Plan de mobilisation interne");
          return "Le niveau 1 est déclenché. L'ARS prévient le préfet.";
        },
      },
    ],
  },
  {
    h: 25,
    t: (E) => (a(E, "bloc") ? "Une péritonite, au bloc maintenant" : "Une détresse respiratoire arrive"),
    x: (E) =>
      `${a(E, "bloc") ? "Le chirurgien opère dans vingt minutes." : "Le médecin veut un lit surveillé dans l'heure."} ${E.nuit.gl ? `Les ${E.nuit.gl} lits gardés à 21 h sont encore vides.` : lib(E, "med") + (preteur(E) ? lib(E, preteur(E)) : 0) > 0 ? "Un lit est encore libre." : "Tous les lits sont pris."}`,
    c: [
      {
        t: (E) => (E.nuit.gl ? "Ouvrir un des lits gardés" : "Donner le dernier lit libre"),
        e: "Un vrai lit, tout de suite.",
        si: (E) => E.nuit.gl > 0 || lib(E, "med") + (preteur(E) ? lib(E, preteur(E)) : 0) > 0,
        f: (E) => {
          E.garde = 0;
          if (E.preteur == "med") double(E, 2);
          M.arrive(E, a(E, "bloc") ? "peritonite" : "infection");
          conf(E, "med", 5);
          return a(E, "bloc")
            ? "Opéré à 1 h 40, réveillé dans un vrai lit."
            : "Installé à 1 h 20, sous oxygène, dans une chambre.";
        },
      },
      {
        t: "Demander un lit au CHU, de l'autre côté du pont",
        e: "Quarante minutes d'ambulance.",
        f: (E) => {
          E.an.transf++;
          E.transf++;
          E.nuit.perit = 0;
          conf(E, "med", -2);
          return "Le CHU a dit oui à 1 h 25. L'équipe a attendu près du téléphone.";
        },
      },
      {
        t: (E) =>
          a(E, "bloc") ? "Le garder en salle de réveil jusqu'au matin" : "Le garder dans un box jusqu'au matin",
        e: (E) =>
          a(E, "bloc")
            ? "Une infirmière du bloc ne rentrera pas chez elle."
            : "Un box et un soignant en moins pour les autres.",
        f: (E) => {
          if (!a(E, "bloc")) {
            B(E, "urg").forEach((b) => (b.fat += 10));
            M.arrive(E, "infection");
            conf(E, "med", -2);
            return "Il est stabilisé dans un box. La file s'allonge derrière lui.";
          }
          M.arrive(E, "peritonite");
          B(E, "bloc").forEach((b) => (b.fat += 14));
          E.nuit.perit = 1;
          return "Opéré à temps. Le bloc commencera en retard demain.";
        },
      },
    ],
  },
];
/* la seconde nuit, à l'automne de la quatrième année : l'afflux arrive par le pont, d'un coup */
const blesses = (E) =>
  E.pats.filter(
    (p) => ["fracture", "radio", "bobo"].includes(p.k) && B(E, "urg").some((b) => b.id == p.b) && p.et != "marche",
  );
export const AFFLUX = [
  {
    h: 17.6,
    t: () => "Un car s'est renversé sur le pont",
    x: (E) =>
      `Seize blessés arrivent dans l'heure${E.acc?.p2?.ok ? ", par le second pont" : ""}. ${a(E, "bloc") ? `${nb(M.places(E, B(E, "bloc")[0]), "salle")} au bloc, ${nb(lib(E, "chir"), "lit")} de chirurgie ${lib(E, "chir") > 1 ? "libres" : "libre"}.` : "Sans bloc ici, les fractures devront repartir."}`,
    avant: (E) => {
      for (let i = 0; i < 16; i++) M.arrive(E, ["fracture", "radio", "bobo", "fracture"][i % 4]);
    },
    c: [
      {
        t: "Déclencher le plan blanc de l'hôpital",
        e: (E) =>
          `220 000 €. Agents rappelés${a(E, "bloc") ? ", opérations programmées reportées quatre jours" : ""}. L'ARS est informée sans délai.`,
        f: (E) => {
          let n = 0;
          for (const b of E.bats)
            if (b.ok && b.s) {
              const v = Math.ceil(b.s * 0.25);
              b.rap = v;
              n += v;
              b.fat += 7;
            }
          E.finRap = E.t + 2;
          E.stopProg = E.t + 4;
          E.nuit.plan = 2;
          M.verse(E, -220, "Plan blanc");
          conf(E, "tut", 3);
          return `${nb(n, "agent")} ${n > 1 ? "reviennent" : "revient"}. L'ARS informe le préfet.`;
        },
      },
      {
        t: "Rappeler une seconde équipe de bloc",
        e: "Le bloc va deux fois plus vite cette nuit. Il sera épuisé demain.",
        si: (E) => a(E, "bloc"),
        f: (E) => {
          B(E, "bloc").forEach((b) => {
            b.vn = 0.5;
            b.fat += 16;
          });
          return "Deux chirurgiens et six infirmiers sont là en trente minutes.";
        },
      },
      {
        t: "Recevoir avec l'équipe présente",
        e: "",
        f: (E) => {
          conf(E, "soi", -4);
          return "L'interne trie sous l'auvent, avec un feutre.";
        },
      },
    ],
  },
  {
    h: 20.5,
    t: () => "Le SAMU et vos médecins préparent la répartition",
    x: (E) =>
      `Le CHU peut en prendre six. ${nb(blesses(E).length, "blessé")} ${blesses(E).length > 1 ? "occupent" : "occupe"} encore vos box. Les médecins décident qui peut voyager.`,
    c: [
      {
        t: "Organiser six départs vers le CHU",
        e: "Les médecins ont désigné les blessés transportables. Les box se libèrent. Leurs familles sont déjà chez vous.",
        f: (E) => {
          const L = blesses(E)
            .sort((x, y) => (y.k == "fracture") - (x.k == "fracture"))
            .slice(0, 6);
          L.forEach((p) => M.transfere(E, p));
          E.nuit.loin = L.length;
          return `${nb(L.length, "blessé")} ${L.length > 1 ? "partent" : "part"} en ambulance. Le régulateur note l'heure de chaque départ.`;
        },
      },
      {
        t: "Demander à garder tout le monde",
        e: "Le SAMU peut l'accepter. Les box resteront pleins.",
        f: (E) => {
          conf(E, "med", -2);
          B(E, "urg").forEach((b) => (b.fat += 6));
          return "Personne ne part. L'attente s'allonge pour les autres.";
        },
      },
    ],
  },
  {
    h: 24.5,
    t: () => "Les familles remplissent le hall",
    x: (E) =>
      `Vingt-deux personnes cherchent un nom.${E.nuit.loin ? ` ${nb(E.nuit.loin, "blessé")} ${E.nuit.loin > 1 ? "sont" : "est"} au CHU, et elles l'ignorent.` : ""} Une caméra s'est installée près de l'entrée.`,
    c: [
      {
        t: "Ouvrir une salle, avec un cadre et une psychologue",
        e: "Un seul interlocuteur, une information par heure.",
        f: (E) => {
          conf(E, "usa", 7);
          conf(E, "soi", 2);
          return "À 3 h, chaque famille sait où est son proche.";
        },
      },
      {
        t: "Répondre d'abord à la caméra",
        e: "",
        f: (E) => {
          conf(E, "usa", -5);
          return "Une famille apprend l'état d'un blessé par la télévision.";
        },
      },
      {
        t: "Demander à tous d'appeler demain",
        e: "",
        f: (E) => {
          conf(E, "usa", -9);
          return "Le standard reçoit deux cents appels avant l'aube.";
        },
      },
    ],
  },
];
export const gardes = (E) => (E.nuit?.s ? AFFLUX : GARDE);
function veille(E) {
  const N = E.nuit,
    h = heure(E),
    g = gardes(E)[N.i];
  if (g?.avant && !N["v" + N.i] && h >= g.h - 0.5) {
    N["v" + N.i] = 1;
    g.avant(E);
  }
  if (g && h >= g.h && !N.q) {
    N.q = 1;
    E.ev.push(["garde"]);
  }
  if (h >= 31) {
    N.fini = 1;
    N.res = {
      tr: E.an.transf - N.av.tr,
      gr: E.an.graves - N.av.gr,
      pa: E.an.partis - N.av.pa,
      so: E.sorties - N.av.so,
    };
    E.derniere = N;
    apprends(E, N.s ? "afflux" : "nuit");
    E.nuit = null;
    E.garde = 0;
    E.bats.forEach((b) => {
      b.rap = 0;
      b.vn = 0;
      b.appoint = 0;
    });
    E.preteur = 0;
    E.ev.push(["matin"]);
  }
}
export function decideNuit(E, i) {
  const N = E.nuit,
    g = gardes(E)[N.i],
    o = g.c[i];
  if (o.si && !o.si(E)) return;
  const r = o.f(E);
  note(E, `${texte(o.t, E)}. ${r}`);
  N.i++;
  N.q = 0;
  return r;
}
/* le retour d'expérience : une seule leçon devient une règle */
export const LECONS = [
  {
    t: "Une cellule qui suit les lits à chaque heure",
    e: "200 000 € par an. Un lit libre est trouvé deux fois plus vite.",
    f: (E) => {
      effet(E, "cellule", 1);
      effet(E, "dot", -200);
    },
  },
  {
    t: "Un accord avec le voisin pour l'aval",
    e: "150 000 € par an. Les séjours raccourcissent de 3 %.",
    f: (E) => {
      effet(E, "los", 0.97);
      effet(E, "dot", -150);
    },
  },
  {
    t: "Un pool de volontaires pour les renforts",
    no: aPool,
    e: "180 000 € par an. La fatigue recule partout.",
    f: (E) => {
      E.pool = 1;
      effet(E, "fat", -6);
      effet(E, "dot", -180);
    },
  },
  {
    t: "Un exercice d'afflux chaque automne, avec les pompiers",
    e: "60 000 € par an. Les petites blessures repartent 15 % plus vite.",
    s: 1,
    f: (E) => {
      effet(E, "tri", 0.85);
      effet(E, "dot", -60);
    },
  },
  { t: "Classer la main courante", e: "Gratuit. Tout le monde est fatigué.", f: () => {} },
];
export function retiens(E, i) {
  LECONS[i].f(E);
  (E.lecons ??= []).push(LECONS[i].t);
  calcule(E);
}

/* ---------- la certification : un patient réel, son trajet réel */
export function visite(E) {
  const L = E.pats.filter((p) => p.h && p.h.length > 1 && p.et != "marche").sort((x, y) => y.h.length - x.h.length),
    p = L[0] || E.pats.find((p) => p.h);
  if (!p) return;
  const pas = p.h
    .map(([b, t, w, hors]) => {
      const z = E.bats.find((q) => q.id == b);
      if (!z) return null;
      const D = SERV[z.k],
        q = [];
      if (z.k == "urg")
        q.push([
          w < 0.17,
          w < 0.17
            ? `Vu en ${Math.max(5, Math.round((w * 24 * 60) / 5) * 5)} minutes`
            : `A attendu ${Math.round(w * 24)} heures à la porte`,
        ]);
      else if (w > 0.02)
        q.push([
          w < 0.25,
          w < 0.25 ? "Place trouvée le jour même" : `Bloqué ${Math.round(w * 24)} heures, faute de place`,
        ]);
      if (hors) q.push([0, `Hébergé ${D.de}, loin de son service`]);
      const s = M.cible(z, "S") - z.s;
      q.push([s <= 1, s <= 1 ? "Équipe au complet" : `${s} postes vides`]);
      if (z.fat > 60) q.push([0, `Fatigue de l'équipe à ${Math.round(z.fat)} %`]);
      if (D.g == "soin" && z.k != "urg") q.push([M.places(E, z) > z.occ - 1, "Chambre et matériel conformes"]);
      return { b, q };
    })
    .filter(Boolean);
  const T = pas.flatMap((z) => z.q),
    n = T.filter((q) => q[0]).length;
  E.visite = {
    p: PAT[p.k].nom,
    pas,
    ok: n,
    sur: T.length,
    note:
      n / T.length >= 0.95
        ? "Certifié avec mention"
        : n / T.length >= 0.8
          ? "Certifié"
          : n / T.length >= 0.55
            ? "Certifié sous conditions"
            : "Non certifié",
  };
  const v = E.visite.note;
  if (v == "Certifié" || v == "Certifié avec mention") {
    effet(E, "tut", 10, 728);
    effet(E, "dot", 350, 728);
    conf(E, "soi", 5);
  } else if (v[0] == "N") {
    effet(E, "tut", -14, 728);
    conf(E, "soi", -5);
  }
  E.ev.push(["visite"]);
}

/* ---------- le budget prévisionnel : un pari, comparé un an plus tard */
export function prevoit(E) {
  const p = E.passe.at(-1);
  if (!p)
    return null; /* la base part d'une année pleine : ce qu'un service ouvert en cours d'année a rapporté et coûté est ramené à douze mois */
  let rec = p.rec,
    pers = p.pers + p.int,
    med = p.med,
    ch = p.ch;
  const t0 = E.t - AN;
  for (const b of E.bats) {
    const d = (b.dates || [])[0];
    if (!b.ok || d == null || d <= t0 + 7 || !b.c0 || b.k == "arb") continue;
    const f = Math.min(4, AN / Math.max(60, E.t - d)) - 1;
    rec += b.c0.rec * f;
    pers += b.c0.pers * f;
    med += b.c0.vari * f;
    ch += SERV[b.k].ch * b.niv * (1 - (E.t - d) / AN);
  }
  return {
    act: 0,
    pers: 0,
    dep: 0,
    base: {
      rec,
      dot: M.DOT(E) + (E.m?.dot || 0),
      pers,
      dep: med + ch,
      am: Math.max(
        p.am,
        E.bats.reduce((s, b) => s + (b.val || 3000) / 28, 0),
      ),
      fin: E.dette.reduce((s, d) => s + d.reste * 0.035, 0),
    },
  };
}
export const totalPrevu = (B) => {
  const b = B.base;
  return b.rec * (1 + B.act / 100) + b.dot - b.pers * (1 + B.pers / 100) - b.dep * (1 + B.dep / 100) - b.am - b.fin;
};
export function depose(E, B) {
  const t = totalPrevu(B),
    b = B.base,
    pr = b.rec * (1 + B.act / 100) + b.dot;
  apprends(E, "eprd");
  E.eprd = { ...B, res: t, an: M.annee(E) };
  if (t < -pr * 0.03) {
    conf(E, "tut", -8);
    E.redress = 1;
    return `Un déficit de plus de 3 % des produits. L'ARS demande un plan de redressement, et votre budget attend son accord exprès. D'ici là, la banque prête moins.`;
  }
  E.redress = 0;
  return "Transmis à l'ARS. Sans réponse sous trente jours, il est approuvé.";
}
/* le projet, une fois par an : l'ARS et les équipes comparent la mesure et la cible */
export const cible = (P, an) => P.but[Math.min(4, Math.max(1, an - 1)) - 1];
export const atteint = (P, A, an) => P.sens * (P.v(A) - cible(P, an)) >= 0;
export const tenu = (P, A, an) => atteint(P, A, an) && ailleursPart(A) <= 0.15;
export function jugeProjet(E, A, an) {
  const p = E.projet,
    P = p && PROJETS[p.k];
  if (!P || an < 2 || p.vu >= an) return p?.der;
  const ok = tenu(P, A, an);
  p.vu = an;
  p.n++;
  if (ok) {
    p.ok++;
    M.mouv(E, 600, "Prime du projet d'établissement");
    conf(E, "tut", 5);
    conf(E, P.qui, 6);
  } else conf(E, "tut", -4);
  return (p.der = { an, ok, fuite: !ok && atteint(P, A, an), v: P.v(A), but: cible(P, an) });
}
export const pct = (v) => (v * 100).toLocaleString("fr", { maximumFractionDigits: 1 }) + " %";
export function juge(E, p) {
  const e = E.eprd;
  if (!e || e.an != E.passe.length) return null;
  const b = e.base,
    li = [
      ["Activité", b.rec * (1 + e.act / 100), p.rec],
      ["Équipes", b.pers * (1 + e.pers / 100), p.pers + p.int],
      ["Fonctionnement", b.dep * (1 + e.dep / 100), p.med + p.ch],
    ].map(([t, v, r]) => ({ t, v, r, part: (r - v) / Math.max(1, v) })),
    ok = li.filter((z) => Math.abs(z.part) < 0.1).length;
  if (e.vu != 1) {
    e.vu = 1;
    if (ok == 3) {
      effet(E, "tut", 9, 364);
      effet(E, "dot", 300, 364);
    } else if (ok < 2) conf(E, "tut", -6);
  }
  return { li, ok };
}
/* ce que l'on sait déjà au 1er janvier, et que l'an dernier ne contenait pas */
export function connu(E) {
  const L = [],
    d = E.t - 364;
  for (const b of E.bats) {
    if (b.k == "arb") continue;
    const D = SERV[b.k],
      t = (b.dates || []).at(-1);
    if (t > d + 20)
      L.push(
        `${D.nom} : ${Math.max(1, Math.round((t - d) / 30.3))} mois sans ${b.dates.length > 1 ? "ce niveau" : "ce service"} l'an dernier, ajoutés à la base.`,
      );
    else if (b.ch)
      L.push(`${D.nom} : ouverture dans ${nb(Math.ceil((b.ch.f - E.t) / 7), "semaine")}, avec ses équipes à payer.`);
  }
  return L.slice(0, 3);
}
/* pourquoi le résultat a changé : les trois écarts les plus lourds, dits par leur cause */
export function explique(E, n) {
  const x = E.passe[n - 1],
    y = E.passe[n - 2];
  if (!y) return [];
  const L = [],
    k = (v, t) => L.push([v, t]),
    rt = (x.tarif || 1) / (y.tarif || 1);
  const prix = x.rec * (1 - 1 / rt);
  if (Math.abs(prix) > 20) k(prix, "Le prix des séjours a baissé");
  k(
    x.rec - y.rec - prix,
    x.rec > y.rec
      ? x.sorties > y.sorties
        ? `${nb(x.sorties - y.sorties, "patient")} de plus`
        : "Des soins plus lourds"
      : "Moins de soins facturés",
  );
  k(y.pers - x.pers, x.pers > y.pers ? "Les équipes : postes pourvus et ancienneté" : "Des postes en moins ou vides");
  k(y.int - x.int, x.int > y.int ? "L'intérim" : "Moins d'intérim");
  k(y.med - x.med, "Les médicaments et le matériel, qui suivent l'activité");
  k(y.ch + y.am + y.fin - x.ch - x.am - x.fin, "Les murs : énergie, entretien, amortissements, intérêts");
  k(x.dot - y.dot, x.dot > y.dot ? "Les dotations" : "Des engagements pris, retirés des dotations");
  return L.filter((z) => Math.abs(z[0]) > 25)
    .sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))
    .slice(0, 5);
}

/* ---------- la fin : un an sans vous. Personne ne répond aux cartes, personne ne règle rien */
export function sansVous(E) {
  const av = E.passe.at(-1);
  E.seul = 1;
  E.cartes = [];
  if (!E.relais) {
    effet(E, "soi", -10, 364);
    effet(E, "med", -10, 364);
  }
  const fin = E.t + 363.9;
  return {
    av,
    pas: (n) => {
      while (n-- > 0 && E.t < fin + 0.2) {
        M.avance(E, 0.05);
        E.jv != Math.floor(E.t) && ((E.jv = Math.floor(E.t)), calcule(E));
      }
      return E.t >= fin + 0.15;
    },
    frac: () => 1 - (fin - E.t) / 364,
  };
}
const ailleursPart = (A) => (A.partis + A.transf) / Math.max(1, A.sorties + A.partis + A.transf);
