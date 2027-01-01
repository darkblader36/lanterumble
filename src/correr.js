/* ---------- botones de respuesta (figuras o números) ---------- */
let KY=null,kyId=0,kyS='';function keys(k){KY=k?[++kyId,...k]:null;if(k)IN.forEach(x=>x.ans='');teclas()}
function teclas(){const w=WHO[me],on=KY&&w&&!w.dead&&(KY[1]!=3||KY[2]==me),s=on?JSON.stringify(KY):'';if(s==kyS)return;kyS=s;inp.ans='';inp.kid=KY?KY[0]:0;const b=$('key');b.hidden=!on;b.innerHTML='';if(!on)return;const TK={1:SY,4:DIR,5:['◀','▲','▶']}[KY[1]],op=TK||KY.slice(KY[1]==3?3:2,9);b.style.gridTemplateColumns=`repeat(${Math.min(6,op.length)},1fr)`;op.forEach((x,i)=>{const e=document.createElement('button');e.className='k';e.textContent=KY[1]==3?'✂':x;if(KY[1]==3){e.style.background=CABC[x];if(x==2)e.style.color='#3a2160'}if(KY[1]==1)e.style.background=sym[i][1];if(KY[1]==4){e.style.background=COLD[i];if(i==2)e.style.color='#3a2160'}e.onclick=()=>{if(!TK&&inp.ans)return;if(inp.ans.length<88)inp.ans+=i;sfx(KY[1]==1||KY[1]==4?'n'+i:'tap');if(!TK)e.classList.add('si')};b.append(e)})}
const respuesta=i=>{const d=dedo(i);return d===inp?(inp.kid==kyId?inp.ans:''):(d.kid==kyId?d.ans:'')};

function miniTick(dt){const m=cur;if(!m||!m.on)return;const vivos=WHO.some((w,i)=>!bot(i)&&!w.dead),n=m.life&&!vivos&&!AUTO?2:1;for(let i=0;i<n&&m.on;i++){m.t+=dt;if(WHO.some((w,i)=>!bot(i)&&(dedo(i).tap||dedo(i).hold)))WHO.forEach((w,i)=>{if(!bot(i)&&(dedo(i).tap||dedo(i).hold))w.idle=0});const fin=m.tick(dt);m.post&&m.post();inp.tap=0;IN.forEach(x=>x.tap=0);if(fin){m.on=false;m.fin()}}}
function falls(dt){for(const w of WHO)if(w.dead&&w.g.visible&&w.fv){const p=w.g.position;w.fv[1]-=20*dt;p.x+=w.fv[0]*dt;p.y+=w.fv[1]*dt;p.z+=w.fv[2]*dt;w.in_.rotation.x+=dt*6;if(p.y<-7)w.g.visible=false}}
const limpia=()=>WHO.forEach(w=>{w.g.visible=true;w.g.scale.setScalar(.98);w.in_.position.y=0;w.in_.rotation.x=0;w.in_.scale.set(1,1,1);w.sc=0;w.dead=false;w.mv=0;w.jy=0;w.vy=0;w.tg=null;w.th=0;w.rt=0;w.a=null;w.win=0;w.lb='';w.fin=0;w.fv=null;w.up=0;w.held=w.soltó=false;w.s=0});
/* deja el escenario listo para un minijuego; lo usan quien dirige y quienes reflejan */
function escena(m){cur=m;inBoard=false;WHO.forEach(w=>arena.add(w.g));limpia();abu.scale.setScalar(1);abu.position.set(0,2.2,-10.2);WHO.forEach(w=>w.vy2=w.tv=null);stand.visible=conf.visible=false;props();look(m.cam,true)}
/* textos aparte: los minijuegos usan nombres cortos para su propio estado */
const TXT=MINIS.map(m=>({n:m.n,r:m.r,c:m.c}));let miniN=0;
const PRIZE=[10,6,4,2];
async function runMini(m){miniN++;m.on=false;m.t=0;escena(m);m.init();m.post&&m.post();keys(null);big('');msg('');hud();
 await cargar(MINIS.indexOf(m),3.2);await pideTodos('regla',[MINIS.indexOf(m)],15);
 for(const s of['3','2','1']){big(s);say('tick');await wait(.6)}big('¡Ya!');say('go');ev('ya');IN.forEach(x=>{x.goal=null;x.tap=0;x.hold=false});msg(TXT[MINIS.indexOf(m)].r);{const g=msgS;wait(6).then(()=>{if(msgS==g&&cur==m)msg('')})}m.init();
 if(!['papel','segundos'].includes(m.k))wait(.5).then(()=>{if(bigS[0]=='¡Ya!')big('')});
 await new Promise(r=>{m.fin=r;m.on=true});m.end&&m.end();
 WHO.forEach(w=>{if(m.life&&!w.dead)w.sc=1e3;w.mv=0;w.place=0});WHO.forEach(w=>w.place=WHO.filter(o=>o.sc>w.sc).length);
 const win=WHO.filter(w=>w.place==0);win.forEach(w=>w.win=2.4);big('¡Fin!');WHO.forEach(w=>say(w.place?'lose':'win',w.id));
 msg(win.length>3?'¡Empate de todos!':win.length>1?`Empatan ${win.map(w=>w.n).join(' y ')}.`:`¡Gana ${win[0].n}!`);if((m.team&&win.length==2)||(m.solo&&win.length==3))msg(`¡Ganan ${listaN(win)}!`);if(win.length<4)win.forEach(w=>ev('logro',w.id,'mini',m.team||(m.solo&&w.te)?1:0));LOG&&LOG.push([m.k,win.map(w=>w.n).join('+'),+m.t.toFixed(1)]);
 await wait(2.2);big('');
 const pr=premios(m);await pideTodos('puestos',[...WHO.map(w=>w.place),...pr],8);
 const ord=[...WHO].sort((a,b)=>a.place-b.place||Math.random()-.5).map(w=>w.id);cur=null;limpia();props();return[ord,pr]}
