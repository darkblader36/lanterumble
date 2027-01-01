const T=THREE,$=i=>document.getElementById(i),PI=Math.PI,rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);
const V=(x,y,z)=>new T.Vector3(x,y,z),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const S_=new T.Scene();S_.fog=new T.Fog(0x8a5cc0,95,230);
const cam=new T.PerspectiveCamera(38,1,.5,400);
const hemi=new T.HemisphereLight(0xbdb8ff,0xb0589c,1.55);S_.add(hemi);
const sun=new T.DirectionalLight(0xffdcae,2.25);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;S_.add(sun,sun.target);
function light(x,z,r){sun.target.position.set(x,0,z);sun.position.set(x+14,26,z+17);const c=sun.shadow.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=75;c.updateProjectionMatrix()}

/* ---------- materiales y constructor: todo lo fijo se une en una sola malla ---------- */
const rim={value:.55};
function mat(o={}){const m=new T.MeshLambertMaterial({vertexColors:true,...o});
  m.onBeforeCompile=s=>{s.uniforms.rim=rim;s.fragmentShader='uniform float rim;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=vec3(.75,.6,1.)*rim*pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),3.);\n#include <opaque_fragment>')};return m}
const solid=mat(),shine=new T.MeshBasicMaterial({vertexColors:true});
const M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler();
const TINTES=[];/* piezas con el color de un lugar: '@0'…'@3' */
class Build{constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
  add(g,col,pos=[0,0,0],sc=1,rot=[0,0,0]){g=g.clone();if(typeof sc=='number')sc=[sc,sc,sc];
    g.applyMatrix4(M4.compose(V(...pos),Q.setFromEuler(E.set(rot[0],rot[1],rot[2],rot[3]||'XYZ')),V(...sc)));
    const b=this.p.length/3,P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,s_=typeof col=='string'&&col[0]=='@'?+col[1]:-1,k=new T.Color(s_<0?col??0xffffff:WHO[s_].k);if(s_>=0)(this.t=this.t||[]).push([s_,b,b+P.count]);
    for(let i=0;i<P.count;i++){this.p.push(P.getX(i),P.getY(i),P.getZ(i));this.n.push(N.getX(i),N.getY(i),N.getZ(i));C?this.c.push(C.getX(i),C.getY(i),C.getZ(i)):this.c.push(k.r,k.g,k.b)}
    if(g.index)for(const i of g.index.array)this.i.push(b+i);else for(let i=0;i<P.count;i++)this.i.push(b+i);return this}
  mesh(m=solid,sh=true){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);if(this.t)TINTES.push([g.attributes.color,this.t]);
    const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=sh;return o}}
const ball=new T.SphereGeometry(1,16,11),ball2=new T.SphereGeometry(1,9,7),cyl=(a,b,h,s=12)=>new T.CylinderGeometry(a,b,h,s),cone=(r,h,s=10)=>new T.ConeGeometry(r,h,s),box=new T.BoxGeometry(1,1,1);
function taper(pts,r0,r1,seg=18,rad=9,pw=1){const cv=new T.CatmullRomCurve3(pts),g=new T.TubeGeometry(cv,seg,1,rad),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const u=Math.floor(i/(rad+1))/seg,c=cv.getPointAt(u),r=r0+(r1-r0)*Math.pow(u,pw);p.setXYZ(i,c.x+(p.getX(i)-c.x)*r,c.y+(p.getY(i)-c.y)*r,c.z+(p.getZ(i)-c.z)*r)}
  g.computeVertexNormals();return g}
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const glowT=tex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.25,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
function glows(list,size,op=.6){const g=new T.BufferGeometry(),p=[],c=[];for(const[v,k]of list){p.push(v.x,v.y,v.z);const q=new T.Color(k);c.push(q.r,q.g,q.b)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  return new T.Points(g,new T.PointsMaterial({map:glowT,size,vertexColors:true,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending,fog:false}))}

/* ---------- cielo, luna y mar de nubes ---------- */
const sky=new T.Mesh(new T.SphereGeometry(200,24,16),new T.ShaderMaterial({uniforms:{n:{value:0}},side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 v;uniform float n;void main(){float h=v.y;vec3 a=vec3(.96,.5,.56),b=vec3(.6,.3,.66),c=vec3(.2,.15,.47),d=vec3(.07,.08,.27);vec3 k=mix(a,b,smoothstep(-.12,.1,h));k=mix(vec3(.42,.3,.68),k,smoothstep(-.22,-.04,h));k=mix(k,c,smoothstep(.06,.38,h));k=mix(k,d,smoothstep(.35,.9,h));if(n>4.5)k=mix(k*vec3(.95,.95,.9)+vec3(.1,.16,.08),vec3(.2,.26,.52),smoothstep(.35,.95,h)*.7);else if(n>3.5)k=mix(k*vec3(1.1,.8,.95)+vec3(.05,.03,.08),vec3(.3,.12,.42),smoothstep(.3,.9,h)*.6);else if(n>2.5)k=mix(vec3(.10,.24,.36),vec3(.05,.035,.14),smoothstep(-.1,.35,h));else if(n>1.5)k=mix(k*vec3(1.02,.74,.5),vec3(.16,.1,.16),smoothstep(.3,.9,h)*.55);else k=mix(k,k*vec3(.4,1.02,.92)+vec3(.0,.02,.03),n);gl_FragColor=vec4(k,1.);}'}));S_.add(sky);
{const l=[];for(let i=0;i<220;i++){const a=rnd()*2*PI,y=.2+rnd()*.8,r=Math.sqrt(1-Math.min(.99,y*y));l.push([V(Math.cos(a)*r*170,y*170,Math.sin(a)*r*170),'#fff3d0'])}S_.add(glows(l,3,.9));
 const m=new T.Mesh(ball,new T.MeshBasicMaterial({color:0xfff0c9,fog:false}));m.position.set(-75,62,-120);m.scale.setScalar(13);S_.add(m,Object.assign(glows([[m.position,'#ffcf9a']],95,.55)))}
const clouds=new T.InstancedMesh(new T.SphereGeometry(1,13,9),mat({vertexColors:false,color:0xffffff}),300);
{const o=new T.Object3D(),k=new T.Color();for(let i=0;i<300;i++){const near=i<90,a=rnd()*2*PI,r=near?21+rnd()*20:42+Math.pow(rnd(),.8)*95,s=near?1.8+rnd()*1.8:4+rnd()*8;
  o.position.set(Math.cos(a)*r*(near?1.25:1),-12.6-rnd()*1.2-(near?0:3.5),Math.sin(a)*r);o.scale.set(s*1.5,s*.8,s*1.2);o.updateMatrix();clouds.setMatrixAt(i,o.matrix);clouds.setColorAt(i,k.set(['#b99cec','#9d88e2','#dba6e2','#8b78d8'][i%4]))}S_.add(clouds)}

/* ---------- el ajolote ---------- */
const world=new T.Group(),arena=new T.Group();S_.add(world,arena);const M1=new T.Group();world.add(M1);
const r4=(x,z)=>{const q=(x/22)**2+(z/14.7)**2;return q*q},H1=(x,z)=>5*(Math.sqrt(Math.max(0,1-r4(x,z)))-1)+.25;
{const g=new T.SphereGeometry(1,72,44),p=g.attributes.position,c=[],k=new T.Color(),a=new T.Color('#ffa3bc'),b=new T.Color('#ffd3dc'),d=new T.Color('#e56c98');
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=(x*x+z*z);const yy=Math.sign(y)*(y>0?5:8)*Math.sqrt(Math.max(0,1-q*q));p.setXYZ(i,x*22,yy-5,z*14.7);
  k.copy(a).lerp(y<0?b:d,y<0?Math.min(1,-y*1.6):Math.max(0,Math.sin(x*17)*Math.sin(z*15)-.55)*1.8);c.push(k.r,k.g,k.b)}
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
 const B=new Build().add(g);
 for(const[x,z]of[[14,13.6],[-13,13.6],[14,-13.6],[-13,-13.6]]){const s=Math.sign(z);B.add(ball,'#ffa3bc',[x,-7.4,z],[2.7,3.4,2.3]);B.add(ball,'#ffb5c8',[x+1.3,-9.9,z+s*1.5],[2.9,1.5,2.1]);for(let i=-1;i<2;i++)B.add(ball,'#f04a78',[x+3.9,-10,z+s*1.5+i*1.35],[.95,.75,.65])}
 B.add(taper([V(-17,-5.4,0),V(-25,-5.9,1),V(-32,-6.2,7),V(-33,-6,15),V(-28,-5.4,20)],5.9,.5,30,14,.9),'#ffa3bc');
 B.add(taper([V(-19,-1,0),V(-25,-1,1),V(-31.8,-1.9,7),V(-32.8,-3.2,15),V(-28,-4.8,20)],1.7,.4,30,8),'#f04a78');
 M1.add(B.mesh())}
let H=H1;const head=new T.Group();head.scale.setScalar(1.3);head.position.set(19,-3.6,0);M1.add(head);const lamps=[];
{const B=new Build(),L=new Build(),s=(y,p,e=1)=>V(5+6.4*e*Math.cos(p)*Math.cos(y),.9+4.7*e*Math.sin(p),7.2*e*Math.cos(p)*Math.sin(y));
 B.add(new T.SphereGeometry(1,40,26),'#ffaac1',[5,.9,0],[6.4,4.7,7.2]);
 const arc=(y,p,w,h,r,e=1.005)=>{const a=[];for(let i=-4;i<=4;i++){const t=i/4;a.push(s(y+t*w,p-h*(1-t*t),e))}B.add(new T.TubeGeometry(new T.CatmullRomCurve3(a),18,r,7),'#5b1a3f')};
 arc(.62,.3,.2,.15,.17);arc(-.62,.3,.2,.15,.17);arc(0,-.12,.42,.16,.13);
 for(const y of[.86,-.86]){const v=s(y,-.02,.985);B.add(ball,'#ff5f8c',[v.x,v.y,v.z],[.5,.55,.95],[0,-y,0])}
 for(const y of[.1,-.1]){const v=s(y,.06,1);B.add(ball2,'#c23a6c',[v.x,v.y,v.z],[.1,.13,.16])}
 for(const z of[1,-1])for(let i=0;i<3;i++){const up=[4.6,1.6,-1.2][i],pts=[V(3,1.2+up*.35,5.6*z),V(1.6,1.8+up*.8,8.4*z),V(.4,2.2+up*1.15,11*z),V(1,1.9+up*1.35,13*z)];
  B.add(taper(pts,1.05,.28,16,8),'#ff5d86');const cv=new T.CatmullRomCurve3(pts);
  for(let j=2;j<10;j++){const v=cv.getPointAt(j/10),w=1.25-Math.abs(j-5)*.1;for(const e of[1,-1])B.add(ball2,'#f04a78',[v.x+e*w*.6,v.y+w*.3,v.z],[.34,w*.85,.3],[0,0,-e*1.05])}
  const t=pts[3];L.add(ball,['#ffd23f','#3fd9d0','#ff8a4c'][i],[t.x,t.y-1,t.z],[.7,.85,.7]);B.add(cyl(.3,.3,.2),'#5b1a3f',[t.x,t.y-.12,t.z]);lamps.push([V(t.x,t.y-1,t.z),['#ffb52e','#3fd9d0','#ff7a3c'][i]])}
 head.add(B.mesh(),L.mesh(shine,false),glows(lamps,5.5,.5))}

/* ---------- pradera y camino ---------- */
{const g=new T.BufferGeometry(),p=[],c=[],ix=[],nr=34,na=110,k=new T.Color(),a=new T.Color('#46b96b'),b=new T.Color('#7ddb6c'),e=new T.Color('#2c9a63');
 for(let i=0;i<=nr;i++)for(let j=0;j<=na;j++){const A=j/na*2*PI,m=.86+.03*Math.sin(5*A)+.022*Math.sin(11*A+1),t=i/nr,r=m*t,x=22*r*Math.cos(A),z=14.7*r*Math.sin(A);p.push(x,H(x,z)-(i==nr?.6:i==nr-1?.12:0),z);
  k.copy(a).lerp(b,.5+.5*Math.sin(x*1.1+Math.sin(z*.9)*2)*Math.sin(z*1.3));if(i>nr-3)k.lerp(e,.8);c.push(k.r,k.g,k.b)}
 for(let i=0;i<nr;i++)for(let j=0;j<na;j++){const q=i*(na+1)+j;ix.push(q,q+1,q+na+1,q+1,q+na+2,q+na+1)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
 const m=new T.Mesh(g,mat({side:T.DoubleSide}));m.receiveShadow=true;M1.add(m)}
const loop=[];for(let i=0;i<60;i++){const a=i/60*2*PI,r=.6+.05*Math.sin(3*a);loop.push(V(22*r*Math.cos(a),0,14.7*r*Math.sin(a)))}
const road=new T.CatmullRomCurve3(loop,true);road.arcLengthDivisions=600;
const on=(v,h=0)=>V(v.x,H(v.x,v.z)+h,v.z);
{const mk=(w,h,col)=>{const g=new T.BufferGeometry(),p=[],ix=[],n=300,m=6;for(let i=0;i<=n;i++){const u=i/n%1,c=road.getPointAt(u),t=road.getTangentAt(u);for(let j=0;j<=m;j++){const o=(j/m-.5)*w,x=c.x-t.z*o,z=c.z+t.x*o;p.push(x,H(x,z)+h,z)}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=i*(m+1)+j;ix.push(q,q+1,q+m+1,q+1,q+m+2,q+m+1)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const o=new T.Mesh(g,mat({vertexColors:false,color:col,side:T.DoubleSide}));o.receiveShadow=true;M1.add(o)};
 mk(2.15,.05,'#c98a5b');mk(1.8,.09,'#ffe0ae')}
const N=36,KIND={m:['#ffc928','Ganas 3 monedas',x=>{x.beginPath();x.arc(64,64,24,0,7);x.lineWidth=11;x.stroke()}],
 s:['#e6397c','Sorpresa: la perinola te regala 5',x=>{x.lineWidth=11;x.beginPath();for(let a=0;a<13;a+=.2){const r=3+a*2.4;x.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}x.stroke()}],
 t:['#16b8b0','Puesto: aquí se comprarán objetos',x=>{x.fillRect(38,54,52,40);x.lineWidth=9;x.beginPath();x.arc(64,54,16,PI,0);x.stroke()}],
 v:['#8a5cf0','El viento te quita 2 monedas',x=>{x.lineWidth=10;for(const[y,w]of[[46,50],[64,62],[82,42]]){x.beginPath();x.moveTo(33,y);x.quadraticCurveTo(33+w/2,y-14,33+w,y);x.stroke()}}],
 p:['#2f9be8','',x=>{x.lineWidth=12;x.beginPath();x.arc(64,64,26,0,7);x.stroke();x.beginPath();x.moveTo(64,84);x.lineTo(64,46);x.moveTo(50,60);x.lineTo(64,45);x.lineTo(78,60);x.stroke()}],
 h:['#f0691c','',x=>{x.beginPath();x.ellipse(64,76,17,14,0,0,7);x.fill();for(const[a,b]of[[38,58],[54,42],[75,42],[91,58]]){x.beginPath();x.ellipse(a,b,8.5,11,(a-64)*.014,0,7);x.fill()}}],
 g:['#ff3f5f','',x=>{x.save();x.translate(64,64);x.rotate(.7);x.fillRect(-7,-12,14,52);x.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,r=i%2?12:27;x.lineTo(Math.cos(a)*r,-20+Math.sin(a)*r)}x.fill();x.restore()}],
 k:['#1fb5c4','',x=>{x.beginPath();x.moveTo(64,26);x.lineTo(92,54);x.lineTo(64,104);x.lineTo(36,54);x.fill();x.strokeStyle='#1fb5c4';x.lineWidth=5;x.beginPath();x.moveTo(36,54);x.lineTo(92,54);x.moveTo(64,26);x.lineTo(54,54);x.lineTo(64,104);x.lineTo(74,54);x.lineTo(64,26);x.stroke()}],
 y:['#ff7a2c','',x=>{x.lineWidth=11;for(const a of[44,64,84]){x.beginPath();x.moveTo(a,98);x.bezierCurveTo(a-16,80,a+16,62,a,34);x.stroke()}}],
 q:['#1a1140','',x=>{x.fillStyle='#8f7cf0';x.font='900 84px Nunito,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('?',64,68)}],
 f:['#ffffff','',x=>{x.fillStyle='#e6397c';x.beginPath();x.ellipse(64,66,23,28,0,0,7);x.fill();x.fillRect(52,30,24,9);x.fillRect(52,94,24,9)}]};
let seq='fmsmfmtmfvsmfmtmfvmsfmtmfsmvfmtmfvsm'.split('');let spots=[],lampOf={};for(let i=0;i<N;i++)spots.push(on(road.getPointAt(i/N),.24));
const spotGeo=cyl(.72,.8,.26,24),spotSide=mat({vertexColors:false,color:'#fff6e4'}),spotTop={};
for(const k in KIND){const[col,,draw]=KIND[k];spotTop[k]=mat({vertexColors:false,map:tex(128,128,x=>{x.fillStyle=col;x.fillRect(0,0,128,128);x.strokeStyle=x.fillStyle='#fff';x.lineCap='round';draw(x)})})}
let tiles=spots.map((p,i)=>{const m=new T.Mesh(spotGeo,[spotSide,spotTop[seq[i]],spotSide]);m.position.copy(p).y-=.05;m.rotation.y=.5;m.receiveShadow=true;M1.add(m);return m});
function setKind(i,k){seq[i]=k;tiles[i].material=[spotSide,spotTop[k],spotSide]}

/* ---------- feria: quiosco, puestos, rueda, árboles, papel picado ---------- */
const deco=new Build(),lit=new Build(),spark=[],cols=['#ff5d8f','#ffd23f','#3fd9d0','#ff8a4c','#b98cff'];
{const y=H(0,0);deco.add(cyl(2.3,2.6,.6,8),'#fff0d6',[0,y+.25,0]).add(cyl(2.4,2.4,.14,8),'#e6397c',[0,y+.6,0]);
 for(let i=0;i<8;i++){const a=(i+.5)/8*2*PI;deco.add(cyl(.1,.1,2.1,7),'#fff6e4',[Math.sin(a)*1.95,y+1.6,Math.cos(a)*1.95]);const p=V(Math.sin(a)*2.3,y+2.55,Math.cos(a)*2.3);lit.add(ball2,cols[i%5],[p.x,p.y,p.z],.17);spark.push([p,cols[i%5]])}
 deco.add(cone(2.9,1.4,8),'#16b8b0',[0,y+3.35,0]).add(cyl(2.9,2.75,.22,8),'#ffd23f',[0,y+2.65,0]).add(cone(1,.95,8),'#e6397c',[0,y+4.2,0]).add(ball,'#ffd23f',[0,y+4.8,0],.24);
 const stall=(x,z,ry,c)=>{const h=H(x,z),f=(g,k,p,s,r=[0,0,0])=>{const v=V(...p).applyAxisAngle(V(0,1,0),ry);deco.add(g,k,[x+v.x,h+v.y,z+v.z],s,[r[0],r[1]+ry,r[2]])};
  f(box,'#c9774a',[0,.45,.35],[2,.9,.6]);f(box,'#fff0d6',[0,.93,.35],[2.2,.1,.8]);for(const e of[-1,1])f(box,'#a8562f',[e*.95,1.05,-.4],[.14,2.1,.14]);
  for(let i=0;i<6;i++)f(box,i%2?'#fff6e4':c,[-1+i*.4,2.05,.15],[.4,.12,1.7],[.32,0,0]);for(let i=0;i<4;i++)f(ball2,cols[i],[-.7+i*.47,1.12,.4],.19)};
 stall(7.2,-2.4,.5,'#e6397c');stall(-7,2.2,.35,'#16b8b0');stall(5.6,3.3,.2,'#ff8a4c');stall(-5.6,-2.6,-.3,'#8a5cf0');
 const tree=(x,z,s,k)=>{const h=H(x,z);deco.add(cyl(.14*s,.24*s,1.1*s,7),'#9a5a3c',[x,h+.45*s,z]).add(ball,k,[x,h+1.6*s,z],[.95*s,.9*s,.95*s]).add(ball,k,[x+.5*s,h+1.2*s,z+.3*s],.6*s).add(ball,k,[x-.5*s,h+1.3*s,z-.1*s],.62*s)};
 [[11.6,2.2,1.1],[11.2,-2.6,1],[6.5,6.7,1],[-6.8,6.5,1.15],[-11.7,2,1],[-11.4,-2.4,1.2],[-7.6,-6,1.1],[6.5,-6.6,1.2],[-2.6,-2.7,.8],[2.7,-3.1,.75]].concat([[-3,3.6,.55],[1.5,-3.2,.6],[13.4,3.4,.6]]).forEach(([x,z,s],i)=>tree(x*1.47,z*1.47,s*1.1,['#2fae7a','#ff8fb8','#3cc089','#c98cf0'][i%4]));
 for(let i=0;i<120;i++){const a=rnd()*2*PI,r=rnd()<.5?.2+rnd()*.24:.72+rnd()*.1,x=22*r*Math.cos(a),z=14.7*r*Math.sin(a),h=H(x,z);if(Math.hypot(x,z)<3)continue;deco.add(cone(.07,.4,5),'#2c9a63',[x,h+.15,z]);deco.add(ball2,cols[i%5],[x,h+.38,z],[.15,.1,.15])}
 {const y=H(-.4,5.2);deco.add(cyl(1.35,1.5,1.5,10),'#fff6e4',[-.4,y+.6,5]).add(cone(1.9,1.6,10),'#8a5cf0',[-.4,y+2.1,5]).add(ball2,'#ffd23f',[-.4,y+3,5],.2);for(let i=0;i<5;i++){const a=(i-2)*.5;deco.add(box,cols[i],[-.4+Math.sin(a)*1.4,y+.6,5+Math.cos(a)*1.4],[.3,1.4,.1],[0,a,0])}
  const q=H(9.6,.4);deco.add(cyl(1.5,1.6,.16,22),'#fff0d6',[9.8,q+.05,.6]).add(cyl(1.3,1.3,.06,22),'#5fd4f0',[9.8,q+.14,.6]);for(let i=0;i<3;i++)deco.add(ball2,cols[i],[9.4+i*.45,q+.25,.3+i%2*.6],[.18,.1,.18])}
 deco.add(box,'#a8562f',[-1.2,H(-1,-11.2)+1.9,-10.7],[.25,4.6,.25],[0,0,.32]).add(box,'#a8562f',[.9,H(-1,-11.2)+1.9,-10.7],[.25,4.6,.25],[0,0,-.32])}
const wheel=new T.Group();wheel.position.set(-.15,H(-1,-11.2)+4.1,-11.3);M1.add(wheel);const cabins=[];
{const B=new Build(),L=new Build(),g=[];for(const z of[-.35,.35]){B.add(new T.TorusGeometry(3.4,.13,7,40),'#fff0d6',[0,0,z]);for(let i=0;i<5;i++)B.add(box,'#e6397c',[0,0,z],[6.8,.13,.1],[0,0,i*PI/5])}B.add(cyl(.4,.4,1.3),'#ffd23f',[0,0,0],1,[PI/2,0,0]);
 for(let i=0;i<20;i++){const a=i/20*2*PI,p=V(Math.cos(a)*3.4,Math.sin(a)*3.4,.5);L.add(ball2,cols[i%5],[p.x,p.y,p.z],.13);g.push([p,cols[i%5]])}
 wheel.add(B.mesh(),L.mesh(shine,false),glows(g,1.1,.6));
 for(let i=0;i<10;i++){const c=new Build().add(cyl(.5,.38,.5,10),cols[i%5],[0,-.75,0]).add(cone(.56,.35,10),'#fff6e4',[0,-.05,0]).add(cyl(.05,.05,.7,5),'#5b1a3f',[0,-.4,0]).mesh();c.a=i/10*2*PI;M1.add(c);cabins.push(c)}}
/* faroles: objetivos que se encienden con el color del jugador */
const flags=[];seq.forEach((k,i)=>{if(k!='f')return;const c=road.getPointAt(i/N),t=road.getTangentAt(i/N),p=on(V(c.x+t.z*1.75,0,c.z-t.x*1.75));
 deco.add(cyl(.45,.55,.3,8),'#fff0d6',[p.x,p.y+.1,p.z]).add(cyl(.1,.14,3,8),'#7a3b86',[p.x,p.y+1.6,p.z]).add(cyl(.32,.42,.16,8),'#ffd23f',[p.x,p.y+3.95,p.z]).add(cyl(.42,.32,.16,8),'#ffd23f',[p.x,p.y+2.95,p.z]);
 const m=new T.Mesh(ball,new T.MeshBasicMaterial({color:'#8c7fae'}));m.position.set(p.x,p.y+3.45,p.z);m.scale.set(.6,.5,.6);const g=glows([[m.position,'#ffffff']],4.5,.6);g.visible=false;M1.add(m,g);lampOf[i]={m,g,own:-1};
 const top=V(0,H(0,0)+4.6,0),ex=p.x*.56,ez=p.z*.56,ey=H(ex,ez),end=V(ex,ey+3,ez),n=8;/* el cordón no cruza el camino: termina en su propio poste */deco.add(cyl(.07,.1,3.1,7),'#7a3b86',[ex,ey+1.5,ez]).add(ball2,'#ffd23f',[ex,ey+3.1,ez],.16);for(let j=1;j<n;j++){const u=j/n,v=top.clone().lerp(end,u);v.y-=Math.sin(u*PI)*1.1;if(j%3==0){lit.add(ball2,'#ffe9a8',[v.x,v.y-.12,v.z],.13);spark.push([v,'#ffb52e'])}else flags.push([v,Math.atan2(end.x,end.z)+PI/2,cols[j%5]])}
 const pts=[];for(let j=0;j<=16;j++){const u=j/16,v=top.clone().lerp(end,u);v.y-=Math.sin(u*PI)*1.1;pts.push(v)}deco.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),16,.025,4),'#5b1a3f')});
{const t=tex(96,96,x=>{x.fillStyle='#fff';x.fillRect(4,0,88,72);for(let i=0;i<4;i++){x.beginPath();x.moveTo(4+i*22,70);x.lineTo(15+i*22,94);x.lineTo(26+i*22,70);x.fill()}x.globalCompositeOperation='destination-out';for(let i=0;i<8;i++){const a=i*PI/4;x.beginPath();x.ellipse(48+Math.cos(a)*17,38+Math.sin(a)*17,9,5,a,0,7);x.fill()}x.beginPath();x.arc(48,38,6,0,7);x.fill();for(const q of[[14,12],[82,12],[14,62],[82,62]]){x.beginPath();x.arc(q[0],q[1],5,0,7);x.fill()}});
 const g=new T.PlaneGeometry(.78,.78);g.translate(0,-.4,0);const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({map:t,alphaTest:.5,side:T.DoubleSide,emissive:0x442233}),flags.length),o=new T.Object3D();flags.forEach(([v,a,c],i)=>{o.position.copy(v);o.rotation.set(0,a,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(c))});M1.add(m)}
M1.add(deco.mesh(),lit.mesh(shine,false),glows(spark,2,.75));
/* faroles volando a lo lejos */
const fl=new T.Group();{const L=new Build(),g=[];for(let i=0;i<46;i++){const a=rnd()*2*PI,r=68+rnd()*45,p=V(Math.cos(a)*r,-2+rnd()*42,Math.sin(a)*r),c=['#ffb14a','#ff8a4c','#ffd97a'][i%3];L.add(cyl(1.3,.9,2.3,8),c,[p.x,p.y,p.z]);g.push([p,c])}fl.add(L.mesh(shine,false),glows(g,10,.45));S_.add(fl)}

/* ---------- personajes: Mapo, Jack y Axo siguen sus dibujos; Cactus es provisional ---------- */
const ink='#1d1430',hull=new T.MeshBasicMaterial({color:ink,side:T.BackSide});
hull.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.02;')};const hulls=[];
const toon=(b,m=solid)=>{const o=b.mesh(m),h=new T.Mesh(o.geometry,hull);hulls.push(h);o.add(h);return o};
/* la cara se pinta en una textura (abierta y con parpadeo) y se proyecta sobre media esfera */
const half=new T.SphereGeometry(1,26,20,0,PI),back=new T.SphereGeometry(1,20,16,PI,PI);{const p=half.attributes.position,u=half.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+1)/2,(p.getY(i)+1)/2)}
const face=(base,draw)=>[0,1].map(shut=>tex(512,512,x=>{x.fillStyle=base;x.fillRect(0,0,512,512);x.lineCap=x.lineJoin='round';x.translate(256,256);draw(x,shut)}));
const el=(x,c,a,b,w,h,r=0)=>{x.fillStyle=c;x.beginPath();x.ellipse(a,b,w,h,r,0,7);x.fill()};
const stroke=(x,c,w,...q)=>{x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(q[0],q[1]);x.quadraticCurveTo(q[2],q[3],q[4],q[5]);x.stroke()};
function eyes(x,shut,dx,y,w,h,c1,c2,line=ink,white='#fff'){for(const e of[-1,1]){const X=e*dx;if(shut){stroke(x,line=='#1d1430'&&white=='mask'?'#fff':line,9,X-w,y+6,X,y+h*.7,X+w,y+6);continue}
  el(x,ink,X,y,w+7,h+7);el(x,white=='mask'?c1:'#fff',X,y,w,h);const g=x.createLinearGradient(0,y-h,0,y+h);g.addColorStop(0,c2);g.addColorStop(1,c1);el(x,ink,X-e*4,y+4,w*.8,h*.76);el(x,g,X-e*4,y+4,w*.72,h*.68);el(x,ink,X-e*4,y+3,w*.42,h*.42);el(x,'#fff',X-e*4-w*.28,y-h*.26,w*.25,h*.22);el(x,'#fff',X-e*4+w*.3,y+h*.32,w*.11,h*.1)}}
const smile=(b,w,y,z,d=.05,r=.017)=>{const a=[];for(let i=-3;i<=3;i++)a.push(V(i/3*w,y-d*(1-(i/3)**2),z-(i/3)**2*w*.45));b.add(new T.TubeGeometry(new T.CatmullRomCurve3(a),12,r,6),ink)};
const HR=[.74,.62,.6];
const TODOS=[
{n:'Mapo',k:'#f0691c',paint:face('#737891',(x,s)=>{for(const e of[-1,1]){x.save();x.scale(e,1);x.fillStyle='#ece6da';x.beginPath();x.moveTo(18,-62);x.quadraticCurveTo(90,-150,190,-72);x.quadraticCurveTo(100,-104,18,-62);x.fill();el(x,'#30345a',88,2,92,66,.12);el(x,'#30345a',20,10,40,34);stroke(x,'#fff',17,52,-98,88,-126,130,-104);x.restore()}eyes(x,s,76,-6,43,55,'#8a5a10','#e0a021',s?'#fff':ink)}),base:'#737891',
 head(h){h.add(ball,'#d9d5cc',[0,-.24,.5],[.27,.19,.17]).add(ball,ink,[0,-.13,.67],[.1,.07,.07]).add(ball2,'#fff',[-.03,-.1,.73],.018);smile(h,.13,-.24,.675);for(const e of[-1,1])h.add(ball,'#737891',[e*.5,.46,-.02],[.23,.27,.13],[0,0,-e*.5]).add(ball,'#c25a74',[e*.49,.46,.07],[.13,.17,.07],[0,0,-e*.5])},
 body(b){b.add(cyl(.27,.42,.62,18),'#f0691c',[0,.52,0]).add(ball,'#f0691c',[0,.24,0],[.42,.12,.4]).add(new T.TorusGeometry(.27,.1,8,20),'#ff8234',[0,.83,-.03],1,[PI/2.2,0,0]).add(box,'#c94f0e',[0,.4,.38],[.36,.2,.05],[-.24,0,0]).add(box,'#ff7e2e',[0,.405,.392],[.31,.16,.05],[-.24,0,0]);for(const e of[-1,1])b.add(cyl(.018,.018,.2,6),'#fff',[e*.08,.68,.34],1,[-.24,0,0]);
  const t=taper([V(.05,.3,-.3),V(.35,.3,-.62),V(.62,.62,-.72),V(.66,1.02,-.66)],.15,.2,24,10),c=[],k=new T.Color();for(let i=0;i<t.attributes.position.count;i++){k.set(Math.floor(Math.floor(i/11)/4)%2?'#30345a':'#a9aec4');c.push(k.r,k.g,k.b)}t.setAttribute('color',new T.Float32BufferAttribute(c,3));b.add(t).add(ball,'#30345a',[.66,1.03,-.66],.2)},
 arm:['#f0691c','#30345a'],foot(b){b.add(ball,'#19b59b',[0,.02,.05],[.17,.13,.25]).add(cyl(.18,.19,.07,16),'#fff',[0,-.08,.05],[1,1,1.4]).add(cyl(.09,.09,.16,8),'#737891',[0,.13,-.04])}},
{n:'Jack',k:'#2486dd',paint:face('#f6f7ff',(x,s)=>{for(const e of[-1,1]){x.save();x.scale(e,1);x.fillStyle='#2b2839';x.beginPath();x.moveTo(34,-30);x.bezierCurveTo(30,-140,120,-170,176,-110);x.bezierCurveTo(215,-60,205,60,160,92);x.bezierCurveTo(110,112,36,70,34,-30);x.fill();stroke(x,'#fff',24,62,-122,100,-150,142,-118);el(x,'#ffb3c6',142,112,34,17);x.restore()}x.fillStyle='#2b2839';x.beginPath();x.moveTo(-15,-250);x.lineTo(15,-250);x.lineTo(0,-128);x.fill();eyes(x,s,88,-10,48,58,'#8fdcff','#1f8fe0',s?'#fff':ink)}),base:'#f6f7ff',
 head(h){h.add(ball,'#fff',[0,-.25,.49],[.25,.17,.17]).add(ball,ink,[0,-.14,.66],[.1,.07,.07]).add(ball2,'#fff',[-.03,-.11,.72],.018);smile(h,.15,-.24,.665,.045);h.add(cone(.022,.06,5),'#fff',[.1,-.29,.635],1,[PI,0,0]);
  for(const e of[-1,1]){h.add(cone(.27,.66,14),'#f6f7ff',[e*.43,.72,-.04],[1,1,.55],[0,0,-e*.3]).add(cone(.17,.45,12),'#ffb0c2',[e*.42,.66,.07],[1,1,.45],[0,0,-e*.3]).add(cone(.13,.29,14),'#2b2839',[e*.483,.9,-.03],[1,1,.62],[0,0,-e*.3]);for(let i=0;i<3;i++)h.add(cone(.13,.32,8),'#e4e7fa',[e*(.72-i*.045),-.08-i*.13,-.02],[1,1,.7],[0,0,-e*(1.75+i*.3)])}},
 body(b){b.add(ball,'#39364f',[0,.5,0],[.4,.4,.36]).add(new T.TorusGeometry(.29,.065,8,22),'#2fb1ff',[0,.82,.02],1,[PI/2-.12,0,0]).add(cyl(.1,.1,.04,18),'#ffd034',[0,.71,.34],1,[PI/2-.25,0,0]).add(box,ink,[.015,.715,.365],[.03,.1,.02],[-.25,0,0]).add(box,ink,[-.012,.672,.372],[.05,.025,.02],[-.25,0,0]).add(new T.TorusGeometry(.375,.05,8,26),'#d98a3a',[0,.4,0],[1,.92,1.3],[PI/2,0,0]).add(box,'#ffd034',[0,.4,.375],[.16,.14,.06]);
  b.add(taper([V(.05,.32,-.28),V(.4,.3,-.6),V(.74,.6,-.62),V(.6,1.0,-.55)],.13,.24,16,10),'#2f2c42').add(ball,'#2f2c42',[.57,1.02,-.54],[.24,.22,.22]);for(let i=0;i<5;i++)b.add(cone(.12,.28,7),'#2f2c42',[.92-i*.03,.42+i*.16,-.6],1,[0,0,-2+i*.38])},
 arm:['#39364f','#4b4766'],foot(b){b.add(ball,'#4b4766',[0,.02,.05],[.18,.15,.25]).add(cyl(.1,.12,.18,8),'#39364f',[0,.14,-.03]);for(const e of[-1,1])b.add(box,ink,[e*.05,.03,.29],[.014,.08,.02])}},
{n:'Axo',k:'#dd3478',paint:face('#ffb5c8',x=>{for(const e of[-1,1]){stroke(x,'#241a3c',15,e*92-34,14,e*92,-40,e*92+34,14);el(x,'#ff8fac',e*150,62,40,22)}x.fillStyle='#7d1f3f';x.beginPath();x.moveTo(-58,52);x.quadraticCurveTo(0,60,58,52);x.quadraticCurveTo(44,112,0,114);x.quadraticCurveTo(-44,112,-58,52);x.fill();x.save();x.clip();el(x,'#ff6f92',0,112,30,22);x.restore();el(x,'#ffd3de',-70,-160,58,24,-.25)}),base:'#ffb5c8',
 head(h){for(const e of[-1,1])for(let i=0;i<3;i++){const[y0,x1,y1]=[[.36,.98,.72],[.06,1.12,.12],[-.22,1.02,-.4]][i],q=[V(e*.58,y0,-.06),V(e*(.58+x1)/2,(y0+y1)/2+.03,-.08),V(e*x1,y1,-.06)];h.add(taper(q,.085,.06,8,8),'#ff5d86').add(ball2,'#ff5d86',[e*(.45*.58+.55*x1),.45*y0+.55*y1+.03,-.07],.1).add(ball,'#ff5d86',[e*x1,y1,-.06],.125)}},
 body(b){b.add(ball,'#ffb5c8',[0,.4,0],[.42,.34,.37]).add(cyl(.27,.38,.45,18),'#ffb5c8',[0,.68,0]).add(ball,'#ffe3e9',[0,.42,.13],[.28,.28,.27]).add(taper([V(.05,.24,-.22),V(.45,.18,-.52),V(.88,.32,-.58),V(1.14,.72,-.5)],.19,.06,18,10),'#ffb5c8').add(taper([V(.1,.4,-.28),V(.46,.34,-.55),V(.86,.46,-.6),V(1.12,.78,-.5)],.07,.05,18,7),'#ff8fac')},
 arm:['#ffb5c8','#ffc6d5'],foot(b){b.add(ball,'#ffb5c8',[0,-.01,.05],[.18,.11,.22]).add(cyl(.11,.13,.18,8),'#ffb5c8',[0,.1,-.03]);for(let i=-1;i<2;i++)b.add(ball2,'#ffc6d5',[i*.1,-.05,.25-Math.abs(i)*.03],.065)}},
{n:'Cactus',k:'#1f9e5a',paint:face('#48bd68',(x,s)=>{for(const q of[-150,0,150]){x.globalAlpha=.35;stroke(x,'#2c9450',12,q*.5,-250,q*1.3,0,q*.5,250);x.globalAlpha=1}eyes(x,s,84,0,40,50,'#2a1c33','#4a3a55');stroke(x,ink,9,-36,80,0,108,36,80);for(const e of[-1,1])el(x,'#ff9bb0',e*140,72,28,15)}),base:'#48bd68',
 head(h){for(let i=0;i<20;i++){const a=i*2.4,y=-.6+i/13,q=Math.sqrt(1-Math.min(.96,y*y));if(Math.cos(a)*q>.35)continue;h.add(cone(.028,.13,4),'#fff6c8',[Math.sin(a)*q*.76,y*.64,Math.cos(a)*q*.62],1,[Math.cos(a)*1.4,0,-Math.sin(a)*1.4])}for(let i=0;i<6;i++){const a=i/6*2*PI;h.add(ball,'#ff5d9e',[Math.cos(a)*.19,.64,Math.sin(a)*.19],[.17,.1,.17])}h.add(ball,'#ffd23f',[0,.7,0],.12)},
 body(b){b.add(ball,'#48bd68',[0,.5,0],[.37,.4,.34]).add(ball,'#b8f09a',[0,.48,.09],[.26,.3,.27]).add(new T.TorusGeometry(.28,.08,8,20),'#e6397c',[0,.83,.02],1,[PI/2,0,0]).add(box,'#e6397c',[.16,.66,.31],[.15,.3,.06],[-.15,0,.15])},
 arm:['#48bd68','#48bd68'],foot(b){b.add(ball,'#1f9e5a',[0,.0,.05],[.17,.12,.24]).add(cyl(.1,.11,.18,8),'#48bd68',[0,.12,-.03])}}];
function nace(w,q){const g=new T.Group(),in_=new T.Group(),B=new Build(),h=new Build(),he=new T.Group();g.add(in_);w.body(B);h.add(back,w.base,[0,0,0],HR);w.head(h);he.add(toon(h));
 const f=new T.Mesh(half,mat({vertexColors:false,map:w.paint[0]}));f.scale.set(...HR);f.castShadow=true;const fh=new T.Mesh(half,hull);fh.scale.setScalar(1.012);f.add(fh);hulls.push(fh);he.add(f);he.position.y=1.38;in_.add(toon(B),he);
 const hands=[-1,1].map(e=>{const m=toon(new Build().add(taper([V(0,0,0),V(e*.15,-.17,.03),V(e*.2,-.34,.08)],.115,.1,10,9),w.arm[0]).add(ball,w.arm[1],[e*.2,-.4,.1],[.13,.13,.13]).add(ball2,w.arm[1],[e*.11,-.37,.17],[.05,.07,.05]));m.position.set(e*.27,.76,.02);m.e=e;in_.add(m);return m});
 const feet=[-1,1].map(e=>{const b=new Build();w.foot(b);const m=toon(b);m.position.set(e*.2,.12,.03);in_.add(m);return m});
 Object.assign(w,{g,in_,he,f,hands,feet,id:q,at:0,coins:0,lamps:0,items:[],sc:0,run:0,win:0,blink:1+q});w.mas&&w.mas(w)}
/* perinola */
const top=new T.Group();{const B=new Build().add(cyl(.42,.42,.55,6),'#e6397c',[0,.1,0]).add(cone(.42,.4,6),'#ffd23f',[0,-.37,0],1,[PI,0,0]).add(cyl(.07,.07,.4,8),'#fff6e4',[0,.55,0]).add(ball2,'#3fd9d0',[0,.78,0],.12);for(let i=0;i<6;i++){const a=(i+.5)*PI/3;B.add(ball2,'#ffffff',[Math.sin(a)*.37,.1,Math.cos(a)*.37],[.1,.1,.1])}top.add(B.mesh());top.visible=false;world.add(top)}

/* ---------- escenario del minijuego: un tambor gigante ---------- */
let drumTop;const AR=5.4;{const B=new Build(),L=new Build(),g=[];const D=new Build();D.add(cyl(AR,AR,.3,48),'#fff0d6',[0,-.15,0]).add(cyl(AR-1.3,AR-1.3,.02,48),'#ffd9a0',[0,.012,0]).add(cyl(1.6,1.6,.02,36),'#ff9fbb',[0,.026,0]);drumTop=D.mesh();arena.add(drumTop);B.add(cyl(AR-.1,AR-.1,.05,48),'#4a2a6b',[0,-.33,0]).add(cyl(AR+.05,AR-.5,3.2,48),'#e6397c',[0,-1.95,0]).add(new T.TorusGeometry(AR+.05,.24,8,56),'#ffd23f',[0,-.2,0],1,[PI/2,0,0]).add(new T.TorusGeometry(AR-.45,.24,8,56),'#ffd23f',[0,-3.5,0],1,[PI/2,0,0]);
 for(let i=0;i<32;i++){const a=i/32*2*PI,s=i%2?.33:-.33;B.add(box,'#fff6e4',[Math.sin(a)*(AR-.13),-1.85,Math.cos(a)*(AR-.13)],[.14,3.2,.14],[0,a,s])}
 for(let i=0;i<10;i++){const a=(i+.5)/10*2*PI,x=Math.sin(a)*8.6,z=Math.cos(a)*8.6;if(z>6)continue;B.add(ball,['#b99cec','#dba6e2'][i%2],[x,-3.6,z],[2.1,1.5,2.1]).add(cyl(.11,.15,5,8),'#7a3b86',[x,-.4,z]).add(cyl(.3,.4,.15,8),'#ffd23f',[x,2.85,z]);L.add(ball,cols[i%5],[x,2.3,z],[.62,.5,.62]);g.push([V(x,2.3,z),cols[i%5]])}
 arena.add(B.mesh(),L.mesh(shine,false),glows(g,5,.5))}
const stand=new Build().add(cyl(2.6,2.6,1,40),'#16b8b0',[0,.5,-1.7],[1,1,.62]).add(cyl(2.66,2.66,.12,40),'#ffd23f',[0,1.04,-1.7],[1,1,.62]).add(cyl(2.5,2.5,.03,40),'#fff0d6',[0,1.1,-1.7],[1,1,.62]).mesh();arena.add(stand);
