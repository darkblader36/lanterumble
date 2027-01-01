/* ================= retratos: fotos de los personajes y objetos hechas con sus propios modelos 3D ================= */
const foto3d=(()=>{const s=new T.Scene(),c=new T.PerspectiveCamera(28,1,.1,30),d=new T.DirectionalLight(0xfff0d8,2.4),N=160;d.position.set(2,3,5);s.add(new T.HemisphereLight(0xe4deff,0xc78ab0,1.9),d);const cv=document.createElement('canvas');cv.width=cv.height=N;const x=cv.getContext('2d',{willReadFrequently:true});
 return(o,dist,y=0,rx=0,ry=0)=>{R.setPixelRatio(1);R.setSize(N,N,false);s.add(o);c.position.set(0,y,dist);c.lookAt(0,y,0);o.rotation.set(rx,ry,0);const t=k=>{s.background=new T.Color(k);R.render(s,c);x.drawImage(R.domElement,0,0,N,N);return x.getImageData(0,0,N,N)},a=t('#000'),b=t('#fff');s.remove(o);
  /* fondo transparente: se compara la foto sobre negro y sobre blanco */
  for(let i=0;i<a.data.length;i+=4){const q=255-(b.data[i+1]-a.data[i+1]);a.data[i+3]=q;if(q)for(let j=0;j<3;j++)a.data[i+j]=Math.min(255,a.data[i+j]*255/q)}
  const r=document.createElement('canvas');r.width=r.height=N;r.getContext('2d').putImageData(a,0,0);return r}})();
/* con gorro se toma un poco más lejos para que quepa */
function fotoCara(w){const p=w.he.parent,y=w.he.position.y,z=w.he.rotation.z,g=/\b(fiesta|corona|sombrero|tejido|farolito|casco)\b/.test(w.ropa||'');w.he.position.y=0;const c=foto3d(w.he,g?6.1:4.9,g?.24:.08,.04,-.12);w.he.rotation.set(0,0,z);w.he.position.y=y;p.add(w.he);return c}
const CARA=TODOS.map(fotoCara);
/* el farol comprado lleva la cara de su dueño */
const pintaCara=(x,i)=>{const w=TODOS[i];x.clearRect(0,0,192,192);x.beginPath();x.arc(96,96,92,0,7);x.fillStyle='#fff';x.fill();x.beginPath();x.arc(96,96,81,0,7);x.fillStyle=w.k;x.fill();x.fillStyle='#ffffff40';x.beginPath();x.arc(96,96,64,0,7);x.fill();x.save();x.beginPath();x.arc(96,96,84,0,7);x.clip();x.drawImage(CARA[i],6,4,180,180);x.restore()};
const caraMat=TODOS.map((w,i)=>{const t=tex(192,192,x=>pintaCara(x,i)),m=new T.SpriteMaterial({map:t,alphaTest:.35,fog:false});
 /* se dibuja como si estuviera un poco más cerca: ni la tapa ni el poste del farol cubren la cara */
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <logdepthbuf_vertex>','vec4 cerca=projectionMatrix*(mvPosition+vec4(0.,0.,.9,0.));gl_Position.z=cerca.z/cerca.w*gl_Position.w;\n#include <logdepthbuf_vertex>')};return m});
function caraFarol(i){const L=lampOf[i],on=L.own>=0;if(!L.s){if(!on)return;L.s=new T.Sprite(caraMat[WHO[L.own].c]);L.s.position.copy(L.m.position);L.s.position.y+=.06;L.z=0;L.m.parent.add(L.s)}if(on&&L.s.material!=caraMat[WHO[L.own].c]){L.s.material=caraMat[WHO[L.own].c];L.z=0}L.s.visible=on;L.m.visible=!on;if(!on)L.z=0}
/* de lejos la cara crece y se aparta del camino: se reconoce en el mapa completo sin tapar fichas */
const cd1=V(0,0,0);function crecenCaras(dt){const lejos=view=='mapa'?1:0;for(const i of LAMPS){const L=lampOf[i];if(!L.s||L.own<0)continue;const q=Math.min(1,dt*7),m=L.m.position,a=spots[i];L.z+=((lejos?2.3:1.3)-L.z)*q;L.q=(L.q??lejos)+(lejos-(L.q??lejos))*q;L.s.scale.setScalar(Math.max(.01,L.z));
 cd1.set(m.x-a.x,0,m.z-a.z).normalize().multiplyScalar(.9*L.q);L.s.position.set(m.x+cd1.x,m.y+.05-2.1*L.q,m.z+cd1.z)}}

/* objetos de la tienda */
const peri=(a,b,x=0)=>new Build().add(cyl(.62,.62,.72,6),a,[x,.1,0]).add(cone(.62,.6,6),b,[x,-.56,0],1,[PI,0,0]).add(cyl(.1,.1,.55,10),'#fff6e4',[x,.72,0]).add(ball2,'#3fd9d0',[x,1.02,0],.17).add(cyl(.64,.64,.09,6),'#ffffff',[x,.42,0]);
const junta=(...m)=>{const g=new T.Group();m.forEach(o=>g.add(o));return g};
const OBJ={doble:()=>{const a=peri('#ff5d8f','#ffd23f').mesh(),b=peri('#2f9be8','#ffd23f').mesh();a.position.set(-.5,.1,0);a.rotation.z=.25;b.position.set(.55,-.1,.35);b.rotation.z=-.25;return junta(a,b)},
 magica:()=>{const a=peri('#7a35e8','#ffb21f').mesh(),b=new Build();a.rotation.z=.16;for(let i=0;i<9;i++){const q=i/9*2*PI;b.add(new T.OctahedronGeometry(.13),i%2?'#ffc21a':'#ff7ab0',[Math.cos(q)*1.22,Math.sin(q)*1.1,.1],[.8,1.3,.8])}return junta(a,b.mesh(shine,false))},
 iman:()=>{const b=new Build().add(new T.TorusGeometry(.66,.27,14,30,PI),'#e0404a',[0,.15,0]);for(const e of[-1,1])b.add(cyl(.27,.27,.55,18),'#e0404a',[e*.66,-.12,0]).add(cyl(.28,.28,.36,18),'#eef2fb',[e*.66,-.56,0]);const c=new Build();for(const[x,y]of[[-.1,-.55],[.12,-1],[-.66,-1.12]])c.add(cyl(.2,.2,.09,20),'#ffd23f',[x,y,.25],1,[1.2,0,x*3]);return junta(b.mesh(),c.mesh())},
 candado:()=>junta(new Build().add(new T.TorusGeometry(.46,.13,12,28,PI),'#c9d2e6',[0,.35,0]).add(cyl(.13,.13,.4,14),'#c9d2e6',[-.46,.2,0]).add(cyl(.13,.13,.4,14),'#c9d2e6',[.46,.2,0]).add(ball,'#ffc928',[0,-.45,0],[.86,.72,.42]).add(ball2,'#5b1a3f',[0,-.36,.4],[.15,.15,.08]).add(box,'#5b1a3f',[0,-.58,.4],[.12,.3,.1]).mesh())};
{const css=document.createElement('style');css.textContent=CARA.map((c,i)=>`.c${i}{background-image:url(${c.toDataURL()})}`).join('')+Object.keys(OBJ).map(k=>`.o-${k}{background-image:url(${foto3d(OBJ[k](),6,-.05,.12,-.35).toDataURL()})}`).join('');document.head.append(css)}
const caraC=(c,k='')=>`<u class="ca c${c} ${k}"></u>`,cara=(i,k='')=>caraC(WHO[i].c,k),dib=(k,c='')=>`<u class="ob o-${k} ${c}"></u>`;

/* ================= pantallas de carga ================= */
let CG=null,cgS='';
const CONSEJOS=['Comprar el farol de un rival te da uno y le quita uno.','El candado protege tus faroles hasta tu próximo turno.','El mejor del minijuego gira primero la perinola.','Con la perinola mágica caes justo donde quieres.','Guarda al menos 10 monedas: ese es el precio de un farol apagado.','Si hay empate en faroles, gana quien tenga más monedas.','El imán le quita 5 monedas al rival más rico.','Un farol con dueño cuesta 15 monedas, y 5 son para él.','En los minijuegos de 1 contra 3, si ganas tú solo te llevas 14 monedas.','En la Cueva de Cristal, cada farol encendido alumbra el camino para todos.','En las Aguas Termales, fíjate dónde está la señal roja antes de girar.','En la Feria de Papel, a veces conviene esperar a que otro dé los primeros palos.'];
async function cargar(k,s){CG=k;ev('sfx','carga');await wait(s);CG=null}
function verCarga(k){const s=k==null?'':String(k);if(s==cgS)return;cgS=s;const e=$('cg');if(!s){e.classList.add('va');setTimeout(()=>{if(!cgS){e.hidden=true;e.innerHTML=''}},260);return}
 const m=MINIS[k],a=MAPAS[MAPA],f='fotos/'+(m?m.k:MAPA)+'.jpg';
 e.innerHTML=`<div class="fo" style="background-image:url(${f})"></div><div class="ma"><small class="eti">${m?m.map&&!m.solo&&!m.team?'Solo en '+MAPAS[m.map].n:m.solo?'Minijuego · 1 contra 3':m.team?'Minijuego · 2 contra 2':'Minijuego · Todos contra todos':k==-1?'Comienza la partida':'De regreso al mapa'}</small><div class="pol"><img alt="" src="${f}"></div><h2>${m?TXT[k].n:a.t}</h2><div class="bar"><i style="animation-duration:${m?3.2:k==-1?3:2.2}s"></i></div><p>${pick(CONSEJOS)}</p></div>`;e.querySelector('img').onerror=x=>x.target.parentNode.hidden=true;e.hidden=false;e.classList.remove('va')}
/* las fotos se bajan de una en una mientras se juega */
function precarga(){const l=[...MAPK,...MINIS.map(m=>m.k)];(function s(){const k=l.shift();if(!k)return;const i=new Image();i.onload=i.onerror=()=>setTimeout(s,120);i.src='fotos/'+k+'.jpg'})()}

/* al cambiar de atuendo se repite el retrato: marcador, avisos y faroles */
const retratos=new Map(),cssCara=document.createElement('style');document.head.append(cssCara);
/* i: personaje (w.c) */
function retrata(i){const w=TODOS[i],k=i+'|'+(w.ropa||'');if(!retratos.has(k)){if(retratos.size>30)retratos.clear();const c=fotoCara(w);retratos.set(k,[c,c.toDataURL()]);size()}CARA[i]=retratos.get(k)[0];const t=caraMat[i].map;pintaCara(t.image.getContext('2d'),i);t.needsUpdate=true;
 cssCara.textContent=TODOS.map((w,j)=>{const r=retratos.get(j+'|'+(w.ropa||''));return r?`.c${j}{background-image:url(${r[1]})!important}`:''}).join('')}
