// Conecta la app con Firebase o, sin configurar, con el almacenamiento de este navegador.
{
const cfg=window.FIREBASE_CONFIG||{},nube=!!cfg.apiKey,COL=['dias','cuentas','productos','tasas','base'];
const fusion=(a,b)=>{const r={...a};for(const k in b)r[k]=b[k]&&typeof b[k]=='object'&&!Array.isArray(b[k])?fusion(r[k]||{},b[k]):b[k];return r};
function local(){
  const K='movimientos-datos',oy=[];let D={};try{D=JSON.parse(localStorage.getItem(K))||{}}catch{}
  const snap=p=>({id:p.split('/').pop(),exists:p in D,data:()=>D[p],metadata:{fromCache:false}}),avisa=()=>oy.forEach(f=>f());
  const guarda=N=>{localStorage.setItem(K,JSON.stringify(N));D=N;avisa()},oir=g=>{oy.push(g);setTimeout(g)};
  addEventListener('storage',e=>{if(e.key==K){D=JSON.parse(e.newValue||'{}');avisa()}});
  const lista=c=>Object.keys(D).filter(p=>p.startsWith(c+'/')).sort().map(snap);
  return{doc:p=>({set:async d=>guarda({...D,[p]:JSON.parse(JSON.stringify(d))}),update:async d=>guarda({...D,[p]:fusion(D[p]||{},JSON.parse(JSON.stringify(d)))}),delete:async()=>{const N={...D};delete N[p];guarda(N)},onSnapshot:f=>oir(()=>f(snap(p)))}),
    collection:c=>({leer:async()=>lista(c),onSnapshot:f=>oir(()=>f({docs:lista(c),metadata:{fromCache:false}}))})}}
function firestore(fs,F,uid){
  const R='usuarios/'+uid+'/';
  // Sin conexión, Firestore guarda en el equipo y envía después: no hay que esperar al servidor.
  const envia=p=>{let t;return Promise.race([p,new Promise(r=>t=setTimeout(r,navigator.onLine?8000:300))]).finally(()=>clearTimeout(t))};
  const meta=s=>({fromCache:s.metadata.fromCache&&navigator.onLine}),snap=s=>({id:s.id,exists:s.exists(),data:()=>s.data(),metadata:meta(s)});
  const op={includeMetadataChanges:true};
  return{doc:p=>{const r=F.doc(fs,R+p);return{set:d=>envia(F.setDoc(r,d)),update:d=>envia(F.setDoc(r,d,{merge:true})),delete:()=>envia(F.deleteDoc(r)),onSnapshot:(f,e)=>F.onSnapshot(r,op,s=>f(snap(s)),e)}},
    collection:c=>{const r=F.collection(fs,R+c);return{leer:async()=>(await F.getDocs(r)).docs.map(snap),onSnapshot:(f,e)=>F.onSnapshot(r,op,s=>f({docs:s.docs.map(snap),metadata:meta(s)}),e)}}}}
const main=()=>document.getElementById('main'),aviso=t=>{const e=document.getElementById('pie-st');if(e)e.textContent=t};
let db,salir;
function pie(){const f=document.createElement('footer');f.className='w';f.style.cssText='padding-block:24px;border-top:1px solid var(--line)';
  f.innerHTML=`<p class="mut">${nube?'Tus datos se guardan en tu proyecto de Firebase.':'Modo de prueba: los datos están solo en este navegador. Configura Firebase para verlos en todos tus equipos.'}</p><div class="row" style="margin-top:10px"><button id="resp">Descargar respaldo</button><button id="rest">Restaurar respaldo</button>${nube?'<button id="sal">Cerrar sesión</button>':''}<input type="file" id="arch" accept=".json,application/json" aria-label="Archivo de respaldo" hidden></div><p id="pie-st" class="mut" role="status"></p>`;
  document.getElementById('main').after(f);const $=i=>document.getElementById(i);
  const copia=async()=>{const o={};for(const c of COL)for(const d of await db.collection(c).leer())o[c+'/'+d.id]=d.data();return o};
  $('resp').onclick=async()=>{try{const o=await copia();bajar('respaldo-movimientos.json',JSON.stringify({app:'control-movimientos',datos:o}));aviso('Respaldo descargado. Guárdalo en un lugar privado.')}catch{aviso('No se pudo crear el respaldo.')}};
  $('rest').onclick=()=>$('arch').click();
  $('arch').onchange=async e=>{const a=e.target.files[0];e.target.value='';if(!a)return;try{const r=JSON.parse(await a.text()),L=Object.entries(r.datos||{}).filter(([p,d])=>/^(dias|cuentas|productos|tasas|base)\/[\w-]+$/.test(p)&&d&&typeof d=='object');if(r.app!='control-movimientos'||!L.length)throw 0;
    if(!confirm('Se reemplazará TODO lo que hay en la app por el contenido del archivo. Antes se descargará una copia de lo actual. ¿Continuar?'))return;aviso('Restaurando…');const viejo=await copia(),n=new Set(L.map(x=>x[0])),sobra=Object.keys(viejo).filter(p=>!n.has(p));if(Object.keys(viejo).length)bajar('copia-antes-de-restaurar.json',JSON.stringify({app:'control-movimientos',datos:viejo}));for(const[p,d]of L)await db.doc(p).set(d);for(const p of sobra)await db.doc(p).delete();aviso('Listo: se cargaron '+L.length+' registros.')}catch{aviso('No se restauró: el archivo no es válido o falló la conexión.')}};
  if(nube)$('sal').onclick=()=>salir()}
const bajar=(n,t)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t]));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
function entrar(A,auth){
  main().innerHTML=`<div class="band"><div class="w"><h2>Entra a tus cuentas</h2></div></div><section class="w"><form id="ent" style="max-width:380px;display:grid;gap:14px"><label for="em">Correo<input id="em" type="email" autocomplete="username" required></label><label for="cl">Contraseña<input id="cl" type="password" autocomplete="current-password" required></label><button class="p">Entrar</button><button type="button" class="l" id="olv">Olvidé mi contraseña</button><p id="est" role="status"></p></form></section>`;
  const $=i=>document.getElementById(i);
  $('ent').addEventListener('submit',async e=>{e.preventDefault();e.stopPropagation();$('est').textContent='Entrando…';try{await A.signInWithEmailAndPassword(auth,$('em').value.trim(),$('cl').value)}catch(x){$('est').textContent=/network/.test(x.code)?'Sin conexión. Intenta otra vez.':/too-many/.test(x.code)?'Demasiados intentos. Espera unos minutos.':/credential|password|user-not|invalid-email/.test(x.code)?'El correo o la contraseña no coinciden.':'No se pudo entrar: '+x.code}});
  $('olv').onclick=async()=>{if(!$('em').value)return $('est').textContent='Escribe tu correo primero.';try{await A.sendPasswordResetEmail(auth,$('em').value.trim())}catch{}$('est').textContent='Si ese correo tiene cuenta, recibirás un enlace para cambiarla.'}}
window.claude={use:async n=>n=='db'?db:n=='downloads'?{save:async x=>bajar(x.filename,x.data)}:null,
  hot:{ready:async start=>{
    if(!nube){db=local();pie();return start({})}
    try{const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-',[P,A,F]=await Promise.all(['app','auth','firestore'].map(m=>import(V+m+'.js')));
      const app=P.initializeApp(cfg),auth=A.getAuth(app),fs=F.initializeFirestore(app,{ignoreUndefinedProperties:true,localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});let dentro=false;
      salir=async()=>{await A.signOut(auth);location.reload()};
      A.onAuthStateChanged(auth,u=>{if(u&&!dentro){dentro=true;db=firestore(fs,F,u.uid);main().innerHTML='<p class="w" style="padding-block:40px">Cargando tus datos…</p>';pie();start({})}else if(!u&&dentro)location.reload();else if(!u)entrar(A,auth)})
    }catch(x){main().innerHTML='<p class="w" style="padding-block:40px">No se pudo conectar con Firebase. Revisa tu conexión y los datos de config.js.</p>';console.error(x)}}}};
// Tasas: BCV desde DolarApi y USDT de Binance P2P desde CriptoYa (servicios públicos de terceros)
window.tasaWeb=async()=>{
  const j=async u=>{const r=await fetch(u,{cache:'no-store',signal:AbortSignal.timeout(12000)});if(!r.ok)throw 0;return r.json()};
  const[d,b]=await Promise.allSettled([j('https://ve.dolarapi.com/v1/dolares'),j('https://criptoya.com/api/binancep2p/USDT/VES/1')]),D=d.value||[],o=D.find(x=>x.fuente=='oficial'),p=D.find(x=>x.fuente=='paralelo'),q=b.value;
  const c=q?.ask>0&&q?.bid>0?{p2p:Math.round((q.ask+q.bid)*50)/100,c:q.ask,v:q.bid}:{p2p:p?.promedio};
  return{bcv:o?.promedio,...c,src:[o&&'BCV: DolarApi',c.c?'P2P: CriptoYa':c.p2p&&'Paralelo: DolarApi'].filter(Boolean).join(', ')}};
if('serviceWorker'in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
