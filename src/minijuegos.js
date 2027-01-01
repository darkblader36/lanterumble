/* ================= minijuegos =================
   Cada uno define: n(ombre), r(egla), c(ontrol), cam, pit, init, tick, label. w.sc decide el orden: más es mejor. */
const sym=[['Rosa','#e6397c',x=>{x.beginPath();for(let i=0;i<10;i++){const a=i*PI/5-PI/2,r=i%2?17:40;x.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}x.fill()},'estrella'],['Turquesa','#16b8b0',x=>{x.beginPath();x.arc(64,64,31,0,7);x.fill()},'círculo'],['Amarillo','#ffc928',x=>{x.beginPath();x.moveTo(64,26);x.lineTo(103,94);x.lineTo(25,94);x.fill()},'triángulo'],['Morado','#8a5cf0',x=>x.fillRect(34,34,60,60),'cuadrado']];
const SY=['★','●','▲','■'];
const ease=()=>[1.9,1.3,.85][lvl],gs=()=>[.8,.93,1.05][lvl];
function out(w,vx=0,vz=0,vy=0){if(w.dead)return;w.dead=true;w.jy=0;w.sc=cur.t;w.fv=[vx,vy,vz];w.mv=0;say('out',w.id);hud()}
const alive=()=>WHO.filter(w=>!w.dead),ring=(r,a0=PI/4)=>WHO.forEach((w,i)=>{const a=i*PI/2+a0;w.g.position.set(Math.sin(a)*r,.03,Math.cos(a)*r);w.g.rotation.y=Math.atan2(-Math.sin(a),-Math.cos(a))});
const lifeLabel=w=>w.dead?'Fuera':'En juego';

/* piezas */
const drops=[];for(let i=0;i<7;i++){const gold=i==6,m=new Build().add(cyl(.36,.24,.6,8),gold?'#fff27a':'#ffb52e').add(cyl(.38,.38,.09,8),gold?'#8a5cf0':'#e6397c',[0,.33,0]).add(cyl(.28,.28,.07,8),gold?'#8a5cf0':'#e6397c',[0,-.3,0]).mesh(shine,false);if(gold)m.scale.setScalar(1.35);const s=new T.Mesh(new T.CircleGeometry(.5,20),new T.MeshBasicMaterial({color:0x5b1a3f,transparent:true,opacity:.3,depthWrite:false}));s.rotation.x=-PI/2;s.position.y=.05;m.add(glows([[V(0,0,0),gold?'#fff27a':'#ffb52e']],2.6,.7));arena.add(m,s);drops.push({m,s,gold})}
function respawn(d,i=0){const a=Math.random()*2*PI,r=Math.sqrt(Math.random())*(AR-1);d.m.position.set(Math.cos(a)*r,(d.gold?16:7)+i*1.5+Math.random()*3,Math.sin(a)*r);d.v=(d.gold?3.4:2.4)+Math.random()*1.1;d.s.position.x=d.m.position.x;d.s.position.z=d.m.position.z;d.by=-1}
const tail=new T.Group();{const a=[V(0,.45,0),V(0,.42,2),V(.1,.38,3.9),V(.35,.34,5.5)],f=a.map(v=>v.clone().add(V(0,.3,0)));tail.add(new Build().add(taper(a,.5,.2,18,10),'#ffa3bc').add(taper(f,.24,.1,18,7),'#f04a78').add(ball,'#ffb5c8',[0,.35,0],[.95,.6,.95]).add(ball,'#f04a78',[0,.85,0],[.4,.25,.4]).mesh());arena.add(tail)}
const abu=new T.Group(),abuF=[0,1,2].map(st=>tex(512,512,x=>{x.fillStyle='#ffaac1';x.fillRect(0,0,512,512);x.lineCap='round';x.translate(256,256);for(const e of[-1,1]){if(st==0)stroke(x,'#5b1a3f',15,e*92-44,-14,e*92,34,e*92+44,-14);else{const h=st==1?16:50;el(x,ink,e*92,-10,55,h+7);el(x,'#fff',e*92,-10,48,h);el(x,ink,e*92,-4,26,Math.min(h,32));if(st==2)el(x,'#fff',e*92-9,-18,9,10)}el(x,'#ff5f8c',e*150,52,36,20)}if(st==2)el(x,'#7d1f3f',0,88,26,22);else stroke(x,'#5b1a3f',13,-64,66,0,104,64,66)})),abuM=mat({vertexColors:false,map:abuF[0]});
{const f=new T.Mesh(half,abuM);f.scale.set(6.2,4.4,4);abu.add(f);const B=new Build().add(back,'#ffaac1',[0,0,0],[6.2,4.4,4]);for(const e of[-1,1])for(let i=0;i<3;i++){const y=[2.6,.6,-1.3][i],p=[V(e*5,y*.7,-.5),V(e*7.2,y*1.2+.4,-.8),V(e*8.8,y*1.8+.5,-.6)];B.add(taper(p,.75,.35,10,8),'#ff5d86').add(ball,'#f04a78',[p[2].x,p[2].y,p[2].z],.6)}abu.add(B.mesh());abu.position.set(0,2.2,-10.2);abu.rotation.x=-.16;arena.add(abu)}
const lanes=new Build();for(let i=0;i<4;i++)lanes.add(box,WHO[i].k,[-3+i*2,.05,0],[1.5,.02,7]);lanes.add(box,'#fff',[0,.065,-3.3],[7.8,.02,.35]);const laneM=lanes.mesh();laneM.castShadow=false;arena.add(laneM);
const tileMat=sym.map(([,c,d])=>mat({vertexColors:false,map:tex(128,128,x=>{x.fillStyle=c;x.fillRect(0,0,128,128);x.strokeStyle='#ffffff88';x.lineWidth=8;x.strokeRect(4,4,120,120);x.fillStyle='#fff';d(x)})})),tg=new T.BoxGeometry(1.84,.3,1.84);
const pad=[];for(let i=0;i<16;i++){const m=new T.Mesh(tg,spotSide);m.receiveShadow=true;m.position.set((i%4-1.5)*1.9,-.15,(Math.floor(i/4)-1.5)*1.9);arena.add(m);pad.push({m,k:0})}
const setPad=(p,k)=>{p.k=k;p.m.material=[spotSide,spotSide,tileMat[k],spotSide,spotSide,spotSide]};
const disc=new Build().add(cyl(1,1,.3,48),'#9fe8f5',[0,-.15,0]).add(cyl(.93,.93,.02,48),'#d9f8ff',[0,.01,0]).add(cyl(.5,.5,.02,40),'#b4effa',[0,.02,0]).mesh();arena.add(disc);
const lan=WHO.map((w,i)=>{const g=new T.Group(),b=new Build().add(ball,w.k).add(cyl(.45,.45,.16,10),'#ffd23f',[0,.95,0]).add(cyl(.45,.45,.16,10),'#ffd23f',[0,-.95,0]).mesh(shine,false),r=new T.Mesh(new T.TorusGeometry(.95,.045,8,40),new T.MeshBasicMaterial({color:0xffffff}));g.add(b,r);g.b=b;g.r=r;arena.add(g);return g});
function props(){nuevasPiezas(cur&&cur.k);const k=cur&&cur.k;drops.forEach(d=>d.m.visible=d.s.visible=k=='lluvia');tail.visible=k=='cola';abu.visible=k=='shh'||k=='ronca';laneM.visible=k=='shh'||k=='carrera';pad.forEach(p=>p.m.visible=k=='papel');disc.visible=k=='hielo'||k=='ronca';lan.forEach(l=>l.visible=k=='infla');drumTop.visible=!(cur&&cur.pit)}

function choques(){
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const a=WHO[i],b=WHO[j];if(a.dead||b.dead)continue;const x=b.g.position.x-a.g.position.x,z=b.g.position.z-a.g.position.z,l=Math.hypot(x,z)||.01;if(l<1.15){const nx=x/l,nz=z/l,va=a.vx*nx+a.vz*nz,vb=b.vx*nx+b.vz*nz,s=(1.15-l)/2;a.g.position.x-=nx*s;a.g.position.z-=nz*s;b.g.position.x+=nx*s;b.g.position.z+=nz*s;const k=va-vb;if(k>0){const e=k*1.1+1.5;a.vx-=nx*e;a.vz-=nz*e;b.vx+=nx*e;b.vz+=nz*e;a.up=b.up=.6;if(k>1.5)say('hop')}}}}
/* piezas de los minijuegos nuevos */
const sombra=(c,o=.35)=>{const s=new T.Mesh(new T.CircleGeometry(1,26),new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}));s.rotation.x=-PI/2;s.position.y=.05;arena.add(s);return s};
const rockets=[];for(let i=0;i<9;i++){const m=new Build().add(cyl(.2,.2,.8,9),cols[i%5]).add(cone(.27,.42,9),'#fff6e4',[0,-.6,0],1,[PI,0,0]).add(cyl(.22,.22,.1,9),'#ffd23f',[0,.1,0]);for(let j=0;j<3;j++){const a=j*2.1;m.add(box,'#5b1a3f',[Math.cos(a)*.22,.45,Math.sin(a)*.22],[.16,.35,.05],[0,-a,0])}const o=m.mesh();arena.add(o);const b=new T.Mesh(ball2,new T.MeshBasicMaterial({color:cols[i%5],transparent:true,opacity:.75,depthWrite:false}));arena.add(b);rockets.push({m:o,b,s:sombra(0xe6397c,.45)})}
const bug=new T.Group();{const b=new Build().add(ball2,'#fff27a',[0,0,0],[.26,.26,.34]).add(ball2,'#5b1a3f',[0,.02,.3],.17),w=new Build().add(ball2,'#d9f8ff',[.3,.14,0],[.3,.04,.17],[0,0,.4]).add(ball2,'#d9f8ff',[-.3,.14,0],[.3,.04,.17],[0,0,-.4]);bug.add(b.mesh(shine,false),w.mesh(shine,false),glows([[V(0,0,0),'#ffe45c']],4,.8));arena.add(bug)}
const CE=[];for(let x=0;x<9;x++)for(let z=0;z<9;z++){const X=(x-4)*1.15,Z=(z-4)*1.15;if(Math.hypot(X,Z)<5)CE.push([X,Z])}
const piso=new T.InstancedMesh(new T.BoxGeometry(1.08,.05,1.08),mat({vertexColors:false}),CE.length);{const o=new T.Object3D();CE.forEach(([x,z],i)=>{o.position.set(x,.03,z);o.updateMatrix();piso.setMatrixAt(i,o.matrix);piso.setColorAt(i,new T.Color('#fff6e4'))});piso.receiveShadow=true;piso.frustumCulled=false;arena.add(piso)}
const WC=WHO.map(w=>new T.Color(w.k)),blanco=new T.Color('#fff6e4');function pinta(i,o){piso.setColorAt(i,o<0?blanco:WC[o]);piso.instanceColor.needsUpdate=true}
const notas=sym.map(([,c,d],i)=>{const m=new T.Mesh(new T.CylinderGeometry(1.15,1.25,.35,30),[spotSide,tileMat[i],spotSide]);m.position.set([-1.45,1.45,-1.45,1.45][i],.2,[-3.1,-3.1,-.4,-.4][i]);m.rotation.y=PI/2*0;arena.add(m);const g=glows([[V(0,.5,0),c]],9,.95);m.add(g);m.g=g;return m});
const bichos=[];for(let i=0;i<13;i++){const g=new T.Group();g.add(new Build().add(ball2,'#fff27a',[0,0,0],.24).mesh(shine,false),glows([[V(0,0,0),'#ffe45c']],2.6,.8));arena.add(g);bichos.push(g)}
function nuevasPiezas(k){rockets.forEach(r=>r.m.visible=r.b.visible=r.s.visible=k=='cohetes');bug.visible=k=='luci';piso.visible=k=='pinta';notas.forEach(n=>n.visible=k=='eco');bichos.forEach(b=>b.visible=k=='cuenta')}

const MINIS=[
{k:'lluvia',mover:4.8,objs:()=>drops.map(d=>d.m),post(){drops.forEach(d=>{const p=d.m.position;d.s.position.x=p.x;d.s.position.z=p.z;d.s.scale.setScalar(Math.max(.3,1.3-p.y*.1))})},n:'Lluvia de faroles',r:'Atrapa más faroles que nadie. El dorado vale 3.',c:'Toca o arrastra el dedo para mover a tu personaje.',cam:'mini',
 init(){ring(2.6);drops.forEach(respawn);this.left=25;WHO.forEach(w=>w.ritmo=2.9+Math.random()*.5)},label:w=>w.sc,
 tick(dt){this.left-=dt;clock(this.left);WHO.forEach((w,i)=>{let a=dedo(i).goal;if(bot(i)){w.th=(w.th||0)-dt;if(w.th<0||!w.tg||w.tg.by!=i){w.th=.5+Math.random()*.7*ease();const o=drops.filter(d=>d.by<0||d.by==i).sort((p,q)=>f(p)-f(q));function f(d){return Math.hypot(d.m.position.x-w.g.position.x,d.m.position.z-w.g.position.z)+d.m.position.y*.7-(d.gold?2:0)}drops.forEach(d=>d.by==i&&(d.by=-1));w.tg=o[Math.random()<.3*ease()?1:0]||drops[0];w.tg.by=i}a=w.tg.m.position}w.mv=0;if(a)go(w,a,bot(i)?w.ritmo*gs():4.8,dt);rimClamp(w.g.position,AR-.5)});apart(1.05);
  for(const d of drops){const p=d.m.position;p.y-=d.v*dt;d.m.rotation.y+=dt;d.s.scale.setScalar(Math.max(.3,1.3-p.y*.1));if(p.y<2.5){const ds=w=>Math.hypot(w.g.position.x-p.x,w.g.position.z-p.z),w=[...WHO].sort((a,b)=>ds(a)-ds(b)).find(w=>ds(w)<.85);if(w){w.sc+=d.gold?3:1;w.up=1;say('coin',w.id);if(d.gold)pop(w,'+3');respawn(d);hud();continue}}if(p.y<.3)respawn(d)}
  return this.left<=0}},
{k:'cola',map:'abuelo',st(){return[Math.round(ang(this.a)*1e3),Math.round(this.w*1e3)]},
 see(s,dt){const w=s[1]/1e3,goal=s[0]/1e3+w*(NET.age+LAG[me]||0);this.a=(this.a||0)+w*dt;this.a+=ang(goal-this.a)*Math.min(1,dt*9);tail.rotation.y=this.a;
  const m=WHO[me];if(m&&!m.dead){if(inp.tap&&!m.jy){m.vy=6.4;m.jy=.001;sfx('hop')}if(m.jy){m.vy-=17*dt;m.jy=Math.max(0,m.jy+m.vy*dt);m.up=m.jy*.6}m.in_.position.y=m.jy}},salta:1,n:'La cola del abuelo',r:'El abuelo sueña y mueve la cola. Sáltala y quédate hasta el final.',c:'Toca la pantalla para saltar.',cam:'mini',life:1,
 init(){ring(3.5);this.a=Math.floor(Math.random()*4)*PI/2;this.w=0;this.dir=Math.random()<.5?1:-1;this.turn=6+Math.random()*4;WHO.forEach(w=>{w.jy=0;w.vy=0;w.plan=0})},label:lifeLabel,
 tick(dt){const T0=this.t,sp=Math.min(4.3,1.5+T0*.085);if((this.turn-=dt)<0){this.dir*=-1;this.turn=6+Math.random()*4}this.w+=(this.dir*sp-this.w)*Math.min(1,dt*2.2);const a0=this.a;this.a+=this.w*dt;tail.rotation.y=this.a;
  WHO.forEach((w,i)=>{if(w.dead)return;const p=w.g.position,an=Math.atan2(p.x,p.z),d=ang(an-this.a),eta=this.w?d/this.w:9;
   let j=false;if(bot(i)){if(eta>0&&eta<.3&&!w.jy&&!w.plan){w.plan=1;w.miss=Math.random()<(.015+T0*.0028)*ease();if(!w.miss)j=true}if(eta<0||eta>.6)w.plan=0}else if(dedo(i).tap)j=true;
   if(j&&!w.jy){w.vy=6.4;w.jy=.001;say('hop',i)}
   if(w.jy){w.vy-=17*dt;w.jy=Math.max(0,w.jy+w.vy*dt);w.in_.position.y=w.jy;w.up=w.jy*.6}
   if(Math.abs(d)<.16&&w.jy<.38){const s=Math.sign(this.w);out(w,Math.cos(an)*s*6+Math.sin(an)*4,-Math.sin(an)*s*6+Math.cos(an)*4,7)}});
  return alive().length<=1||T0>50}},
{k:'shh',map:'abuelo',st(){return[this.s]},see(s){abuM.map=abuF[s[0]]||abuF[0];abu.position.y=2.2+(s[0]?0:Math.sin(t*2)*.15)},n:'¡Shhh! No lo despiertes',r:'Llega primero a la línea blanca. Si te mueves cuando el abuelo abre los ojos, retrocedes.',c:'Mantén el dedo en la pantalla para caminar. Suéltalo para quedarte quieto.',cam:'cara',
 init(){WHO.forEach((w,i)=>{w.g.position.set(-3+i*2,.07,3.2);w.g.rotation.y=PI;w.fin=0;w.slow=0});this.s=0;this.nx=2;WHO.forEach(w=>w.ritmo=.64+Math.random()*.08);this.rank=0;abuM.map=abuF[0]},label:w=>w.fin?'¡Meta!':Math.round(Math.min(1,(3.2-w.g.position.z)/6.4)*100)+' %',
 tick(dt){if((this.nx-=dt)<0){this.s=(this.s+1)%3;this.nx=[1.3+Math.random()*2.4,.55,1.1+Math.random()*.7][this.s];this.g=0;abuM.map=abuF[this.s];if(this.s==2)say('boom');else if(!this.s)say('snore');msg(['Duerme… ¡camina!','¡Se está despertando!','¡Está mirando! Quieto.'][this.s])}
  this.g=(this.g||0)+dt;abu.position.y=2.2+(this.s?0:Math.sin(t*2)*.15);
  WHO.forEach((w,i)=>{w.mv=0;if(w.fin)return;w.slow-=dt;let m=dedo(i).hold;if(bot(i)){if(w.ps!=this.s){w.ps=this.s;w.rt=this.s==1?.15+Math.random()*.4*ease():.15+Math.random()*.45;if(this.s==1&&Math.random()<.1*ease())w.rt=.95}m=this.s==0?this.g>w.rt||false:this.s==1?this.g<w.rt:this.g+.55<w.rt}
   if(m&&w.slow<=0){const p=w.g.position;if(this.s==2&&this.g>.22+LAG[i]){w.slow=.9;const z=p.z,to=Math.min(3.2,z+2.1);anim(.45,u=>{p.z=z+(to-z)*u;w.in_.position.y=Math.sin(u*PI)*.8;w.jy=u<1?1:0});pop(w,'¡Te vio!');say('lose',i)}else if(!w.jy){p.z-=(bot(i)?w.ritmo*gs():.74)*dt;w.mv=1;if(p.z<=-3.3){w.fin=1;w.sc=100-this.rank++;w.win=2;w.g.rotation.y=0;say('win',i)}}}
   if(!w.fin)w.sc=3.2-w.g.position.z});hud();
  return WHO.every(w=>w.fin)||WHO.filter(w=>w.fin).length>=3||this.t>55}},
{k:'papel',mover:4.9,st(){return[pad.map(p=>p.k).join(''),this.pide,Math.round(Math.min(...pad.map(p=>p.m.position.y))*100)]},see(s){pad.forEach((p,i)=>{const k=+String(s[0])[i]||0;if(k!=p.k||!p.m.material.length)setPad(p,k);p.m.position.y=k==s[1]?-.15:Math.min(-.15,s[2]/100)})},n:'Papel picado',r:'Corre a la figura que se anuncia. Las demás se caen.',c:'Toca o arrastra el dedo para moverte.',cam:'mini',pit:1,life:1,
 init(){ring(1.6);this.r=0;this.next()},label:lifeLabel,
 next(){this.r++;this.ph=0;this.pide=Math.floor(Math.random()*4);this.T=Math.max(1.5,3.9-this.r*.32);const safe=[4,3,3,2,2,1,1,1,1,1][Math.min(9,this.r-1)],o=mezcla(pad.map((_,i)=>i)),l=[0,1,2,3].filter(k=>k!=this.pide);o.forEach((p,i)=>{setPad(pad[p],i<safe?this.pide:l[i%3]);pad[p].m.position.y=-.15});
  const s=sym[this.pide];msg(`¡${s[0]}! Busca: ${s[3]}`);big(SY[this.pide],s[1]);say('tick');WHO.forEach(w=>{w.rt=(.25+Math.random()*.7)*ease();w.tg=Math.random()<(.03+this.r*.022)*ease()?pick(pad).m.position:null})},
 tick(dt){this.T-=dt;const on=p=>pad.find(q=>Math.abs(q.m.position.x-p.x)<.97&&Math.abs(q.m.position.z-p.z)<.97);
  WHO.forEach((w,i)=>{if(w.dead)return;const p=w.g.position;let a=dedo(i).goal;if(bot(i)){w.rt-=dt;a=null;if(w.rt<0){if(!w.tg)w.tg=pad.filter(q=>q.k==this.pide).sort((x,y)=>x.m.position.distanceTo(p)-y.m.position.distanceTo(p))[0].m.position;a={x:w.tg.x+[-.3,.3,-.3,.3][i],z:w.tg.z+[-.3,-.3,.3,.3][i]}}}
   w.mv=0;if(a)go(w,a,bot(i)?4.1*gs():4.9,dt);p.x=Math.max(-3.7,Math.min(3.7,p.x));p.z=Math.max(-3.7,Math.min(3.7,p.z));
   if(this.ph&&this.T<1.3-LAG[i]){const q=on(p);if(!q||q.k!=this.pide)out(w)}});apart(.62);
  if(this.ph)pad.forEach(q=>{if(q.k!=this.pide)q.m.position.y=Math.max(-3,q.m.position.y-dt*9)});
  if(this.T<0){if(!this.ph){this.ph=1;this.T=1.3;big('');say('boom')}else{if(alive().length<=1||this.r>=11)return true;this.next()}}
  return false},end(){big('')}},
{k:'infla',st(){return WHO.map((w,i)=>lan[i].b.visible?Math.round(w.s*100):-1).concat(this.r,WHO.map(w=>w.done?1:0))},
 see(s,dt){WHO.forEach((w,i)=>{lan[i].position.set(-3.15+i*2.1,3.5,.5);let v=s[i]/100;if(i==me){if(this.pr!=s[4]){this.pr=s[4];w.s=0;w.soltó=w.held=false}if(!w.soltó){if(inp.hold){w.held=true;w.s+=dt*[.3,.45,.66][s[4]-1]*(.6+w.s*.9)}else if(w.held)w.soltó=true}if(s[i]>=0&&!(s[5+i]&&s[i]))v=w.s}else v=w.s=(w.s||0)+(v-(w.s||0))*Math.min(1,dt*12);lan[i].b.visible=s[i]>=0;lan[i].b.scale.setScalar(.12+Math.max(0,v)*.8)})},n:'Infla el farol',r:'Infla tu farol hasta tocar el aro. Si te pasas, revienta. Son tres intentos.',c:'Mantén el dedo para inflar y suelta en el momento justo.',cam:'linea',
 init(){WHO.forEach((w,i)=>{w.g.position.set(-3.15+i*2.1,.03,.5);w.g.rotation.y=0;lan[i].position.set(-3.15+i*2.1,3.5,.5)});this.r=0;this.next()},
 next(){this.r++;this.T=6;this.ph=0;this.v=[.3,.45,.66][this.r-1];msg(`Intento ${this.r} de 3`);WHO.forEach((w,i)=>{w.s=0;w.done=false;w.held=false;w.tg=.93+(Math.random()-.5)*.17*ease()+(Math.random()<.1*ease()?.14:0);w.rt=.2+Math.random()*.7;lan[i].b.visible=true})},label:w=>w.sc+' pts',
 tick(dt){this.T-=dt;let all=true;WHO.forEach((w,i)=>{if(!w.done){let h;if(bot(i)){w.rt-=dt;h=w.rt<0;if(w.s>=w.tg){h=false;lock()}}else{h=dedo(i).hold;if(h)w.held=true;else if(w.held)lock()}
   if(!w.done){if(h)w.s+=dt*this.v*(.6+w.s*.9);if(w.s>1.07){w.done=true;w.s=0;lan[i].b.visible=false;pop(w,'¡Pum!');say('out',i)}else if(this.T<0)lock()}}
   function lock(){w.done=true;const g=Math.max(0,Math.round(100-Math.abs(1-w.s)*190));w.sc+=g;pop(w,'+'+g);w.up=1;say(g>75?'lamp':'tap',i);hud()}
   all&&=w.done;lan[i].b.scale.setScalar(.12+w.s*.8)});
  if(!this.ph&&all){this.ph=1;this.T=1.5}else if(this.ph&&this.T<0){if(this.r>=3)return true;this.next()}return false}},
{k:'hielo',objs:()=>[disc],n:'Empujones en el charco',r:'El charco resbala y se encoge. Empuja a los demás y no te caigas.',c:'Toca o arrastra el dedo hacia donde quieras deslizarte.',cam:'mini',pit:1,life:1,
 init(){ring(3);this.L=5.3;disc.scale.set(5.3,1,5.3);WHO.forEach(w=>{w.vx=w.vz=0;w.rt=0;w.cauto=(.55+Math.random()*.6)/ease()})},label:lifeLabel,
 tick(dt){this.L=Math.max(.9,5.3-this.t*.125);disc.scale.set(this.L,1,this.L);
  WHO.forEach((w,i)=>{if(w.dead)return;const p=w.g.position,r=Math.hypot(p.x,p.z);let a=dedo(i).goal;if(bot(i)){w.rt-=dt;if(r>this.L-w.cauto)a=w.a={x:0,z:0};else{if(w.rt<0||!w.foe||w.foe.dead){w.rt=.7+Math.random()*1.3;w.foe=pick(alive().filter(o=>o!=w))||w}a={x:w.foe.g.position.x,z:w.foe.g.position.z}}}
   w.mv=0;if(a){const x=a.x-p.x,z=a.z-p.z,l=Math.hypot(x,z);if(l>.25){const k=(bot(i)?7.2*gs():9)*dt;w.vx+=x/l*k;w.vz+=z/l*k;w.mv=1;face2(w,Math.atan2(x,z),dt*9)}}
   const f=Math.exp(-dt*1.5);w.vx*=f;w.vz*=f;p.x+=w.vx*dt;p.z+=w.vz*dt});
  choques();
  WHO.forEach(w=>{const p=w.g.position;if(!w.dead&&Math.hypot(p.x,p.z)>this.L+.15)out(w,w.vx,w.vz,2)});
  return alive().length<=1||this.t>50}},
{k:'carrera',n:'Carrera de tamborazos',r:'Corre hasta la línea blanca antes que los demás.',c:'Toca la pantalla muy rápido, sin parar.',cam:'mini',
 init(){WHO.forEach((w,i)=>{w.g.position.set(-3+i*2,.07,3.2);w.g.rotation.y=PI;w.v=0;w.fin=0;w.pace=(5.6+Math.random()*1.5)*gs();w.rt=0});this.rank=0},label:w=>w.fin?'¡Meta!':Math.round(Math.min(1,(3.2-w.g.position.z)/6.5)*100)+' %',
 tick(dt){WHO.forEach((w,i)=>{if(w.fin){w.mv=0;return}let n=0;if(bot(i)){w.rt-=dt*w.pace;if(w.rt<0){n=1;w.rt+=.7+Math.random()*.6}}else n=Math.min(3,dedo(i).tap);
   w.v=Math.min(1.5,w.v+n*.13);w.v*=Math.exp(-dt*1.9);w.g.position.z-=w.v*dt*1.9;w.mv=w.v>.06?1:0;if(w.g.position.z<=-3.3){w.fin=1;w.sc=100-this.rank++;w.win=2;w.g.rotation.y=0;say('win',i)}else w.sc=3.2-w.g.position.z});hud();
  return WHO.filter(w=>w.fin).length>=3||this.t>28}},
{k:'cohetes',n:'Cohetes traviesos',r:'Los cohetes caen donde aparece el círculo rosa. Esquívalos y quédate hasta el final.',c:'Toca o arrastra el dedo para moverte.',cam:'mini',life:1,mover:4.8,objs:()=>rockets.flatMap(r=>[r.m,r.b]),post(){rockets.forEach(r=>{const p=r.m.position;r.s.position.x=p.x;r.s.position.z=p.z;r.s.scale.setScalar(p.y>0&&p.y<11?1.25*Math.min(1,(12-p.y)/5):.001)})},
 init(){ring(2.6);this.nx=.4;rockets.forEach(r=>{r.v=0;r.m.position.set(0,60,0);r.b.scale.setScalar(.001)})},label:lifeLabel,
 tick(dt){if((this.nx-=dt)<0){this.nx=Math.max(.2,.85-this.t*.018);const r=rockets.find(r=>!r.v);if(r){const o=Math.random()<.5?pick(alive()):null,a=Math.random()*2*PI,q=Math.sqrt(Math.random())*(AR-.8);r.m.position.set(o?o.g.position.x+Math.random()-.5:Math.cos(a)*q,11,o?o.g.position.z+Math.random()-.5:Math.sin(a)*q);r.v=6.5+Math.min(5,this.t*.13)}}
  rockets.forEach(r=>{if(r.b.scale.x>.01)r.b.scale.multiplyScalar(Math.exp(-dt*6));if(!r.v)return;const p=r.m.position;p.y-=r.v*dt;if(p.y<.3){r.b.position.set(p.x,.4,p.z);r.b.scale.setScalar(1.3);r.v=0;say('hop');WHO.forEach(w=>{const x=w.g.position.x-p.x,z=w.g.position.z-p.z,l=Math.hypot(x,z);if(!w.dead&&l<1.15)out(w,x/(l||1)*5,z/(l||1)*5,9)});p.y=60}});
  WHO.forEach((w,i)=>{if(w.dead)return;const p=w.g.position;let a=dedo(i).goal;if(bot(i)){w.rt=(w.rt||0)-dt;if(w.rt<0){w.rt=(.16+Math.random()*.22)*ease();const R=rockets.filter(r=>r.v&&r.m.position.y<8);let b=null,bd=1e9;for(let k=0;k<7;k++){const an=Math.random()*7,d=k?1+Math.random()*1.6:0,q={x:p.x+Math.cos(an)*d,z:p.z+Math.sin(an)*d};if(Math.hypot(q.x,q.z)>AR-.7)continue;const c=d*.3+R.reduce((s,r)=>s+(Math.hypot(r.m.position.x-q.x,r.m.position.z-q.z)<1.6?9:0),0);if(c<bd){bd=c;b=q}}w.a=b}a=w.a}w.mv=0;if(a)go(w,a,bot(i)?4.1*gs():4.8,dt);rimClamp(p,AR-.5)});apart(1);
  return alive().length<=1||this.t>50}},
{k:'luci',n:'La luciérnaga dorada',r:'Atrápala y huye con ella. Gana quien la cargue más tiempo.',c:'Toca o arrastra el dedo para moverte. Choca con quien la tenga para robársela.',cam:'mini',mover:4.7,objs:()=>[bug],
 init(){ring(3.6);this.left=28;this.own=-1;this.cool=0;this.q=0;bug.position.set(0,1,0);WHO.forEach(w=>{w.sg=0;w.ritmo=3.9+Math.random()*.4})},label:w=>w.sc.toFixed(1)+' s',
 tick(dt){this.left-=dt;this.cool-=dt;clock(this.left);const B=bug.position,o=WHO[this.own];
  if(!o){this.q-=dt;if(this.q<0){this.q=.8;const a=Math.random()*7,r=Math.random()*3.6;this.to=V(Math.cos(a)*r,1,Math.sin(a)*r)}B.lerp(this.to,dt*1.6)}else{o.sc=Math.round((o.sc+dt)*1e3)/1e3;B.lerp(pv.copy(o.g.position).add(V(0,2.75,0)),Math.min(1,dt*14))}bug.rotation.y+=dt*3;
  WHO.forEach((w,i)=>{const p=w.g.position;let a=dedo(i).goal;if(bot(i)){if(o==w){let x=0,z=0;WHO.forEach(k=>{if(k==w)return;const q=k.g.position,l=Math.max(.5,Math.hypot(p.x-q.x,p.z-q.z));x+=(p.x-q.x)/l**2;z+=(p.z-q.z)/l**2});const l=Math.hypot(x,z)||1,e=Math.hypot(p.x,p.z)/AR;a={x:p.x+x/l*2-p.x*e*e*.9+p.z*.35*e,z:p.z+z/l*2-p.z*e*e*.9-p.x*.35*e}}else a=o?o.g.position:B}w.mv=0;if(a)go(w,a,(bot(i)?w.ritmo*gs():4.7)*(o==w?.88:1),dt);rimClamp(p,AR-.5)});
  if(this.cool<0)for(const w of mezcla(WHO)){if(w==o)continue;const q=o?o.g.position:B;if(Math.hypot(w.g.position.x-q.x,w.g.position.z-q.z)<1.12){this.own=w.id;this.cool=.9;w.up=1;say('lamp',w.id);if(o)say('lose',o.id);pop(w,'¡Mía!');break}}
  apart(1);if((this.hh=(this.hh||0)-dt)<0){this.hh=.2;hud()}return this.left<=0}},
{k:'pinta',n:'Pinta el tambor',r:'Cada casilla que pisas toma tu color. Gana quien tenga más al final.',c:'Toca o arrastra el dedo para moverte.',cam:'mini',mover:4.8,st(){return[this.c.map(o=>o+1).join('')]},see(s){const v=String(s[0]);if(v!=this.ls){this.ls=v;CE.forEach((_,i)=>pinta(i,Math.min(3,(+v[i]||0)-1)))}},
 init(){ring(3.4);this.left=24;this.c=CE.map(()=>-1);this.ls='';CE.forEach((_,i)=>pinta(i,-1));WHO.forEach(w=>{w.ritmo=3.7+Math.random()*.5;w.a=null})},label:w=>w.sc+' ▪',
 tick(dt){this.left-=dt;clock(this.left);WHO.forEach((w,i)=>{const p=w.g.position;let a=dedo(i).goal;if(bot(i)){w.rt=(w.rt||0)-dt;if(!w.a||w.rt<0||Math.hypot(w.a.x-p.x,w.a.z-p.z)<.2){w.rt=1.2;let b=null,bd=1e9;CE.forEach(([x,z],k)=>{const d=Math.hypot(x-p.x,z-p.z);if(this.c[k]==i||d<.4)return;const c=d+Math.random()*2.2*ease()-(this.c[k]>=0?.5:0);if(c<bd){bd=c;b={x,z}}});w.a=b}a=w.a}w.mv=0;if(a)go(w,a,bot(i)?w.ritmo*gs():4.8,dt);rimClamp(p,AR-.5)});apart(1);
  let ch=0;WHO.forEach((w,i)=>CE.forEach(([x,z],k)=>{if(this.c[k]!=i&&Math.hypot(x-w.g.position.x,z-w.g.position.z)<.72){this.c[k]=i;pinta(k,i);ch=1}}));if(ch){WHO.forEach((w,i)=>w.sc=this.c.filter(o=>o==i).length);hud()}return this.left<=0}},
{k:'eco',n:'El tambor dice',r:'Mira qué figuras se encienden y repítelas en orden. Cada vez son más.',c:'Cuando te toque, usa los botones de abajo.',cam:'mini',life:1,st(){return[this.luz==null?-1:this.luz]},see(s){notas.forEach((n,i)=>{n.g.visible=i==s[0];n.position.y=i==s[0]?.38:.2})},
 init(){WHO.forEach((w,i)=>{w.g.position.set(-2.7+i*1.8,.03,2.9);w.g.rotation.y=PI;w.ok=0});this.q=[0,0].map(()=>Math.floor(Math.random()*4));this.n=0;this.mas()},label:w=>w.dead?'Fuera':w.ok?'¡Bien!':'…',
 mas(){this.q.push(Math.floor(Math.random()*4));this.n++;this.ph=0;this.u=-1.1;this.luz=null;keys(null);WHO.forEach(w=>w.ok=0);msg(`Mira y recuerda: ${this.q.length} figuras.`);hud()},
 tick(dt){const sp=Math.max(.36,.72-this.n*.05);if(!this.ph){this.u+=dt/sp;const k=Math.floor(this.u);const o=k>=0&&k<this.q.length&&this.u-k<.72?this.q[k]:null;if(o!=this.luz){this.luz=o;if(o!=null){say('n'+o);WHO.forEach(w=>{})}}if(this.u>=this.q.length+.3){this.ph=1;this.luz=null;this.T=3.5+this.q.length*1.15;keys([1]);msg('¡Ahora tú! Repite las figuras.');WHO.forEach(w=>{w.rt=(1.3+this.q.length*.55)*(.8+Math.random()*.5);w.falla=Math.random()<(.03+this.n*.045)*ease()})}}
  else{this.T-=dt;const s=this.q.join('');WHO.forEach((w,i)=>{if(w.dead||w.ok)return;if(bot(i)){w.rt-=dt;if(w.rt<0){if(w.falla){pop(w,'¡Ups!');out(w,0,3,6)}else{w.ok=1;w.up=1;hud()}}}else{const a=respuesta(i);if(a&&!s.startsWith(a)){pop(w,'¡Ups!');out(w,0,3,6)}else if(a==s){w.ok=1;w.up=1;say('lamp',i);hud()}}});
   if(this.T<-.25||WHO.every(w=>w.dead||w.ok)){WHO.forEach(w=>{if(!w.dead&&!w.ok){pop(w,'¡Tiempo!');out(w,0,3,6)}});keys(null);if(alive().length<=1||this.n>=7)return true;this.mas()}}
  this.see([this.luz==null?-1:this.luz]);return false},end(){keys(null)}},
{k:'cuenta',n:'¿Cuántas luciérnagas?',r:'Cuenta las luciérnagas que pasan volando. Son tres intentos.',c:'Cuando se vayan, elige el número en los botones de abajo.',cam:'linea',st(){return[this.sd,this.m,Math.round(this.u*100)]},see(s,dt){const u=s[2]/100;this.vu=this.vs==s[0]?this.vu+dt+(u-this.vu-dt)*Math.min(1,dt*4):u;this.vs=s[0];this.vuela(s[0],s[1],this.vu)},
 vuela(sd,m,u){bichos.forEach((b,i)=>{const z=k=>{const v=Math.sin(sd*12.9+i*78.2+k*37.7)*43758.5;return v-Math.floor(v)},v=u-z(1)*2.6,d=z(2)<.5?1:-1;b.visible=i<m&&v>0&&v<3.4;b.position.set(d*(v/3.4*13-6.5),3+z(3)*2.6+Math.sin(v*(2+z(4)*3)+i)*.6,-1.5+z(5)*2)})},
 init(){WHO.forEach((w,i)=>{w.g.position.set(-3.15+i*2.1,.03,.5);w.g.rotation.y=0});this.r=0;this.mas()},label:w=>w.sc+' pts',
 mas(){this.r++;this.sd=Math.floor(Math.random()*900)+1;this.m=[4,6,8][this.r-1]+Math.floor(Math.random()*4);this.u=-.8;this.ph=0;keys(null);WHO.forEach(w=>w.r=null);msg(`Intento ${this.r} de 3: cuenta bien.`)},
 tick(dt){this.u+=dt;this.vuela(this.sd,this.m,this.u);if(!this.ph&&this.u>6.2){this.ph=1;this.T=7;const lo=this.m-Math.floor(Math.random()*4);this.op=[0,1,2,3].map(i=>lo+i);keys([2,...this.op]);msg('¿Cuántas eran?');WHO.forEach(w=>{w.rt=1+Math.random()*3;const e=Math.random()<.3*ease()+.05*this.r?(Math.random()<.5?1:-1):0;w.va=this.m+e})}
  if(this.ph==1){this.T-=dt;WHO.forEach((w,i)=>{if(w.r!=null)return;if(bot(i)){w.rt-=dt;if(w.rt<0)w.r=w.va}else{const a=respuesta(i);if(a)w.r=this.op[+a[0]]}if(w.r!=null)pop(w,'✓')});if(this.T<-.25||WHO.every(w=>w.r!=null)){keys(null);this.ph=2;this.T=2.4;msg(`Eran ${this.m}.`);WHO.forEach((w,i)=>{const e=w.r==null?9:Math.abs(w.r-this.m),g=[100,50,20][e]||0;w.sc+=g;pop(w,(w.r??'–')+' → +'+g);if(!e)w.up=1;say(e?'tap':'lamp',i)});hud()}}
  else if(this.ph==2&&(this.T-=dt)<0){if(this.r>=3)return true;this.mas()}return false},end(){keys(null)}},
{k:'ronca',map:'abuelo',n:'El ronquido',r:'Al roncar, el abuelo jala aire y luego sopla. No dejes que te saque del charco.',c:'Toca o arrastra el dedo para resistir el viento. También puedes empujar.',cam:'cara',pit:1,life:1,objs:()=>[disc],st(){return[this.w>0?1:this.w<0?2:0]},see(s){abuM.map=abuF[0];abu.scale.setScalar(1+[0,-.03,.06][s[0]]+Math.sin(t*(s[0]?20:2))*.012)},
 init(){ring(2.4);this.L=5;disc.scale.set(5,1,5);this.w=0;this.T=2.2;this.d=1;WHO.forEach(w=>{w.vx=w.vz=0;w.pe=(.75+Math.random()*.3)/ease()**.5})},label:lifeLabel,
 tick(dt){this.L=Math.max(2.4,5-this.t*.065);disc.scale.set(this.L,1,this.L);if((this.T-=dt)<0){if(this.w){this.w=0;this.T=Math.max(.7,1.5-this.t*.02);msg('Silencio… prepárate.')}else{this.d=Math.random()<.75?-this.d:this.d;this.w=this.d*Math.min(11,5.2+this.t*.17);this.T=1.5+Math.random()*.8;say('snore');msg(this.d>0?'¡Sopla! Camina hacia él.':'¡Jala aire! Aléjate de él.')}}
  this.see(this.st());WHO.forEach((w,i)=>{if(w.dead)return;const p=w.g.position;let a=dedo(i).goal;if(bot(i))a={x:Math.sin(t*.7+i*2)*1.2*w.pe,z:this.w?-Math.sign(this.w)*6:Math.cos(t*.6+i)*.9};w.mv=0;if(a){const x=a.x-p.x,z=a.z-p.z,l=Math.hypot(x,z);if(l>.25){const k=(bot(i)?8.6*w.pe:9.2)*dt*Math.min(1,l);w.vx+=x/l*k;w.vz+=z/l*k;w.mv=1;face2(w,Math.atan2(x,z),dt*9)}}
   w.vz+=this.w*dt;const f=Math.exp(-dt*1.5);w.vx*=f;w.vz*=f;p.x+=w.vx*dt;p.z+=w.vz*dt});choques();WHO.forEach(w=>{const p=w.g.position;if(!w.dead&&Math.hypot(p.x,p.z)>this.L+.15)out(w,w.vx,w.vz,2)});
  return alive().length<=1||this.t>50}},
];
let lastS=0;function clock(l){const s=Math.max(0,Math.ceil(l));if(s!=lastS){lastS=s;msg(`Quedan ${s} s`);if(s&&s<4)say('tick')}}
/* ---------- botones de respuesta (figuras o números) ---------- */
let KY=null,kyId=0,kyS='';function keys(k){KY=k?[++kyId,...k]:null;if(k)IN.forEach(x=>x.ans='');teclas()}
function teclas(){const w=WHO[me],on=KY&&w&&!w.dead,s=on?JSON.stringify(KY):'';if(s==kyS)return;kyS=s;inp.ans='';inp.kid=KY?KY[0]:0;const b=$('key');b.hidden=!on;b.innerHTML='';if(!on)return;(KY[1]==1?SY:KY.slice(2,6)).forEach((x,i)=>{const e=document.createElement('button');e.className='k';e.textContent=x;if(KY[1]==1)e.style.background=sym[i][1];e.onclick=()=>{if(KY[1]==2&&inp.ans)return;inp.ans+=i;sfx(KY[1]==1?'n'+i:'tap');if(KY[1]==2)e.classList.add('si')};b.append(e)})}
const respuesta=i=>{const d=dedo(i);return d===inp?(inp.kid==kyId?inp.ans:''):(d.kid==kyId?d.ans:'')};

function miniTick(dt){const m=cur;if(!m||!m.on)return;const vivos=WHO.some((w,i)=>!bot(i)&&!w.dead),n=m.life&&!vivos&&!AUTO?2:1;for(let i=0;i<n&&m.on;i++){m.t+=dt;if(WHO.some((w,i)=>!bot(i)&&(dedo(i).tap||dedo(i).hold)))WHO.forEach((w,i)=>{if(!bot(i)&&(dedo(i).tap||dedo(i).hold))w.idle=0});const fin=m.tick(dt);m.post&&m.post();inp.tap=0;IN.forEach(x=>x.tap=0);if(fin){m.on=false;m.fin()}}}
function falls(dt){for(const w of WHO)if(w.dead&&w.g.visible&&w.fv){const p=w.g.position;w.fv[1]-=20*dt;p.x+=w.fv[0]*dt;p.y+=w.fv[1]*dt;p.z+=w.fv[2]*dt;w.in_.rotation.x+=dt*6;if(p.y<-7)w.g.visible=false}}
const limpia=()=>WHO.forEach(w=>{w.g.visible=true;w.g.scale.setScalar(.98);w.in_.position.y=0;w.in_.rotation.x=0;w.in_.scale.set(1,1,1);w.sc=0;w.dead=false;w.mv=0;w.jy=0;w.vy=0;w.tg=null;w.th=0;w.rt=0;w.a=null;w.win=0;w.lb='';w.fin=0;w.fv=null;w.up=0;w.held=w.soltó=false;w.s=0});
/* deja el escenario listo para un minijuego; lo usan quien dirige y quienes reflejan */
function escena(m){cur=m;inBoard=false;WHO.forEach(w=>arena.add(w.g));limpia();abu.scale.setScalar(1);stand.visible=conf.visible=false;props();look(m.cam,true)}
/* textos aparte: los minijuegos usan nombres cortos para su propio estado */
const TXT=MINIS.map(m=>({n:m.n,r:m.r,c:m.c}));let miniN=0;
const PRIZE=[10,6,4,2];
async function runMini(m){miniN++;m.on=false;m.t=0;escena(m);m.init();m.post&&m.post();keys(null);big('');msg('');hud();
 await pideTodos('regla',[MINIS.indexOf(m)],15);
 for(const s of['3','2','1']){big(s);say('tick');await wait(.6)}big('¡Ya!');say('go');ev('ya');IN.forEach(x=>{x.goal=null;x.tap=0;x.hold=false});msg(TXT[MINIS.indexOf(m)].r);m.init();
 if(m.k!='papel')wait(.5).then(()=>{if(bigS[0]=='¡Ya!')big('')});
 await new Promise(r=>{m.fin=r;m.on=true});m.end&&m.end();
 WHO.forEach(w=>{if(m.life&&!w.dead)w.sc=1e3;w.mv=0;w.place=0});WHO.forEach(w=>w.place=WHO.filter(o=>o.sc>w.sc).length);
 const win=WHO.filter(w=>w.place==0);win.forEach(w=>w.win=2.4);big('¡Fin!');WHO.forEach(w=>say(w.place?'lose':'win',w.id));
 msg(win.length>3?'¡Empate de todos!':win.length>1?`Empatan ${win.map(w=>w.n).join(' y ')}.`:`¡Gana ${win[0].n}!`);LOG&&LOG.push([m.k,win.map(w=>w.n).join('+'),+m.t.toFixed(1)]);
 await wait(2.2);big('');
 await pideTodos('puestos',WHO.map(w=>w.place),8);
 const ord=[...WHO].sort((a,b)=>a.place-b.place||Math.random()-.5).map(w=>w.id),pl=WHO.map(w=>w.place);cur=null;limpia();props();return[ord,pl]}
