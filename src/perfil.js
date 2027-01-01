/* ================= perfil: nombre y atuendo de cada personaje. Se guarda en este teléfono ================= */
const limpiaNom=s=>[...String(s??'').normalize('NFC').replace(/[<>&"'`\\\p{C}\p{Zl}\p{Zp}]/gu,'').replace(/\s+/g,' ').trimStart()].slice(0,12).join('');
const PF=(()=>{let o={};try{o=JSON.parse(localStorage.getItem('lanterumble'))||{}}catch(e){}const x=Math.max(0,Math.floor(+o.x)||0),d=o.d&&typeof o.d=='object'?o.d:{};return{n:limpiaNom(o.n).trim(),x,d:{f:String(d.f||''),p:[0,1,2].map(i=>+(d.p||[])[i]||0),c:+d.c||0},q:TODOS[+o.q]?+o.q:0,r:TODOS.map((_,i)=>soloMias(limpiaRopa(o.r&&o.r[i]),x))}})();
function guardaPF(){try{localStorage.setItem('lanterumble',JSON.stringify({n:PF.n.trim(),r:PF.r,x:PF.x,d:PF.d,q:yoSoy}))}catch(e){}}
/* U[i]: nombre y atuendo de quien ocupa cada lugar. FICHA: lo que mandó cada teléfono */
const U=WHO.map(()=>['','']),FICHA=new Map();
const enCasa=()=>modo=='inicio'||modo=='perfil'||modo=='retos';
function vestuario(){if(enCasa()){TODOS.forEach(w=>{const r=modo=='perfil'&&prenda&&w.c==yoSoy?prenda:PF.r[w.c];if(w.id>=0)U[w.id]=['',r];if(viste(w,r))retrata(w.c)});return}
 WHO.forEach((w,i)=>{let n='',r=PF.r[w.c];{const h=HUM[i];if(h==self){n=PF.n.trim()}else if(!host){const u=S&&S.u&&S.u[i];if(!u)return;n=limpiaNom(u[0]).trim();r=u[1]}else if(h){const f=FICHA.get(h);n=f?f[0]:'';r=f?f[1]:''}}
 U[i][0]=n;U[i][1]=r;if(viste(w,r))retrata(w.c)})}
/* en el marcador: el nombre de quien juega */
const usuario=i=>i==me?U[i][0]||'Tú':bot(i)?'Bot':U[i][0]||'Jugador';
let pfZ='z',pfG=0,pfT=0;const pfIconos=[],cssRopa=document.createElement('style');document.head.append(cssRopa);
function perfil(){modo='perfil';cardK='';if(!cssRopa.textContent&&!pfIconos.length)pfIconos.push(...ROPA);verPerfil();solo()}
function solo(){stand.visible=false;TODOS.forEach((w,i)=>{w.g.visible=i==yoSoy;if(i==yoSoy){arena.add(w.g);w.g.position.set(0,.03,0);w.win=Math.max(w.win,.6)}});if(view!='perfil')look('perfil',true)}
function verPerfil(){const puesto=PF.r[yoSoy].split('.'),L=ROPA.filter(o=>o.z==pfZ);
 pon('f'+[yoSoy,pfZ,PF.r[yoSoy],prenda],`<div class="fn"><input id="nom" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Tu nombre" aria-label="Tu nombre" value="${esc(PF.n)}"><button class="b g" id="ok">Listo</button></div><div class="q">${TODOS.map((w,i)=>`<button data-w="${i}" aria-label="${w.n}" style="--k:${w.k}"${marca(i==yoSoy)}>${caraC(i)}</button>`).join('')}</div><div class="fz">${RZ.map(z=>`<button data-z="${z}"${marca(z==pfZ)}>${RZN[z]}</button>`).join('')}</div>${prenda?`<p class="pru">Te la estás probando. Es tuya al llegar al nivel ${Math.max(...prenda.split('.').map(k=>NIV[k]||0))}.</p>`:''}<div class="fr">${L.map(o=>`<button data-k="${o.k}"${marca(puesto.includes(o.k))}${tengo(o.k)?'':' class="cer"'}><u class="ro r-${o.k}"></u><small>${tengo(o.k)?o.n:'Nivel '+NIV[o.k]}</small></button>`).join('')}</div>`,e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,y=$('card').querySelector('.fr').scrollTop;
  if(d.k&&!tengo(d.k)){const z=ROPA[RK[d.k]].z;prenda=prenda.split('.').includes(d.k)?'':limpiaRopa([...PF.r[yoSoy].split('.').filter(k=>ROPA[RK[k]]&&ROPA[RK[k]].z!=z),d.k].join('.'));sfx('no');verPerfil();$('card').querySelector('.fr').scrollTop=y;return}
  prenda='';if(b.id=='ok'){sfx('tap');cardK='';inicio();return}
  if(d.w!=null){yoSoy=+d.w;guardaPF();sfx('tap');solo()}if(d.z){pfZ=d.z;sfx('tap')}
  if(d.k){const q=PF.r[yoSoy].split('.'),z=ROPA[RK[d.k]].z,tenia=q.includes(d.k);PF.r[yoSoy]=limpiaRopa([...q.filter(k=>ROPA[RK[k]]&&ROPA[RK[k]].z!=z),tenia?'':d.k].join('.'));guardaPF();sfx(tenia?'tap':'coin');if(!tenia)TODOS[yoSoy].win=.7}
  verPerfil();$('card').querySelector('.fr').scrollTop=d.k?y:0});$('card').className='pe';const n=$('nom');n.oninput=()=>{PF.n=limpiaNom(n.value);guardaPF()};n.onkeydown=e=>{if(e.key=='Enter')n.blur()};n.onblur=()=>{PF.n=PF.n.trim();n.value=PF.n}}
/* gira despacio; en Espalda se da la vuelta para que se vea */
function miraPerfil(){const o=pfIconos.shift();if(o){cssRopa.textContent+=`.r-${o.k}{background-image:url(${fotoRopa(o)})}`;size()}
 const w=TODOS[yoSoy],dt=Math.min(.05,t-pfT);pfT=t;const m=pfZ=='e'?2.55+Math.sin(t*.7)*.5:Math.sin(t*.7)*.42;pfG+=(m-pfG)*Math.min(1,Math.max(0,dt)*5);w.g.rotation.y=pfG}
