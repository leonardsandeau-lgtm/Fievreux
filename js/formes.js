/* La boîte à formes : volumes de couleur, signes des toits, véhicules. Aucune règle du jeu ici. */
import*as T from"./trois.js";
export const R="#c22d25",B="#23479a",J="#f0b91e",V="#197754",V2="#4fae88",BL="#ffffff",GR="#e4e2db",G2="#bdbbb3",FE="#262624",VI="#6a3f9c",OR="#e0752d",RO="#f2a7c0",CI="#7fb2d9",CR="#f6f5f0",MA="#8a4b12";
export const PEAU=["#f0c9a8","#e8b28c","#c98d63","#8a5a3c"],CHE=["#1e1512","#6b3f22","#b5651d","#d2d1cc","#3a2418"];

export const rep=(n,f)=>{for(let i=0;i<n;i++)f(i)},ease=x=>x*x*(3-2*x);
export const mat=new T.MeshLambertMaterial({vertexColors:true}),lampe=new T.MeshLambertMaterial({vertexColors:true,emissive:"#ffb52e",emissiveIntensity:0});
export class Lot{constructor(){this.a=[];this.b=[]}
 geo(q,c,x=0,y=0,z=0,ry=0,rx=0,rz=0,lum=0){q=q.index?q.toNonIndexed():q;q.deleteAttribute("uv");q.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,"YXZ")).setPosition(x,y,z));const k=new T.Color(c),n=q.attributes.position.count,f=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(f,i*3);q.setAttribute("color",new T.BufferAttribute(f,3));(lum?this.b:this.a).push(q);return this}
 bo(w,h,d,c,x,y,z,ry=0,l=0){return this.geo(new T.BoxGeometry(w,h,d),c,x,y+h/2,z,ry,0,0,l)}
 cy(r,h,c,x,y,z,r2=r,n=16,l=0){return this.geo(new T.CylinderGeometry(r2,r,h,n),c,x,y+h/2,z,0,0,0,l)}
 bl(r,c,x,y,z,n=12,l=0){if(n<9&&(c==V||c==V2))n=9;return this.geo(new T.SphereGeometry(r,n,n*.7|0),c,x,y,z,0,0,0,l)}
 to(r,e,c,x,y,z,ry=0,rx=0,arc=6.284){return this.geo(new T.TorusGeometry(r,e,8,26,arc),c,x,y,z,ry,rx)}
 fo(pts,e,c,x,y,z,ry=0,rx=0){const s=pts instanceof T.Shape?pts:new T.Shape(pts.map(p=>new T.Vector2(...p)));return this.geo(new T.ExtrudeGeometry(s,{depth:e,bevelEnabled:false}),c,x,y,z,ry,rx)}
 fin(p,omb=1,ma=mat){const o=new T.Group;for(const[l,m]of[[this.a,ma],[this.b,lampe]])if(l.length){const q=new T.Mesh(T.mergeGeometries(l),m);l.forEach(g=>g.dispose());q.castShadow=!!omb;q.receiveShadow=true;o.add(q)}p.add(o);return o}}

export const vide=g=>{g.traverse(o=>{if(o.isMesh||o.isInstancedMesh){o.geometry.dispose();o.dispose?.()}});g.clear()};
export const groupe=(x=0,y=0,z=0,p)=>{const g=new T.Group;g.position.set(x,y,z);p?.add(g);return g};
export const clim=(f,x,y,z)=>f.bo(1.1,.6,1.1,"#d9d7cf",x,y,z).cy(.4,.05,"#55554f",x,y+.6,z).bo(.7,.03,.1,"#d9d7cf",x,y+.65,z).bo(.1,.03,.7,"#d9d7cf",x,y+.65,z);
const coeur=new T.Shape;coeur.moveTo(0,-.9);coeur.bezierCurveTo(-1.9,.3,-.9,1.4,0,.55);coeur.bezierCurveTo(.9,1.4,1.9,.3,0,-.9);
const croix=(q,y,c,e=1)=>q.bo(1*e,.16,2.8*e,c,0,y,0).bo(2.8*e,.16,1*e,c,0,y,0),litT=(q,y,c)=>q.bo(1.5,.3,2.8,"#8d8b85",0,y+.2,0).bo(1.4,.25,2.7,BL,0,y+.5,0).bo(1.45,.25,1.6,c,0,y+.65,.5).bo(.9,.2,.5,"#e9f2f8",0,y+.75,-.9).bo(1.6,1.1,.1,"#c98d63",0,y+.2,-1.42);
const face=.785;export const SIG={
repos:(q,y)=>{q.cy(.05,1.6,MA,.8,y,-.6).cy(1.1,.5,B,.8,y+1.5,-.6,.02,10).bo(.8,.12,2,"#c98d63",-.7,y+.4,.2).bo(.8,.8,.12,"#c98d63",-.7,y+.45,-.8)},
self:(q,y)=>q.geo(new T.CylinderGeometry(1.35,1.1,.18,26),BL,0,y+1.3,0,face,1.1).geo(new T.CylinderGeometry(.75,.75,.24,22),OR,.04,y+1.33,.04,face,1.1).cy(.12,.8,"#9c9b95",0,y,0),
creche:(q,y)=>q.bo(1,1,1,R,-.8,y,.5).bo(1,1,1,B,.7,y,.5).geo(new T.CylinderGeometry(.02,.8,1,4),J,0,y+1.5,.5,face).bl(.45,J,.9,y+.45,-1),
loge:(q,y,H)=>{const n=Math.floor(H-.4);rep(n,e=>rep(3,i=>q.bo(1,.07,.6,CR,-1.35+i*1.35,.45+e,2.5).bo(1,.36,.06,[R,J,B,V][(e+i)%4],-1.35+i*1.35,.5+e,2.78)));q.bo(1,.8,1,"#d9d7cf",1,y,-1)},
sortie:(q,y)=>q.fo([[-1.3,.35],[.1,.35],[.1,1],[1.3,0],[.1,-1],[.1,-.35],[-1.3,-.35]],.3,BL,-.1,y+1.15,-.1,face),
garde:(q,y)=>q.fo([[-1,1],[1,1],[1,-.1],[0,-1.2],[-1,-.1]],.4,BL,-.1,y+1.3,-.1,face).fo([[-.6,.6],[.6,.6],[.6,-.05],[0,-.7],[-.6,-.05]],.45,J,-.09,y+1.3,-.09,face),
jour:(q,y)=>{q.bl(.75,J,0,y+1.4,0,18);rep(8,i=>q.geo(new T.BoxGeometry(.18,.55,.18),J,Math.cos(i*.785)*1.2*.707,y+1.4+Math.sin(i*.785)*1.2,-Math.cos(i*.785)*1.2*.707,face,0,i*.785-1.57))},
med10:(q,y)=>litT(q,y,B),ger8:(q,y)=>litT(q,y,J),salle:(q,y)=>croix(q,y,BL),
uhcd:(q,y)=>q.geo(new T.CylinderGeometry(1.25,1.25,.25,28),BL,0,y+1.35,0,face,1.57).bo(.14,.85,.1,FE,.12,y+1.35,.12,face).geo(new T.BoxGeometry(.65,.14,.1),FE,.33,y+1.38,-.09,face),
psy:(q,y)=>q.bo(.3,2.5,.3,BL,0,y+.15,0,face).to(.8,.16,BL,0,y+1.75,0,face,3.14,3.14).bo(.32,.55,.32,BL,.566,y+1.7,-.566,face).bo(.32,.55,.32,BL,-.566,y+1.7,.566,face).bo(.9,.14,.3,BL,0,y+.1,0,face),
cerf:(q,y)=>{q.fo([[0,-1.15],[.85,.25],[0,1.05],[-.85,.25]],.14,J,.1,y+1.75,.1,face).fo([[0,-1.1],[.8,.25],[0,.25]],.18,R,.09,y+1.75,.09,face).fo([[0,1],[0,.25],[-.8,.25]],.18,CI,.09,y+1.75,.09,face);rep(5,i=>q.bo(.3,.12,.06,[R,J,CI,BL,V2][i],-.16-i*.17+(i%2)*.12,y+.62-i*.09,.16+i*.17,face,0,i*.5))},
feuille:(q,y)=>{q.cy(.07,1.9,"#8a4b12",0,y,0,.07,8);for(const[a,b,s]of[[.42,1.05,1],[-.42,1.45,-1],[.36,1.95,1],[-.1,2.45,-.3]])q.fo([[0,-.62],[.3,-.1],[.2,.4],[0,.66],[-.2,.4],[-.3,-.1]],.12,s>0?"#cfe0a6":BL,a*.75,y+b,-a*.75,face,0,-s*.9);q.cy(.8,.1,"#f3f0e6",0,y,0,.8,20)},
labo:(q,y)=>q.cy(.95,.9,BL,0,y+.3,0,.3,20).cy(.3,.7,BL,0,y+1.2,0,.3,16).cy(.42,.12,BL,0,y+1.9,0).cy(.98,.42,"#c2409a",0,y+.02,0,.98,20),
mmg:(q,y)=>q.geo(new T.CylinderGeometry(1.25,1.25,.2,28),BL,0,y+1.35,0,face,1.57).to(.6,.2,B,.12,y+1.35,.12,face+.0,0,4.2),
irm:(q,y)=>q.to(1.05,.42,BL,0,y+1.4,0,face).bo(.7,.18,2.6,CI,.3,y+.95,.3,face).bo(.6,.5,.6,"#9c9b95",0,y,0,face),
dial:(q,y)=>q.bl(.95,R,0,y+1,0,18).geo(new T.ConeGeometry(.78,1.3,18),R,0,y+2,0),
smr:(q,y)=>{for(const s of[-.5,.5]){q.bo(2.8,.1,.1,"#55554f",0,y+1,s);rep(3,i=>q.bo(.1,1,.1,"#55554f",-1.2+i*1.2,y,s))}q.cy(.26,.55,BL,0,y+.35,0,.18,10).bl(.2,PEAU[2],0,y+1.1,0).bo(.3,.4,.2,B,0,y,0)},
mat:(q,y)=>{q.geo(new T.SphereGeometry(1,20,12,0,6.3,1.57,1.57),BL,0,y+1.25,0).geo(new T.SphereGeometry(1.02,20,12,0,3.14,0,1.57),R,0,y+1.27,0,1.57);for(const[a,b]of[[-.6,-.5],[.6,-.5],[-.6,.5],[.6,.5]])q.geo(new T.CylinderGeometry(.26,.26,.12,14),FE,a,y+.26,b,0,1.57)},
cardio:(q,y)=>q.fo(coeur,.5,BL,-.18,y+1,-.18,face),
rea:(q,y)=>{q.bo(2.6,1.7,.3,"#0a1536",0,y+.5,0,face);[[-1,0,.6],[-.55,.3,.3],[-.25,-.35,.3],[.1,.45,.3],[.4,-.1,.3],[.85,0,.6]].forEach(([a,b,l])=>q.bo(l,.12,.08,V2,a*.707+.13,y+1.3+b,-a*.707+.13,face,1));q.bo(.3,.5,.3,"#55554f",0,y,0,face)},
cancer:(q,y)=>q.to(.62,.2,BL,0,y+2,0,face,0,3.14).geo(new T.BoxGeometry(.38,2.3,.22),BL,-.12,y+1,.12,face,0,.5).geo(new T.BoxGeometry(.38,2.3,.22),BL,.12,y+1,-.12,face,0,-.5),
rech:(q,y)=>{q.bl(.38,J,0,y+1.4,0);rep(3,i=>q.geo(new T.TorusGeometry(1.25,.07,8,30),BL,0,y+1.4,0,i*1.05,1.1,.3))},
fac:(q,y)=>q.bo(2.6,.16,2.6,FE,0,y+1.25,0,face).cy(.85,.75,FE,0,y+.5,0,.85,18).bo(.08,.9,.08,J,1.2,y+.5,.6).bl(.18,J,1.2,y+.5,.6)};

export function grue(h){const g=new T.Group,c=new Lot,n=Math.ceil(h);rep(n,i=>{for(const a of[-.2,.2])for(const b of[-.2,.2])c.bo(.1,1,.1,J,a,i,b);c.bo(.56,.07,.56,"#d9a30c",0,i+.9,0)});c.fin(g);const t=groupe(0,n+.2,0,g),b=new Lot;b.bo(.7,.7,.8,R,0,-.3,0).bo(5.4,.2,.2,J,2,.1,0).bo(5.4,.07,.07,J,2,.6,0).bo(.9,.6,.6,"#55554f",-1.2,-.15,0).bo(.05,2.2,.05,FE,3.8,-2,0).bo(.8,.5,.5,OR,3.8,-2.5,0);rep(6,i=>b.bo(.06,.5,.06,J,-.5+i*.9,.15,0));b.fin(t);g.userData.t=t;return g}
const roues=(q,X,Z,r=.24)=>{for(const x of[-X,X])for(const z of Z)q.geo(new T.CylinderGeometry(r,r,.16,18),FE,x,r,z,0,0,1.57).geo(new T.CylinderGeometry(r*.55,r*.55,.18,10),"#c9c7bf",x,r,z,0,0,1.57)};
export function auto(c,am){const q=new Lot,VI1="#6f8bb5";
 if(am){q.bo(1.05,1,2.3,BL,0,.22,-.2).bo(.98,.42,.8,BL,0,.22,1.3).fo([[-.35,0],[.42,0],[.12,.46],[-.35,.46]],.96,BL,.48,.62,1.26,-1.57).bo(1.07,.16,2.95,R,0,.55,.22).bo(1.075,.05,2.95,"#1f6fd0",0,.44,.22).geo(new T.BoxGeometry(.84,.5,.03),VI1,0,.86,1.55,0,-.58).bo(.02,.3,.42,VI1,.49,.76,1.15).bo(.02,.3,.42,VI1,-.49,.76,1.15).bo(.02,.32,.8,"#9fb6d6",.53,.82,-.55).bo(.02,.32,.8,"#9fb6d6",-.53,.82,-.55);
  for(const s of[-1,1])q.bo(.02,.34,.1,R,s*.54,.8,.45).bo(.02,.1,.34,R,s*.54,.92,.45).bo(.12,.12,.08,FE,s*.58,.82,1.42).bo(.12,.16,.04,"#c22d25",s*.42,.45,-1.36);
  q.bo(.86,.86,.03,"#eceae3",0,.3,-1.36).bo(.02,.86,.05,"#8d8b85",0,.3,-1.37).bo(.3,.22,.04,VI1,-.24,.82,-1.38).bo(.3,.22,.04,VI1,.24,.82,-1.38).bo(1,.12,.08,"#8d8b85",0,.18,1.72).bo(.9,.1,.1,"#8d8b85",0,.16,-1.42).bo(.5,.08,.5,"#d9d7cf",0,1.22,-.7);roues(q,.45,[-.75,1.15])}
 else{q.bo(1,.36,2.1,c,0,.2,0).bo(.96,.08,2,c,0,.55,0).fo([[-.72,0],[.62,0],[.3,.4],[-.5,.4]],.86,VI1,.43,.62,-.08,-1.57).bo(.82,.05,.86,c,0,1.01,-.18).bo(.88,.38,.05,c,0,.62,-.12);
  for(const s of[-1,1])q.bo(.02,.03,.16,FE,s*.505,.46,-.3).bo(.1,.08,.06,c,s*.54,.62,.42).bo(.2,.09,.03,"#c22d25",s*.34,.42,-1.05);
  q.bo(.96,.1,.08,"#55554f",0,.16,1.04).bo(.96,.1,.08,"#55554f",0,.16,-1.04).bo(.4,.09,.02,BL,0,.3,1.09).bo(.4,.09,.02,J,0,.3,-1.09).bo(.5,.1,.02,FE,0,.42,1.055);roues(q,.46,[-.68,.68])}
 q.bl(.09,"#fff1c4",-.34,.42,am?1.7:1.05,8,1).bl(.09,"#fff1c4",.34,.42,am?1.7:1.05,8,1);return q.fin(new T.Group,0)}
export const OBM=[(q)=>q.bl(.7,BL,0,.6,0).bl(.5,BL,0,1.55,0).cy(.5,.08,FE,0,1.95,0).cy(.33,.5,FE,0,2,0).geo(new T.ConeGeometry(.09,.5,8),OR,.3,1.6,.45,face,1.57).cy(.45,.14,R,0,1.15,0),
q=>q.cy(1.1,.02,"#7f9cb2",0,.01,0).cy(.05,1.7,FE,0,0,0).cy(1.1,.55,J,0,1.5,0,.02,10),
q=>q.geo(new T.BoxGeometry(1.1,1.1,.06),R,0,3.2,0,face,0,.785).bo(.03,2.6,.03,"#55554f",0,0,0),
q=>rep(7,i=>{const a=i*.9;q.cy(.04,.7,V,Math.cos(a)*.6,0,Math.sin(a)*.6).bl(.2,[R,J,RO][i%3],Math.cos(a)*.6,.8,Math.sin(a)*.6,8)}),
q=>{q.cy(1.2,.12,"#5fae62",0,0,0);rep(12,i=>q.bl(.12,[R,BL,J][i%3],Math.cos(i*2.4)*(.2+i*.08),.18,Math.sin(i*2.4)*(.2+i*.08),7))},
q=>{q.cy(.06,2.2,MA,-1.6,0,1.6).cy(.06,2.2,MA,1.6,0,-1.6);rep(7,i=>q.geo(new T.ConeGeometry(.22,.45,4),[R,J,B][i%3],-1.35+i*.45,1.95-.3*Math.sin((i+.5)/7*3.14),1.35-i*.45,face,3.14))},
q=>{q.bo(.8,.14,1.9,BL,-.6,.25,0).bo(.8,.14,1.9,CI,.9,.25,.3).cy(.05,2.1,MA,.1,0,0);q.cy(1.3,.5,R,.1,1.9,0,.02,12)},
q=>{q.bo(1.7,.9,.9,BL,0,.25,0).bo(1.75,.2,.95,RO,0,.6,0).cy(.05,2,MA,.5,.9,0).cy(1,.45,B,.5,2.1,0,.02,10).geo(new T.ConeGeometry(.2,.5,10),"#c98d63",-.5,1.35,0,0,3.14).bl(.24,RO,-.5,1.7,0);for(const s of[-.5,.5])q.geo(new T.CylinderGeometry(.24,.24,.1,14),FE,s,.24,.5,0,1.57)},
q=>{q.bo(3.2,1.15,1.2,J,0,.3,0).bo(3.24,.12,1.24,FE,0,.7,0);rep(4,i=>q.bo(.55,.4,1.26,"#17326f",-1.1+i*.72,.92,0));for(const a of[-1,1])for(const b of[-.6,.6])q.geo(new T.CylinderGeometry(.28,.28,.14,14),FE,a,.28,b,0,1.57)},
q=>{q.cy(1,.5,OR,-.6,0,0,.1,12);rep(3,i=>q.geo(new T.SphereGeometry(.42-i*.07,14,9).scale(1,.8,1),OR,.6+i*.6,.32,.5-i*.3).cy(.05,.2,V,.6+i*.6,.6-i*.04,.5-i*.3))},
q=>q.bo(1.9,.1,.6,"#6b4a2f",0,.5,0).bo(1.9,.5,.08,"#6b4a2f",0,.6,-.26).bo(.1,.5,.5,"#44443f",-.8,0,0).bo(.1,.5,.5,"#44443f",.8,0,0).cy(1,.02,"#73858f",.2,.01,1),
q=>{q.cy(.16,.5,MA,0,0,0);rep(3,i=>q.cy(1.15-i*.28,1.1,[V,"#1b7350",V][i],0,.4+i*.75,0,.05,12));rep(16,i=>q.bl(.09,[J,R,BL,CI][i%4],Math.cos(i*2.4)*(1.05-i*.055),.55+i*.14,Math.sin(i*2.4)*(1.05-i*.055),6,1));q.bl(.2,J,0,3.1,0,8,1)}];

export function helicoptere(){const helico=new T.Group;let pale;{const q=new Lot;q.geo(new T.SphereGeometry(.85,18,12).scale(1,.85,1.35),OR,0,.95,.2).geo(new T.SphereGeometry(.87,18,12,0,3.14,.5,1.2).scale(1,.85,1.36),"#bfe0f2",0,.96,.22).geo(new T.CylinderGeometry(.13,.3,2.4,10),OR,0,1.05,-1.9,0,-1.57).bo(.1,.9,.45,R,0,1,-3).cy(.09,.5,FE,0,1.6,.1);for(const s of[-1,1])q.bo(.09,.09,2.2,FE,s*.55,0,.2).bo(.07,.4,.07,FE,s*.5,.05,-.3).bo(.07,.4,.07,FE,s*.5,.05,.7);q.fin(helico,0);const p=new Lot;p.bo(5,.05,.22,"#44443f",0,0,0).bo(.22,.05,5,"#44443f",0,0,0);pale=p.fin(helico,0);pale.position.set(0,2.12,.1);helico.scale.setScalar(.8);helico.userData.p=pale}
return helico}
/* les couleurs du mois : ciel, mer, sol, allées, feuillages */
export const MOIS=[
{s:"hiver",ci:"#c3d6e8",me:"#6d93b0",co:"#a9b7c4",so:"#e6ebf2",tr:"#cfd6e2",as:[60,14,24,"#f6e3a8"],ar:["#8fa0b4",["#fff"]]},
{s:"hiver",ci:"#a9b8c6",me:"#5d7f97",co:"#7f8f94",so:"#cdd3c9",tr:"#c6cbd0",as:[60,8,0,"#fff"],ar:["#8a7a68",["#9c8d7b"]],nu:1},
{s:"printemps",ci:"#b4d8ee",me:"#5f9cc0",co:"#7d9c74",so:"#bdd0a4",tr:"#d9dcd0",as:[40,-4,28,"#f5cf5a"],ar:["#7fae6a",["#a8cf86","#c6dd9b"]]},
{s:"printemps",ci:"#bfe0f2",me:"#5fa6c4",co:"#6d9a72",so:"#b1d197",tr:"#dfe0d6",as:[30,-10,29,"#f5cf5a"],ar:["#e58fb0",["#f2a7c0","#fff","#f7c6d6"]]},
{s:"printemps",ci:"#a4d6f0",me:"#4f9fc6",co:"#4f8f5c",so:"#98c97a",tr:"#dfe0d0",as:[20,-20,30,"#f0b91e"],ar:["#2f8f55",["#4fae88","#6cc07a"]]},
{s:"ete",ci:"#86c8ee",me:"#3f97c8",co:"#4f8a52",so:"#b8cc7c",tr:"#e6e0c4",as:[10,-34,32,"#f0b91e"],ar:["#1b7350",["#3f9f62","#4fae88"]]},
{s:"ete",ci:"#6fbdec",me:"#2f8fc6",co:"#5e8a4a",so:"#d6c988",tr:"#eadfbe",as:[0,-44,36,"#f5c21a"],ar:["#1b7350",["#3a8f55","#4fae88"]]},
{s:"ete",ci:"#f3c98a",me:"#4a93b4",co:"#9a8d55",so:"#dcbf76",tr:"#ecdcb4",as:[0,-40,46,"#f08a1e"],ar:["#5f7f3a",["#86984a","#a5a552"]]},
{s:"automne",ci:"#a9d0e6",me:"#4f8fb2",co:"#8a9455",so:"#c9bf82",tr:"#e2d6b8",as:[30,-14,30,"#f0b91e"],ar:["#7f9a3f",["#c9b63e","#f0b91e","#9fb04a"]]},
{s:"automne",ci:"#e9c7a0",me:"#557f98",co:"#a56a35",so:"#c49a62",tr:"#dccbb0",as:[44,4,31,"#e0752d"],ar:["#b5451f",["#e0752d","#f0b91e","#c22d25"]]},
{s:"automne",ci:"#b3b6b8",me:"#5c7280",co:"#7d766c",so:"#a89a80",tr:"#c4bdb0",as:[60,14,0,"#fff"],ar:["#7a6450",["#8f7760"]],nu:1},
{s:"hiver",ci:"#5b6c9c",me:"#2f4a78",co:"#8a96b8",so:"#dfe5f0",tr:"#c4cce0",as:[560,-6,20,"#f6f0d8"],ar:["#7f90ac",["#fff"]]}];
