import * as THREE from 'three';
import { p, t } from '../jeu';
import { calme, doux, mel } from '../outils';
import { C, cam, fin, rendu, scene } from './ville';
// Rendu dessiné : la 3D devient un croquis au crayon rehaussé d'aquarelle, dont les couleurs suivent les époques
const EPOQUES=[ // année, saturation, lavis, hachures, trait, virage, encre, papier, teinte
 [1790,0,.62,1,.98,0,'#2a2a2e','#f5f4f0','#ffffff'],[1848,0,.62,1,.98,0,'#2a2a2e','#f5f4f0','#ffffff'],
 [1872,.1,.8,.75,1,0,'#4d3423','#f3e6cc','#f0c995'],[1918,.16,.82,.65,1,0,'#4d3423','#f4e8d0','#f0cb9a'],
 [1938,.85,.72,.35,.95,0,'#3b3a48','#faf4e6','#fff6e6'],[1968,.95,.76,.3,.9,0,'#3b3a48','#faf4e6','#fff8ea'],
 [1980,1.75,.98,.1,.9,1,'#43207a','#fff0f5','#ffffff'],[1994,1.75,.98,.1,.9,1,'#43207a','#fff0f5','#ffffff'],
 [2006,1.08,.96,0,.62,0,'#24425c','#ffffff','#ffffff'],[2032,1.08,.96,0,.62,0,'#24425c','#ffffff','#ffffff'],
 [2060,1.2,.9,0,.5,.12,'#0f6272','#f2fdfb','#e6fbff'],[2110,1.25,.88,0,.45,.14,'#0f6272','#f2fdfb','#e2faff']].map(e=>e.map(v=>typeof v==='string'?new THREE.Color().setStyle(v,THREE.LinearSRGBColorSpace):v))
const cible=(s,t)=>new THREE.WebGLRenderTarget(4,4,{samples:s,type:t}),CC=cible(4,THREE.HalfFloatType),CN=cible(0,THREE.UnsignedByteType);CN.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);CN.texture.minFilter=CN.texture.magFilter=THREE.NearestFilter
// Passe des formes : l'orientation, et dans l'alpha les traits de matière (briques, tuiles, pavés, feuillage, herbe)
const normales=new THREE.MeshNormalMaterial;normales.onBeforeCompile=o=>{o.vertexShader=o.vertexShader.replace('void main() {','attribute float genre;varying float vG;varying vec3 vW,vN;void main() {').replace('#include <project_vertex>',`#include <project_vertex>
 vec4 aw=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 aw=instanceMatrix*aw;
 #endif
 vW=(modelMatrix*aw).xyz;vG=genre;vN=inverseTransformDirection(transformedNormal,viewMatrix);`)
 const f=o.fragmentShader,i=f.lastIndexOf('}');o.fragmentShader=f.slice(0,i).replace('void main() {',`varying float vG;varying vec3 vW,vN;
float ha(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1,0)),f.x),mix(ha(i+vec2(0,1)),ha(i+1.),f.x),f.y);}
float li(float x,float pas){float e=fwidth(x),d=abs(fract(x/pas-.5)-.5)*pas;return(1.-smoothstep(e*.45,e*1.25,d))*smoothstep(2.6,5.,pas/max(e,1e-5));}
float rangs(vec2 p,float a,float b){float r=floor(p.y/a),e=fwidth(p.x),x=p.x+b*.5*mod(r,2.),d=abs(fract(x/b-.5)-.5)*b;return max(li(p.y,a),(1.-smoothstep(e*.45,e*1.25,d))*smoothstep(2.6,5.,b/max(e,1e-5)));}
float traits(){vec3 n=abs(normalize(vN));float s=n.x>n.z?vW.z:vW.x;vec2 m=vec2(s,vW.y);
 if(vG>7.5){float y=vW.y+br(vec2(s*.5,vW.y*.4))*1.1,a=smoothstep(.38,.62,br(vec2(s*.8,vW.y*1.3)));return max(li(y,.42)*a*.75,li(s+br(vec2(s*.9,vW.y*.7))*1.3,.6)*(1.-a)*.55);}
 if(vG>6.5){float z=smoothstep(.5,.72,br(vW.xz*1.1));return rangs(vW.xz,.13,.2)*z*.6;}
 if(vG>5.5)return n.y>.97||n.y<.05?0.:rangs(vec2(s,vW.y),.075,.12)*(.55+.45*br(m*3.));
 if(vG>4.5)return n.y>.6?0.:rangs(m,.07,.17)*smoothstep(.42,.62,br(m*1.9+7.))*.7;
 if(vG>3.5)return n.y<.7?0.:max(li(vW.x,.275),li(vW.z,.275))*(.3+.4*br(vW.xz*1.7));
 if(vG>1.5){vec2 c=vW.xz*2.6,i=floor(c),q=fract(c)-.5;q-=vec2(ha(i)-.5,ha(i+9.)-.5)*.5;vec2 e=vec2((q.x-q.y)*.707,-(q.x+q.y)*.707);float w=fwidth(e.x),t=0.;for(int k=-1;k<=1;k++){float f=float(k);t=max(t,(1.-smoothstep(w*.4,w*1.2,abs(e.x-f*(.05+e.y*.35))))*step(0.,e.y)*step(e.y,.2-abs(f)*.05));}return t*step(.74,ha(i+4.))*.6;}
 if(vG>.5){vec2 q=vec2(vW.x-vW.z,vW.y*1.3+(vW.x+vW.z)*.4)*8.;float b=br(q)+.5*br(q*2.1+5.),e=fwidth(b*3.);return(1.-smoothstep(e*.4,e*1.2,abs(fract(b*3.)-.5)))*smoothstep(1.2,.5,e*3.)*.75;}
 return 0.;}
void main() {`)+'gl_FragColor.a=traits();}'}
const U={c:{value:CC.texture},n:{value:CN.texture},z:{value:CN.depthTexture},px:{value:new THREE.Vector2},vue:{value:new THREE.Vector4},r:{value:1},reg:{value:new THREE.Vector4},vir:{value:0},encre:{value:new THREE.Color},papier:{value:new THREE.Color},teinte:{value:new THREE.Color}}
const feuille=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 u;uniform sampler2D c,n;uniform highp sampler2D z;uniform vec2 px;uniform vec4 vue,reg;uniform float r,vir;uniform vec3 encre,papier,teinte;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float b(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return b(p)*.5+b(p*2.1+7.)*.3+b(p*4.3+3.)*.2;}
vec3 s(vec2 p){return pow(clamp(texture2D(c,p).rgb,0.,1.),vec3(1./2.2));}
float l(vec3 a){return dot(a,vec3(.3,.59,.11));}
float bord(vec2 p,float e){vec2 a=vec2(px.x*e,0.),o=vec2(0.,px.y*e);
 vec3 N=abs(texture2D(n,p+a).rgb-texture2D(n,p-a).rgb)+abs(texture2D(n,p+o).rgb-texture2D(n,p-o).rgb);float Z=texture2D(z,p).r*2.;
 float d=(abs(texture2D(z,p+a).r+texture2D(z,p-a).r-Z)+abs(texture2D(z,p+o).r+texture2D(z,p-o).r-Z))*299.;
 float k=abs(l(s(p+a))-l(s(p-a)))+abs(l(s(p+o))-l(s(p-o)));
 return clamp(max(max(smoothstep(.25,.9,N.x+N.y+N.z),smoothstep(.25,.8,d)),smoothstep(.09,.42,k)*.72),0.,1.);}
void main(){vec2 v=mix(vue.xy,vue.zw,u);
 float q=(vue.z-vue.x)*px.x; // unités de la ville par pixel : le tremblé reste accroché au dessin
 vec2 w=vec2(b(v*1.3)-.5,b(v*1.3+31.)-.5),w2=vec2(b(v*1.7+80.)-.5,b(v*1.7+57.)-.5);
 float t=bord(u+w*1.3*px*r,.52*r),t2=bord(u+w2*2.6*px*r,.45*r);
 float grain=h(floor(u/px/r)),pa=fb(u/px/r*.35);
 // Lavis : déborde un peu des traits, se charge et s'éclaircit
 vec3 k=s(u+(w*2.6+w2*1.6)*px*r);float g=l(k),nu=fb(v*.42),fin=fb(v*1.9+9.);
 k=mix(vec3(g),k,reg.x);k*=teinte;
 k=mix(k,mix(vec3(.36,.16,.72),mix(vec3(1.,.36,.66),vec3(1.,.93,.55),smoothstep(.5,.95,g)),smoothstep(.12,.6,g)),vir*.24);
 float ciel=step(.9999,texture2D(z,u+w*1.3*px*r).r),nb=fb(v*vec2(.085,.15)+3.)+(fin-.5)*.05,tache=mix(mix(.25,1.,smoothstep(-18.5,-11.5,v.y+(nu-.5)*5.)),smoothstep(.62,.36,nb)*(.55+.45*smoothstep(-16.,12.,v.y)),ciel),rebord=tache*(1.-tache)*4.;
 float dose=reg.y*(.72+.5*nu)*(.9+.2*fin);k=mix(papier,k*mix(vec3(1.),papier,.5),clamp(dose,0.,1.)*tache);k*=1.-rebord*.07*reg.w;
 // Hachures dans les ombres
 float a=u.x/px.x/r,o=u.y/px.y/r,tr=(b(v*2.)-.5)*3.,h1=smoothstep(.35,.0,abs(fract((a+o+tr)/3.4)-.5)),h2=smoothstep(.35,.0,abs(fract((a-o*1.2+tr)/3.9)-.5));
 float ha=h1*smoothstep(.72,.42,g)+h2*smoothstep(.45,.2,g);k=mix(k,encre,clamp(ha,0.,1.)*.38*reg.z*tache*(.6+.6*pa)*(1.-ciel));k=mix(k,papier,ciel*.3);
 float mine=(.55+.75*pa)*(.8+.3*grain)*mix(1.,.5,smoothstep(.022,.05,q));float mt=texture2D(n,u+w*1.3*px*r).a*(1.-ciel);k=mix(k,encre,clamp(max(t*.95+t2*.22*reg.z,mt*.62)*reg.w*mine,0.,.92));
 k*=1.-((pa-.5)*.07+(grain-.5)*.025)*mix(1.,.35,ciel);gl_FragColor=vec4(k,1.);}`}))
feuille.frustumCulled=false;const planche=new THREE.Scene,camP=new THREE.Camera;planche.add(feuille)
let epoque=null,passe=2
// Les ambiances suivent les vraies dates ; une partie trop courte les parcourt toutes en accéléré
const anneeReelle=()=>p.fin>=2050?t:1800+300*(t-p.debut)/(p.fin-p.debut)
function regler(dt){const but=anneeReelle();epoque=epoque===null||calme?but:mel(epoque,but,Math.min(1,dt*4));let i=EPOQUES.findIndex(e=>e[0]>=epoque);i=Math.max(1,i);const a=EPOQUES[i-1],c=EPOQUES[i],k=doux((epoque-a[0])/(c[0]-a[0])),m=j=>mel(a[j],c[j],k)
 U.reg.value.set(m(1),m(2),m(3),m(4));U.vir.value=m(5);U.encre.value.lerpColors(a[6],c[6],k);U.papier.value.lerpColors(a[7],c[7],k);U.teinte.value.lerpColors(a[8],c[8],k)}
function tracer(dt){regler(dt);const w=C.width,h=C.height;if(CC.width!==w||CC.height!==h){CC.setSize(w,h);CN.setSize(w,h);U.px.value.set(1/w,1/h)}U.r.value=fin;U.vue.value.set(cam.left,cam.bottom,cam.right,cam.top)
 rendu.shadowMap.autoUpdate=false;if(!(++passe%3))rendu.shadowMap.needsUpdate=true;rendu.setRenderTarget(CC);rendu.render(scene,cam);const f=scene.background;scene.background=null;scene.overrideMaterial=normales;rendu.setRenderTarget(CN);rendu.clear();rendu.render(scene,cam);scene.overrideMaterial=null;scene.background=f;rendu.setRenderTarget(null);rendu.render(planche,camP)}
export{tracer}
