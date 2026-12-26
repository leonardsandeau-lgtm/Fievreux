/* Les matières et les petits détails. Aucune règle du jeu.
   Les motifs sont calculés dans l'image et s'estompent avec la distance : de loin, des aplats ; de près, des dalles, des briques, de l'herbe. */
import*as T from"./trois.js";
import{R,B,J,V,V2,BL,FE,OR,RO,CI,CR,MA,rep,PEAU}from"./formes.js";
const hach=(x,z,s=1)=>{const v=Math.sin(x*127.1+z*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
export const HORL={value:0};
const COMMUN=`
varying vec3 vWp;varying vec3 vWn;uniform float uT;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
/* un joint : 1 sur la ligne. l : demi-largeur. Il s'efface quand il devient plus fin qu'un point de l'écran */
float joint(float x,float pas,float l,float px){float d=abs(fract(x/pas+.5)-.5)*pas;return(1.-smoothstep(l,l+px,d))*clamp(l*2.2/px,0.,1.);}
vec2 plan(){vec3 n=abs(vWn);return n.y>.6?vWp.xz:n.x>n.z?vWp.zy:vWp.xy;}
`;
/* k : ce que devient la couleur c, au point p du plan de la face, px étant la taille d'un point de l'écran */
const MOTIF={
dalles:`vec2 q=vWp.xz;float px=fwidth(q.x)+fwidth(q.y);px*=.6;float r=mod(floor(q.y/.55),2.)*.275;vec2 id=floor(vec2((q.x+r)/.55,q.y/.55));float d=clamp(1.4-px*9.,0.,1.);c*=1.+(h21(id)-.5)*.13*d;c*=1.-.2*max(joint(q.x+r,.55,.014,px),joint(q.y,.55,.014,px));c*=1.+(bruit(q*9.)-.5)*.05*d;`,
herbe:`vec2 q=vWp.xz;float px=(fwidth(q.x)+fwidth(q.y))*.6;float d=clamp(1.5-px*10.,0.,1.);float g=bruit(q*.55),e=bruit(q*vec2(7.,3.)+3.);c*=1.+(floor(g*4.)/4.-.4)*.16;c*=1.+(step(.62,e)-.3)*.12*d;c*=1.-.1*d*step(.86,bruit(q*vec2(16.,5.)));`,
route:`vec2 q=vWp.xz;float px=(fwidth(q.x)+fwidth(q.y))*.6;float d=clamp(1.4-px*8.,0.,1.);c*=1.+(h21(floor(q*14.))-.5)*.07*d;`,
brique:`vec2 q=plan();if(abs(vWn.y)<.6){float px=(fwidth(q.x)+fwidth(q.y))*.6;float r=mod(floor(q.y/.11),2.)*.16;vec2 id=floor(vec2((q.x+r)/.32,q.y/.11));float d=clamp(1.3-px*18.,0.,1.);c*=1.+(h21(id)-.5)*.26*d;c=mix(c,c*1.28+.05,.6*d*max(joint(q.x+r,.32,.009,px),joint(q.y,.11,.009,px)));}`,
panneau:`vec2 q=plan();if(abs(vWn.y)<.6){float px=(fwidth(q.x)+fwidth(q.y))*.6;float d=clamp(1.4-px*8.,0.,1.);c*=1.-.13*d*max(joint(q.x,1.1,.012,px),joint(q.y+.18,.5,.012,px));c*=1.+(bruit(q*5.)-.5)*.05*d;c*=.93+.07*smoothstep(0.,.9,vWp.y);}`,
toit:`vec2 q=vWp.xz;float px=(fwidth(q.x)+fwidth(q.y))*.6;float d=clamp(1.4-px*8.,0.,1.);if(vWn.y>.9){c*=1.-.12*d*max(joint(q.x,1.05,.016,px),joint(q.y,2.6,.012,px));c*=1.+(h21(floor(q*11.))-.5)*.07*d;}else if(vWn.y>.2){vec2 u=vec2(vWn.x*vWn.x>vWn.z*vWn.z?q.y:q.x,vWp.y);float r=mod(floor(u.y/.16),2.)*.11;c*=1.+(h21(floor(vec2((u.x+r)/.22,u.y/.16)))-.5)*.16*d;c*=1.-.25*d*max(joint(u.y,.16,.012,px),joint(u.x+r,.22,.008,px));}`,
feuille:`vec2 q=vWp.xz+vWp.yx*.7;float px=(fwidth(q.x)+fwidth(q.y))*.6;float d=clamp(1.4-px*9.,0.,1.);float e=bruit(q*9.);c*=1.+(floor(e*3.)/3.-.33)*.26*d;c*=.86+.18*clamp(vWn.y*.5+.5,0.,1.);`,
mer:`vec2 q=vWp.xz;float n1=bruit(q*vec2(.16,.3)+vec2(uT*.12,uT*.05)),n2=bruit(q*vec2(.5,1.1)-vec2(uT*.2,0.));c*=1.+(floor((n1*.6+n2*.4)*5.)/5.-.42)*.1;float px=(fwidth(q.x)+fwidth(q.y))*.6;float v=bruit(q*vec2(.9,3.2)+vec2(uT*.35,sin(uT*.3)));c=mix(c,c*1.2+.03,smoothstep(.84,.87,v)*clamp(1.2-px*9.,.12,.8));`};
const nor=`#ifdef USE_INSTANCING
vWn=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal);vWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
#else
vWn=normalize(mat3(modelMatrix)*objectNormal);vWp=(modelMatrix*vec4(transformed,1.)).xyz;
#endif`;
export function matiere(m,k){m.onBeforeCompile=s=>{s.uniforms.uT=HORL;s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWp;varying vec3 vWn;").replace("#include <project_vertex>","#include <project_vertex>\n"+nor);s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\n"+COMMUN).replace("#include <color_fragment>",`#include <color_fragment>\n{vec3 c=diffuseColor.rgb;${MOTIF[k]}diffuseColor.rgb=c;}`)};m.customProgramCacheKey=()=>"mo"+k;return m}
export const mBrique=matiere(new T.MeshLambertMaterial({vertexColors:true}),"brique"),mPanneau=matiere(new T.MeshLambertMaterial({vertexColors:true}),"panneau");

/* ---------- les enseignes : le nom du service, peint sur une plaque */
const ENS=new Map;
const peint=(q,t,c)=>{const x=q.image.getContext("2d");x.fillStyle=c;x.fillRect(0,0,512,96);const[r,v,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));x.fillStyle=r*.3+v*.59+b*.11>165?FE:BL;let s=62;x.textAlign="center";x.textBaseline="middle";do x.font=`800 ${s}px Jost,sans-serif`;while(x.measureText(t).width>480&&--s>20);x.fillText(t,256,51);q.needsUpdate=true};
/* la police arrive parfois après les premières plaques : on les repeint une fois */
document.fonts?.load("800 62px Jost").then(()=>{for(const{q,t,c}of ENS.values())peint(q,t,c)});
export function plaque(t,c,l=2.6){const k=t+c;let e=ENS.get(k);if(!e){const a=document.createElement("canvas");a.width=512;a.height=96;const q=new T.CanvasTexture(a);q.colorSpace=T.SRGBColorSpace;q.anisotropy=8;peint(q,t,c);ENS.set(k,e={q,t,c,m:new T.MeshLambertMaterial({map:q})})}
 const g=new T.Mesh(new T.PlaneGeometry(l,l*96/512),e.m);g.receiveShadow=true;return g}

/* ---------- les façades de près : châssis, rideaux, stores, plantes, lampes de chevet, descentes d'eau, aérations */
export function facadePres(f,b,{et,nf,w,h,pose,pris}){
 rep(4,k=>rep(et,e=>rep(nf,i=>{const P=pose(k,e,i),n=hach(b.id*7+e*3,i+k*11),[X,Z,ry,l]=P(0,.075),v=(da,d)=>P(da*1,d),y=1.32+e;
  f.bo(.035,.62,.036,"#fbfaf6",X,y-.31,Z,ry).bo(.72*l,.03,.02,"#fbfaf6",X,y+.1,Z,ry);
  if(n<.34){const h1=n<.12?.42:.2;f.bo(.7*l,h1,.012,"#e9e6dd",X,y+.31-h1,Z,ry);rep(h1>.3?5:2,j=>f.bo(.7*l,.012,.024,"#c9c5b8",X,y+.27-j*.08,Z,ry))}
  else if(n<.62)for(const s of[-.3,.3]){const[x,z]=v(s,.07);f.bo(.15*l,.6,.012,["#f3d9c0","#cfe0ea","#e6d3ea","#d6e6cf"][b.id%4],x,y-.3,z,ry)}
  else if(n<.74){const[x,z]=v(.2,.075);f.bo(.12,.12,.012,"#8a4b12",x,y-.31,z,ry).bl(.1,V,x,y-.12,z,6)}
  else if(n<.86){const[x,z]=v(-.12,.07);f.bl(.075,PEAU[(n*100|0)%4],x,y-.02,z,8).bo(.2,.2,.012,["#8fd0c4",BL,"#7fb2d9"][(n*50|0)%3],x,y-.3,z,ry)}
 })));
 rep(4,k=>{const ry=k*Math.PI/2,co=Math.cos(ry),si=Math.sin(ry),pt=(a,d)=>[a*co+d*si,-a*si+d*co],H=et+.8;for(const s of[-1,1]){const[x,z]=pt(s*(h-.14),h+.05);f.cy(.045,H-.1,"#a5a39b",x,.05,z,.045,6);rep(et,e=>f.bo(.13,.04,.13,"#8d8b85",x,.7+e,z))}
  const[x,z]=pt(-h+.75,h+.03);if(k)f.bo(.42,.3,.05,"#8d8b85",x,.24,z,ry);if(k)rep(4,j=>f.bo(.36,.025,.07,"#6f6d66",x,.28+j*.06,z,ry));
  rep(2,j=>{const[u,v]=pt((j?1:-1)*(h-.95),h+.14);f.bo(.05,.05,.24,FE,u,k?.78:1.02,v,ry).bl(.07,"#fff1c4",u,k?.75:.99,v+0,6,1)});
  if(k&&b.id%3!=k%3){const[u,v]=pt(h*.35,h+.2);f.bo(.62,.4,.3,"#e4e2db",u,.12,v,ry).bo(.34,.3,.02,"#8d8b85",u,.17,v+0,ry)}})}
/* ---------- devant la porte : jardinières, vélos, cendrier, bancs, paillasson, interphone */
export function parvis(f,b,h,t){const n=b.id%4;f.bo(1.1,.03,.45,"#55554f",0,.06,h+.28).bo(.12,.24,.05,"#c9c7bf",t*.62,.42,h+.03).bo(.06,.05,.06,R,t*.62,.55,h+.05);if(b.k=="urg"||b.k=="log")return;
 for(const s of[-1,1]){const x=s*(t*.5+.42);if(Math.abs(x)>h-.3||n==2&&t>2&&s<0)continue;f.bo(.5,.24,.3,CR,x,.04,h+.3).bl(.17,V2,x-.12,.36,h+.3,7).bl(.15,V,x+.12,.35,h+.3,7).bl(.05,[R,J,RO,BL][(b.id+s+4)%4],x,.5,h+.36,5)}
 if(n==1&&t>2)rep(3,i=>{const x=-h+.5+i*.34;f.to(.13,.015,FE,x,.17,h+.24,1.57).to(.13,.015,FE,x,.17,h+.56,1.57).bo(.025,.025,.34,[R,B,J][i],x,.3,h+.4).bo(.2,.025,.03,FE,x,.4,h+.55)});
 if(n==2&&t>2)f.bo(.9,.05,.26,"#c98d63",-h+.8,.2,h+.32).bo(.05,.2,.24,FE,-h+.45,0,h+.32).bo(.05,.2,.24,FE,-h+1.15,0,h+.32);
 if(n==3)f.cy(.09,.4,"#8d8b85",h-.5,.04,h+.3,.09,8).cy(.11,.04,FE,h-.5,.44,h+.3,.11,8)}
/* ---------- le toit : garde-corps, trappe, conduits, câbles, échelle, évents. Le signe du service garde le centre */
export function toitPres(f,b,ht,y,t){const L=ht*2-.3;rep(4,k=>{const ry=k*Math.PI/2,co=Math.cos(ry),si=Math.sin(ry),d=ht-.12;f.bo(L,.025,.025,"#8d8b85",d*si,y+.52,d*co,ry);rep(t*2+1,i=>{const a=-L/2+i*L/(t*2);f.bo(.025,.34,.025,"#8d8b85",a*co+d*si,y+.19,-a*si+d*co,ry)})});
 f.bo(.62,.16,.62,"#c9c7bf",ht-.75,y,ht-.75).bo(.5,.05,.5,"#8fb6cf",ht-.75,y+.16,ht-.75);
 rep(3,i=>{const x=-ht+.5+hach(b.id,i)*(ht*2-1),z=(i%2?-1:1)*(ht-.42);f.cy(.07,.34,"#9c9b95",x,y,z,.07,7).cy(.12,.08,"#77756e",x,y+.34,z,.04,7)});
 if(t>2){f.bo(.13,.1,ht*1.3,"#b3b0a6",ht-.42,y,-.3).bo(ht*.8,.1,.13,"#b3b0a6",ht*.55,y,-ht+.45);rep(4,i=>f.bo(.2,.14,.06,"#8d8b85",ht-.42,y,-ht*.8+i*.75));f.cy(.018,1.3,FE,-ht+.35,y,-ht+.35,.018,5);rep(3,i=>f.bo(.5-i*.13,.018,.018,FE,-ht+.35,y+.75+i*.2,-ht+.35));f.geo(new T.SphereGeometry(.26,10,5,0,6.3,0,1.1),BL,-ht+1.05,y+.42,-ht+.45,.6,2.2)}}
