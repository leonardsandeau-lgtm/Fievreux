/* Plan blanc en application : une fenêtre à part, sans navigateur. Fonctionne sur les principes de « Jouer ensemble » :
   le même lanceur Perl, rangé dans l'application, sert le jeu à cette fenêtre et, à deux, à l'autre ordinateur. */
import{app,BrowserWindow,Menu,dialog,powerSaveBlocker,session,shell}from"electron";
import{spawn}from"node:child_process";import net from"node:net";import fs from"node:fs";import path from"node:path";
const ICI=import.meta.dirname,ADR="http://localhost:8321",jeu=path.join(ICI,"jeu.command");
const libre=p=>new Promise(r=>{const s=net.createServer();s.once("error",()=>r(0));s.listen(p,"0.0.0.0",()=>s.close(()=>r(1)))});
let port=0,perl=null,fen=null,fini=0;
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
function sert(){perl=spawn("/usr/bin/perl",[jeu],{env:{...process.env,PLAN_PORT:String(port),PLAN_MUET:"1"},stdio:"ignore"});
 perl.on("error",e=>panne(e.message));perl.on("exit",()=>{if(!fini)setTimeout(sert,1000)})}
async function lance(){
 if(!port)return panne("Aucun port libre entre 8321 et 8340. Redémarrez le Mac, puis relancez.");
 sert();let ok=false;for(let i=0;i<50&&!(ok=await vu());i++)await new Promise(r=>setTimeout(r,100));
 if(!ok)return panne("Le jeu n'a pas répondu. Relancez l'application.");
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
 W.on("did-finish-load",()=>W.executeJavaScript(`sessionStorage.getItem("plan-a-deux")=="1"||document.querySelector("#scene [data-duo=sort]")?.click()`).catch(()=>{}));
 await fen.loadURL(ADR+"/");await new Promise(r=>setTimeout(r,150));fen.maximize();fen.show()}
const reprendre=()=>dialog.showMessageBox(fen,{type:"info",message:"Reprendre une partie commencée dans Chrome",detail:"1. Dans Chrome, ouvrez la partie, puis « Enregistrer, ouvrir » et enregistrez-la dans un fichier.\n2. Ici, choisissez « Enregistrer, ouvrir », puis ouvrez ce fichier. Il est dans vos téléchargements.\n\nLa partie de Chrome n'est pas effacée.",buttons:["D'accord"]});
function menus(){const n=app.name;Menu.setApplicationMenu(Menu.buildFromTemplate([
 {label:n,submenu:[{role:"about",label:"À propos de "+n},{type:"separator"},{role:"hide",label:"Masquer "+n},{role:"hideOthers",label:"Masquer les autres"},{role:"unhide",label:"Tout afficher"},{type:"separator"},{role:"quit",label:"Quitter "+n}]},
 {label:"Édition",submenu:[{role:"undo",label:"Annuler"},{role:"redo",label:"Rétablir"},{type:"separator"},{role:"cut",label:"Couper"},{role:"copy",label:"Copier"},{role:"paste",label:"Coller"},{role:"selectAll",label:"Tout sélectionner"}]},
 {label:"Présentation",submenu:[{role:"togglefullscreen",label:"Plein écran"},{type:"separator"},{role:"zoomIn",label:"Agrandir le texte"},{role:"zoomOut",label:"Réduire le texte"},{role:"resetZoom",label:"Taille normale"}]},
 {label:"Aide",role:"help",submenu:[{label:"Reprendre une partie de Chrome",click:reprendre}]}]))}
