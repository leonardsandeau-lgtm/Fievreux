/* Ce qui passe au large ou dans le ciel, de temps en temps. Du spectacle seulement : rien ici ne change la partie. */
import{surLigne}from"./mer.js";
import*as T from"./trois.js";
import{R,B,J,V,V2,BL,FE,OR,RO,MA,rep,ease,Lot,groupe}from"./formes.js";
const lim=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),COUL=[R,J,V2,BL,"#c2409a","#4f7be0"],GR=5.5,NP=260;

export function fetes(S,P,MER){
const g=()=>{const o=groupe(0,0,0,S);o.visible=false;return o};
/* les gouttes et les étincelles : un seul maillage pour tout */
const pt=new T.InstancedMesh(new T.BoxGeometry(.24,.24,.24),new T.MeshBasicMaterial({color:BL}),NP),M4=new T.Matrix4,col=new T.Color;pt.frustumCulled=false;pt.count=0;S.add(pt);rep(NP,i=>pt.setColorAt(i,col.set(BL)));
let np=0;const point=(x,y,z,c,s=1)=>{if(np>=NP||s<=.02)return;M4.makeScale(s,s,s).setPosition(x,y,z);pt.setMatrixAt(np,M4);pt.setColorAt(np++,col.set(c))};

/* l'avion à banderole */
const avion=g(),helice=new T.Group;{const q=new Lot;q.geo(new T.CylinderGeometry(.42,.2,3,10),R,0,0,0,0,0,1.57).bo(.8,.1,4.6,J,.35,.25,0).bo(.5,.08,1.5,J,-1.35,.05,0).bo(.5,.75,.08,R,-1.35,.05,0).bl(.34,"#bfe0f2",.1,.38,0,8).bo(.05,.05,.05,FE,0,-.6,0);q.fin(avion,0);const h=new Lot;h.bo(.06,1.9,.16,FE,0,-.95,0);h.fin(helice,0);helice.position.x=1.55;avion.add(helice)}
const toile=document.createElement("canvas");toile.width=1024;toile.height=96;const tx=new T.CanvasTexture(toile);tx.colorSpace=T.SRGBColorSpace;
const bg=new T.PlaneGeometry(19,1.78,24,1),bande=new T.Mesh(bg,new T.MeshBasicMaterial({map:tx,side:T.DoubleSide}));bande.position.x=-13;avion.add(bande);{const q=new Lot;q.bo(2,.03,.03,FE,-2.5,0,0);q.fin(avion,0)}
const ecrit=t=>{const c=toile.getContext("2d");c.fillStyle=BL;c.fillRect(0,0,1024,96);c.fillStyle=R;c.fillRect(0,0,20,96);c.fillStyle="#17264f";c.textAlign="center";c.textBaseline="middle";let n=60;do c.font=`700 ${n}px Jost, sans-serif`;while(c.measureText(t).width>950&&--n>18);c.fillText(t,522,51);tx.needsUpdate=true};

/* la baleine */
const bal=g(),queue=groupe(-3.1,.1,0,bal);{const q=new Lot,c="#34557a";q.geo(new T.SphereGeometry(1.5,18,12).scale(2.1,.85,1),c,0,0,0).geo(new T.SphereGeometry(1.4,16,10).scale(2,.7,.95),"#dfe6ea",.25,-.32,0).bl(.13,"#1d1d1b",2.3,.1,1,8).bl(.13,"#1d1d1b",2.3,.1,-1,8).geo(new T.ConeGeometry(.35,1.6,8).scale(1,1,.4),c,.7,-.5,1.5,0,1.9).geo(new T.ConeGeometry(.35,1.6,8).scale(1,1,.4),c,.7,-.5,-1.5,0,-1.9);q.fin(bal,0);const k=new Lot;k.geo(new T.ConeGeometry(.7,2.2,10),c,-.6,.25,0,0,0,1.25);for(const s of[-1,1])k.geo(new T.SphereGeometry(.75,12,8).scale(.7,.18,1.1),c,-1.8,.65,s*.7,s*.5);k.fin(queue,0)}

/* le bateau-pompe */
const pompe=g();pompe.userData.flotte=1;let routeP=null,routeT=0;{const q=new Lot;q.fo([[-3,0],[-3,1],[3.7,1.25],[2.7,0]],1.9,R,0,0,-.95).bo(5.6,.1,1.7,"#f1efe8",-.1,1,0).bo(2.1,1.3,1.4,BL,-.7,1.05,0).bo(2.14,.45,1.44,"#24405e",-.7,1.65,0).bo(2.4,.14,1.6,R,-.7,2.35,0).cy(.05,1.5,MA,-1.3,2.4,0,.05,6).bl(.17,"#3f7bff",-.2,2.62,0,8).cy(.17,.6,J,1.9,1.05,0).cy(.17,.6,J,-2.4,1.05,0).geo(new T.CylinderGeometry(.09,.12,.9,8),FE,1.9,1.85,0,0,-.6).geo(new T.CylinderGeometry(.09,.12,.9,8),FE,-2.4,1.85,0,0,-.6);q.fin(pompe,0)}

/* la cigogne */
const cig=g(),ai=[-1,1].map(s=>groupe(0,.1,s*.18,cig));{const q=new Lot;q.geo(new T.SphereGeometry(.42,12,8).scale(1.6,.8,.8),BL,0,0,0).geo(new T.CylinderGeometry(.09,.13,.9,8),BL,.85,.25,0,0,0,-1.1).bl(.2,BL,1.3,.45,0,8).geo(new T.ConeGeometry(.08,.8,6),OR,1.8,.36,0,0,0,-1.75).bo(1,.05,.06,OR,-.95,-.06,.1).bo(1,.05,.06,OR,-.95,-.06,-.1).cy(.02,.55,FE,2.05,-.25,0,.02,4).geo(new T.SphereGeometry(.42,10,8).scale(1,.95,.9),"#f2b8c9",2.05,-.6,0).bl(.13,"#e9b48a",2.18,-.42,.26,8);q.fin(cig,0);ai.forEach((a,i)=>{const s=i?1:-1,k=new Lot;k.bo(.75,.05,1.1,BL,0,0,s*.55).bo(.6,.05,.55,"#262624",-.08,0,s*1.3);k.fin(a,0)})}

/* ce qu'on voit, chacun son tour */
const DUR={avion:26,baleine:15,pompe:34,cigogne:15,feu:17};
let ev=null,pro=0,file=[],an=null,vu=null,feuA=0,der="",nuit=0;
const mots=(E,n)=>{const D=E.duo;if(D){const L=[`${D.hL} salue ${D.hM}`,`${D.lui} vous regarde construire`,`${D.hL} recrute. Même vos équipes.`,`Bonne garde à ${D.moi}, signé ${D.lui}`];return L[n%L.length]}
 const L=["Hôpital cherche médecins, vue sur mer","Bravo aux équipes de nuit","Pensez au lavage des mains","Le parking est complet, venez en bateau"];return L[n%L.length]};
let nA=0,vise=[0,0];
let msg=[];const lance=(k,t,E)=>{const m=k=="avion"&&msg.shift();ev={k,t,x:Math.random(),c:m?[m[1][0],m[1][2]]:vise};der=k;if(k=="avion")ecrit(m?m[0]:mots(E,nA++))};
/* op.vu : la carte est visible et rien ne la recouvre */
function image(E,t,op){const c=E.mid&&!E.px?E.ile.x0*P-15:E.mid&&E.tri?.moi==1?39*P:(E.ile.x1+1)*P,z1=(E.ile.z1+1)*P,cx=(E.ile.x0+E.ile.x1+1)*P/2,cz=(E.ile.z0+E.ile.z1+1)*P/2,a=E.t/364|0;np=0;vise=op.c;
 if(vu!=E){vu=E;an=a;pro=t+75;file=[];feuA=E.inc?.vrai&&!E.inc.fini?1:0}
 if(a>an){if(a==an+1&&!file.includes("feu"))file.unshift("feu");an=a}
 const f=E.inc?.vrai&&!E.inc.fini?1:0;if(feuA&&!f&&!E.duo?.gaM)file.push("pompe");feuA=f;
 const ok=op.vu&&!op.tempete&&!f;if(ev&&(t-ev.t>DUR[ev.k]||t<ev.t||!ok))ev=null;
 if(ok&&!ev){if(file.length)lance(file.shift(),t,E);else if(t>pro){pro=t+95+Math.random()*75;const L=["avion","baleine","pompe",...(E.bats.some(b=>b.k=="mat"&&b.ok)?["cigogne"]:[])].filter(k=>k!=der&&(k!="pompe"||!E.duo?.gaM));lance(L[Math.random()*L.length|0],t,E)}}
 const e=ev?.k,u=ev?t-ev.t:0,k=ev?u/DUR[e]:0;avion.visible=e=="avion";bal.visible=e=="baleine";pompe.visible=e=="pompe";cig.visible=e=="cigogne";nuit=e=="feu"?ease(lim(u/1.5))*(1-ease(lim((u-DUR.feu+2)/2))):0;
 if(e=="avion"){const d=-62+k*138;avion.position.set(ev.c[0]-3+d*.707,6+Math.sin(t*.8)*.5,ev.c[1]-3-d*.707);avion.rotation.set(Math.sin(t*.9)*.08,.785,0);helice.rotation.x=t*30;const p=bg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(t*5+p.getX(i)*.7)*.16*(1-(p.getX(i)+9.5)/19));p.needsUpdate=true}
 if(e=="baleine"){const h=u<3?ease(u/3):u<10.5?1:1-ease(lim((u-10.5)/2.5)),X=cx-4+u*.5,Z=z1+15;if(ev.t!=routeT){routeT=ev.t;ev.m=MER.proche(E.mid?26*P:c+9,E.mid?4:cz-8,7)}bal.position.set(ev.m[0]-u*.3,-3.9+h*2.75+Math.sin(t*1.3)*.12*h,ev.m[1]+u*.2);bal.rotation.set(0,2.6,u>10.5?-.5*ease(lim((u-10.5)/2)):.1*Math.sin(t*1.3));queue.rotation.z=u>10.5?.7*ease(lim((u-10.5)/1.5)):Math.sin(t*2)*.18;
  for(const d of[3.6,7.4]){const s=u-d;if(s>0&&s<2.6)rep(34,i=>{const q=s-i*.022,A=i*2.4;if(q<0||q>1.7)return;const r=(.5+i%4*.22)*q;point(bal.position.x+Math.cos(A)*r,bal.position.y+1.3+5.2*q-3.4*q*q,bal.position.z+Math.sin(A)*r,BL,1-q*.4)})}}
 if(e=="pompe"){if(ev.t!=routeT){routeT=ev.t;routeP=MER.chemin([c+7,cz+54],[c+7,cz-42],3.6)||[[c+7,cz-20],[c+7,cz-42]]}const[X,Z,A]=surLigne(routeP,k*surLigne(routeP,0)[3]);pompe.position.set(X,-1.35+Math.sin(t*1.2)*.1,Z);pompe.rotation.set(Math.sin(t)*.03,A-1.5708,Math.sin(t*.8)*.02);if(u>3)for(const[b,s]of[[1.9,1],[-2.4,1]])rep(62,i=>{const q=((t*.9+i/62)%1)*1.75;point(X+2.6*q*s+Math.sin(i*7+t)*.12*q,.9+7.2*q-4.6*q*q,Z-b+Math.cos(i*5)*.22*q,i%3?BL:"#bfe0f2",.65+q*.3)})}
 if(e=="cigogne"){const m=E.bats.find(b=>b.k=="mat"&&b.ok);if(!m)ev=null;else{const mx=(m.x+1)*P,mz=(m.z+1)*P,d=(k-.5)*80,h=5.6+Math.abs(d)*.12+Math.sin(t*2)*.25;cig.position.set(mx+d*.707,h,mz-d*.707);cig.rotation.set(0,.785,0);cig.scale.setScalar(1.25);ai.forEach((o,i)=>{o.rotation.x=(i?-1:1)*Math.sin(t*6)*.6});cig.children[0].visible=true}}
 if(e=="feu")rep(5,j=>{const T0=.8+j*.62,n=u-T0;if(n<0)return;const L=3.1,r=Math.floor(n/L),q=n-r*L;if(u-q>DUR.feu-4)return;const s=Math.sin((r*7+j*3+ev.x*50)*12.9)*.5+.5,X=ev.c[0]-6+(j-2)*4.6+s*2,Z=ev.c[1]-6-(j-2)*4.6+s*2,H=3+s*4,C1=COUL[(r+j)%COUL.length],C2=COUL[(r*2+j+3)%COUL.length];
  if(q<.9)rep(5,i=>point(X,H*ease(lim(q/.9-i*.05)),Z,J,.8-i*.13));else{const v=q-.9;if(v>2)return;const R0=GR*(1-Math.exp(-2.6*v));rep(46,i=>{const y=1-2*(i+.5)/46,w=Math.sqrt(1-y*y),A=i*2.39996,rr=i%3?R0:R0*.55;point(X+Math.cos(A)*w*rr,H+y*rr-.9*v*v,Z+Math.sin(A)*w*rr,i%3?C1:C2,1.35*(1-v/2))})}});
 pt.count=np;if(np){pt.instanceMatrix.needsUpdate=true;pt.instanceColor.needsUpdate=true}}
return{image,/* un message d'un joueur passe avant le reste */message(x,p){msg.push([x,p]);file.unshift("avion");if(ev&&ev.k!="feu")ev=null},nuit:()=>nuit,essai:(k,t,E)=>lance(k,t,E),cache(){avion.visible=bal.visible=pompe.visible=cig.visible=false;pt.count=0;nuit=0}}}
