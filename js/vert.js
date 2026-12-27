/* La transition écologique, visible chez vous et en face : bacs de tri, compost, vélos, navette, potager, panneaux, pompe du port. Chaque étape ajoute quelque chose à un endroit libre. Dessin seulement. */
import*as T from"./trois.js";import{R,B,J,V,V2,BL,FE,OR,CI,MA,rep,Lot,groupe,vide}from"./formes.js";import{pers}from"./marques.js";
const cyl=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n),BLEU="#1d3f73";
const velo=(l,x,z,c,ry=0)=>{const g=groupe(0,0,0,new T.Group);const q=(X,Y)=>[x+X*Math.cos(ry),Y,z-X*Math.sin(ry)];for(const s of[-.27,.27]){const[a,b,d]=q(s,.19);l.geo(new T.TorusGeometry(.17,.022,5,12),FE,a,b,d,ry)}const m=(X,Y,w,r)=>{const[a,b,d]=q(X,Y);l.geo(new T.BoxGeometry(w,.035,.035),c,a,b,d,ry,0,r)};m(-.02,.4,.36,0);m(-.12,.3,.28,.95);m(.17,.31,.27,-1.1);const[a,b,d]=q(-.2,.47);l.bo(.17,.05,.08,FE,a,b,d,ry);const[e,f,h]=q(.22,.5);l.bo(.05,.05,.3,FE,e,f,h,ry)};
const panneau=(l,x,y,z,w=1.5,d=.95)=>l.geo(new T.BoxGeometry(w,.06,d),BLEU,x,y,z,0,.5).geo(new T.BoxGeometry(w+.08,.04,d+.08),BL,x,y-.04,z,0,.5).bo(.05,y-.1,.05,FE,x,0,z);
const P2=2.2;
/* une pièce par étape : elle tient sur une ou deux cases */
const D={
dech1:l=>{["#197754",B,J].forEach((c,i)=>{const x=-.6+i*.6;l.bo(.44,.62,.44,c,x,.08,0).bo(.5,.09,.5,FE,x,.7,0);for(const s of[-.14,.14])l.geo(cyl(.07,.07,.05,8),FE,x+s,.08,.2,0,0,1.571)})},
dech2:l=>{D.dech1(l);["#c22d25","#f0b91e"].forEach((c,i)=>l.bo(.5,.45,.45,c,-.35+i*.7,.05,-.75).bo(.54,.06,.49,BL,-.35+i*.7,.5,-.75));l.bo(1.7,1.05,.06,BL,0,0,-1.05)},
dech3:l=>{l.bo(1.7,.12,1.7,"#b9a98a",0,0,0);for(const a of[-.8,.8])for(const b of[-.8,.8])l.cy(.05,1.5,MA,a,.1,b,.05,6);l.geo(new T.BoxGeometry(1.95,.08,1.95),V2,0,1.65,0,0,.12);l.bo(.8,.3,.45,B,-.3,.12,-.4).bo(.8,.35,.1,BL,-.3,.42,-.6).bo(.42,.4,.42,OR,.45,.12,.35).bo(.42,.4,.1,OR,.45,.5,.15).bo(.5,.38,.06,FE,-.45,.5,.5).bo(.06,.35,.06,FE,-.45,.12,.5);pers(l,.1,.75,"#1b7350",2)},
repas1:l=>{for(const z of[-.55,0,.55]){l.bo(1.7,.2,.36,"#8a5a3c",0,0,z);rep(5,i=>l.bl(.13,[V2,"#4f9f5c",R,V2,OR][(i+z*4|0)%5]||V2,-.68+i*.34,.26,z,7))}l.cy(.18,.35,CI,.95,0,.75,.15,9)},
repas2:l=>{D.repas1(l);l.bo(.9,.5,.6,OR,0,.12,-1.15).bo(.85,.12,.55,"#c98d63",0,.6,-1.15);rep(6,i=>l.bl(.12,[R,V2,J][i%3],-.3+i%3*.3,.75,-1.3+(i/3|0)*.28,7));pers(l,-.85,-1.1,"#197754",1,0,{toq:"#e2c27a"})},
repas3:l=>{D.repas1(l);l.bo(1.6,.9,1,"#197754",0,.12,-1.4).bo(1.62,.25,1.02,BL,0,.45,-1.4).geo(new T.BoxGeometry(1.7,.06,.6),J,0,1.12,-.75,0,.35).cy(.35,.09,BL,0,1.05,-1.4,.35,14).bl(.2,V2,0,1.18,-1.4,8);pers(l,-.5,-.85,BL,0);pers(l,.55,-.8,CI,2)},
traj1:l=>{l.bo(1.9,.07,1,"#cfcabd",0,0,0);for(const s of[-.88,.88])l.cy(.04,1.25,FE,s,0,-.42,.04,6);l.geo(new T.BoxGeometry(2.05,.06,1.15),V2,0,1.28,-.05,0,-.14);rep(4,i=>velo(l,-.66+i*.44,.08,[R,B,J,CI][i],1.45))},
traj2:l=>{D.traj1(l);const z=1.35;l.bo(2.3,.75,.95,BL,0,.22,z).bo(2.32,.2,.97,V2,0,.3,z).bo(2.1,.32,.97,"#33506e",0,.58,z).bo(2.2,.07,.85,BL,0,.97,z);for(const a of[-.7,.7])for(const b of[-.46,.46])l.geo(cyl(.17,.17,.1),FE,a,.17,z+b,0,1.571);l.bo(.18,.7,.14,V2,1.4,0,z).bo(.12,.12,.02,J,1.4,.48,z+.08)},
traj3:l=>{D.traj2(l);l.bo(2.2,.06,.7,"#c8553d",0,0,-1.15).bo(.5,.02,.06,BL,-.4,.07,-1.15).bo(.5,.02,.06,BL,.5,.07,-1.15);velo(l,0,-1.15,J,0);l.cy(.05,1.5,FE,1.2,0,-.8,.05,6).geo(cyl(.24,.24,.05,16),B,1.2,1.5,-.8,0,1.571)},
ener1:l=>{l.bo(.7,1.15,.45,"#e9e8e4",0,0,0).bo(.5,.35,.03,"#262624",0,.65,.23).bo(.36,.05,.02,V2,0,.8,.25).cy(.05,1.5,FE,.6,0,0,.05,6).bl(.12,BL,.6,1.5,0,8).cy(.22,.03,BL,.6,1.62,0,.22,12)},
ener2:l=>{D.ener1(l);for(const s of[-1,-.55])l.bo(.12,1,.9,s<-.8?"#f0c84a":BL,s,.05,0);l.bo(.9,.5,.55,"#f0c84a",-.8,0,.85).bo(.92,.06,.57,BL,-.8,.22,.85);pers(l,.35,.7,OR,1,0,{toq:J})},
ener3:l=>{for(const z of[-.75,.35])for(const x of[-.85,.85])panneau(l,x,.75,z);l.cy(.42,.8,V,1.75,0,.9,.42,14).cy(.44,.1,J,1.75,.8,.9,.44,14).bo(.2,.2,1.5,"#5b9bcf",1.75,.12,1.9)},
soins1:l=>{rep(4,i=>{const x=-.55+i%2*.5,z=-.2+(i/2|0)*.4;l.cy(.15,.85,BL,x,.06,z,.15,10).cy(.13,.16,"#23479a",x,.91,z,.06,10)});l.bo(1.15,.06,.95,FE,-.3,0,0).bo(.05,.5,.95,FE,-.88,.05,0);l.geo(new T.TorusGeometry(.2,.05,6,14),R,.7,.75,0).cy(.05,.65,FE,.7,0,0,.05,6)},
soins2:l=>{D.soins1(l);rep(6,i=>l.bo(.5,.18,.34,i%2?"#8fd0c4":"#b9c4c9",.75,.02+i%3*.19,.75+(i/3|0)*.4));},
soins3:l=>{D.soins2(l);l.bo(.95,.75,.45,"#197754",-.5,.02,1).bo(.5,.13,.03,BL,-.5,.36,1.24).bo(.13,.5,.03,BL,-.5,.18,1.24)}};
export const GENRES=Object.keys(D);
/* où : des cases libres près des bâtiments, dans la partie visible. occ(x,z) : libre */
export function vert(S){const G=groupe(0,0,0,S);let cle="";
 return{G,image(E,libre){const n=E.eco?.n||{},a=E.eco?.a||{},L=["soins","ener","traj","repas","dech"].flatMap(k=>{const v=Math.min(3,(n[k]||0)+(a[k]?.v>50?1:0));return v?[k+v]:[]}),c=L.join()+"|"+(E.netV||0)+"|"+E.bats.length;if(c==cle)return;cle=c;vide(G);if(!L.length)return;const l=[],pr=new Set;
  for(const k of L){let m=null;const w=k.startsWith("ener3")||/traj[23]|repas|dech3/.test(k)?2:1;const C=libre(w,pr,k);if(!C)continue;for(let j=0;j<w;j++)for(let i=0;i<w;i++)pr.add(C[0]+i+","+(C[1]+j));const g=groupe((C[0]+w/2)*P2,.03,(C[1]+w/2)*P2,G),q=new Lot;D[k](q);q.fin(g);g.scale.setScalar(w>1?1.25:1);l.push(g)}},
  essai(k){const g=groupe(0,0,0,G),q=new Lot;D[k](q);q.fin(g);return g}}}
