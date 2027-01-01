/* ================= tablero y partida ================= */
const LOG=AUTO?(window.LOG=[]):null,LAMPS=Object.keys(lampOf).map(Number);
const grey=new T.Color('#8c7fae');
function paintLamp(i){const L=lampOf[i],on=L.own>=0;caraFarol(i);L.m.material.color.copy(on?new T.Color(WHO[L.own].k).lerp(new T.Color('#fff'),.25):grey);L.g.visible=on;if(on){L.g.geometry.attributes.color.setXYZ(0,...new T.Color(WHO[L.own].k).toArray());L.g.geometry.attributes.color.needsUpdate=true}}
const cuentaFaroles=()=>WHO.forEach(w=>w.lamps=LAMPS.filter(k=>lampOf[k].own==w.id).length);
function own(i,o){lampOf[i].own=o;cuentaFaroles();paintLamp(i);hud()}
const best=()=>[...WHO].sort((a,b)=>b.lamps-a.lamps||b.coins-a.coins);

/* ---------- preguntas con tiempo límite ----------
   Viajan como tipo y números; cada teléfono arma su propio texto. */
/* 1 contra 3: quién va con quién */
const vsSolo=()=>{const u=WHO.find(w=>!w.te)||WHO[0],l=WHO.filter(w=>w!=u),yo=WHO[me];return`<p class="eq" style="--k:${COLT[yo==u?0:1]}">${yo==u?cara(me):l.map(w=>cara(w.id)).join('')}<b>${yo==u?'¡Vas contra los otros tres!':`Tú, ${listaN(l.filter(w=>w!=yo))} contra ${u.n}`}</b></p>`};
/* premios: quien va solo arriesga más, así que gana más */
const premios=m=>WHO.map(w=>m.solo?(w.place?4:w.te?8:14):PRIZE[w.place]);
const nom=w=>w.n+(w.id==me?' (tú)':'');
const ASKS={
 como:()=>({h:'Cómo se gana',b:'<ol><li>Jueguen un minijuego para ganar monedas.</li><li>Por turnos, giren la perinola y avancen. El mejor del minijuego tira primero.</li><li>Paguen para encender faroles de su color.</li></ol><p>Quien tenga más faroles al final gana. '+MAPAS[MAPA].tip+'</p>',o:[{t:'¡A jugar!',v:1,g:1}]}),
 regla:p=>{const m=MINIS[p[0]],x=TXT[p[0]];return m&&{h:x.n,b:`<p>${x.r}</p><p>${x.c}</p>${m.team&&m!=MINIS.find(q=>q.k=='cuerda')&&cur==m&&me>=0?`<p class="eq" style="--k:${COLT[WHO[me].te|0]}">${cara(me)}${cara(par(WHO[me]).id)}<b>Equipo ${NOMT[WHO[me].te|0]}: tú y ${par(WHO[me]).n}</b></p>`:''}${m.solo&&cur==m&&me>=0?vsSolo():''}${m.map?`<p><small>Solo en ${MAPAS[m.map].n}</small></p>`:''}`,o:[{t:'¡Listo!',v:1,g:1}]}},
 puestos:p=>({h:'Resultado',b:`<table>${[...WHO].sort((a,b)=>p[a.id]-p[b.id]).map(w=>`<tr class="${w.id==me?'yo':''}"><td>${+p[w.id]+1}.º</td><td>${nom(w)}</td><td>+${p[4+w.id]??PRIZE[p[w.id]]} monedas</td></tr>`).join('')}</table>`,o:[{t:'Al festival',v:1,g:1}]}),
 tirar:(p,w)=>({bar:1,m:p[1]?`¡Tu turno! Hay un farol a ${+p[1]} ${p[1]==1?'casilla':'casillas'}.`:'¡Tu turno! Gira la perinola.',o:[...(p[0]?[]:w.items.map(k=>({t:`${dib(k,'ch')}<span>${ITEMS[k].n}<small>${ITEMS[k].d}</small></span>`,v:k,c:'conob'}))),{t:'💃 Lucirse',v:'g'},{t:'Girar la perinola',v:0,g:1}]}),
 numero:()=>({bar:1,m:'Elige tu número.',o:[1,2,3,4,5,6].map(n=>({t:n,v:n,g:1}))}),
 farol:(p,w)=>{const o=WHO[lampOf[w.at]?.own];return{h:o?`Farol de ${o.n}`:'Farol apagado',b:`${o?cara(o.id,'gr'):''}<p>${o?`Cuesta 15 monedas ponerlo de tu color. ${o.n} recibe 5.`:'Cuesta 10 monedas ponerlo de tu color.'} Tienes ${w.coins}.</p>`,o:[{t:o?'Comprárselo':'Comprarlo',v:1,g:1},{t:'Seguir',v:0}]}},
 tienda:(p,w)=>({cls:'ti',h:{taller:'El puesto de Jack',mapo:'El puesto de Mapo',feria:'El puesto de Confeti',cueva:'El puesto de Luma',termas:'El puesto de Yuzu'}[MAPA]||'Puesto del festival',b:`<div class="bol"><span class="din"><i></i>${w.coins} monedas</span><span class="bo">Tu bolsa ${[0,1].map(i=>w.items[i]?`<s>${dib(w.items[i])}</s>`:'<s></s>').join('')}</span></div>`,list:1,o:[...Object.keys(ITEMS).map(k=>{const x=ITEMS[k],f=x.p-w.coins;return{t:`${dib(k)}<strong>${x.n}</strong><small>${x.d}</small><span class="pr">${f>0?`${f==1?'Falta':'Faltan'} ${f}`:`<i></i>${x.p}`}</span>`,v:k,dis:f>0,c:'art a-'+k}}),{t:'No comprar nada',v:0,c:'nada'}]}),
 sigues:()=>({h:'¿Sigues ahí?',b:'<p>La partida te está esperando.</p>',o:[{t:'Aquí estoy',v:1,g:1}]}),
 final:()=>{const o=best(),pl=w=>WHO.filter(x=>x.lamps>w.lamps||(x.lamps==w.lamps&&x.coins>w.coins)).length,win=WHO.filter(w=>!pl(w));return{h:win.some(w=>w.id==me)?'¡Ganaste el festival!':`Ganó ${win.map(w=>w.n).join(' y ')}`,b:`<table>${o.map(w=>`<tr class="${w.id==me?'yo':''}"><td>${pl(w)+1}.º ${nom(w)}</td><td>${w.lamps} ${w.lamps==1?'farol':'faroles'} · ${w.coins} monedas</td></tr>`).join('')}</table>${resumen()}`,o:[{t:'Continuar',v:1,g:1}]}}};
let PQ=[null,null,null,null],qid=1;
function pide(i,k,p=[],secs=12){if(bot(i))return wait(.1).then(()=>({to:true}));return new Promise(r=>{PQ[i]={id:++qid,k,p,l:secs,r}})}
function responde(i,id,v){const q=PQ[i];if(!q||q.id!=id)return;const o=ASKS[q.k](q.p,WHO[i]).o.find(o=>o.v===v);if(!o||o.dis)return;PQ[i]=null;WHO[i].idle=0;q.r({v})}
function tickQ(dt){PQ.forEach((q,i)=>{if(!q)return;q.l-=dt;if(bot(i)||q.l<-(LAG[i]||0)){PQ[i]=null;q.r({to:true})}})}
/* para avisos: todos confirman o se acaba el tiempo; jugando a solas no hay prisa */
const pideTodos=(k,p,secs)=>Promise.all([wait(.1),...WHO.map((w,i)=>bot(i)?0:pide(i,k,p,online?secs:9999))]);

/* ---------- mover fichas ---------- */
const slot=[[0,0],[.45,.35],[-.45,.35],[0,-.5]];
function toBoard(v,cut=true){inBoard=true;WHO.forEach(w=>{world.add(w.g);w.g.scale.setScalar(.94);w.g.visible=true;w.busy=false;w.mv=0;w.in_.scale.set(1,1,1);rest(w,1)});look(v,cut);hud()}
function rest(w,k){const a=spots[w.at],b=spots[(w.at+1)%N],n=WHO.filter(o=>!o.busy&&o.at==w.at&&o.id<w.id).length,s=slot[n];pv.set(a.x+s[0],a.y+.08,a.z+s[1]);w.g.position.lerp(pv,k);if(!w.gira)face2(w,w.id==foc&&view=='turno'?C.y:Math.atan2(b.x-a.x,b.z-a.z),k==1?1:k*.8)}
async function hop(w,to,h=1.05,d=.33){const a=w.g.position.clone(),b=spots[to];w.busy=true;const r=Math.atan2(b.x-a.x,b.z-a.z);if(w.id==foc){say('hop');if(view=='turno')W.y=yaw()}
 await anim(d,(u,dt)=>{w.g.position.lerpVectors(a,b,u);w.g.position.y+=.08*u+Math.sin(u*PI)*h;face2(w,r,dt*12);const q=u<.12||u>.88?.82:1.08;w.in_.scale.set(2-q,q,2-q);w.up=Math.sin(u*PI)*.6});w.at=to;if(w.id==foc&&view=='turno')W.y=yaw();w.in_.scale.set(1,1,1)}
async function lucir(w){w.gira=true;ev('logro',w.id,'lucir');say('lamp');pop(w,pick(['¡Yeah!','¡Mírenme!','¡Olé!','♪ ♫']));const r=w.g.rotation.y;await anim(1.1,u=>{w.g.rotation.y=r+u*4*PI;w.up=1;w.jy=Math.abs(Math.sin(u*PI*2))*.9;w.in_.position.y=w.jy});w.jy=0;w.gira=false}

const price=i=>lampOf[i].own<0?10:15;
async function farol(w,land){const L=lampOf[w.at],o=L.own;if(o==w.id){if(land)msg(`Este farol ya es de ${w.n}.`);return}
 const c=price(w.at),foe=o>=0?WHO[o]:null;if(foe&&foe.lock){big('');msg('');ev('cerrado',w.id,o);LOG&&LOG.push(['cerrado',w.n]);await wait(2.3);return}
 if(w.coins<c){msg(`El farol cuesta ${c}. A ${w.n} le faltan ${c-w.coins}.`);if(!bot(w.id)){ev('falta',w.id,c,w.coins);await wait(1.9)}else if(land)await wait(.9);return}
 let yes;if(bot(w.id)){await wait(.5);yes=!foe||Math.random()<(best()[0]==foe||G.r>=ROUNDS-1?.9:.5)}else{msg(`${w.n} está frente a un farol…`);yes=(await pide(w.id,'farol',[],12)).v===1}
 if(!yes)return;
 coins(w,-c);if(foe)coins(foe,5);own(w.at,w.id);ev('logro',w.id,foe?'robo':'farol');w.win=.9;w.up=1;say('lamp');big('');msg('');ev('aviso',w.id,foe?o:-1,w.lamps);LOG&&LOG.push(['farol',w.n,foe?foe.n:'']);await wait(2.6)}
async function tienda(w){if(G.r>=ROUNDS||w.items.length>=2||w.coins<5)return;const ks=Object.keys(ITEMS);
 let k=0;if(bot(w.id)){const o=ks.filter(k=>ITEMS[k].p<=w.coins-(Math.random()<.35?0:10)&&!w.items.includes(k));if(o.length)k=pick(o)}
 else{msg(`${w.n} está viendo el puesto…`);k=(await pide(w.id,'tienda',[],15)).v}
 if(k){w.items.push(k);coins(w,-ITEMS[k].p);ev('logro',w.id,'tienda');pop(w,ITEMS[k].i);msg(`${w.n} compró: ${ITEMS[k].n}.`);LOG&&LOG.push(['compra',w.n,k]);await wait(.9)}}
async function casilla(w){const k=seq[w.at],n=w.n;w.up=1;if(oscura(w.at))await aOscuras(w);if(k=='g')return palo(w);if(k=='k'){coins(w,6);w.win=.8;msg(`¡${n} encontró un cristal! Gana 6 monedas.`);return}if(k=='y'){coins(w,2);msg(BOTE&&GEI[BOTE-1]==w.at?`¡${n} está sobre el géiser! Gana 2 monedas… y va a salir volando.`:`${n} se remoja los pies y gana 2 monedas.`);return}if(k=='p')return tubo(w);if(k=='h')return escondite(w);
 if(k=='m'){coins(w,3);msg(`${n} gana 3 monedas.`)}else if(k=='v'){const q=-coins(w,-2);if(MAPA=='mapo'){ponBote(BOTE+q+1);msg(`El viento se lleva ${q==1?'1 moneda':q+' monedas'} de ${n} al escondite.`)}else msg(`El viento le quita monedas a ${n}.`)}
 else if(k=='s'){const r=Math.random();if(r<.5||(w.items.length>=2&&r<.8)){coins(w,5);msg(`¡Sorpresa! ${n} gana 5 monedas.`)}else if(r<.8){const i=pick(Object.keys(ITEMS));w.items.push(i);hud();pop(w,ITEMS[i].i);say('coin');msg(`¡Sorpresa! Le regalan a ${n}: ${ITEMS[i].n}.`)}else{const rich=WHO.filter(o=>o!=w&&o.coins>0);rich.forEach(o=>coins(o,-1));coins(w,rich.length);msg(`¡Sorpresa! Cada rival le da una moneda a ${n}.`)}}}
/* al pasar por un farol o un puesto se puede parar a comprar */
async function avanza(w,n){for(let i=n;i>0;i--){await hop(w,(w.at+1)%N);big(i>1?i-1:'');const k=seq[w.at];if(k=='f')await farol(w,i==1);else if(k=='t')await tienda(w)}
 w.busy=false;if(seq[w.at]!='f'&&seq[w.at]!='t')await casilla(w)}
const d6=()=>1+Math.floor(Math.random()*6);
function usaIman(w){const r=WHO.filter(o=>o!=w).sort((a,b)=>b.coins-a.coins)[0],n=-coins(r,-5);coins(w,n);msg(`${w.n} usa el imán: ${n} monedas de ${r.n}.`)}
/* quien no responde dos turnos seguidos sale y lo reemplaza un bot */
async function ausente(w){w.idle=(w.idle||0)+1;if(w.idle<2){msg(`Se acabó el tiempo. La perinola gira sola.`);return}
 if(online){HUM[w.id]=null;w.idle=0;msg(`${w.n} se ausentó. Ahora juega un bot.`);hud();await wait(1.4)}else{await pide(w.id,'sigues',[],9999);w.idle=0}}
async function turno(i){const w=WHO[i];foc=i;w.lock=false;toBoard('turno');msg('');big(`Turno de ${w.n}`);await wait(1.1);big('');
 let n=0,dos=false;const usa=async k=>{w.items.splice(w.items.indexOf(k),1);pop(w,ITEMS[k].i);if(k=='doble'){dos=true;msg(`${w.n} girará dos veces.`)}if(k=='candado'){w.lock=true;say('lamp');msg(`${w.n} protege sus faroles.`)}if(k=='iman')usaIman(w);hud();await wait(1)};
 const cerca=()=>[1,2,3,4,5,6].find(d=>seq[(w.at+d)%N]=='f'&&lampOf[(w.at+d)%N].own!=i)||0;
 if(bot(i)){msg(`${w.n} va a girar…`);await wait(.6);if(Math.random()<.15)await lucir(w);if(w.items.length&&Math.random()<.7){const k=pick(w.items);if(k!='candado'||w.lamps){await usa(k);if(k=='magica')n=cerca()||6}}}
 else{let left=15,used=0;while(!bot(i)){msg(`${w.n} va a girar…`);const t0=t,r=await pide(i,'tirar',[used,cerca()],left);if(r.to){if(!bot(i))await ausente(w);break}if(r.v==='g'){await lucir(w);left=Math.max(4,left-(t-t0));continue}if(!r.v)break;
   used=1;await usa(r.v);if(r.v=='magica'){n=(await pide(i,'numero',[],10)).v||d6();break}left=Math.max(8,left-(t-t0))}}
 say('spin');giro=1;await wait(1.15);giro=0;
 const r=n?[n]:dos?[d6(),d6()]:[d6()],s=r.reduce((a,b)=>a+b);w.up=1;big(r.length>1?r.join(' + '):s);await wait(.8);big(s);await avanza(w,s);await wait(1.3)}
let giro=0;const verGiro=dt=>{top.visible=!!giro&&view=='turno';if(top.visible){gt+=dt;top.position.copy(WHO[foc].g.position).add(V(0,3.15,0));top.rotation.y+=dt*(26-gt*14);top.rotation.z=Math.sin(gt*9)*.18}else gt=0};let gt=0;

/* el abuelo se mueve: cambia el mapa y pasa algo más */
let barajando=0;function baraja(k){if(k.length!=N||/[^fmstv]/.test(k))return;const ix=seq.map((c,i)=>c=='f'?-1:i).filter(i=>i>=0);barajando=1;
 anim(1,u=>ix.forEach((i,n)=>{const v=Math.max(0,Math.min(1,u*2-n/ix.length));tiles[i].rotation.x=v*2*PI;tiles[i].position.y=spots[i].y-.05+Math.sin(v*PI)*.9;if(v>.5&&seq[i]!=k[i])setKind(i,k[i])})).then(()=>{ix.forEach(i=>{setKind(i,k[i]);tiles[i].rotation.x=0;tiles[i].position.y=spots[i].y-.05});barajando=0})}
async function abuelo(){toBoard('mapa');msg('¡El abuelo se está moviendo!');await wait(1);say('boom');ev('shake',1);await wait(.5);
 const ix=seq.map((k,i)=>k=='f'?-1:i).filter(i=>i>=0),ks=mezcla(ix.map(i=>seq[i])),nu=seq.slice();ix.forEach((i,n)=>nu[i]=ks[n]);ev('baraja',nu.join(''));await wait(1.1);
 msg('Las casillas cambiaron de lugar.');await wait(1.5);
 if(!G.evq.length)G.evq=mezcla([0,1,2]);const e=G.evq.pop(),b=best()[0];LOG&&LOG.push(['abuelo',e]);
 if(e==0){big('¡Achú!');say('boom');ev('shake',1.3);msg('El estornudo manda a todos a volar.');const free=mezcla(ix);await Promise.all(WHO.map((w,i)=>hop(w,free[i],7,1.5)));WHO.forEach(w=>w.busy=false);big('')}
 else if(e==1&&b.lamps){const i=pick(LAMPS.filter(i=>lampOf[i].own==b.id));msg(`El abuelo se rasca y apaga un farol de ${b.n}.`);ev('shake',1);say('out');own(i,-1)}
 else{msg('El abuelo sueña con monedas: 5 para cada quien.');WHO.forEach(w=>{coins(w,5);w.win=1})}
 await wait(2.4)}

/* ---------- la partida avanza por pasos; cada paso se guarda para poder retomarlo en otro teléfono ---------- */
const PH=['inicio','abuelo','mini','turno','fin'],IK=Object.keys(ITEMS);let G=null,CK=null;
const guarda=()=>CK=[G.r,G.ph,G.k,G.ord,G.bag,G.evq,ROUNDS,lvl,seq.join(''),LAMPS.map(i=>lampOf[i].own),WHO.map(w=>[w.at,w.coins,w.lock?1:0,w.idle||0,...w.items.map(k=>IK.indexOf(k))]),MAPK.indexOf(MAPA),BOTE,elencoS()];
function carga(c){if(c[13])elenco(c[13]);ponMapa(MAPK[c[11]|0]);ponBote(c[12]);G={r:+c[0],ph:+c[1],k:+c[2],ord:c[3].map(Number),bag:c[4].map(Number).filter(i=>MINIS[i]),evq:c[5].map(Number)};ROUNDS=+c[6];lvl=+c[7];String(c[8]).split('').forEach((k,i)=>i<N&&KIND[k]&&setKind(i,k));LAMPS.forEach((i,n)=>{const o=+c[9][n];lampOf[i].own=o>=0&&o<4?o:-1;paintLamp(i)});
 WHO.forEach((w,i)=>{const p=c[10][i];w.at=+p[0]%N;w.coins=+p[1];w.lock=!!p[2];w.idle=+p[3];w.items=p.slice(4).map(k=>IK[k]).filter(Boolean)});cuentaFaroles()}
const bolsas={};/* los minijuegos no se repiten hasta que salieron todos, aunque empiece otra partida */
const saca=(k,f)=>{const b=bolsas[k]||=[];if(!b.length)b.push(...mezcla(MINIS.map((m,i)=>f(m)?i:-1).filter(i=>i>=0)));return b.pop()};
/* los del mapa se reparten a lo largo de la partida: 2 en la corta, 3 en las demás */
const nuevaBolsa=()=>{const n=ROUNDS,x=n<7?2:3,b=[];for(let i=0;i<x;i++)b[n-1-Math.min(n-1,Math.floor((i+.15+Math.random()*.7)*n/x))]=saca(MAPA,m=>m.map==MAPA);for(let i=0;i<n;i++)b[i]??=saca('todos',m=>!m.map);return b};
const verRonda=r=>{const s=`Ronda ${r} de ${ROUNDS}${MAPA=='mapo'?` · Tesoro: ${BOTE}`:MAPA=='feria'?` · Piñata ${BOTE%3}/3`:''}`;if($('rd').textContent!=s)$('rd').textContent=s},ronda=()=>verRonda(Math.min(G.r,ROUNDS));
async function partida(ck){barajando=0;if(ck)carga(ck);else carga([1,0,0,[0,1,2,3],nuevaBolsa(),[],ROUNDS,lvl,SEQ0,LAMPS.map(()=>-1),MAPAS[MAPA].ini.map(a=>[a,10,0,0]),MAPK.indexOf(MAPA),MAPA=='mapo'?5:0]);
 cur=null;limpia();props();keys(null);stand.visible=conf.visible=false;giro=0;big('');msg('');hudS='';toBoard('mapa');
 for(;;){guarda();ronda();const ph=PH[G.ph];
  if(ph=='inicio'){await cargar(-1,3);await pideTodos('como',[],30);G.ph=1}
  else if(ph=='abuelo'){big(G.r==ROUNDS?'¡Última ronda!':`Ronda ${G.r}`);msg('');await wait(1.4);big('');if(G.r>2&&G.r%2)await EVENTO[MAPA]();if(MAPA=='mapo')ponBote(BOTE+3);if(MAPA=='termas'&&G.r<ROUNDS+1)await geiser();G.ph=2}
  else if(ph=='mini'){if(!G.bag.length)G.bag=nuevaBolsa();const k=G.bag.pop(),[ord,pr]=await runMini(MINIS[k]);G.ord=ord;G.k=0;G.ph=3;toBoard('mapa');msg('');await cargar(-2,2.2);msg('Premios del minijuego');WHO.forEach(w=>coins(w,pr[w.id]));await wait(1.6)}
  else if(ph=='turno'){await turno(G.ord[G.k]);if(++G.k>3){G.k=0;const b=best();look('mapa');msg(G.r>=ROUNDS?'¡Terminó la última ronda!':b[0].lamps==b[1].lamps?`Van empatados con ${b[0].lamps} faroles.`:`${b[0].n} va ganando con ${b[0].lamps} ${b[0].lamps==1?'farol':'faroles'}.`);await wait(2.4);G.ph=++G.r>ROUNDS?4:1}}
  else return final()}}
async function final(){G.r=ROUNDS;ronda();const o=best(),pl=w=>WHO.filter(x=>x.lamps>w.lamps||(x.lamps==w.lamps&&x.coins>w.coins)).length,win=WHO.filter(w=>!pl(w));WHO.forEach(w=>ev('logro',w.id,'final',pl(w)+1));LOG&&LOG.push(['final',o.map(w=>`${w.n} ${w.lamps}f ${w.coins}m`).join(', '),'t'+Math.round(t)]);
 inBoard=false;props();WHO.forEach(w=>{arena.add(w.g);w.g.scale.setScalar(1);w.mv=0;w.lock=false});o.forEach((w,i)=>{w.g.position.set(...[[0,1.13,-1.5],[-1.45,.03,1],[1.45,.03,1],[0,.03,1.9]][i]);w.g.rotation.y=0;w.win=i?0:9999});stand.visible=conf.visible=true;look('final',true);say('win');big(win.length>1?'¡Empate!':`¡Gana ${o[0].n}!`);msg('El festival quedó iluminado.');await wait(3);big('');
 await pideTodos('final',[],25);WHO.forEach(w=>w.win=0);conf.visible=false}
