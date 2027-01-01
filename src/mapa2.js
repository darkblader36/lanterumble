/* ================= mapas ================= */
const MAPAS={abuelo:{n:'el lomo del abuelo',t:'El lomo del abuelo',d:'Las casillas cambian',c:'#c93a72',tip:'El abuelo duerme… casi siempre.',ini:[1,9,17,29],cielo:[0,'#8a5cc0','#ffffff','#bdb8ff','#b0589c'],ang:[21,20,19,20,22,0,2,4,6,6,5,5,6,8,9,8,8,7,6,6,5,5,4,3,2,1,0,1,2,3,3,2,1,1,1,23],g:M1,H:H1,spots,tiles,lampOf,road,seq0:seq.join('')},
 taller:{n:'el taller de Jack',t:'El taller de Jack',d:'Tubos que te llevan',c:'#1f6fb8',tip:'Si caes en una casilla de tubo, viajas al otro extremo. ¡Y cuidado con las averías!',ini:[1,9,18,26],ang:[11,11,9,8,7,7,8,8,8,8,6,5,4,1,1,1,1,1,0,23,22,22,21,20,19,19,19,18,17,17,15,14,15,12,11,11],cielo:[1,'#4a7fa8','#9fe0ee','#a9ccff','#4a6aa8'],haz:()=>hazTaller()},
 mapo:{n:'el bosque de Mapo',t:'El bosque de Mapo',d:'Un tesoro escondido',c:'#d9571a',tip:'Las monedas que se lleva el viento van al escondite. ¡Quien caiga en la casilla anaranjada se las lleva todas!',ini:[1,9,18,27],ang:[11,8,7,7,7,7,6,6,6,7,7,7,6,4,3,2,2,2,1,0,22,21,20,20,20,19,18,18,18,18,18,17,16,15,13,12],cielo:[2,'#a8603c','#ffdcc0','#ffd9b0','#8a5a3a'],haz:()=>hazBosque()}},MAPK=Object.keys(MAPAS);
let MAPA='abuelo',SEQ0=MAPAS.abuelo.seq0;
function ponMapa(k){const m=MAPAS[k];if(!m||k==MAPA)return;if(!m.g)Object.assign(m,m.haz());MAPAS[MAPA].seq=seq;MAPA=k;for(const q of MAPK)if(MAPAS[q].g)MAPAS[q].g.visible=q==k;({H,spots,tiles,lampOf}=m);SEQ0=m.seq0;seq=m.seq||m.seq0.split('');
 const c=m.cielo;sky.material.uniforms.n.value=c[0];S_.fog.color.set(c[1]);clouds.material.color.set(c[2]);hemi.color.set(c[3]);hemi.groundColor.set(c[4])}

/* ---------- El taller de Jack: un banco de trabajo gigante con dos niveles ---------- */
let TU=null;
function hazTaller(){const g=new T.Group(),D=new Build(),L=new Build(),sp=[],gl=[];world.add(g);g.visible=false;
 const ss=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)},HT=(x,z)=>.25+2.4*ss(1.5,-4.5,x),
  pw=(c,e)=>Math.sign(c)*Math.pow(Math.abs(c),e),borde=(a,e=1)=>[21.5*e*pw(Math.cos(a),.42),14.6*e*pw(Math.sin(a),.42)];
 /* cubierta: madera abajo, caja de herramientas roja arriba */
 {const PX=x=>(x/44+.5)*1408,PZ=z=>(z/30+.5)*960,tx=tex(1408,960,x=>{for(let i=0;i<15;i++){x.fillStyle=['#d79a5c','#cc8f52','#dda468'][i*7%3];x.fillRect(0,i*64,1408,64);x.fillStyle='#a8683a';x.fillRect(0,i*64,1408,4);x.strokeStyle='#b97c46';x.lineWidth=3;for(let k=0;k<5;k++){const y=i*64+12+k*11;x.beginPath();x.moveTo(600,y);for(let q=600;q<1410;q+=40)x.lineTo(q,y+Math.sin(q*.02+i*3+k)*4);x.stroke()}x.fillStyle='#a8683a';x.fillRect(760+(i*379)%560,i*64,4,64)}
   x.fillStyle='#7d8cab';x.fillRect(PX(-4.7),0,PX(1.9)-PX(-4.7),960);x.fillStyle='#93a3c2';for(let i=0;i<9;i++)x.fillRect(PX(-4.2)+i*22,0,9,960);x.fillStyle='#ffd034';x.fillRect(PX(1.6),0,13,960);x.fillStyle='#e0404a';x.fillRect(0,0,PX(-4.7),960);x.fillStyle='#ffd034';x.fillRect(PX(-5),0,10,960);
   x.strokeStyle='#c92f3a';x.lineWidth=10;x.strokeRect(PX(-19.6),PZ(-12.6),PX(-5.9)-PX(-19.6),PZ(12.6)-PZ(-12.6));x.fillStyle='#f6747c';for(const a of[-18.9,-6.6])for(const b of[-11.9,11.9]){x.beginPath();x.arc(PX(a),PZ(b),11,0,7);x.fill()}});
  /* columnas a lo largo de x: la altura solo depende de x, así la madera nunca se encima en la cinta */
  const p=[],uv=[],ix=[],nx=150,xs=[];for(let i=0;i<=nx;i++)xs.push(-21.5*Math.cos(i/nx*PI));const pon=(x,y,z)=>{p.push(x,y,z);uv.push(x/44+.5,.5-z/30);return p.length/3-1},zm=x=>14.6*Math.pow(Math.max(0,1-Math.pow(Math.abs(x)/21.5,2/.42)),.21);
  for(const c of[0,1,-1])for(let i=0;i<=nx;i++){const x=xs[i],z=zm(x),h=HT(x,z);const a=c?pon(x,h,z*c):pon(x,h,-z),b=c?pon(x,-4.2,z*c):pon(x,h,z);if(i)ix.push(a-2,b-2,a,b-2,b,a)}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('uv',new T.Float32BufferAttribute(uv,2));o.setIndex(ix);o.computeVertexNormals();const m=new T.Mesh(o,mat({vertexColors:false,map:tx,side:T.DoubleSide}));m.receiveShadow=true;g.add(m);
  /* foquitos en la orilla de la mesa */for(let j=0;j<64;j++){const[x,z]=borde(j/64*2*PI,1.006),y=HT(x,z)-.35-Math.abs(Math.sin(j*PI/4))*-.22,c=cols[j%5];L.add(ball2,c,[x,y,z],.2);gl.push([V(x,y,z),c])}}
 /* cajones al frente, patas y larguero */
 for(const z of[14.75,-14.75])for(let i=0;i<2;i++)for(let j=0;j<2;j++){const x=-16.4+j*7.6,y=.9-i*2.3;D.add(box,'#c92f3a',[x,y,z],[7,1.9,.35]).add(box,'#e9edf7',[x,y+.25,z+Math.sign(z)*.3],[2.6,.3,.25])}
 for(const[x,z]of[[18,11.5],[18,-11.5],[-17,11.5],[-17,-11.5]])D.add(box,'#7a4a2c',[x,-9,z],[2.6,10.5,2.6]);D.add(box,'#8a5632',[0,-9.5,11.5],[35,1.4,1]).add(box,'#8a5632',[0,-9.5,-11.5],[35,1.4,1]);
 /* camino: cinta métrica */
 const lo=[];for(let i=0;i<72;i++){const a=i/72*2*PI,x=15.4*pw(Math.cos(a),.72),z=Math.sin(a)>0?pw(Math.sin(a),.72)*(9.9-4.2*Math.exp(-((x-3.5)**2)/16)):pw(Math.sin(a),.72)*9.9;lo.push(V(x,0,z))}
 const rd=new T.CatmullRomCurve3(lo,true);rd.arcLengthDivisions=700;const en=(v,h=0)=>V(v.x,HT(v.x,v.z)+h,v.z);
 const cinta=(w,h,col)=>{const p=[],ix=[],n=340,m=6;for(let i=0;i<=n;i++){const u=i/n%1,c=rd.getPointAt(u),t=rd.getTangentAt(u);for(let j=0;j<=m;j++){const o=(j/m-.5)*w,x=c.x-t.z*o,z=c.z+t.x*o;p.push(x,HT(x,z)+h,z)}}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=i*(m+1)+j;ix.push(q,q+1,q+m+1,q+1,q+m+2,q+m+1)}const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setIndex(ix);o.computeVertexNormals();const q=new T.Mesh(o,mat({vertexColors:false,color:col,side:T.DoubleSide}));q.receiveShadow=true;g.add(q)};
 cinta(2.25,.06,'#3a3f55');cinta(1.95,.1,'#ffd034');
 const up=V(0,1,0),norm=(x,z)=>V(HT(x-.3,z)-HT(x+.3,z),.6,HT(x,z-.3)-HT(x,z+.3)).normalize();
 for(let i=0;i<216;i++){const u=i/216,c=rd.getPointAt(u),t=rd.getTangentAt(u),l=i%6==0?.62:.34,o=.95-l/2,x=c.x-t.z*o,z=c.z+t.x*o;D.add(box,'#3a3f55',[x,HT(x,z)+.11,z],[.06,.02,l],[0,Math.atan2(-t.z,t.x),0])}
 /* casillas */
 const seq0='fmstfmsvfmpmfvmpftmsfmsvfmtpfmvmfptm',SP=[],TI=[],LA={};for(let i=0;i<N;i++){const c=rd.getPointAt(i/N);SP.push(en(c,.24));const k=seq0[i],m=new T.Mesh(spotGeo,[spotSide,spotTop[k],spotSide]);m.position.copy(SP[i]).y-=.03;const q=new T.Quaternion().setFromUnitVectors(up,norm(c.x,c.z));m.quaternion.copy(q.multiply(new T.Quaternion().setFromAxisAngle(up,.5)));m.receiveShadow=true;g.add(m);TI.push(m)}
 /* faroles de taller */
 for(let i=0;i<N;i++){if(seq0[i]!='f')continue;const c=rd.getPointAt(i/N),t=rd.getTangentAt(i/N),p=en(V(c.x+t.z*1.8,0,c.z-t.x*1.8));
  D.add(cyl(.5,.6,.3,6),'#3a3f55',[p.x,p.y+.12,p.z]).add(cyl(.1,.13,3,8),'#5d6a8a',[p.x,p.y+1.6,p.z]).add(cyl(.3,.45,.24,8),'#ffd034',[p.x,p.y+3.95,p.z]).add(cyl(.4,.3,.16,8),'#3a3f55',[p.x,p.y+2.95,p.z]);
  const m=new T.Mesh(ball,new T.MeshBasicMaterial({color:'#8c7fae'}));m.position.set(p.x,p.y+3.45,p.z);m.scale.set(.56,.5,.56);const gg=glows([[m.position,'#ffffff']],4.5,.6);gg.visible=false;g.add(m,gg);LA[i]={m,g:gg,own:-1}}
 /* tubos de viaje */
 const vid=new T.MeshLambertMaterial({color:0x8fe3ff,transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false});TU={};
 /* recorridos buscados con cuentas para que nunca queden frente a una casilla */
 [[15,33,'#2f9be8',[[-11.04,3.99,5.97],[-11.04,5.29,5.97],[-7.4,8.81,4.03],[-.08,10.21,.14],[7.78,8.81,-3.99],[10.89,2.89,-5.63],[10.89,1.59,-5.63]]],[10,27,'#ff8a4c',[[-.65,2.29,6.24],[-.65,3.59,6.24],[-.64,4.7,3.41],[-.64,6.1,-1.41],[-.73,4.7,-6.02],[-.76,3.65,-7.65],[-.76,2.35,-7.65]]]].forEach(([a,b,c,P])=>{const L_=P.map(v=>V(...v)),p=L_[0].clone(),q=L_[6].clone(),cu=new T.CatmullRomCurve3(L_);p.y-=1.1;q.y-=1.1;
  g.add(new T.Mesh(new T.TubeGeometry(cu,70,.95,14),vid));for(const u of[0,.16,.33,.5,.67,.84,1]){const v=cu.getPointAt(u),t=cu.getTangentAt(u),r=new T.TorusGeometry(u%1?1:1.12,u%1?.1:.17,8,22);r.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,0,1),t));D.add(r,c,[v.x,v.y,v.z])}
  for(const v of[p,q])for(let j=0;j<4;j++){const k=j*PI/2+.5;D.add(cyl(.07,.07,1.1,6),'#5d6a8a',[v.x+Math.cos(k)*1.05,v.y+.5,v.z+Math.sin(k)*1.05])}TU[a]={cu,a:b,d:0};TU[b]={cu,a:a,d:1}});
 /* cubeta con agua y llave que gotea */
 {const x=6.6,z=-1.2,y=HT(x,z);D.add(cyl(2.15,1.6,2.7,24),'#2f8fe0',[x,y+1.35,z]).add(new T.TorusGeometry(2.15,.14,8,30),'#e9edf7',[x,y+2.7,z],1,[PI/2,0,0]).add(new T.TorusGeometry(2.2,.07,6,26,PI),'#c9d2e6',[x,y+2.6,z],1,[.5,.5,0]);L.add(cyl(1.98,1.98,.06,24),'#7fe0ff',[x,y+2.55,z]);
  D.add(taper([V(x-4.6,y,z-2.2),V(x-4.6,y+3.4,z-2.2),V(x-3,y+4.6,z-1.5),V(x-.6,y+4.5,z-.3),V(x,y+3.8,z)],.36,.36,26,12),'#b9c4da').add(cyl(.55,.5,.4,14),'#8f9bb8',[x,y+3.7,z]).add(cyl(.5,.5,.7,12),'#8f9bb8',[x-3,y+4.9,z-1.5]).add(box,'#e0404a',[x-3,y+5.35,z-1.5],[2,.25,.3]).add(box,'#e0404a',[x-3,y+5.35,z-1.5],[.3,.25,2]).add(cyl(.7,.8,.3,14),'#8f9bb8',[x-4.6,y+.15,z-2.2])}
 const gota=new T.Mesh(ball2,new T.MeshBasicMaterial({color:0x7fe0ff})),chorro=new T.Mesh(new T.CylinderGeometry(.5,1.3,1,16,1,true),new T.MeshBasicMaterial({color:0x8fe6ff,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false}));chorro.visible=false;g.add(gota,chorro);
 /* botes de pintura, rodillo, rollo de cinta métrica */
 const bote=(x,z,s,c)=>{const y=HT(x,z);D.add(cyl(s,s,s*1.9,20),'#dfe5f2',[x,y+s*.95,z]).add(cyl(s*1.01,s*1.01,s*.9,20),c,[x,y+s*.95,z]).add(new T.TorusGeometry(s,.08,6,24),'#9aa6c0',[x,y+s*1.9,z],1,[PI/2,0,0]).add(cyl(s*.92,s*.92,.06,20),c,[x,y+s*1.88,z]).add(ball,c,[x+s*.7,y+s*1.5,z+s*.72],[.22,s*.55,.16]);};
 bote(-8.2,-2.4,1.5,'#ff5d8f');bote(-10.8,-1.1,1.15,'#3fd9d0');bote(-8.9,.6,.95,'#ffd23f');bote(19,-11.8,1.2,'#8a5cf0');bote(-19,11.6,1.1,'#ff8a4c');
 {const x=-5.2,z=3.1,y=HT(x,z);D.add(cyl(.75,.75,3.6,18),'#3fd9d0',[x,y+.78,z],1,[0,.5,PI/2]).add(taper([V(x+2,y+.8,z-1.1),V(x+2.9,y+.9,z-.2),V(x+1.6,y+1,z+1.4),V(x+.7,y+1,z+.9)],.09,.09,16,7),'#9aa6c0').add(cyl(.24,.3,2.6,10),'#ff8a4c',[x+1.3,y+.95,z+2.6],1,[PI/2-.1,.4,0]).add(box,'#3fd9d0',[x-3.1,y+.04,z+1.6],[4.2,.05,1.6],[0,.5,0])}
 {const x=11.3,z=.6,y=HT(x,z);D.add(cyl(1.7,1.7,1.5,28),'#3a3f55',[x,y+1.7,z],1,[PI/2,0,.4]).add(cyl(1.35,1.35,1.56,28),'#ffd034',[x,y+1.7,z],1,[PI/2,0,.4]).add(cyl(.5,.5,1.62,18),'#3a3f55',[x,y+1.7,z],1,[PI/2,0,.4]).add(box,'#3a3f55',[x,y+.3,z],[3.1,.7,1.5])}
 /* puestos: cajitas con techo rayado */
 [[8.9,4.4],[-12,2.9],[-1.6,-6.6],[12,-3.9]].forEach(([x,z],n)=>{const q=V(-x,0,-z).normalize(),ry=Math.atan2(-q.x,-q.z),h=HT(x,z),f=(G,k,p,s,r=[0,0,0])=>{const v=V(...p).applyAxisAngle(up,ry);D.add(G,k,[x+v.x,h+v.y,z+v.z],s,[r[0],r[1]+ry,r[2]])};
  f(box,'#5d6a8a',[0,.45,.2],[1.9,.9,.6]);f(box,'#e9edf7',[0,.95,.2],[2.1,.1,.8]);for(const e of[-1,1])f(box,'#3a3f55',[e*.9,1.05,-.4],[.12,2.1,.12]);for(let j=0;j<6;j++)f(box,j%2?'#ffffff':['#e0404a','#2f8fe0','#ff8a4c','#1f9e5a'][n],[-.95+j*.38,2.05,0],[.38,.12,1.6],[.3,0,0]);for(let j=0;j<3;j++)f(cyl(.16,.16,.16,6),'#ffd034',[-.5+j*.5,1.08,.25],1)});
 /* tablero con herramientas colgadas, al fondo */
 {const z=-14.1;for(const x of[-9.5,9.5]){const y=HT(x,z);D.add(box,x<0?'#3f8f8a':'#2f7f9a',[x,y+2.1,z],[12.5,4,.3]);for(let i=0;i<11;i++)for(let j=0;j<3;j++)D.add(box,'#1f4f5e',[x-5.5+i*1.1,y+.9+j*1.15,z+.16],[.12,.12,.03]);}
  const y=HT(9,z)+2.1,w=HT(-9,z)+2.1;/* martillo, llave, serrucho, desarmadores */D.add(cyl(.13,.16,2.6,8),'#c9774a',[5.2,y-.2,z+.4]).add(box,'#9aa6c0',[5.2,y+1.2,z+.4],[1.7,.55,.5]);
  D.add(box,'#c9d2e6',[8.3,y-.2,z+.35],[.42,2.5,.2]).add(new T.TorusGeometry(.5,.2,8,18,4.6),'#c9d2e6',[8.3,y+1.3,z+.35],1,[0,0,2.5]).add(new T.TorusGeometry(.38,.17,8,18),'#c9d2e6',[8.3,y-1.45,z+.35]);
  D.add(box,'#e9edf7',[11.9,y+.25,z+.35],[2.9,.8,.08],[0,0,.1]).add(box,'#ff8a4c',[13.7,y+.5,z+.35],[.95,1.3,.25],[0,0,.1]);
  [['#e0404a',-13.5],['#ffd034',-12.3],['#2f8fe0',-11.1]].forEach(([c,x])=>D.add(cyl(.26,.3,1.2,10),c,[x,w+.9,z+.4]).add(cyl(.07,.07,1.6,8),'#c9d2e6',[x,w-.4,z+.4]));D.add(box,'#ffd034',[-7.6,w+.2,z+.4],[4,.8,.2]).add(box,'#8ff0a0',[-7.6,w+.2,z+.52],[.8,.3,.06])}
 /* lámpara de mesa gigante */
 {const B=V(-19.4,HT(-19,-12),-12.4);D.add(cyl(1.3,1.5,.5,22),'#3a3f55',[B.x,B.y+.2,B.z]).add(taper([V(B.x,B.y,B.z),V(B.x-.3,B.y+6.5,B.z-.6)],.17,.17,4,8),'#8f9bb8').add(ball,'#ffd034',[B.x-.3,B.y+6.5,B.z-.6],.42).add(taper([V(B.x-.3,B.y+6.5,B.z-.6),V(B.x+5,B.y+11.3,B.z+2)],.16,.16,4,8),'#8f9bb8');
  const h=V(B.x+5.6,B.y+11,B.z+2.4),c=new T.ConeGeometry(2.1,2.4,24,1,true);c.applyQuaternion(new T.Quaternion().setFromUnitVectors(up,V(-.5,.8,-.3).normalize()));const o=new T.Mesh(c,mat({vertexColors:false,color:'#e0404a',side:T.DoubleSide}));o.position.copy(h);g.add(o);L.add(ball,'#fff3c4',[h.x+.35,h.y-.6,h.z+.25],.8);g.add(glows([[V(h.x+.5,h.y-.9,h.z+.3),'#ffe09a']],17,.75))}
 /* tornillos, tuercas y lápices regados */
 for(let i=0;i<44;i++){const a=rnd()*2*PI,e=rnd()<.45?.2+rnd()*.25:.9+rnd()*.05,[x,z]=borde(a,e),y=HT(x,z);if(SP.some(v=>Math.hypot(v.x-x,v.z-z)<1.9)||Math.hypot(x-6.6,z+1.2)<3||Math.hypot(x+8.6,z+1)<3.4)continue;const r=rnd()*6;if(i%3==0)D.add(new T.TorusGeometry(.26,.13,5,6),'#c9d2e6',[x,y+.14,z],1,[PI/2,0,r]);else if(i%3==1)D.add(cyl(.09,.09,.75,7),'#b9c4da',[x,y+.12,z],1,[PI/2,0,r]).add(cyl(.24,.24,.14,6),'#9aa6c0',[x+Math.sin(r)*.4*-1,y+.16,z+Math.cos(r)*.4*-1],1,[PI/2,0,r]);else D.add(cyl(.17,.17,.5,10),cols[i%5],[x,y+.26,z])}
 D.add(cyl(.28,.28,6.4,6),'#ffb52e',[13.2,HT(13,13)+.3,12.9],1,[0,0,PI/2]).add(cone(.28,.8,6),'#ffe3c0',[9.6,HT(13,13)+.3,12.9],1,[0,0,PI/2]).add(cyl(.29,.29,.5,6),'#ff7fa3',[16.6,HT(13,13)+.3,12.9],1,[0,0,PI/2]);
 g.add(D.mesh(),L.mesh(shine,false),glows(gl,2,.75));
 return{g,H:HT,spots:SP,tiles:TI,lampOf:LA,road:rd,seq0,gota,chorro}}
function mueveTaller(dt){const m=MAPAS.taller,u=t*.7%1;m.gota.position.set(6.6,H(6.6,-1.2)+3.5-Math.max(0,u-.45)**2*3,-1.2);m.gota.scale.setScalar(.06+Math.min(.16,u*.36));const f=m.fz||0;m.chorro.visible=f>.01;m.chorro.position.set(6.6,H(6.6,-1.2)+2.5+f*4.5,-1.2);m.chorro.scale.set(1+Math.sin(t*30)*.08,Math.max(.01,f*9),1+Math.cos(t*27)*.08);m.fz=Math.max(0,f-dt*(f>.9?.12:.9))}
