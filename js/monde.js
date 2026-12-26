/* L'île en 3D. Ce fichier lit l'état du moteur et le dessine ; il ne décide de rien. */
import{foule}from"./foule.js";import{listeP as partenaires,dessine as dessinePar,TP}from"./rapport.js";import{mat as matR,rang}from"./rang.js";import{fanions}from"./coop.js";import*as T from"./trois.js";
import{R,B,J,V,V2,BL,GR,FE,VI,OR,RO,CI,CR,MA,PEAU,CHE,rep,ease,mat,lampe,Lot,vide,groupe,clim,SIG,grue,auto,OBM,helicoptere,MOIS}from"./formes.js";
import{style,facade,tour,surToit,entree,pignon,sheds,RIVES,bourg,allure}from"./decor.js";import{interieur}from"./interieur.js";
import{dessineJ,MODJ,HOTES}from"./jardins.js";import{passants,rubans}from"./trafic.js";import{souterrain}from"./sous.js";import{dessine as dessineTer,liste as terrains,T as COTE}from"./terrains.js";import{PK,VOIEA,axe,viens,repars,quaiL,pont as dessinePont2,parc as dessineParc}from"./quais.js";import{places as placesP,demande as demandeP}from"./acces.js";import{N,PONT,SERV,PAT}from"./donnees.js";
import{T as P,places,baties,manque,mois,routeAmb,versPorte,entreeAmb}from"./moteur.js";
const lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),M4=new T.Matrix4,QA=new T.Quaternion,VA=new T.Vector3,SA=new T.Vector3,HAUT=new T.Vector3(0,1,0),col=new T.Color,CO=PONT*P+P/2;
/* le pont, de gauche à droite en arrivant : le trottoir (départs dehors, arrivées dedans), les voitures (sortie, entrée), les ambulances (sortie, entrée).
   Piétons et ambulances ne se croisent donc jamais entre le pont et les urgences */
const VE=-.85,VS=-2.45,AE=2.5,AS=1.05,LARG=3.2,TA=-3.85,TD=-4.95,ABX=-6.2,ABA=11.4,ABD=6.1;
/* l'échelle des gens dehors, et la place tenue par une ambulance dans une file */
const GT=.95,GAPA=3.1,LAL=.42;
/* chacun marche à droite de l'allée ; le milieu reste aux ambulances et aux chariots */
const droite=(c0,c,m)=>{const dx=Math.sign(c%N-c0%N),dz=Math.sign((c/N|0)-(c0/N|0));return[(c%N+.5)*P-dz*m,((c/N|0)+.5)*P+dx*m]};
/* une ambulance garde sa droite dans les virages aussi */
const virage=(c0,c,c1)=>{const a=droite(c0,c,LAL);if(c1==null||c1-c==c-c0)return a;const b=droite(c,c1,LAL);return[a[0]+b[0]-(c1%N+.5)*P,a[1]+b[1]-((c1/N|0)+.5)*P]};
const SI={urg:"salle",med:"med10",ger:"ger8",chir:"garde",bloc:"rea",ima:"irm",lab:"labo",smr:"smr",hdj:"jour",mat:"mat",rea:"cardio",dia:"dial",rh:"repos",ifsi:"fac"};
export const etages=(k,n)=>{const D=SERV[k],f=D.t==3?12:8;return D.lits?Math.max(D.t==3?2:1,Math.ceil(D.lits*n/f)):k=="log"?1:2};
export const hauteur=b=>b.k=="arb"?1.6:etages(b.k,b.niv)+.95;
const hach=(x,z,s=1)=>{const v=Math.sin(x*127.1+z*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};

export function monde(toile,{calme=false,touche,bouge,survol,double}={}){
const W=new T.WebGLRenderer({canvas:toile,antialias:true,powerPreference:"high-performance"});let net=Math.min(devicePixelRatio,2);W.setPixelRatio(net);W.shadowMap.enabled=true;W.shadowMap.type=T.PCFShadowMap;W.shadowMap.autoUpdate=false;
const S=new T.Scene;S.background=new T.Color("#8fc7e6");const C=new T.OrthographicCamera(-1,1,1,-1,.1,1400),CX=new T.Vector3(12*P,1,15*P);C.position.set(CX.x+70,CX.y+62,CX.z+70);
const O=new T.OrbitControls(C,toile);O.target.copy(CX);O.enableDamping=!calme;O.dampingFactor=.14;O.minPolarAngle=.25;O.maxPolarAngle=1.3;O.minZoom=.55;O.maxZoom=6;O.screenSpacePanning=false;O.mouseButtons={LEFT:2,MIDDLE:0,RIGHT:0};O.zoomToCursor=true;
const soleil=new T.DirectionalLight("#fff4de",2.05);soleil.position.set(70,60,12);soleil.target.position.copy(CX);soleil.castShadow=true;soleil.shadow.mapSize.set(2048,2048);Object.assign(soleil.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:180});soleil.shadow.normalBias=.05;soleil.shadow.bias=-.0004;
const ciel=new T.HemisphereLight("#ffffff","#a9b7c9",1.55);S.add(soleil,soleil.target,ciel);const ombres=()=>{W.shadowMap.needsUpdate=true};

/* ---------- mer, île, pont */
const mSol=new T.MeshLambertMaterial({color:"#8ec76f"}),mTr=new T.MeshLambertMaterial({color:"#e3e1da"}),mMer=new T.MeshLambertMaterial({color:"#4b9cc6"}),mBord=new T.MeshLambertMaterial({color:"#a3a098"});
const mer=new T.Mesh(new T.PlaneGeometry(1800,1800),mMer);mer.rotation.x=-Math.PI/2;mer.position.y=-1.3;S.add(mer);
const mEc=new T.MeshBasicMaterial({color:"#a8d6ec"}),ecume=new T.InstancedMesh(new T.PlaneGeometry(1.9,.13).rotateX(-Math.PI/2),mEc,110),ec=[];rep(110,i=>{const a=hach(i,1)*6.28,r=36+hach(i,2)*60;ec.push([CX.x+Math.cos(a)*r,CX.z+Math.sin(a)*r,hach(i,3)*6])});ecume.frustumCulled=false;S.add(ecume);
/* des rochers au pied de l'île, pour que la côte ne soit pas un trait */
const rochers=(q,x0,x1,z0,z1)=>rep(46,i=>{const k=i%4,a=hach(i,11),r=.28+hach(i,12)*.6,x=k<2?x0+a*(x1-x0):k==2?x0-.2:x1+.2,z=k==0?z0-.2:k==1?z1+.2:z0+a*(z1-z0);if(k==1&&(x-CO>-8.4&&x-CO<4.6||A2&&!A2.e&&x>A2.X-2.6&&x<A2.X+6)||k==3&&A2?.e&&z<A2.oz+2.6&&z>A2.oz-6)return;q.geo(new T.SphereGeometry(r,5,4),["#8d8b85","#a3a098","#77756e"][i%3],x,-1.25+hach(i,13)*.3,z,a*6)});
const gIle=groupe(0,0,0,S),gCote=groupe(0,0,0,S);let ileC="";
/* le second pont et le parc de stationnement. gRail : le garde-corps que le parc remplace. Le compte des voitures garées suit celles qui entrent et sortent */
const gP2=groupe(0,0,0,S),gPk=groupe(0,0,0,S),gRail=groupe(0,0,0,S);let A2=null,p2C="",pkC="",garees=-1,parcOn=0;
const visees=E=>{const n=E.acc?.pk?.n||0;return n?Math.max(2,Math.min(n*PK.par-1,Math.round(demandeP(E)/5*(.55+.45*Math.sin(phase*6.28-1.2)))||2)):0};
function quais(E){const z1=(E.ile.z1+1)*P+.5,p=E.acc?.p2,k=E.acc?.pk,n=k?.n||0;const a=p?[p.c,E.ile.x1,p.ok,p.u,p.ok?0:Math.min(2,Math.max(0,Math.floor((E.t-p.t0)/(p.f-p.t0)*3)))]:[],c=a.join();if(c!=p2C){p2C=c;vide(gP2);if(p){const q=new Lot;dessinePont2(q,A2,z1,{...p,et:a.at(-1)});q.fin(gP2);if(p.ok&&p.u=="deux"){const g=groupe(A2.ox,0,A2.oz,gP2),l=new Lot;quaiL(l);l.fin(g);g.rotation.y=A2.e?Math.PI/2:0}}ombres()}
 parcOn=n;if(!n)garees=-1;else if(garees<0)garees=visees(E);const d=[n,garees,k?.f?1:0].join();if(d!=pkC){pkC=d;vide(gPk);if(k){const q=new Lot;dessineParc(q,CO,z1,n,garees,!!k.f);q.fin(gPk)}gRail.visible=!n;ombres()}}
/* les terrains vendus */
const gTer=groupe(0,0,0,S);let terC="";function parcelles(E){const L=terrains(E),K=partenaires(E).filter(p=>p.x!=null),c=L.map(p=>p.id+p.a+p.ok+(p.b||0)).join()+K.map(p=>"k"+p.id+p.ok)+"m"+rang(E)+(E.coop||[]).map(z=>z.k)+E.ile.x1+E.ile.z1;if(c==terC)return;terC=c;vide(gTer);for(const p of L){const q=new Lot,w=COTE*P,g=groupe((p.x+COTE/2)*P,.02,(p.z+COTE/2)*P,gTer);dessineTer(q,p,w);q.fin(g)}for(const p of K){const q=new Lot,w=TP*P,g=groupe((p.x+TP/2)*P,.02,(p.z+TP/2)*P,gTer);dessinePar(q,p,w);q.fin(g)}{const q=new Lot;matR(q,E);fanions(q,E,P);q.fin(groupe((E.ile.x1+1)*P-.35,.02,(E.ile.z1+1)*P-.35,gTer))}ombres()}
function ile(E){A2=E.acc?.p2?axe(E):null;const c=JSON.stringify([E.ile,E.traits,E.acc?.p2?.c]);if(c==ileC)return 0;ileC=c;vide(gIle);const i=E.ile,x0=i.x0*P-.5,x1=(i.x1+1)*P+.5,z0=i.z0*P-.5,z1=(i.z1+1)*P+.5,w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;
 const pl=(h,y,m,e=0)=>{const q=new T.Mesh(new T.BoxGeometry(w+e,h,d+e),m);q.position.set(cx,y,cz);q.receiveShadow=true;gIle.add(q)};pl(1.7,-1,mBord);pl(.3,-.15,mSol,-.5);
 const q=new Lot,bitte=(x,z)=>q.cy(.13,.5,"#44443f",x,-.1,z);for(let x=x0+1;x<x1;x+=1.8){if((x-CO<-6||x-CO>3.9)&&!(A2&&!A2.e&&Math.abs(x-A2.X)<2.2))bitte(x,z1-.18);bitte(x,z0+.18)}for(let z=z0+1;z<z1;z+=1.8){bitte(x0+.18,z);if(!(A2?.e&&Math.abs(z-A2.oz)<2.2))bitte(x1-.18,z)}(E.traits||[]).forEach((k,n)=>RIVES[k]?.(q,n?x1+11:x0-9,n?z0+4:z1-9));rochers(q,x0,x1,z0,z1);q.fin(gIle);
 CX.set(cx,1,cz);const D=Math.max(w,d)*.78;Object.assign(soleil.shadow.camera,{left:-D,right:D,top:D,bottom:-D});soleil.shadow.camera.updateProjectionMatrix();soleil.target.position.set(cx,0,cz);soleil.position.set(cx+45,58,cz-14);ombres();return 1}
{const q=new Lot,z1=22*P+.5,m=z1+18.5;bourg(q,CO,z1+36);q.bo(LARG*2,.2,37,"#77787c",CO,-.24,m).bo(3.05,.02,37,"#5b7fa8",CO+1.68,-.045,m).bo(.12,.12,37,"#efece3",CO+.08,-.1,m);
 rep(14,i=>q.bo(.1,.02,1.3,BL,CO+(VE+VS)/2,-.04,z1+4+i*2.4).bo(.08,.02,.7,BL,CO+(AE+AS)/2,-.03,z1+3+i*2.4));for(const x of[AE,AS])for(const z of[8,20,32])q.bo(.26,.02,1,BL,CO+x,-.03,z1+z).bo(.8,.02,.3,BL,CO+x,-.03,z1+z);rep(5,i=>q.bo(.34,.02,1.3,BL,CO-2.9+i*.66,-.025,z1+1.6));
 q.bo(2.3,.3,37,"#c9c7bf",CO-4.4,-.26,m).bo(.12,.31,37,"#efece3",CO-3.25,-.26,m).bo(.14,.02,37,J,CO+TA,.045,m).bo(.14,.02,37,CI,CO+TD,.045,m);
 const parapet=(x,a,l,s)=>{q.bo(.18,.66,l,"#d2d1cc",CO+x,-.26,z1+a+l/2);rep(Math.floor(l/6)+1,i=>q.cy(.05,2.3,FE,CO+x,.4,z1+a+1+i*6,.04,6).bo(.5,.09,.24,FE,CO+x+s*.2,2.66,z1+a+1+i*6).bl(.13,"#fff1c4",CO+x+s*.36,2.6,z1+a+1+i*6,8,1))};parapet(3.36,0,37,-1);parapet(-5.62,0,3.2,1);parapet(-5.62,22.6,14.4,1);{const g=new Lot;g.bo(.18,.66,8.4,"#d2d1cc",CO-5.62,-.26,z1+18.4).cy(.05,2.3,FE,CO-5.62,.4,z1+15.2,.04,6).bo(.5,.09,.24,FE,CO-5.42,2.66,z1+15.2).bl(.13,"#fff1c4",CO-5.26,2.6,z1+15.2,8,1);g.fin(gRail)}
 /* le quai des bus : on descend sous l'abri jaune, on remonte sous l'abri bleu */
 q.bo(1.7,.3,11,"#c9c7bf",CO-6.4,-.26,z1+8.7).bo(.18,.66,11,"#d2d1cc",CO-7.25,-.26,z1+8.7);for(const z of[3.2,14.2])q.bo(1.7,.66,.18,"#d2d1cc",CO-6.4,-.26,z1+z);
 for(const[z,c]of[[ABA-.5,J],[ABD-.5,CI]]){q.bo(.08,1.75,3.4,"#8fb6cf",CO-7.05,.04,z1+z).bo(1.5,.12,3.9,c,CO-6.45,1.82,z1+z).bo(.35,.1,2.4,"#c98d63",CO-6.8,.42,z1+z);for(const e of[-1.6,1.6])q.bo(.1,1.8,.1,FE,CO-7.05,.04,z1+z+e)}
 rep(5,i=>q.bo(10,1.4,1.1,"#8d8b85",CO-1.2,-1.66,z1+4+i*7));
 for(const[x,z,r]of[[-20,2,3],[-14,66,2.4],[78,62,2.8],[34,-16,2.2],[64,-6,1.8]])q.cy(r,.9,"#a3a098",x,-1.7,z,r*.8,9).cy(r*.8,.25,"#7fb56a",x,-.8,z,r*.7,9).cy(.18,1.2,MA,x,-.6,z).bl(.95,V,x,1.1,z,10).bl(.6,V2,x+.4,1.7,z+.3,9);
 q.cy(2.6,1.6,"#7d7a72",-3,-1.6,2,1.9,9);rep(5,i=>q.cy(1.1-i*.1,1.6,i%2?BL:R,-3,-.1+i*1.6,2,1-i*.1,18));q.cy(1.05,.16,"#44443f",-3,7.9,2).cy(.55,.9,"#fff1c4",-3,8.05,2,.55,14,1).cy(.85,.75,R,-3,8.95,2,.02,14);q.fin(gCote)}

/* ---------- allées, arbres et objets du mois */
const allees=new T.InstancedMesh(new T.BoxGeometry(P,.07,P),mTr,N*N),joint=new T.InstancedMesh(new T.BoxGeometry(P*.94,.02,P*.94),new T.MeshLambertMaterial({color:BL,transparent:true,opacity:.28}),N*N);for(const m of[allees,joint]){m.frustumCulled=false;m.receiveShadow=true;S.add(m)}
const tronc=new T.InstancedMesh(new T.CylinderGeometry(.1,.14,1,7).translate(0,.5,0),new T.MeshLambertMaterial({color:MA}),260),houppe=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshLambertMaterial({color:BL}),780);for(const m of[tronc,houppe]){m.frustumCulled=false;m.castShadow=m.receiveShadow=true;S.add(m)}
const sapin=new T.InstancedMesh(new T.ConeGeometry(1,1,8).translate(0,.5,0),new T.MeshLambertMaterial({color:BL}),260);sapin.frustumCulled=false;sapin.castShadow=true;S.add(sapin);const gVert=groupe(0,0,0,S);
const gMois=groupe(0,0,0,S);let solC="",m0=-1;
const TEINTE={amb:"#5b7fa8",pat:"#a9b8dc",soi:"#a5d8c6",pub:"#e0a9d1",logi:"#f3d488"};
/* les lignes au sol, comme dans les couloirs : jaune pour entrer aux urgences, bleue pour en sortir. Deux portes, côte à côte */
const mur=(b,c)=>{const x=c%N,z=c/N|0,t=SERV[b.k].t;return x<b.x?[1,0]:x>=b.x+t?[-1,0]:z<b.z?[0,1]:[0,-1]};
const auPied=E=>[1,2].every(i=>E.g[E.ile.z1*N+PONT-i]===1);
function lignes(E,q){const u=E.bats.find(b=>b.k=="urg");if(!u||!u.ok)return;const L=versPorte(E,u);if(L.length<2)return;const zp=(E.ile.z1+1)*P,n=mur(u,L.at(-1)),pied=auPied(E),trait=(A,c)=>{for(let i=1;i<A.length;i++){const[a,b]=[A[i-1],A[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>.01)q.bo(.14,.02,l+.14,c,(a[0]+b[0])/2,.05,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],b[1]-a[1]))}},coude=(A,B)=>Math.abs(n[0])>0?[B[0],A[1]]:[A[0],B[1]];
 for(const[s,c,X]of[[1,J,TA],[-1,CI,TD]]){const A=[];if(pied)A.push([CO+X,zp+.5],[CO+X,zp-P/2+s*.62],[CO+s*.93,zp-P/2+s*.62]);else A.push([CO+s*.93,zp-.2]);
  /* un angle de l'allée devient un angle droit de la ligne */
  for(let i=1;i<L.length;i++){const p=L[i-1],k=L[i],dx=Math.sign(k%N-p%N),dz=Math.sign((k/N|0)-(p/N|0)),g=L[i+1],ex=g?Math.sign(g%N-k%N):0,ez=g?Math.sign((g/N|0)-(k/N|0)):0,o=.93*s;A.push([(k%N+.5)*P-(dz||ez)*o*(dz?1:ez?1:0),((k/N|0)+.5)*P+(dx||ex)*o*(dx?1:ex?1:0)])}
  /* la porte */const f=A.at(-1),k=L.at(-1),cx=(k%N+.5)*P,cz=((k/N|0)+.5)*P,h=P/2+.3,t=n[0]?[0,s*(L.at(-2)-k==N||L.at(-2)-k==-N?1:1)*(n[0]*1)]:[s*-n[1],0],w=[cx+n[0]*h+t[0]*.62,cz+n[1]*h+t[1]*.62];
  A[A.length-1]=n[0]?[f[0],w[1]]:[w[0],f[1]];A.push(w);trait(A,c);q.bo(n[0]?.8:1.05,.1,n[0]?1.05:.8,c,w[0]-n[0]*.3,1.25,w[1]-n[1]*.3).bo(n[0]?.08:.8,1.05,n[0]?.8:.08,"#17264f",w[0]+n[0]*.04,.05,w[1]+n[1]*.04).bo(n[0]?.05:.6,.9,n[0]?.6:.05,"#ffe08a",w[0],.05,w[1])}}
function sol(E){const m=mois(E),c=E.g.map(v=>v==1?1:v<0?2:v==5?3:0).join("")+m+ileC+JSON.stringify(E.vr||0)+(E.bats.find(b=>b.k=="urg")?.id||0);if(c==solC)return;solC=c;const z=MOIS[m];let n=0,a=0,h=0;
 const met=(M,n,x,y,z,a,b,c2)=>{M4.makeScale(a,b??a,c2??a).setPosition(x,y,z);M.setMatrixAt(n,M4)},neige=m==0||m==11;let s0=0;
 /* cinq essences : rond, élancé, sapin, buisson, bouquet de troncs. Les sapins restent verts en hiver */
 const arbre=(x,y,s,i,q=hach(i,17)*10|0)=>{if(a>=250||s0>=250)return;if(q==1||q==2){met(tronc,a++,x,-.02,y,s*.9,s*.6);for(const[Y,r,h1]of[[.45,.72,1.1],[1.05,.55,.95],[1.6,.36,.8]]){met(sapin,s0,x,Y*s,y,r*s,h1*s);sapin.setColorAt(s0++,col.set(neige&&Y>.5?"#eef3f7":Y>1?"#2b7a60":"#1b6147"))}return}
  if(q==3){[[0,0,.34],[.4,.12,.26],[-.32,.2,.28]].forEach(([X,Z,r],k)=>{met(houppe,h,x+X*s,.2*s,y+Z*s,r*s);houppe.setColorAt(h++,col.set(neige?BL:z.ar[1][k%z.ar[1].length]))});return}
  if(q==4){met(tronc,a++,x,-.02,y,s*.8,s*.9);met(houppe,h,x,1.75*s,y,.42*s,1.25*s);houppe.setColorAt(h++,col.set(z.nu?"#7d6d5f":z.ar[0]));return}
  const T1=q==5?[[-.2,.9],[.22,1.1]]:[[0,z.nu?1.6:1]];for(const[X,H]of T1)met(tronc,a++,x+X*s,-.02,y,s*(q==5?.7:1),s*H);const F=z.nu?[[0,1.7,0,.5],[.24,2.05,.12,.3],[-.2,2.1,.1,.26]]:q==5?[[-.35,1.3,0,.52],[.38,1.55,.1,.58]]:[[0,1.45,0,.72],[.36,1.8,.2,.5],[-.28,1.95,.14,.42]];F.forEach(([X,Y,Z,r],k)=>{met(houppe,h,x+X*s,Y*s,y+Z*s,r*s);houppe.setColorAt(h++,col.set(z.nu?(k?"#8f7f70":"#7d6d5f"):k?z.ar[1][(i+k)%z.ar[1].length]:z.ar[0]))})};
 vide(gVert);const vq=new Lot,PR=[z.so,"#ffffff"];let lp=0;
 for(let y=E.ile.z0;y<=E.ile.z1;y++)for(let x=E.ile.x0;x<=E.ile.x1;x++){const i=y*N+x,v=E.g[i];if(v==1){M4.makeTranslation((x+.5)*P,.0,(y+.5)*P);allees.setMatrixAt(n,M4);{const k=E.vr?.[i];allees.setColorAt(n,col.set(k?TEINTE[k]:"#ffffff"));if(k=="amb"&&(x+y)%2)vq.bo(.24,.02,.9,BL,(x+.5)*P,.05,(y+.5)*P).bo(.9,.02,.24,BL,(x+.5)*P,.05,(y+.5)*P)}M4.makeTranslation((x+.5)*P,.036,(y+.5)*P);joint.setMatrixAt(n++,M4)}else if(v==0){const bord=x==E.ile.x0||x==E.ile.x1||y==E.ile.z0||y==E.ile.z1,r=hach(x,y);if(r<(bord?.5:.1))arbre((x+.3+hach(x,y,2)*.4)*P,(y+.3+hach(x,y,3)*.4)*P,.75+r*.8,i)}
  /* l'herbe a ses taches, ses fleurs, et les allées leurs lampadaires */
  if(v==0){const r=hach(x,y,5),X=(x+.5)*P,Y=(y+.5)*P;if(r<.3)vq.geo(new T.CylinderGeometry(.7+r*2,.7+r*2,.03,9),col.set(z.so).multiplyScalar(r<.15?.93:1.05).getStyle(),X+r,.012,Y-r);else if(r>.93&&!z.nu&&!neige)rep(6,k=>vq.bl(.1,[R,J,RO,BL,VI][(i+k)%5],X+Math.cos(k*2.4)*.5,.12,Y+Math.sin(k*2.4)*.5,6));if(lp<34&&(x+y*2)%4==0){const s=[[1,0],[-1,0],[0,1],[0,-1]].find(([dx,dy])=>E.g[(y+dy)*N+x+dx]==1&&x+dx>=0&&x+dx<N);if(s){lp++;const lx=X+s[0]*.92,lz=Y+s[1]*.92;vq.cy(.05,1.9,FE,lx,0,lz,.04,6).bo(.34,.1,.34,FE,lx,1.98,lz).bl(.15,"#fff1c4",lx,1.88,lz,8,1)}}}}
 lignes(E,vq);vq.fin(gVert);if(allees.instanceColor)allees.instanceColor.needsUpdate=true;sapin.count=s0;sapin.instanceMatrix.needsUpdate=true;if(sapin.instanceColor)sapin.instanceColor.needsUpdate=true;
 allees.count=joint.count=n;tronc.count=a;houppe.count=h;for(const q of[allees,joint,tronc,houppe]){q.instanceMatrix.needsUpdate=true}if(houppe.instanceColor)houppe.instanceColor.needsUpdate=true;
 if(m!=m0){m0=m;cJ.ciel.set(z.ci);cJ.mer.set(z.me);mSol.color.set(z.so);mTr.color.set(z.tr);meteo(m);nvD=-1}
 vide(gMois);let k=0;for(const[dx,dz]of[[-4,-1],[4,-2]]){const x=PONT+dx,y=E.ile.z1+dz+1;if(E.g[y*N+x]===0){const g=groupe((x+.5)*P,.02,(y+.5)*P,gMois),q=new Lot;g.scale.setScalar(.8);g.rotation.y=k++*1.2;OBM[m](q);q.fin(g)}}ombres()}

/* ---------- les bâtiments : une fenêtre par lit */
const bVit=new T.BoxGeometry(.72,.62,.05),mVit=new T.MeshBasicMaterial({color:BL}),VIT={o:new T.Color("#ffc93c"),l:new T.Color("#ffffff"),x:new T.Color("#3b4252"),d:new T.Color("#7d93ad")},BAT=new Map,CIB=[];
const mCache=new T.MeshBasicMaterial({visible:false});
function coque(b,o,m){const D=SERV[b.k],w=D.t*P-.7,h=w/2,ne=m==0||m==11,c=D.c,f=new Lot;vide(o.g);o.vit=null;o.grue=null;
 if(b.k=="arb"){dessineJ(f,MODJ(b),m,MOIS[m]);f.fin(o.g);o.g.rotation.y=(b.rot||0)*Math.PI/2;return}
 f.bo(D.t*P-.1,.07,D.t*P-.1,"#e9e6dd",0,-.01,0);
 const chant=(H0,F,av)=>{const H=.4+F*av;if(!H0){rep(Math.ceil(F*av)||1,e=>{rep(3,a=>rep(3,q=>f.bo(.24,.95,.24,"#8d8b85",(a-1)*(w*.42),.06+e,(q-1)*(w*.42))));if(e<F*av-.2)f.bo(w-.1,.12,w-.1,"#c9c7bf",0,.95+e,0)});f.bo(w,.1,w,"#a5a39b",0,.05,0)}else{const p=Math.max(.2,F*av);rep(3,a=>rep(3,q=>f.bo(.24,p,.24,"#8d8b85",(a-1)*(w*.42),H0,(q-1)*(w*.42))));f.bo(w-.2,.12,w-.2,"#c9c7bf",0,H0+p,0)}
  rep(D.t*2+1,k=>f.bo(.07,H0+H+1,.07,J,-h+k*w/(D.t*2),.05,h+.28));rep(Math.ceil((H0+H)/1.4),k=>f.bo(w,.05,.45,"#c98d63",0,.8+k*1.4,h+.3))};
 const av=o.av;
 if(!b.ok){chant(0,etages(b.k,1),av);f.fin(o.g);o.grue=grue(etages(b.k,1)+3);o.grue.position.set(h-.1,0,-h+.1);o.g.add(o.grue);return}
 const et=etages(b.k,b.niv),H=et+.95,nf=D.t==3?6:4,y=H+.1,st=style(b),ret=st.retrait&&D.t==3&&et>=3;o.H=H;
 /* le dernier niveau peut être en retrait, avec une terrasse */
 const haut=e=>ret&&e==et-1?[w-1.1,h-.55]:[w,h],pose=(k,e,i)=>{const[L,d0]=haut(e),ry=k*Math.PI/2,co=Math.cos(ry),si=Math.sin(ry),pas=(L-.5)/nf,a=-L/2+.25+pas*(i+.5);return(da,d)=>{const A=a+da*pas,G=d0+d;return[A*co+G*si,-A*si+G*co,ry,L/w]}};
 const usé=o.use,mur=usé?col.set(st.mur).multiplyScalar(.8).getStyle():st.mur;
 if(ret){f.bo(w,H-.98,w,mur,0,.02,0).bo(w-1.1,1,w-1.1,mur,0,H-.98,0).bo(w,.06,w,"#c9b28f",0,H-.97,0);rep(10,i=>{const a=-h+.4+i*(w-.8)/9;f.bl(.17,[V,V2][i%2],a,H-.78,h-.25,6).bl(.17,[V2,V][i%2],h-.25,H-.78,a,6)})}else f.bo(w,H,w,mur,0,.02,0);
 rep(4,k=>{const ry=k*Math.PI/2,co=Math.cos(ry),si=Math.sin(ry);if(k)rep(D.t+1,i=>{const a=-w/2+.8+i*(w-1.6)/D.t,d=h+.01;f.bo(.9,.5,.04,"#6f8bb5",a*co+d*si,.17,-a*si+d*co,ry)});rep(et,e=>rep(nf,i=>{const[X,Z,,l]=pose(k,e,i)(0,.005);f.bo(.84*l,.76,.03,"#8d8b85",X,.94+e,Z,ry)}))});
 if(usé)rep(9,i=>{const k=i%4,ry=k*Math.PI/2,a=-h+.5+hach(b.id,i)*(w-1);f.bo(.12,.8+hach(i,b.id)*1.1,.02,"#77756e",a*Math.cos(ry)+(h+.02)*Math.sin(ry),.6+hach(i,3)*(H-2),-a*Math.sin(ry)+(h+.02)*Math.cos(ry),ry)});
 facade(f,b,st,{et,nf,w,h,c,pose,haut});
 f.bo(D.t,.72,.08,"#17264f",0,.05,h).bo(D.t*.42,.64,.05,"#ffe08a",-D.t*.22,.05,h+.05,0,1).bo(D.t*.42,.64,.05,"#ffe08a",D.t*.22,.05,h+.05,0,1);if(b.k!="urg"&&b.k!="ifsi")f.bo(D.t*1.15,.1,.95,c,0,.8,h+.42);entree(f,b,h,D,c);
 const[wt,ht]=haut(et-1),gable=b.k=="rh",atelier=b.k=="log";
 if(!gable&&!atelier)for(const[a,d,p,q]of[[0,-ht,wt+.2,.2],[0,ht,wt+.2,.2],[-ht,0,.2,wt+.2],[ht,0,.2,wt+.2]])f.bo(p,.28,q,CR,a,H,d);
 o.toit=new T.Mesh(gable?pignon(w+.5,1.7,w+.4):atelier?sheds(w,1.05,w):new T.BoxGeometry(wt-.3,.08,wt-.3),o.mT);o.toit.position.y=gable||atelier?H:H+.05;o.toit.receiveShadow=o.toit.castShadow=true;o.g.add(o.toit);if(ne&&!gable&&!atelier)f.bo(wt-.4,.05,wt*.3,BL,0,y-.01,-wt*.3);
 if(b.ch){chant(H,1.6,av);o.grue=grue(H+4);o.grue.position.set(h+.3,0,-h-.1);o.g.add(o.grue)}
 else{if(gable)f.bo(.5,1.6,.5,"#b5532f",.9,H+.5,-.8).bo(.62,.12,.62,CR,.9,H+2.1,-.8);else if(atelier)rep(3,i=>f.bo(.7,.6,.7,[MA,"#c98d63",J][i],-1.2+i*1.1,0,h+.45));else if(b.k=="dim")rep(4,i=>f.bo(2.4,.32,1.7,[B,BL,J,R][i],0,y+i*.34,0,i*.13));else SIG[SI[b.k]]?.(f,y+.05,H);
  if(!gable&&!atelier)tour(f,st,h,H,c);if(D.t==3){clim(f,-ht+1.1,y,-ht+1);surToit(f,b,ht,y,b.st??b.id,m);if(b.k=="med")f.cy(.05,1.8,"#55554f",.4,y,-ht+.7).bl(.11,R,.4,y+1.8,-ht+.7,8,1)}}
 if(m==11)rep(4,k=>{const ry=k*Math.PI/2;rep(D.t*3,i=>{const a=-h+.3+i*(w-.6)/(D.t*3-1);f.bl(.09,[J,R,BL,V2][(i+k)%4],a*Math.cos(ry)+(h+.12)*Math.sin(ry),(ret?H-1:H)-.05,-a*Math.sin(ry)+(h+.12)*Math.cos(ry),6,1)})});
 f.fin(o.g);
 const v=new T.InstancedMesh(bVit.clone(),mVit,et*nf*4);v.frustumCulled=false;let i=0;rep(4,k=>rep(et,e=>rep(nf,j=>{const[X,Z,ry,l]=pose(k,e,j)(0,.04);M4.compose(VA.set(X,1.32+e,Z),QA.setFromAxisAngle(HAUT,ry),SA.set(l,1,1));v.setMatrixAt(i,M4);v.setColorAt(i++,VIT.d)})));
 v.userData={et,nf,n:et*nf*2};o.vit=v;o.g.add(v);o.fen=""}
/* même numéro de lit sur deux façades opposées : de partout on les voit tous */
function fenetres(E,b,o){const v=o.vit;if(!v)return;const n=baties(b),pl=places(E,b),c=[n,pl,b.occ,nv>.5].join();if(c==o.fen)return;o.fen=c;const{et,nf}=v.userData;let i=0;rep(4,k=>rep(et,e=>rep(nf,j=>{const q=e*nf*2+(k%2)*nf+j,s=!n?"d":q>=n?"d":q<b.occ?"o":q<pl?"l":"x";col.copy(VIT[s]);if(s=="d"&&nv>.5)col.set("#26345c");else if(s=="x"&&nv>.5)col.set("#161d2e");else if(s=="l"&&nv>.5)col.set("#a9c1ea");v.setColorAt(i++,col)})));v.instanceColor.needsUpdate=true}
function batiments(E,vue){const m=mois(E),vus=new Set;for(const b of E.bats){vus.add(b.id);let o=BAT.get(b.id);const t=SERV[b.k].t;if(!o){o={g:groupe((b.x+t/2)*P,.04,(b.z+t/2)*P,S),mT:new T.MeshLambertMaterial({color:SERV[b.k].c}),H:2,c:"",ci:new T.Mesh(new T.BoxGeometry(t*P-.4,1,t*P-.4),mCache),nait:der};o.ci.userData.b=b.id;S.add(o.ci);CIB.push(o.ci);BAT.set(b.id,o)}
  o.av=b.ch?Math.max(.05,Math.floor((E.t-b.ch.d)/(b.ch.f-b.ch.d)*8)/8):1;const c=[b.niv,b.ok,b.ch?o.av:"",b.k=="arb"?m+MODJ(b)+(b.rot||0):m==11?2:m?0:1,b.st,o.use=(E.et??100)<62&&b.ok?1:0].join();if(c!=o.c){const av=o.c;o.c=c;coque(b,o,m);if(av&&b.ok&&!b.ch)o.fete=der;ombres();o.H=b.ok?o.H:etages(b.k,1)*o.av+1;const h=(b.k=="arb"?1.5:o.H)+.8;o.ci.scale.y=h;o.ci.position.set((b.x+t/2)*P,h/2,(b.z+t/2)*P)}
  if(b.ok)fenetres(E,b,o);o.mT.color.set(vue?.(b)||SERV[b.k].c)}
 for(const[id,o]of BAT)if(!vus.has(id)){vide(o.g);S.remove(o.g,o.ci);CIB.splice(CIB.indexOf(o.ci),1);BAT.delete(id);ombres()}}

/* ---------- les gens : corps, tête, cheveux et accessoires, chacun à sa couleur */
const NP=700,lotG=f=>{const q=new Lot;f(q);return T.mergeGeometries(q.a)};
const corps=lotG(q=>q.bo(.14,.3,.16,"#4b5264",-.09,0,0).bo(.14,.3,.16,"#4b5264",.09,0,0).cy(.25,.48,BL,0,.28,0,.17,8).bo(.08,.36,.11,BL,-.26,.34,0).bo(.08,.36,.11,BL,.26,.34,0)),robe=lotG(q=>q.cy(.33,.62,BL,0,.14,0,.15,9).bo(.1,.16,.12,"#4b5264",-.09,0,0).bo(.1,.16,.12,"#4b5264",.09,0,0).bo(.08,.34,.11,BL,-.24,.36,0).bo(.08,.34,.11,BL,.24,.36,0));
const tete=lotG(q=>q.bl(.19,BL,0,.95,0,8)),chC=lotG(q=>q.geo(new T.SphereGeometry(.205,8,5,0,6.3,0,1.45),BL,0,.97,-.015)),chL=lotG(q=>q.geo(new T.SphereGeometry(.21,8,5,0,6.3,0,1.5),BL,0,.97,-.02).bo(.34,.34,.12,BL,0,.68,-.13));
const canne=lotG(q=>q.bo(.04,.62,.04,MA,.34,0,.12).bo(.04,.04,.16,MA,.34,.6,.08)),parap=lotG(q=>q.cy(.03,.75,FE,.2,.7,.05,.03,5).cy(.62,.28,BL,.2,1.4,.05,.02,8));
const lit3=lotG(q=>{q.bo(.5,.09,1.2,"#9c9b95",0,.42,0).bo(.48,.12,1.15,BL,0,.51,0).bo(.5,.13,.68,CI,0,.6,.2).bl(.16,PEAU[1],0,.72,-.4,8);for(const a of[-.2,.2])for(const b of[-.45,.45])q.bo(.06,.42,.06,"#55554f",a,0,b)});
const inst=(g,n)=>{const m=new T.InstancedMesh(g,mat,n);m.frustumCulled=false;m.setColorAt(0,col.set(BL));m.count=0;S.add(m);return m},FO={b:inst(corps,NP),r:inst(robe,NP),t:inst(tete,NP),c:inst(chC,NP),l:inst(chL,NP),k:inst(canne,200),p:inst(parap,400),q:inst(lotG(q=>{q.cy(.02,.3,V,.28,.55,.2,.09,6);rep(5,i=>q.bl(.075,BL,.28+Math.cos(i*1.26)*.09,.88,.2+Math.sin(i*1.26)*.09,5))}),60),dc:inst(lotG(q=>q.bo(.5,.13,.74,BL,0,.02,.18).bo(.3,.1,.5,BL,0,.12,.1)),40),dt:inst(lotG(q=>q.bl(.15,BL,0,.13,-.38,8)),40),dh:inst(lotG(q=>q.geo(new T.SphereGeometry(.165,8,5,0,6.3,0,1.5),BL,0,.13,-.4,0,-1.2)),40),dm:inst(lotG(q=>q.geo(new T.ConeGeometry(.16,.34,4),BL,0,0,0,0,3.14)),40)},cF={},imL=new T.InstancedMesh(lit3,mat,300);imL.frustumCulled=false;S.add(imL);
/* le chariot de la logistique, et le robot qui passe dessous */
const CHA=new T.InstancedMesh(lotG(q=>{q.bo(.72,.62,1.05,BL,0,.24,0).bo(.76,.07,1.1,"#e9e8e4",0,.86,0).bo(.62,.05,.05,"#9c9b95",0,.98,-.56).bo(.05,.3,.05,"#9c9b95",-.3,.72,-.56).bo(.05,.3,.05,"#9c9b95",.3,.72,-.56);for(const a of[-.28,.28])for(const b of[-.4,.4])q.bl(.1,FE,a,.1,b,6)}),mat,120),TOR=new T.InstancedMesh(lotG(q=>q.bo(.8,.2,1.25,OR,0,.04,0).bl(.09,BL,-.22,.16,.62,6).bl(.09,BL,.22,.16,.62,6)),mat,60);for(const o of[CHA,TOR]){o.frustumCulled=false;o.count=0;S.add(o)}let nC=0,nT=0,cache=0;/* sous les rubans, les passants s'effacent : seuls restent les flux */
const OMB=new T.InstancedMesh(new T.CircleGeometry(.3,10).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:"#1a2233",transparent:true,opacity:.2,depthWrite:false}),NP+300);OMB.frustumCulled=false;S.add(OMB);let nL=0,nO=0,pluie=0;
const pousse=(k,c)=>{const m=FO[k],n=cF[k]??0;if(n>=m.instanceMatrix.count)return;m.setMatrixAt(n,M4);m.setColorAt(n,col.set(c));cF[k]=n+1};
const SOIN={h:1,t:PEAU[1],c:"#3a2418",v:BL};
/* a : l'allure. s : le pas. g : la taille */
const qui=(x,z,r,a,s=0,g=GT,dort,bq)=>{if(nO>=NP||cache&&z<cache)return;const e=g*a.h;M4.compose(VA.set(x,.05+s,z),QA.setFromAxisAngle(HAUT,r),SA.set(e,e,e));pousse(a.robe?"r":"b",a.v);pousse("t",a.t);pousse(a.long?"l":"c",a.c);if(a.canne)pousse("k",BL);if(bq)pousse("q",[R,J,RO,BL][a.v.charCodeAt(2)%4]);if(pluie&&!dort&&a.l>.35)pousse("p",a.v==BL?B:a.v);M4.makeScale(e,1,e).setPosition(x+.07,.062,z+.07);OMB.setMatrixAt(nO++,M4)};
const porteur=(x,z,r,t,id=0)=>{if(nL>=300||cache&&z<cache)return;M4.compose(VA.set(x,.05,z),QA.setFromAxisAngle(HAUT,r),SA.set(GT,GT,GT));imL.setMatrixAt(nL++,M4);qui(x-Math.sin(r)*.86,z-Math.cos(r)*.86,r,{...allure(id*3+1),v:id%2?BL:"#8fd0c4",canne:0},Math.abs(Math.sin(t*6))*.05)};
/* chacun marche à son pas, quelle que soit la vitesse du temps : l'image suit le trajet réel, avec du retard s'il le faut */
/* un objet posé à un endroit, tourné : les patients couchés de l'intérieur */
const poseEn=(k,c,x,y,z,r)=>{M4.compose(VA.set(x,y,z),QA.setFromAxisAngle(HAUT,r),SA.set(1,1,1));pousse(k,c)};const INT=interieur(S,{pousse:poseEn,qui:(x,z,r,a,s,g=1.25,...q)=>qui(x,z,r,a,s,g,...q),M4,mat});
/* la marche suit la vitesse du jeu, sans aller jusqu'au flou ; pendant la tempête, le pont est vide */
/* tous ceux que l'on peut cliquer à cette image : [x, z, ce que c'est] */
let CLIC=[];const EC=foule(),clic=(x,z,q)=>{CLIC.push([x,z,q])};
const PM=new Map,PAS=4.4,ALLURE=v=>v>4?4.5:v>2?2.4:1;let ferme=0,pas=1;let suivi=0;
/* les deux voies du pont : personne ne double, chacun garde ses distances */
const VL=[[],[]],GAP=3.7;
const avance=(L,m,s,d)=>{for(const o of L)if(o!=m){const e=(o.z-m.z)*s;if(e>0||(e==0&&L.indexOf(o)<L.indexOf(m)))d=Math.min(d,Math.max(0,e-GAP))}return d};
/* les ambulances qui amènent quelqu'un. e : 0 à l'aller, 1 au déchargement, 2 au retour. Une par patient, et jamais plus de trois à l'aller */
const VEH=[],MAXV=3;
/* personne ne double : on s'arrête derrière celle qui précède, dans le même sens */
const derriere=(v,d)=>{const s=Math.sin(v.v),c=Math.cos(v.v);for(const o of VEH){if(o==v||(o.e==2)!=(v.e==2))continue;const x=o.x-v.x,z=o.z-v.z,f=x*s+z*c,l=Math.abs(x*c-z*s);if(l<.7&&(f>0||f==0&&VEH.indexOf(o)<VEH.indexOf(v)))d=Math.min(d,Math.max(0,f-GAPA))}return d};
const lance=(E,id,zp)=>{const R=routeAmb(E);if(!R)return 0;const b=R.b2&&A2?1:0,ax=b?A2.X+VOIEA:CO+AE,L=VEH.filter(v=>v.e<2&&v.b==b),C=R.L,f=b?viens(A2):[[ax,zp+1.2]];if(!b&&C[0]%N==PONT)f.push([CO+LAL,zp+.7]);C.forEach((c,i)=>f.push(virage(i?C[i-1]:c+(b&&A2.e?1:N),c,C[i+1])));VEH.push({id,b,x:ax,z:Math.max(zp+24,...L.map(o=>o.z+GAPA)),r:Math.PI,v:Math.PI,e:0,w:.8,f,tr:C,fin:id?0:1});return 1};
function ambulances(E,d,t,zp){const P0=new Map;for(const p of E.pats)P0.set(p.id,p);
 for(let i=VEH.length;i--;){const v=VEH[i];if(ferme&&v.z>zp+.2){VEH.splice(i,1);continue}
  if(v.id&&!v.fin){const p=P0.get(v.id);if(!(p&&p.et=="marche"&&!p.sort&&p.i<0))v.fin=1}
  let m=derriere(v,d*PAS*(v.e==2?1.6:2)*(v.z<zp?.8:1));if(v.e==1){m=0;v.w-=d;if(v.w<=0){v.e=2;const L=[...v.tr].reverse();v.f=L.map((c,k)=>virage(k?L[k-1]:c-(L[1]!=null?L[1]-c:0),c,L[k+1]));v.f.push(...(v.b&&A2?repars(A2):[[CO+AS,zp+1.2],[CO+AS,1e3]]))}}
  while(m>0&&v.f.length){const[x,z]=v.f[0],dx=x-v.x,dz=z-v.z,l=Math.hypot(dx,dz);if(l>.01)v.v=Math.atan2(dx,dz);if(l<=m){v.x=x;v.z=z;m-=l;v.f.shift()}else{v.x+=dx/l*m;v.z+=dz/l*m;m=0}}
  if(!v.e&&v.fin&&!v.f.length)v.e=1;let q=v.v-v.r;q=Math.atan2(Math.sin(q),Math.cos(q));v.r+=q*Math.min(1,d*9);if(v.z>zp+44)VEH.splice(i,1)}
 PARC.forEach((p,i)=>{const a=VEH[i];p.o.visible=!!a&&!(cache&&a.z<cache);if(a){p.o.position.set(a.x,.03,a.z);p.o.rotation.y=a.r;p.o.scale.setScalar(.8);p.g.material.color.set(Math.sin(t*14+i)>0?"#3d8bff":"#d6e8ff")}})}
/* la place dans la file : le long du mur, cinq de front, pour laisser l'allée libre */
const attend=(b,c,i)=>{const x=c%N,z=c/N|0,t=SERV[b.k].t,n=x<b.x?[1,0]:x>=b.x+t?[-1,0]:z<b.z?[0,1]:[0,-1],u=(i%4-1.5)*.54+((i/4|0)%2?.1:-.1),k=.86-(i/4|0)*.5;return[(x+.5)*P+n[0]*k+n[1]*u,(z+.5)*P+n[1]*k+n[0]*u]};
/* du quai des bus à l'allée, et retour. Si le parvis est bâti, on traverse au passage piéton */
const entrer=(E,k,zp)=>[[CO+TA+k,zp+ABA-1.4],[CO+TA+k,zp+1.6],auPied(E)?[CO+TA+k,zp-P/2+.62]:[CO+.6,zp+1.6]],sortir=(E,k,zp)=>[auPied(E)?[CO+TD+k,zp-P/2-.62]:[CO-.5,zp+1.4],[CO+TD+k,zp+1.4],[CO+TD+k,zp+ABD+1.2],[CO+ABX,zp+ABD]];
function gens(E,t,dt,vit){CLIC=[];VL[0]=VOI.filter(v=>v.s==1&&!v.k);VL[1]=VOI.filter(v=>v.s==2||v.s==1&&v.k||v.s==3&&v.k<.5||v.s==5);for(const k in FO)cF[k]=0;nL=nO=nC=nT=0;pluie=[1,10].includes(mois(E));const rang={},un=vit>4?4:vit>2?2:1,zp=(E.ile.z1+1)*P;pas=ALLURE(vit);const venus=new Set;for(const v of VEH)if(v.e<2&&v.id)venus.add(v.id);for(const q of PM.values())q.vu=0;
 for(const p of E.pats){let q=PM.get(p.id);if(venus.has(p.id))continue;if(p.et=="marche"){if(p.ss){PM.delete(p.id);continue}if(p.c==null)continue;const c=p.c;if(!q){if(p.id%un&&p.id!=suivi)continue;const al=allure(p.id,p.k),m=.5+al.l*.38,neuf=p.i<0&&(c==E.ile.z1*N+PONT||p.mo=="amb"&&c==entreeAmb(E)),gare=parcOn&&p.id%3==0;
    if(neuf&&p.mo=="amb"&&!ferme){if(VEH.filter(v=>!v.e).length<MAXV||p.id==suivi){if(lance(E,p.id,zp))continue}}
    q={x:neuf?CO+(ferme?TA:gare?-7.4:ABX):(c%N+.5)*P,z:neuf?(ferme?zp-.5:gare?zp+PK.ZP+.5:zp+ABA+((p.id*3%5)-2)*.4):((c/N|0)+.5)*P,r:Math.PI,f:[],l:-1,m,k:(al.l-.5)*.6,al};if(neuf&&!ferme){q.f=entrer(E,q.k,zp);if(gare)q.f.unshift([CO+TA+q.k,zp+PK.ZP+.5]);q.ap=1}PM.set(p.id,q)}
   if(q.l<0||!q.f.length)q.ap=q.l<0?q.ap:0;if(q.l!=c){q.f.push(droite(q.l<0?(p.i<0?c+N:c):q.l,c,q.m));q.l=c;if(q.f.length>70)q.f=q.f.slice(-3)}q.vu=1;q.file=null}
  else if(p.et=="file"){const b=BAT.get(p.dest),B=b&&E.bats.find(z=>z.id==p.dest);if(!B||p.c==null)continue;const i=rang[p.dest]=(rang[p.dest]??-1)+1;let[x,z]=attend(B,p.c,i);if(i>15){x=(p.c%N+.5)*P+((i*7)%11-5)*.5;z=((p.c/N|0)+.5)*P+((i*5)%9-4)*.5}z=Math.min(z,zp-.45);if(!q){const al=allure(p.id,p.k);PM.set(p.id,q={x,z,r:0,f:[],l:p.c,m:.5+al.l*.38,k:0,al})}q.vu=1;q.file=[x,z,b]}
  else if(q)q.file=null;if(q){q.g=PAT[p.k].g&&!p.sort&&!(p.i<0&&p.et=="marche"&&p.mo!="heli")&&!q.ap;
   /* venu par ses propres moyens, on marche jusqu'à l'accueil */ q.parti=p.fin=="parti";q.sort=p.sort}}
 for(const[id,q]of PM){/* sorti de l'île : il finit de traverser le pont, par le trottoir de gauche */
  const dehors=ferme&&q.z>zp+.2;if(dehors&&q.pont){PM.delete(id);continue}if(ferme&&q.sort&&!q.vu&&!q.pont&&!q.f.length){porteurOu(q,id,t,0);continue}
  if(!q.vu&&!q.file&&q.sort&&!q.pont&&!ferme){q.pont=1;q.f.push(...sortir(E,q.k,zp));if(parcOn&&id%3==0)q.f.splice(-2,2,[CO+TD+q.k,zp+PK.ZP+.5],[CO-7.4,zp+PK.ZP+.5])}if(!q.vu)q.file=null;
  let but=q.f[0]||q.file;if(!but){if(!q.vu)PM.delete(id);else porteurOu(q,id,t,0);continue}
  let rem=Math.hypot(but[0]-q.x,but[1]-q.z);for(let i=1;i<Math.min(6,q.f.length);i++)rem+=P;let d=dehors?dt*16:dt*pas*(vit?Math.min(PAS,.5+rem*1.4):0)*EC.frein("p"+id),mv=0;
  while(d>0&&but){const dx=but[0]-q.x,dz=but[1]-q.z,l=Math.hypot(dx,dz);if(l>.001)q.v=Math.atan2(dx,dz);if(l<=d){q.x=but[0];q.z=but[1];d-=l;mv+=l;if(q.f.length)q.f.shift();else break;but=q.f[0]||q.file}else{q.x+=dx/l*d;q.z+=dz/l*d;mv+=d;d=0}}
  const vise=q.file&&!q.f.length&&mv<.002?Math.atan2(q.file[2].g.position.x-q.x,q.file[2].g.position.z-q.z):q.v??q.r;let a=vise-q.r;a=Math.atan2(Math.sin(a),Math.cos(a));q.r+=a*Math.min(1,dt*9);porteurOu(q,id,t,mv>.002)}
 /* les jardins servent le jour, sauf sous la pluie, la neige et la tempête */
 if(nv<.4&&!pluie&&!ferme&&![0,11].includes(mois(E)))for(const b of E.bats)if(b.k=="arb"&&b.ok){const a=(b.rot||0)*Math.PI/2,c=Math.cos(a),s=Math.sin(a);HOTES[MODJ(b)].forEach(([x,z,r,v],i)=>{if(hach(b.id,i,Math.floor(E.t*2))<.35)return;const al=allure(b.id*31+i*7+Math.floor(E.t*2));qui((b.x+.5)*P+x*c+z*s,(b.z+.5)*P-x*s+z*c,r+a,v?{...al,v,canne:0}:al,Math.max(0,Math.sin(t*1.6+i*2+b.id))*.02,.82);clic((b.x+.5)*P+x*c+z*s,(b.z+.5)*P-x*s+z*c,{t:"jardin",b:b.id,i,n:b.id*31+i*7+Math.floor(E.t*2)})})}
 if(gPiq.visible)piquet(t,zp);if(E.inc)dehors(E,E.inc,t);PASS.image(E,0,t,dt,vit,pas,ferme);ambulances(E,dt*(vit?pas:0),t,zp);for(const v of VEH)for(const k of[-.95,0,.95])EC.fixe(v.x+Math.sin(v.r)*k,v.z+Math.cos(v.r)*k,.52);
 /* ceux qu'on recrute arrivent par le pont */
 for(let i=ARR.length;i--;){const a=ARR[i];a.d+=dt*4.6*(vit?pas:0);let d=a.d,j=0;while(j<a.L.length-1&&d>a.l[j])d-=a.l[j++];if(j>=a.L.length-1){ARR.splice(i,1);continue}const[u,v]=[a.L[j],a.L[j+1]],k=d/a.l[j];qui(u[0]+(v[0]-u[0])*k,u[1]+(v[1]-u[1])*k,Math.atan2(v[0]-u[0],v[1]-u[1]),{...SOIN,v:a.c},Math.abs(Math.sin(t*10+i))*.07);clic(u[0]+(v[0]-u[0])*k,u[1]+(v[1]-u[1])*k,{t:"recrue",b:a.b,med:a.c==BL})}
 EC.resout(dt,vit?pas:1,(x0,z0,x,z)=>{if(z>zp)return Math.abs(x-CO)>3.3||Math.abs(x0-CO)<3.3;const g=E.g[(z/P|0)*N+(x/P|0)];return!(g<0)||g==E.g[(z0/P|0)*N+(x0/P|0)]});
 if(INT.actif()){const b=E.bats.find(b=>b.id==INT.actif().id);if(b&&b.ok&&!b.ch){const v=C.position,o=O.target;INT.image(E,b,etages(b.k,b.niv),t,dt*pas,vit,[v.x>o.x?1:-1,v.z>o.z?1:-1])}}
 finFoule()}
const finFoule=()=>{for(const k in FO){FO[k].count=cF[k];FO[k].instanceMatrix.needsUpdate=FO[k].instanceColor.needsUpdate=true}imL.count=nL;OMB.count=nO;CHA.count=nC;TOR.count=nT;for(const o of[imL,OMB,CHA,TOR])o.instanceMatrix.needsUpdate=true;if(CHA.instanceColor)CHA.instanceColor.needsUpdate=true};
const GRIS={v:"#8d8b85"},porteurOu=(q,id,t,m)=>{const e=EC.pose("p"+id,q.x,q.z,q.r,q.g?.5:.27,q.g?.35:.5);q.X=e.X;q.Z=e.Z;q.g?porteur(e.X,e.Z,q.r,m?t+id:0,id):qui(e.X,e.Z,q.r,q.parti?{...q.al,...GRIS}:q.al,m?Math.abs(Math.sin(t*8+id))*.07:0)};
/* soignants, visiteurs et chariots suivent les trajets calculés par le réseau */
const GC=.82,PASS=passants({qui,EC,clic,signe:(x,z,t)=>poseEn("dm",VI,x,1.62+Math.sin(t*2.4)*.05,z,t),chariot:(x,z,r,c,rob)=>{if(nC>=120||cache&&z<cache)return;M4.compose(VA.set(x,.05+(rob?.12:0),z),QA.setFromAxisAngle(HAUT,r),SA.set(GC,GC,GC));CHA.setMatrixAt(nC,M4);CHA.setColorAt(nC++,col.set(c));if(rob){M4.compose(VA.set(x,.05,z),QA.setFromAxisAngle(HAUT,r),SA.set(GC,GC,GC));TOR.setMatrixAt(nT++,M4)}},
 centre:(E,id)=>{const b=E.bats.find(b=>b.id==id);if(!b)return null;const t=SERV[b.k].t;return[(b.x+t/2)*P,(b.z+t/2)*P,t*P/2-.35]},abri:(E,s,q)=>{const z=(E.ile.z1+1)*P;if(q=="pont2")return A2?[A2.pt(3.6,2.6),A2.pt(1,2.2),A2.pt(.3,1.3)]:[[CO,z]];return s>0?[[CO+ABX,z+ABA],...entrer(E,0,z)]:[...sortir(E,0,z)].reverse()}});
const ARR=[],arrive=(E,b,c)=>{const t=SERV[b.k].t;if(ARR.length>14||ferme)return;const L=[[CO+TA,(E.ile.z1+1)*P+22],...entrer(E,0,(E.ile.z1+1)*P).slice(1),[CO+.7,(E.ile.z1+.5)*P],[CO+.7,(b.z+t/2)*P],[(b.x+t/2)*P,(b.z+t/2)*P]];ARR.push({b:b.id,L,l:L.slice(1).map((p,i)=>Math.max(.1,Math.hypot(p[0]-L[i][0],p[1]-L[i][1]))),d:0,c})};
const PARC=Array.from({length:12},()=>{const o=auto(BL,1),g=new T.Mesh(new T.BoxGeometry(.7,.16,.25),new T.MeshBasicMaterial({color:"#3d8bff"}));g.position.set(0,1.3,.4);o.add(g);o.visible=false;S.add(o);return{o,g}});
/* l'héliport : une plateforme au-dessus des urgences */
const gHel=(()=>{const q=new Lot;q.cy(1.95,.16,"#e9e8e2",0,1.05,0,1.95,28).cy(1.7,.03,"#44443f",0,1.21,0,1.7,28);for(const[a,b]of[[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]])q.bo(.14,1.05,.14,"#77756e",a,0,b);for(const x of[-.5,.5])q.bo(.24,.04,1.5,J,x,1.24,0);q.bo(.8,.04,.24,J,0,1.24,0);const g=q.fin(S,0);g.visible=false;return g})();
/* entrer au parc et en sortir : on ne traverse le trottoir que si personne n'y passe. s : 3 entre, 4 garé, 5 sort */
const VIR=1.7,XG=-8.6,voiture=v=>v.i!=3&&v.i!=5;let viseesV=0;
const trottoirLibre=zp=>{const zq=zp+.5+PK.ZQ,libre=F=>{const A=F.instanceMatrix.array;for(let i=0;i<F.count;i++){const x=A[i*16+12]-CO,z=A[i*16+14];if(x>-6.4&&x<-3&&Math.abs(z-zq)<3.4)return 0}return 1};return libre(FO.b)&&libre(FO.r)};
function stationne(v,d,zp){const zq=zp+.5+PK.ZQ,arc=VIR*1.57,droit=VS-VIR-XG,tot=arc+droit;if(v.s==4){v.w-=d;if(v.w<=0&&d&&trottoirLibre(zp)&&!VL[1].some(o=>Math.abs(o.z-zq-VIR)<GAP+3)){v.s=5;v.k=0;v.z=zq+VIR;garees=Math.max(0,garees-1);VL[1].push(v)}else return}
 v.k=Math.min(1,v.k+d/tot);const l=v.k*tot;let x,z,r;if(v.s==3){if(l<arc){const a=l/VIR;x=VS-VIR+VIR*Math.cos(a);z=zq-VIR+VIR*Math.sin(a);r=-a}else{x=VS-VIR-(l-arc);z=zq;r=-Math.PI/2}}else if(l<droit){x=XG+l;z=zq;r=Math.PI/2}else{const a=(l-droit)/VIR;x=VS-VIR+VIR*Math.sin(a);z=zq+VIR-VIR*Math.cos(a);r=Math.PI/2-a}
 const h=x<-3.2?.08:-.02;v.o.position.set(CO+x,h,z);v.o.rotation.y=r;if(v.k>=1){if(v.s==3){v.s=4;v.w=14+hach(v.i,garees)*30;garees++}else{v.s=2;v.k=0;v.z=zq+VIR}}}
/* un véhicule du pont : il arrive par la voie de droite, fait demi-tour devant l'île, repart par l'autre voie */
/* le trafic grandit avec l'hôpital : deux voitures au premier jour, sept quand l'île est pleine */
let nVoi=2;function roule(v,d,zt,zp){const loin=zp+48;if(!v.s){if(v.i<nVoi&&!VL[0].some(o=>Math.abs(o.z-loin)<GAP+1)){v.s=1;v.k=0;v.z=loin;VL[0].push(v)}else return}if(v.s==1&&!v.k){v.z-=avance(VL[0],v,-1,d);if(v.z<=zt&&d){v.z=zt;/* on ne tourne que si la place est libre, sinon on attend dans la file */if(!VL[1].some(o=>o!=v&&Math.abs(o.z-zt)<GAP+.6)){v.k=.001;VL[1].push(v)}}}
 else if(v.s==1){v.k+=d/5;if(v.k>=1){v.k=0;v.s=2}}
 else if(v.s>2)return stationne(v,d,zp);
 else{const z0=v.z,zq=zp+.5+PK.ZQ-VIR;v.z+=avance(VL[1],v,1,d);if(parcOn&&voiture(v)&&z0<zq&&v.z>=zq&&garees<viseesV+2&&garees<parcOn*PK.par&&trottoirLibre(zp)){v.z=zq;v.s=3;v.k=0;return stationne(v,0,zp)}if(v.z>loin){if(v.i>=nVoi)v.s=0;else if(!VL[0].some(o=>o!=v&&Math.abs(o.z-loin)<GAP+1)){v.s=1;v.z=loin;VL[0].push(v)}}}
 const a=v.k*Math.PI,e=v.s==1?VE:VS;v.o.position.set(CO+(v.k?(VE+VS)/2+(VE-VS)/2*Math.cos(a):e),-.02,v.z-(v.k?Math.sin(a)*1.1:0));v.o.rotation.y=v.s==1?Math.PI+a:0}
/* voitures, bateaux, oiseaux, hélicoptère, météo */
const VOI=[OR,CI,V2,"bus",BL,"velo",VI].map((c,i)=>{const o=c=="bus"||c=="velo"?groupe(0,0,0):auto(c);if(c=="bus"){const q=new Lot;q.bo(1.15,1.25,3.6,J,0,.2,0).bo(1.17,.45,3,"#33506e",0,.75,.1).bo(1.05,.06,3.4,BL,0,1.45,0).bo(.9,.5,.05,"#33506e",0,.75,1.8);for(const a of[-.52,.52])for(const b of[-1.1,1.1])q.geo(new T.CylinderGeometry(.26,.26,.16,14),FE,a,.26,b,0,0,1.57);q.fin(o,0)}if(c=="velo"){const q=new Lot;for(const b of[-.42,.42])q.to(.28,.04,FE,0,.3,b,1.57);q.bo(.05,.05,.8,R,0,.55,0).bo(.45,.05,.05,FE,0,.85,.35).cy(.17,.5,CI,0,.7,-.1,.13,8).bl(.17,PEAU[2],0,1.38,-.05,8).geo(new T.SphereGeometry(.19,8,5,0,6.3,0,1.4),J,0,1.42,-.05);q.fin(o,0)}S.add(o);return{o,s:i<2?1+i%2:0,z:58+i*5.2+hach(i,8)*2,k:0,w:0,i}});
const BATO=[[84,30,R],[-26,40,J],[62,78,B]].map(([x,z,c],i)=>{const q=new Lot;q.fo([[-1.8,0],[-1.3,-.7],[1.2,-.7],[2,0]],1.1,c,0,.2,-.55).bo(3.2,.08,1,"#c98d63",0,.16,0).cy(.06,3.6,MA,.1,.2,0).fo([[.1,0],[.1,3],[1.6,0]],.04,BL,.1,.8,0).fo([[0,.2],[0,2.6],[-1.2,.2]],.04,"#f6e6b8",0,.8,0);const o=q.fin(S,0);o.position.set(x,-1.1,z);o.rotation.y=i*2.1;return o});
const oi=(()=>{const q=new Lot;q.geo(new T.BoxGeometry(.7,.05,.22),BL,-.33,0,0,0,0,.3).geo(new T.BoxGeometry(.7,.05,.22),BL,.33,0,0,0,0,-.3).bo(.14,.12,.5,BL,0,-.05,0);const m=new T.InstancedMesh(T.mergeGeometries(q.a),mat,7);m.frustumCulled=false;S.add(m);return m})();
const NC=340,chute=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:BL}),NC),ct=[];chute.count=0;chute.frustumCulled=false;S.add(chute);rep(NC,i=>ct.push([hach(i,5)*70-8,hach(i,6)*24,hach(i,7)*66,hach(i,8)*6]));let CH=null;
const TOMBE={0:[280,.14,.14,2,[BL]],1:[300,.05,.7,17,["#dfe9f2"]],3:[90,.2,.05,1.4,[RO,BL]],8:[34,.24,.05,1.6,[J,"#c9b63e"]],9:[120,.26,.05,1.7,[OR,R,J]],10:[240,.05,.7,16,["#dfe6ea"]],11:[330,.14,.14,1.8,[BL]]};
let orage0=false;TOMBE[-1]=[340,.06,1.1,26,["#dfe9f2"]];function meteo(m){CH=TOMBE[m]||null;chute.count=CH?CH[0]:0;if(CH)rep(chute.count,i=>chute.setColorAt(i,col.set(CH[4][i%CH[4].length])));if(chute.instanceColor)chute.instanceColor.needsUpdate=true}
const helico=helicoptere();helico.visible=false;S.add(helico);let heliT=-99,heliB=null;
const conf=new T.InstancedMesh(new T.BoxGeometry(.2,.26,.04),new T.MeshBasicMaterial({color:BL}),90);conf.count=0;conf.frustumCulled=false;S.add(conf);rep(90,i=>conf.setColorAt(i,col.set([R,B,J,V,RO][i%5])));

/* ---------- jour et nuit : un cycle visible vaut une semaine */
let nv=0,nvD=-1;const cJ={ciel:new T.Color("#8fc7e6"),mer:new T.Color("#4b9cc6")},cN={ciel:new T.Color("#22335c"),mer:new T.Color("#456690")},SO=[new T.Color("#fff4de"),new T.Color("#8fa6ff")],CH2=[new T.Color("#ffffff"),new T.Color("#8fa0dc")],CS=[new T.Color("#a9b7c9"),new T.Color("#3b4780")];
function lumiere(){if(Math.abs(nv-nvD)<.004)return;nvD=nv;S.background.lerpColors(cJ.ciel,cN.ciel,nv);mMer.color.lerpColors(cJ.mer,cN.mer,nv);mEc.color.copy(mMer.color).lerp(col.set(BL),.4-.2*nv);soleil.color.lerpColors(...SO,nv);soleil.intensity=2.05-.95*nv;ciel.color.lerpColors(...CH2,nv);ciel.groundColor.lerpColors(...CS,nv);ciel.intensity=1.55+.1*nv;lampe.emissiveIntensity=nv*1.25}
/* un jour visible dure au moins quarante-cinq secondes, même quand le temps accélère */
let phase=.3;const nuitDe=()=>{const h=phase;return ease(lim((h-.62)/.1))*(1-ease(lim((h-.92)/.08)))};

/* ---------- vues d'ensemble : les rubans de flux, sur les allées et dans les galeries */
const SOUS=souterrain(mat),RUB=rubans(S,.1),RUS=rubans(SOUS.S,.07);let enBas=0;
/* les mêmes personnages servent aux deux niveaux : ils changent de scène */
function niveau(v){if(enBas==v)return;enBas=v;const s=v?SOUS.S:S;for(const k in FO)s.add(FO[k]);s.add(imL,OMB,CHA,TOR);PASS.vide();PM.clear()}
function enSous(E,t,dt,op){CLIC=[];for(const k in FO)cF[k]=0;nL=nO=nC=nT=0;pluie=0;pas=ALLURE(op.vit||0);SOUS.maj(E,t);if(!(E.ss?.eau>E.t)){PASS.image(E,1,t,dt,op.vit||0,pas);EC.resout(dt,op.vit?pas:1,(a,b,x,z)=>(x/P|0)==(a/P|0)&&(z/P|0)==(b/P|0))}
 for(const p of E.pats)if(p.ss&&p.et=="marche"){const i=Math.min(p.ss.length-1,Math.floor(p.pas)),k=Math.min(1,p.pas-i),a=p.ss[i],b=p.ss[Math.min(p.ss.length-1,i+1)],x=((a%N)+(b%N-a%N)*k+.5)*P-.3,z=((a/N|0)+((b/N|0)-(a/N|0))*k+.5)*P-.3,q=SPM.get(p.id)||{x,z,r:0};const dx=x-q.x,dz=z-q.z;if(Math.hypot(dx,dz)>.01)q.r=Math.atan2(dx,dz);const f=Math.min(1,dt*6);q.x+=dx*f;q.z+=dz*f;SPM.set(p.id,q);porteur(q.x,q.z,q.r,op.vit?t+p.id:0,p.id)}
 if(SPM.size>60)SPM.clear();finFoule();RUS.image(E,op.flux,1,op.type,t)}
const SPM=new Map;
/* la clinique d'en face, sur son îlot. Ses fenêtres s'éteignent quand ses urgences ferment */
const VOIS=[58.5,43.5],gVo=groupe(VOIS[0],0,VOIS[1],S),mVo=new T.MeshBasicMaterial({color:"#ffd76a"});{const q=new Lot;q.cy(6.4,1.5,"#a3a098",0,-1.7,0,6,14).cy(6,.3,"#8ec76f",0,-.25,0,6,14).bo(5.6,3.4,4.2,"#f1efe8",0,.05,0).bo(5.9,.3,4.5,"#8d8b85",0,3.45,0).bo(1.7,.5,.5,BL,0,3.8,0).bo(.5,.5,1.7,BL,0,3.8,0).cy(.14,1,MA,-4.3,0,2.2).bl(1,V2,-4.3,1.7,2.2,10).cy(.14,1,MA,4.4,0,-1).bl(.9,V,4.4,1.6,-1,10);q.fin(gVo);for(let e=0;e<2;e++)for(let i=0;i<5;i++){const f=new T.Mesh(new T.BoxGeometry(.7,.8,.06),mVo);f.position.set(-2.1+i*1.05,1.1+e*1.4,2.13);gVo.add(f);if(i<4){const h=new T.Mesh(new T.BoxGeometry(.06,.8,.7),mVo);h.position.set(2.83,1.1+e*1.4,-1.5+i);gVo.add(h)}}}
/* les palettes de bouteilles, à l'entrée, jusqu'à ce que les carafes les remplacent */
const gEau=groupe((PONT+2.35)*P,.02,2.6,S);gEau.visible=false;{const q=new Lot;for(let i=0;i<3;i++){const x=i*1.7;q.bo(1.4,.18,1.2,"#b98a52",x,0,0);for(let e=0;e<(i==1?3:2);e++)q.bo(1.25,.42,1.05,e%2?"#8fd0ea":CI,x,.2+e*.46,0)}q.fin(gEau)}
/* le car couché sur le pont, la nuit de l'afflux */
const gCar=groupe(CO+VE-.2,0,0,S);gCar.visible=false;{const q=new Lot;q.bo(1.7,1.5,5.6,J,0,.1,0);for(let i=0;i<5;i++)q.bo(.06,.62,.8,"#33506e",.87,.62,-2.1+i*1.02).bo(.8,.06,.8,"#33506e",.1,1.6,-2.1+i*1.02);q.bo(1.4,.8,.06,"#33506e",0,.5,2.82);for(const z of[-1.8,1.8])for(const y of[.35,1.35])q.geo(new T.CylinderGeometry(.42,.42,.24,14),FE,-.95,y,z,0,0,1.57);q.fin(gCar);gCar.rotation.y=.14;for(const[x,z]of[[-.6,-4],[-.6,4]]){const g=new T.Mesh(new T.BoxGeometry(.5,.5,.5),new T.MeshBasicMaterial({color:OR}));g.position.set(x,.3,z);gCar.add(g)}}
/* la fumée et les flammes d'un incendie ; les barrières et les vagues d'un pont fermé */
const fumee=new T.InstancedMesh(new T.SphereGeometry(1,9,7),new T.MeshLambertMaterial({color:BL}),46);fumee.frustumCulled=false;fumee.count=0;S.add(fumee);rep(46,i=>fumee.setColorAt(i,col.set(i<14?[OR,J,R][i%3]:["#44443f","#6f6d66","#8d8b85"][i%3])));
const gBar=groupe(CO,0,0,S);gBar.visible=false;{const q=new Lot;for(const s of[0,1]){q.bo(9.2,.3,.14,BL,-1.1,.75,s*32);rep(13,i=>q.bo(.34,.31,.16,R,-5.2+i*.68,.75,s*32));for(const x of[-5.6,3.4])q.bo(.12,.85,.12,FE,x,0,s*32).bl(.13,OR,x,1.2,s*32,8,1)}q.fin(gBar)}
const vagues=new T.InstancedMesh(new T.SphereGeometry(1,10,6),new T.MeshLambertMaterial({color:"#dcebf2"}),40);vagues.frustumCulled=false;vagues.count=0;S.add(vagues);
/* une case se voit si aucun bâtiment ne se dresse entre elle et la caméra de départ, placée au sud-est */
const pris=(E,x,z)=>x>=0&&z>=0&&x<N&&z<N&&E.g[z*N+x]<0&&E.bats.some(b=>b.id==-E.g[z*N+x]&&b.k!="arb"),enVue=(E,x,z)=>{for(let k=1;k<4;k++)if(pris(E,x+k,z+k)||k<3&&(pris(E,x+k-1,z+k)||pris(E,x+k,z+k-1)))return 0;return 1};
/* le point de rassemblement : les cases libres et visibles les plus proches du bâtiment, à deux cases du feu */
const rassemble=(E,I,B)=>{if(I.b===raB&&raL)return raL;const n=SERV[B.k].t||2,L=[],mx=B.x+n/2,mz=B.z+n/2;for(let z=E.ile.z0;z<=E.ile.z1;z++)for(let x=E.ile.x0;x<=E.ile.x1;x++)if(!E.g[z*N+x])L.push([Math.hypot(x+.5-mx,z+.5-mz)+(enVue(E,x,z)?0:40),x,z]);L.sort((a,b)=>a[0]-b[0]);const c=L.find(l=>l[0]>n/2+1.2)||L[0];raB=I.b;return raL=c?L.sort((a,b)=>Math.hypot(a[1]-c[1],a[2]-c[2])+(a[0]>=40?9:0)-Math.hypot(b[1]-c[1],b[2]-c[2])-(b[0]>=40?9:0)).slice(0,6).map(l=>l[2]*N+l[1]):[]};let raB=null,raL=null;
/* les engins des pompiers et le jet d'eau */
const camion=()=>{const q=new Lot;q.bo(1.15,.95,2.7,R,0,.3,-.35).bo(1.1,.8,.95,R,0,.3,1.5).bo(1.12,.36,.5,"#6f8bb5",0,.72,1.62).bo(1.18,.14,3.6,BL,0,.42,.12).bo(.5,.12,3.3,"#d2d1cc",0,1.34,-.3);rep(7,i=>q.bo(.62,.06,.08,"#8d8b85",0,1.44,-1.8+i*.48));for(const a of[-.5,.5])for(const b of[-1.1,1.3])q.geo(new T.CylinderGeometry(.27,.27,.18,14),FE,a,.27,b,0,0,1.57);const o=q.fin(new T.Group,0),g=new T.Mesh(new T.BoxGeometry(.8,.16,.22),new T.MeshBasicMaterial({color:"#3d8bff"}));g.position.set(0,1.2,1.5);o.add(g);o.visible=false;S.add(o);return{o,g,x:0,z:0,r:Math.PI,f:null}},CAM=[camion(),camion()];
const jet=new T.InstancedMesh(new T.SphereGeometry(.13,6,5),new T.MeshBasicMaterial({color:"#dff1fa"}),70);jet.frustumCulled=false;jet.count=0;S.add(jet);let tCam=0;
function secours(E,I,t){const d=Math.min(.1,Math.max(0,t-tCam));tCam=t;const zp=(E.ile.z1+1)*P,on=I&&I.arr!=null&&I.vrai&&I.m>I.arr-7;jet.count=0;CAM.forEach((c,n)=>{if(!on&&!c.f){c.o.visible=false;return}
  if(on&&!c.f){const b=BAT.get(I.b),B=E.bats.find(z=>z.id==I.b);if(!B)return;const L=versPorte(E,B);let j=L.length-1;while(j>1&&!enVue(E,L[j]%N,L[j]/N|0))j--;const C=L.slice(0,Math.max(1,j+1-n*2));c.x=CO+AE;c.z=zp+30+n*5;c.r=Math.PI;c.f=[[CO+AE,zp+1.2],[CO+LAL,zp+.7],...C.map((q,i)=>droite(i?C[i-1]:q+N,q,.1))];c.v=Math.PI}
  if(!I){c.f=null;raB=raL=null;c.o.visible=false;return}
  let m=d*7*(E.vit?1:0);while(m>0&&c.f.length){const[x,z]=c.f[0],dx=x-c.x,dz=z-c.z,l=Math.hypot(dx,dz);if(l>.01)c.v=Math.atan2(dx,dz);if(l<=m){c.x=x;c.z=z;m-=l;c.f.shift()}else{c.x+=dx/l*m;c.z+=dz/l*m;m=0}}
  let q=c.v-c.r;q=Math.atan2(Math.sin(q),Math.cos(q));c.r+=q*Math.min(1,d*7);c.o.visible=true;c.o.position.set(c.x,.04,c.z);c.o.rotation.y=c.r;c.g.material.color.set(Math.sin(t*13+n*2)>0?"#3d8bff":"#d6e8ff")});
 const b=I&&BAT.get(I.b);if(I?.at&&!I.fini&&b){const p=b.g.position;let k=0;CAM.forEach((c,n)=>rep(35,i=>{const u=(t*.9+i/35)%1;M4.makeScale(1+u,1+u,1+u).setPosition(c.x+(p.x-c.x)*u,1.5+(b.H-.6)*u+Math.sin(u*3.14)*2.2,c.z+(p.z-c.z)*u);jet.setMatrixAt(k++,M4)}));jet.count=k;jet.instanceMatrix.needsUpdate=true}}
/* ceux que l'on a sortis : allongés ou debout, entre le bâtiment et le pont, avec un soignant pour quatre */
function dehors(E,I,t){if(!I||!I.de)return;const B=E.bats.find(z=>z.id==I.b);if(!B)return;const L=rassemble(E,I,B);if(!L.length)return;const n=Math.min(36,I.de);for(let i=0;i<n;i++){const c=L[Math.min(L.length-1,i/6|0)],x=(c%N+.5)*P+((i%3)-1)*.7,z=((c/N|0)+.5)*P+((i/3|0)%2-.5)*.95;i%3==1?porteur(x,z,1.2+i,0,i):qui(x,z,i*1.7,{...allure(i*7+2),v:"#e9e4d6"},0);clic(x,z,{t:"evac",i})}}
function sinistres(E,op,t){secours(E,op.inc,t);const I=op.inc,b=op.feu&&BAT.get(op.feu),nf=I?Math.max(2,Math.round(14*Math.min(1,.25+I.I/60))):14,kf=I?.45+Math.min(1.5,I.I/42):1,nfu=I?Math.round(32*Math.min(1,.2+(I.S+I.I)/70)):32;fumee.count=b?46:0;if(b){const p=b.g.position;rep(46,i=>{if(i<14){const a=i*2.4,r=(.4+(i%5)*.3)*(I?.6+I.I/110:1),k=i<nf?(.5+Math.abs(Math.sin(t*6+i))*.7)*kf:.001;M4.makeScale(.34*k,.8*k,.34*k).setPosition(p.x+Math.cos(a)*r,b.H+.4+k*.4,p.z+Math.sin(a)*r)}else{const k=((t*.16+i*.031*1.7)%1),r=i-14<nfu?(.5+k*1.7)*(I?.6+I.S/120:1):.001;M4.makeScale(r,r*.8,r).setPosition(p.x+Math.sin(i*2.1)*.7+k*4,b.H+1+k*9,p.z+Math.cos(i*1.7)*.7-k*2)}fumee.setMatrixAt(i,M4)});fumee.instanceMatrix.needsUpdate=true}
 const z1=(E.ile.z1+1)*P;gBar.visible=!!op.tempete;gBar.position.z=z1+1.5;vagues.count=op.tempete?40:0;if(op.tempete){rep(40,i=>{const k=(t*.32+hach(i,21))%1,z=z1+3+hach(i,22)*29,s=.5+hach(i,23)*.9,h=Math.sin(k*3.14);M4.makeScale(s*1.7,Math.max(.01,h*s*1.1),s).setPosition(CO-8.5+k*14,-.7+h*.8,z);vagues.setMatrixAt(i,M4)});vagues.instanceMatrix.needsUpdate=true}}
/* le piquet de grève, le long des parapets, à l'entrée du pont */
const gPiq=groupe(CO,.05,0,S);gPiq.visible=false;{const q=new Lot;[["#c22d25",-1,1.4],["#e08a1e",1,2],["#6a3f9c",-1,3.4],["#2f6fb5",1,4.1],["#197754",-1,5.3]].forEach(([c,s,z])=>q.bo(.07,2.3,.07,"#8a4b12",(s<0?-5.45:-3.4),.2,z).bo(.1,.62,1.25,c,(s<0?-5.45:-3.4),2.2,z).bo(.12,.1,.9,BL,(s<0?-5.45:-3.4),2.55,z).bo(.12,.1,.6,BL,(s<0?-5.45:-3.4),2.38,z));q.cy(.3,.55,"#44443f",-3.6,0,6.4,.34,8).bl(.24,OR,-3.6,.7,6.4,7,1).bl(.15,J,-3.6,.95,6.4,6,1);q.fin(gPiq)}
const PQ=["#c22d25","#ffffff","#e08a1e","#8fd0c4","#6a3f9c","#ffffff","#2f6fb5","#8fd0c4","#197754","#ffffff"];
function piquet(t,zp){PQ.forEach((c,i)=>{const s=i%2?1:-1,z=zp+1+(i>>1)*1.05+(i%2)*.4;qui(CO+(s<0?-5.15:-3.6),z,1.57,{...allure(i*13+4),v:c,canne:0},Math.max(0,Math.sin(t*3+i*1.7))*.12);clic(CO+(s<0?-5.15:-3.6),z,{t:"piquet",i})})}
/* la voiture et sa banderole, sur la pelouse près du pont */
const gObj=groupe((PONT-4.6)*P,.02,0,S);gObj.visible=false;{const v=auto(V);v.rotation.y=.7;gObj.add(v);const b=new T.Mesh(new T.BoxGeometry(5.4,1.5,.12),new T.MeshLambertMaterial({color:BL}));b.position.set(-.4,1.7,-1.5);b.rotation.y=.35;gObj.add(b);for(const x of[-2.6,2.6]){const q=new T.Mesh(new T.CylinderGeometry(.09,.09,2.6,6),new T.MeshLambertMaterial({color:FE}));q.position.set(-.4+x*Math.cos(.35),1.2,-1.5-x*Math.sin(.35));gObj.add(q)}rep(5,i=>{const q=new T.Mesh(new T.BoxGeometry(.62,.2,.05),new T.MeshLambertMaterial({color:R}));q.position.set(-2+i*.95,0,.09);b.add(q)})}
const gFan=groupe(0,0,0,S),tri=L=>[L[0],L[0],L[1],L[1],L[2],L[2]].map(c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.78})),mOui=tri(["#3a9576","#6cc9a4","#2b7a60"]),mNon=tri(["#a8261f","#dd5148","#8a1d17"]),mTrace=new T.MeshBasicMaterial({color:J,transparent:true,opacity:.8});
function fantome(f){vide(gFan);if(!f)return;arcs(f);const m=f.ok?mOui:mNon;/* le tablier du second pont */if(f.axe){const A=axe(null,f.axe),z0=A.e?A.oz-1.6:A.oz,l=33*P-z0;for(const[w,d,x,z]of[[3.2,l,A.X,z0+l/2],...(A.e?[[2,3.2,A.ox+1,A.oz]]:[])]){const q=new T.Mesh(new T.BoxGeometry(w,.2,d),m);q.position.set(x,-.1,z);gFan.add(q)}}if(f.k=="arb"){const q=new T.Mesh(new T.BoxGeometry(P*.98,.05,P*.98),m),l=new Lot,g=groupe((f.x+.5)*P,.06,(f.z+.5)*P,gFan);q.position.set((f.x+.5)*P,.06,(f.z+.5)*P);gFan.add(q);dessineJ(l,f.mod,Math.max(0,m0),MOIS[Math.max(0,m0)]);l.fin(g);g.rotation.y=(f.rot||0)*Math.PI/2}else if(f.k){const t=SERV[f.k].t,h=f.k=="arb"?1.4:etages(f.k,1)+.9,q=new T.Mesh(new T.BoxGeometry(t*P-.5,h,t*P-.5),m);q.position.set((f.x+t/2)*P,h/2+.05,(f.z+t/2)*P);gFan.add(q)}else{const q=new T.Mesh(new T.BoxGeometry(P*(f.n||1)-.09,.16,P*(f.n||1)-.09),m);q.position.set((f.x+(f.n||1)/2)*P,.12,(f.z+(f.n||1)/2)*P);gFan.add(q)}
 for(const c of f.trace||[]){const q=new T.Mesh(new T.BoxGeometry(P*.9,.1,P*.9),mTrace);q.position.set((c%N+.5)*P,.1,((c/N|0)+.5)*P);gFan.add(q)}}
/* les arcs vers les services partenaires : verts tout près, jaunes plus loin, rouges quand le trajet garde un lit occupé */
const mArc={p:new T.MeshBasicMaterial({color:V2}),m:new T.MeshBasicMaterial({color:J}),l:new T.MeshBasicMaterial({color:R})};
function arcs(f){if(!f.ok||!f.liens)return;const t=SERV[f.k].t,A=new T.Vector3((f.x+t/2)*P,etages(f.k,1)+1,(f.z+t/2)*P);for(const{id,d}of f.liens){const b=BAT.get(id);if(!b)continue;const Z=b.g.position,m=mArc[d<=5?"p":d<=10?"m":"l"],h=2.5+A.distanceTo(Z)*.12;let u=null;for(let i=0;i<=12;i++){const q=i/12,w=new T.Vector3(A.x+(Z.x-A.x)*q,A.y+(b.H-A.y)*q+h*4*q*(1-q),A.z+(Z.z-A.z)*q);if(u){const e=w.clone().sub(u),l=e.length(),c=new T.Mesh(new T.CylinderGeometry(.2,.2,l,8),m);c.position.copy(u).addScaledVector(e,.5);c.quaternion.setFromUnitVectors(HAUT,e.normalize());gFan.add(c)}u=w}}}
const cadre=new T.Mesh(new T.BoxGeometry(1,.05,1),new T.MeshBasicMaterial({color:FE}));cadre.visible=false;S.add(cadre);

/* ---------- la souris */
const ray=new T.Raycaster,PLAN=new T.Mesh(new T.PlaneGeometry(400,400).rotateX(-Math.PI/2),new T.MeshBasicMaterial({visible:false}));PLAN.position.set(26,0,26);S.add(PLAN);let ax=0,ay=0,bas=0;
/* le patient sous la souris, et le repère au-dessus de celui qu'on suit */
const repere=new T.Mesh(new T.ConeGeometry(.34,.7,4),new T.MeshBasicMaterial({color:J}));repere.rotation.x=Math.PI;repere.visible=false;S.add(repere);const suit=id=>{suivi=id};
const patient=e=>{const r0=toile.getBoundingClientRect(),proche=(L,m0,h)=>{let b=null,m=m0;for(const[X,Z,q]of L){const[x,y]=ecran(X,h,Z),d=Math.hypot(x-e.clientX+r0.left,y-e.clientY+r0.top);if(d<m){m=d;b=q}}return[b,m]};
 if(enBas)return proche(CLIC,24,.6)[0]||0;const id=malade(e);const rayon=INT.actif()?30:batDe(e)?12:Math.min(26,Math.max(16,C.zoom*13)),[q,d]=proche(INT.actif()?INT.agents():[...CLIC,...VEH.filter(v=>v.e==2||!v.id).map(v=>[v.x,v.z,{t:"amb"}]),...VOI.filter(v=>v.o.visible&&v.s!=4).map(v=>[v.o.position.x,v.o.position.z,{t:v.i==3?"bus":v.i==5?"velo":"auto",i:v.i}])],rayon,.6);return q&&(!id||d<id[1])?q:id?id[0]:0};
const malade=e=>{const r=toile.getBoundingClientRect();let b=0,m=!INT.actif()&&batDe(e)?12:20;if(INT.actif()){m=34;for(const[id,X,Z]of INT.points()){const[x,y]=ecran(X,.6,Z),d=Math.hypot(x-e.clientX+r.left,y-e.clientY+r.top);if(d<m){m=d;b=id}}return b?[b,m]:null}for(const[id,q]of[...PM,...VEH.filter(v=>v.id&&v.e<2).map(v=>[v.id,v])]){const[x,y]=ecran(q.X??q.x,.8,q.Z??q.z),d=Math.hypot(x-e.clientX+r.left,y-e.clientY+r.top);if(d<m){m=d;b=id}}return b?[b,m]:null};
const vise=e=>{const r=toile.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),C)};
const caseDe=e=>{vise(e);const h=ray.intersectObject(PLAN)[0];return h?[Math.floor(h.point.x/P),Math.floor(h.point.z/P)]:null},batDe=e=>{vise(e);return ray.intersectObjects(CIB)[0]?.object.userData.b??null};
toile.addEventListener("pointerdown",e=>{ax=e.clientX;ay=e.clientY;bas=e.button==0?1:0;if(bas)bouge?.(caseDe(e),1,e)});
toile.addEventListener("pointermove",e=>{bouge?.(caseDe(e),bas?2:0,e);if(!e.buttons)survol?.(batDe(e),e)});
addEventListener("pointerup",e=>{if(bas&&e.target==toile&&Math.hypot(e.clientX-ax,e.clientY-ay)<6&&e.button==0)touche?.(caseDe(e),batDe(e),e,patient(e));bas=0});
toile.addEventListener("dblclick",e=>{if(e.button==0)double?.(batDe(e))});toile.addEventListener("contextmenu",e=>e.preventDefault());

/* ---------- l'image */
let larg=1,haut=1,der=0,T0=0;const VV=new T.Vector3;let but=null;
const taille=(w,h)=>{larg=w;haut=h;W.setSize(w,h,false);const D=20,a=w/h,k=a>1.5?1:1.5/a*.9;C.top=D*k;C.bottom=-D*k;C.left=-D*a*k;C.right=D*a*k;C.updateProjectionMatrix()};
const ecran=(x,y,z)=>{VV.set(x,y,z).project(C);return[(VV.x+1)/2*larg,(1-VV.y)/2*haut]};
const cpt={n:0,t:0,e:0};function regle(ms){cpt.n++;if(!cpt.t){cpt.t=ms;return}const d=ms-cpt.t;if(d<2000)return;const f=cpt.n*1000/d;cpt.n=0;cpt.t=ms;if(d<5000&&f<40&&net>1&&cpt.e<3){cpt.e++;net=Math.max(1,net-.35);W.setPixelRatio(net);W.setSize(larg,haut,false)}}
let tv=0,basB=false,tB=-9;function image(E,ms,op={}){const t=T0=ms/1000,dt=lim(t-der,0,.08);der=t;if(op.sous){cache=0;niveau(1);enSous(E,t,dt,op);cadrage(E,op,t,dt);W.render(SOUS.S,C);if(!calme)regle(ms);return}niveau(0);ile(E);parcelles(E);sol(E);batiments(E,op.vue);
 nv+=(((op.nuit??(calme?0:nuitDe(E))))-nv)*Math.min(1,dt*3);lumiere();if(op.tempete&&!ferme){ARR.length=0}gPiq.visible=!!op.piquet&&!op.tempete;gPiq.position.z=(E.ile.z1+1)*P;ferme=!!op.tempete;cache=op.flux&&!INT.actif()?(E.ile.z1+1)*P:0;gens(E,t,dt,op.vit||0);
if(op.anime){tv+=dt;phase=(phase+Math.min(dt/45,dt*(op.vit||0)/84))%1}const zp1=(E.ile.z1+1)*P,dv=op.anime?dt*Math.sqrt(pas):0;quais(E);viseesV=visees(E);nVoi=Math.min(VOI.length,1+E.bats.filter(b=>b.ok&&b.k!="arb").length);for(const v of VOI)roule(v,dv*2.6,zp1+5.6,zp1);
 for(const[,o]of BAT){if(o.grue)o.grue.userData.t.rotation.y=Math.sin(tv*.35+o.g.position.x)*1.2+2.4;const k=lim((t-o.nait)*3),e=k<1?1+Math.sin(k*3.14)*.12:1;const bB=op.flux&&!INT.actif()?.14:1;o.sy=(o.sy??1)+(bB-(o.sy??1))*(calme?1:Math.min(1,dt*6));o.g.scale.set(1,(k<1?Math.max(.05,k)*e:1)*o.sy,1)}
 if(!!op.flux!=basB){basB=!!op.flux;tB=t}if(t-tB<1.2)ombres();
 BATO.forEach((o,i)=>{o.position.y=-1.12+Math.sin(t*1.1+i)*.12;o.rotation.z=Math.sin(t*.9+i)*.05});
 ec.forEach(([x,z,d],i)=>{M4.makeScale(Math.max(.01,Math.sin(t*.7+d)),1,1).setPosition(x+Math.sin(t*.2+d),-1.27,z);ecume.setMatrixAt(i,M4)});ecume.instanceMatrix.needsUpdate=true;
 rep(7,i=>{const a=t*.16+i*.14,r=22+i%3*1.5;M4.compose(VA.set(CX.x+Math.cos(a)*r,13+Math.sin(t*.6+i)*.5,CX.z+Math.sin(a)*r),QA.setFromAxisAngle(HAUT,-a),SA.set(1,1+Math.sin(t*9+i)*.9,1));oi.setMatrixAt(i,M4)});oi.instanceMatrix.needsUpdate=true;
 const orage=op.tempete;if(orage!=orage0){orage0=orage;meteo(orage?-1:m0)}chute.visible=!INT.actif();if(CH&&!calme){const[n,l,h,v]=CH;rep(n,i=>{const[x,y,z,d]=ct[i],Y=24-(y+t*v*(1+.2*Math.sin(d)))%24;M4.compose(VA.set(x+(v>9?0:Math.sin(t*.8+d)*.8),Y-1,z),QA.setFromAxisAngle(HAUT,v>9?0:t+d),SA.set(l,h,l));chute.setMatrixAt(i,M4)});chute.instanceMatrix.needsUpdate=true}
 {const u=E.heli&&E.t>=E.heli&&E.bats.find(b=>b.k=="urg"),o=u&&BAT.get(u.id);gHel.visible=!!o&&INT.actif()?.id!=u.id;if(o)gHel.position.set(o.g.position.x,o.H,o.g.position.z)}
 if(heliB&&BAT.has(heliB)){const k=(t-heliT)/9,o=BAT.get(heliB),p=o.g.position;if(k<1){const y=k<.4?ease(1-k/.4):k<.6?0:ease((k-.6)/.4);helico.visible=true;helico.position.set(p.x+y*46*(k<.5?1:-1),o.H+(gHel.visible?1.5:1.7)+y*13,p.z-y*30);helico.rotation.y=k<.5?-1.9:2;helico.userData.p.rotation.y+=dt*28}else{heliB=null;helico.visible=false}}
 {let n=0;for(const[,o]of BAT)if(o.fete&&t-o.fete<3.2&&n<90){const k=t-o.fete;rep(45,i=>{if(n>=90)return;const a=i*2.4,r=(.8+i%7*.35)*k*1.7;M4.compose(VA.set(o.g.position.x+Math.cos(a)*r,o.H+.5+(4+i%5)*k-3.2*k*k,o.g.position.z+Math.sin(a)*r),QA.setFromAxisAngle(HAUT,t*5+i),SA.set(1.3,1.3,1.3));conf.setMatrixAt(n++,M4)})}conf.count=n;if(n)conf.instanceMatrix.needsUpdate=true}
 {const A=INT.actif(),I=A&&BAT.get(A.id);for(const[id,o]of BAT){if(!I){o.g.visible=true;continue}const x=o.g.position.x-I.g.position.x,z=o.g.position.z-I.g.position.z,vx=C.position.x-O.target.x,vz=C.position.z-O.target.z,n=Math.hypot(vx,vz)||1,dv=(x*vx+z*vz)/n;o.g.visible=id!=A.id&&!(dv>1&&Math.hypot(x,z)<13)}}
 RUB.image(E,op.flux,0,op.type,t);gObj.visible=!!op.objet;gCar.visible=!!op.car;sinistres(E,op,t);for(const v of VOI)v.o.visible=!!v.s&&v.s!=4&&!op.car&&!op.tempete;gCar.position.z=(E.ile.z1+1)*P+9;gEau.visible=(!E.eau&&E.t>=2*364+118||(E.cartes||[]).some(c=>c.k=="eau"))&&[2,3,4].every(i=>!E.g[E.ile.z1*N+PONT+i]);VOIS[0]=(E.ile.x1+1)*P+16.7;gVo.position.x=VOIS[0];gEau.position.z=(E.ile.z1+.4)*P;mVo.color.set(E.voisinFerme?"#3b4252":"#ffd76a");gObj.position.z=(E.ile.z1-.6)*P;const s=op.sel&&BAT.get(op.sel);cadre.visible=!!s;if(s){const b=E.bats.find(z=>z.id==op.sel),w=SERV[b.k].t*P+.35;cadre.scale.set(w,1,w);cadre.position.set(s.g.position.x,.03,s.g.position.z)}
 {const so=suivi&&typeof suivi=="object"?suivi:0,q1=so&&(INT.actif()?INT.agents():CLIC).find(z=>z[2]==so||so.n!=null&&z[2].n===so.n&&z[2].t==so.t),q0=INT.actif()?INT.points().find(z=>z[0]==suivi):null,q=q1?{x:q1[0],z:q1[1]}:q0?{x:q0[1],z:q0[2]}:INT.actif()?null:suivi&&(VEH.find(v=>v.id==suivi&&v.e<2)||PM.get(suivi));repere.visible=!!q;if(q){repere.position.set(q.X??q.x,2.5+Math.sin(t*5)*.15,q.Z??q.z);repere.rotation.y=t*2}}cadrage(E,op,t,dt);W.render(S,C);if(!calme)regle(ms)}
/* le cadrage : la vue glisse vers ce qu'on regarde */
function cadrage(E,op,t,dt){if(zB){C.zoom+=(zB-C.zoom)*(calme?1:Math.min(1,dt*5));if(Math.abs(C.zoom-zB)<.02){C.zoom=zB;zB=0}C.updateProjectionMatrix()}
 if(but){VV.copy(but).sub(O.target).multiplyScalar(Math.min(1,dt*5));O.target.add(VV);C.position.add(VV);if(O.target.distanceTo(but)<.1)but=null}
 if(Math.abs(decB-dec)>.3){dec+=(decB-dec)*(calme?1:Math.min(1,dt*9));C.setViewOffset(larg,haut,dec,0,larg,haut)}O.update()}
/* un panneau ouvert cache une partie de l'écran : la vue se recentre sur le reste */
let dec=0,decB=0;const decale=v=>{decB=v};
const tourne=a=>{const d=C.position.clone().sub(O.target).applyAxisAngle(HAUT,a);C.position.copy(O.target).add(d)},glisse=(x,z)=>{const d=new T.Vector3(C.position.x-O.target.x,0,C.position.z-O.target.z).normalize(),l=new T.Vector3(d.z,0,-d.x),v=l.multiplyScalar(x).addScaledVector(d,z).multiplyScalar(1/C.zoom);O.target.add(v);C.position.add(v)};
/* une photo de l'île, vue de face, sans curseur ni repère */
const photo=(E,L=1120,H=440)=>{const n=net,p=C.position.clone(),o=O.target.clone(),z=C.zoom,q=[larg,haut],v=nv,d=dec;nv=0;lumiere();W.setPixelRatio(1);C.clearViewOffset();dec=0;C.zoom=1.05;O.target.copy(CX);C.position.set(CX.x+70,CX.y+62,CX.z+70);C.lookAt(CX);taille(L,H);sol(E);batiments(E);ombres();W.render(S,C);let u=toile.toDataURL("image/webp",.82);if(!u.startsWith("data:image/webp"))u=toile.toDataURL("image/jpeg",.8);W.setPixelRatio(n);C.zoom=z;O.target.copy(o);C.position.copy(p);taille(...q);nv=v;nvD=-1;lumiere();return u};
const centre=()=>{but=CX.clone()};
/* entrer dans un service : le toit et les murs de devant s'effacent, la vue s'approche */
let avantZ=null;const entre=(id,e=0)=>{const o=BAT.get(id);if(!o)return 0;if(!avantZ)avantZ=[C.zoom,O.target.clone()];INT.ouvre(id,e);but=new T.Vector3(o.g.position.x,.6,o.g.position.z);zB=larg<1500?3.7:4.2;ombres();return 1},sortDe=()=>{if(!INT.actif())return;INT.ferme();zB=avantZ?.[0]??1;but=avantZ?.[1]??CX.clone();avantZ=null;ombres()};let zB=0;
/* mesure pour les essais : personnes dessinées, gens sur la chaussée, véhicules qui se touchent, personnes l'une dans l'autre, attente à l'entrée */
const mesure=E=>{const zp=(E.ile.z1+1)*P,G=[],A=new T.Matrix4;for(const k of["b","r"])for(let i=0;i<FO[k].count;i++){FO[k].getMatrixAt(i,A);const e=A.elements;G.push([e[12],e[14]])}const V=[...VOI,...PARC].filter(v=>v.o.visible).map(v=>({x:v.o.position.x,z:v.o.position.z,r:v.o.rotation.y}));let ch=0,ve=0,co=0,al=0;for(const[x,z]of G){if(z>zp+3&&z<zp+34&&Math.abs(x-CO)<LARG)ch++;if(z<zp&&z>zp-3*P&&Math.abs(x-CO)<1.5*P)al++}V.forEach((a,i)=>V.slice(i+1).forEach(b=>{const x=a.x-b.x,z=a.z-b.z,s=Math.sin(a.r),c=Math.cos(a.r);if(Math.hypot(x*c-z*s,(x*s+z*c)*.45)<.8)ve++}));G.forEach((a,i)=>G.slice(i+1).forEach(b=>{if(Math.hypot(a[0]-b[0],a[1]-b[1])<.34)co++}));if(E.essai)return G;return[G.length,ch,ve,co,al,V.filter(v=>v.z>zp&&v.z<zp+16).length]};
return{mesure,clics:()=>(INT.actif()?INT.agents():CLIC).map(([x,z,q])=>[...ecran(x,.6,z),q]),entre,sortDe,dedans:()=>INT.actif(),etage:e=>INT.etage(e),centre,info:()=>W.info.render,VOIS,photo,suit,image,decale,taille,ecran,fantome:f=>enBas?SOUS.fantome(f):fantome(f),fantomeBas:f=>SOUS.fantome(f),tourne,glisse,arrive,O,
 zoom:f=>{C.zoom=lim(C.zoom*f,O.minZoom,O.maxZoom);C.updateProjectionMatrix()},haut:id=>{const o=BAT.get(id);return o?o.H*(o.sy??1):2},pos:id=>{const p=BAT.get(id)?.g.position;return p?[p.x,p.z]:null},
 heli(id){if(!heliB&&!ferme){heliB=id;heliT=T0}},main:g=>{O.mouseButtons.LEFT=g?-1:2},
 va(id){const p=BAT.get(id)?.g.position;if(p){const d=new T.Vector3(p.x-O.target.x,0,p.z-O.target.z);O.target.add(d);C.position.add(d)}},perdu:f=>toile.addEventListener("webglcontextlost",e=>{e.preventDefault();f()}),BAT,C}}

