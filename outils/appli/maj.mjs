/* Les mises à jour. La dernière version du jeu est dans docs/ du dépôt GitHub : version.json dit son numéro et son empreinte, index.html est le jeu.
   L'application en garde une copie, copie d'abord les parties, et revient à la version précédente si la nouvelle ne démarre pas. Sans connexion, elle joue avec ce qu'elle a. */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
let U = "",
  V = "",
  base = null,
  source = "",
  prend = fetch;
export let erreur = "";
const etat = () => {
    try {
      return JSON.parse(fs.readFileSync(path.join(V, "etat.json"), "utf8"));
    } catch {
      return {};
    }
  },
  note = (e) => {
    const f = path.join(V, "etat.json");
    fs.writeFileSync(f + ".tmp", JSON.stringify(e));
    fs.renameSync(f + ".tmp", f);
  };
export const cleDe = (t) => createHash("sha256").update(t).digest("hex");
/* quelques phrases du jeu ne parlent que de Chrome ou du lien */
export const PHRASES = [
  ["Activez Google Chrome.", "Activez Plan blanc sur ce Mac, Google Chrome sur l'autre."],
  ["La page « Passer la partie » s'ouvre dans Chrome.", "Suivez les étapes affichées."],
  [
    "Plan blanc se joue sur ordinateur. Ouvrez ce même lien sur le vôtre, dans une grande fenêtre.",
    "Agrandissez la fenêtre, ou réduisez le texte, pour continuer.",
  ],
];
export const texte = (a) => PHRASES.reduce((s, [x, y]) => s.replaceAll(x, () => y), fs.readFileSync(a.f, "utf8"));
export const entier = (t) => t.startsWith("<!DOCTYPE html>") && t.includes("<head>") && t.trimEnd().endsWith("</html>");
export function prepare(donnees, ici, f) {
  U = donnees;
  V = path.join(U, "versions");
  prend = f || fetch;
  fs.mkdirSync(V, { recursive: true });
  const p = JSON.parse(fs.readFileSync(path.join(ici, "package.json"), "utf8"));
  base = { n: +p.jeu.n, cle: p.jeu.cle, f: path.join(ici, "jeu.html") };
  source = process.env.PLAN_MAJ || p.jeu.source;
}
/* la version à lancer : la dernière installée, sauf si l'application elle-même en contient une plus récente */
export function actuelle() {
  const a = etat()
    .pile?.filter((x) => x.f.endsWith(".html"))
    .at(-1);
  return a && a.n >= base.n && fs.existsSync(a.f) ? a : base;
}
const lis = async (f, ms) => {
  const r = await prend(source + f, { signal: AbortSignal.timeout(ms), cache: "no-store" });
  if (!r.ok) throw Error("réponse " + r.status);
  return r.text();
};
/* rend {n, cle, texte} s'il y a mieux que la version actuelle. Un fichier dont l'empreinte ne correspond pas est ignoré */
export async function cherche() {
  try {
    erreur = "";
    const d = JSON.parse(await lis("version.json", 8000)),
      A = actuelle();
    if (
      !Number.isInteger(d.n) ||
      !/^[0-9a-f]{64}$/.test(d.cle) ||
      d.n < A.n ||
      d.cle == A.cle ||
      etat().ecartees?.includes(d.cle)
    )
      return null;
    const t = await lis("index.html?" + d.cle, 60000);
    if (cleDe(t) != d.cle || !entier(t)) {
      erreur = "fichier incomplet";
      return null;
    }
    return { n: d.n, cle: d.cle, texte: t };
  } catch (x) {
    erreur = x.message || String(x);
    return null;
  }
}
export function installe({ n, cle, texte }) {
  copieParties(n);
  const e = etat(),
    f = path.join(V, `${n}-${cle.slice(0, 16)}.html`);
  fs.writeFileSync(f + ".tmp", texte);
  fs.renameSync(f + ".tmp", f);
  const pile = [...(e.pile || []).filter((a) => a.cle != cle), { n, cle, f }],
    vieux = pile.splice(0, Math.max(0, pile.length - 3));
  note({ ...e, pile });
  for (const a of vieux) fs.rmSync(a.f, { force: true });
}
/* la version ne démarre pas : on ne la proposera plus. Rend 0 s'il n'y a plus rien avant elle */
export function ecarte(a) {
  if (a.f == base.f) return 0;
  const e = etat();
  note({ pile: (e.pile || []).filter((x) => x.cle != a.cle), ecartees: [...(e.ecartees || []), a.cle] });
  return 1;
}
/* les parties telles qu'elles étaient avant la mise à jour : les cinq dernières copies */
function copieParties(n) {
  const S = path.join(U, "Local Storage"),
    D = path.join(U, "copies-des-parties");
  if (!fs.existsSync(S)) return;
  try {
    const d = new Date().toISOString().replace(/[:.]/g, "-");
    const copie = (a, b) => {
      fs.mkdirSync(b, { recursive: true });
      for (const x of fs.readdirSync(a, { withFileTypes: true })) {
        const p = path.join(a, x.name),
          q = path.join(b, x.name);
        if (x.isDirectory()) copie(p, q);
        else if (x.name != "LOCK")
          try {
            fs.copyFileSync(p, q);
          } catch (e) {
            if (e.code != "ENOENT") throw e;
          }
      }
    }; // un fichier de travail peut disparaître pendant la copie
    copie(S, path.join(D, `${d} avant la version ${n}`));
    for (const f of fs.readdirSync(D).sort().slice(0, -5)) fs.rmSync(path.join(D, f), { recursive: true });
  } catch (e) {
    console.error("Copie des parties :", e.message);
  }
}
