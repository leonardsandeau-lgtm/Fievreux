/* Les jardins : cinq modèles d'une case, orientables. Chacun a un effet léger, plafonné dans le moteur. */
import*as T from"./trois.js";
import{rep,R,B,J,V,V2,BL,FE,OR,CI,VI,RO,MA}from"./formes.js";
/* us : confiance des habitants. so : confiance des soignants. pres : gain en plus à trois cases d'un service de séjour */
export const JARDINS={
banc:{nom:"Square",us:1.2,so:0,quoi:"Un banc à l'ombre d'un arbre. Dans le jeu, les services voisins gagnent un peu de confiance des habitants."},
soin:{nom:"Jardin de soins",us:1.2,so:0,pres:1.2,quoi:"Un chemin en boucle, sans escalier, avec une rampe pour se tenir. Les bacs de plantes sont surélevés : on jardine depuis un fauteuil roulant. Dans le jeu, son effet double à moins de quatre cases de la médecine, de la gériatrie ou de la réadaptation."},
potager:{nom:"Potager",us:.6,so:.8,quoi:"Quatre carrés de légumes cultivés par les équipes et les patients. L'épouvantail porte une blouse du docteur Roche."},
terrasse:{nom:"Terrasse",us:.4,so:1,quoi:"Des tables où les équipes prennent leur pause, les jours où elles en ont une."},
fumeurs:{nom:"Coin fumeurs",us:-.6,so:1,quoi:"Un abri et un cendrier, sous un panneau qui interdit de fumer. Les équipes apprécient d'y discuter. Les usagers se plaignent de la fumée."}};
export const MODJ=b=>JARDINS[b.mod]?b.mod:"banc";
const SEJ=["med","ger","smr"];
/* ce que les jardins ajoutent aux deux confiances */
export function effetsJ(E,SERV){let us=0,so=0;for(const b of E.bats)if(b.k=="arb"&&b.ok){const D=JARDINS[MODJ(b)];us+=D.us;so+=D.so;if(D.pres&&E.bats.some(z=>SEJ.includes(z.k)&&z.ok&&distJ(b,z,SERV[z.k].t)<=3))us+=D.pres}return{us:Math.max(-4,Math.min(9,us)),so:Math.min(5,so)}}
const distJ=(b,z,t)=>Math.max(0,z.x-b.x,b.x-z.x-t+1)+Math.max(0,z.z-b.z,b.z-z.z-t+1);

/* ---------- le dessin. Le devant est vers +z ; le quart de tour se fait sur le groupe */
const BOIS="#c98d63",TERRE="#6b4a32",DALLE="#e6e0d2",H="#6cc07a";
const banc=(q,x,z,ry=0)=>{const c=Math.cos(ry),s=Math.sin(ry),p=(w,h,d,k,X,Y,Z)=>q.bo(w,h,d,k,x+X*c+Z*s,Y,z-X*s+Z*c,ry);for(const e of[-.13,0,.13])p(1.15,.05,.1,BOIS,0,.32,e);for(const e of[0,.15])p(1.15,.1,.05,BOIS,0,.45+e,-.21);for(const e of[-.46,.46]){p(.06,.32,.34,FE,e,.02,0);p(.06,.4,.06,FE,e,.32,-.24);p(.06,.05,.36,FE,e,.52,-.02)}};
const fleurs=(q,x,z,l,p,n,C,nu)=>{q.bo(l,.08,p,TERRE,x,.02,z);if(nu)return;rep(n,i=>{const X=x-l/2+.09+(l-.18)*(i/(n-1||1)),Z=z+((i*7)%3-1)*p*.22;q.bo(.03,.13,.03,V2,X,.08,Z).bl(.065,C[i%C.length],X,.25,Z,6)})};
const arbre=(q,x,z,s,m)=>{q.cy(.09*s,1*s,MA,x,0,z,.06*s,7);const F=m.nu?[[0,1.35,0,.36],[.2,1.6,.1,.22]]:[[0,1.3,0,.52],[.28,1.55,.12,.36],[-.24,1.62,-.08,.32]];F.forEach(([X,Y,Z,r],i)=>q.bl(r*s,m.neige?"#eef3f7":m.nu?(i?"#8f7f70":"#7d6d5f"):i?m.ar[1][i%m.ar[1].length]:m.ar[0],x+X*s,Y*s,z+Z*s,9))};
const haie=(q,x,z,l,p,m)=>q.bo(l,.42,p,m.neige?"#dfe7ec":"#2b7a60",x,.02,z).bo(l+.03,.1,p+.03,m.neige?"#ffffff":V2,x,.4,z);
const L={
banc(q,m){q.bo(2.06,.03,.62,DALLE,0,.03,.66);haie(q,0,-.88,1.9,.2,m);arbre(q,-.5,-.42,1.05,m);banc(q,.3,.12);fleurs(q,.45,-.55,1,.3,7,[R,J,BL],m.nu||m.neige);q.cy(.12,.38,"#44443f",-.62,.03,.2,.13,9).cy(.13,.03,"#8d8b85",-.62,.41,.2,.13,9)},
soin(q,m){/* la boucle */for(const[x,z,l,p]of[[0,.78,2,.36],[0,-.78,2,.36],[-.82,0,.36,1.3],[.82,0,.36,1.3]])q.bo(l,.03,p,DALLE,x,.03,z);for(const[x,z]of[[-.55,.55],[0,.55],[.55,.55]])q.cy(.025,.5,FE,x,.03,z,.025,6);q.bo(1.16,.05,.05,BOIS,0,.52,.55);
 /* deux bacs hauts, la pergola et son banc */for(const s of[-1,1]){q.bo(.42,.42,.62,BOIS,s*.36,.03,.12);q.bo(.36,.04,.56,TERRE,s*.36,.45,.12);if(!m.nu&&!m.neige)rep(5,i=>q.bl(.09,[VI,RO,BL,J,V2][(i+s+5)%5],s*.36+(i%2-.5)*.18,.55,-.08+i*.1,6))}
 for(const x of[-.55,.55])for(const z of[-.55,-.25])q.bo(.06,1.15,.06,BL,x,.03,z);rep(5,i=>q.bo(.05,.05,.5,BL,-.5+i*.25,1.18,-.4));if(!m.nu)rep(6,i=>q.bl(.13,m.neige?BL:i%2?V2:V,-.5+i*.2,1.27,-.4+(i%2-.5)*.25,6));q.bo(.8,.05,.22,BOIS,0,.3,-.4)},
potager(q,m){q.bo(2.06,.02,2.06,"#cdb68c",0,.03,0);const P=[["#c22d25","#d94b3f"],["#8fce5a","#6cc07a"],["#e0752d","#f08a1e"],["#6a3f9c","#4fae88"]];[[-.55,-.5],[.45,-.5],[-.55,.5],[.45,.5]].forEach(([x,z],k)=>{q.bo(.82,.2,.72,BOIS,x,.03,z).bo(.72,.05,.62,m.neige?"#eef3f7":TERRE,x,.2,z);if(!m.nu&&!m.neige)rep(6,i=>{const X=x-.24+(i%3)*.24,Z=z-.15+(i/3|0)*.3;if(k==0)q.bo(.03,.4,.03,BOIS,X,.24,Z).bl(.1,V2,X,.42,Z,6).bl(.06,P[0][i%2],X+.05,.38,Z+.07,6);else q.bl(k==2?.1:.09,P[k][i%2],X,.31,Z,6)})});
 /* l'épouvantail en blouse */q.bo(.05,1.05,.05,MA,-.05,.03,0).bo(.8,.05,.05,MA,-.05,.82,0).bo(.36,.46,.16,BL,-.05,.5,0).bo(.2,.12,.12,BL,-.33,.78,0).bo(.2,.12,.12,BL,.23,.78,0).bl(.14,"#e9c98a",-.05,1.15,0,8).cy(.22,.03,"#b98a3a",-.05,1.23,0,.22,10).cy(.12,.12,"#b98a3a",-.05,1.25,0,.09,9).bo(.05,.16,.02,B,.03,.68,.09);
 q.cy(.1,.2,CI,.94,.03,.02,.08,9).geo(new T.CylinderGeometry(.02,.02,.24,6),CI,.94,.2,.14,0,.9)},
terrasse(q,m){rep(9,i=>q.bo(.215,.06,2.02,i%2?"#c98d63":"#bd8156",-.9+i*.225,.02,0));[[-.48,-.42,J],[.46,.42,R]].forEach(([x,z,c])=>{q.cy(.3,.04,BL,x,.46,z,.3,14).cy(.03,1.5,FE,x,.05,z,.03,6).cy(.14,.03,FE,x,.08,z,.14,9);if(!m.neige)q.cy(.62,.26,c,x,1.32,z,.03,8);else q.cy(.06,.7,c,x,.95,z,.03,8);rep(3,i=>{const a=i*2.09+.5,X=x+Math.cos(a)*.44,Z=z+Math.sin(a)*.44;q.cy(.1,.04,c,X,.3,Z,.1,9).cy(.03,.26,FE,X,.05,Z,.03,5)});q.cy(.04,.08,BL,x+.1,.5,z+.08,.045,7).cy(.04,.08,CI,x-.12,.5,z-.06,.045,7)});
 for(const[x,z]of[[.7,-.78],[-.72,.78]]){q.bo(.5,.28,.24,"#44443f",x,.05,z);rep(4,i=>q.bl(.11,m.neige?BL:i%2?V2:V,x-.18+i*.12,.4,z,6))}},
fumeurs(q,m){q.bo(2.06,.03,1.3,"#b9b5aa",0,.03,.36);haie(q,0,-.86,1.9,.24,m);banc(q,-.32,-.18);/* le panneau, le cendrier, les mégots */q.cy(.03,1.45,FE,.72,.03,-.3,.03,6).geo(new T.CylinderGeometry(.27,.27,.05,20),BL,.72,1.42,-.27,0,1.57).geo(new T.TorusGeometry(.24,.045,6,22),R,.72,1.42,-.23).bo(.26,.06,.03,FE,.72,1.4,-.23).geo(new T.BoxGeometry(.44,.05,.04),R,.72,1.42,-.21,0,0,.78);q.cy(.11,.6,"#8d8b85",.72,.03,.12,.11,10).cy(.14,.05,FE,.72,.62,.12,.14,10);rep(11,i=>q.bo(.09,.02,.025,i%3?BL:"#e0a45c",.72+Math.cos(i*2.4)*(.2+i*.045),.062,.2+Math.sin(i*2.4)*(.14+i*.035),i));if(!m.nu)rep(3,i=>q.bl(.1,m.neige?BL:V2,-.8+i*.18,.1,.9,6))}};
/* m : la palette du mois. Une bordure basse, puis le modèle */
export function dessineJ(q,mod,mois,M){const m={ar:M.ar,nu:M.nu,neige:mois==0||mois==11};q.bo(2.1,.04,2.1,m.neige?"#f3f6f8":H,0,-.01,0);for(const s of[-1,1])q.bo(2.12,.07,.05,"#d8d4c8",0,0,s*1.04).bo(.05,.07,2.12,"#d8d4c8",s*1.04,0,0);L[mod](q,m)}
/* qui s'y trouve de jour : place dans le repère du jardin, et tenue */
export const HOTES={banc:[[.55,.62,2.6,0]],soin:[[-.82,.3,3.1,0],[.3,.78,1.6,"#8fd0c4"]],potager:[[-.05,.95,3.1,0]],terrasse:[[-.02,-.3,-1.6,"#ffffff"],[.05,.62,1.2,"#8fd0c4"]],fumeurs:[[.42,.5,.9,"#8fd0c4"],[.98,.62,-1.4,"#cfe0ee"]]};
/* les vignettes du menu */
export const icoJ=k=>{const r=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`,c=(x,y,q,f)=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`,S={banc:r(8,30,30,5,BOIS)+r(8,21,30,5,BOIS)+r(11,30,4,12,FE)+r(31,30,4,12,FE)+r(46,22,5,20,MA)+c(48,16,11,V),soin:r(6,38,46,5,DALLE)+r(10,14,4,24,"#8d8b85")+r(44,14,4,24,"#8d8b85")+r(6,10,46,5,"#8d8b85")+c(18,9,5,V2)+c(30,8,6,V)+c(41,9,5,V2)+r(20,28,18,10,BOIS)+c(25,26,4,VI)+c(33,26,4,RO),potager:r(6,34,20,9,BOIS)+r(32,34,20,9,BOIS)+c(12,31,4,R)+c(20,31,4,R)+c(38,31,4,OR)+c(46,31,4,OR)+r(27,8,4,26,MA)+r(18,14,22,5,"#8d8b85")+c(29,8,6,J),terrasse:`<path d="M8 20L29 6l21 14z" fill="${J}"/>`+r(27,18,4,24,FE)+r(17,30,24,4,"#8d8b85")+r(6,40,46,4,BOIS),fumeurs:c(29,22,18,R)+c(29,22,12,"#ffffff")+r(19,20,20,5,FE)+`<path d="M18 11l24 22" stroke="${R}" stroke-width="5"/>`};return`<svg viewBox="0 0 58 46" aria-hidden="true">${S[k]}</svg>`};
