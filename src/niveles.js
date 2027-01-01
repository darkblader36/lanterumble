/* ================= niveles y retos del día =================
   Todo se gana jugando. La experiencia solo abre ropa: nadie juega con ventaja. */
/* en qué nivel se abre cada prenda; las que no aparecen son de todos desde el principio */
const NIV={mochila:2,flores:3,mono:4,tejido:5,casco:6,estrellas:7,sombrero:8,papel:9,visor:10,capa:11,farolito:12,alas:13,corona:14};
const costo=n=>60+n*20;
function nivel(x){let n=1;while(x>=costo(n)&&n<99){x-=costo(n);n++}return{n,x,de:costo(n)}}
const soloMias=(r,x)=>r.split('.').filter(k=>!NIV[k]||NIV[k]<=nivel(x).n).join('.'),tengo=k=>!NIV[k]||NIV[k]<=nivel(PF.x).n;
let prenda='';
/* retos: [clave, meta, texto, experiencia] */
const RETOS=[['mini',3,'Gana 3 minijuegos',40],['equipo',1,'Gana un minijuego en equipo',35],['farol',4,'Enciende 4 faroles',35],['robo',1,'Cómprale un farol a un rival',35],['partida',2,'Termina 2 partidas',45],['podio',1,'Termina una partida en 1.º o 2.º lugar',40],['tienda',2,'Compra 2 objetos en el puesto',30],['monedas',50,'Gana 50 monedas',35],['lucir',2,'Lúcete 2 veces en tu turno',25],['abuelo',1,'Termina una partida en El lomo del abuelo',35],['taller',1,'Termina una partida en El taller de Jack',35],['mapo',1,'Termina una partida en El bosque de Mapo',35],['feria',1,'Termina una partida en La Feria de Papel',35],['cueva',1,'Termina una partida en La Cueva de Cristal',35],['termas',1,'Termina una partida en Las Aguas Termales',35]];
const fecha=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
/* los mismos tres para todos cada día: uno de minijuegos, uno de tablero y uno de partidas */
function delDia(f=fecha()){const[a,m,d]=f.split('-').map(Number),n=Math.round(Date.UTC(a,m-1,d)/864e5),de=(l,k)=>l[(n*k+(n>>2))%l.length];return[de([0,1,6,7],1),de([2,3,8],1),de([4,5,9,10,11,12,13,14],1)]}
function hoy(){const f=fecha();if(PF.d.f!=f)PF.d={f,p:[0,0,0],c:0};return delDia(f)}
const retosListos=()=>{const l=hoy();return l.filter((r,i)=>PF.d.p[i]>=RETOS[r][1]).length};
/* PARTE: lo ganado en la partida que se está jugando */
let PARTE=null;const nuevoParte=()=>PARTE=PARTE||{x0:PF.x,g:0,l:[],mini:0};
function logra(k,n){if(AUTO||me<0||modo!='juego')return;const P=nuevoParte(),l=hoy(),sube=(c,v)=>l.forEach((r,i)=>{const[q,meta,txt,xp]=RETOS[r];if(q!=c||PF.d.p[i]>=meta)return;PF.d.p[i]=Math.min(meta,PF.d.p[i]+v);if(PF.d.p[i]>=meta){gana(xp,'Reto: '+txt);avisaReto(txt,xp);if(retosListos()==3&&!PF.d.c){PF.d.c=1;gana(40,'¡Los 3 retos del día!')}}}),
 gana=(x,t)=>{PF.x+=x;P.g+=x;P.l.push([t,x])};
 if(k=='mini'){P.mini++;sube('mini',1);if(n)sube('equipo',1)}
 else if(k=='farol'||k=='robo'){sube('farol',1);if(k=='robo')sube('robo',1)}
 else if(k=='final'){if(P.fin)return;P.fin=1;const b=8*ROUNDS,p=[40,25,15,10][n-1]||10;gana(b,`Partida de ${ROUNDS} rondas`);if(P.mini)gana(P.mini*10,P.mini==1?'1 minijuego ganado':P.mini+' minijuegos ganados');gana(p,`${n}.º lugar`);sube('partida',1);sube(MAPA,1);if(n<3)sube('podio',1)}
 else sube(k,k=='monedas'?n:1);
 guardaPF()}
function avisaReto(t,x){const e=$('av');e.className='ch';e.style.setProperty('--k','#1f9e5a');e.innerHTML=`<i class="mon es">★</i><span><b>¡Reto cumplido!</b><small>${t}. +${x} de experiencia</small></span>`;e.hidden=false;e.style.animation='none';e.offsetWidth;e.style.animation='';clearTimeout(avisaReto.t);avisaReto.t=setTimeout(()=>e.hidden=true,2600);sfx('win')}
const barra=(v,de,c='')=>`<span class="bn ${c}"><i style="width:${Math.min(100,v/de*100)}%"></i></span>`;
/* lo ganado, dentro del resultado final */
function resumen(){const P=PARTE;if(!P||!P.fin)return'';const a=nivel(P.x0),b=nivel(PF.x),nu=Object.keys(NIV).filter(k=>NIV[k]>a.n&&NIV[k]<=b.n).map(k=>ROPA[RK[k]]);return`<div class="xp"><div><b>${b.n>a.n?`¡Subiste al nivel ${b.n}!`:'Nivel '+b.n}</b><span>+${P.g} de experiencia</span></div>${barra(b.x,b.de)}<small>${P.l.map(([t,x])=>`${t} +${x}`).join(' · ')}</small>${nu.length?`<p class="nu_">Ropa nueva: <b>${nu.map(o=>o.n).join(', ')}</b></p>`:''}</div>`}
const tarjetaNivel=()=>{const n=nivel(PF.x);return`<span><b>Nivel ${n.n}</b>${barra(n.x,n.de)}<small>Retos ${retosListos()} de 3</small></span>`};
function retos(){modo='retos';cardK='';verRetos()}
function verRetos(){const l=hoy(),n=nivel(PF.x),sig=Object.keys(NIV).find(k=>NIV[k]>n.n);pon('r'+[PF.x,PF.d.f,PF.d.p],`<h2>Nivel ${n.n}</h2>${barra(n.x,n.de,'gr_')}<p>${n.x} de ${n.de} de experiencia.${sig?` En el nivel ${NIV[sig]} se abre: <b>${ROPA[RK[sig]].n}</b>.`:' ¡Ya tienes toda la ropa!'}</p><h3>Retos de hoy</h3><ul class="re">${l.map((r,i)=>{const[,m,t,x]=RETOS[r],p=PF.d.p[i],ok=p>=m;return`<li class="${ok?'ok':''}"><u>${ok?'✓':'★'}</u><span><b>${t}</b>${m>1&&!ok?barra(p,m):''}<small>${ok?'¡Cumplido!':m>1?`${p} de ${m}`:'Falta cumplirlo'}</small></span><em>+${x}</em></li>`}).join('')}</ul><p><small>Si cumples los tres, ganas 40 más. Mañana hay retos nuevos. Cada partida también da experiencia, ganes o pierdas.</small></p><div class="r"><button class="b g" id="ok">Listo</button></div>`,e=>{if(e.target.closest('#ok')){sfx('tap');cardK='';inicio()}})}
