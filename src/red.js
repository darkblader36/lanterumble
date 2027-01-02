/* ================= en línea =================
   Quien dirige publica el estado completo unas 15 veces por segundo; los demás lo reflejan y mandan sus dedos.
   Si quien dirige desaparece, el siguiente jugador retoma desde el último paso guardado (CK). */
let modo='inicio',yoSoy=PF.q,room=null,code='',S=null,hostPeer='',recvAt=0,epoch=0,lastEv=0,miniVisto=-1,sent={},sn=0,lastSend=0,want=[0,-1,-1],ans=[0,0],gapAt=0,asiento=-1,vistoW={},okDesde=0,aviso='';
const NET={age:0},now=()=>performance.now(),I=(x,k=100)=>Math.round(x*k);
let lobbyP=null;const lib=window.claude&&claude.use?claude.use('room').catch(()=>null):Promise.resolve(window.Peer?mallaPeer:null);const WEB=!!window.Peer,SALA=(location.search.match(/[?&]sala=([A-Za-z0-9]{4})\b/)||[,''])[1].toUpperCase();lib.catch(()=>null);
const conPlazo=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(undefined),ms))]),duerme=ms=>new Promise(r=>setTimeout(r,ms));
const dirige=()=>{let b=null;if(room)for(const p of room.peers()){const h=p.presence.h;if(h&&Number.isFinite(h.ep)&&p.peer!=self&&(!b||h.ep>b.presence.h.ep||(h.ep==b.presence.h.ep&&p.peer<b.peer)))b=p}return b};
async function entra(c,crear){const api=await conPlazo(lib,9000);if(!api)throw WEB?'No se pudo conectar. Revisa tu internet e inténtalo otra vez.':'No se pudo conectar. Abre el juego con tu sesión de Claude iniciada e inténtalo otra vez.';
 if(c.length!=4)throw'El código tiene 4 letras o números.';
 const r=await conPlazo(api.join('lante9-'+c.toLowerCase()).catch(()=>null),11000);if(!r)throw'No se pudo abrir la sala. Inténtalo otra vez.';
 let yo;for(let i=0;i<60&&!yo;i++){yo=r.peers().find(p=>p.sameTab);if(!yo)await duerme(100)}if(!yo){r.leave();throw'No hay conexión con la sala. Inténtalo otra vez.'}
 room=r;self=yo.peer;code=c;online=true;S=null;lastEv=0;miniVisto=-1;recvAt=now();want=[0,-1,-1];vistoW={};sent={};asiento=-1;gapAt=0;okDesde=now();HUM.fill(null);LAG.fill(0);
 r.onPeers(()=>{},()=>{room=null;if(modo!='inicio'){if(host){WHO.forEach((w,i)=>{if(HUM[i]&&HUM[i]!=self)HUM[i]=null});online=false}else salir('Se perdió la conexión con la sala.')}});
 if(crear){host=true;epoch=1;elenco(sorteo(yoSoy));HUM[0]=self}else{host=false;for(let i=0;i<70&&!dirige();i++)await duerme(100);if(!dirige()){salirRed();throw'No encontré esa sala. Revisa el código y recarguen la página en los dos teléfonos.'}want=[1,-1,yoSoy]}}
function salirRed(){room&&room.leave().catch(()=>{});room=null;online=false;host=true;self='yo';S=null;HUM.fill(null);LAG.fill(0);evs=[];FICHA.clear()}
const azar=()=>Array.from({length:4},()=>pick('ACDEFHJKLMNPRTUVWXY3479'.split(''))).join('');

/* ---------- lo que publica quien dirige ---------- */
function estado(){const m=cur;return{ep:epoch,n:++sn,el:elencoS(),ph:modo,v:view,f:foc,hm:HUM,lg:LAG.map(x=>I(x,1e3)),R:ROUNDS,l:lvl,
 mi:m?[miniN,MINIS.indexOf(m),m.on?1:0]:0,c:WHO.map(w=>{const p=w.g.position;return[I(p.x),I(p.y),I(p.z),I(ang(w.g.rotation.y)),I(w.in_.position.y),(w.mv?1:0)|(w.g.visible?2:0)|(w.dead?4:0),I(w.up||0,10),I(w.in_.rotation.x,10)]}),
 o:m&&m.objs?m.objs().flatMap(o=>[I(o.position.x),I(o.position.y),I(o.position.z),I(ang(o.rotation.y)),I(o.scale.x)]):0,s:m&&m.st?m.st():0,
 p:WHO.map(w=>[w.coins,w.lock?1:0,m?w.lb||'':'',w.at,...w.items.map(k=>IK.indexOf(k))]),L:LAMPS.map(i=>lampOf[i].own),q:PQ.map(q=>q&&[q.id,q.k,q.p,Math.max(0,Math.ceil(q.l))]),
 cg:CG,mp:MAPK.indexOf(MAPA),az:alAzar?1:0,sq:seq.join(''),bo:BOTE,u:U,ba:barajando,ms:msgS,bg:bigS,rd:G?Math.min(G.r,ROUNDS):0,ky:KY,ev:evs,gi:giro,pd:conf.visible?1:0,ck:modo=='juego'?CK:0}}
/* ---------- quien dirige escucha a los demás ---------- */
function atiende(){const otro=dirige();if(otro){const e=otro.presence.h.ep;if(e>epoch||(e==epoch&&otro.peer<self)){/* alguien tomó el relevo mientras no estábamos */asiento=HUM.indexOf(self);para();host=false;S=null;miniVisto=-1;want=[want[0]+1,asiento,-1];room.presence({h:null}).catch(()=>{});return}}
 const T0=now(),ps=new Map(room.peers().map(p=>[p.peer,p]));
 HUM.forEach((h,i)=>{if(!h||h==self)return;const p=ps.get(h),w=WHO[i];if(p&&Date.now()-Math.max(p.updatedAt,gapAt)<4000)w.seen=T0;if(T0-Math.max(w.seen||0,okDesde)>(modo=='sala'?4000:8000)){HUM[i]=null;LAG[i]=0;if(modo=='juego')msg(`${w.n} perdió la conexión. Ahora juega un bot.`);hud()}});
 for(const p of ps.values()){const c=p.presence.c;if(!c||p.peer==self)continue;if(Array.isArray(c.u))FICHA.set(p.peer,[limpiaNom(c.u[0]).trim(),limpiaRopa(c.u[1])]);let i=HUM.indexOf(p.peer);
  if(Array.isArray(c.w)&&c.w[0]>(vistoW[p.peer]||0)){vistoW[p.peer]=c.w[0];let k=c.w[1];if(k==-1&&i<0)k=HUM.findIndex(h=>!h);if(i<0&&WHO[k]&&bot(k)){HUM[k]=p.peer;i=k;WHO[k].idle=0;WHO[k].seen=T0;if(modo=='juego')pop(WHO[k],'¡Llegó!');hud()}if(modo=='sala'&&i>=0)toma(i,c.w[2])}
  if(i<0)continue;const d=IN[i];
  if(sent[c.e]&&d.e!=c.e){d.e=c.e;LAG[i]+=(Math.min(.4,(T0-sent[c.e])/1e3)-LAG[i])*.15}
  if(c.m==miniN){d.goal=Array.isArray(c.g)&&Number.isFinite(c.g[0])&&Number.isFinite(c.g[1])?{x:c.g[0]/100,z:c.g[1]/100}:null;if(d.mm!=miniN){d.mm=miniN;d.tt=c.t}if(c.t>d.tt){d.tap+=Math.min(6,c.t-d.tt);d.tt=c.t}d.hold=!!c.d;d.giro=Number.isFinite(c.z)?c.z/100:d.giro||0;d.y=Number.isFinite(c.y)?Math.max(.4,Math.min(8.4,c.y/100)):null;if(Array.isArray(c.a)){d.kid=c.a[0];d.ans=String(c.a[1]).slice(0,90)}}else{d.hold=false;d.y=null}
  if(Array.isArray(c.r))responde(i,c.r[0],c.r[1])}}
/* en la sala, quien está en el lugar i escoge al personaje c; si lo traía un bot, se lo cambia */
function toma(i,c){const a=elencoS(),j=a.indexOf(c);if(!TODOS[c]||j==i||(j>=0&&HUM[j]))return false;if(j>=0)a[j]=a[i];a[i]=c;if(elenco(a)){WHO[i].seen=now();WHO[i].idle=0;if(modo=='sala')escenaInicio()}return true}
function para(){jobs=[];CG=null;if(cur)cur.on=false;cur=null;PQ=[null,null,null,null];giro=0;barajando=0;KY=null;teclas();WHO.forEach(w=>{w.busy=false;w.gira=false;w.win=0})}
/* relevo */
function asume(viejo){const e=S;host=true;epoch=e.ep+1;evId=Math.max(evId,lastEv)+1;evs=[];qid=Date.now()%1e7;const vivos=new Set(room.peers().map(p=>p.peer));HUM.forEach((h,i)=>{if(h&&(h==viejo||!vivos.has(h)))HUM[i]=null});WHO.forEach(w=>w.seen=now());LAG.fill(0);okDesde=now();miniN=(e.mi?e.mi[0]:miniN)+1;sent={};para();ROUNDS=e.R;lvl=e.l;S=null;
 if(e.ph=='juego'&&e.ck)jugar(e.ck);else sala()}

/* ---------- los demás reflejan ---------- */
function refleja(dt){const p=dirige();if(p&&p.presence.h!==S){const nuevo=!S||p.peer!=hostPeer;if(S&&now()-recvAt>5000&&HUM.indexOf(self)>=0)asiento=HUM.indexOf(self);hostPeer=p.peer;S=p.presence.h;recvAt=now();try{aplica(S,nuevo)}catch(e){console.warn(e)}}
 NET.age=Math.min(.3,(now()-recvAt)/1e3);if(!S)return;
 /* relevo: solo si hay conexión y quien dirigía ya no aparece */
 const con=room&&room.connected();if(!con)okDesde=now();const falta=(now()-Math.max(recvAt,okDesde))/1e3;
 if(falta>4.5){const fila=S.hm.filter(h=>h&&h!=hostPeer&&room.peers().some(q=>q.peer==h)),k=fila.indexOf(self);if(k>=0?falta>5+k*4:falta>22&&!fila.length){asume(hostPeer);return}}
 aviso=!con?'Reconectando…':falta>2?'Esperando a quien dirige la sala…':'';
 if(modo!='juego')return;
 const m=cur,on=S.mi&&S.mi[2];
 WHO.forEach((w,i)=>{const c=S.c[i],g=w.g,x=c[0]/100,y=c[1]/100,z=c[2]/100;const mio=i==me&&m&&m.mover&&on&&!w.dead&&inp.goal;w.mv=c[5]&1;if(mio)go(w,inp.goal,m.mover,dt);const k=Math.hypot(g.position.x-x,g.position.z-z)>5&&m?1:1-Math.exp(-dt*(mio?4:15));g.position.x+=(x-g.position.x)*k;g.position.y+=(y-g.position.y)*(mio?1:k);g.position.z+=(z-g.position.z)*k;if(!mio||!w.mv)face2(w,c[3]/100,dt*14);g.visible=!!(c[5]&2);w.up=Math.max(w.up||0,c[6]/10)});
 if(m){if(m.objs)m.objs().forEach((o,i)=>{const a=S.o.slice?S.o.slice(i*5,i*5+5):[];if(a.length<5)return;const x=a[0]/100,y=a[1]/100,z=a[2]/100,far=Math.abs(o.position.y-y)>3||Math.hypot(o.position.x-x,o.position.z-z)>3,k=far?1:1-Math.exp(-dt*14);o.position.x+=(x-o.position.x)*k;o.position.y+=(y-o.position.y)*k;o.position.z+=(z-o.position.z)*k;o.rotation.y+=ang(a[3]/100-o.rotation.y)*k;const s=o.scale.x+(a[4]/100-o.scale.x)*Math.min(1,dt*14);o===disc?o.scale.set(s,1,s):o.scale.setScalar(Math.max(.001,s))});m.see&&S.s&&m.see(S.s,dt);m.post&&m.post()}
 inp.tap=0}
/* la altura del salto se pone después de la pose */
function reflejaAltura(){if(host||!S||modo!='juego')return;WHO.forEach((w,i)=>{if(cur&&cur.salta&&i==me&&!w.dead)return;const c=S.c[i];w.in_.position.y+=(c[4]/100-w.in_.position.y)*.5;w.in_.rotation.x=c[7]/10})}
function aplica(s,nuevo){if(elenco(s.el))hudS='';HUM.forEach((_,i)=>{HUM[i]=typeof s.hm[i]=='string'?s.hm[i]:null;LAG[i]=(+s.lg[i]||0)/1e3});me=HUM.indexOf(self);if(me>=0)asiento=-1;else if(asiento>=0){want=[want[0]+1,asiento,-1];asiento=-1}
 ROUNDS=+s.R;lvl=+s.l;ponMapa(MAPK[s.mp|0]);alAzar=!!s.az;ponBote(s.bo);if(s.ph=='sala'){if(modo!='sala'||nuevo){para();sala()}lastEv=Math.max(0,...s.ev.map(e=>e[0]));return}
 if(modo!='juego'){modo='juego';PARTE=null;para();limpia();escenaInicio(false);view='';hudS='';$('card').hidden=true;cardK=''}
 foc=WHO[s.f]?s.f:0;giro=s.gi;
 WHO.forEach((w,i)=>{const p=s.p[i];w.coins=+p[0]||0;w.lock=!!p[1];w.lb=String(p[2]).slice(0,14);w.at=(+p[3]||0)%N;w.items=p.slice(4).map(k=>IK[k]).filter(Boolean);w.dead=!!(s.c[i][5]&4)});
 LAMPS.forEach((i,n)=>{const o=WHO[s.L[n]]?+s.L[n]:-1;if(lampOf[i].own!=o){lampOf[i].own=o;paintLamp(i)}});cuentaFaroles();
 if(!s.ba&&!barajando&&s.sq!=seq.join(''))String(s.sq).split('').forEach((k,i)=>{if(i<N&&KIND[k]&&seq[i]!=k)setKind(i,k)});
 if(s.mi&&MINIS[s.mi[1]]){if(s.mi[0]!=miniVisto){miniVisto=s.mi[0];escena(MINIS[s.mi[1]]);inp.goal=null;inp.tap=0;cur.pr=null;cur.a=0;cur.ls='';if(cur.k=='papel')pad.forEach(q=>q.k=-1);view=s.v;salta=1}}
 else if(cur||salta){cur=null;salta=0;limpia();props()}
 if(!cur&&view!=s.v&&['mapa','turno','gente','viaje','final','centro'].includes(s.v)){const b=s.v!='gente'&&s.v!='final',mismo=(view=='turno'&&b)||view=='viaje';WHO.forEach((w,i)=>{(b?world:arena).add(w.g);w.g.scale.setScalar(b?.94:1);w.g.position.set(s.c[i][0]/100,s.c[i][1]/100,s.c[i][2]/100);w.in_.position.y=0;w.in_.rotation.x=0});inBoard=b;look(s.v,!mismo)}
 else if(!cur&&view=='turno'&&focV!=foc){inBoard=true;frame();W.y=yaw();snapF=1}focV=foc;
 if(view=='turno')W.y=yaw();
 stand.visible=conf.visible=!!s.pd;msg(String(s.ms).slice(0,140));const[a,c]=s.bg;if(a!=bigS[0])big(String(a).slice(0,24),String(c));verRonda(+s.rd);
 KY=Array.isArray(s.ky)?s.ky.map(Number):null;teclas();
 if(nuevo&&!lastEv)lastEv=Math.max(0,...s.ev.map(e=>e[0]));for(const[id,k,...x]of s.ev)if(id>lastEv){lastEv=id;if(Object.hasOwn(EV,k))EV[k](...x)}hud()}
let salta=0,focV=-1,snapF=0;
function envia(){if(!room||now()-lastSend<66)return;lastSend=now();
 if(host){const h=estado();sent[h.n]=lastSend;delete sent[h.n-90];if(window.MIDE){const l=JSON.stringify(h).length;if(l>(MIDE.max||0)){MIDE.max=l;MIDE.en=cur?cur.k:view}}room.presence({h,c:null}).catch(()=>{})}
 else room.presence({c:{e:S?S.n:0,g:inp.goal?[I(inp.goal.x),I(inp.goal.z)]:0,m:S&&S.mi?S.mi[0]:-1,t:inp.taps,d:inp.hold?1:0,a:[inp.kid||0,inp.ans],r:ans,w:want,u:[PF.n.trim(),PF.r[me>=0?WHO[me].c:yoSoy]],...(cur&&cur.k=='vuelo'&&marcha(cur)&&WHO[me]?{y:I(WHO[me].jy)}:{}),...(cur&&cur.k=='tuerca'?{z:I(inp.giro)}:{})}}).catch(()=>{})}

/* ================= pantallas ================= */
let cardK='';
function pon(k,html,f,lista){if(cardK===k)return;cardK=k;const c=$('card');c.onclick=f;c.className='';c.innerHTML=html;c.hidden=!html;c.scrollTop=0}
function escenaInicio(v=true){props();conf.visible=false;big('');keys(null);TODOS.forEach(w=>{if(w.id<0)w.g.visible=false});if(!v)return;
 /* en casa salen los siete; en la sala, solo los cuatro que van a jugar */
 const tall=innerWidth<innerHeight,l=modo=='sala'?WHO:[TODOS[yoSoy],...TODOS.filter(w=>w.c!=yoSoy)],P=modo=='sala'?(tall?[[-1,.03,1.2],[1,.03,1.2],[-1.35,1.13,-1.5],[1.35,1.13,-1.5]]:[0,1,2,3].map(i=>[(i-1.5)*1.9,.03,0])):tall?[[-.72,.03,1.5],[.72,.03,1.5],[-2.1,.03,.95],[2.1,.03,.95],[0,1.13,-1.5],[-1.45,1.13,-1.6],[1.45,1.13,-1.6]]:[[0,.03,1.2],[-1.75,.03,.9],[1.75,.03,.9],[-3.45,.03,.2],[3.45,.03,.2],[-1,1.13,-1.6],[1,1.13,-1.6]];
 l.forEach((w,i)=>{arena.add(w.g);w.g.visible=true;w.dead=w.lock=false;w.win=w.jy=w.mv=0;w.in_.rotation.x=0;w.in_.position.y=0;w.in_.scale.set(1,1,1);w.g.scale.setScalar(1);w.g.position.set(...P[i]);w.g.rotation.y=0});stand.visible=tall||modo!='sala';inBoard=null;look('gente',true);msg('')}
const marca=b=>b?' aria-pressed="true"':'';
/* piezas que comparten "Tu partida" y la sala */
let alAzar=false,masOp=false,err='',ocupado='',codS=SALA;if(SALA)pag='amigos';
const RON={5:'Corta',8:'Normal',12:'Larga'},BOTS=['Tranquilos','Normales','Expertos'],
 cabeza=(h,id='atras',x='Volver')=>`<div class="cab"><button id="${id}" aria-label="${x}">‹</button><h2>${h}</h2></div>`,
 quien=(pie,sel,no)=>`<div class="q cs">${TODOS.map((w,i)=>`<button data-w="${i}" style="--k:${w.k}"${marca(sel(i))}${no&&no(i)?' disabled':''}>${caraC(i)}<b>${w.n}</b>${pie?`<small>${pie(i)}</small>`:''}</button>`).join('')}</div>`,
 ops=()=>`<div class="ms">${MAPK.map(k=>`<button data-m="${k}" style="--k:${MAPAS[k].c};--f:url(${'fotos/'+k}.jpg)"${marca(k==MAPA&&!alAzar)}><b>${MAPAS[k].t}</b></button>`).join('')}<button data-m="azar" class="az" style="--k:#7a4fd0"${marca(alAzar)}><i>?</i><b>Sorpresa</b></button></div><button id="mas" class="mas" aria-expanded="${masOp}"><span>${ROUNDS} rondas · Bots ${BOTS[lvl].toLowerCase()}</span><i>${masOp?'Listo':'Cambiar'}</i></button>${masOp?`<div class="aj"><h3>Duración</h3><div class="o o3">${[5,8,12].map(r=>`<button data-r="${r}"${marca(r==ROUNDS)}>${RON[r]}<small>${r} rondas</small></button>`).join('')}</div><h3>Bots</h3><div class="o o3">${BOTS.map((a,l)=>`<button data-l="${l}"${marca(l==lvl)}>${a}</button>`).join('')}</div></div>`:''}`,
 elige=b=>{const d=b.dataset;if(d.r)ROUNDS=+d.r;if(d.l)lvl=+d.l;if(d.m){alAzar=d.m=='azar';if(!alAzar)ponMapa(d.m)}if(b.id=='mas')masOp=!masOp},
 sortea=()=>{if(alAzar)ponMapa(pick(MAPK.filter(k=>k!=MAPA)))},
 conScroll=f=>{const y=$('card').scrollTop;f();$('card').scrollTop=y},ir=p=>{pag=p;err='';masOp=false;size()};
function verInicio(){const k='i'+[pag,yoSoy,ROUNDS,lvl,MAPA,alAzar,masOp,err,ocupado,PF.n,PF.x,PF.v.length,retosListos()],no=ocupado?' disabled':'',e_=`<p class="e" role="status">${err||ocupado}</p>`;
 pon(k,pag=='casa'?`<div class="arr"><button id="perfil" class="pf">${caraC(yoSoy)}<span><b>${esc(PF.n||'Mi perfil')}</b>${PF.v.length?`<small class="hay">${PF.v.length==1?'1 prenda nueva':PF.v.length+' prendas nuevas'}</small>`:'<small>Nombre y ropa</small>'}</span></button><button id="retos" class="pf">${tarjetaNivel()}</button></div><h1>Lanterumble</h1><div class="aba">${e_}<button class="b g" id="jsolo">Jugar</button><button class="b" id="jamigos">Con amigos</button></div>`
 :pag=='solo'?`${cabeza('Tu partida')}<h3>¿Quién quieres ser?</h3>${quien(null,i=>i==yoSoy)}<h3>¿Dónde jugamos?</h3>${ops()}<div class="pie"><button class="b g" id="play">¡A jugar!</button></div>`
 :`${cabeza(SALA?'¡Te invitaron!':'Con amigos')}${SALA?'':`<button class="b g" id="crea"${no}>Crear una sala</button><p>Te damos un código para invitar a los demás.</p><div class="oo">o</div>`}<h3>${SALA?'Este es el código de la sala':'¿Ya tienes un código?'}</h3><div class="sala"><input id="cod" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CÓDIGO" aria-label="Código de sala" value="${codS}"><button class="b${SALA?' g':''}" id="une"${no}>Entrar</button></div>${e_}${SALA?`<button class="lk" id="crea"${no}>Mejor crear otra sala</button>`:''}`,
 async e=>{const b=e.target.closest('button');if(!b||ocupado)return;const d=b.dataset;sfx('tap');
  if(d.w!=null){yoSoy=+d.w;guardaPF();TODOS[yoSoy].win=1}elige(b);
  if(b.id=='perfil'){perfil();return}if(b.id=='retos'){retos();return}
  if(b.id=='jsolo')ir('solo');if(b.id=='jamigos')ir('amigos');if(b.id=='atras')ir('casa');
  if(b.id=='play'){sortea();HUM.fill(null);elenco(mezcla(sorteo(yoSoy)));HUM[deC(yoSoy)]=self;WHO.forEach(w=>w.idle=0);jugar();return}
  if(b.id=='crea'||b.id=='une'){codS=$('cod').value.toUpperCase().replace(/[^A-Z0-9]/g,'');err='';ocupado='Conectando…';verInicio();try{await entra(b.id=='crea'?azar():codS,b.id=='crea');ocupado='';if(host)sala()}catch(x){err=typeof x=='string'?x:'No se pudo conectar.';ocupado=''}if(modo=='inicio'&&!online)verInicio();return}
  conScroll(verInicio)});$('card').className=pag=='casa'?'casa':masOp?'ini mx':'ini'}
function inicio(){modo='inicio';if(modo0)pag=err?'amigos':'casa';modo0=1;masOp=false;para();['pl','top2'].forEach(i=>$(i).hidden=true);$('btn').innerHTML='';btnK='';cardK='';limpia();escenaInicio();verInicio()}
let modo0=0;function sala(){modo='sala';pag='sala';masOp=false;['pl','top2'].forEach(i=>$(i).hidden=true);$('btn').innerHTML='';btnK='';cardK='';limpia();escenaInicio();verSala()}
function verSala(){const n=HUM.filter(Boolean).length;pon('s'+JSON.stringify([U.map(u=>u[0]),elencoS(),HUM,ROUNDS,lvl,MAPA,alAzar,masOp,host,aviso]),`${cabeza('Sala','sale','Salir de la sala')}<div class="cd"><span><small>Código</small><b class="cod">${esc(code)}</b></span>${WEB?`<button class="b" id="invita">Invitar</button>`:''}</div>${quien(c=>{const i=deC(c);return i<0?'Libre':esc(HUM[i]==self?U[i][0]||'Tú':HUM[i]?U[i][0]||'Jugador':'Bot')},c=>{const i=deC(c);return i>=0&&HUM[i]==self},c=>{const i=deC(c);return i>=0&&HUM[i]&&HUM[i]!=self})}${host?ops()+`<div class="pie"><button class="b g sm" id="play">Empezar con ${n} ${n==1?'persona':'personas'}</button></div>`:`<p><b>${alAzar?'Mapa sorpresa':MAPAS[MAPA].t}</b> · ${ROUNDS} rondas<br>${esc(aviso||'Esperando a que empiece la partida…')}</p>`}`,e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;sfx('tap');
 if(d.w!=null){const c=+d.w,i=deC(c);if(i<0||bot(i)){yoSoy=c;guardaPF();if(host)toma(HUM.indexOf(self),c);else want=[want[0]+1,-1,c]}}if(host)elige(b);if(b.id=='sale'){salir();return}if(b.id=='invita'){const url=location.origin+location.pathname+'?sala='+code;if(navigator.share)navigator.share({title:'Lanterumble',text:`Juega conmigo. Código: ${code}`,url}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(url).then(()=>{b.textContent='Enlace copiado'},()=>{});return}if(b.id=='play'&&host){sortea();WHO.forEach(w=>w.idle=0);jugar();return}conScroll(verSala)});$('card').className=masOp?'ini mx':'ini'}
async function jugar(ck){modo='juego';escenaInicio(false);cardK='';$('card').hidden=true;['pl','top2'].forEach(i=>$(i).hidden=false);me=HUM.indexOf(self);evs=evs.slice(-4);if(!ck)PARTE=null;if(!ck&&AUTO){t=0;elenco(mezcla(sorteo(pick(TODOS).c)))}await partida(ck);para();if(AUTO){window.DONE=(window.DONE||0)+1;jugar();return}online?sala():inicio()}
function salir(m=''){$('av').hidden=true;if(online)salirRed();err=m;aviso='';inicio()}

/* dibuja la pregunta que le toca a este teléfono, o lo que espera */
let btnK='',btnQ=0;function pantalla(){if(modo=='retos')sigueIcono();const g=modo!='juego'?null:host?CG:S&&Number.isInteger(S.cg)?S.cg:null;verCarga(g);const ac_=$('pl').hidden;if(modo=='juego'&&ac_)['pl','top2'].forEach(i=>$(i).hidden=false);if(modo!='juego'||inBoard!=null)vestuario();if(modo=='inicio')verInicio();else if(modo=='retos')verRetos();else if(modo=='perfil'){verPerfil();miraPerfil()}else if(modo=='sala')verSala();
 else{const qs=host?PQ.map(q=>q&&[q.id,q.k,q.p,Math.max(0,Math.ceil(q.l))]):S?S.q:[],q=me>=0?qs[me]:null,w=WHO[me],a=q&&q[0]!=ans[0]&&ASKS[q[1]]?ASKS[q[1]](q[2],w):null,contesta=v=>{sfx('tap');ans=[q[0],v];if(host)responde(me,q[0],v)};
  const pinta=(box,o)=>o.forEach(o=>{const e=document.createElement('button');e.className='b'+(o.g?' g':'')+(o.c?' '+o.c:'');e.innerHTML=o.t;e.disabled=!!o.dis;e.onclick=()=>contesta(o.v);box.append(e)});
  if(a&&!a.bar){if(cardK!='q'+q[0]){pon('q'+q[0],`<h2>${a.h}</h2>${a.b}<div class="${a.list?'l':'r'}"></div>`,null);$('card').className=a.cls||'';pinta($('card').lastChild,a.o)}}else pon('','',null);
  const libres=me<0&&online?HUM.map((h,i)=>h?-1:i).filter(i=>i>=0):[],bk=a&&a.bar?'q'+q[0]:libres.length?'l'+libres:'';if(bk!=btnK){btnK=bk;const b=$('btn');b.innerHTML='';if(a&&a.bar)pinta(b,a.o);else libres.forEach(i=>{const e=document.createElement('button');e.className='b';e.textContent=`Jugar como ${WHO[i].n}`;e.onclick=()=>{sfx('tap');if(host){if(bot(i)){HUM[i]=self;WHO[i].idle=0}}else want=[want[0]+1,i,-1]};b.append(e)})}
  const v=(q&&q[0]!=ans[0]?q:qs[foc])||qs.find(Boolean),s=v?v[3]:null;$('tm').hidden=s==null||s>99;$('tm').textContent='⏱ '+s;$('tm').className=s<=5?'u':'';
  const espera=!a&&qs.some(q=>q&&['regla','como','puestos','final'].includes(q[1])),m=aviso||(a&&a.bar?a.m:espera?'Esperando a los demás…':msgS);$('msg').hidden=!m||!!(a&&!a.bar);if($('msg').textContent!=m)$('msg').textContent=m;return}
 $('tm').hidden=true;$('msg').hidden=true}
let sure=0;$('quit').onclick=()=>{if(Date.now()-sure>3000){sure=Date.now();$('quit').textContent='¿Seguro?';setTimeout(()=>$('quit').textContent='Salir',3000);return}sure=0;$('quit').textContent='Salir';salir()};

/* ================= bucle ================= */
let last=0,slow=0,fn=0,fa=0;
function update(dt){t+=dt;runJobs(dt);if(host){tickQ(dt);miniTick(dt);falls(dt);if(inBoard)WHO.forEach(w=>{if(!w.busy)rest(w,Math.min(1,dt*8))})}TODOS.forEach(w=>{if(w.id>=0||w.g.visible)pose(w,w.id<0?w.c:w.id,dt)})}
function loopF(ms){requestAnimationFrame(loopF);const raw=(ms-last)/1000,dt=Math.min(.05,raw);last=ms;if(raw>2){gapAt=Date.now();okDesde=now()}if(prueba&&prueba(raw))return;
 if(online&&room){if(host)atiende();if(!host)refleja(dt)}me=HUM.indexOf(self);
 update(dt);reflejaAltura();
 if(host)aviso=online&&room&&!room.connected()&&now()-okDesde>4e3?'Reconectando…':'';pantalla();hud();teclas();envia();
 if(!AUTO&&raw<.5){fa+=raw;fn++;if(fa>2){if(fn/fa<42&&q<4){if(++slow>=2){q++;slow=0;if(q==4)sun.castShadow=false;else size()}}else slow=0;fa=fn=0}}
 const br=calm?0:Math.sin(t*.8);shake=Math.max(0,shake-dt*.7);const sk=calm?0:shake;world.position.y=br*.16;world.rotation.z=Math.sin(t*19)*.022*sk;world.rotation.x=Math.sin(t*15)*.016*sk;
 if(world.visible)crecenCaras(dt);if(world.visible&&MUEVE[MAPA])MUEVE[MAPA](dt);if(G&&host&&modo=='juego')ronda();if(world.visible){head.rotation.z=br*.018+sk*.05;wheel.rotation.z=t*.16;cabins.forEach(c=>{const a=c.a+wheel.rotation.z;c.position.set(wheel.position.x+Math.cos(a)*3.4,wheel.position.y+Math.sin(a)*3.4,wheel.position.z);c.rotation.z=Math.sin(t*1.4+c.a)*.08})}
 fl.position.y=Math.sin(t*.25)*1.6;fl.rotation.y=calm?0:t*.006;runConf(dt);verGiro(dt);
 if(view=='turno'||view=='viaje'){const g=WHO[foc].g.position;if(view=='viaje')W.t.copy(g);else W.t.set(g.x,H(g.x,g.z)+(innerWidth<innerHeight?.7:1),g.z)}if(snapF){snapF=0;snap()}
 const k=1-Math.exp(-dt*4.5);C.y+=(W.y-C.y)*k;C.p+=(W.p-C.p)*k;C.d+=(W.d-C.d)*k;C.t.lerp(W.t,k);
 cam.position.set(C.t.x+C.d*Math.sin(C.y)*Math.cos(C.p),C.t.y+C.d*Math.sin(C.p),C.t.z+C.d*Math.cos(C.y)*Math.cos(C.p));cam.lookAt(C.t);runPops(dt);music();R.render(S_,cam)}
size();if(AUTO){/* prueba rápida: solo bots, sin dibujar */self='auto';MAPK.forEach(k=>location.hash.includes(k)&&ponMapa(k));jugar();(async()=>{for(;;){for(let i=0;i<4000;i++){me=-1;update(1/30);for(let j=0;j<9;j++)await null}await duerme(0)}})()}else{inicio();requestAnimationFrame(loopF);setTimeout(precarga,2500)}
