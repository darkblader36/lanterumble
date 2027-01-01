/* ---------- prueba de sonido para un teléfono real: se abre agregando ?prueba al enlace ----------
   cinco partes iguales que solo cambian una cosa cada vez, para saber cuál hace que se vaya el volumen */
if(/[?&]prueba/.test(location.search)){
 const DUR=/rapida/.test(location.search)?3:40,F=[['Música normal, juego detenido',0,0,0],['Música por efectos, juego detenido',1,0,0],['Música normal, juego andando',0,1,0],['Música normal, juego y efectos',0,1,1],['Todo por efectos, como al inicio',1,1,1]];
 const D=document.createElement('div');D.style.cssText='position:fixed;inset:0;z-index:98;display:flex;flex-direction:column;justify-content:flex-end;gap:10px;padding:16px 16px 34px;font:700 16px/1.35 Nunito,sans-serif;color:#fff;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none';document.body.append(D);
 const caja='background:#2a1a52f2;border:3px solid #fff;border-radius:18px;padding:14px',bot_='font:900 19px Nunito,sans-serif;border:3px solid #fff;border-radius:18px;padding:20px;color:#3a2160;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none';
 D.innerHTML=`<div style="${caja}"><b style="font-size:22px">Prueba de sonido</b><br>Son 5 partes y dura unos 3 minutos. Siempre debe oírse música.<br><br>Sube el volumen. Cuando la música se vaya, <b>mantén presionado</b> el botón hasta que regrese. No cambies de app.</div><button style="${bot_};background:#ffd23f">Empezar</button>`;
 let fase=-1,t0=0,res=[],abajo=0,clave='';
 const toca=web=>{if(fuente){try{fuente[0].stop()}catch(e){}fuente=null}if(web){sinDisco=true;disco&&disco.pause();suena='';const k=cur?'mini':'mapa';if(ac.state=='running')music();else ac.resume().then(music)}else{sinDisco=false;pon_disco(cur?'mini':'mapa')}};
 const sigue=()=>{suelta();fase++;if(fase>=F.length)return fin();const f=F[fase];res.push({f:[],tr:0,peor:0,d:'',c:cortes.length,co:0});t0=performance.now();sinEfectos=!f[3];
  if(f[1]&&f[2]&&navigator.audioSession)try{navigator.audioSession.type='auto'}catch(e){}
  toca(f[1]);if(f[2]&&modo!='juego'){HUM.fill(null);jugar()}
  D.innerHTML=`<div style="${caja}">Parte ${fase+1} de ${F.length}<br><small>${f[0]}</small><div style="height:10px;border-radius:6px;background:#0006;margin-top:8px;overflow:hidden"><i style="display:block;height:100%;background:#ffd23f;width:0"></i></div></div><button style="${bot_};background:#ff8fb3">Mantén aquí mientras NO se oiga</button>`;
  const b=D.querySelector('button');b.onpointerdown=e=>{e.preventDefault();b.style.background='#fff';abajo=performance.now()};b.onpointerup=b.onpointercancel=()=>{b.style.background='#ff8fb3';suelta()}};
 const suelta=()=>{if(abajo&&res[fase])res[fase].f.push(((abajo-t0)/1000).toFixed(0)+' s ('+((performance.now()-abajo)/1000).toFixed(1)+')');abajo=0};
 const fin=()=>{calla();sinEfectos=true;sinDisco=true;if(modo=='juego')salir();D.style.background='#2a1a52';D.style.justifyContent='center';
  D.innerHTML=`<b style="font-size:22px">Listo. Manda una captura de esto</b>`+res.map((r,i)=>`<div style="${caja};padding:8px 10px;text-align:left;font-size:14px"><b>${i+1}. ${F[i][0]}</b><br>Se fue: ${r.f.length?r.f.length+' → '+r.f.join(', '):'nunca'}<br><small>Trabones ${r.tr}, peor ${r.peor} ms ${r.d} · cortes ${r.co}</small></div>`).join('')+`<small>${navigator.userAgent.replace(/^Mozilla\S+ /,'').slice(0,120)} · ${ac.sampleRate} Hz · ${innerWidth}×${innerHeight} ×${devicePixelRatio} · calidad ${q}</small>`};
 D.querySelector('button').onclick=()=>{enciende();sigue()};
 /* el juego pregunta aquí en cada cuadro si debe quedarse quieto */
 prueba=raw=>{if(fase<0)return false;if(fase>=F.length)return true;const r=res[fase],s=(performance.now()-t0)/1000;r.co=cortes.length-r.c;if(s>1&&raw>.05&&raw<5){r.tr++;if(raw*1000>r.peor){r.peor=Math.round(raw*1000);r.d='en '+(CG!=null?'carga':cur?cur.k:view)}}
  const i=D.querySelector('i');if(i)i.style.width=Math.min(100,s/DUR*100)+'%';if(s>DUR)sigue();return fase>=F.length||!F[fase][2]}}
