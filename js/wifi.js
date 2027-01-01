/* Le jeu à deux sans code : le lanceur (outils/lanceur.pl) sert la page aux deux ordinateurs et leur sert de boîte aux lettres.
   Il ne transmet que les deux descriptions de liaison ; ensuite les navigateurs se parlent directement (lien.js).
   W est posé par le lanceur dans la page : {de:"h" ou "i", adr, ip, jeton}. Ouvert d'un double clic, le jeu n'a pas de W et garde les codes. */
import { lit, ecrit, litDuo } from "./cles.js";
export const W = globalThis.__WIFI || null;
const sid = Math.random().toString(36).slice(2, 10),
  MARQUE = "plan-a-deux";
/* après un rechargement de la page, la partie reprend sans rien demander */
/* 1 : à deux, ou invité ; 3 : accueille une partie à trois */
export const suite = (v) => {
  try {
    if (v === undefined) return W ? +sessionStorage.getItem(MARQUE) || 0 : 0;
    v ? sessionStorage.setItem(MARQUE, v) : sessionStorage.removeItem(MARQUE);
  } catch {
    return false;
  }
};
/* L'invité demande, l'hôte propose, l'invité répond. Chaque demande porte un numéro : une page rechargée ne lit jamais une vieille réponse.
   o : pret() le joueur a appuyé ; ouvert() la liaison marche ; offre(), repond(code), accepte(code) ; info(objet) ce que voit le lanceur */
export function facteur(o) {
  let mien = { sid },
    n = 0,
    cle = "",
    t = 0,
    faite = "",
    lu = "",
    occ = 0,
    fin = 0,
    rate = 0,
    ouv0 = 0,
    tim = 0;
  const hote = W.de == "h";
  async function tour() {
    const ouv = o.ouvert();
    if (!o.pret()) {
      mien = { sid };
      cle = faite = lu = "";
    } else if (!hote) {
      if (ouv) {
        ouv0 = 1;
        rate = 0;
      } else if (!cle || ouv0 || (mien.rep && Date.now() - t > 12000)) {
        if (mien.rep && !ouv0) rate++;
        ouv0 = 0;
        cle = sid + "." + ++n;
        t = Date.now();
        mien = { sid, cle };
      }
    } else mien.la = 1;
    let r;
    try {
      const x = await fetch("/w", {
        method: "POST",
        headers: { "X-Plan": "1", "X-Sid": sid },
        body: JSON.stringify(mien),
        signal: AbortSignal.timeout(6000),
      });
      r = await x.json();
    } catch {
      return o.info({ serveur: 0, rate });
    }
    if (fin) return;
    const m = r.m;
    occ = r.r == "occupe";
    if (!hote && m?.tri && o.pret()) return o.atrois?.();
    o.info({ serveur: 1, occupe: occ, la: !!m, pret: !!(m && (m.la || m.cle)), rate });
    if (occ || !m || !o.pret()) return;
    try {
      if (hote) {
        if (m.cle && m.cle != faite) {
          const c = (faite = m.cle);
          lu = "";
          mien = { sid, la: 1 };
          const code = await o.offre();
          if (faite == c) mien = { sid, la: 1, pour: c, code };
        } else if (m.rep && m.cle == faite && mien.pour == faite && lu != faite) {
          lu = faite;
          await o.accepte(m.rep);
        }
      } else if (m.pour == cle && !mien.rep && !o.ouvert()) {
        const c = cle,
          rep = await o.repond(m.code);
        if (c == cle) {
          mien = { sid, cle, rep };
          t = Date.now();
        }
      }
    } catch (e) {
      console.error(e);
    }
  }
  const boucle = async () => {
    await tour();
    if (!fin) tim = setTimeout(boucle, o.ouvert() ? 4000 : 700);
  };
  boucle();
  return {
    fin() {
      fin = 1;
      clearTimeout(tim);
    },
  };
}

/* À trois. L'hôte répond à chaque invité dans une seule boîte : G range ses offres par demande. L'invité demande comme à deux.
   o : hote, ouvert(place), offre(place), accepte(place, réponse), repond(offre), info(objet). duo : 1 si celui qui accueille joue à deux */
export function facteur3(o) {
  let fin = 0,
    tim = 0,
    mien = { sid },
    n = 0,
    cle = "",
    t = 0,
    vu = 0,
    rate = 0;
  const G = {},
    pl = { 1: { cle: "", lu: "" }, 2: { cle: "", lu: "" } };
  async function tour() {
    if (o.hote) mien = { sid, la: 1, tri: 1, G };
    else {
      if (o.ouvert(0)) {
        vu = 1;
        rate = 0;
      } else if (!cle || vu || (mien.rep && Date.now() - t > 14000)) {
        if (mien.rep && !vu) rate++;
        vu = 0;
        cle = sid + "." + ++n + "t";
        t = Date.now();
        mien = { sid, cle };
      }
    }
    let r;
    try {
      const x = await fetch("/w", {
        method: "POST",
        headers: { "X-Plan": "1", "X-Sid": sid },
        body: JSON.stringify(mien),
        signal: AbortSignal.timeout(6000),
      });
      r = await x.json();
    } catch {
      return o.info({ serveur: 0, rate });
    }
    if (fin) return;
    const occ = r.r == "occupe",
      L = o.hote ? r.L || [r.m] : [r.m];
    o.info({
      serveur: 1,
      occupe: occ,
      la: L.some(Boolean),
      pret: L.some((m) => m && (m.la || m.cle)),
      rate,
      duo: !o.hote && r.m?.la && !r.m.tri && !o.ouvert(0) ? 1 : 0,
    });
    if (occ) return;
    try {
      if (o.hote)
        await Promise.all(
          [1, 2].map(async (i) => {
            const m = L[i - 1],
              q = pl[i];
            if (!m?.cle) return;
            if (m.cle != q.cle) {
              delete G[q.cle];
              q.cle = m.cle;
              q.lu = "";
              const c = m.cle,
                code = await o.offre(i);
              if (q.cle == c) G[c] = code;
            } else if (m.rep && G[m.cle] && q.lu != m.cle) {
              q.lu = m.cle;
              delete G[m.cle];
              await o.accepte(i, m.rep);
            }
          }),
        );
      else if (r.m?.G?.[cle] && !mien.rep && !o.ouvert(0)) {
        const c = cle,
          rep = await o.repond(r.m.G[c]);
        if (c == cle) {
          mien = { sid, cle, rep };
          t = Date.now();
        }
      }
    } catch (e) {
      console.error(e);
    }
  }
  const boucle = async () => {
    await tour();
    if (!fin) tim = setTimeout(boucle, (o.hote ? o.ouvert(1) && o.ouvert(2) : o.ouvert(0)) ? 4000 : 700);
  };
  boucle();
  return {
    fin() {
      fin = 1;
      clearTimeout(tim);
    },
  };
}

/* ---------- le passage d'une partie jouée en ouvrant le fichier : le navigateur range chaque adresse à part */
const CASES = "hopital-cases",
  DUO = "hopital-a-deux",
  SEUL = "hopital-temps-reel",
  temps = (s) => {
    try {
      return JSON.parse(s).t || 0;
    } catch {
      return -1;
    }
  },
  ident = (s) => {
    try {
      return JSON.parse(s).duo?.id || "";
    } catch {
      return "";
    }
  };
/* rien n'est effacé dans l'ancien fichier. Rend 1 si une autre partie à deux est déjà ici : il faut alors choisir */
export function fusionne(src, force) {
  const de = (k) => src["carte2:" + k] ?? src[k] ?? null,
    pose = (k, v) => {
      if (v != null) ecrit(k, v);
    };
  const a = src["carte2:" + DUO],
    b = src[DUO],
    duo = a && b && ident(a) == ident(b) && temps(b) > temps(a) + 0.5 ? b : a || b,
    ici = litDuo(DUO);
  if (duo && ici && ident(ici) != ident(duo) && !force) return 1;
  if (duo && (!ici || ident(ici) != ident(duo) || temps(duo) > temps(ici))) pose(DUO, duo);
  if (temps(de(SEUL)) > temps(lit(SEUL))) pose(SEUL, de(SEUL));
  let I = {},
    J = {};
  try {
    I = JSON.parse(lit(CASES)) || {};
  } catch {}
  try {
    J = JSON.parse(de(CASES)) || {};
  } catch {}
  for (const i in J) {
    const k = i == "avant" ? "hopital-avant" : "hopital-case-" + i,
      v = de(k);
    if (!I[i] && v) {
      pose(k, v);
      I[i] = J[i];
    }
  }
  pose(CASES, JSON.stringify(I));
  for (const k of ["hopital-prenom", "hopital-nom", "hopital-son"])
    if (src[k] && !localStorage.getItem(k)) localStorage.setItem(k, src[k]);
  return 0;
}
/* un autre onglet du jeu cesse d'enregistrer avant le passage, sinon il écrirait par-dessus */
const fil = W && globalThis.BroadcastChannel ? new BroadcastChannel("plan-blanc") : null;
export let muet = 0;
if (fil)
  fil.onmessage = (e) => {
    if (e.data == "passage" && !recoit()) {
      muet = 1;
      location.replace("/ailleurs");
    }
  };
export const recoit = () => !!W && !!window.opener && new URLSearchParams(location.search).get("passage") == W.jeton;
/* cet onglet a été ouvert par la page de passage : il reçoit la partie, la range, puis ouvre le jeu. dis(titre, texte, boutons) */
export function passage(dis) {
  muet = 1;
  fil?.postMessage("passage");
  let recu = 0;
  const op = window.opener,
    sonne = setInterval(() => (recu ? clearInterval(sonne) : op.postMessage({ plan: "pret" }, "*")), 300);
  const ouvre = () => {
      op.postMessage({ plan: "fait" }, "*");
      location.replace("/");
    },
    essaie = (d, f) => {
      try {
        if (fusionne(d, f))
          return dis(
            "Deux parties différentes",
            "Une autre partie à deux est déjà enregistrée à cette adresse. Laquelle gardez-vous ?",
            [
              ["Celle du fichier", () => essaie(d, 1)],
              ["Celle d'ici", ouvre],
            ],
          );
        ouvre();
      } catch {
        dis(
          "La partie n'est pas passée",
          "Le navigateur n'a plus de place. Votre partie reste intacte dans l'ancien fichier.",
          [["Continuer", ouvre]],
        );
      }
    };
  addEventListener("message", (e) => {
    if (e.source != op || e.data?.plan != W.jeton || recu) return;
    recu = 1;
    const d = {};
    for (const k in e.data.d)
      if (/^(carte2:)?hopital-[a-z0-9-]+$/.test(k) && typeof e.data.d[k] == "string") d[k] = e.data.d[k];
    setTimeout(() => essaie(d), 500);
  });
}
/* l'hôte : le lanceur ouvre lui-même la page de passage dans Chrome. L'invité la télécharge */
export const demande = () =>
  W.de == "h"
    ? fetch("/passage", { method: "POST", headers: { "X-Plan": "1" } }).then((r) => r.ok)
    : ((location.href = "/passage"), Promise.resolve(true));
