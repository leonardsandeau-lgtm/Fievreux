/* Plan blanc en application : une fenêtre à part, sans navigateur. Fonctionne sur les principes de « Jouer ensemble » :
   le même lanceur Perl, rangé dans l'application, sert le jeu à cette fenêtre et, à deux, à l'autre ordinateur. */
import{app,BrowserWindow,Menu,dialog,powerSaveBlocker,session,shell}from"electron";
import{spawn}from"node:child_process";import net from"node:net";import fs from"node:fs";import path from"node:path";import*as maj from"./maj.mjs";
const ICI=import.meta.dirname,ADR="http://localhost:8321";
const libre=p=>new Promise(r=>{const s=net.createServer();s.once("error",()=>r(0));s.listen(p,"0.0.0.0",()=>s.close(()=>r(1)))});
let port=0,perl=null,fen=null,fini=0,jeu=null,prete=null;
if(app.requestSingleInstanceLock()){
 for(let p=8321;p<8341&&!port;p++)if(await libre(p))port=p;
 /* les parties sont rangées par adresse : la fenêtre voit toujours 8321, même quand « Jouer ensemble » occupe déjà ce port */
 app.commandLine.appendSwitch("host-resolver-rules",`MAP localhost:8321 127.0.0.1:${port}`);
 app.on("second-instance",()=>{if(fen){fen.restore();fen.focus()}});
 app.on("window-all-closed",()=>app.quit());
 app.on("will-quit",()=>{fini=1;session.defaultSession.flushStorageData();perl?.kill()});
 app.whenReady().then(lance).catch(e=>panne(String(e?.message||e)));
}else app.quit();

function panne(t){if(fini)return;fini=1;dialog.showErrorBox("Plan blanc ne peut pas démarrer",t);app.quit()}
const vu=()=>fetch(`http://127.0.0.1:${port}/version`,{signal:AbortSignal.timeout(2000)}).then(r=>r.ok,()=>false);
function sert(){perl=spawn("/usr/bin/perl",[jeu.f],{env:{...process.env,PLAN_PORT:String(port),PLAN_MUET:"1"},stdio:"ignore"});
 const moi=perl;perl.on("error",e=>panne(e.message));perl.on("exit",()=>{if(!fini&&perl==moi)setTimeout(()=>perl==moi&&sert(),1000)})}
const arrete=()=>new Promise(r=>{const p=perl;perl=null;if(!p||p.exitCode!==null||p.signalCode)return r();p.once("exit",r);p.kill()});
/* lance le jeu choisi et attend sa réponse. Une version qui ne démarre pas est écartée, la précédente reprend */
async function demarre(){for(;;){sert();for(let i=0;i<50;i++){if(await vu())return 1;await new Promise(r=>setTimeout(r,100))}
 await arrete();if(!maj.ecarte(jeu))return 0;jeu=maj.actuelle()}}
async function lance(){
 if(!port)return panne("Aucun port libre entre 8321 et 8340. Redémarrez le Mac, puis relancez.");
 maj.prepare(app.getPath("userData"),ICI);/* la lecture du dossier peut attendre une autorisation de macOS : le jeu s'ouvre sans elle au bout de quatre secondes, le bandeau prendra le relais */
 prete=await Promise.race([maj.cherche(),new Promise(r=>setTimeout(r,4000,null))]);if(prete){maj.installe(prete);prete=null}jeu=maj.actuelle();
 if(!await demarre())return panne("Le jeu n'a pas répondu. Relancez l'application.");
 setInterval(vu,600000);   // sans demande pendant une heure, le lanceur s'arrête : seul, le jeu ne lui demande rien
 powerSaveBlocker.start("prevent-app-suspension");
 menus();const S=session.defaultSession;
 S.setPermissionRequestHandler((_,p,rep)=>rep(["media","fullscreen","pointerLock","clipboard-sanitized-write"].includes(p)));
 S.on("will-download",(_,d)=>{const D=app.getPath("downloads"),{name,ext}=path.parse(d.getFilename());let f=path.join(D,name+ext);for(let i=2;fs.existsSync(f);i++)f=path.join(D,`${name} ${i}${ext}`);d.setSavePath(f)});
 /* « Récupérer notre partie » ouvrirait Chrome, qui ne peut pas écrire ici (PLAN_MUET l'en empêche) : on explique le passage par un fichier */
 S.webRequest.onBeforeRequest({urls:[ADR+"/passage"]},(_,rep)=>{rep({});reprendre()});
 fen=new BrowserWindow({width:1440,height:900,minWidth:1024,minHeight:640,show:false,title:"Plan blanc",backgroundColor:"#152a63",webPreferences:{contextIsolation:true,sandbox:true,nodeIntegration:false,spellcheck:false}});
 fen.on("page-title-updated",e=>e.preventDefault());fen.on("closed",()=>fen=null);
 const W=fen.webContents;W.setWindowOpenHandler(({url})=>{if(/^https?:/.test(url))shell.openExternal(url);return{action:"deny"}});
 W.on("will-navigate",(e,u)=>{if(new URL(u).origin!=ADR)e.preventDefault()});
 /* servi par le lanceur, le jeu s'ouvre sur le jeu à deux : ici on commence par l'accueil, qui propose les deux. Une partie à deux interrompue reprend seule */
 W.on("did-finish-load",()=>W.getURL().startsWith(ADR)&&W.executeJavaScript(`sessionStorage.getItem("plan-a-deux")=="1"||document.querySelector("#scene [data-duo=sort]")?.click()`).catch(()=>{}));
 await fen.loadURL(ADR+"/");await new Promise(r=>setTimeout(r,150));fen.maximize();fen.show();
 setInterval(()=>guette().catch(()=>{}),60000)}

/* ---------- les nouvelles versions : proposées en cours de partie, installées d'office à l'ouverture suivante. Jamais pendant une partie à deux */
const aDeux=()=>fen.webContents.executeJavaScript(`sessionStorage.getItem("plan-a-deux")=="1"`).catch(()=>true);
async function guette(){const n=await maj.cherche();if(!n||!fen||prete?.cle==n.cle)return;if(await aDeux())return;prete=n;
 if(await fen.webContents.executeJavaScript(bandeau(n.n)).catch(()=>false))await passe()}
/* le petit bandeau rend vrai si le joueur accepte, faux s'il préfère attendre */
const bandeau=n=>`new Promise(r=>{document.getElementById("maj")?.remove();const d=document.createElement("div");d.id="maj";d.setAttribute("role","status");d.style.cssText="position:fixed;left:0;bottom:"+((document.getElementById("bas")?.offsetHeight||0)+16)+"px;width:320px;box-sizing:border-box;flex-wrap:wrap;z-index:999;background:#152a63;color:#fff;padding:16px 20px;display:flex;gap:12px;align-items:center;font:600 16px 'Nunito Sans',sans-serif";
 const t=document.createElement("span");t.textContent="La version ${n} est prête. Votre partie est conservée.";d.append(t);for(const[x,v]of[["Installer",true],["À la prochaine ouverture",false]]){const b=document.createElement("button");b.textContent=x;b.style.cssText="min-height:44px;padding:0 16px;border:0;cursor:pointer;font:inherit;"+(v?"background:#f0b91e;color:#262624":"background:transparent;color:#fff;text-decoration:underline");b.onclick=e=>{e.stopPropagation();d.remove();r(v)};d.append(b)}document.body.append(d)})`;
async function passe(){const n=prete;if(!n||!fen||await aDeux())return;prete=null;
 await fen.loadURL("about:blank");session.defaultSession.flushStorageData();await new Promise(r=>setTimeout(r,400));   // en quittant la page, le jeu enregistre
 maj.installe(n);await arrete();jeu=maj.actuelle();if(!await demarre())return panne("Le jeu n'a pas répondu. Relancez l'application.");await fen.loadURL(ADR+"/")}
async function verifie(){prete=await maj.cherche();if(!prete)return dialog.showMessageBox(fen,{message:`Vous avez la dernière version (${jeu.n}).`,detail:maj.erreur?"Le dossier des mises à jour ne s'ouvre pas : "+maj.erreur:"",buttons:["D'accord"]});
 if(await aDeux())return dialog.showMessageBox(fen,{message:`La version ${prete.n} est prête.`,detail:"Elle s'installera à la prochaine ouverture, pour ne pas couper votre partie à deux.",buttons:["D'accord"]});
 const{response}=await dialog.showMessageBox(fen,{message:`Installer la version ${prete.n} ?`,detail:"Votre partie est conservée.",buttons:["Installer","Plus tard"],cancelId:1});if(!response)await passe()}
const reprendre=()=>dialog.showMessageBox(fen,{type:"info",message:"Reprendre une partie commencée dans Chrome",detail:"1. Dans Chrome, ouvrez la partie, puis « Enregistrer, ouvrir » et enregistrez-la dans un fichier.\n2. Ici, choisissez « Enregistrer, ouvrir », puis ouvrez ce fichier. Il est dans vos téléchargements.\n\nLa partie de Chrome n'est pas effacée.",buttons:["D'accord"]});
function menus(){const n=app.name;Menu.setApplicationMenu(Menu.buildFromTemplate([
 {label:n,submenu:[{role:"about",label:"À propos de "+n},{label:"Rechercher une mise à jour…",click:()=>verifie()},{type:"separator"},{role:"hide",label:"Masquer "+n},{role:"hideOthers",label:"Masquer les autres"},{role:"unhide",label:"Tout afficher"},{type:"separator"},{role:"quit",label:"Quitter "+n}]},
 {label:"Édition",submenu:[{role:"undo",label:"Annuler"},{role:"redo",label:"Rétablir"},{type:"separator"},{role:"cut",label:"Couper"},{role:"copy",label:"Copier"},{role:"paste",label:"Coller"},{role:"selectAll",label:"Tout sélectionner"}]},
 {label:"Présentation",submenu:[{role:"togglefullscreen",label:"Plein écran"},{type:"separator"},{role:"zoomIn",label:"Agrandir le texte"},{role:"zoomOut",label:"Réduire le texte"},{role:"resetZoom",label:"Taille normale"}]},
 {label:"Aide",role:"help",submenu:[{label:"Reprendre une partie de Chrome",click:reprendre}]}]))}
