/* L'écran de la partie à deux : la connexion, l'état de l'autre, le tableau du rival. Les règles sont dans duo.js, la liaison dans lien.js. */
/* PROTO change à chaque version du fichier : les deux ordinateurs doivent avoir le même */
import * as CQ from "./clinique.js";
import { COOP } from "./coop.js";
import * as NO from "./nouveau.js";
import { lien, adresses } from "./lien.js";
import { litDuo } from "./cles.js";
import { W, facteur, suite } from "./wifi.js";
import { ancienne3 } from "./session3.js";
import * as TR from "./trio.js";
import * as D from "./duo.js";
import * as VT from "./vitrine.js";
import * as PG from "./partage.js";
import * as VO from "./voies.js";
import * as RV from "./rivaux.js";
import * as MA from "./mairie.js";
import * as LO from "./lots.js";
import * as VI from "./ville.js";
import * as M from "./moteur.js";
import * as V from "./vie.js";
import { SERV, N, grille } from "./donnees.js";
let B = "#c22d25";
const h = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]),
  propre = (s, n = 16) =>
    String(s || "")
      .replace(/[<>&"\\]/g, "")
      .trim()
      .slice(0, n),
  A = "#23479a",
  B0 = "#c22d25",
  min = (t) => t.replace(/^./, (c) => c.toLowerCase());
const jrs = (n) => {
  const j = Math.max(1, Math.ceil(n));
  return j + (j > 1 ? " jours" : " jour");
};
import * as TB from "./table.js";
import * as CP from "./coups.js";
export const CLE2 = "hopital-a-deux",
  PROTO = typeof __VERSION__ == "undefined" ? "essai" : __VERSION__;
/* la voie regardée */
export const VOIE = { k: "rech" };
export const VITN = ["en pause", "normale", "rapide", "très rapide"];

/* ---------- la session : elle relie deux parties. o.E() rend la partie, o.pret(E) la met en jeu */
export function session(o) {
  let L = null,
    etat = "",
    moi = propre(lis("hopital-prenom")),
    hop = propre(lis("hopital-nom"), 26),
    hote = 0,
    neuve = 0,
    autre = null,
    env = 0,
    aR = 0,
    micro = 0,
    stop = null,
    code = "",
    det = "",
    vuLien = 0,
    prop = null,
    offre = 0,
    refus = 0,
    plS = "",
    fant = null,
    geS = "",
    main = 0,
    F = null,
    I = { serveur: 1 },
    jeu = 0,
    vus = new Map(),
    tours = 0;
  function lis(k) {
    try {
      return localStorage.getItem(k) || "";
    } catch {
      return "";
    }
  }
  const ancienne = () => {
    const a = N,
      s = litDuo(CLE2);
    if (!s) return null;
    try {
      const E = M.rouvre(s);
      return E.duo ? LO.commun(E) : null;
    } catch {
      return null;
    } finally {
      grille(a);
    }
  };
  const envoie = (m) => L?.envoie(m);
  const ouvre = () => {
    stop?.();
    stop = null;
    etat = "ouvert";
    autre = null;
    env = 0;
    plS = "";
    geS = "";
    vus.clear();
    main = 0;
    fant = null;
    const S = neuve ? null : o.E().duo ? o.E() : ancienne();
    envoie({ k: "salut", v: PROTO, nom: moi, hop, id: S?.duo.id || 0, t: S?.t || 0 });
    o.change();
  };
  function recu(m) {
    const E = o.E();
    if (m.k == "salut") {
      if (m.v != PROTO) {
        etat = "version";
        return o.change();
      }
      const nom = propre(m.nom) || "L'autre";
      if (!hote) return;
      const S = neuve ? null : E.duo ? E : ancienne();
      if (S && S.duo.id == m.id) {
        envoie({ k: "reprend", id: m.id });
        vuLien = 1;
        jeu = 1;
        return o.pret(S, 1);
      }
      if (S && !neuve) {
        etat = "perdue";
        return o.change();
      }
      const id = Date.now().toString(36) + Math.floor(Math.random() * 1e4),
        N = VI.fonde(V.territoire(M.neuf()), o.ter?.()),
        s = M.range(N);
      envoie({ k: "neuf", id, s, nom: moi, hop });
      D.commence(N, { id, hote: 1, moi, lui: nom == moi ? nom + " 2" : nom, hM: hop, hL: propre(m.hop, 26) });
      vuLien = 1;
      jeu = 1;
      neuve = 0;
      return o.pret(N, 0);
    }
    if (m.k == "neuf" && !hote) {
      const N = M.rouvre(m.s),
        nom = propre(m.nom) || "L'autre";
      D.commence(N, { id: m.id, hote: 0, moi, lui: nom == moi ? nom + " 2" : nom, hM: hop, hL: propre(m.hop, 26) });
      vuLien = 1;
      jeu = 1;
      return o.pret(N, 0);
    }
    if (m.k == "reprend" && !hote) {
      const S = E.duo?.id == m.id ? E : ancienne();
      if (S?.duo.id == m.id) {
        vuLien = 1;
        jeu = 1;
        return o.pret(S, 1);
      }
      return;
    }
    if (m.k == "prop") {
      if ([1, 2, 3].includes(m.v)) prop = { v: m.v, t: Date.now() };
      return o.change();
    }
    if (m.k == "pnon") {
      refus = Date.now();
      offre = 0;
      return o.change();
    }
    if (m.k == "vu") {
      fant = VT.recoit(fant, m);
      if (fant && autre) fant.t = autre.t;
      if (m.f !== undefined) main = m.f;
      return;
    }
    if (m.k != "e" || !E.duo || m.id != E.duo.id) return;
    autre = { t: m.t, v: m.v, b: m.b, c: +m.c || 0, al: +m.al || 0, at: performance.now() };
    if (fant) fant.t = m.t;
    if (m.r) E.duo.R = m.r;
    D.accuse(E, m.a);
    let n = 0;
    for (const x of m.o || []) n += D.recoit(E, x.n, x.m);
    if (m.r) {
      LO.accorde(E, m.r.lo);
      VI.accorde(E, m.r.vi);
    }
    if (n) o.recu();
  }
  setInterval(() => {
    const E = o.E();
    if (!L || etat != "ouvert" || !E.duo || !vuLien) return;
    const d = E.duo,
      O = d.out.filter((x) => x.n > env),
      plein = L.charge() > 6000;
    if (O.length) env = O.at(-1).n;
    envoie({
      k: "e",
      id: d.id,
      t: E.t,
      v: E.vit,
      al: o.allure?.() || 0,
      b: o.raison(),
      c: Math.round(o.calme?.() || 0),
      a: d.lu,
      o: O,
      r: aR++ % 4 ? 0 : D.resume(E),
    });
    /* un réseau encombré passe d'abord le temps et les décisions : l'image de l'hôpital attend le tour suivant */
    if (plein) return;
    const z = !vus.size,
      M1 = { k: "vu", ...VT.gens(E, vus) },
      p = VT.plan(E),
      g = o.geste?.() || 0,
      gS = JSON.stringify(g);
    if (z) M1.z = 1;
    if (p != plS) {
      plS = p;
      M1.p = p;
    }
    if (M1.p || tours++ % 12 == 0) M1.q = VT.compteurs(E);
    if (gS != geS) {
      geS = gS;
      M1.f = g;
    }
    envoie(M1);
  }, 180);
  const lance = async (h1) => {
    hote = h1;
    L?.ferme();
    vuLien = 0;
    etat = F ? (jeu ? "coupe" : "wattente") : "prepare";
    code = "";
    det = "";
    if (micro)
      try {
        stop = await adresses();
      } catch {}
    L = lien({
      recu,
      etat(e) {
        if (e == "ouvert")
          return etat == "coupe" && vuLien
            ? ((etat = "ouvert"), (env = 0), (plS = geS = ""), vus.clear(), o.change())
            : ouvre();
        if (e == "coupe") {
          if (vuLien || etat == "ouvert") {
            etat = "coupe";
            o.change();
          }
          return;
        }
        if (F && (e == "echec" || e == "cherche")) return;
        if (e == "echec")
          return L.detail().then((x) => {
            det = x;
            etat = "echec";
            o.change();
          });
        if (e == "cherche") {
          etat = "cherche";
          o.change();
        }
      },
    });
  };
  return {
    ter: () => o.ter?.() || "ville",
    etat: () => etat,
    autre: () => autre,
    moi: () => moi,
    detail: () => det,
    code: () => code,
    ancienne,
    hote: () => hote,
    hop: () => hop,
    nomme(n, o) {
      moi = propre(n);
      hop = propre(o, 26);
      try {
        localStorage.setItem("hopital-prenom", moi);
        localStorage.setItem("hopital-nom", hop);
      } catch {}
    },
    /* sans code : le lanceur transmet, et chaque coupure relance la liaison toute seule */
    auto(nv) {
      if (F && nv) {
        neuve = nv;
        L?.ferme();
        L = null;
        jeu = 0;
        etat = "wattente";
        return o.change();
      }
      F?.fin();
      neuve = nv;
      jeu = 0;
      etat = "wattente";
      suite(1);
      let vu = "";
      F = facteur({
        pret: () => 1,
        atrois: () => o.atrois?.(),
        ouvert: () => !!L?.ouvert(),
        info(x) {
          I = x;
          const s = JSON.stringify(x);
          if (s != vu) {
            vu = s;
            if (etat != "ouvert") o.change();
          }
        },
        async offre() {
          await lance(1);
          return L.invite();
        },
        async repond(c) {
          await lance(0);
          return L.rejoint(c);
        },
        accepte: (c) => L.accepte(c),
      });
      o.change();
    },
    info: () => I,
    auto1: () => !!F,
    async cree(nv) {
      neuve = nv;
      await lance(1);
      code = await L.invite();
      etat = "attente";
      o.change();
    },
    async rejoint(c) {
      neuve = 0;
      await lance(0);
      try {
        code = await L.rejoint(c);
      } catch (e) {
        etat = "";
        throw e;
      }
      etat = "attente";
      o.change();
    },
    coupe: () => L?.ferme(),
    accepte: (c) => L.accepte(c),
    autrement() {
      micro = 1;
    },
    quitte() {
      F?.fin();
      F = null;
      jeu = 0;
      suite(0);
      L?.ferme();
      L = null;
      fant = null;
      main = 0;
      etat = "";
      autre = null;
      vuLien = 0;
    },
    /* le temps avance si les deux sont là, à la vitesse du plus lent, et sans prendre d'avance */
    vitesse(E, v, VIT) {
      if (etat != "ouvert" || !autre) return 0;
      if (!autre.v) return 0;
      return Math.min(v, VIT[autre.v] || 0);
    },
    /* L'écart entre les deux parties se résorbe en douceur : celui qui a de l'avance ralentit, celui qui a du retard accélère un peu. Personne ne s'arrête net.
     Entre deux messages, on suppose que l'autre continue à son allure (al, en jours par seconde), pendant 0,8 seconde au plus */
    allure(E) {
      if (etat != "ouvert" || !autre) return 1;
      return D.accord(E.t - autre.t - autre.al * Math.min(0.8, (performance.now() - autre.at) / 1000));
    },
    /* un incendie avance aussi pendant que l'un des deux rattrape l'autre */
    calme: () => (etat == "ouvert" && autre?.c) || 0,
    marche: (E) => etat == "ouvert" && !!autre && !!autre.v && !!E.vit,
    /* une vitesse proposée à l'autre : elle s'éteint au bout de vingt secondes */
    propose(v) {
      if (envoie({ k: "prop", v })) offre = Date.now();
    },
    refuse() {
      prop = null;
      envoie({ k: "pnon" });
    },
    accepteV() {
      const v = prop?.v;
      prop = null;
      return v;
    },
    /* l'hôpital de l'autre, tenu à jour, et ce qu'il est en train de poser */
    fant: () => fant,
    main: () => (etat == "ouvert" && main) || null,
    vL: () => (etat == "ouvert" && autre ? autre.v : -1),
    /* ce qu'il faut savoir du temps partagé : une phrase, et de quoi régler l'écart. Rend [phrase, [[bouton, geste]…]] */
    dit(E) {
      const n = E.duo?.lui,
        v = E.vit;
      if (!E.duo) return ["", []];
      if (etat != "ouvert" && F)
        return [
          I.occupe
            ? "Le jeu est ouvert dans un autre onglet. Fermez celui-ci."
            : I.serveur
              ? `Liaison perdue avec ${n}. Le temps est arrêté, la reconnexion se fait toute seule.`
              : "Le lanceur ne répond plus. Le temps est arrêté. Sur le Mac qui a lancé le jeu, ouvrez de nouveau le lanceur.",
          [],
        ];
      if (etat != "ouvert")
        return [
          etat == "coupe"
            ? `Liaison perdue avec ${n}. Le temps est arrêté.`
            : `${n} n'est pas connecté. Le temps est arrêté.`,
          [["Se reconnecter", 'data-duo="debut"']],
        ];
      if (!autre) return [`${n} arrive.`, []];
      const a = autre.v,
        T = Date.now();
      if (autre.b == "regles") return [`${n} lit les règles. La partie commence ensemble.`, []];
      if (prop && T - prop.t > 2e4) prop = null;
      if (prop && prop.v != v)
        return [
          `${n} propose la vitesse ${VITN[prop.v]}.`,
          [
            ["Accepter", 'data-vp="oui"'],
            ["Refuser", 'data-vp="non"'],
          ],
        ];
      if (a == v) offre = 0;
      const env1 = T - offre < 8e3,
        non = T - refus < 6e3,
        offrir = (t) => (non ? [] : env1 ? [] : [[t, `data-vp="${v}"`]]),
        fin = non ? ` ${n} préfère garder sa vitesse.` : env1 ? ` Proposition envoyée.` : "";
      if (!a && !v) return ["Vous êtes tous les deux en pause.", [["Repartir", 'data-vp="va"']]];
      if (!v) return [`Vous avez mis en pause. ${n} vous attend.`, [["Repartir", 'data-vp="va"']]];
      if (!a) return [`${n} a mis en pause. Le temps est arrêté.${fin}`, offrir("Proposer de repartir")];
      if (!D.permis(E, autre) && E.t > autre.t + 3)
        return [`${n} a ${Math.round(E.t - autre.t)} jours de retard. Le jeu l'attend.`, []];
      if (a != v) {
        const J = VITN[Math.min(a, v)];
        return [
          `Vous : ${VITN[v]}. ${n} : ${VITN[a]}. Le jeu avance en ${J}.${v > a ? fin : ""}`,
          v > a
            ? [...offrir(`Proposer ${VITN[v]}`), [`Suivre ${n}`, `data-v="${a}"`]]
            : [[`Passer en ${VITN[a]}`, `data-v="${a}"`]],
        ];
      }
      return ["", []];
    },
    perdu: () => etat != "ouvert",
  };
}

/* ---------- la connexion par le lanceur : une adresse à ouvrir, puis un bouton */
const adresse = () =>
  `<h2>Sur chaque autre Mac, ouvrez cette adresse dans Chrome</h2><input id="dadr" readonly aria-label="Adresse à ouvrir sur l'autre Mac" value="${h(W.adr)}"><div class="ch"><button class="s" data-duo="adresse"><strong>Copier l'adresse</strong></button></div>`;
function salonW(S, e, a, st, er, fin) {
  const a3 = W.de == "h" && !S.auto1() ? ancienne3() : null;
  const I = S.info(),
    H = W.de == "h",
    aide = W.ip ? `<p>Si elle ne s'ouvre pas, essayez ${h(W.ip)}, et gardez ensuite toujours la même.</p>` : "";
  if (st == "perdue" && S.tri)
    return `<h1>Partie introuvable en face</h1><p>La partie à trois reprend avec les mêmes trois ordinateurs, à la même adresse. L'un des deux autres ne l'a pas enregistrée.</p><div class="ch"><button data-duo="wr3"><strong>Réessayer</strong></button><button class="s" data-duo="wn3"><strong>Nouvelle partie à trois</strong></button><button class="s" data-duo="debut"><strong>Annuler</strong></button></div>`;
  if (st == "perdue")
    return `<h1>Partie introuvable en face</h1><p>L'autre ordinateur n'a pas cette partie à cette adresse. Si elle a été jouée avec l'ancien fichier, il doit d'abord la faire passer : sur son écran, « Annuler », puis « Récupérer notre partie ».</p><div class="ch"><button data-duo="wr"><strong>Réessayer</strong></button><button class="s" data-duo="wn"><strong>Nouvelle partie à deux</strong></button></div>`;
  if (st == "version")
    return `<h1>Page à recharger</h1><p>L'un des deux écrans vient d'une version plus ancienne. Rechargez la page sur les deux Mac.</p>`;
  if (S.auto1()) {
    const non = '<div class="ch"><button class="s" data-duo="debut"><strong>Annuler</strong></button></div>';
    if (I.occupe)
      return `<h1>Place déjà prise</h1><p>Le jeu est ouvert dans un autre onglet ou sur un autre ordinateur. Fermez-le, puis recommencez.</p>${non}`;
    if (!I.serveur)
      return `<h1>Le lanceur ne répond pas</h1><p>${H ? "Double-cliquez de nouveau sur le lanceur, dans votre dossier." : "Sur l'autre Mac, le lanceur doit rester ouvert. Vérifiez aussi que vous êtes sur le même Wi-Fi."} La connexion reprendra toute seule.</p>${non}`;
    if (I.rate > 2)
      return `<h1>Les deux Mac ne se trouvent pas</h1><p>Sur chaque Mac : menu Pomme, Réglages Système, Confidentialité et sécurité, Réseau local. Activez Google Chrome. Coupez aussi un éventuel VPN. Les essais continuent tout seuls.</p>${non}`;
    if (I.pret) return `<h1>Connexion en cours…</h1>${non}`;
    if (S.tri)
      return `<h1>${S.arrives().length ? `${h(S.arrives().join(" et "))} ${S.arrives().length > 1 ? "sont là" : "est là"}` : "En attente des autres joueurs"}</h1>${H ? (S.arrives().length ? "<p>Il manque encore un joueur.</p>" : "") + adresse() + aide : "<p>La partie commencera quand les trois joueurs seront là.</p>"}${non}`;
    return `<h1>En attente de l'autre joueur</h1>${H ? (I.la ? "<p>Son ordinateur est là. Il doit encore appuyer sur « Jouer ».</p>" : adresse() + aide) : "<p>La partie commencera dès que l'autre Mac aura choisi « Reprendre » ou « Nouvelle partie ».</p>"}${non}`;
  }
  return `<h1>Plusieurs hôpitaux, un seul territoire</h1>${H ? adresse() : ""}<div class="noms"><p><label for="dnom">Votre prénom</label><input id="dnom" maxlength="16" value="${h(S.moi())}"></p><p><label for="dhop">Le nom de votre hôpital</label><input id="dhop" maxlength="26" value="${h(S.hop())}"></p></div>${H ? VI.choix(S.ter(), a ? "Le territoire d'une nouvelle partie" : undefined) : ""}${er}${H && !W.trois ? "<p>Pour jouer à trois, téléchargez la nouvelle version de l'application.</p>" : ""}<div class="ch">${H ? `${a ? `<button data-duo="wr"><strong>Reprendre avec ${h(a.duo.lui)}</strong>Année ${M.annee(a)}</button>` : ""}${a3 ? `<button data-duo="wr3"><strong>Reprendre à trois</strong>avec ${h(a3.tri.L.map((l) => l.lui).join(" et "))}, année ${M.annee(a3)}</button>` : ""}<button ${a ? 'class="s"' : ""} data-duo="wn"><strong>Nouvelle partie à deux</strong></button>${W.trois ? `<button ${a3 ? 'class="s"' : ""} data-duo="wn3"><strong>Nouvelle partie à trois</strong></button>` : ""}` : '<button data-duo="wr"><strong>Jouer</strong></button>'}<button class="s" data-duo="passage"><strong>Récupérer notre partie</strong>jouée avec l'ancien fichier</button></div><div class="ch"><button class="s" data-duo="codes"><strong>Utiliser les codes</strong></button>${fin}</div>${e.pa ? `<p class="der">${H ? "La page « Passer la partie » s'ouvre dans Chrome." : "Un fichier vient d'être téléchargé. Glissez-le dans une fenêtre de Chrome."}</p>` : ""}`;
}

/* ---------- la connexion, étape par étape */
const zone = (id, v) =>
  `<textarea id="${id}" ${v ? "readonly" : ""} spellcheck="false" aria-label="${v ? "Votre code" : "Code reçu"}">${v || ""}</textarea>`;
export function salon(S, e = {}) {
  const a = S.ancienne(),
    st = S.etat(),
    er = e.er ? `<p class="der">${e.er}</p>` : "",
    fin = '<button class="s" data-duo="sort"><strong>Revenir</strong>à la partie à un joueur</button>';
  if (W && !e.codes) return salonW(S, e, a, st, er, fin);
  if (st == "version")
    return `<h1>Deux versions du jeu</h1><p>Les deux ordinateurs n'ont pas le même fichier. Renvoyez-lui le vôtre par AirDrop, puis recommencez.</p><div class="ch"><button data-duo="debut"><strong>Recommencer</strong></button>${fin}</div>`;
  if (st == "perdue")
    return `<h1>Partie introuvable en face</h1><p>L'autre ordinateur n'a pas gardé cette partie à deux. Vous pouvez en commencer une nouvelle. La vôtre reste enregistrée tant que la nouvelle n'a pas commencé.</p><div class="ch"><button data-duo="neuve"><strong>Nouvelle partie à deux</strong></button>${fin}</div>`;
  if (st == "cherche")
    return "<h1>Recherche de l'autre ordinateur…</h1><p>Trente secondes au plus. Si un Mac demande l'accès au réseau local pour Chrome, cliquez sur Autoriser.</p>";
  if (st == "prepare") return "<h1>Préparation du code…</h1>";
  if (st == "echec")
    return `<h1>Pas de connexion</h1><p>1. Sur les deux Mac : menu Pomme, Réglages Système, Confidentialité et sécurité, Réseau local. Activez Google Chrome.</p><p>2. Vérifiez que les deux sont sur le même Wi-Fi, sans VPN.</p><p>3. Recommencez sur les deux Mac. « L'autre méthode » demande le micro, seulement pour connaître l'adresse du Mac. Rien n'est écouté.</p><div class="ch"><button data-duo="debut"><strong>Recommencer</strong></button><button class="s" data-duo="micro"><strong>L'autre méthode</strong></button>${fin}</div><p class="det">${h(S.detail())}</p>`;
  if (st == "attente" && S.hote())
    return `<h1>Invitez l'autre joueur</h1><h2>1. Envoyez-lui ce code par message</h2>${zone("dcode", S.code())}<div class="ch"><button data-duo="copie"><strong>Copier le code</strong></button></div><h2>2. Collez ici le code qu'il vous renvoie</h2>${zone("drep")}${er}<div class="ch"><button data-duo="accepte"><strong>Connecter</strong></button><button class="s" data-duo="debut"><strong>Annuler</strong></button></div>`;
  if (st == "attente")
    return `<h1>Renvoyez votre code</h1><h2>Copiez-le et envoyez-le par message</h2>${zone("dcode", S.code())}<div class="ch"><button data-duo="copie"><strong>Copier le code</strong></button><button class="s" data-duo="debut"><strong>Annuler</strong></button></div><p>Laissez cette page ouverte. La partie commencera toute seule.</p>`;
  if (e.et == "rejoint")
    return `<h1>Rejoindre la partie</h1><h2>Collez ici le code reçu</h2>${zone("dinv")}${er}<div class="ch"><button data-duo="rejoint"><strong>Continuer</strong></button><button class="s" data-duo="debut"><strong>Annuler</strong></button></div>`;
  return `<h1>Deux hôpitaux, un seul territoire</h1><p>Chacun dirige son hôpital sur son ordinateur, avec le même temps et les mêmes règles. Les habitants, les soignants et l'argent de l'ARS iront au plus convaincant. Un classement tombe chaque année. La partie dure aussi longtemps que vous le voulez.</p><div class="noms"><p><label for="dnom">Votre prénom</label><input id="dnom" maxlength="16" value="${h(S.moi())}"></p><p><label for="dhop">Le nom de votre hôpital</label><input id="dhop" maxlength="26" value="${h(S.hop())}"></p></div>${VI.choix(S.ter(), "Le territoire, si vous créez une partie")}${er}<div class="ch">${a ? `<button data-duo="reprend"><strong>Reprendre avec ${h(a.duo.lui)}</strong>Année ${M.annee(a)}. J'envoie le premier code.</button>` : ""}<button ${a ? 'class="s"' : ""} data-duo="cree"><strong>${a ? "Nouvelle partie" : "Créer la partie"}</strong>J'envoie le premier code.</button><button class="s" data-duo="invite"><strong>Rejoindre</strong>J'ai reçu un code.</button>${fin}</div>`;
}

/* ---------- le tableau du rival */
const sg = (v) => (v > 0 ? "+" + v : v < 0 ? "−" + -v : "0"),
  pc = (a, b) => {
    const s = Math.max(0.001, a + b);
    return [(a / s) * 100, (b / s) * 100];
  },
  duel = (t, a, b, ta, tb, inv) => {
    const [x] = pc(a, b);
    return `<div class="dl"><b class="${(inv ? a < b : a > b) ? "g" : ""}">${ta}</b><span>${t}</span><b class="${(inv ? b < a : b > a) ? "g" : ""}">${tb}</b><i><i style="width:${x.toFixed(1)}%"></i></i></div>`;
  };
/* les anciens onglets, rangés dans les quatre qui restent */
export const ONG = { affaires: "coups", allies: "table", journal: "defis", ville: "voies" };
export function ecranDuo(E, on, S, eur, { quar, mise }) {
  const seul = !E.duo,
    d = E.duo || E.riv,
    r = d.R,
    n = h(d.lui);
  if (!r)
    return `<section class="pan"><h2>${n}</h2><p>Les nouvelles de l'autre hôpital arriveront dans un instant.</p></section>`;
  const me = D.resume(E),
    [a, b] = D.scores(E),
    [t1, t2] = D.titres(E),
    esp = D.espionne(E),
    pat = seul ? Math.round(M.part(E) * 100) : D.partDe(E),
    mn = (x) =>
      x < 1 / 24 ? `${Math.round(x * 1440)} min` : `${(x * 24).toLocaleString("fr", { maximumFractionDigits: 1 })} h`;
  B = E.tri?.f ? "#6a3f9c" : B0;
  const g = `${
    E.tri
      ? `<section class="pan du"><h2>Classement de l'année</h2>${[
          { n: d.moi + ", vous", v: D.moyenne(E), c: A },
          ...E.tri.L.map((l, i) => ({ n: l.lui, v: l.R?.tt || 0, c: i ? "#6a3f9c" : B0 })),
        ]
          .sort((x, y) => y.v - x.v)
          .map(
            (z, i) =>
              `<div class="r3" style="background:${z.c}"><b>${i + 1}</b><span>${h(z.n)}</span><b>${z.v}</b></div>`,
          )
          .join("")}<p>Vos points de l'année : la moyenne de vos deux duels.</p></section>`
      : ""
  }<section class="pan du"><div class="dt"><div style="background:${A}"><h2>${seul ? "Votre hôpital" : h(d.hM) + "<br>" + h(d.moi)}</h2><b>${a.v}</b></div><div style="background:${B}"><h2>${seul ? "La clinique d'en face" : h(d.hL) + "<br>" + n}</h2><b>${b.v}</b></div></div><button class="bt" data-f="voisin">${seul ? "Voir la clinique" : `Aller voir ${h(d.hL)}`}</button>${a.L ? `<p>Score de l'année sur 100, avec l'ancienne règle, jusqu'au 31 décembre.</p>` + a.L.map(([t, m, v], i) => duel(`${t}, sur ${m}`, v, b.L[i][2], Math.round(v), Math.round(b.L[i][2]))).join("") : PG.tableau(E, A, B)}${RV.aide(E) > 0.05 ? `<p><b>Vous êtes derrière, tout le monde vous aide.</b> Plus de candidats, équipes moins fatiguées, ${eur((seul ? 300 : 1000) * RV.aide(E))} par an${seul ? "" : `, et des coups jusqu'à ${Math.round(40 * RV.aide(E))} % moins chers`}.</p>` : RV.ecart(E) < -6 ? `<p><b>Vous êtes devant.</b> L'aide va maintenant à ${n}.</p>` : ""}</section>
 <section class="pan du"><h2>Face à face</h2>${E.tri ? duel("Habitants qui choisissent", pat, Math.round((100 / 3) * (r.pt ?? 1)), pat + " %", Math.round((100 / 3) * (r.pt ?? 1)) + " %") : duel("Habitants qui choisissent", pat, 100 - pat, pat + " %", 100 - pat + " %")}${duel("Attente aux urgences", me.X.at + 0.003, r.X.at + 0.003, mn(me.X.at), mn(r.X.at), 1)}${duel("Confiance des habitants", me.usa, r.usa, Math.round(me.usa), Math.round(r.usa))}${duel("Confiance des soignants", me.soi, r.soi, Math.round(me.soi), Math.round(r.soi))}${duel("Confiance de l'ARS", me.tut, r.tut, Math.round(me.tut), Math.round(r.tut))}${duel("Lits ouverts", me.lits, r.lits, me.lits, r.lits)}${duel("Soignants et médecins", me.eff, r.eff, me.eff, r.eff)}${duel("Fatigue", me.fa, r.fa, Math.round(me.fa), Math.round(r.fa), 1)}${esp ? duel("Caisse", Math.max(0, me.z.ar), Math.max(0, r.z.ar), eur(me.z.ar), eur(r.z.ar)) : ""}
 ${esp ? `<p><b>Votre espion :</b> ${min(D.VIG[r.z.vig][0])} chez lui. ${r.z.cp ? `Il prépare un coup : ${min(D.COUPS[r.z.cp].t)}.` : "Il ne prépare aucun coup."}</p>` : ""}${r.ch.length ? `<p>En chantier chez lui : ${r.ch.map((k) => min(SERV[k]?.nom || "")).join(", ")}.</p>` : ""}</section>${
   d.pal.length
     ? `<section class="pan du"><h2>${t1} à ${t2}</h2>${d.pal
         .slice(-8)
         .reverse()
         .map((p) => duel(`Année ${p.an}`, p.moi, p.lui, p.moi, p.lui))
         .join("")}</section>`
     : ""
 }`;
  const ouv = d.af.filter((a) => !a.fin),
    cli = seul ? `<section class="pan">${CQ.etat(E, COOP, E.gs?.n?.clin || 0)}</section>` : "";
  on = ONG[on] || on;
  if (seul && on != "defis") on = "voies";
  const O = [
    ["voies", "Voies"],
    ["coups", `Coups${ouv.length ? `, ${ouv.length}` : ""}`, ouv.length],
    ["table", d.neg?.de == "l" ? "Négocier, 1" : "Négocier", d.neg],
    ["defis", d.gaD || d.de ? "Défis, 1" : "Défis", d.gaD || d.de],
  ]
    .filter(([k]) => !seul || k == "voies" || k == "defis")
    .filter(([k, , o]) => on == k || o || NO.ouvert(E, "d:" + k));
  const journal = () =>
    `${seul ? "" : `<h3>Lui dire un mot</h3><div class="mots">${D.MOTS.map((m, i) => `<button data-du="mot:${i}">${m}</button>`).join("")}</div>`}<h3>Ce qui s'est passé</h3><dl class="cq">${d.J.map((z) => `<dt>${z.x}</dt><dd>Année ${1 + Math.floor(z.t / 364)}, sem. ${1 + Math.floor((z.t % 364) / 7)}</dd>`).join("") || "<dt>Rien encore.</dt><dd></dd>"}</dl>`;
  const allies = () =>
    `${Object.entries(D.PACTES)
      .filter(([, p]) => !p.tri || E.tri)
      .map(
        ([k, p]) =>
          `<h3>${p.t}</h3><p>${p.x}</p>${d.pac[k] ? `<button class="bt" data-du="quitte:${k}">Y mettre fin poliment</button><button class="bt r" data-du="trahit:${k}">${p.tr}<small>${p.tx} Vos médecins n'aimeront pas : confiance −4. Il aura trois mois de représailles à moitié prix.</small></button>` : `<button class="bt" data-du="propose:${k}" ${(d.dem?.[k] || -99) > E.t - 30 || (k == "front" && D.peutFront(E)) ? "disabled" : ""}>${(d.dem?.[k] || -99) > E.t - 30 ? "Proposition envoyée" : "Proposer à " + n}${k == "front" && D.peutFront(E) ? `<small>${h(D.peutFront(E))}</small>` : ""}</button>`}`,
      )
      .join(
        "",
      )}<h3>Ses patients transférés</h3><p>Quand il manque de place, il envoie des patients ailleurs. Chaque séjour vous est payé, si vous avez les lits.</p><div class="sg"><button data-du="acc:1" aria-pressed="${!!d.acc}">Les accueillir</button><button data-du="acc:0" aria-pressed="${!d.acc}">Refuser</button></div>${d.recu ? `<p>${d.recu} accueillis depuis le début.</p>` : ""}`;
  const P = {
    voies: () => VO.ecran(E, VOIE.k, eur),
    coups: () =>
      (d.af.length ? CP.affaires(E, eur) : "") + CP.coups(E, eur, E.tri ? S.fants?.()[E.tri.f]?.G : S.fant?.()),
    defis: () =>
      `${d.gaD ? `<h3>Le gage de ${n}</h3><div id="gl">${boutonsG(E)}</div>` : ""}${RV.GAGES[d.gaM?.k] ? `<h3>Votre gage, jusqu'au prochain classement</h3><p>${RV.GAGES[d.gaM.k].l(E, d.gaM)}</p>` : ""}${RV.GAGES[d.gaL?.k] ? `<h3>Son gage</h3><p>${RV.GAGES[d.gaL.k].t}.</p>` : ""}${
        d.de
          ? `<h3>Défi en cours</h3><p><b>${RV.DEFI[d.de.m].t}.</b> Encore ${jrs(d.de.f - E.t)}. Mise : ${eur(d.de.s)}. Vous en êtes à ${RV.DEFI[d.de.m].f(E, d.de.z)} ${RV.DEFI[d.de.m].u}.</p>`
          : `<h3>Lancer un défi</h3><p>Trente jours. Le perdant verse la mise, et le gagnant prend 1 point d'influence.</p><div class="sg">${RV.MISES.map((m) => `<button data-du="mise:${m}" aria-pressed="${m == mise}">${eur(m)}</button>`).join("")}</div>${RV.peutDefi(E) ? `<p><b>${RV.peutDefi(E)}</b></p>` : ""}${Object.entries(
              RV.DEFI,
            )
              .map(
                ([k, z]) =>
                  `<button class="bt" data-du="defi:${k}" ${RV.peutDefi(E) ? "disabled" : ""}>${z.t}</button>`,
              )
              .join("")}`
      }` + journal(),
    table: () => TB.ecran(E, n),
  };
  return `<div class="g2 gf pf${on == "table" ? " tw" : ""}"><div>${on == "table" ? `<section class="pan du"><h2>Alliances</h2>${allies()}</section>` : g + cli}</div><section class="pan du"><div class="sg six">${O.map(([k, t]) => `<button data-du="on:${k}" aria-pressed="${on == k}">${t}</button>`).join("")}</div>${P[on]()}</section></div>`;
}
const boutonsG = (E) =>
  `<div class="ch">${RV.choixGages(E)
    .map((k) => `<button data-gage="${k}"><strong>${RV.GAGES[k].t}</strong>${RV.GAGES[k].x}</button>`)
    .join("")}</div>`;
export function gageRecu(E) {
  const g = E.duo.gaM;
  return [
    `<h1>Le gage de ${h(E.duo.lui)}</h1><p>${h(RV.GAGES[g.k].l(E, g))}</p><p>Il tient jusqu'au prochain classement. Le vainqueur de la prochaine année choisira le suivant.</p><div class="ch"><button data-s="x"><strong>Trouver cela très beau</strong></button></div>`,
    "#8f1f19",
  ];
}
export const affaire = CP.affaire;
/* à trois : le tableau complet de l'année */
function classement3(E, an) {
  const d = E.duo,
    p = d.pal.find((z) => z.an == an) || d.pal.at(-1),
    r = p.r,
    m = E.tri.moi,
    co = (k) => (k == m ? A : TR.lienDe(E, k) ? "#6a3f9c" : B0),
    g = r[0].k == m,
    an1 = (k) => d.pal.filter((z) => z.r?.[0].k == k).length,
    NO3 = PG.NOMS(),
    der = r[2].k == m;
  return [
    `<h1>${g ? `${h(d.hM)} gagne l'année ${p.an}` : `${h(TR.hopDe(E, r[0].k))} gagne l'année ${p.an}`}</h1><div class="p3">${r.map((z, i) => `<div style="background:${co(z.k)}"><h2>${i + 1}. ${h(TR.hopDe(E, z.k))}</h2><b>${z.v}</b></div>`).join("")}</div><div class="tb t4"><span></span>${r.map((z) => `<b>${h(TR.nomDe(E, z.k))}</b>`).join("")}${NO3.map((n, i) => (r.some((z) => z.L?.[i] > 0.5) ? `<span>${n}</span>${r.map((z) => `<b>${Math.round(z.L?.[i] || 0)}</b>`).join("")}` : "")).join("")}</div><p>Années gagnées : ${[0, 1, 2].map((k) => `${h(k == m ? "vous" : TR.nomDe(E, k))}, ${an1(k)}`).join(" ; ")}. ${g ? "Vous devenez l'hôpital de référence. Une carte vous attend pour choisir votre avantage." : der ? "Une carte vous attend pour choisir votre revanche. L'aide de l'année va d'abord à vous." : "Une carte vous attend pour choisir votre revanche."}</p>${g && TR.liens(E).some((l) => l.gaD) ? (TR.regarde(E, TR.lienDe(E, r[2].k)), `<h2>Choisissez le gage de ${h(TR.nomDe(E, r[2].k))} pour un an</h2><div id="gl">${boutonsG(E)}</div>`) : `<div class="ch"><button data-s="x"><strong>Continuer</strong></button></div>`}`,
    g ? "#197754" : der ? "#8f1f19" : "#152a63",
  ];
}
export function classement(E, an) {
  if (E.tri && (E.duo.pal.find((z) => z.an == an) || E.duo.pal.at(-1))?.r) return classement3(E, an);
  const seul = !E.duo,
    d = E.duo || E.riv,
    p = d.pal.find((z) => z.an == an) || d.pal.at(-1),
    [t1, t2] = D.titres(E),
    g = p.moi > p.lui,
    e = p.moi == p.lui;
  return [
    `<h1>${e ? "Égalité" : g ? `${seul ? "Vous gagnez" : h(d.hM) + " gagne"} l'année ${p.an}` : `${seul ? "La clinique d'en face" : h(d.hL)} gagne l'année ${p.an}`}</h1><div class="dt gd"><div style="background:${A}"><h2>${seul ? "Votre hôpital" : h(d.hM) + "<br>" + h(d.moi)}</h2><b>${p.moi}</b></div><div style="background:${B}"><h2>${seul ? "La clinique d'en face" : h(d.hL) + "<br>" + h(d.lui)}</h2><b>${p.lui}</b></div></div><div class="tb"><span></span><b>${h(d.moi)}</b><b>${h(d.lui)}</b>${p.a.L.map(([t, m, v], i) => `<span>${t}${m ? `, sur ${m}` : ""}</span><b>${Math.round(v)}</b><span>${Math.round(p.b.L[i][2])}</span>`).join("")}${p.a.p || p.b.p ? `<span>Affaires, défis et paris</span><b>${sg(p.a.p || 0)}</b><span>${sg(p.b.p || 0)}</span>` : ""}</div><p>${t1} ${t1 > 1 ? "années" : "année"} pour vous, ${t2} pour ${h(d.lui)}. ${e ? "" : g ? `Vous devenez l'hôpital de référence. Une carte vous attend pour choisir votre avantage. ${h(d.lui)} prépare sa revanche.` : `${h(d.lui)} devient l'hôpital de référence. Une carte vous attend pour choisir votre revanche.`}</p>${g && d.gaD ? `<h2>Choisissez son gage pour un an</h2><div id="gl">${boutonsG(E)}</div>` : `<div class="ch"><button data-s="x"><strong>Continuer</strong></button></div>`}`,
    e ? "#152a63" : g ? "#197754" : "#8f1f19",
  ];
}

/* ---------- les sigles, expliqués au survol */
export const SIGLES = {
  ARS: "Agence régionale de santé. Elle représente l'État : elle autorise les services, finance et contrôle les hôpitaux.",
  SMR: "Soins médicaux et de réadaptation. Le service où l'on réapprend à marcher et à vivre seul avant de rentrer.",
  CHU: "Centre hospitalier universitaire. Un grand hôpital qui soigne, enseigne et fait de la recherche.",
  EHPAD: "Maison de retraite médicalisée.",
  SAMU: "Le 15. Il répond aux appels et choisit l'hôpital où envoyer chaque malade.",
  SMUR: "L'équipe médicale qui part en véhicule auprès du malade.",
  DIM: "Département d'information médicale. Il vérifie que chaque séjour est bien décrit, donc bien payé.",
  EPRD: "Le budget prévisionnel de l'hôpital.",
  IRM: "Une image du corps faite avec un aimant, sans rayons X.",
  HAS: "Haute Autorité de santé. Elle certifie la qualité des hôpitaux.",
  T2A: "Tarification à l'activité : l'hôpital est payé pour chaque séjour, selon son type.",
  DREES: "Le service de statistiques du ministère de la santé.",
  CNG: "L'organisme national qui gère les directeurs et les médecins hospitaliers.",
  DGOS: "La direction du ministère chargée des hôpitaux.",
  RH: "Ressources humaines : recrutement, plannings, paie.",
};
const RX = new RegExp(`\\b(${Object.keys(SIGLES).join("|")})\\b`, "g");
/* seulement dans le texte, jamais dans une balise ni un dessin */
export const explique = (s) => {
  let svg = 0;
  return s
    .replace(/linique d'en face/g, "linique du port")
    .split(/(<[^>]+>)/)
    .map((z) => {
      if (z[0] == "<") {
        if (z.startsWith("<svg")) svg = 1;
        if (z.startsWith("</svg")) svg = 0;
        return z;
      }
      if (svg) return z;
      /* jamais dans les balises : une courbe contient aussi des nombres */ z = z
        .replace(/(\d) (\d{3})(?!\d)/g, "$1\u00a0$2")
        .replace(/(\d) €/g, "$1\u00a0€");
      return z.replace(RX, '<abbr data-ab="$1">$1</abbr>');
    })
    .join("");
};
