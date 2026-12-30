// Dessine la même ville en deux styles : A (chromo 1900) et B (théâtre de papier)
import {writeFileSync} from 'fs'
let seed=7;const R=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const f=n=>n.toFixed(1)
const poly=a=>'M'+a.map(p=>f(p[0])+' '+f(p[1])).join('L')+'Z'
const rect=(x,y,w,h)=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]])
const ell=(x,y,a,b)=>`M${f(x-a)} ${f(y)}A${a} ${b} 0 1 1 ${f(x+a)} ${f(y)}A${a} ${b} 0 1 1 ${f(x-a)} ${f(y)}Z`
export function atelier(st){ // st: {c:{role:couleur}, ink, hatch}
 const F=(d,c,o={})=>{const col=st.c[c]??c
  if(st.ink)return `<path d="${d}" fill="${col}" transform="translate(1.6 1.2)"/>`+(o.h?`<path d="${o.h===1?d:o.h}" fill="url(#hat)"/>`:'')+`<path d="${d}" fill="none" stroke="${st.ink}" stroke-width="${o.w??1.3}" stroke-linejoin="round"/>`
  return `<path d="${d}" fill="${col}"/>`+(o.h&&o.h!==1?`<path d="${o.h}" fill="#000" opacity=".13"/>`:'')}
 const L=(d,w=1.3,c)=>`<path d="${d}" fill="none" stroke="${st.ink??st.c[c??'trait']}" stroke-width="${st.ink?w:w*1.5}" stroke-linecap="round"/>`
 const G=(x,y,s,i,k=1)=>`<g transform="translate(${f(x)} ${f(y)}) scale(${f(s*k)==='0.0'?s*k:(s*k).toFixed(3)} ${s.toFixed(3)})">${i}</g>`
 const win=(x,y,w,h)=>F(`M${f(x)} ${f(y+h)}V${f(y+w/2)}A${w/2} ${w/2} 0 0 1 ${f(x+w)} ${f(y+w/2)}V${f(y+h)}Z`,R()<st.lit?'fenetre':'vitre',{w:.8})
 const maison=(w,h,t=0,c)=>{let s='';const x=-w/2;c??=['mur1','mur2','mur3'][R()*3|0]
  s+=F(rect(x,-h,w,h),c,{h:rect(x+w*.72,-h,w*.28,h)})
  const n=Math.max(2,w/17|0),m=Math.max(1,(h-14)/25|0)
  for(let j=0;j<m;j++)for(let i=0;i<n;i++)s+=win(x+6+i*(w-12)/n+((w-12)/n-8)/2,-h+9+j*25,8,14)
  if(t==0){s+=F(rect(x+w*.68,-h-w*.62,7,w*.4),'brique',{w:1});s+=F(poly([[x-4,-h],[0,-h-w*.55],[-x+4,-h]]),'toit',{h:poly([[0,-h-w*.55],[-x+4,-h],[w*.1,-h]])})}
  if(t==1){s+=F(`M${f(x-3)} ${-h}L${f(x+4)} ${f(-h-24)}H${f(-x-4)}L${f(-x+3)} ${-h}Z`,'toit',{h:1});for(let i=0;i<n;i++)s+=F(rect(x+10+i*(w-14)/n,-h-18,8,11),'fenetre',{w:.8});s+=F(rect(x+w*.7,-h-38,8,15),'brique',{w:1})}
  if(t==2){s+=F(`M${x} ${-h}C${x} ${-h-w*.75} 0 ${-h-w*.55} 0 ${-h-w*1.0}C0 ${-h-w*.55} ${-x} ${-h-w*.75} ${-x} ${-h}Z`,'cuivre',{h:`M0 ${-h-w}C0 ${-h-w*.55} ${-x} ${-h-w*.75} ${-x} ${-h}H${w*.12}Z`});s+=L(`M0 ${-h-w}v-14`)}
  s+=F(rect(x-3,-h-3,w+6,5),'corniche',{w:1});return s}
 const cheminee=h=>F(poly([[-9,0],[-6,-h],[6,-h],[9,0]]),'brique',{h:poly([[2,0],[1,-h],[6,-h],[9,0]])})+F(rect(-8,-h-6,16,8),'corniche',{w:1})+L(`M-7.4 ${-h*.6}H7.4M-7 ${-h*.72}H7`)
 const fumee=(n,r,dx)=>{let s='',x=0,y=0;const p=[];for(let i=0;i<n;i++){const q=r*(.45+i/n);p.push([x,y,q]);x+=dx*(.5+R()*.7);y-=q*.8}
  for(const[a,b,q]of p.reverse()){s+=F(ell(a,b,q*1.15,q),'fumee',{w:1.1});s+=L(`M${f(a-q*.5)} ${f(b+q*.25)}a${f(q*.5)} ${f(q*.45)} 0 0 0 ${f(q*.9)} ${f(q*.1)}M${f(a+q*.1)} ${f(b-q*.45)}a${f(q*.4)} ${f(q*.4)} 0 0 1 ${f(q*.5)} ${f(q*.5)}`,1,'fumeeT')}return s}
 const usine=(w,h,ch,sm=1)=>{let s='';for(let i=0;i<ch;i++){const x=-w/2+22+i*(w-44)/Math.max(1,ch-1),H=h+70+(i%2)*34;if(sm)s+=G(x,-H-10,1,fumee(7,19,17));s+=G(x,0,1,cheminee(H))}
  s+=F(rect(-w/2,-h,w,h),'mur4',{h:rect(w*.22,-h,w*.28,h)});const n=Math.round(w/36);for(let i=0;i<n;i++){const a=-w/2+i*w/n,b=a+w/n;s+=F(poly([[a,-h],[a,-h-22],[b,-h]]),'toit',{h:1});s+=win(a+9,-h+12,w/n-18,26)}
  return s+F(rect(-w/2-3,-h-3,w+6,5),'corniche',{w:1})}
 const palais=()=>{let s='';s+=F(rect(-150,-70,300,70),'palais',{h:rect(95,-70,55,70)})
  for(let i=0;i<14;i++)s+=win(-143+i*21,-55,11,34)
  for(const x of[-128,128]){s+=F(rect(x-22,-100,44,100),'palais',{h:rect(x+6,-100,16,100)});s+=F(`M${x-24} -100C${x-24} -140 ${x} -132 ${x} -158C${x} -132 ${x+24} -140 ${x+24} -100Z`,'cuivre',{h:`M${x} -158C${x} -132 ${x+24} -140 ${x+24} -100H${x+4}Z`});s+=win(x-7,-84,14,30)}
  s+=F(rect(-52,-120,104,120),'palais',{h:rect(26,-120,26,120)});for(let i=0;i<5;i++)s+=F(rect(-46+i*21,-62,7,62),'corniche',{w:1});s+=F(poly([[-58,-64],[0,-92],[58,-64]]),'corniche',{h:1})
  s+=F(rect(-40,-142,80,22),'corniche');s+=F(`M-42 -142C-42 -205 42 -205 42 -142Z`,'cuivre',{h:`M12 -188C34 -182 42 -165 42 -142H16Z`});s+=L('M-22 -142C-22 -175 -10 -188 0 -189C10 -188 22 -175 22 -142M0 -189V-142')
  s+=F(rect(-9,-212,18,24),'palais');s+=F(poly([[-12,-212],[0,-236],[12,-212]]),'cuivre');s+=F(ell(0,-106,12,12),'fenetre');s+=L('M0 -106V-114M0 -106L6 -103')
  s+=L('M0 -236V-276');return s+F('M1 -275C14 -284 24 -266 42 -275V-254C24 -246 14 -263 1 -254Z','accent')}
 const horloge=h=>F(rect(-17,-h,34,h),'mur2',{h:rect(6,-h,11,h)})+win(-6,-h+52,12,26)+win(-6,-h+92,12,26)+F(rect(-21,-h-2,42,6),'corniche')+F(ell(0,-h+26,13,13),'fenetre')+L(`M0 ${-h+26}v-9M0 ${-h+26}l6 4`)+F(poly([[-22,-h-2],[0,-h-62],[22,-h-2]]),'toit',{h:poly([[0,-h-62],[22,-h-2],[5,-h-2]])})+L(`M0 ${-h-62}v-14`)
 const viaduc=(w,h)=>{const n=Math.round(w/62),a=w/n;let d=`M0 ${-h}H${w}V0`;for(let i=n-1;i>=0;i--){const x=i*a;d+=`H${f(x+a-8)}V${f(-h+12+(a-16)/2)}A${f((a-16)/2)} ${f((a-16)/2)} 0 0 0 ${f(x+8)} ${f(-h+12+(a-16)/2)}V0`}
  return F(d+'H0Z','pierre',{h:0})+F(rect(-2,-h-5,w+4,7),'corniche')}
 const train=()=>{let s=G(46,-44,.8,fumee(6,15,-22));for(let i=1;i<4;i++){const x=-8-i*66;s+=F(rect(x,-30,60,24),i%2?'accent':'mur3',{h:1});for(let j=0;j<4;j++)s+=F(rect(x+6+j*13,-25,8,9),'fenetre',{w:.8});for(const q of[13,47])s+=F(ell(x+q,-4,6,6),'metal')}
  s+=F(rect(-6,-38,24,32),'accent');s+=F(rect(-1,-32,12,12),'fenetre',{w:.8});s+=F('M18 -28H54A9 9 0 0 1 54 -8H18Z','metal',{h:1});s+=F(poly([[42,-28],[40,-46],[52,-46],[50,-28]]),'metal');for(const q of[4,26,46])s+=F(ell(q,-6,9,9),'metal');return s}
 const dirigeable=(c='accent')=>{let s=F(poly([[-100,-6],[-142,-34],[-134,0],[-142,34],[-100,8]]),'corniche',{h:1});s+=F('M-125 0C-90 -48 70 -54 125 0C70 54 -90 48 -125 0Z',c,{h:'M-125 0C-90 48 70 54 125 0C70 26 -80 24 -125 0Z'})
  s+=L('M-125 0C-60 -18 70 -20 125 0M-125 0C-60 18 70 20 125 0M-60 -34C-50 -15 -50 15 -60 34M0 -40C10 -18 10 18 0 40M60 -34C70 -15 70 15 60 34');s+=L('M-50 34L-32 58M50 36L34 58M0 40V58');s+=F('M-46 58H50L40 78H-36Z','bois',{h:1});for(let i=0;i<5;i++)s+=F(rect(-31+i*14,62,8,8),'fenetre',{w:.8})
  return s+F('M-52 68C-60 52 -56 46 -53 46C-48 52 -50 62 -52 68C-60 84 -56 90 -53 90C-48 84 -50 74 -52 68Z','metal',{w:1})}
 const ballon=(c='accent',c2='creme',r=30,cd=26)=>F(`M0 ${r*1.35}C${-r*.4} ${r*.9} ${-r} ${r*.5} ${-r} 0A${r} ${r} 0 0 1 ${r} 0C${r} ${r*.5} ${r*.4} ${r*.9} 0 ${r*1.35}Z`,c)+F(`M0 ${r*1.35}C${-r*.5} ${r*.4} ${-r*.5} ${-r*.8} 0 ${-r}C${r*.5} ${-r*.8} ${r*.5} ${r*.4} 0 ${r*1.35}Z`,c2,{w:1})+(st.ink?`<path d="M${r*.3} ${-r*.95}A${r} ${r} 0 0 1 ${r} 0C${r} ${r*.5} ${r*.4} ${r*.9} 0 ${r*1.35}C${r*.6} ${r*.5} ${r*.8} ${-r*.4} ${r*.3} ${-r*.95}Z" fill="url(#hat)"/>`:`<path d="M${r*.3} ${-r*.95}A${r} ${r} 0 0 1 ${r} 0C${r} ${r*.5} ${r*.4} ${r*.9} 0 ${r*1.35}C${r*.6} ${r*.5} ${r*.8} ${-r*.4} ${r*.3} ${-r*.95}Z" opacity=".13"/>`)+(cd?L(`M-5 ${r*1.3}V${r*1.35+cd-10}M5 ${r*1.3}V${r*1.35+cd-10}`)+F(rect(-7,r*1.35+cd-12,14,11),'bois'):'')
 const socle=w=>{let d=`M${-w/2} 0H${w/2}`;const n=8;for(let i=1;i<n;i++){const t=i/n,x=w/2-w*t;d+=`L${f(x+R()*10)} ${f(16+Math.sin(t*Math.PI)*w*.17+R()*16)}`}return F(d+'Z','roche',{h:`M${w*.1} 0H${w/2}L${w*.3} ${w*.11}L${w*.05} ${w*.17}Z`})+F(`M${-w/2-6} -4H${w/2+6}V5H${-w/2-6}Z`,'herbe')}
 const arbre=(h=44)=>F(rect(-3,-h*.5,6,h*.5),'bois',{w:1})+F(`M0 ${-h*1.25}C${h*.5} ${-h*1.2} ${h*.5} ${-h*.7} ${h*.36} ${-h*.5}C${h*.2} ${-h*.3} ${-h*.2} ${-h*.3} ${-h*.36} ${-h*.5}C${-h*.5} ${-h*.7} ${-h*.5} ${-h*1.2} 0 ${-h*1.25}Z`,'feuille',{h:`M${h*.1} ${-h*1.2}C${h*.5} ${-h*1.2} ${h*.5} ${-h*.7} ${h*.36} ${-h*.5}C${h*.25} ${-h*.35} ${h*.1} ${-h*.35} 0 ${-h*.36}C${h*.3} ${-h*.7} ${h*.25} ${-h} ${h*.1} ${-h*1.2}Z`})
 const pylone=h=>{let s=F(`M-34 0C-14 ${-h*.4} -8 ${-h*.7} -6 ${-h}H6C8 ${-h*.7} 14 ${-h*.4} 34 0H20C10 ${-h*.22} -10 ${-h*.22} -20 0Z`,'metal');s+=F(rect(-20,-h*.45,40,7),'corniche');for(const y of[1,.72]){s+=F(rect(-32,-h*y-4,64,7),'corniche');s+=L(`M-30 ${-h*y-4}v-9h60v9M-15 ${-h*y-4}v-9M0 ${-h*y-4}v-9M15 ${-h*y-4}v-9`)}s+=L(`M0 ${-h-4}v-40`);return s+F(`M0 ${-h-44}l26 7l-26 8z`,'accent')}
 const volant=()=>F('M-3 -4C-18 -26 -38 -18 -44 -6C-30 -10 -16 -4 -3 4Z','creme',{h:1})+F('M3 -4C14 -30 36 -28 44 -16C28 -16 16 -6 3 4Z','creme')+F(ell(0,-10,4.5,5),'peau')+F('M-5 -14H5L3 -23H-3Z','metal')+F('M-5 -5H5L7 12L16 24L11 26L0 15L-8 27L-13 24L-5 10Z','accent2',{h:1})
 const nuage=(w,o=1)=>{const d=`M${-w} 0C${-w*1.1} ${-w*.22} ${-w*.7} ${-w*.32} ${-w*.55} ${-w*.22}C${-w*.45} ${-w*.55} ${w*.05} ${-w*.55} ${w*.12} ${-w*.28}C${w*.35} ${-w*.48} ${w*.7} ${-w*.32} ${w*.62} ${-w*.14}C${w*.95} ${-w*.2} ${w*1.05} 0 ${w*.9} 0Z`;return st.ink?`<path d="${d}" fill="${st.c.nuage}" opacity="${o}"/><path d="${d}" fill="none" stroke="${st.ink}" stroke-width=".9" opacity=".55"/>`:F(d,'nuage')}
 return{F,L,G,maison,usine,palais,horloge,viaduc,train,dirigeable,ballon,socle,arbre,pylone,volant,nuage,cheminee,fumee,rect,poly,ell,R}}
const rangee=(a,x0,x1,y,h0,h1,gap=0)=>{let s='',x=x0;while(x<x1){const w=44+a.R()*34,h=h0+a.R()*(h1-h0);s+=a.G(x+w/2,y,1,a.maison(w,h,a.R()*3|0));x+=w+gap*a.R()}return s}
const ile=(a,w,items,ballons)=>{let s='';for(const[x,y,r,c,c2]of ballons)s+=a.L(`M${x} ${y+r*1.35}L${x*.86} 0`,1)+a.G(x,y,1,a.ballon(c,c2,r,0));return s+a.socle(w)+items}
// ---------- A : carte postale, 1200x500
function A(vol){seed=11
 const a=atelier({ink:'#2b2a35',lit:.35,c:vol?{mur1:'#f0d9a8',mur2:'#eec3a4',mur3:'#cfd9c2',mur4:'#d9b48f',toit:'#6f93a0',brique:'#d5765a',cuivre:'#7fb3a2',corniche:'#f7ebcb',palais:'#f6e2b4',fenetre:'#f7c65b',vitre:'#8fb2b5',fumee:'#ece4d2',pierre:'#e3cfa6',accent:'#d9553f',accent2:'#3f6f8c',metal:'#7d8790',bois:'#b07a4c',creme:'#fbf0d2',roche:'#c9a57c',herbe:'#94b069',feuille:'#86a860',peau:'#f3c9a4',nuage:'#fdf4e0'}
 :{mur1:'#cdb48c',mur2:'#c39a80',mur3:'#a9a893',mur4:'#a87f66',toit:'#5b626c',brique:'#a4543f',cuivre:'#6f8f84',corniche:'#dcc9a2',palais:'#dfc592',fenetre:'#f3b544',vitre:'#6d7f86',fumee:'#a39a94',pierre:'#b9a37e',accent:'#b8432f',accent2:'#3f5f78',metal:'#565c66',bois:'#7d5638',creme:'#ecdcb6',roche:'#a88a68',herbe:'#8a8f5e',feuille:'#7b8455',peau:'#e3b890',nuage:'#d8c3a4'}})
 let s=`<defs><linearGradient id="ciel" x1="0" y1="0" x2="0" y2="1">${vol?'<stop offset="0" stop-color="#8fbfc4"/><stop offset=".6" stop-color="#e5dcb8"/><stop offset="1" stop-color="#f3c79e"/>':'<stop offset="0" stop-color="#8b8078"/><stop offset=".55" stop-color="#cfa67c"/><stop offset="1" stop-color="#e2a566"/>'}</linearGradient>
 <pattern id="hat" width="4.2" height="4.2" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M0 0V4.2" stroke="#2b2a35" stroke-width="1" opacity=".62"/></pattern>
 <pattern id="pt" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2.5" cy="2.5" r="1" fill="#c65a3c" opacity=".3"/></pattern>
 <filter id="main" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="3.4"/></filter>
 <filter id="grain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2"/><feColorMatrix values="0 0 0 0 .25  0 0 0 0 .18  0 0 0 0 .1  0 0 0 1.1 -.5"/></filter></defs><rect width="1200" height="500" fill="url(#ciel)"/><rect width="1200" height="500" fill="url(#pt)"/><g filter="url(#main)">`
 const g=a.G
 if(!vol){for(const[x,y,w]of[[150,120,120],[600,70,150],[1010,130,130]])s+=g(x,y,1,a.nuage(w,.55))
  s+=`<g opacity=".5">${rangee(a,-20,1210,372,60,130)}</g>`
  s+=g(110,392,.95,a.usine(210,74,3))+g(1050,392,.95,a.usine(250,80,4))+g(330,392,.8,a.usine(150,60,2))
  s+=a.F('M380 420C450 345 520 335 600 335S760 345 830 420Z','roche',{h:'M640 336C740 342 780 360 830 420H700Z'})+g(600,338,1,a.palais())
  s+=rangee(a,-10,420,440,46,84)+rangee(a,790,1210,440,46,84)+g(452,440,1,a.horloge(150))
  s+=g(-10,512,1,a.viaduc(1230,86))+g(700,421,1,a.train())
 }else{for(const[x,y,w]of[[130,180,120],[610,330,190],[1050,150,130],[420,70,80],[930,350,120]])s+=g(x,y,1,a.nuage(w,.9))
  s+=`<g opacity=".45">${rangee(a,-20,1210,452,26,60,30)}</g>`+a.F('M-10 452C200 420 420 455 620 440S1000 425 1210 450V512H-10Z','herbe')
  for(let i=0;i<34;i++)s+=g(12+i*36+a.R()*18,462+a.R()*34,.7+a.R()*.5,a.arbre())
  s+=g(600,312,1,ile(a,350,a.palais(),[[-215,-190,46,'accent','creme'],[215,-190,46,'accent','creme'],[-120,-232,34,'accent2','creme'],[120,-232,34,'accent2','creme']]))
  s+=g(228,322,1,ile(a,230,g(-74,0,1,a.maison(56,66,0))+g(-16,0,1,a.maison(56,92,2))+g(44,0,1,a.maison(58,56,1))+g(94,0,.8,a.arbre()),[[-92,-160,34,'cuivre','creme'],[70,-172,38,'accent','creme']]))
  s+=g(962,336,1,ile(a,220,g(-70,0,1,a.maison(60,58,1))+g(-14,0,1,a.horloge(112))+g(46,0,1,a.maison(62,74,0))+g(94,0,.75,a.arbre()),[[-82,-160,36,'accent2','creme'],[82,-164,34,'cuivre','creme']]))
  s+=g(1130,488,1.05,a.pylone(300))+g(60,490,.9,a.pylone(250))
  s+=g(168,88,.72,a.dirigeable('accent2'))+g(976,86,.86,a.dirigeable('accent'),-1)+g(395,398,1,a.volant())+g(806,412,1.15,a.volant())
 }
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="500" viewBox="0 0 1200 500">${s}</g><rect width="1200" height="500" filter="url(#grain)" opacity=".5"/></svg>`}
// ---------- B : théâtre de papier, 1280x720
function B(vol){seed=23
 const a=atelier({lit:.75,c:vol?{mur1:'#f2b98a',mur2:'#ee9d7c',mur3:'#f6d2a2',mur4:'#e08a6a',toit:'#2f6f7e',brique:'#c9503f',cuivre:'#3f9a92',corniche:'#fdebc8',palais:'#fbe0ae',fenetre:'#fff3c4',vitre:'#b8685c',fumee:'#f7dcc0',pierre:'#d98e6b',accent:'#e2483a',accent2:'#1f5f78',metal:'#21485c',bois:'#8c4a3a',creme:'#fff1d6',roche:'#c46f58',herbe:'#5aa27f',feuille:'#3b8a72',peau:'#ffd9b0',nuage:'#fff0d8',trait:'#21485c',fumeeT:'#e8bf9d'}
 :{mur1:'#7b4a55',mur2:'#8d5353',mur3:'#69465a',mur4:'#5b3a4c',toit:'#33283f',brique:'#a3463c',cuivre:'#3d6f72',corniche:'#c98d62',palais:'#d9a066',fenetre:'#ffd76a',vitre:'#3b2c42',fumee:'#5c4a5e',pierre:'#4a3247',accent:'#d8432f',accent2:'#2c5165',metal:'#231c30',bois:'#4c2f3a',creme:'#eec795',roche:'#8a5348',herbe:'#4d5a4c',feuille:'#425a4e',peau:'#e9b58a',nuage:'#e79a5c',trait:'#1c1626',fumeeT:'#463849'}})
 const g=a.G,K=(y,b,i)=>`<g filter="url(#o${b})">${i}</g>`
 const cy=300,ray=Array.from({length:36},(_,i)=>{const t=i*Math.PI/18;return i%2?'':`M640 ${cy}L${f(640+900*Math.cos(t))} ${f(cy+900*Math.sin(t))}L${f(640+900*Math.cos(t+.1745))} ${f(cy+900*Math.sin(t+.1745))}Z`}).join('')
 let s=`<defs>${[[1,4,3,.35],[2,8,6,.42],[3,13,10,.5]].map(([n,y,b,o])=>`<filter id="o${n}" x="-10%" y="-10%" width="120%" height="190%"><feDropShadow dx="${y*.45}" dy="${y}" stdDeviation="${b}" flood-color="#14091c" flood-opacity="${o}"/></filter>`).join('')}
 <radialGradient id="lu" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#fff" stop-opacity="${vol?.55:.28}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="vi" cx=".5" cy=".4" r=".75"><stop offset=".6" stop-opacity="0"/><stop offset="1" stop-opacity=".45"/></radialGradient>
 <filter id="pap" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".5 .7" numOctaves="4" seed="4" result="n"/><feDiffuseLighting in="n" lighting-color="#fff" surfaceScale=".9"><feDistantLight azimuth="50" elevation="62"/></feDiffuseLighting></filter><clipPath id="sc"><rect x="50" y="20" width="1180" height="540"/></clipPath></defs>
 <rect width="1280" height="720" fill="#1b1220"/><g clip-path="url(#sc)"><rect width="1280" height="720" fill="${vol?'#8ecbc4':'#d9743f'}"/><path d="${ray}" fill="${vol?'#a6d8cd':'#e5854a'}"/><rect width="1280" height="720" fill="url(#lu)"/>`
 const fil=(x,y)=>`<path d="M${x} 20V${y}" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>`
 if(!vol){s+=K(0,1,a.F(a.ell(640,240,120,120),'#f6b45c'))
  s+=K(0,1,g(270,170,1,a.nuage(130))+g(1010,150,1,a.nuage(150)))
  s+=K(0,1,`<g>${rangee(atelierTeinte(vol),40,1240,400,70,150)}</g>`)
  s+=K(0,2,g(225,430,1.05,a.usine(220,80,3))+g(1050,430,1.05,a.usine(240,86,4)))
  s+=K(0,2,a.F('M400 470C470 370 560 352 640 352S810 370 880 470Z','roche')+g(640,356,.95,a.palais()))
  s+=K(0,2,rangee(a,52,440,482,48,96)+rangee(a,850,1230,482,48,96)+g(470,482,1,a.horloge(150)))
  s+=K(0,3,g(20,560,1,a.viaduc(1240,82))+g(760,473,1.05,a.train()))
 }else{s+=K(0,1,a.F(a.ell(640,230,120,120),'#ffe2a0'))
  s+=K(0,1,g(280,250,1,a.nuage(140))+g(1030,210,1,a.nuage(150))+g(640,450,1,a.nuage(230)))
  s+=K(0,1,a.F('M40 480C260 430 420 470 640 455S1000 430 1240 470V560H40Z','#7dbb95'))
  s+=K(0,2,g(1120,545,1.1,a.pylone(300))+g(166,545,1.02,a.pylone(260)))
  s+=fil(500,150)+fil(780,150)+K(0,2,g(640,335,.9,ile(a,350,a.palais(),[[-215,-190,46,'accent','creme'],[215,-190,46,'accent','creme'],[-120,-232,34,'accent2','creme'],[120,-232,34,'accent2','creme']])))
  s+=fil(300,180)+K(0,2,g(300,372,.95,ile(a,230,g(-74,0,1,a.maison(56,66,0))+g(-16,0,1,a.maison(56,92,2))+g(44,0,1,a.maison(58,56,1))+g(94,0,.8,a.arbre()),[[-92,-160,34,'cuivre','creme'],[70,-172,38,'accent','creme']])))
  s+=fil(966,190)+K(0,2,g(966,384,.95,ile(a,220,g(-70,0,1,a.maison(60,58,1))+g(-14,0,1,a.horloge(112))+g(46,0,1,a.maison(62,74,0))+g(94,0,.75,a.arbre()),[[-82,-160,36,'accent2','creme'],[82,-164,34,'cuivre','creme']])))
  s+=fil(250,84)+fil(1030,92)+K(0,3,g(258,126,.68,a.dirigeable('accent2'))+g(1010,132,.78,a.dirigeable('accent'),-1))
  let b='';for(let i=0;i<29;i++)b+=g(50+i*43+a.R()*16,548+a.R()*8,.95+a.R()*.6,a.arbre());s+=K(0,3,a.F('M40 530C300 505 500 535 700 520S1050 505 1240 528V570H40Z','herbe')+b)+K(0,2,g(455,440,1.15,a.volant())+g(822,436,1.15,a.volant(),-1))}
 s+=`<rect width="1280" height="720" fill="url(#vi)"/></g>`
 // cadre de scène
 const rid=(k)=>{let q='';for(let i=0;i<5;i++)q+=`<path d="M${-10+i*30} 0H${24+i*30}C${20+i*28} 260 ${14+i*22} 380 ${8+i*13} 420C${4+i*14} 470 ${10+i*20} 520 ${8+i*24} 570H${-22+i*24}C${-14+i*18} 500 ${-14+i*14} 460 ${-14+i*12} 420C${-14+i*20} 330 ${-10+i*28} 200 ${-10+i*30} 0Z" fill="${['#a62b2b','#8f2027','#b5332f','#8a1e26','#a92d2c'][i]}"/>`;return `<g filter="url(#o3)" transform="translate(${k>0?0:1280} 0) scale(${k} 1)">${q}<path d="M-20 410H78V432H-20Z" fill="#e0a94a"/></g>`}
 s+=rid(1)+rid(-1)
 let fr='M-10 -10H1290V34';for(let i=0;i<10;i++)fr+=`A64 40 0 0 1 ${1290-(i+1)*130} 34`;s+=`<g filter="url(#o3)"><path d="${fr}Z" fill="#8f2027"/>`;for(let i=0;i<10;i++)s+=`<path d="M${1290-i*130} 34A64 40 0 0 1 ${1160-i*130} 34" fill="none" stroke="#e0a94a" stroke-width="5"/>`
 s+=`</g><g filter="url(#o3)"><path d="M-10 560H1290V730H-10Z" fill="#2a1a2e"/><path d="M-10 556H1290V566H-10Z" fill="#e0a94a"/></g>`
 for(let i=0;i<11;i++)s+=`<path d="M${120+i*104-18} 556A18 18 0 0 1 ${120+i*104+18} 556Z" fill="#e0a94a"/><path d="M${120+i*104-11} 556A11 11 0 0 1 ${120+i*104+11} 556Z" fill="#fff0c0"/>`
 return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">${s}<rect width="1280" height="720" filter="url(#pap)" style="mix-blend-mode:multiply" opacity=".55"/></svg>`}
function atelierTeinte(){const m='#b85a3c',c={};for(const k of'mur1 mur2 mur3 mur4 toit brique cuivre corniche palais vitre'.split(' '))c[k]=m;return atelier({lit:.4,c:{...c,fenetre:'#f3a04f',vitre:'#9c4833',trait:m}})}
if(process.argv[1]===import.meta.filename){writeFileSync('A0.svg',A(0));writeFileSync('A1.svg',A(1));writeFileSync('B0.svg',B(0));writeFileSync('B1.svg',B(1))}
