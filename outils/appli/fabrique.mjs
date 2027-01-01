/* Fabrique l'application « Plan blanc » pour Mac (puce Apple, Intel) et Windows, autour de docs/index.html (produit par outils/lien.mjs).
   Usage : node outils/appli/fabrique.mjs dossier-de-sortie [darwin-arm64 darwin-x64 win32-x64 darwin-universal]
   darwin-universal, sur un Mac seulement, donne « Plan blanc.dmg », commun aux puces Apple et Intel
   Inutile de la refaire à chaque version du jeu : elle prend elle-même les suivantes sur GitHub. La refaire si outils/appli change.
   Demande @electron/packager, dmgbuild (pip) pour le .dmg, zip, makensis pour Windows, et rcodesign pour signer hors d'un Mac : RCODESIGN=chemin.
   ELECTRON_ZIP=dossier contenant les electron-vX-système-puce.zip évite de les télécharger ; MODULES=dossier node_modules. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { PHRASES, entier, cleDe } from "./maj.mjs";
const ICI = import.meta.dirname,
  DOCS = path.join(ICI, "../../docs"),
  [sortie, ...choix] = process.argv.slice(2),
  ELECTRON = "45.8.2",
  SOURCE = "https://raw.githubusercontent.com/leonardsandeau-lgtm/fievreux/HEAD/docs/",
  req = createRequire(process.env.MODULES ? path.join(process.env.MODULES, "x.js") : import.meta.url);
if (!sortie) throw Error("Usage : fabrique.mjs dossier [cibles]");
const { packager } = await import(pathToFileURL(req.resolve("@electron/packager"))),
  T = fs.mkdtempSync(path.join(os.tmpdir(), "appli-")),
  src = path.join(T, "src"),
  S = path.resolve(sortie);
fs.mkdirSync(src);
fs.mkdirSync(S, { recursive: true });
const html = fs.readFileSync(path.join(DOCS, "index.html"), "utf8"),
  { n, cle } = JSON.parse(fs.readFileSync(path.join(DOCS, "version.json"), "utf8")),
  ver = n + ".0.0";
if (!entier(html) || cleDe(html) != cle) throw Error("docs/ incomplet : relancer outils/lien.mjs");
for (const [a] of PHRASES) if (!html.includes(a)) console.warn("Phrase absente, à vérifier : " + a);
fs.writeFileSync(path.join(src, "jeu.html"), html);
for (const f of ["principal.mjs", "maj.mjs", "serveur.mjs"]) fs.copyFileSync(path.join(ICI, f), path.join(src, f));
fs.writeFileSync(
  path.join(src, "package.json"),
  JSON.stringify({
    name: "plan-blanc",
    productName: "Plan blanc",
    version: ver,
    type: "module",
    main: "principal.mjs",
    jeu: { n, cle, source: SOURCE },
  }),
);
for (const cible of choix.length ? choix : ["darwin-arm64", "darwin-x64", "win32-x64"]) {
  const [platform, arch] = cible.split("-"),
    mac = platform == "darwin";
  const [d] = await packager({
    dir: src,
    out: T,
    name: "Plan blanc",
    platform,
    arch,
    electronVersion: ELECTRON,
    electronZipDir: process.env.ELECTRON_ZIP,
    icon: path.join(ICI, mac ? "icone.icns" : "icone.ico"),
    asar: false,
    prune: false,
    overwrite: true,
    appBundleId: "fr.planblanc.jeu",
    appVersion: ver,
    buildVersion: ver,
    appCategoryType: "public.app-category.simulation-games",
    appCopyright: "Jeu de Léonard. Moteur Electron, licence MIT.",
    win32metadata: {
      ProductName: "Plan blanc",
      FileDescription: "Plan blanc",
      CompanyName: "Plan blanc",
      InternalName: "Plan blanc",
      OriginalFilename: "Plan blanc.exe",
    },
    extendInfo: {
      CFBundleDevelopmentRegion: "fr",
      NSLocalNetworkUsageDescription: "Pour jouer à deux sur le même Wi-Fi.",
      NSMicrophoneUsageDescription:
        "Seulement pour trouver l'adresse de ce Mac quand la connexion à deux échoue. Rien n'est écouté.",
    },
  });
  if (!mac) {
    for (const f of fs.readdirSync(path.join(d, "locales")))
      if (!/^(fr|en-US)\.pak$/.test(f)) fs.rmSync(path.join(d, "locales", f));
    const f = path.join(S, "Installer Plan blanc.exe");
    execFileSync(
      "makensis",
      [
        "-V2",
        "-INPUTCHARSET",
        "UTF8",
        `-DSRC=${path.join(d, "*")}`,
        `-DSORTIE=${f}`,
        `-DICONE=${path.join(ICI, "icone.ico")}`,
        path.join(ICI, "installe.nsi"),
      ],
      { stdio: "inherit" },
    );
    console.log(f);
    continue;
  }
  const appli = path.join(d, "Plan blanc.app"),
    R = path.join(appli, "Contents/Frameworks/Electron Framework.framework/Versions/A/Resources");
  for (const f of fs.readdirSync(R))
    if (f.endsWith(".lproj") && !/^(fr|en)\.lproj$/.test(f)) fs.rmSync(path.join(R, f), { recursive: true });
  /* signature locale, sans compte Apple : obligatoire pour qu'une puce Apple accepte de lancer le programme */
  if (process.platform == "darwin")
    execFileSync("codesign", ["--force", "--deep", "--sign", "-", appli], { stdio: "inherit" });
  else execFileSync(process.env.RCODESIGN || "rcodesign", ["sign", appli], { stdio: "inherit" });
  /* sur un Mac : un seul .dmg pour toutes les puces, avec le raccourci vers Applications */
  if (process.platform == "darwin") {
    const f = path.join(S, arch == "universal" ? "Plan blanc.dmg" : `Plan blanc, ${arch}.dmg`);
    fs.rmSync(f, { force: true });
    execFileSync(
      "python3",
      ["-m", "dmgbuild", "-s", path.join(ICI, "dmg.py"), "-D", "app=" + appli, "-D", "ici=" + ICI, "Plan blanc", f],
      { stdio: "inherit" },
    );
    console.log(f);
    continue;
  }
  const f = path.join(S, arch == "arm64" ? "Plan blanc, Mac puce Apple.zip" : "Plan blanc, Mac Intel.zip");
  fs.rmSync(f, { force: true });
  execFileSync("zip", ["-qry", f, "Plan blanc.app"], { cwd: d });
  console.log(f);
}
fs.rmSync(T, { recursive: true });
