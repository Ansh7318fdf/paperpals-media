// ================= SHOT: Goosebumps (Hidden Planet), 22.97 s, one corner of the 1923 street on a snowy day (deterministic: window.__t = seconds) =================
const SHOT_LEN=22.97,TS=1,sm1=x=>x<=0?0:x>=1?1:x*x*(3-2*x),ramp=(t,a,b)=>sm1((t-a)/(b-a)),V3=(x,y,z)=>new T.Vector3(x,y,z);
scene.add(camera);camera.near=.3;camera.updateProjectionMatrix();
// ---- ONE sun for every character: same direction as the building shadows (SUN). Lit side warm, shadow side cool violet (~22% darker), thin warm rim on the sun side ----
const SUNU={value:SUN.clone().normalize()};
function sunify(root){root.traverse(m=>{
 if(!m.isMesh||!m.material||m.material===shadowM||m.userData.sh)return;
 const g=m.geometry.type,round=g==='CircleGeometry'||(g==='PlaneGeometry'&&Math.abs(m.scale.x-m.scale.y)<.01*m.scale.x),mt=m.material.clone(),tx=!!mt.map,body=tx&&!round,sc=g==='CircleGeometry'?'.5':'1.';
 const key='sun'+(round?'R':'C')+(body?'B':'')+(tx?'T':'')+sc;mt.customProgramCacheKey=()=>key;
 mt.onBeforeCompile=sh=>{sh.uniforms.uSun=SUNU;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uSun;varying vec3 vSL;varying vec2 vLP;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\n vec3 ax_=normalize((modelMatrix*vec4(1.,0.,0.,0.)).xyz),ay_=normalize((modelMatrix*vec4(0.,1.,0.,0.)).xyz),az_=normalize((modelMatrix*vec4(0.,0.,1.,0.)).xyz);vSL=vec3(dot(uSun,ax_),dot(uSun,ay_),dot(uSun,az_));vLP=position.xy;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSL;varying vec2 vLP;')
   .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`{
  vec2 p=vLP*${sc}*2.;float fr=gl_FrontFacing?1.:-1.;vec3 n;
  ${round?'float r2=min(dot(p,p),.94);n=vec3(p,fr*sqrt(1.-r2));':'float px=clamp(p.x,-.97,.97);n=vec3(px,0.,fr*sqrt(1.-px*px));'}
  vec3 L=normalize(vec3(vSL.x*1.3,vSL.y,vSL.z));float d=dot(n,L);float lit=smoothstep(-.12,.5,d);
  vec3 tint=mix(vec3(.72,.77,.99),vec3(1.07,1.0,.88),lit);
  ${body?'tint*=mix(.88,1.,smoothstep(-1.,.5,p.y));':''}
  outgoingLight*=tint;
  ${tx?`float sg=vSL.x>=0.?1.:-1.,rs=.5+.5*smoothstep(0.,.4,abs(vSL.x));vec2 ts=vec2(1./256.,0.);
  float a5=texture2D(map,vUv+ts*5.*sg).a,a10=texture2D(map,vUv+ts*10.*sg).a;
  outgoingLight+=vec3(1.,.74,.42)*(1.-a10)*a5*diffuseColor.a*(.55*rs);`:''}
  gl_FragColor = vec4( outgoingLight, diffuseColor.a );}`)};
 m.material=mt})}
// ---- arms: shoulder -> elbow -> hand, coat sleeves + skin hands, posed by two angles (upper arm, forearm) ----
const ARM={hang:[.09,.13,1,1],hold:[.45,-2.35,1,1],throw:[2.7,3.0,1,1],up:[1.95,3.05,1,1],chin:[.2,-2.5,.8,1.34]};
// thinking pose from the real proportions: elbow down and slightly outward (upper arm foreshortened, the elbow is in front), forearm up in front of the body, hand just under the chin
function chinPose(o){const U=(o.hem-246)/2,sx=o.wt/2-8,a1=.2,s1=.8,L1=U*s1,ex=L1*Math.sin(a1),ey=-L1*Math.cos(a1),T=[(128+30)-(128+sx),248-236];   // T = where the mitten should sit (just under the chin), px from the shoulder
 const solve=(hx,hy)=>{const fx=hx-ex,fy=hy-ey;return{fx,fy,d:Math.hypot(fx,fy)}};let q=solve(T[0],T[1]);const h=[T[0]-22*q.fx/q.d,T[1]-22*q.fy/q.d];q=solve(h[0],h[1]);return[a1,Math.atan2(q.fx,-q.fy),s1,q.d/U]}
function mkArms(a){   // smooth painted sleeve ribbon (bends round the elbow, no joint discs) + mitten hand with a thumb
 const o=a.o,{k,X,Y}=common(o),U=Math.max(.3,(o.hem-246)*k)/2,W=(o.kind==='kid'?22:24)*k;
 a.arm=[-1,1].map(s=>({S:[X(128+s*(o.wt/2-8)),Y(248)],rb:limbMesh(a.r.root,'sleeve',o.coat,.05),mt:mittenMesh(a.r.root,o.skin,.58*k,.095),U,s,W}));
 a.r.arms.forEach(x=>x.visible=false)}
const mixA=(p,q,u)=>[0,1,2,3].map(i=>{const a=p[i]===undefined?1:p[i],b=q[i]===undefined?1:q[i];return a+(b-a)*u});
function armPose(a,t){const K=a.keys;let i=0;while(i<K.length-1&&t>=K[i+1].t)i++;const A=K[i],B=K[Math.min(i+1,K.length-1)],u=B.t>A.t?sm1((t-A.t)/(B.t-A.t)):0;
 a.arm.forEach(m=>{const side=m.s>0?'r':'l',p=mixA(A[side]||A.r,B[side]||B.r,u),L1=m.U*p[2],L2=m.U*p[3],th1=m.s*p[0],th2=m.s*p[1],
  E=[m.S[0]+L1*Math.sin(th1),m.S[1]-L1*Math.cos(th1)],H=[E[0]+L2*Math.sin(th2),E[1]-L2*Math.cos(th2)];
  m.rb.userData.set(m.S,E,H,m.W*1.02,m.W*.86,m.W*.72,m.W*.3);m.mt.userData.set(H,th2,m.s>0?1:-1)})}
ARM.tip=[1.85,2.85,1,1];ARM.hold=[.52,-2.15,1,1];
const acts=[];
const CST=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(12,8,30,.62)');gr.addColorStop(.5,'rgba(12,8,30,.30)');gr.addColorStop(1,'rgba(12,8,30,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
function actor(o,x,z,o2,t0,keys,opt){opt=opt||{};
 o.prop='none';const r=buildPerson(o),g=new T.Group(),sh=new T.Mesh(shadowGeo,shadowM);sh.rotation.x=-Math.PI/2;sh.scale.set(2.3,.3,1);
 const cs=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:CST,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));cs.userData.sh=true;cs.rotation.x=-Math.PI/2;{const kk=common(o).k;cs.scale.set(100*kk,42*kk,1)}cs.position.y=.03;   // soft contact shadow right under the feet
 g.add(sh,cs,r.root);scene.add(g);const y0=gY(x,z);g.position.set(x,y0,z);
 const a=Object.assign({g,r,o,x0:x,z0:z,y0,t0,hopH:0,dx:0,dz:0,sh,cs,keys},opt);
 if(o2){const {k,Y}=common(o),L=Array.isArray(o2)?o2:[{t:t0+.03,o:o2}];a.h1=r.root.children[1];a.fc=[{t:-9,m:a.h1}].concat(L.map(f=>{const m=part(r.root,drawHead(Object.assign({},o,f.o),false),256*k,256*k,0,Y(128),.031);m.visible=false;return{t:f.t,m}}))}
 mkArms(a);sunify(r.root);acts.push(a);return a}
const actUpd=(a,t)=>{
 if(a.fc){let j=0;while(j<a.fc.length-1&&t>=a.fc[j+1].t)j++;a.fc.forEach((f,i)=>f.m.visible=i===j)}
 const wk=a.walk?1-ramp(t,0,1.2):0,bob=wk>0?Math.abs(Math.sin(t*11))*.03*wk:0;
 a.g.position.set(a.x0+(a.wx||0)*wk,a.y0+bob,a.z0+(a.wz||0)*wk);a.cs.position.y=.03-bob;armPose(a,t);
 if(a.life){a.r.root.scale.y=1+.0075*Math.sin(6.2832*.32*t);a.r.root.rotation.z=.007*Math.sin(6.2832*.21*t+.8);a.r.root.position.x=.006*Math.sin(6.2832*.21*t+.8)}};

// ---------------- Goosebumps: story beats (seconds, from the voice) ----------------
const SC=[['hook',0],['muscle',3.367],['scared',5.767],['pull',6.733],['fur',8.333],['cat',10.467],['you',12.867],['twist',14.633],['hair',16.067],['nerve',19.533]];
const scene_=t=>{let i=0;while(i<SC.length-1&&t>=SC[i+1][1])i++;return{n:SC[i][0],t0:SC[i][1],t1:i+1<SC.length?SC[i+1][1]:SHOT_LEN}};
const W_={Cold:5.36,scared:6.0,pulls:6.88,straight:7.6,warm:9.92,look:11.04,bigger:11.2,barely:13.52,not:15.04,useless:15.2,Harvard:17.28,mice:18.88,same:19.68,nerve:19.92,also:20.4,wakes:20.64,stem:21.2,grow:22.08,hair:22.48,tiny:4.4,muscle:4.72,fur:1.84,Goosebumps:0.0};
const on=(t,a,d)=>ramp(t,a,a+(d||.22)),pop=x=>{x=Math.min(Math.max(x,0),1);return x<1?1+2.2*Math.pow(x-1,3)+1.2*Math.pow(x-1,2):1};
const io=(t,a,b)=>t<b?on(t,a,.22):-(1-ramp(t,b,b+.18));   // card in at a, out at b (negative = leaving)
camera.near=.1;camera.updateProjectionMatrix();

// ---------------- font for cards (Archivo Black, the caption font; SIL OFL) ----------------
const AB_URL='file://'+location.pathname.replace(/[^/]*$/,'')+'ArchivoBlack.ttf';
let AB_OK=false;try{const ff=new FontFace('AB',`url(${AB_URL})`);ff.load().then(f=>{document.fonts.add(f);AB_OK=true}).catch(()=>{})}catch(e){}
const CF=s=>`${s}px AB, "Arial Black", sans-serif`;
// a pill card: solid colour, thick ink outline, hard drop shadow, big letters (2-3 words)
function pill(g,cx,cy,txt,bg,fg,size,sc,rot){if(sc<=.02)return;g.save();g.translate(cx,cy);g.rotate(rot||0);g.scale(sc,sc);g.font=CF(size);
 const w=g.measureText(txt).width+size*1.1,h=size*1.45,sh=size*.14;
 rr(g,-w/2+sh*.6,-h/2+sh,w,h,h*.3,'rgba(28,21,17,.92)',0);rr(g,-w/2,-h/2,w,h,h*.3,bg,size*.13,INK);
 g.fillStyle='rgba(255,255,255,.16)';rr(g,-w/2+size*.25,-h/2+size*.18,w-size*.5,h*.3,h*.15,'rgba(255,255,255,.16)',0);
 g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,size*.06);g.restore()}
const cardScale=k=>{if(!k)return[0,0];if(k>0)return[pop(k),.35*Math.pow(1-Math.min(k,1),2)];const m=-k;return[m>.65?1+.12*(1-m)/.35:1.12*Math.pow(m/.65,1.4),-.3*(1-m)]};

// ---------------- cast ----------------
ARM.hug=[.42,-2.1,1,1];ARM.shrug=[.55,1.75,1,1];ARM.look=[.6,-1.3,1,1];ARM.point=[1.45,1.6,1,1];ARM.raise=[2.3,3.0,1,1];
const HP=V3(-3.3,0,-18.3),LP=V3(-2.35,0,-18.45),EP=V3(-1.15,0,-18.95),CP=V3(-5.05,0,-18.75);
const HERO=Object.assign(spec('man'),{skin:'#f1c7a0',coat:'#7a4a2c',tie:'#2f5a8a',shirt:'#f6efdc',hc:'#c9a24a',hairc:'#3a2516',lip:'#a14a3c',h:1.76,type:'coat',hat:'boater',hair:'short',expr:'worried',glasses:false,stache:false,turn:0});
const hero=actor(HERO,HP.x,HP.z,[
 {t:.03,o:{expr:'worried',turn:0}},{t:1.8,o:{expr:'shock',turn:1}},{t:2.7,o:{expr:'worried',turn:0}},{t:3.2,o:{expr:'calm',turn:2}},
 {t:5.75,o:{expr:'yelp',turn:-1}},{t:6.4,o:{expr:'worried',turn:0}},{t:8.2,o:{expr:'calm',turn:-2}},
 {t:12.87,o:{expr:'think',turn:2}},{t:13.45,o:{expr:'bored',turn:0}},{t:14.95,o:{expr:'shock',turn:2}},{t:15.6,o:{expr:'glad',turn:2}},{t:22.0,o:{expr:'happy',turn:0}}],0,
 [{t:0,r:ARM.hug,l:ARM.hug},{t:5.7,r:ARM.hug,l:ARM.hug},{t:5.9,r:ARM.up,l:ARM.up},{t:6.45,r:ARM.up,l:ARM.up},{t:6.75,r:ARM.hug,l:ARM.hug},
  {t:12.87,r:ARM.hug,l:ARM.hug},{t:13.1,r:ARM.look,l:ARM.hang},{t:13.4,r:ARM.shrug,l:ARM.shrug},{t:14.6,r:ARM.shrug,l:ARM.shrug},{t:14.9,r:ARM.hang,l:ARM.hang},
  {t:21.9,r:ARM.hang,l:ARM.hang},{t:22.15,r:ARM.up,l:ARM.up}],{life:true});
const LECT=Object.assign(spec('woman'),{skin:'#c98a5e',coat:'#2f6e5a',shirt:'#f6efdc',hc:'#7a2e2a',hairc:'#2a1a12',lip:'#9a3b33',h:1.66,type:'dress',hat:'cloche',expr:'calm',glasses:true,turn:1});
const lect=actor(LECT,LP.x,LP.z,[
 {t:.03,o:{expr:'calm',turn:2}},{t:3.3,o:{expr:'smirk',turn:2}},{t:12.87,o:{expr:'smirk',turn:-2}},{t:14.9,o:{expr:'grin',turn:-1}},{t:16.0,o:{expr:'calm',turn:2}},{t:22.0,o:{expr:'happy',turn:1}}],0,
 [{t:0,r:ARM.hang,l:ARM.hang},{t:3.3,r:ARM.hang,l:ARM.hang},{t:3.6,r:ARM.point,l:ARM.hang},{t:12.6,r:ARM.point,l:ARM.hang},{t:12.9,r:ARM.hang,l:ARM.hang},
  {t:14.85,r:ARM.hang,l:ARM.hang},{t:15.05,r:ARM.raise,l:ARM.hang},{t:15.9,r:ARM.raise,l:ARM.hang},{t:16.2,r:ARM.point,l:ARM.hang},{t:22.9,r:ARM.point,l:ARM.hang}],{life:true});

// ---------------- the easel with a live diagram (redrawn every frame) ----------------
const BW=1.0,BH=1.35,BY=.62,CW=1140,CH=1539,KS=CW/760;   // canvas drawn in 760 x 1026 units (x1.5)
const bc=cv(CW,CH),bg_=bc.getContext('2d'),btex=tex(bc);
const easel=new T.Group();easel.position.copy(EP);scene.add(easel);
{const wd=lam({color:0x6b4a2b}),wd2=lam({color:0x5a3d22});
 [[-.42,.12],[.42,-.12]].forEach(([x,r])=>{const l=new T.Mesh(new T.BoxGeometry(.06,2.15,.06),wd);l.position.set(x,1.02,.06);l.rotation.z=r;l.castShadow=true;easel.add(l)});
 const bl=new T.Mesh(new T.BoxGeometry(.06,2.05,.06),wd2);bl.position.set(0,1.0,-.38);bl.rotation.x=-.22;easel.add(bl);
 const ledge=new T.Mesh(new T.BoxGeometry(BW+.16,.06,.12),wd);ledge.position.set(0,BY-.03,.12);ledge.castShadow=true;easel.add(ledge);
 const frame=new T.Mesh(new T.BoxGeometry(BW+.08,BH+.08,.04),wd2);frame.position.set(0,BY+BH/2,.07);frame.castShadow=true;easel.add(frame);
 const face=new T.Mesh(new T.PlaneGeometry(BW,BH),new T.MeshBasicMaterial({map:btex}));face.position.set(0,BY+BH/2,.095);easel.add(face)}
const BCEN=V3(EP.x,BY+BH/2,EP.z+.1),BTOP=V3(EP.x,BY+BH*.7,EP.z+.1),BLOW=V3(EP.x,BY+BH*.3,EP.z+.1);
const INKc='#1c1511',CREAMc='#eadcbf',EPI='#e39a80',DERM='#f2c4a6',FOL='#c47e66',G_HAIR='#3a2a22',MUS='#c93a33',NERVE='#f0bf2a',STEM='#2fa860';
const G_SY=300,DY=345,SB=520,RY=465,G_HL=128,G_HX=[200,380,560];
const NV=[[60,505],[170,492],[260,505],[330,490],[380,470]];
function seg(g,a,b,w,col){g.strokeStyle=INKc;g.lineCap='round';g.lineWidth=w+7;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.strokeStyle=col;g.lineWidth=w;g.stroke()}
function dot(g,x,y,r,col){g.fillStyle=col;g.strokeStyle=INKc;g.lineWidth=5;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke()}
function mouse(g,cx,cy,s){g.save();g.translate(cx,cy);g.scale(s,s);g.lineWidth=7;g.strokeStyle=INKc;
 g.beginPath();g.moveTo(-100,10);g.quadraticCurveTo(-170,-30,-140,-90);g.stroke();g.strokeStyle='#e8a0aa';g.lineWidth=3;g.stroke();g.strokeStyle=INKc;g.lineWidth=7;g.fillStyle='#a3a9b2';
 g.beginPath();g.ellipse(0,0,105,58,0,0,7);g.fill();g.stroke();
 g.beginPath();g.moveTo(70,-40);g.quadraticCurveTo(160,-30,168,8);g.quadraticCurveTo(130,36,70,36);g.closePath();g.fill();g.stroke();
 g.fillStyle='#e8a0aa';g.beginPath();g.arc(80,-58,30,0,7);g.fill();g.stroke();g.fillStyle=INKc;g.beginPath();g.arc(120,-10,7,0,7);g.fill();
 g.fillStyle='#e4728a';g.beginPath();g.arc(168,8,8,0,7);g.fill();g.fillStyle='#a3a9b2';g.lineWidth=6;[-50,50].forEach(x=>{g.beginPath();g.roundRect(x-12,42,24,22,8);g.fill();g.stroke()});g.restore()}
function drawBoard(t,s){const g=bg_;g.setTransform(KS,0,0,KS,0,0);g.fillStyle=CREAMc;g.fillRect(0,0,760,1026);
 g.strokeStyle=INKc;g.lineWidth=14;g.strokeRect(7,7,746,1012);g.lineWidth=5;g.beginPath();g.moveTo(70,590);g.lineTo(690,590);g.stroke();
 if(s.skin>0){const k=pop(s.skin),dy=(1-Math.min(s.skin*1.4,1))*70;g.save();g.translate(380,G_SY+dy);g.scale(k,k);g.translate(-380,-G_SY);
  g.fillStyle=DERM;g.fillRect(70,DY,620,SB-DY);g.fillStyle=EPI;g.fillRect(70,G_SY,620,DY-G_SY);g.strokeStyle=INKc;g.lineWidth=6;g.strokeRect(70,G_SY,620,SB-G_SY);
  G_HX.forEach((x,i)=>{const lag=Math.min(Math.max(s.up*1.25-i*.12,0),1),u=lag<1?1+1.6*Math.pow(lag-1,3)+.6*Math.pow(lag-1,2):1;
   const ang=1.15-1.1*Math.min(u,1.15)+.03*Math.sin(t*3+i)+.06*s.shiver*Math.sin(t*40+i*2),bump=6+26*lag;
   g.fillStyle=EPI;g.strokeStyle=INKc;g.lineWidth=6;g.beginPath();g.ellipse(x,G_SY,48,bump,0,Math.PI,0);g.fill();g.stroke();
   if(lag>.3&&lag<1){const q=(lag-.3)/.7;g.strokeStyle=`rgba(28,21,17,${1-q})`;g.lineWidth=5;g.beginPath();g.ellipse(x,G_SY-10,40+70*q,(40+70*q)*.5,0,0,7);g.stroke()}
   seg(g,[x,RY],[x,G_SY],20,FOL);dot(g,x,RY,17,FOL);
   const base=[x,G_SY-bump*.6];seg(g,[x,RY],base,7,G_HAIR);seg(g,base,[x+Math.sin(ang)*G_HL,base[1]-Math.cos(ang)*G_HL],8,G_HAIR);
   if(s.mus>0){const q=pop(s.mus),c2=s.con*(.9+.1*Math.sin(t*20)),A=[x+9,RY-28],B=[x+75,DY+16],f=(1-.22*c2)*q;seg(g,A,[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f],(12+10*c2)*q,MUS)}});
  if(s.nerve>0){let n=s.nerve*(NV.length-1);for(let j=0;j<NV.length-1;j++){const p=Math.min(Math.max(n-j,0),1);if(p<=0)break;const a=NV[j],b=NV[j+1];seg(g,a,[a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p],9,NERVE)}
   const br=Math.min(Math.max(n-(NV.length-2),0),1);if(br>0)seg(g,[330,490],[330+58*br,490-52*br],7,NERVE);
   if(s.nerve>.25){const L=[0];for(let j=1;j<NV.length;j++)L.push(L[j-1]+Math.hypot(NV[j][0]-NV[j-1][0],NV[j][1]-NV[j-1][1]));const tot=L[L.length-1],reach=tot*s.nerve;
    for(let q=0;q<3;q++){const d=((t*1.7+q/3)%1)*tot;if(d>reach)continue;let j=1;while(j<L.length-1&&L[j]<d)j++;const a=NV[j-1],b=NV[j],u=(d-L[j-1])/(L[j]-L[j-1]);dot(g,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,9,'#fff3b0')}}}
  if(s.stem>0){const q0=pop(s.stem);for(let q=0;q<2;q++){const u=(t*1.4+q*.5)%1;g.strokeStyle=STEM;g.globalAlpha=1-u;g.lineWidth=8;g.beginPath();g.arc(380,RY,(22+60*u)*q0,0,7);g.stroke();g.globalAlpha=1}
   [[360,452],[400,452],[380,488]].forEach(([x,y],j)=>dot(g,x,y,12*q0*(1+.18*Math.sin(t*9+j*2)),STEM))}
  if(s.sprout>0)[290,470,120,640].forEach((x,j)=>{const L=110*pop(Math.min(Math.max(s.sprout*1.35-j*.12,0),1))*(j>1?.8:1);if(L>3)seg(g,[x,G_SY],[x+7*Math.sin(t*3+j),G_SY-L],8,G_HAIR)});
  g.restore()}
 if(s.mouse>0){const dx=(1-sm1(Math.min(s.mouse,1)))*420;mouse(g,380+dx,805-6*Math.abs(Math.sin(t*5)),1.05)}
 const card=(k,x,y,txt,bgc,fg,size)=>{const [sc,r]=cardScale(k);pill(g,x,y+(k>0?(1-Math.min(k*1.3,1))*-40:0),txt,bgc,fg,size,sc,r+.025*Math.sin(t*5+txt.length))};
 card(s.muscleT,380,78,'TINY MUSCLE','#ffe8a8',INKc,64);card(s.coldT,380,78,'COLD','#1f5fa8','#fff',70);card(s.upT,380,78,'HAIR UP!','#ffe8a8',INKc,70);
 card(s.nerveT,380,78,'NERVE','#ffe8a8',INKc,70);card(s.stemT,380,78,'STEM CELLS','#2fa860','#fff',64);card(s.newT,380,78,'NEW HAIR!','#1f8a4a','#fff',70);
 card(s.harvT,380,660,'HARVARD 2020',CREAMc,INKc,60);card(s.miceT,380,945,'IN MICE','#ffe8a8',INKc,58);
 btex.needsUpdate=true}

// ---------------- the street cat on a crate (flat card in profile; low camera only) ----------------
const crate=new T.Mesh(new T.BoxGeometry(.62,.42,.46),lam({color:0xc8925a}));crate.position.set(CP.x,.21,CP.z);crate.castShadow=crate.receiveShadow=true;scene.add(crate);
{const ed=new T.LineSegments(new T.EdgesGeometry(crate.geometry),new T.LineBasicMaterial({color:0x1c1511}));crate.add(ed)}
const ccv=cv(800,440),G_cg=ccv.getContext('2d'),ctex=tex(ccv);
const catM=new T.Mesh(new T.PlaneGeometry(.975,.536),new T.MeshBasicMaterial({map:ctex,transparent:true,alphaTest:.05,side:T.DoubleSide}));catM.position.set(CP.x,.42+.536/2-.05,CP.z);scene.add(catM);
function drawCat(t,puff,warm){const g=G_cg;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,800,440);g.setTransform(640/480*.84,0,0,640/480*.84,640*.08+80,440*.13);g.translate(0,-10);
 const pf=puff>0,OR='#e8954a',ST='#b8642a',br=1+.025*Math.sin(t*(pf?9:3.4)),q=pf?pop(puff):1,sx=pf?1+.025*Math.sin(t*30)*Math.min(puff,1):0;
 g.translate(240,300);g.scale(q/Math.sqrt(br)+sx,q*br);g.translate(-240,-300);
 const by=pf?158:188,rx=pf?138:128,ry=pf?82:62;g.lineJoin='round';
 g.lineWidth=pf?40:22;g.strokeStyle=INKc;g.beginPath();if(pf){g.moveTo(110,by);g.quadraticCurveTo(70,90,92,28)}else{const w=8*Math.sin(t*2.4);g.moveTo(110,by+10);g.quadraticCurveTo(40+w,230,60+w,150)}g.stroke();g.lineWidth=pf?28:12;g.strokeStyle=OR;g.stroke();
 g.lineWidth=8;g.strokeStyle=INKc;g.fillStyle=OR;[150,190,280,318].forEach(lx=>{g.beginPath();g.roundRect(lx-14,by+10,28,292-by-10,10);g.fill();g.stroke()});
 g.beginPath();const N=pf?44:60;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,r=pf&&Math.sin(a)<.35?(i%2?.9:1.08):1;const x=230+rx*r*Math.cos(a),y=by+ry*r*Math.sin(a)*(pf&&Math.sin(a)<0?1.15:1);i?g.lineTo(x,y):g.moveTo(x,y)}g.closePath();g.fill();g.stroke();
 g.strokeStyle=ST;g.lineWidth=9;[190,230,270].forEach(sx2=>{g.beginPath();g.moveTo(sx2,by-ry*.9);g.lineTo(sx2+8,by-ry*.35);g.stroke()});
 const hx=368,hy=pf?150:140;g.strokeStyle=INKc;g.lineWidth=8;g.fillStyle=OR;
 [[-28],[26]].forEach(([ex])=>{g.beginPath();if(pf){g.moveTo(hx+ex-22,hy-30);g.lineTo(hx+ex+(ex<0?-40:44),hy-52);g.lineTo(hx+ex+18,hy-44)}else{g.moveTo(hx+ex-22,hy-34);g.lineTo(hx+ex,hy-88);g.lineTo(hx+ex+22,hy-34)}g.closePath();g.fill();g.stroke()});
 g.beginPath();g.arc(hx,hy,56,0,7);g.fill();g.stroke();g.fillStyle=INKc;
 if(pf){[-20,20].forEach(ex=>{g.fillStyle='#fff6c8';g.beginPath();g.arc(hx+ex,hy-10,13,0,7);g.fill();g.lineWidth=5;g.stroke();g.fillStyle=INKc;g.beginPath();g.ellipse(hx+ex,hy-10,4,10,0,0,7);g.fill()});
  g.lineWidth=6;g.beginPath();g.moveTo(hx-34,hy-30);g.lineTo(hx-8,hy-22);g.moveTo(hx+34,hy-30);g.lineTo(hx+8,hy-22);g.stroke();
  g.fillStyle='#7a1e24';g.beginPath();g.ellipse(hx+4,hy+24,22,16,0,0,7);g.fill();g.stroke();g.fillStyle='#fff';[-8,14].forEach(fx=>{g.beginPath();g.moveTo(hx+fx-5,hy+10);g.lineTo(hx+fx+5,hy+10);g.lineTo(hx+fx,hy+24);g.closePath();g.fill()})}
 else{const bl=(t%3.1)<.12;[-20,20].forEach(ex=>{g.beginPath();bl?g.fillRect(hx+ex-7,hy-9,14,3):g.arc(hx+ex,hy-8,6,0,7);g.fill()});g.lineWidth=5;g.beginPath();g.moveTo(hx-10,hy+18);g.quadraticCurveTo(hx,hy+26,hx,hy+16);g.quadraticCurveTo(hx,hy+26,hx+10,hy+18);g.stroke()}
 g.fillStyle='#e4728a';g.beginPath();g.moveTo(hx-7,hy+6);g.lineTo(hx+7,hy+6);g.lineTo(hx,hy+14);g.closePath();g.fill();
 g.strokeStyle=INKc;g.lineWidth=3;[-1,1].forEach(s=>[0,10].forEach(d=>{g.beginPath();g.moveTo(hx+s*18,hy+12+d*.5);g.lineTo(hx+s*62,hy+4+d);g.stroke()}));
 if(warm>0&&!pf)for(let i=0;i<6;i++){const a=t*1.6+i*1.05,w=pop(Math.min(Math.max(warm*1.3-i*.08,0),1));if(w<=0)continue;dot(g,180+110*Math.cos(a)*.9,170+40*Math.sin(a*1.3),13*w,'#ffe066')}
 ctex.needsUpdate=true}

// ---------------- floating cards near people / the cat (billboards) ----------------
const cardMs={};
function wcard(key,k,P,txt,bgc,fg,w){let c=cardMs[key];
 if(!c){const cn=cv(1024,256),m=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map:tex(cn),transparent:true,depthTest:false}));m.renderOrder=10;scene.add(m);c=cardMs[key]={cn,m,ok:false}}
 if(!c.ok){const g=c.cn.getContext('2d');g.clearRect(0,0,1024,256);pill(g,512,120,txt,bgc,fg,104,1,0);c.m.material.map.needsUpdate=true;c.ok=AB_OK}
 const [sc,r]=cardScale(k);c.m.visible=sc>.02;if(!c.m.visible)return;
 c.m.position.set(P.x,P.y+(k>0?(1-Math.min(k*1.3,1))*.18:.05*(1+k)),P.z);c.m.quaternion.copy(camera.quaternion);c.m.rotateZ(r+.03*Math.sin(__T*5+key.length));c.m.scale.setScalar(sc)}
let __T=0;

// ---------------- snow + breath ----------------
const SN=420,snG=new T.BufferGeometry(),snP=new Float32Array(SN*3),snS=[];const hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};for(let i=0;i<SN;i++)snS.push([hsh(i*4+1),hsh(i*4+2),hsh(i*4+3),.25+.3*hsh(i*4+4)]);
snG.setAttribute('position',new T.BufferAttribute(snP,3));
const snT=(()=>{const c=cv(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,30);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.6,'rgba(235,244,255,.9)');gr.addColorStop(1,'rgba(235,244,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return tex(c)})();
const snow=new T.Points(snG,new T.PointsMaterial({map:snT,size:.05,transparent:true,depthWrite:false,color:0xe8f2ff}));scene.add(snow);
function snowAt(t){for(let i=0;i<SN;i++){const s=snS[i];snP[i*3]=-8+8.5*s[0]+.12*Math.sin(t*1.2+i);snP[i*3+1]=4-((t*s[3]+s[1]*4)%4);snP[i*3+2]=-19.6+6*s[2]}snG.attributes.position.needsUpdate=true}
const brT=(()=>{const c=cv(128,128),g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,60);gr.addColorStop(0,'rgba(240,246,255,.75)');gr.addColorStop(1,'rgba(240,246,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return tex(c)})();
const breath=[0,1,2].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(.22,.22),new T.MeshBasicMaterial({map:brT,transparent:true,depthWrite:false}));scene.add(m);return m});

// ---------------- camera ----------------
const CAMS={
 hook:[V3(-2.9,1.35,-14.5),V3(-3.05,1.38,-15.1),V3(-3.3,1.25,-18.3),V3(-3.3,1.28,-18.3),46,42],
 muscle:[V3(-.95,1.5,-15.6),V3(-1.05,1.5,-16.0),V3(-1.15,1.42,-18.9),V3(-1.15,1.44,-18.9),44,44],
 scared:[V3(-5.0,1.25,-15.0),V3(-4.7,1.3,-15.5),V3(-3.3,1.3,-18.3),V3(-3.3,1.33,-18.3),44,40],
 pull:[V3(-1.7,1.55,-15.8),V3(-1.4,1.55,-16.15),V3(-1.15,1.5,-18.9),V3(-1.15,1.52,-18.9),44,42],
 fur:[V3(-4.2,.62,-16.0),V3(-4.45,.6,-16.35),V3(-5.05,.75,-18.75),V3(-5.05,.75,-18.75),40,38],
 cat:[V3(-5.8,.64,-15.85),V3(-5.6,.66,-16.1),V3(-4.95,.74,-18.75),V3(-4.95,.76,-18.75),40,37],
 you:[V3(-2.3,1.3,-14.8),V3(-2.6,1.35,-15.3),V3(-3.3,1.2,-18.3),V3(-3.3,1.22,-18.3),46,42],
 twist:[V3(-2.95,1.3,-13.4),V3(-2.85,1.35,-14.1),V3(-2.85,1.15,-18.4),V3(-2.85,1.18,-18.4),50,47],
 hair:[V3(-1.95,1.3,-14.2),V3(-1.8,1.35,-14.8),V3(-1.85,1.2,-18.8),V3(-1.8,1.22,-18.8),50,47],
 nerve:[V3(-.6,1.6,-15.9),V3(-.9,1.6,-16.25),V3(-1.15,1.52,-18.9),V3(-1.15,1.54,-18.9),44,42]};

function shotAt(t){__T=t;const S=scene_(t),u=sm1((t-S.t0)/(S.t1-S.t0)),c=CAMS[S.n];
 for(const a of acts)actUpd(a,t);
 // hero: shiver (cold), startled jump, little hops
 const shv=(S.n==='hook'||S.n==='scared'&&t>6.35||S.n==='muscle')?1:0,sj=Math.sin(t*38)*.012*shv;
 const jump=t>5.76&&t<6.15?Math.sin(Math.PI*(t-5.76)/.39)*.16:0,cheer=t>22.1?Math.sin(Math.PI*Math.min((t-22.1)/.35,1))*.08:0;
 hero.g.position.x+=sj+(t>5.76&&t<6.7?-.12*sm1((t-5.76)/.15)*(1-ramp(t,6.4,6.7)):0);hero.g.position.y+=jump+cheer;hero.r.root.rotation.z+=Math.sin(t*31)*.02*shv;
 const lh=t>15.0&&t<15.35?Math.sin(Math.PI*(t-15.0)/.35)*.08:0;lect.g.position.y+=lh;
 // camera: per-scene move (+ a short shake on the jump and on the cat's puff)
 const P=c[0].clone().lerp(c[1],u),L=c[2].clone().lerp(c[3],u);
 const shk=(t>5.77&&t<6.1?1-(t-5.77)/.33:0)+(t>11.15&&t<11.45?1-(t-11.15)/.3:0);P.x+=.025*shk*Math.sin(t*70);P.y+=.02*shk*Math.cos(t*61);
 let fov=c[4]+(c[5]-c[4])*u;if(S.n==='cat')fov-=4*sm1(ramp(t,11.05,11.3));
 camera.position.copy(P);camera.fov=fov;camera.updateProjectionMatrix();camera.projectionMatrix.elements[9]=0;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
 camera.lookAt(L);camera.updateMatrixWorld();
 for(const a of acts){const g=a.g,gx=g.position.x,gz=g.position.z;g.rotation.y=Math.atan2(camera.position.x-gx,camera.position.z-gz);
  const ps=g.rotation.y,dx=.45,dz=-.89,lx=dx*Math.cos(ps)-dz*Math.sin(ps),lz=dx*Math.sin(ps)+dz*Math.cos(ps);a.sh.rotation.z=Math.atan2(-lz,lx);a.sh.position.set(lx*1.15,.04-(g.position.y-a.y0),lz*1.15)}
 // board state
 const n=S.n,b={skin:0,up:0,mus:0,con:0,shiver:0,nerve:0,stem:0,sprout:0,mouse:0};
 b.skin=n==='muscle'?on(t,3.45,.33):1;b.mus=n==='muscle'?on(t,4.3,.27):1;
 if(n==='muscle'){b.muscleT=io(t,4.3,5.2);b.coldT=on(t,5.3);b.shiver=on(t,5.3,.2)}
 if(n==='pull'){b.con=on(t,6.78,.27);b.up=sm1(ramp(t,6.85,7.8));b.upT=on(t,7.5)}
 if(n==='fur'||n==='cat'){b.con=1;b.up=1}
 if(n==='hair'){const rel=1-sm1(ramp(t,16.07,16.7));b.up=rel;b.con=rel;b.mouse=ramp(t,16.4,16.8);b.harvT=on(t,17.18);b.miceT=on(t,18.78)}
 if(n==='nerve'){b.nerve=sm1(ramp(t,19.55,20.47));b.con=.35*on(t,20.4,.2);b.nerveT=io(t,19.82,21.05);b.stem=on(t,20.54,.27);b.stemT=io(t,21.1,21.95);b.sprout=ramp(t,21.98,22.65);b.newT=on(t,22.02)}
 if(n==='nerve'||n==='hair'||n==='muscle'||n==='pull'||n==='twist'||n==='you'||n==='hook'||n==='scared')drawBoard(t,b);
 // cat
 const puff=n==='cat'?on(t,11.07,.3):0,warm=n==='fur'?on(t,9.8,.33):(n==='cat'&&t<11.07?1:0);
 if(n==='fur'||n==='cat')drawCat(t,puff,warm);catM.quaternion.copy(camera.quaternion);
 // floating cards
 const F=hero.g.position,head=V3(F.x+.05,2.12+(F.y-hero.y0),F.z+.15),mid=V3((F.x+lect.g.position.x)/2+.1,2.12,F.z+.2),catTop=V3(CP.x,1.12,CP.z+.1);
 wcard('goose',n==='hook'?io(t,.07,1.7):0,head,'GOOSEBUMPS','#f3e9d2',INKc,1.3);
 wcard('fur',n==='hook'?on(t,1.74):0,head,'NO FUR!','#d0202a','#fff',1.05);
 wcard('scared',n==='scared'?on(t,5.75,.2):0,head,'SCARED?','#d0202a','#fff',1.1);
 wcard('barely',n==='you'?on(t,13.42):0,head,'BARELY HELPS','#f3e9d2',INKc,1.35);
 wcard('useless',n==='twist'?on(t,14.93):0,mid,'NOT USELESS!','#d0202a','#fff',1.45);
 wcard('warm',n==='fur'?on(t,9.82):(n==='cat'?-(1-ramp(t,10.5,10.68)):0),catTop,'WARM AIR','#ffe8a8',INKc,.7);
 wcard('bigger',n==='cat'?on(t,10.98):0,catTop,'LOOK BIGGER','#d0202a','#fff',.8);
 // snow (street shots) and breath puffs in the cold
 snow.visible=!(n==='muscle'||n==='pull'||n==='nerve');snowAt(t);
 breath.forEach((m,i)=>{const ph=((t+i*.4)%1.2)/1.2,show=(n==='hook'||n==='you')&&ph<.8;m.visible=show;if(!show)return;
  m.position.set(F.x+.12+.25*ph,1.55+(F.y-hero.y0)+.1*ph,F.z+.2);m.quaternion.copy(camera.quaternion);m.scale.setScalar(.6+1.4*ph);m.material.opacity=.7*(1-ph/.8)});
 if(window.__cam){camera.position.set(...window.__cam.p);camera.fov=window.__cam.f||50;camera.updateProjectionMatrix();camera.lookAt(...window.__cam.l);camera.updateMatrixWorld()}
 const fd=camera.position.distanceTo(n==='fur'||n==='cat'?CP:(n==='muscle'||n==='pull'||n==='nerve'||n==='hair')?EP:HP);
 pm.uniforms.cNear.value=.1;pm.uniforms.focus.value=fd;pm.uniforms.range.value=26}
window.__K={drawHead,driverSpec,spec,buildPerson,buildSide,modelT,carriage,limbMesh,mittenMesh};
