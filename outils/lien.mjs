/* Met une version livrée en ligne : docs/ est le dossier publié par GitHub Pages, à une adresse qui ne change pas.
   Usage : node outils/lien.mjs "Jouer ensemble N.command" N   (accepte aussi le fichier hopital.html de paquet.mjs)
   Ensuite, valider docs/ et pousser la branche publiée. Voir LISEZMOI.md. */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
const [f, n] = process.argv.slice(2),
  D = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "docs"),
  URL_ = "https://leonardsandeau-lgtm.github.io/Fievreux/";
if (!f || !/^\d+$/.test(n || "")) throw Error("Usage : node outils/lien.mjs fichier numéro");
let html = fs.readFileSync(f, "utf8");
const i = html.indexOf("\n__END__\n");
if (i >= 0) html = html.slice(i + 9);
if (!html.startsWith("<!DOCTYPE html>") || !html.trimEnd().endsWith("</html>")) throw Error("Fichier du jeu incomplet");
const change = (a, b) => {
  if (html.split(a).length != 2) throw Error("Repère absent ou répété : " + a);
  html = html.replace(a, () => b);
};
/* le titre et l'image montrés par les messageries, l'icône de l'onglet, et pas de référencement dans les moteurs de recherche */
change(
  '<meta charset="utf-8">',
  `<meta charset="utf-8"><meta name="robots" content="noindex"><meta name="version" content="${n}"><meta name="description" content="Dirigez un hôpital, sur ordinateur."><meta property="og:type" content="website"><meta property="og:title" content="Plan blanc"><meta property="og:description" content="Dirigez un hôpital, sur ordinateur."><meta property="og:url" content="${URL_}"><meta property="og:image" content="${URL_}apercu.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath fill='%23c22d25' d='M0 0h32v32H0z'/%3E%3Cpath fill='%23fff' d='M12 5h8v7h7v8h-7v7h-8v-7H5v-8h7z'/%3E%3C/svg%3E">`,
);
/* le lien est souvent ouvert d'abord sur un téléphone */
change(
  "Ce jeu demande un écran d'ordinateur et une souris.",
  "Plan blanc se joue sur ordinateur. Ouvrez ce même lien sur le vôtre, dans une grande fenêtre.",
);
fs.mkdirSync(D, { recursive: true });
fs.writeFileSync(path.join(D, "index.html"), html);
/* ce que lit l'application « Plan blanc » pour savoir s'il y a une nouvelle version (outils/appli/maj.mjs) */
fs.writeFileSync(
  path.join(D, "version.json"),
  JSON.stringify({ n: +n, cle: createHash("sha256").update(html).digest("hex") }) + "\n",
);
console.log(`docs/index.html, version ${n}, ${Math.round(html.length / 1024)} Ko`);
