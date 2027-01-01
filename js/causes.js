/* Les petites histoires ne tombent plus au hasard : chacune vient d'une situation de l'hôpital, et la fiche commence par la dire.
   Une cause : [à quel point elle se voit, de 0 à 1 ; la phrase]. Une histoire sans cause présente attend. Seuils : réglages du jeu. */
import * as M from "./moteur.js";
import { SERV } from "./donnees.js";
import * as CQ from "./clinique.js";
const lim = (v) => Math.max(0, Math.min(1, v)),
  mois = (E) => M.mois(E),
  de = (E, b) => SERV[b.k].de,
  soin = (E) => E.bats.filter((b) => b.ok && !b.som && SERV[b.k].g == "soin"),
  pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`,
  urg = (E) => E.bats.find((b) => b.k == "urg"),
  ouvert = (E, k) => E.bats.find((b) => b.k == k && b.ok && !b.som),
  plusFat = (E) => soin(E).sort((a, b) => b.fat - a.fat)[0],
  bloq = (E) => E.pats.filter((p) => p.et == "bloque").length;
export const CAUSES = {
  file: [
    (E) => lim((urg(E)?.file.length || 0) / 6 + (E.attU || 0) * 2 - 0.25),
    (E) => {
      const n = urg(E)?.file.length || 0;
      return n > 1
        ? `${n} personnes attendent aux urgences.`
        : "L'attente aux urgences s'est allongée ces dernières semaines.";
    },
  ],
  lits: [
    (E) => lim(bloq(E) / 5),
    (E) =>
      `${pl(bloq(E), "patient")} ${bloq(E) > 1 ? "guéris occupent" : "guéri occupe"} encore un lit, faute de place ailleurs.`,
  ],
  fatigue: [
    (E) => lim(((plusFat(E)?.fat || 0) - 52) / 25),
    (E) => {
      const b = plusFat(E);
      return `L'équipe ${de(E, b)} est fatiguée : ${Math.round(b.fat)} sur 100.`;
    },
  ],
  postes: [
    (E) => lim(E.bats.filter((b) => b.im > 0).length / 3 + Math.max(0, 50 - E.conf.soi) / 40),
    (E) =>
      E.bats.some((b) => b.im > 0)
        ? "Des intérimaires tiennent plusieurs postes, et les équipes changent souvent."
        : `La confiance des soignants est basse : ${Math.round(E.conf.soi)} sur 100.`,
  ],
  tension: [
    (E) => lim(((E.pol?.ten || 0) - 30) / 40),
    (E) => `Le climat social se tend : ${Math.round(E.pol?.ten || 0)} sur 100.`,
  ],
  medecins: [
    (E) => lim((60 - E.conf.med) / 25),
    (E) => `La confiance des médecins est basse : ${Math.round(E.conf.med)} sur 100.`,
  ],
  equipe: [
    (E) => lim((E.conf.soi - 56) / 20),
    (E) => `Les équipes vont plutôt bien : confiance à ${Math.round(E.conf.soi)} sur 100.`,
  ],
  presse: [
    (E) => lim((56 - E.conf.usa) / 20),
    (E) => `L'hôpital a mauvaise presse : confiance des habitants à ${Math.round(E.conf.usa)} sur 100.`,
  ],
  renom: [
    (E) => lim((E.conf.usa - 56) / 20),
    (E) => `On parle de l'hôpital en bien : confiance des habitants à ${Math.round(E.conf.usa)} sur 100.`,
  ],
  hiver: [
    (E) => ([11, 0, 1].includes(mois(E)) ? 0.7 : 0),
    () => "C'est l'hiver. Les lits sont pleins, et personne n'aime sortir.",
  ],
  ete: [
    (E) => ([6, 7].includes(mois(E)) ? 0.7 : 0),
    () => "C'est l'été. Les équipes sont réduites, et la ville reçoit des touristes.",
  ],
  chantier: [
    (E) => (E.bats.some((b) => !b.ok) ? 0.6 : 0),
    (E) => `Un chantier est en cours : ${SERV[E.bats.find((b) => !b.ok).k].nom.toLowerCase()}.`,
  ],
  neuf: [
    (E) => lim((E.bats.filter((b) => b.ok).length - 7) / 8),
    (E) => `L'hôpital grandit : ${E.bats.filter((b) => b.ok).length} bâtiments, et chacun cherche encore son chemin.`,
  ],
  vetuste: [
    (E) => lim((80 - Math.min(...E.bats.map((b) => b.et ?? 100))) / 30),
    (E) => {
      const b = [...E.bats].sort((a, b) => (a.et ?? 100) - (b.et ?? 100))[0];
      return `Un bâtiment vieillit : ${SERV[b.k].nom.toLowerCase()}, état à ${Math.round(b.et ?? 100)} sur 100.`;
    },
  ],
  caisse: [(E) => lim((900 - E.argent) / 1500), () => "La caisse est basse. Chaque dépense se discute."],
  aisance: [(E) => lim((E.argent - 2500) / 4000), () => "La caisse se remplit, et cela commence à se savoir."],
  clinique: [
    (E) => lim((E.gs?.n?.clin || 0) / 40 + Math.max(0, CQ.force(E) - 55) / 40),
    () => "La clinique d'en face cherche vos patients et vos équipes.",
  ],
  imagerie: [
    (E) => lim((E.img?.dh || 0) / 4),
    (E) =>
      `L'imagerie est pleine : ${Math.max(1, Math.round(E.img?.dh || 1))} jour${(E.img?.dh || 0) >= 1.5 ? "s" : ""} d'attente pour les hospitalisés.`,
  ],
  graves: [(E) => lim((E.an.graves || 0) / 25), () => "Des patients graves ont trop attendu cette année."],
  services: [
    (E) => lim((soin(E).length - 5) / 8),
    (E) => `${soin(E).length} services travaillent ensemble, avec chacun ses habitudes.`,
  ],
};
/* l'histoire, puis les situations dont elle peut venir */
const T = {
  depart: "medecins",
  chaises: "caisse",
  journal: "presse file",
  serviette: "caisse neuf",
  goutte: "vetuste",
  corbillard: "hiver graves",
  legs: "renom",
  faux: "postes",
  spontanees: "clinique equipe",
  vitre: "file",
  badge: "neuf",
  label: "aisance renom",
  heures1: "fatigue tension",
  heures2: "fatigue",
  anciens1: "neuf services",
  anciens2: "postes",
  modernes1: "lits file",
  modernes2: "services",
  comptes1: "caisse",
  comptes2: "caisse",
  fchampagne: "file chantier",
  fexercice: "equipe ete",
  fretraite: "renom",
  fappel15: "hiver file",
  fjumeaux: "file",
  fvolant: "ete",
  fradio: "file hiver",
  fbal: "equipe fatigue",
  fchat: "ete",
  fascenseur: "vetuste tension",
  frobot: "neuf services",
  fgateau: "renom equipe",
  fmenu: "caisse",
  fphoto: "fatigue equipe",
  fslip: "vetuste services",
  fdoudou: "equipe",
  fgps: "file ete",
  fhorloge: "fatigue hiver",
  finspecteur: "file presse",
  fvoeux: "hiver",
  fplan: "neuf chantier",
  ftelefilm: "renom ete",
  fancien: "presse medecins",
  fconcours: "equipe",
  fpiscine: "vetuste",
  fpiano: "renom aisance",
  r_louis: "hiver file",
  r_gueguen: "presse",
  r_kevin: "renom",
  r_remi: "hiver",
  r_lars: "file",
  r_denise: "neuf services",
  r_noces: "renom equipe",
  r_tanguy: "renom",
  r_gaspard: "medecins fatigue",
  r_dylan: "postes equipe",
  r_yvette: "file renom",
  m_perdu: "neuf",
  m_quinze: "neuf services",
  m_reunion: "services",
  m_wifi: "tension",
  m_pain: "renom",
  m_silence: "fatigue lits",
  m_double: "medecins tension",
  m_velo: "neuf services",
  m_jury: "file",
  m_anniv: "renom",
  m_corbeau: "tension services",
  m_chantier: "chantier",
  m_chauffage: "hiver vetuste",
  m_stagiaire: "lits file",
  m_dir1: "services",
  m_dir2: "services",
  m_gp: "chantier aisance",
  m_fusion: "caisse",
  m_labo: "services",
  m_pharma: "services",
  u_provisoire: "lits",
  u_porte: "lits file",
  u_surveiller: "lits file",
  u_nuit: "fatigue lits",
  y_cle: "services",
  y_isole: "fatigue postes",
  y_brancard: "file lits",
  y_foot: "equipe ete",
  e_clown: "equipe services",
  e_parents: "lits hiver",
  e_doudou: "services",
  e_hiver: "hiver",
  a_fenetre: "lits services",
  a_repas: "equipe services",
  a_equipe: "fatigue services",
  a_tot: "lits medecins",
  odette: "lits",
  marcel: "lits file",
  martin: "services neuf",
  teckel: "equipe",
  senateur: "lits renom",
  tanguy: "lits presse",
  puree: "caisse",
  mer: "equipe",
  hascoet: "lits services",
  lindqvist: "file ete",
  morte: "neuf services",
  prat: "lits",
  jaffre: "file hiver",
  bille: "file ete",
  remi: "hiver",
  quere: "medecins lits file",
  vinaigre: "presse file",
  jambe: "services fatigue",
  mariage: "equipe",
  gueguen: "presse",
  nedelec: "clinique",
  nolwenn: "clinique services",
  gerard: "imagerie",
  huguette: "services",
  didier: "ete",
  gwen1: "equipe services",
  dylan1: "postes equipe",
  fabrice1: "file",
  gaspard1: "fatigue medecins postes",
  hortense1: "services medecins",
  moussa1: "fatigue postes",
  yvette1: "caisse file",
  edmond1: "hiver services graves",
};
/* des scènes sans enjeu : elles se lisent dans « Nouvelles », et ne demandent rien */
export const SCENES = [
  "fbaleine",
  "fperroquet",
  "fkilt",
  "fcanard",
  "fpigeon",
  "fplante",
  "fmiel",
  "fdrone",
  "flettre",
  "fdouble",
  "fcle",
  "fpoisson",
  "m_fresque",
  "m_autocar",
  "m_brique",
  "m_livre",
  "m_plante",
  "m_statistique",
  "m_ascenseur",
  "m_mannequin",
  "r_lou",
  "r_prat",
  "r_simone",
];
export const scene = (k) => SCENES.includes(k);
/* la cause la plus visible de cette histoire : [force, phrase], ou rien */
export function cause(E, k) {
  let m = null;
  for (const c of (T[k] || "").split(" ")) {
    const C = CAUSES[c];
    if (!C) continue;
    const v = C[0](E);
    if (v > 0.12 && (!m || v > m[0])) m = [v, C[1](E), c];
  }
  return m;
}
/* la meilleure histoire d'une liste : d'abord celle dont la cause pèse le plus, avec un peu de hasard, et jamais deux fois de suite la même cause */
export function choisit(E, L, tire, der) {
  let m = null;
  for (const k of L) {
    const c = cause(E, k);
    if (!c) continue;
    const n = c[0] * (c[2] == der ? 0.35 : 1) + 0.45 * tire(k);
    if (!m || n > m[0]) m = [n, k, c];
  }
  return m && { k: m[1], x: m[2][1], c: m[2][2] };
}
export const sansCause = (L) => L.filter((k) => !T[k] && !scene(k));
