/* ================= salas sin cuenta (versión web) =================
   Cada teléfono ocupa un lugar "codigo-0…7" y se conecta directo con los demás (WebRTC).
   Ofrece lo mismo que la sala de Claude: presence, peers, onPeers, connected, leave. */
const mallaPeer={join:name=>new Promise((listo,falla)=>{const MAX=8,P=new Map(),con=new Map(),visto=new Map();let yo=null,mio={},n=0,fin=false,timer=0,caida=()=>{};
 const ficha=(peer,pr)=>({peer,sameTab:peer==yo.id,presence:pr,updatedAt:Date.now()});
 const manda=c=>{try{c.open&&c.send(JSON.stringify({n,p:mio}))}catch(_){}};
 const quita=(id,c)=>{if(con.get(id)==c){con.delete(id);P.delete(id)}};
 const usa=c=>{const id=c.peer;if(!id.startsWith(name+'-')||id==yo.id)return c.close();let ult=-1;
  c.on('open',()=>{const v=con.get(id);con.set(id,c);visto.set(id,Date.now());if(v&&v!=c)setTimeout(()=>v.close(),1500);manda(c)});
  c.on('data',d=>{if(typeof d!='string'||d.length>6000)return;let m;try{m=JSON.parse(d)}catch(_){return}if(!m||typeof m.p!='object'||!m.p||!(m.n>ult))return;ult=m.n;if(con.get(id)!=c&&con.get(id)?.open)return;con.set(id,c);visto.set(id,Date.now());P.set(id,ficha(id,m.p))});
  c.on('close',()=>quita(id,c));c.on('error',()=>quita(id,c))};
 const llama=id=>{if(!con.get(id)?.open&&!yo.disconnected)usa(yo.connect(id,{reliable:false,serialization:'raw'}))};
 const cuida=()=>{const T=Date.now();for(const[id,t]of visto){const c=con.get(id);if(c&&T-t>6000){quita(id,c);c.close()}if(!con.has(id)&&id<yo.id&&T-t<90000)llama(id)}if(yo.disconnected&&!yo.destroyed)try{yo.reconnect()}catch(_){}};
 const sala={name,peers:()=>[...P.values()],onPeers:(_,e)=>{caida=e||caida;return()=>{}},connected:()=>navigator.onLine!==false&&!fin&&(!yo.disconnected||[...con.values()].some(c=>c.open)),
  presence:async p=>{mio={...mio};for(const k in p)p[k]==null?delete mio[k]:mio[k]=p[k];n++;P.set(yo.id,ficha(yo.id,mio));con.forEach(manda)},
  leave:async()=>{fin=true;clearInterval(timer);con.forEach(c=>c.close());yo.destroy()}};
 const prueba=i=>{if(i>=MAX)return falla(Error('llena'));const p=new Peer(name+'-'+i,{...(window.PEER_OPTS||{})});let abierto=false;
  p.on('open',()=>{if(abierto)return;abierto=true;yo=p;P.set(p.id,ficha(p.id,{}));p.on('connection',usa);for(let j=0;j<MAX;j++)if(j!=i)llama(name+'-'+j);timer=setInterval(cuida,3000);listo(sala)});
  p.on('error',e=>{if(!abierto){p.destroy();e.type=='unavailable-id'?prueba(i+1):falla(e)}})};
 prueba(0)})};
