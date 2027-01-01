/* Plan blanc en application : une fenêtre à part, sans navigateur, sur Mac et Windows.
   Un petit serveur (serveur.mjs) donne le jeu à cette fenêtre et, à deux, à l'autre ordinateur. maj.mjs prend les nouvelles versions sur GitHub. */
import { app, BrowserWindow, Menu, dialog, net, powerSaveBlocker, session, shell } from "electron";
import fs from "node:fs";
import path from "node:path";
import * as maj from "./maj.mjs";
import * as srv from "./serveur.mjs";
const ICI = import.meta.dirname,
  ADR = "http://localhost:8321",
  MAC = process.platform == "darwin";
let port = 0,
  fen = null,
  fini = 0,
  jeu = null,
  prete = null;
if (app.requestSingleInstanceLock()) {
  port = await srv.demarre();
  /* les parties sont rangées par adresse : la fenêtre voit toujours 8321, même quand ce port est déjà occupé. Ne jamais changer ADR ni le nom de l'application */
  app.commandLine.appendSwitch("host-resolver-rules", `MAP localhost:8321 127.0.0.1:${port}`);
  app.on("second-instance", () => {
    if (fen) {
      if (fen.isMinimized()) fen.restore();
      fen.focus();
    }
  });
  app.on("window-all-closed", () => app.quit());
  app.on("will-quit", () => {
    fini = 1;
    session.defaultSession.flushStorageData();
  });
  app
    .whenReady()
    .then(lance)
    .catch((e) => panne(String(e?.message || e)));
} else app.quit();

function panne(t) {
  if (fini) return;
  fini = 1;
  dialog.showErrorBox("Plan blanc ne peut pas démarrer", t);
  app.quit();
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
/* ouvre le jeu choisi et attend sa barre du temps. Une version qui ne démarre pas est écartée, la précédente reprend */
async function ouvreJeu() {
  for (;;) {
    srv.sert(maj.texte(jeu), `${jeu.n}-${jeu.cle.slice(0, 10)}`);
    await fen.loadURL(ADR + "/");
    for (let i = 0; i < 100; i++) {
      if (
        !fen ||
        (await fen.webContents.executeJavaScript(`!!document.querySelector("#temps button")`).catch(() => false))
      )
        return;
      await pause(200);
    }
    /* sans 3D sur cet ordinateur, aucune version ne démarrerait : ce n'est pas la faute de celle-ci, et le jeu l'explique lui-même */
    if (
      !fen ||
      !(await fen.webContents
        .executeJavaScript(`!!document.createElement("canvas").getContext("webgl2")`)
        .catch(() => false)) ||
      !maj.ecarte(jeu)
    )
      return;
    jeu = maj.actuelle();
  }
}
async function lance() {
  if (!port) return panne("Aucun port libre entre 8321 et 8340. Redémarrez l'ordinateur, puis relancez.");
  maj.prepare(app.getPath("userData"), ICI, (u, o) => net.fetch(u, o));
  /* sans connexion, ou si elle est lente, le jeu s'ouvre au bout de quatre secondes ; le bandeau prendra le relais */
  const n = await Promise.race([maj.cherche(), pause(4000).then(() => null)]);
  if (n) maj.installe(n);
  jeu = maj.actuelle();
  powerSaveBlocker.start("prevent-app-suspension");
  menus();
  const S = session.defaultSession;
  S.setPermissionRequestHandler((_, p, rep) =>
    rep(["media", "fullscreen", "pointerLock", "clipboard-sanitized-write"].includes(p)),
  );
  S.on("will-download", (_, d) => {
    const D = app.getPath("downloads"),
      { name, ext } = path.parse(d.getFilename());
    let f = path.join(D, name + ext);
    for (let i = 2; fs.existsSync(f); i++) f = path.join(D, `${name} ${i}${ext}`);
    d.setSavePath(f);
  });
  /* « Récupérer notre partie » ouvrirait Chrome : on explique le passage par un fichier */
  S.webRequest.onBeforeRequest({ urls: [ADR + "/passage"] }, (_, rep) => {
    rep({ cancel: true });
    reprendre();
  });
  fen = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    show: false,
    title: "Plan blanc",
    backgroundColor: "#152a63",
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false },
  });
  fen.on("page-title-updated", (e) => e.preventDefault());
  fen.on("closed", () => (fen = null));
  const W = fen.webContents;
  W.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  W.on("will-navigate", (e, u) => {
    if (new URL(u).origin != ADR) e.preventDefault();
  });
  /* servi ainsi, le jeu s'ouvre sur le jeu à deux : ici on commence par l'accueil, qui propose les deux. Une partie à deux interrompue reprend seule. Entrer dans le salon à deux ouvre le réseau */
  W.on(
    "did-finish-load",
    () =>
      W.getURL().startsWith(ADR) &&
      W.executeJavaScript(
        `sessionStorage.getItem("plan-a-deux")=="1"||document.querySelector("#scene [data-duo=sort]")?.click();addEventListener("click",e=>e.target.closest?.("[data-duo]:not([data-duo=sort])")&&fetch("/ouvre",{method:"POST",headers:{"X-Plan":"1"}}),true)`,
      ).catch(() => {}),
  );
  fen.maximize();
  fen.show();
  await ouvreJeu();
  const g = () => guette().catch(() => {});
  setTimeout(g, 20000);
  setInterval(g, 1800000);
}

/* ---------- les nouvelles versions : proposées en cours de partie, installées d'office à l'ouverture suivante. Jamais pendant une partie à deux */
const aDeux = () => fen.webContents.executeJavaScript(`sessionStorage.getItem("plan-a-deux")=="1"`).catch(() => true);
async function guette() {
  const n = await maj.cherche();
  if (!n || !fen || prete?.cle == n.cle) return;
  if (await aDeux()) return;
  prete = n;
  if (await fen.webContents.executeJavaScript(bandeau(n.n)).catch(() => false)) await passe();
}
/* le petit bandeau rend vrai si le joueur accepte, faux s'il préfère attendre */
const bandeau = (
  n,
) => `new Promise(r=>{document.getElementById("maj")?.remove();const d=document.createElement("div");d.id="maj";d.setAttribute("role","status");d.style.cssText="position:fixed;left:0;bottom:"+((document.getElementById("bas")?.offsetHeight||0)+16)+"px;width:320px;box-sizing:border-box;flex-wrap:wrap;z-index:999;background:#152a63;color:#fff;padding:16px 20px;display:flex;gap:12px;align-items:center;font:600 16px 'Nunito Sans',sans-serif";
 const t=document.createElement("span");t.textContent="La version ${n} est prête. Votre partie est conservée.";d.append(t);for(const[x,v]of[["Installer",true],["À la prochaine ouverture",false]]){const b=document.createElement("button");b.textContent=x;b.style.cssText="min-height:44px;padding:0 16px;border:0;cursor:pointer;font:inherit;"+(v?"background:#f0b91e;color:#262624":"background:transparent;color:#fff;text-decoration:underline");b.onclick=e=>{e.stopPropagation();d.remove();r(v)};d.append(b)}document.body.append(d)})`;
async function passe() {
  const n = prete;
  if (!n || !fen || (await aDeux())) return;
  prete = null;
  await fen.loadURL("about:blank");
  session.defaultSession.flushStorageData();
  await pause(400); // en quittant la page, le jeu enregistre
  maj.installe(n);
  jeu = maj.actuelle();
  await ouvreJeu();
}
async function verifie() {
  prete = await maj.cherche();
  if (!prete)
    return dialog.showMessageBox(fen, {
      message: maj.erreur ? "Mise à jour non vérifiée" : `Vous avez la dernière version (${jeu.n}).`,
      detail: maj.erreur ? "La recherche n'a pas abouti (" + maj.erreur + "). Vérifiez la connexion à internet." : "",
      buttons: ["D'accord"],
    });
  if (await aDeux())
    return dialog.showMessageBox(fen, {
      message: `La version ${prete.n} est prête.`,
      detail: "Elle s'installera à la prochaine ouverture, pour ne pas couper votre partie à deux.",
      buttons: ["D'accord"],
    });
  const { response } = await dialog.showMessageBox(fen, {
    message: `Installer la version ${prete.n} ?`,
    detail: "Votre partie est conservée.",
    buttons: ["Installer", "Plus tard"],
    cancelId: 1,
  });
  if (!response) await passe();
}
const reprendre = () =>
  dialog.showMessageBox(fen, {
    type: "info",
    message: "Reprendre une partie commencée dans Chrome",
    detail:
      "1. Dans Chrome, ouvrez la partie, puis « Enregistrer, ouvrir » et enregistrez-la dans un fichier.\n2. Ici, choisissez « Enregistrer, ouvrir », puis ouvrez ce fichier. Il est dans vos téléchargements.\n\nLa partie de Chrome n'est pas effacée.",
    buttons: ["D'accord"],
  });
function menus() {
  const n = app.name;
  Menu.setApplicationMenu(
    Menu.buildFromTemplate([
      {
        label: n,
        submenu: [
          { role: "about", label: "À propos de " + n },
          { label: "Rechercher une mise à jour…", click: () => verifie() },
          ...(MAC
            ? [
                { type: "separator" },
                { role: "hide", label: "Masquer " + n },
                { role: "hideOthers", label: "Masquer les autres" },
                { role: "unhide", label: "Tout afficher" },
              ]
            : []),
          { type: "separator" },
          { role: "quit", label: "Quitter " + n },
        ],
      },
      {
        label: "Édition",
        submenu: [
          { role: "undo", label: "Annuler" },
          { role: "redo", label: "Rétablir" },
          { type: "separator" },
          { role: "cut", label: "Couper" },
          { role: "copy", label: "Copier" },
          { role: "paste", label: "Coller" },
          { role: "selectAll", label: "Tout sélectionner" },
        ],
      },
      {
        label: "Présentation",
        submenu: [
          { role: "togglefullscreen", label: "Plein écran" },
          { type: "separator" },
          { role: "zoomIn", label: "Agrandir le texte" },
          { role: "zoomOut", label: "Réduire le texte" },
          { role: "resetZoom", label: "Taille normale" },
        ],
      },
      { label: "Aide", role: "help", submenu: [{ label: "Reprendre une partie de Chrome", click: reprendre }] },
    ]),
  );
}
