/* La politique dessinée dans la ville : à qui penche chaque quartier, les affiches d'une campagne, les permanences, et le cortège d'une grève qui marche vers la mairie. Dessin seulement. */
import*as T from"./trois.js";import{R,B,J,V,V2,BL,FE,OR,CI,MA,rep,Lot,groupe,vide,PEAU}from"./formes.js";import{pers}from"./marques.js";
const MOI="#23479a",LUI="#c22d25",GR="#b9b6ac",KQ=["port","vieille","campus","halles","hauts"];
export function citoyens(S){const G=groupe(0,0,0,S),gC=groupe(0,0,0,S),cl={g:""},F=[];let CO=[];
 const mat=(l,x,y,z,c,h=5.4)=>{l.cy(.09,h,FE,x,y,z,.07,7).bl(.15,J,x,y+h,z,7);F.push({x,y:y+h-1.35,z,c})};
 /* q : cinq quartiers, 1 pour moi, -1 pour l'autre. camp : campagne en cours. perm : le quartier où vous tenez une permanence */
 function pose(lieu,parc,o){vide(G);F.length=0;const l=new Lot;KQ.forEach((k,i)=>{const v=o.q?.[i]??0,c=v>0?MOI:v<0?LUI:GR,L=parc[k];
   if(o.q){const[x,y,z]=lieu(L.M);mat(l,x-3.9,y,z+4.1,c,6.4);mat(l,x+3.9,y,z+4.1,c,6.4);L.A.forEach((p,n)=>{if(v){const[a,b,d,r]=lieu(p);/* le trottoir du quartier prend la couleur de celui qui le tient */for(const s of[-1,1]){l.bo(9.1,.1,.42,c,a+Math.sin(r)*s*4.6,b-.1,d+Math.cos(r)*s*4.6,r)}}if(n%4==1){const[a,b,d]=lieu(p);mat(l,a+4.1,b,d+4.4,c,4.6)}})}
   if(o.camp){L.A.slice(0,4).forEach((p,n)=>{const[a,b,d]=lieu(p);for(const s of[0,1]){const X=a-1.1+s*1.5;l.bo(1.3,1.7,.1,BL,X,b+.5,d+4.7).bo(1.1,.75,.04,s?"#197754":"#23479a",X,b+1.35,d+4.77).bl(.24,PEAU[(n+s)%4],X,b+1.05,d+4.79,9).bo(1.1,.18,.04,s?V2:J,X,b+.6,d+4.77);for(const e of[-.55,.55])l.cy(.05,.6,MA,X+e,b,d+4.68,.05,5)}})}
   if(o.perm==k){const[x,y,z]=lieu(L.A[1]||L.M);l.cy(1.7,.9,MOI,x,y+2,z+4.9,.1,4);for(const a of[-1,1])for(const b of[-1,1])l.cy(.06,2.05,FE,x+a,y,z+4.9+b,.06,5);l.bo(1.6,.8,.5,BL,x,y,z+5.2);pers(l,x-.3,z+4.6,"#152a63",1,0,{e:1.4});rep(5,n=>pers(l,x+1.9+n*.55,z+5.4+(n%2)*.4,[R,CI,V2,OR,BL][n],n,0,{e:1.3}))}});
  l.fin(G);const g=new T.PlaneGeometry(1.7,1.15).translate(.92,0,0);for(const f of F){const m=new T.Mesh(g,new T.MeshLambertMaterial({color:f.c,side:T.DoubleSide}));m.position.set(f.x,f.y,f.z);G.add(m);f.m=m}}
 /* le cortège : des rangs de trois, des banderoles, et un camion qui ouvre la marche */
 const VET=[R,"#8a4b12","#1b7350","#3a5bb5","#6a3f9c",OR];
 function cortege(n){for(const g of CO){vide(g);gC.remove(g)}CO=[];rep(n,i=>{const g=groupe(0,0,0,gC),l=new Lot;if(i==0){l.bo(1.05,.95,2.2,BL,0,.3,0).bo(1.07,.35,2.22,R,0,.55,0).bo(.9,.45,.06,"#33506e",0,.8,1.1).geo(new T.ConeGeometry(.4,.7,12),J,0,1.75,.6,0,1.571);for(const a of[-.5,.5])for(const b of[-.7,.7])l.geo(new T.CylinderGeometry(.27,.27,.18,10),FE,a,.27,b,0,0,1.571)}else{for(const s of[-1,0,1])pers(l,s*.46,(s?0:.15),VET[(i+s+6)%6],i+s+1,0,{e:1.45});if(i%3==1){l.bo(1.4,.6,.05,BL,0,1.42,.25).bo(1.15,.1,.06,VET[i%6],0,1.66,.27).bo(.8,.1,.06,FE,0,1.5,.27);for(const s of[-.68,.68])l.cy(.04,1.3,MA,s,.75,.25,.04,5)}else if(i%3==2)l.cy(.04,1.9,MA,.62,.5,.1,.04,5).bo(.75,.5,.04,VET[i%6],1,1.85,.1)}l.fin(g);CO.push(g)})}
 return{G,/* chemin : une suite de points [x,y,z], du pont à la mairie */
  image(o,lieu,parc,chemin,t,vu=1){const k=JSON.stringify([o.q,o.camp,o.perm,o.cle]);if(k!=cl.g){cl.g=k;pose(lieu,parc,o)}for(const f of F)f.m.rotation.y=Math.sin(t*1.7+f.x)*.28+.35;
   const n=o.greve?5+Math.min(16,Math.round(o.greve*30)):0;if(CO.length!=n)cortege(n);gC.visible=!!n&&!!vu;if(!gC.visible)return;
   const D=[0];for(let i=1;i<chemin.length;i++)D.push(D[i-1]+Math.hypot(chemin[i][0]-chemin[i-1][0],chemin[i][2]-chemin[i-1][2]));const L=D.at(-1);
   CO.forEach((g,i)=>{const s=((t*.55-i*1.55)%(L+6)+L+6)%(L+6);g.visible=s<L;if(s>=L)return;let k=1;while(k<D.length-1&&D[k]<s)k++;const u=(s-D[k-1])/((D[k]-D[k-1])||1),a=chemin[k-1],b=chemin[k];g.position.set(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u+(i?Math.abs(Math.sin(t*6+i))*.05:0),a[2]+(b[2]-a[2])*u);g.rotation.y=Math.atan2(b[0]-a[0],b[2]-a[2])})},
  points:()=>CO.filter(g=>g.visible).map(g=>[g.position.x,g.position.z])}}
