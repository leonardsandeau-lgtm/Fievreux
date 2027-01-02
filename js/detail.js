/* Les matières et les petits détails. Aucune règle du jeu.
   Les motifs sont calculés dans l'image et s'estompent avec la distance : de loin, des aplats ; de près, des dalles, des briques, de l'herbe. */
import * as T from "./trois.js";
import { R, B, J, V, V2, BL, FE, RO, CR, rep, PEAU, lampe } from "./formes.js";
const hach = (x, z, s = 1) => {
  const v = Math.sin(x * 127.1 + z * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
export const HORL = { value: 0 },
  /* la nuit, de 0 à 1 : les fenêtres de la ville s'allument une à une */
  NUIT = { value: 0 },
  SOIR = { value: 0 };
const COMMUN = `
varying vec3 vWp;varying vec3 vWn;uniform float uT;uniform float uN;uniform float uO;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float bruit(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
/* un joint : 1 sur la ligne. l : demi-largeur. Il s'efface quand il devient plus fin qu'un point de l'écran */
float joint(float x,float pas,float l,float px){float d=abs(fract(x/pas+.5)-.5)*pas;return(1.-smoothstep(l,l+px,d))*clamp(l*2.2/px,0.,1.);}
vec2 plan(){vec3 n=abs(vWn);return n.y>.6?vWp.xz:n.x>n.z?vWp.zy:vWp.xy;}
`;
/* la ville : la matière se lit sur la couleur et la pente. Toit, vitre, brique, enduit, pavé, bitume, herbe.
   e reçoit la lumière des fenêtres, la nuit */
const VILLE = `vec3 n=vWn;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sa=(mx-mn)/max(mx,.001);
float px=(fwidth(vWp.x)+fwidth(vWp.y)+fwidth(vWp.z))*.4;
bool vert=c.g>c.r*1.12&&c.g>c.b*1.15,vitre=c.b>c.r*1.9&&c.b>c.g*1.35&&mx<.5&&mx>.2&&c.g>.14;
if(n.y>.25&&n.y<.96&&!vert&&mx<.56){
 float d=clamp(1.5-px*7.,0.,1.),u=abs(n.x)>abs(n.z)?vWp.z:vWp.x,y=vWp.y/max(.3,sqrt(1.-n.y*n.y));
 float rg=floor(y/.17),r=mod(rg,2.)*.1;vec2 id=vec2(floor((u+r)/.2),rg);
 c*=1.+(h21(id)-.5)*.34*d;c*=1.-.34*d*smoothstep(.72,1.,fract(y/.17));c*=1.-.16*d*joint(u+r,.2,.012,px);
 c*=.93+.14*bruit(vWp.xz*.9);
}else if(abs(n.y)<.25){
 float u=abs(n.x)>abs(n.z)?vWp.z:vWp.x,y=vWp.y;
 if(vitre){
  vec2 id=vec2(floor(u/.95),floor(y*.98));float h=h21(id+7.),f=fract(y*.98),g=fract((u+y*1.3)*.42);
  c*=.72+.5*f;c+=vec3(.1,.13,.16)*smoothstep(.42,.5,g)*(1.-smoothstep(.62,.7,g));
  if(h<.3)c=mix(c,vec3(.62,.58,.5),.5*step(.5,f));
  float a=step(h21(id+31.),.46*uN);e+=vec3(1.,.66,.26)*a*smoothstep(.15,.6,uN)*(.55+.5*h);
 }else if(c.r>c.g*2.1&&c.r>c.b*2.6&&mx<.55&&c.g>.045){
  float d=clamp(1.5-px*12.,0.,1.),rg=floor(y/.13),r=mod(rg,2.)*.17;
  c*=1.+(h21(vec2(floor((u+r)/.34),rg))-.5)*.34*d;c=mix(c,c*1.5+.05,.55*d*max(joint(u+r,.34,.011,px),joint(y,.13,.011,px)));
 }else if(mx>.3&&sa<.62&&!vert){
  float d=clamp(1.4-px*5.,0.,1.);c*=1.+(bruit(vec2(u*3.1,y*.75))-.5)*.13*d;c*=1.+(bruit(vec2(u,y)*9.)-.5)*.06*d;
  c*=1.-.07*d*joint(y,.5,.014,px);
 }
 c*=.84+.16*smoothstep(-.2,.9,y);
}else if(n.y>.96){
 vec2 q=vWp.xz;float d=clamp(1.4-px*7.,0.,1.);
 if(vert){c*=1.+(floor(bruit(q*.8)*4.)/4.-.4)*.16;c*=1.+(step(.6,bruit(q*vec2(7.,3.)))-.3)*.14*d;}
 else if(c.r>c.g*2.1&&c.g>.045){vec2 k=q/.24;c*=1.+(h21(floor(k))-.5)*.3*d;c*=1.-.2*d*max(joint(k.x,1.,.05,px*4.),joint(k.y,1.,.05,px*4.));}
 else if(sa<.16&&mx<.42){c*=1.+(h21(floor(q*13.))-.5)*.1*d;c*=1.+(bruit(q*.7)-.5)*.14;}
 else if(mx>.42&&mx<.86&&sa<.5){vec2 k=vec2(q.x+mod(floor(q.y/.42),2.)*.21,q.y)/.42;c*=1.+(h21(floor(k))-.5)*.13*d;c*=1.-.17*d*max(joint(k.x,1.,.03,px*2.4),joint(k.y,1.,.03,px*2.4));}
}`;
/* k : ce que devient la couleur c, au point p du plan de la face, px étant la taille d'un point de l'écran */
const MOTIF = {
  /* une fenêtre allumée n'est jaune qu'à la nuit ; le jour, c'est une vitre */
  allumee: `if(abs(vWn.y)<.25&&c.r>.8&&c.g>.6&&c.g<.85&&c.b<.5)c=mix(vec3(.14,.24,.38)*(.8+.5*fract(vWp.y*.98)),c,smoothstep(.02,.4,uN));`,
  ville: VILLE,
  /* ouvrages, quais, parkings : mêmes matières, sans tuiles ni briques */
  ouvrage: VILLE.replace("mx<.56)", "false)")
    .replace("else if(c.r>c.g*2.1&&c.r>c.b*2.6", "else if(false")
    .replace("if(vitre)", "if(false)"),
  dalles: `vec2 q=vWp.xz;float px=fwidth(q.x)+fwidth(q.y);px*=.6;float r=mod(floor(q.y/.55),2.)*.275;vec2 id=floor(vec2((q.x+r)/.55,q.y/.55));float d=clamp(1.4-px*9.,0.,1.);c*=1.+(h21(id)-.5)*.13*d;c*=1.-.2*max(joint(q.x+r,.55,.014,px),joint(q.y,.55,.014,px));c*=1.+(bruit(q*9.)-.5)*.05*d;`,
  herbe: `vec2 q=vWp.xz;float px=(fwidth(q.x)+fwidth(q.y))*.6;float d=clamp(1.5-px*10.,0.,1.);float g=bruit(q*.55),e=bruit(q*vec2(7.,3.)+3.);c*=1.+(floor(g*4.)/4.-.4)*.16;c*=1.+(step(.62,e)-.3)*.12*d;c*=1.-.1*d*step(.86,bruit(q*vec2(16.,5.)));`,
  route: `vec2 q=vWp.xz;float px=(fwidth(q.x)+fwidth(q.y))*.6;float d=clamp(1.4-px*8.,0.,1.);c*=1.+(h21(floor(q*14.))-.5)*.07*d;`,
  brique: `vec2 q=plan();if(abs(vWn.y)<.6){float px=(fwidth(q.x)+fwidth(q.y))*.6;float r=mod(floor(q.y/.11),2.)*.16;vec2 id=floor(vec2((q.x+r)/.32,q.y/.11));float d=clamp(1.3-px*18.,0.,1.);c*=1.+(h21(id)-.5)*.26*d;c=mix(c,c*1.28+.05,.6*d*max(joint(q.x+r,.32,.009,px),joint(q.y,.11,.009,px)));c*=.8+.2*smoothstep(0.,1.3,vWp.y);}`,
  panneau: `vec2 q=plan();if(abs(vWn.y)<.6){float px=(fwidth(q.x)+fwidth(q.y))*.6;float d=clamp(1.4-px*8.,0.,1.);c*=1.-.13*d*max(joint(q.x,1.1,.012,px),joint(q.y+.18,.5,.012,px));c*=1.+(bruit(q*5.)-.5)*.05*d;c*=.8+.2*smoothstep(0.,1.3,vWp.y);}`,
  toit: `vec2 q=vWp.xz;float px=(fwidth(q.x)+fwidth(q.y))*.6;float d=clamp(1.4-px*8.,0.,1.);if(vWn.y>.9){c*=1.-.12*d*max(joint(q.x,1.05,.016,px),joint(q.y,2.6,.012,px));c*=1.+(h21(floor(q*11.))-.5)*.07*d;}else if(vWn.y>.2){vec2 u=vec2(vWn.x*vWn.x>vWn.z*vWn.z?q.y:q.x,vWp.y);float r=mod(floor(u.y/.16),2.)*.11;c*=1.+(h21(floor(vec2((u.x+r)/.22,u.y/.16)))-.5)*.16*d;c*=1.-.25*d*max(joint(u.y,.16,.012,px),joint(u.x+r,.22,.008,px));}`,
  feuille: `vec2 q=vWp.xz+vWp.yx*.7;float px=(fwidth(q.x)+fwidth(q.y))*.6;float d=clamp(1.4-px*9.,0.,1.);float e=bruit(q*9.);c*=1.+(floor(e*3.)/3.-.33)*.26*d;c*=.86+.18*clamp(vWn.y*.5+.5,0.,1.);`,
  mer: `vec2 q=vWp.xz;float n1=bruit(q*vec2(.16,.3)+vec2(uT*.12,uT*.05)),n2=bruit(q*vec2(.5,1.1)-vec2(uT*.2,0.));c*=1.+(floor((n1*.6+n2*.4)*5.)/5.-.42)*.1;float px=(fwidth(q.x)+fwidth(q.y))*.6;float v=bruit(q*vec2(.9,3.2)+vec2(uT*.35,sin(uT*.3)));c=mix(c,c*1.2+.03,smoothstep(.84,.87,v)*clamp(1.2-px*9.,.12,.8));float w=smoothstep(.79,.83,v)*smoothstep(.62,.9,bruit(q*vec2(.05,.09)+4.));e+=(vec3(1.,.5,.2)*uO*.38+vec3(.3,.4,.62)*uN*.17)*w;`,
};
const nor = `#ifdef USE_INSTANCING
vWn=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal);vWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
#else
vWn=normalize(mat3(modelMatrix)*objectNormal);vWp=(modelMatrix*vec4(transformed,1.)).xyz;
#endif`;
export function matiere(m, k) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = HORL;
    s.uniforms.uN = NUIT;
    s.uniforms.uO = SOIR;
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWp;varying vec3 vWn;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n" + nor);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\n" + COMMUN)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>\nvec3 e=vec3(0.);{vec3 c=diffuseColor.rgb;${MOTIF[k]}diffuseColor.rgb=c;}`,
      )
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=e;");
  };
  m.customProgramCacheKey = () => "mo" + k;
  return m;
}
export const mBrique = matiere(new T.MeshLambertMaterial({ vertexColors: true }), "brique"),
  mVille = matiere(new T.MeshLambertMaterial({ vertexColors: true }), "ville"),
  mOuvrage = matiere(new T.MeshLambertMaterial({ vertexColors: true }), "ouvrage"),
  mLampe = matiere(lampe, "allumee"),
  mPanneau = matiere(new T.MeshLambertMaterial({ vertexColors: true }), "panneau");

/* ---------- les enseignes : le nom du service, peint sur une plaque */
const ENS = new Map();
const peint = (q, t, c) => {
  const x = q.image.getContext("2d");
  x.fillStyle = c;
  x.fillRect(0, 0, 512, 96);
  const [r, v, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  x.fillStyle = r * 0.3 + v * 0.59 + b * 0.11 > 165 ? FE : BL;
  let s = 62;
  x.textAlign = "center";
  x.textBaseline = "middle";
  do x.font = `800 ${s}px Jost,sans-serif`;
  while (x.measureText(t).width > 480 && --s > 20);
  x.fillText(t, 256, 51);
  q.needsUpdate = true;
};
/* la police arrive parfois après les premières plaques : on les repeint une fois */
document.fonts?.load("800 62px Jost").then(() => {
  for (const { q, t, c } of ENS.values()) peint(q, t, c);
});
export function plaque(t, c, l = 2.6) {
  const k = t + c;
  let e = ENS.get(k);
  if (!e) {
    const a = document.createElement("canvas");
    a.width = 512;
    a.height = 96;
    const q = new T.CanvasTexture(a);
    q.colorSpace = T.SRGBColorSpace;
    q.anisotropy = 8;
    peint(q, t, c);
    ENS.set(k, (e = { q, t, c, m: new T.MeshLambertMaterial({ map: q }) }));
  }
  const g = new T.Mesh(new T.PlaneGeometry(l, (l * 96) / 512), e.m);
  g.receiveShadow = true;
  return g;
}

/* ---------- les façades de près : châssis, rideaux, stores, plantes, lampes de chevet, descentes d'eau, aérations */
export function facadePres(f, b, { et, nf, w, h, pose, pris }) {
  rep(4, (k) =>
    rep(et, (e) =>
      rep(nf, (i) => {
        const P = pose(k, e, i),
          n = hach(b.id * 7 + e * 3, i + k * 11),
          [X, Z, ry, l] = P(0, 0.075),
          v = (da, d) => P(da * 1, d),
          y = 1.32 + e;
        f.bo(0.035, 0.62, 0.036, "#fbfaf6", X, y - 0.31, Z, ry).bo(0.72 * l, 0.03, 0.02, "#fbfaf6", X, y + 0.1, Z, ry);
        if (n < 0.34) {
          const h1 = n < 0.12 ? 0.42 : 0.2;
          f.bo(0.7 * l, h1, 0.012, "#e9e6dd", X, y + 0.31 - h1, Z, ry);
          rep(h1 > 0.3 ? 5 : 2, (j) => f.bo(0.7 * l, 0.012, 0.024, "#c9c5b8", X, y + 0.27 - j * 0.08, Z, ry));
        } else if (n < 0.62)
          for (const s of [-0.3, 0.3]) {
            const [x, z] = v(s, 0.07);
            f.bo(0.15 * l, 0.6, 0.012, ["#f3d9c0", "#cfe0ea", "#e6d3ea", "#d6e6cf"][b.id % 4], x, y - 0.3, z, ry);
          }
        else if (n < 0.74) {
          const [x, z] = v(0.2, 0.075);
          f.bo(0.12, 0.12, 0.012, "#8a4b12", x, y - 0.31, z, ry).bl(0.1, V, x, y - 0.12, z, 6);
        } else if (n < 0.86) {
          const [x, z] = v(-0.12, 0.07);
          f.bl(0.075, PEAU[((n * 100) | 0) % 4], x, y - 0.02, z, 8).bo(
            0.2,
            0.2,
            0.012,
            ["#8fd0c4", BL, "#7fb2d9"][((n * 50) | 0) % 3],
            x,
            y - 0.3,
            z,
            ry,
          );
        }
      }),
    ),
  );
  rep(4, (k) => {
    const ry = (k * Math.PI) / 2,
      co = Math.cos(ry),
      si = Math.sin(ry),
      pt = (a, d) => [a * co + d * si, -a * si + d * co],
      H = et + 0.8;
    for (const s of [-1, 1]) {
      const [x, z] = pt(s * (h - 0.14), h + 0.05);
      f.cy(0.045, H - 0.1, "#a5a39b", x, 0.05, z, 0.045, 6);
      rep(et, (e) => f.bo(0.13, 0.04, 0.13, "#8d8b85", x, 0.7 + e, z));
    }
    const [x, z] = pt(-h + 0.75, h + 0.03);
    if (k) f.bo(0.42, 0.3, 0.05, "#8d8b85", x, 0.24, z, ry);
    if (k) rep(4, (j) => f.bo(0.36, 0.025, 0.07, "#6f6d66", x, 0.28 + j * 0.06, z, ry));
    rep(2, (j) => {
      const [u, v] = pt((j ? 1 : -1) * (h - 0.95), h + 0.14);
      f.bo(0.05, 0.05, 0.24, FE, u, k ? 0.78 : 1.02, v, ry).bl(0.07, "#fff1c4", u, k ? 0.75 : 0.99, v + 0, 6, 1);
    });
    if (k && b.id % 3 != k % 3) {
      const [u, v] = pt(h * 0.35, h + 0.2);
      f.bo(0.62, 0.4, 0.3, "#e4e2db", u, 0.12, v, ry).bo(0.34, 0.3, 0.02, "#8d8b85", u, 0.17, v + 0, ry);
    }
  });
}
/* ---------- devant la porte : jardinières, vélos, cendrier, bancs, paillasson, interphone */
export function parvis(f, b, h, t) {
  const n = b.id % 4;
  f.bo(1.1, 0.03, 0.45, "#55554f", 0, 0.06, h + 0.28)
    .bo(0.12, 0.24, 0.05, "#c9c7bf", t * 0.62, 0.42, h + 0.03)
    .bo(0.06, 0.05, 0.06, R, t * 0.62, 0.55, h + 0.05);
  if (b.k == "urg" || b.k == "log") return;
  for (const s of [-1, 1]) {
    const x = s * (t * 0.5 + 0.42);
    if (Math.abs(x) > h - 0.3 || (n == 2 && t > 2 && s < 0)) continue;
    f.bo(0.5, 0.24, 0.3, CR, x, 0.04, h + 0.3)
      .bl(0.17, V2, x - 0.12, 0.36, h + 0.3, 7)
      .bl(0.15, V, x + 0.12, 0.35, h + 0.3, 7)
      .bl(0.05, [R, J, RO, BL][(b.id + s + 4) % 4], x, 0.5, h + 0.36, 5);
  }
  if (n == 1 && t > 2)
    rep(3, (i) => {
      const x = -h + 0.5 + i * 0.34;
      f.to(0.13, 0.015, FE, x, 0.17, h + 0.24, 1.57)
        .to(0.13, 0.015, FE, x, 0.17, h + 0.56, 1.57)
        .bo(0.025, 0.025, 0.34, [R, B, J][i], x, 0.3, h + 0.4)
        .bo(0.2, 0.025, 0.03, FE, x, 0.4, h + 0.55);
    });
  if (n == 2 && t > 2)
    f.bo(0.9, 0.05, 0.26, "#c98d63", -h + 0.8, 0.2, h + 0.32)
      .bo(0.05, 0.2, 0.24, FE, -h + 0.45, 0, h + 0.32)
      .bo(0.05, 0.2, 0.24, FE, -h + 1.15, 0, h + 0.32);
  if (n == 3)
    f.cy(0.09, 0.4, "#8d8b85", h - 0.5, 0.04, h + 0.3, 0.09, 8).cy(0.11, 0.04, FE, h - 0.5, 0.44, h + 0.3, 0.11, 8);
}
/* ---------- le toit : garde-corps, trappe, conduits, câbles, échelle, évents. Le signe du service garde le centre */
export function toitPres(f, b, ht, y, t) {
  const L = ht * 2 - 0.3;
  rep(4, (k) => {
    const ry = (k * Math.PI) / 2,
      co = Math.cos(ry),
      si = Math.sin(ry),
      d = ht - 0.12;
    f.bo(L, 0.025, 0.025, "#8d8b85", d * si, y + 0.52, d * co, ry);
    rep(t * 2 + 1, (i) => {
      const a = -L / 2 + (i * L) / (t * 2);
      f.bo(0.025, 0.34, 0.025, "#8d8b85", a * co + d * si, y + 0.19, -a * si + d * co, ry);
    });
  });
  f.bo(0.62, 0.16, 0.62, "#c9c7bf", ht - 0.75, y, ht - 0.75).bo(
    0.5,
    0.05,
    0.5,
    "#8fb6cf",
    ht - 0.75,
    y + 0.16,
    ht - 0.75,
  );
  rep(3, (i) => {
    const x = -ht + 0.5 + hach(b.id, i) * (ht * 2 - 1),
      z = (i % 2 ? -1 : 1) * (ht - 0.42);
    f.cy(0.07, 0.34, "#9c9b95", x, y, z, 0.07, 7).cy(0.12, 0.08, "#77756e", x, y + 0.34, z, 0.04, 7);
  });
  if (t > 2) {
    f.bo(0.13, 0.1, ht * 1.3, "#b3b0a6", ht - 0.42, y, -0.3).bo(
      ht * 0.8,
      0.1,
      0.13,
      "#b3b0a6",
      ht * 0.55,
      y,
      -ht + 0.45,
    );
    rep(4, (i) => f.bo(0.2, 0.14, 0.06, "#8d8b85", ht - 0.42, y, -ht * 0.8 + i * 0.75));
    f.cy(0.018, 1.3, FE, -ht + 0.35, y, -ht + 0.35, 0.018, 5);
    rep(3, (i) => f.bo(0.5 - i * 0.13, 0.018, 0.018, FE, -ht + 0.35, y + 0.75 + i * 0.2, -ht + 0.35));
    f.geo(new T.SphereGeometry(0.26, 10, 5, 0, 6.3, 0, 1.1), BL, -ht + 1.05, y + 0.42, -ht + 0.45, 0.6, 2.2);
  }
}

/* ---------- les vitres : derrière chacune, une pièce meublée selon le service, calculée dans l'image (aucun objet de plus).
   La couleur de la vitre garde son sens : jaune, place occupée ; blanc, place libre ; sombre, fermé. De loin, elle redevient un aplat. */
export const PIECE = {
  med: 0,
  ger: 0,
  chir: 0,
  smr: 0,
  mat: 6,
  rea: 5,
  uhcd: 0,
  ped: 0,
  psy: 0,
  pal: 0,
  urg: 0,
  hdj: 3,
  dia: 3,
  lab: 1,
  log: 1,
  dim: 2,
  rh: 2,
  ifsi: 2,
  ima: 4,
  bloc: 5,
};
export function vitre(m) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = HORL;
    s.uniforms.uN = NUIT;
    s.uniforms.uO = SOIR;
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
attribute float aP;varying vec3 vLo;varying vec3 vVu;varying float vFa;varying float vP;`,
      )
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
vLo=position;vFa=normal.z;vP=aP;{mat3 k=mat3(modelMatrix)*mat3(instanceMatrix);vec3 D=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);vVu=vec3(dot(normalize(k[0]),D),dot(normalize(k[1]),D),dot(normalize(k[2]),D));}`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vLo;varying vec3 vVu;varying float vFa;varying float vP;
/* un meuble : la boîte a-b, de couleur k. Le dessus est plus clair que les côtés */
void meuble(vec3 p,vec3 d,vec3 a,vec3 b,vec3 k,inout float t,inout vec3 c){vec3 u=(a-p)/d,v=(b-p)/d,i=min(u,v),j=max(u,v);float n=max(max(i.x,i.y),i.z),f=min(min(j.x,j.y),j.z);if(n<f&&n>0.&&n<t){t=n;c=k*(n==i.y?1.:n==i.z?.8:.64);}}`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
{vec3 c0=diffuseColor.rgb;float px=(fwidth(vLo.x)+fwidth(vLo.y))*.6,pr=clamp(1.9-px*38.,0.,1.);float ty=floor(vP+.001),h=fract(vP);
if(vFa>.5&&pr>0.&&c0.g>.12&&vVu.z<-.05){vec3 p=vec3(vLo.xy,0.),d=vVu+vec3(.0001,.0001,0.);bool oc=c0.b<.25&&c0.r>.7,ouv=c0.g>.45;
 float tx=((d.x>0.?.52:-.52)-p.x)/d.x,tz=-1.05/d.z,tb=d.y<0.?(-.31-p.y)/d.y:99.,t=min(tx,min(tb,tz));vec3 c,mu=mix(c0,vec3(1.,.95,.86)*max(c0.r,c0.g),.34);if(!ouv)mu=c0;vec3 q=p+d*t;
 c=t==tb?mu*(ouv?vec3(.66,.6,.56):vec3(.7)):t==tz?mu*.9:mu*.76;
 if(t==tb){c*=1.-.12*step(.5,fract(q.z*3.));c*=.72+.28*smoothstep(0.,.25,min(.52-abs(q.x),q.z+1.05));}
 if(ouv){vec3 bl=vec3(.95),te=h<.25?vec3(.12,.32,.62):h<.5?vec3(.1,.45,.36):h<.75?vec3(.62,.2,.34):vec3(.42,.3,.62),pe=h<.35?vec3(.78,.5,.35):h<.7?vec3(.9,.66,.5):vec3(.3,.16,.1),bo=vec3(.52,.28,.13),gr=vec3(.25,.27,.3);float e=ty==0.&&h>.5?-.14:.1;
  if(ty==0.||ty==6.){meuble(p,d,vec3(e-.17,-.31,-.82),vec3(e+.17,-.16,-.14),bl,t,c);meuble(p,d,vec3(e-.2,-.31,-.88),vec3(e+.2,-.02,-.82),bo,t,c);if(oc){meuble(p,d,vec3(e-.18,-.3,-.6),vec3(e+.18,-.11,-.13),te,t,c);meuble(p,d,vec3(e-.07,-.16,-.78),vec3(e+.07,-.05,-.64),pe,t,c);}else meuble(p,d,vec3(e-.13,-.16,-.8),vec3(e+.13,-.12,-.66),vec3(.72,.8,.9),t,c);
   if(ty==6.)meuble(p,d,vec3(-e-.3,-.31,-.5),vec3(-e-.08,-.12,-.22),vec3(.95,.6,.7),t,c);else meuble(p,d,vec3(-e*2.4-.08,-.31,-.84),vec3(-e*2.4+.08,-.14,-.68),bo,t,c);}
  else if(ty==1.){meuble(p,d,vec3(-.52,-.31,-.72),vec3(.52,-.1,-.36),bl,t,c);for(float i=0.;i<4.;i++){float x=-.42+i*.25+h*.06;vec3 k=mod(i+floor(h*9.),3.)<.5?vec3(.75,.12,.35):mod(i+floor(h*9.),3.)<1.5?vec3(.1,.4,.7):vec3(.95,.6,.05);meuble(p,d,vec3(x-.04,-.1,-.6),vec3(x+.04,.03,-.5),k,t,c);}if(oc){meuble(p,d,vec3(h*.4-.28,-.31,-.3),vec3(h*.4-.1,-.02,-.18),bl,t,c);meuble(p,d,vec3(h*.4-.25,-.02,-.3),vec3(h*.4-.13,.1,-.18),pe,t,c);}}
  else if(ty==2.){meuble(p,d,vec3(-.3,-.31,-.6),vec3(.3,-.13,-.26),bo,t,c);meuble(p,d,vec3(-.12,-.13,-.42),vec3(.12,.04,-.38),gr,t,c);meuble(p,d,vec3(-.5,-.31,-1.04),vec3(.5,.2,-.9),mix(te,bo,.5),t,c);if(oc){meuble(p,d,vec3(-.1,-.31,-.8),vec3(.1,-.02,-.68),te,t,c);meuble(p,d,vec3(-.065,-.02,-.8),vec3(.065,.1,-.68),pe,t,c);}}
  else if(ty==3.){meuble(p,d,vec3(-.2,-.31,-.66),vec3(.2,-.17,-.22),te,t,c);meuble(p,d,vec3(-.2,-.31,-.78),vec3(.2,.06,-.66),te*.9,t,c);meuble(p,d,vec3(.32,-.31,-.6),vec3(.36,.2,-.56),gr,t,c);meuble(p,d,vec3(.28,.06,-.62),vec3(.4,.2,-.54),vec3(.6,.8,.95),t,c);if(oc){meuble(p,d,vec3(-.1,-.18,-.64),vec3(.1,.02,-.48),bl,t,c);meuble(p,d,vec3(-.065,.02,-.64),vec3(.065,.14,-.5),pe,t,c);}}
  else if(ty==4.){meuble(p,d,vec3(-.34,-.31,-.92),vec3(.34,.22,-.6),bl,t,c);if(t<50.){vec3 g=p+d*((-.6-p.z)/d.z);if(abs((p+d*t).z+.6)<.002&&length(g.xy-vec2(0.,-.03))<.16)c=gr;}meuble(p,d,vec3(-.1,-.31,-.66),vec3(.1,-.15,-.12),vec3(.5,.68,.85),t,c);if(oc){meuble(p,d,vec3(-.08,-.15,-.6),vec3(.08,-.08,-.2),bl,t,c);meuble(p,d,vec3(-.055,-.15,-.2),vec3(.055,-.05,-.12),pe,t,c);}}
  else{meuble(p,d,vec3(-.13,-.31,-.78),vec3(.13,-.13,-.2),vec3(.1,.45,.4),t,c);meuble(p,d,vec3(.26,-.31,-.66),vec3(.42,.02,-.5),gr,t,c);meuble(p,d,vec3(.28,.02,-.62),vec3(.4,.14,-.54),vec3(.25,.85,.5),t,c);if(oc){meuble(p,d,vec3(-.11,-.13,-.66),vec3(.11,-.06,-.22),vec3(.62,.85,.8),t,c);meuble(p,d,vec3(-.06,-.13,-.76),vec3(.06,-.03,-.66),pe,t,c);}meuble(p,d,vec3(-.16,.2,-.6),vec3(.16,.25,-.34),vec3(.98),t,c);}
 }
 /* un reflet de ciel, en biais */c=mix(c,vec3(1.),.1*step(.84,fract((vLo.x+vLo.y*.7)*1.1+h)));
 c=mix(c,c0,ouv?.06:.4);diffuseColor.rgb=mix(c0,c,pr);}}`,
      );
  };
  m.customProgramCacheKey = () => "vitre";
  return m;
}
