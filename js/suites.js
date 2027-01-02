/* Les suites d'une crise dans la partie : un service à rouvrir, des familles à recevoir, la presse sur le parvis. Chacune part d'un objet posé sur la carte, a une échéance, et change l'état réel de l'hôpital. Aucun tirage au sort : tout découle de ce que le joueur a fait.
   Décision de Léonard, 02/01/2027 : « Toujours des suites dans la partie car la congruence est la clé ».
   Source du délai d'information : code de la santé publique, L. 1142-4, quinze jours après la découverte du dommage. Montants, durées et effets : réglages du jeu.
   E.sx : [{ i, k, b, n, t, f, c }] : rang, sorte (ouv, fam, pre), bâtiment, patients, jour de naissance, échéance, nom de la crise. E.sxF : ce qui a été dit aux familles, 0 rien, 1 par courrier, 2 en face */
import { SERV } from "./donnees.js";
import * as M from "./moteur.js";
import * as V from "./socle.js";
import { marque, devant } from "./coulisses.js";

const bat = (E, id) => E.bats.find((b) => b.id == id),
  nom = (E, id) => SERV[bat(E, id)?.k]?.nom || "Le service",
  min = (s) => s.replace(/^./, (c) => c.toLowerCase()),
  pl = (n, m) => `${n} ${m}${n > 1 ? "s" : ""}`,
  dit = (E, t) => E.ev.push(["dit", t]);
const LOI = 15;
function ajoute(E, k, b, n, j, c) {
  const i = (E.sxN = (E.sxN || 0) + 1),
    f = E.t + j,
    /* le service à rouvrir garde ses traces ; familles et presse se tiennent devant les urgences */
    u = (k == "ouv" && bat(E, b)) || E.bats.find((z) => z.k == "urg") || E.bats[0],
    [x, z] = devant(E, u);
  (E.sx ??= []).push({ i, k, b, n, t: E.t, f, c });
  marque(E, { k: "suite", c: k, s: i, x, z, f });
}
const retire = (E, s) => {
  E.sx = E.sx.filter((z) => z != s);
  E.mq = (E.mq || []).filter((m) => m.s != s.i || m.k != "suite");
  E.netV = (E.netV || 0) + 1;
};
/* à la fin d'une crise : ce qui reste à régler. Rend les phrases du bilan */
export function nait(E, { b, n, rouge, titre, garde }) {
  const L = [],
    B = b && bat(E, b);
  /* trois objets au plus : une nouvelle crise efface ce qui traînait, sans pénalité */
  for (const s of [...(E.sx || [])]) retire(E, s);
  /* la presse attendue se souvient de ce qui a été dit aux familles de sa crise */
  E.sxF = 0;
  E.sxG = garde;
  if (rouge && B) {
    B.hs = Math.max(B.hs || 0, E.t + 45);
    B.hsT = "à moitié fermé";
    ajoute(E, "ouv", b, n, 45, titre);
    L.push(`Rouvrir « ${SERV[B.k].nom} ».`);
  }
  if (n) {
    ajoute(E, "fam", b, n, LOI, titre);
    L.push(`Recevoir les familles avant ${LOI} jours.`);
  }
  if (rouge) {
    E.sxP = { t: E.t + LOI + 4, b, n, c: titre };
    L.push("Répondre à la presse, qui viendra dans trois semaines.");
  }
  return L;
}
const CHOIX = {
  ouv: [
    {
      t: "Nettoyer et rouvrir",
      p: 80,
      s: "80 000 €, rouvert en dix jours",
      f: (E, s) => {
        M.verse(E, -80, "Réouverture après une crise");
        ouvre(E, s, 10);
        return "Le service rouvre dans dix jours, tel qu'il était.";
      },
    },
    {
      t: "Moderniser en même temps",
      p: 240,
      s: "240 000 €, trente-cinq jours. Ce danger-là sera plus faible",
      f: (E, s) => {
        M.investit(E, null, 240, "Travaux après une crise");
        ouvre(E, s, 35);
        if (E.sxG && E.csH) E.csH.gu[E.sxG] = 1;
        return "Les travaux commencent. La prochaine crise de ce genre trouvera un bâtiment mieux préparé.";
      },
    },
  ],
  fam: [
    {
      t: "Les recevoir et tout expliquer",
      s: "Une semaine chargée pour le service",
      f: (E, s) => {
        E.sxF = 2;
        if (E.sxP?.c == s.c) E.sxP.r = 2;
        V.conf(E, "usa", 4);
        V.conf(E, "soi", 1);
        const b = bat(E, s.b);
        if (b) b.fat = Math.min(96, (b.fat || 0) + 5);
        return "L'entretien a duré longtemps. Les familles savent ce qui s'est passé, et pourquoi.";
      },
    },
    {
      t: "Envoyer un courrier",
      s: "Le délai est tenu, l'explication est courte",
      f: (E) => {
        E.sxF = 1;
        V.conf(E, "usa", -2);
        return "Le courrier est parti. Plusieurs familles demandent un rendez-vous.";
      },
    },
  ],
  pre: [
    {
      t: "Expliquer la décision et son prix",
      s: (E, s) => (s.r == 2 ? "Les familles savent déjà" : "Les familles l'apprendront par le journal"),
      f: (E, s) => {
        V.conf(E, "usa", s.r == 2 ? 4 : -3);
        V.conf(E, "tut", 2);
        return s.r == 2
          ? "L'article est sévère et exact. Une famille y est citée : on lui avait dit la même chose."
          : "L'article est exact. Une famille dit avoir tout appris en le lisant.";
      },
    },
    {
      t: "Renvoyer au communiqué",
      s: "Peu de bruit, peu de réponses",
      f: (E) => {
        V.conf(E, "usa", -2);
        return "Le communiqué tient en six lignes. Le journaliste en a écrit quarante.";
      },
    },
  ],
};
/* ce qui se passe si l'échéance arrive sans réponse */
const RIEN = {
  ouv: () => "",
  fam: (E, s) => {
    V.conf(E, "usa", -6);
    M.verse(E, -Math.min(180, 20 + s.n * 6), "Indemnisation après une crise");
    return "Le délai de quinze jours est dépassé sans entretien avec les familles. Elles déposent une réclamation et obtiennent une indemnisation.";
  },
  pre: (E) => {
    V.conf(E, "usa", -4);
    return "L'article paraît sans votre réponse. Le titre est une question.";
  },
};
const ouvre = (E, s, j) => {
  const b = bat(E, s.b);
  if (b) b.hs = E.t + j;
};
function echoit(E, s) {
  const x = RIEN[s.k](E, s);
  retire(E, s);
  if (x) dit(E, x);
}
/* une fois par jour */
export function passe(E) {
  for (const s of [...(E.sx || [])]) if (E.t >= s.f) echoit(E, s);
  if (E.sxP && E.t >= E.sxP.t) {
    const p = E.sxP;
    E.sxP = null;
    ajoute(E, "pre", p.b, p.n, 12, p.c);
    E.sx.at(-1).r = p.r || 0;
    dit(E, "Un camion de la presse s'est garé devant l'hôpital. Il y reste douze jours.");
  }
}
const TETE = {
  ouv: (E, s) => [
    `${nom(E, s.b)} : à rouvrir`,
    `La moitié des places est fermée depuis « ${min(s.c)} ». Sans travaux, il faudra encore ${pl(Math.max(1, Math.ceil(s.f - E.t)), "jour")}.`,
  ],
  fam: (E, s) => [
    "Les familles attendent",
    `${pl(s.n, "patient")} en danger pendant « ${min(s.c)} ». La loi donne quinze jours pour expliquer ce qui s'est passé. Il en reste ${Math.max(1, Math.ceil(s.f - E.t))}.`,
  ],
  pre: (E, s) => [
    "La presse est sur le parvis",
    `On vous demande pourquoi ${s.b && bat(E, s.b) ? `« ${nom(E, s.b)} » a été sacrifié` : "vous avez pris cette décision"} pendant « ${min(s.c)} ».`,
  ],
};
/* l'étiquette posée au-dessus de l'objet */
export const TEINTE = { ouv: "#f0b91e", fam: "#6a3f9c", pre: "#152a63" };
export const mot = (E, s) =>
  ({ ouv: `${nom(E, s.b)} à rouvrir`, fam: "Familles", pre: "Presse" })[s.k] +
  (s.k == "ouv" ? "" : `, ${pl(Math.max(1, Math.ceil(s.f - E.t)), "jour")}`);
export function fiche(E, m, entete) {
  const s = E.sx?.find((z) => z.i == m.s);
  if (!s) return "";
  const [t, x] = TETE[s.k](E, s);
  return `${entete(t, s.k == "fam" ? TEINTE.fam : "#152a63")}<section><p>${x}</p>${CHOIX[s.k]
    .map((c, i) => {
      const no = c.p && !M.peutPayer(E, c.p);
      return `<button class="bt" data-su="${s.i}:${i}" ${no ? "disabled" : ""}>${c.t}<small>${no ? "La caisse ne le permet pas" : typeof c.s == "function" ? c.s(E, s) : c.s}</small></button>`;
    })
    .join("")}${s.k == "fam" ? "<p><small>Source : code de la santé publique, L. 1142-4</small></p>" : ""}</section>`;
}
export function geste(E, x) {
  const [i, n] = x.split(":").map(Number),
    s = E.sx?.find((z) => z.i == i),
    c = s && CHOIX[s.k][n];
  if (!c || (c.p && !M.peutPayer(E, c.p))) return "";
  const r = c.f(E, s);
  retire(E, s);
  return r;
}
