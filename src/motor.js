/* ================= motor: reloj, interfaz, sonido, cámara ================= */
const AUTO=location.hash.includes('auto'),TURBO=AUTO?+(location.hash.match(/x(\d+)/)||[0,1])[1]:1;
let view='mapa',t=0,me=0,foc=0,cur=null,lvl=1,ROUNDS=8,shake=0,inBoard=false;
/* HUM[i] = quién controla al personaje i (null: un bot). host: este teléfono dirige la partida */
const HUM=[null,null,null,null],LAG=[0,0,0,0];let self='yo',host=true,online=false;
const bot=i=>HUM[i]==null,mezcla=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},pick=a=>a[Math.floor(Math.random()*a.length)],esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* sucesos breves (sonidos, textos, temblores): se ven aquí y se mandan a los demás teléfonos */
let evId=0,evs=[];const EV={sfx(k,i){if(i==null||i===me)sfx(String(k))},pop(i,s){WHO[i]&&popUp(WHO[i],String(s))},delta(i,n){delta(WHO[i],+n);if(i===me&&n>0)logra('monedas',+n)},shake(v){shake=Math.min(1.5,+v||0)},baraja(k){baraja(String(k))},chorro(){if(MAPAS.taller.g)MAPAS.taller.fz=1.25},hojas(){if(BQ)BQ.v=1.9},efecto(k,a){Object.hasOwn(EFE,k)&&EFE[k](a)},logro(i,k,n){i===me&&logra(String(k),+n||0)},aviso(i,o,n){letrero(+i,+o,+n)},cerrado(i,o){conCandado(+i,+o)},falta(i,c,n){i===me&&noAlcanza(+c,+n)},punto(h,i,s){i===me&&HO[h]&&popUp(HO[h],String(s))},mio(i,s){i===me&&popUp(WHO[i],String(s))},ya(){inp.goal=null;inp.giro=0;inp.tap=0;inp.hold=false}};
function ev(k,...a){if(AUTO){if(k=='baraja')EV.baraja(...a);return}evs.push([++evId,k,...a]);if(evs.length>16)evs.shift();EV[k](...a)}
const pop=(w,s)=>ev('pop',w.id,s),say=(k,i)=>ev('sfx',k,i);
/* corrutinas sobre el reloj del juego: si la pantalla se apaga, la partida espera */
let jobs=[];
const anim=(d,f)=>new Promise(r=>jobs.push({t:0,d,f,r})),wait=d=>anim(d);
function runJobs(dt){for(const j of jobs.slice()){j.t+=dt;const u=Math.min(1,j.t/j.d);j.f&&j.f(u,dt);if(u>=1){const k=jobs.indexOf(j);if(k>=0){jobs.splice(k,1);j.r()}}}}
let msgS='',bigS=['',''];
const msg=s=>{msgS=s||'';$('msg').hidden=!s||!$('card').hidden;$('msg').textContent=msgS};
const big=(s,c='')=>{bigS=[s===''||s==null?'':String(s),c];const n=$('num');if(bigS[0])n.textContent=bigS[0];n.className=bigS[0]?'v':'';n.style.color=/^#[0-9a-f]{6}$/.test(c)?c:'';n.style.webkitTextStrokeColor=c?'#fff':''};
/* textos que flotan sobre los personajes */
const pops=[];function popUp(w,s){const e=document.createElement('div');e.className='pop';e.textContent=s;document.body.append(e);pops.push({w,e,t:0})}
const pv=V(0,0,0);function runPops(dt){for(let i=pops.length-1;i>=0;i--){const p=pops[i];p.t+=dt;if(p.t>1.5){p.e.remove();pops.splice(i,1);continue}p.w.g.getWorldPosition(pv);pv.y+=(p.w.alto??2.6)+p.t*.5;pv.project(cam);p.e.style.transform=`translate(${(pv.x+1)/2*innerWidth}px,${(1-pv.y)/2*innerHeight}px) translate(-50%,-50%) scale(${Math.min(1,p.t*6)})`;p.e.style.opacity=pv.z>1?0:Math.min(1,(1.5-p.t)*3)}}

/* letrero grande: alguien compró un farol. Lo ven todos los teléfonos */
let avT=0;function letrero(i,o,n){const w=WHO[i],f=WHO[o],e=$('av');if(!w)return;e.style.setProperty('--k',w.k);e.className='';e.innerHTML=`${cara(i)}<span><b>${i===me?'¡Compraste':`¡${w.n} compró`} ${f?o===me?'tu farol!':`el farol de ${f.n}!`:'un farol!'}</b><small>${i===me?'Ya tienes':`${w.n} ya tiene`} ${n} ${n==1?'farol':'faroles'}.${f?o===me?' Recibes 5 monedas.':` ${f.n} recibe 5 monedas.`:''}</small></span>`;e.hidden=false;e.style.animation='none';e.offsetWidth;e.style.animation='';clearTimeout(avT);avT=setTimeout(()=>e.hidden=true,3400)}

/* aviso pequeño: no alcanzan las monedas */
function noAlcanza(c,n){const e=$('av');e.className='ch';e.style.setProperty('--k','#4a3585');e.innerHTML=`<i class="mon"></i><span><b>No te alcanza para este farol</b><small>Cuesta ${c} y tienes ${n}. Te ${c-n==1?'falta 1 moneda':`faltan ${c-n} monedas`}.</small></span>`;e.hidden=false;e.style.animation='none';e.offsetWidth;e.style.animation='';clearTimeout(avT);avT=setTimeout(()=>e.hidden=true,2600);sfx('no')}

/* el farol tiene candado. Lo ven todos, y cada quien lee lo que le toca */
function conCandado(i,o){const w=WHO[i],f=WHO[o],e=$('av');if(!w||!f)return;e.style.setProperty('--k',f.k);e.className='ch';e.innerHTML=`${dib('candado')}<span><b>${o===me?'¡Tu candado funcionó!':`El farol de ${f.n} tiene candado`}</b><small>${o===me?`${w.n} no pudo comprarte el farol.`:i===me?`No puedes comprarlo hasta que ${f.n} vuelva a tirar.`:`${w.n} no puede comprarlo.`}</small></span>`;e.hidden=false;e.style.animation='none';e.offsetWidth;e.style.animation='';clearTimeout(avT);avT=setTimeout(()=>e.hidden=true,2600);sfx(o===me?'lamp':'no')}

/* ---------- sonido hecho con código ---------- */
let ac=null,bus,mute=false;
/* iPhone: la música va en un <audio> normal (ahí Web Audio se iba y volvía solo, y se callaba en modo silencio). Los efectos siguen en Web Audio */
let prueba=null,sinEfectos=false;
const IOS=/[?&]prueba/.test(location.search)||/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
let disco=null,sinDisco=!IOS;
/* registro para revisar el sonido en un teléfono real: se abre agregando ?sonido al enlace */
const DIAG=/[?&]sonido/.test(location.search),cortes=[],dia=[],dt0=performance.now();let diaE=null;
function apunta(t){if(!DIAG)return;dia.push(((performance.now()-dt0)/1000).toFixed(1)+' s  '+t);if(dia.length>16)dia.shift();if(!diaE){diaE=document.createElement('pre');diaE.style.cssText='position:fixed;left:6px;bottom:6px;z-index:99;margin:0;padding:6px 8px;background:#000c;color:#9f9;font:11px/1.3 monospace;pointer-events:none;white-space:pre-wrap;max-width:80vw;border-radius:8px';document.body.append(diaE)}diaE.textContent='v3 · cortes: '+cortes.length+(cortes.length?' → '+cortes.slice(-6).join(', '):'')+'\n'+dia.join('\n')}
/* anota cuándo el teléfono le quita el sonido al juego y cuánto tarda en devolverlo */
let corteT=0;function corte(si){const n=performance.now();if(si&&!corteT)corteT=n;else if(!si&&corteT){cortes.push(((corteT-dt0)/1000).toFixed(0)+' s ('+((n-corteT)/1000).toFixed(1)+')');corteT=0}}
const gira=()=>{if(disco&&!sinDisco&&suena&&disco.paused&&!document.hidden)disco.play().catch(e=>apunta('música no arranca: '+e.name))};
const despierta=()=>{if(document.hidden)return;if(ac&&ac.state!='running')ac.resume().catch(()=>{});gira()};
function calla(){if(ac&&ac.state=='running')ac.suspend().catch(()=>{});if(disco)disco.pause()}
function enciende(){if(!ac){try{
 /* 'playback': suena aunque el iPhone tenga puesto el modo silencio */
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}apunta('sesión: '+(navigator.audioSession?navigator.audioSession.type:'no disponible'));
 /* más margen que 'interactive': así el audio no se corta cuando el teléfono está dibujando mucho */ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'balanced'});bus=ac.createGain();bus.gain.value=mute?0:.5;bus.connect(ac.destination);if(navigator.audioSession)try{navigator.audioSession.onstatechange=()=>apunta('sesión: '+navigator.audioSession.state)}catch(e){}ac.onstatechange=()=>{if(ac.state=='interrupted')corte(1);else if(ac.state=='running')corte(0);apunta('efectos: '+ac.state);setTimeout(despierta,60)};
 if(!sinDisco){disco=new Audio();disco.loop=true;disco.muted=mute;disco.setAttribute('playsinline','');disco.onerror=()=>{apunta('música: error');sinDisco=true;suena=''};for(const k of['playing','pause','waiting','stalled'])disco.addEventListener(k,()=>apunta('música: '+k));pon_disco(cur?'mini':'mapa')}
 setInterval(vigila,1000)}catch(e){}}despierta()}
/* si el audio dice que suena pero su reloj no avanza, se reinicia */
let relojA=-1,relojD=-1;function vigila(){if(document.hidden||!ac){relojA=relojD=-1;return}
 if(ac.state=='running'){if(ac.currentTime==relojA){apunta('efectos congelados: se reinician');ac.suspend().then(()=>ac.resume()).catch(()=>{})}relojA=ac.currentTime}else{relojA=-1;despierta()}
 if(disco&&!sinDisco){if(!disco.paused&&disco.readyState>2&&disco.currentTime==relojD){apunta('música congelada: se reinicia');disco.pause()}relojD=disco.paused?-1:disco.currentTime;gira()}}
for(const k of['pointerdown','pointerup','touchend'])addEventListener(k,enciende,true);
/* al minimizar o cambiar de app, silencio; al volver, sigue */
document.addEventListener('visibilitychange',()=>{apunta(document.hidden?'— oculto —':'— visible —');if(document.hidden)calla();else setTimeout(despierta,120)});addEventListener('pagehide',calla);addEventListener('pageshow',()=>setTimeout(despierta,120));
function note(f,d=.15,type='triangle',v=.3,at=0,to){if(!ac||TURBO>1||sinEfectos||document.hidden)return;const s=Math.max(ac.currentTime,at||0),o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(bus);o.start(s);o.stop(s+d+.02)}
function sfx(k){if(!ac||document.hidden)return;const n=ac.currentTime,q=(a,d,ty,v,g=.07)=>a.forEach((f,i)=>note(f,d,ty,v,n+i*g));
 ({carga:()=>q([392,523,659],.2,'sine',.2,.09),no:()=>q([330,262],.16,'triangle',.28,.1),tap:()=>note(620,.07,'sine',.25),hop:()=>note(300,.13,'sine',.28,n,560),coin:()=>q([988,1319],.16,'square',.09),lose:()=>q([392,311],.2,'triangle',.3,.11),spin:()=>{for(let i=0;i<12;i++)note(500+i*28,.05,'square',.05,n+i*i*.009)},lamp:()=>q([523,659,784,1047],.28,'triangle',.28),win:()=>q([523,659,784,1047,784,1047,1319],.24,'triangle',.3,.1),out:()=>note(420,.45,'sawtooth',.13,n,70),tick:()=>note(700,.08,'square',.1),go:()=>note(1100,.28,'square',.12),boom:()=>note(95,.7,'sine',.7,n,38),n0:()=>note(523,.35,'triangle',.4),n1:()=>note(659,.35,'triangle',.4),n2:()=>note(784,.35,'triangle',.4),n3:()=>note(988,.35,'triangle',.4),tubo:()=>{note(220,1.7,'sine',.2,n,880);note(110,1.7,'triangle',.12,n,440)},zas:()=>{for(let i=0;i<7;i++)note(900-i*90,.05,'sawtooth',.12,n+i*.05,120)},jala:()=>{note(70,1.5,'sawtooth',.11,n,190);note(300,1.4,'sine',.07,n,900)},sopla:()=>{note(190,1.5,'sawtooth',.12,n,55);note(800,1.3,'sine',.08,n,220)},snore:()=>note(85,.6,'sawtooth',.08,n,120)})[k]?.()}
/* melodía propia en bucle, tipo marimba */
const MEL=[9,0,7,0,5,7,0,2, 4,0,5,0,7,0,0,0, 9,0,12,0,9,7,0,5, 7,0,4,0,5,0,0,0, 10,0,9,0,7,9,0,5, 4,0,2,0,4,5,0,0, 7,7,0,5,4,0,2,0, 5,0,9,0,5,0,0,0],BAS=[5,0,2,10,10,0,0,5];
/* La vuelta completa se calcula una sola vez y el audio la repite por su cuenta: no depende de los cuadros del juego */
const pistas={};let suena='',fuente=null;
function pista(st,sr){const L=Math.round(64*st*sr),o=new Float32Array(L),n=(at,f,d,v,on)=>{const s0=Math.round(at*sr),l=Math.round((d+.02)*sr);for(let i=0;i<l;i++){const q=i/sr,e=q<.008?q/.008*v:q<d?v*Math.pow(.0008/v,(q-.008)/(d-.008)):.0008*(1-(q-d)/.02),p=f*q%1;o[(s0+i)%L]+=e*(on==1?Math.sin(p*2*PI):on==2?(p<.5?1:-1):1-4*Math.abs((p+.25)%1-.5))}};
 for(let i=0;i<64;i++){const m=MEL[i],k=BAS[i>>3],a=i*st;if(m)n(a,261.6*2**(m/12),.24,.11,0);if(i%4==0)n(a,65.4*2**(k/12)*(i%8?1.5:1),.3,.22,1);if(i%4==2)n(a,2400,.03,.012,2)}
 /* fondo suave que nunca se calla: antes la melodía dejaba huecos de medio segundo en silencio */
 const C=8*st,F=Math.min(.35,C/4);for(let k=0;k<8;k++){const r=BAS[k],ter=r==2?3:4;for(const[h,v]of[[0,.034],[ter,.026],[7,.026],[12,.016]]){const f=130.8*2**((r+h)/12),l=Math.round((C+F)*sr),s0=Math.round(k*C*sr);for(let i=0;i<l;i++){const q=i/sr,e=Math.min(1,q/F,(C+F-q)/F);o[(s0+i)%L]+=v*e*Math.sin(f*q*2*PI)*(1+.18*Math.sin(q*5))}}}return o}
/* la vuelta como archivo de sonido, repetida muchas veces seguidas para que casi nunca llegue al corte del final */
const discos={};function graba(k){if(discos[k])return discos[k];const sr=22050,o=pista(k=='mini'?.155:.19,sr),N=k=='mini'?9:20,d=new Int16Array(o.length),h=new DataView(new ArrayBuffer(44)),t=(p,x)=>[...x].forEach((c,i)=>h.setUint8(p+i,c.charCodeAt(0))),B=d.length*2*N;for(let i=0;i<d.length;i++)d[i]=Math.max(-1,Math.min(1,o[i]*.5))*32767;
 t(0,'RIFF');h.setUint32(4,36+B,true);t(8,'WAVEfmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,1,true);h.setUint32(24,sr,true);h.setUint32(28,sr*2,true);h.setUint16(32,2,true);h.setUint16(34,16,true);t(36,'data');h.setUint32(40,B,true);return discos[k]=URL.createObjectURL(new Blob([h,...Array(N).fill(d)],{type:'audio/wav'}))}
function pon_disco(k){suena=k;relojD=-1;disco.src=graba(k);gira()}
if(IOS)setTimeout(()=>{graba('mapa');setTimeout(()=>graba('mini'),600)},900);
function music(){if(!ac||TURBO>1)return;const k=cur?'mini':'mapa';if(suena==k)return;if(!sinDisco){if(!document.hidden)pon_disco(k);return}if(ac.state!='running')return;suena=k;const g=ac.createGain(),f=ac.createBufferSource(),n=ac.currentTime;if(!pistas[k]){const o=pista(k=='mini'?.155:.19,ac.sampleRate);(pistas[k]=ac.createBuffer(1,o.length,ac.sampleRate)).getChannelData(0).set(o)}f.buffer=pistas[k];f.loop=true;f.connect(g).connect(bus);g.gain.setValueAtTime(.0001,n);g.gain.linearRampToValueAtTime(1,n+.25);f.start();
 if(fuente){const[a,b]=fuente;b.gain.cancelScheduledValues(n);b.gain.setValueAtTime(1,n);b.gain.linearRampToValueAtTime(0,n+.25);a.stop(n+.3)}fuente=[f,g]}
$('snd').onclick=()=>{mute=!mute;$('snd').textContent='Sonido: '+(mute?'no':'sí');if(ac)bus.gain.value=mute?0:.5;if(disco)disco.muted=mute};

/* ---------- marcador ---------- */
const ITEMS={doble:{n:'Doble perinola',i:'✌️',p:5,d:'Giras dos veces y sumas.'},magica:{n:'Perinola mágica',i:'🎯',p:8,d:'Eliges tu número del 1 al 6.'},iman:{n:'Imán',i:'🧲',p:7,d:'Quitas 5 monedas al rival más rico.'},candado:{n:'Candado',i:'🔒',p:6,d:'Nadie te quita faroles hasta tu próximo turno.'}};
let hudS='';function hud(){const m=cur;if(m&&host)WHO.forEach((w,i)=>w.lb=String(m.label(w,i)));
 const h=WHO.map((w,i)=>`<div class="p${i==me?' yo':''}${m&&w.dead?' out':''}${!m&&inBoard&&view=='turno'&&i==foc?' on':''}" style="--k:${w.k}"><div class="pa">${cara(i)}<div class="nu">${m?`<span class="lb">${esc(w.lb)}</span>`:`<span${w.coins>99?' class="tr"':''}><i></i>${w.coins}</span><span><i class="f"></i>${w.lamps}</span>`}</div></div><b>${w.n}</b><small>${esc(usuario(i))}</small>${m?'':`<div class="it">${w.items.map(k=>dib(k)).join('')}${w.lock?dib('candado','ac'):''}</div>`}</div>`).join('');if(h!=hudS){hudS=h;$('pl').innerHTML=h}}
function delta(w,n){if(!w||!n)return;hud();const e=document.createElement('em');e.textContent=(n>0?'+':'−')+Math.abs(n);if(n<0)e.className='m';$('pl').children[w.id]?.append(e);setTimeout(()=>e.remove(),1700);popUp(w,e.textContent);if(w.id==me||w.id==foc)sfx(n>0?'coin':'lose')}
function coins(w,n){const o=w.coins;w.coins=Math.max(0,w.coins+n);n=w.coins-o;if(n)ev('delta',w.id,n);hud();return n}

/* ---------- cámara ---------- */
const C={y:0,p:0,d:1,t:V(0,0,0)},W={y:.6,p:.5,d:1,t:V(0,0,0)};let base=30;
/* ángulo de cámara por casilla: salió de medir cuál deja a la vista la propia y las siguientes, sin nada enfrente */
const yaw=()=>{const y=MAPAS[MAPA].ang[WHO[foc].at]*PI/12;return C.y+Math.atan2(Math.sin(y-C.y),Math.cos(y-C.y))};
function frame(){const a=innerWidth/innerHeight,tall=a<1,f={
 mapa:tall?[1,1.1,92,V(3.5,-1,0)]:[.9,1.1,Math.max(56,66/Math.min(1.5,a)),V(1.5,0,0)],
 turno:tall?[yaw(),.84,16.5,V(0,1.1,0)]:[yaw(),.66,12.5,V(0,.9,0)],
 centro:tall?[0,.3,27,V(0,4.4,0)]:[0,.2,19,V(0,4,0)],
 viaje:tall?[C.y,.5,36,V(0,1,0)]:[C.y,.42,27,V(0,1,0)],
 gente:tall?[0,.27,Math.min(21,9/a),V(0,1.1,0)]:[0,.13,11,V(0,1.1,0)],
 final:tall?[0,.2,Math.min(24,10.4/a),V(0,1.55,0)]:[0,.13,13,V(0,1.5,0)],
 perfil:tall?[0,.16,12.2,V(0,1.28,0)]:[0,.14,6.6,V(0,1.28,0)],
 mini:tall?[0,.78,Math.min(34,15/a),V(0,.2,0)]:[0,.68,18,V(0,0,0)],
 techo:tall?[0,1.02,Math.min(35,15.4/a),V(0,.2,-.2)]:[0,.98,18.5,V(0,0,-.3)],
 puente:tall?[0,1.02,Math.min(35,15.4/a),V(0,.2,-.2)]:[0,1,22.5,V(0,0,.5)],
 ritmo:tall?[0,.14,Math.min(32,12.6/a),V(0,2,0)]:[0,.08,16.5,V(0,2.15,0)],
 linea:tall?[0,.14,Math.min(32,12.6/a),V(0,2,0)]:[0,.1,14,V(0,1.9,0)],
 alto:tall?[0,.1,Math.min(38,14.6/a),V(0,2.9,0)]:[0,.08,19,V(0,3.1,0)],
 cara:tall?[0,.5,Math.min(34,15/a),V(0,1,-2)]:[0,.4,19,V(0,1.3,-2)]}[view];
 [W.y,W.p,W.d]=f;W.t.copy(f[3]);base=W.d;size()}
const snap=()=>{C.y=W.y;C.p=W.p;C.d=W.d;C.t.copy(W.t)};
function look(v,cut){const b=v=='mapa'||v=='turno'||v=='viaje'||v=='centro';view=v;document.body.classList.toggle('fin',v=='final');world.visible=b;arena.visible=!b;light(0,0,b?24:9);frame();if(cut||calm)snap()}
/* calidad automática: si el teléfono va lento, baja la resolución y luego las sombras */
let q=0;const QR=[2,1.5,1.15,1];
let pag='casa';function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(AUTO?.25:Math.min(devicePixelRatio||1,QR[Math.min(q,3)]));R.setSize(w,h,false);cam.aspect=w/h;const o=w<h?h*(view=='mapa'?.025:view=='final'?.2:view=='gente'?(inBoard===null?(pag=='casa'?(h<600?-.01:.02):.3):.16):.07):h*.05;cam.setViewOffset(w,h,view=='final'&&w>=h?w*.25:view=='perfil'&&w>=h?w*.31:0,view=='perfil'?(w<h?h*.27:0):o,w,h);cam.updateProjectionMatrix()}
addEventListener('resize',frame);

/* ---------- dedos ---------- */
const pt=new Map(),ray=new T.Raycaster(),pl=new T.Plane(V(0,1,0),0),inp={goal:null,tap:0,taps:0,hold:false,ans:'',giro:0};let pin=0,gx=0,gy=0,gh=null;
/* vueltas del dedo: suma cuánto cambia de dirección, sin importar dónde dibuje el círculo */
const vuelta=e=>{const x=e.clientX-gx,y=e.clientY-gy;if(Math.hypot(x,y)<7)return;const h=Math.atan2(y,x);if(gh!=null){const d=Math.atan2(Math.sin(h-gh),Math.cos(h-gh));if(Math.abs(d)<1.5)inp.giro+=d}gh=h;gx=e.clientX;gy=e.clientY};
const aim=e=>{ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);const v=V(0,0,0);if(ray.ray.intersectPlane(pl,v))inp.goal=v};
$('c').onpointerdown=e=>{try{$('c').setPointerCapture(e.pointerId)}catch(_){}pt.set(e.pointerId,[e.clientX,e.clientY]);pin=0;if(cur){inp.tap++;inp.taps++;inp.hold=true;gh=null;gx=e.clientX;gy=e.clientY;aim(e)}};
$('c').onpointermove=e=>{const o=pt.get(e.pointerId);if(!o)return;if(cur){aim(e);vuelta(e);return}if(!inBoard)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];pt.set(e.pointerId,[e.clientX,e.clientY]);
 if(pt.size==1){W.y-=dx*.007;W.p=Math.min(1.35,Math.max(.12,W.p+dy*.005));C.y=W.y;C.p=W.p}else{const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pin)W.d=Math.min(base*1.6,Math.max(base*.5,W.d*pin/d));pin=d}};
$('c').onpointerup=$('c').onpointercancel=e=>{pt.delete(e.pointerId);pin=0;if(!pt.size)inp.hold=false};
document.addEventListener('contextmenu',e=>e.preventDefault());

/* IN[i]: los dedos de cada jugador; el propio usa inp, los de otros llegan por la red */
const IN=[0,1,2,3].map(()=>({goal:null,tap:0,hold:false,ans:''}));const dedo=i=>HUM[i]===self?inp:IN[i];

/* ---------- movimiento compartido ---------- */
const ang=d=>Math.atan2(Math.sin(d),Math.cos(d)),face2=(w,r,k)=>w.g.rotation.y+=ang(r-w.g.rotation.y)*Math.min(1,k);
function go(w,a,sp,dt){const p=w.g.position,x=a.x-p.x,z=a.z-p.z,l=Math.hypot(x,z);w.mv=0;if(l<.1)return;const s=Math.min(l,sp*dt);p.x+=x/l*s;p.z+=z/l*s;w.mv=1;face2(w,Math.atan2(x,z),dt*12)}
function apart(m){WHO.forEach((w,i)=>{for(let j=i+1;j<4;j++){const o=WHO[j];if(w.dead||o.dead)continue;const x=o.g.position.x-w.g.position.x,z=o.g.position.z-w.g.position.z,l=Math.hypot(x,z)||.01;if(l<m){const s=(m-l)/2;w.g.position.x-=x/l*s;w.g.position.z-=z/l*s;o.g.position.x+=x/l*s;o.g.position.z+=z/l*s}}})}
function rimClamp(p,r){const l=Math.hypot(p.x,p.z);if(l>r){p.x*=r/l;p.z*=r/l}}
function pose(w,i,dt){w.run+=((w.mv?1:0)-w.run)*Math.min(1,dt*10);const r=w.run,s=t*(r>.1?13:2.6)+i*1.7,b=Math.sin(s),up=w.up||0;w.feet.forEach((f,j)=>{const q=j?-1:1;f.position.z=.03+r*b*.26*q;f.position.y=.12+r*Math.max(0,Math.cos(s)*q)*.17});
 w.hands.forEach((h,j)=>{h.rotation.x=r*b*.9*(j?-1:1);const a=Math.min(1,up),o=w.win>0?Math.sin(t*11+j*1.5)*.16:0;h.rotation.z=h.e*(a*(1.62+o)+(r>.1?0:.06+b*.06));h.position.set(h.e*(.27+a*.1),.76+a*.06,.02+a*.2);h.scale.setScalar(1+a*.5)});w.he.position.y=1.38+(r>.1?0:b*.02);w.he.rotation.z=r>.1?0:Math.sin(t*1.3+i)*.05;w.up=Math.max(0,up-dt*2);
 if(w.win>0){w.win-=dt;w.up=1;w.in_.position.y=Math.abs(Math.sin(t*8))*.6}else if(!w.jy)w.in_.position.y=0;
 w.blink-=dt;const m=w.paint[w.blink<.13?1:0];if(w.f.material.map!=m)w.f.material.map=m;if(w.blink<0)w.blink=2+Math.random()*3;w.vive&&w.vive(w,dt);if(w.puesto)for(const g of w.puesto)g.mueve&&g.mueve(w,dt);mueveEstela(w,dt)}

/* confeti */
const conf=new T.InstancedMesh(new T.PlaneGeometry(.16,.24),new T.MeshBasicMaterial({side:T.DoubleSide}),110),cd=[],co=new T.Object3D();{for(let i=0;i<110;i++){cd.push([(rnd()-.5)*11,rnd()*9,(rnd()-.5)*8,1+rnd()*1.6,rnd()*6]);conf.setColorAt(i,new T.Color(cols[i%5]))}conf.visible=false;conf.frustumCulled=false;arena.add(conf)}
function runConf(dt){if(!conf.visible)return;cd.forEach((c,i)=>{c[1]-=c[3]*dt;if(c[1]<0)c[1]=9;co.position.set(c[0]+Math.sin(t+c[4])*.4,c[1],c[2]);co.rotation.set(t*2+c[4],t*3+c[4],0);co.updateMatrix();conf.setMatrixAt(i,co.matrix)});conf.instanceMatrix.needsUpdate=true}
