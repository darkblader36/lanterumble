/* ================= niveles y retos del día =================
   Todo se gana jugando. La experiencia solo abre ropa: nadie juega con ventaja. */
/* en qué nivel se abre cada prenda; las que no aparecen son de todos desde el principio */
const NIV={mochila:2,flores:3,chispas:3,mono:4,tejido:5,casco:6,estrellas:7,sombrero:8,papel:9,visor:10,capa:11,farolito:12,alas:13,corona:14,gorra:15,corazones:16,burbujas:17,cascabel:18,buzo:19,mago:20,guitarra:21,hawaiano:22,flor:23,arcoiris:25};
/* logros: metas que se juntan entre todas las partidas; cada una regala algo que no se consigue de otra forma.
   [premio, qué se cuenta, meta, título, qué hay que hacer] */
const LOGROS=[['axolote','abuelo',3,'Amigo del abuelo','Termina 3 partidas en El lomo del abuelo'],['cuerda','taller',3,'Aprendiz de Jack','Termina 3 partidas en El taller de Jack'],['hongo','mapo',3,'Explorador del bosque','Termina 3 partidas en El bosque de Mapo'],['barco','feria',3,'Alma de la feria','Termina 3 partidas en La Feria de Papel'],['cristal','cueva',3,'Luz de la cueva','Termina 3 partidas en La Cueva de Cristal'],['patito','termas',3,'Chapuzón','Termina 3 partidas en Las Aguas Termales'],['antifaz','robo',10,'Guante de seda','Cómprales 10 faroles a tus rivales'],['luces','farol',50,'Farolero mayor','Enciende 50 faroles'],['globos','equipo',10,'Mejor en equipo','Gana 10 minijuegos en equipo'],['medalla','mini',25,'Campeón de minijuegos','Gana 25 minijuegos'],['oro','monedas',1000,'Bolsillos llenos','Gana 1000 monedas'],['cohete','gana',5,'Rey del festival','Gana 5 partidas'],['rehilete','retos',20,'Cumplidor','Cumple 20 retos del día'],['dragon','partida',30,'Leyenda del festival','Termina 30 partidas']];
const LG=Object.fromEntries(LOGROS.map(l=>[l[0],l])),CUENTAS=[...new Set(LOGROS.map(l=>l[1]))];
/* ¿ya se ganó esta prenda? x: experiencia · g: cuentas */
const abierta=(k,x,g)=>LG[k]?(g[LG[k][1]]||0)>=LG[k][2]:!NIV[k]||NIV[k]<=nivel(x).n;
const comoAbrir=k=>LG[k]?`${LG[k][4]} (llevas ${Math.min(PF.g[LG[k][1]]||0,LG[k][2])})`:`Llega al nivel ${NIV[k]}`;
const costo=n=>60+n*20;
function nivel(x){let n=1;while(x>=costo(n)&&n<99){x-=costo(n);n++}return{n,x,de:costo(n)}}
const soloMias=(r,x,g)=>r.split('.').filter(k=>abierta(k,x,g)).join('.'),tengo=k=>abierta(k,PF.x,PF.g);
let prenda='';
/* retos: [clave, meta, texto, experiencia] */
const RETOS=[['mini',3,'Gana 3 minijuegos',40],['equipo',1,'Gana un minijuego en equipo',35],['farol',4,'Enciende 4 faroles',35],['robo',1,'Cómprale un farol a un rival',35],['partida',2,'Termina 2 partidas',45],['podio',1,'Termina una partida en 1.º o 2.º lugar',40],['tienda',2,'Compra 2 objetos en el puesto',30],['monedas',50,'Gana 50 monedas',35],['lucir',2,'Lúcete 2 veces en tu turno',25],['abuelo',1,'Termina una partida en El lomo del abuelo',35],['taller',1,'Termina una partida en El taller de Jack',35],['mapo',1,'Termina una partida en El bosque de Mapo',35],['feria',1,'Termina una partida en La Feria de Papel',35],['cueva',1,'Termina una partida en La Cueva de Cristal',35],['termas',1,'Termina una partida en Las Aguas Termales',35]];
const fecha=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
/* los mismos tres para todos cada día: uno de minijuegos, uno de tablero y uno de partidas */
function delDia(f=fecha()){const[a,m,d]=f.split('-').map(Number),n=Math.round(Date.UTC(a,m-1,d)/864e5),de=(l,k)=>l[(n*k+(n>>2))%l.length];return[de([0,1,6,7],1),de([2,3,8],1),de([4,5,9,10,11,12,13,14],1)]}
function hoy(){const f=fecha();if(PF.d.f!=f)PF.d={f,p:[0,0,0],c:0};return delDia(f)}
const retosListos=()=>{const l=hoy();return l.filter((r,i)=>PF.d.p[i]>=RETOS[r][1]).length};
/* PARTE: lo ganado en la partida que se está jugando */
let PARTE=null;const nuevoParte=()=>PARTE=PARTE||{x0:PF.x,g:0,l:[],mini:0,n:[]};
function logra(k,n){if(AUTO||me<0||modo!='juego')return;const P=nuevoParte(),l=hoy(),sube=(c,v)=>l.forEach((r,i)=>{const[q,meta,txt,xp]=RETOS[r];if(q!=c||PF.d.p[i]>=meta)return;PF.d.p[i]=Math.min(meta,PF.d.p[i]+v);if(PF.d.p[i]>=meta){gana(xp,'Reto: '+txt);avisa('¡Reto cumplido!',`${txt}. +${xp} de experiencia`);junta('retos',1);if(retosListos()==3&&!PF.d.c){PF.d.c=1;gana(40,'¡Los 3 retos del día!')}}}),
 gana=(x,t)=>{const a=nivel(PF.x).n;PF.x+=x;P.g+=x;P.l.push([t,x]);const b=nivel(PF.x).n;for(const k in NIV)if(NIV[k]>a&&NIV[k]<=b)estrena(k)},
 estrena=k=>{P.n.includes(k)||P.n.push(k);PF.v.includes(k)||PF.v.push(k)},
 junta=(c,v)=>{const a=PF.g[c]||0;if(!CUENTAS.includes(c))return;PF.g[c]=a+v;for(const[k,q,m,t]of LOGROS)if(q==c&&a<m&&a+v>=m){estrena(k);P.fin||avisa('¡Logro! '+t,'Premio: '+ROPA[RK[k]].n,k)}};
 if(k=='mini'){P.mini++;sube('mini',1);junta('mini',1);if(n){sube('equipo',1);junta('equipo',1)}}
 else if(k=='farol'||k=='robo'){sube('farol',1);junta('farol',1);if(k=='robo'){sube('robo',1);junta('robo',1)}}
 else if(k=='final'){if(P.fin)return;P.fin=1;const b=8*ROUNDS,p=[40,25,15,10][n-1]||10;gana(b,`Partida de ${ROUNDS} rondas`);if(P.mini)gana(P.mini*10,P.mini==1?'1 minijuego ganado':P.mini+' minijuegos ganados');gana(p,`${n}.º lugar`);sube('partida',1);sube(MAPA,1);if(n<3)sube('podio',1);junta('partida',1);junta(MAPA,1);if(n==1)junta('gana',1)}
 else{sube(k,k=='monedas'?n:1);if(k=='monedas')junta(k,n)}
 guardaPF()}
/* si se ganan varias cosas a la vez, los avisos salen uno tras otro */
const filaAv=[];let avHasta=0;
function avisa(b,t,k){filaAv.push([b,t,k]);if(filaAv.length==1)setTimeout(sigueAviso,Math.max(0,avHasta-Date.now()))}
function sigueAviso(){const a=filaAv[0];if(!a)return;const[b,t,k]=a;avHasta=Date.now()+2600;setTimeout(()=>{filaAv.shift();sigueAviso()},2600);if(k)iconoRopa(ROPA[RK[k]]);const e=$('av');e.className='ch';e.style.setProperty('--k',k?'#8a3fe0':'#1f9e5a');e.innerHTML=`${k?`<i class="ro r-${k}"></i>`:'<i class="mon es">★</i>'}<span><b>${b}</b><small>${t}</small></span>`;e.hidden=false;e.style.animation='none';e.offsetWidth;e.style.animation='';clearTimeout(avisa.t);avisa.t=setTimeout(()=>e.hidden=true,2550);sfx('win')}
const barra=(v,de,c='')=>`<span class="bn ${c}"><i style="width:${Math.min(100,v/de*100)}%"></i></span>`;
/* lo ganado, dentro del resultado final */
function resumen(){const P=PARTE;if(!P||!P.fin)return'';const a=nivel(P.x0),b=nivel(PF.x),nu=P.n.map(k=>ROPA[RK[k]]);nu.forEach(iconoRopa);return`<div class="xp"><div><b>${b.n>a.n?`¡Subiste al nivel ${b.n}!`:'Nivel '+b.n}</b><span>+${P.g} de experiencia</span></div>${barra(b.x,b.de)}<small>${P.l.map(([t,x])=>`${t} +${x}`).join(' · ')}</small>${nu.length?`<p class="nu_">¡Tienes ropa nueva!</p><div class="nus">${nu.map(o=>`<span><u class="ro r-${o.k}"></u><small>${o.n}</small></span>`).join('')}</div>`:''}</div>`}
const tarjetaNivel=()=>{const n=nivel(PF.x);return`<span><b>Nivel ${n.n}</b>${barra(n.x,n.de)}<small>Retos ${retosListos()} de 3</small></span>`};
let pagR='hoy';function retos(){modo='retos';cardK='';pagR='hoy';verRetos()}
function verRetos(){const l=hoy(),n=nivel(PF.x),sig=Object.keys(NIV).find(k=>NIV[k]>n.n),G_=LOGROS.filter(q=>tengo(q[0])).length;if(sig)iconoRopa(ROPA[RK[sig]]);
 const dia=()=>`${sig?`<div class="sig"><u class="ro r-${sig}"></u><span>En el nivel ${NIV[sig]} se abre<b>${ROPA[RK[sig]].n}</b></span></div>`:'<p>¡Ya tienes toda la ropa de niveles!</p>'}<ul class="re">${l.map((r,i)=>{const[,m,t,x]=RETOS[r],p=PF.d.p[i],ok=p>=m;return`<li class="${ok?'ok':''}"><u>${ok?'✓':'★'}</u><span><b>${t}</b>${m>1&&!ok?barra(p,m):''}<small>${ok?'¡Cumplido!':m>1?`${p} de ${m}`:'Falta cumplirlo'}</small></span><em>+${x}</em></li>`}).join('')}</ul><p><small>Si cumples los tres, ganas 40 más. Mañana hay retos nuevos. Cada partida también da experiencia, ganes o pierdas.</small></p>`,
  log=()=>`<ul class="re lo">${[...LOGROS].sort((a,b)=>tengo(a[0])-tengo(b[0])).map(([k,c,m,t,d])=>{const p=Math.min(m,PF.g[c]||0),ok=p>=m;return`<li class="${ok?'ok':''}"><u class="ro r-${k}"></u><span><b>${t}</b><small>${d}</small>${ok?'':barra(p,m)}<small class="pz">${ok?'¡Es tuyo! ':`${p} de ${m} · Premio: `}${ROPA[RK[k]].n}</small></span></li>`}).join('')}</ul>`;
 pon('r'+[pagR,PF.x,PF.d.f,PF.d.p],`<h2>Nivel ${n.n}</h2>${barra(n.x,n.de,'gr_')}<p>${n.x} de ${n.de} de experiencia</p><div class="fz dos_">${[['hoy','Retos de hoy'],['log',`Logros ${G_} de ${LOGROS.length}`]].map(([k,t])=>`<button data-p="${k}"${marca(k==pagR)}>${t}</button>`).join('')}</div>${pagR=='hoy'?dia():log()}<div class="r"><button class="b g" id="ok">Listo</button></div>`,e=>{const p=e.target.closest('[data-p]');if(p){pagR=p.dataset.p;sfx('tap');cardK='';verRetos();$('card').scrollTop=0;if(pagR=='log')LOGROS.forEach(q=>pideIcono(q[0]));return}if(e.target.closest('#ok')){sfx('tap');cardK='';inicio()}})}
