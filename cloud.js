// STC · nube del cuerpo técnico (Firebase: inicio de sesión con Google + Firestore).
// Cada clave «pizarra…» de localStorage es un documento de equipos/{equipo}/datos (troceado si es muy grande).
// La pizarra no sabe nada de esto: lee y escribe en localStorage como siempre.
const FB_VERSION="12.19.0";
const CONFIG={
  apiKey:"AIzaSyCKQied9hLnjZ-u5teuCiRwvyOXp4Q7qqE",
  authDomain:"pizarra-5bcfc.firebaseapp.com",
  projectId:"pizarra-5bcfc",
  storageBucket:"pizarra-5bcfc.firebasestorage.app",
  messagingSenderId:"1064006517110",
  appId:"1:1064006517110:web:64cf68924bddb1f0387a57"
};
const TEAM_NAME="Stadium Casablanca · Juvenil B";
const SEASON="2026/27";
const CHUNK=250000;          // caracteres por documento: aun con 3 bytes por carácter queda por debajo de 1 MiB
const PUSH_DELAY=1200;       // ms de espera antes de subir (agrupa las escrituras seguidas)
const META_KEY="stcSync.v1"; // no empieza por «pizarra»: no se sube

const S=window.STC_STORE;
let fb=null,auth=null,db=null,user=null,eid=null,team=null;
let status="loading",err="",info="",lastSync=null,ready=false;
let unsubData=null,unsubTeam=null,armWipe=false,busy=false;
const pending=new Set(),timers=new Map(),remoteN={},present=new Set();
let meta=loadMeta();

function loadMeta(){try{const m=JSON.parse(localStorage.getItem(META_KEY)||"null");if(m&&typeof m==="object")return {uid:m.uid||null,eid:m.eid||null,synced:m.synced||{}};}catch(e){}return {uid:null,eid:null,synced:{}};}
function saveMeta(){try{localStorage.setItem(META_KEY,JSON.stringify(meta));}catch(e){}}
const esc=t=>String(t??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function msg(e){
  const c=(e&&e.code)||"";
  if(c==="auth/unauthorized-domain")return "Falta autorizar este dominio en Firebase: Authentication → Configuración → Dominios autorizados.";
  if(c==="auth/popup-closed-by-user"||c==="auth/cancelled-popup-request")return "";
  if(c==="auth/network-request-failed"||c==="unavailable")return "Sin conexión. Vuelve a intentarlo cuando tengas internet.";
  if(c==="permission-denied")return "La nube ha rechazado el acceso. Revisa que las reglas de Firestore estén publicadas.";
  return (e&&e.message)||String(e);
}
async function loadFb(){
  if(window.STC_FAKE_FB)return window.STC_FAKE_FB;
  const b=`https://www.gstatic.com/firebasejs/${FB_VERSION}/`;
  const [a,au,fs]=await Promise.all([import(b+"firebase-app.js"),import(b+"firebase-auth.js"),import(b+"firebase-firestore.js")]);
  return {...a,...au,...fs};
}

// ---------------------------------------------------------------- arranque
async function init(){
  paint();
  try{fb=await loadFb();}catch(e){status="nosdk";paint();return;}
  try{
    const app=fb.initializeApp(CONFIG);
    auth=fb.getAuth(app);
    try{db=fb.initializeFirestore(app,{localCache:fb.persistentLocalCache({tabManager:fb.persistentMultipleTabManager()})});}
    catch(e){db=fb.getFirestore(app);}
    try{await fb.getRedirectResult(auth);}catch(e){err=msg(e);}
    fb.onAuthStateChanged(auth,u=>{user=u;afterAuth().catch(e=>{err=msg(e);paint();});});
  }catch(e){status="nosdk";err=msg(e);paint();}
}
async function afterAuth(){
  stopSync();
  if(!user){status="signedout";paint();return;}
  if(meta.uid!==user.uid){meta={uid:user.uid,eid:null,synced:{}};saveMeta();}
  status="checking";paint();
  const u=await fb.getDoc(fb.doc(db,"usuarios",user.uid));
  const e=u.exists()?u.data().equipo:null;
  if(e)connect(e);else{status="noteam";paint();}
}

// ---------------------------------------------------------------- equipo
async function createTeam(){
  busy=true;err="";paint();
  try{
    const ref=fb.doc(fb.collection(db,"equipos"));
    await fb.setDoc(ref,{nombre:TEAM_NAME,temporada:SEASON,owner:user.uid,abierto:true,miembros:[user.uid],
      perfiles:{[user.uid]:{nombre:user.displayName||"",email:user.email||"",rol:"entrenador"}},creado:fb.serverTimestamp()});
    await fb.setDoc(fb.doc(db,"usuarios",user.uid),{equipo:ref.id});
    meta.synced={};saveMeta();
    connect(ref.id);
  }catch(e){err=msg(e);}
  busy=false;paint();
}
async function joinTeam(code){
  code=String(code||"").trim();if(!code){err="Escribe el código del equipo.";paint();return;}
  busy=true;err="";paint();
  try{
    await fb.updateDoc(fb.doc(db,"equipos",code),{miembros:fb.arrayUnion(user.uid),
      ["perfiles."+user.uid]:{nombre:user.displayName||"",email:user.email||"",rol:"ayudante"}});
    await fb.setDoc(fb.doc(db,"usuarios",user.uid),{equipo:code});
    meta.synced={};saveMeta();   // dispositivo nuevo en este equipo: manda la nube
    connect(code);
  }catch(e){const c=e&&e.code;err=(c==="permission-denied"||c==="not-found"||c==="invalid-argument")?"Ese código no corresponde a ningún equipo abierto. Pídeselo otra vez al entrenador.":msg(e);}
  busy=false;paint();
}
async function toggleOpen(){try{await fb.updateDoc(fb.doc(db,"equipos",eid),{abierto:!(team&&team.abierto)});}catch(e){err=msg(e);paint();}}

// ---------------------------------------------------------------- sincronización
function connect(e){
  stopSync();
  if(meta.eid!==e){meta.eid=e;meta.synced={};saveMeta();}
  eid=e;status="connecting";ready=false;paint();
  unsubTeam=fb.onSnapshot(fb.doc(db,"equipos",eid),d=>{team=d.exists()?d.data():null;paint();},
    ex=>{err=msg(ex);status="noteam";stopSync();paint();});
  unsubData=fb.onSnapshot(fb.collection(db,"equipos",eid,"datos"),{includeMetadataChanges:true},onData,
    ex=>{err=msg(ex);paint();});
}
function stopSync(){
  if(unsubData){unsubData();unsubData=null;}if(unsubTeam){unsubTeam();unsubTeam=null;}
  timers.forEach(t=>clearTimeout(t));timers.clear();pending.clear();
  eid=null;team=null;ready=false;
}
// junta los trozos: clave -> {v,h,n}
function assemble(docs){
  const main={},parts={};present.clear();
  docs.forEach(d=>{const id=d.id,x=d.data();const i=id.lastIndexOf("~");
    if(i>0&&/^\d+$/.test(id.slice(i+1)))(parts[id.slice(0,i)]=parts[id.slice(0,i)]||{})[+id.slice(i+1)]=x;else{main[id]=x;present.add(id);}});
  const out=new Map();
  Object.keys(main).forEach(k=>{const m=main[k];const n=m.n|0;const ps=parts[k]||{};let v="";
    for(let i=0;i<n;i++){const p=ps[i];if(!p||p.h!==m.h)return;v+=p.v;}
    remoteN[k]=n;out.set(k,{v,h:m.h,n});});
  return out;
}
function localHash(k){const v=S.get(k);return v==null?null:S.hash(S.shared(k,v));}
function onData(snap){
  if(snap.metadata.fromCache&&!ready)return;          // primero, la versión del servidor
  if(snap.metadata.hasPendingWrites)return;            // es nuestro propio cambio
  const remote=assemble(snap.docs);
  let changed=false;
  if(!ready){
    // primera sincronización de este dispositivo con el equipo
    const keys=new Set([...S.keys(),...remote.keys()]);
    keys.forEach(k=>{
      const r=remote.get(k),lh=localHash(k),sh=meta.synced[k];
      if(r){
        if(lh===r.h)meta.synced[k]=r.h;
        else if(lh!=null&&sh&&lh!==sh){                                 // aquí hay cambios sin subir
          if(r.h===sh)schedulePush(k,0);                                // solo ha cambiado aquí
          else{mergeLocal(k,r);changed=true;}}                          // han cambiado los dos: se juntan
        else{applyRemote(k,r);changed=true;}                            // manda la nube
      }else if(lh!=null&&!present.has(k)){
        if(sh){S.setQuiet(k,null);delete meta.synced[k];changed=true;} // se borró en la nube
        else schedulePush(k,0);                                         // dato nuevo de este dispositivo
      }
    });
    ready=true;status="connected";
  }else{
    remote.forEach((r,k)=>{if(pending.has(k))return;const lh=localHash(k);
      if(r.h===lh||r.h===meta.synced[k]){meta.synced[k]=r.h;return;}
      if(lh!=null&&meta.synced[k]&&lh!==meta.synced[k]){mergeLocal(k,r);changed=true;return;} // cambios aquí sin subir: no se pisan
      applyRemote(k,r);changed=true;});
    Object.keys(meta.synced).forEach(k=>{if(!present.has(k)&&!pending.has(k)&&S.get(k)!=null){S.setQuiet(k,null);delete meta.synced[k];changed=true;}});
  }
  saveMeta();lastSync=new Date();
  if(changed)scheduleReload();
  paint();
}
function applyRemote(k,r){S.setQuiet(k,S.mergeIn(k,r.v,S.get(k)));meta.synced[k]=r.h;}
// (24-dic) si este dispositivo tiene cambios sin subir y la nube también ha cambiado, se juntan los dos:
// en lo que choca manda lo de aquí (es lo que se acaba de apuntar) y las listas van enteras de aquí. Luego se sube.
function deepMerge(r,l){if(l&&r&&typeof l==="object"&&typeof r==="object"&&!Array.isArray(l)&&!Array.isArray(r)){const o={...r};for(const k in l)o[k]=Object.prototype.hasOwnProperty.call(r,k)?deepMerge(r[k],l[k]):l[k];return o;}return l;}
function mergeLocal(k,r){const lv=S.get(k);let v=lv;try{v=JSON.stringify(deepMerge(JSON.parse(r.v),JSON.parse(lv)));}catch(e){}
  S.setQuiet(k,v);meta.synced[k]=r.h;schedulePush(k,0);}
function schedulePush(k,delay){
  if(!eid)return;pending.add(k);
  clearTimeout(timers.get(k));
  timers.set(k,setTimeout(()=>{timers.delete(k);push(k).catch(e=>{err=msg(e);pending.delete(k);paint();
    // sin cobertura o el servidor ocupado: se vuelve a intentar (antes se quedaba sin subir hasta el siguiente cambio)
    if(/unavailable|deadline|aborted|internal|resource|network|offline/i.test(((e&&e.code)||"")+" "+((e&&e.message)||"")))schedulePush(k,8000);});},delay==null?PUSH_DELAY:delay));
  paint();
}
async function push(k){
  if(!eid){pending.delete(k);return;}
  const e=eid,col=fb.collection(db,"equipos",e,"datos");
  const v=S.get(k);
  const b=fb.writeBatch(db);
  const prevN=remoteN[k]||0;
  if(v==null){
    if(meta.synced[k]==null&&!prevN){pending.delete(k);paint();return;}
    b.delete(fb.doc(col,k));for(let i=0;i<Math.max(prevN,1);i++)b.delete(fb.doc(col,k+"~"+i));
    await b.commit();delete meta.synced[k];remoteN[k]=0;
  }else{
    const sv=S.shared(k,v),h=S.hash(sv);
    if(meta.synced[k]===h){pending.delete(k);paint();return;}
    const parts=[];for(let i=0,j;i<sv.length;i=j){j=Math.min(i+CHUNK,sv.length);const c=sv.charCodeAt(j-1);if(j<sv.length&&c>=0xD800&&c<=0xDBFF)j--;parts.push(sv.slice(i,j));}
    if(!parts.length)parts.push("");
    b.set(fb.doc(col,k),{n:parts.length,h,t:fb.serverTimestamp(),by:user?user.uid:null});
    parts.forEach((p,i)=>b.set(fb.doc(col,k+"~"+i),{v:p,h}));
    for(let i=parts.length;i<prevN;i++)b.delete(fb.doc(col,k+"~"+i));
    await b.commit();meta.synced[k]=h;remoteN[k]=parts.length;
  }
  if(eid===e){saveMeta();lastSync=new Date();}
  pending.delete(k);
  // si mientras subía se volvió a cambiar, se sube otra vez
  if(localHash(k)!==meta.synced[k]&&S.get(k)!=null)schedulePush(k);
  paint();
}
S.onLocalChange(k=>{if(eid&&ready)schedulePush(k);});

let reloadTimer=null;
function scheduleReload(){clearTimeout(reloadTimer);reloadTimer=setTimeout(tryReload,250);}
function tryReload(){
  const a=document.activeElement;
  if(a&&(a.tagName==="TEXTAREA"||a.tagName==="SELECT"||(a.tagName==="INPUT"&&!/^(button|file|checkbox|radio)$/.test(a.type)))){reloadTimer=setTimeout(tryReload,1000);return;}
  if(window.STC_reload)window.STC_reload();
}

// ---------------------------------------------------------------- acciones
async function signIn(){
  err="";busy=true;paint();
  const prov=new fb.GoogleAuthProvider();prov.setCustomParameters({prompt:"select_account"});
  try{await fb.signInWithPopup(auth,prov);}
  catch(e){const c=e&&e.code;
    if(c==="auth/popup-blocked"||c==="auth/operation-not-supported-in-this-environment"){try{await fb.signInWithRedirect(auth,prov);}catch(e2){err=msg(e2);}}
    else err=msg(e);}
  busy=false;paint();
}
async function signOutNow(){try{stopSync();await fb.signOut(auth);}catch(e){err=msg(e);}paint();}
function wipeDevice(){
  if(!armWipe){armWipe=true;paint();setTimeout(()=>{armWipe=false;paint();},5000);return;}
  armWipe=false;stopSync();S.keys().forEach(k=>S.setQuiet(k,null));meta={uid:null,eid:null,synced:{}};saveMeta();
  Promise.resolve().then(()=>auth&&fb.signOut(auth)).catch(()=>{}).finally(()=>location.reload());
}
function copyCode(btn){const t=eid||"";const ok=()=>{btn.textContent="Copiado";setTimeout(()=>{btn.textContent="Copiar código";},1600);};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,()=>{info="Código: "+t;paint();});else{info="Código: "+t;paint();}}

// ---------------------------------------------------------------- pintar en la portada
function hhmm(d){return d?d.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"}):"";}
function paintSum(){const el=document.getElementById("cloudSum");
  // el engranaje de la portada lleva un punto si la nube pide atención (sin cuenta, sin equipo o error)
  const need=!!err||status==="signedout"||status==="noteam";document.querySelectorAll(".hmgear").forEach(g=>{g.classList.toggle("warn",need);g.title=need?"Ajustes · la nube pide atención":"Ajustes";});
  if(!el)return;
  el.textContent=err?"revisa el aviso":status==="connected"?(pending.size?"subiendo cambios…":`sincronizado${lastSync?" a las "+hhmm(lastSync):""}`):status==="connecting"?"sincronizando…":
    status==="signedout"?"sin cuenta: los datos solo están en este dispositivo":status==="noteam"?"falta crear o unirse al equipo":status==="nosdk"?"sin conexión con la nube":"conectando…";
}
function paint(){
  paintSum();
  const box=document.getElementById("cloudBox");if(!box)return;
  const B=(act,t,cls)=>`<button type="button" class="btn ${cls||""}" data-cloud="${act}"${busy?" disabled":""}>${t}</button>`;
  let h="";
  if(status==="loading"||status==="checking")h=`<p class="cl-t">Conectando con la nube…</p>`;
  else if(status==="nosdk")h=`<p class="cl-t"><b>Sin conexión con la nube.</b> Trabajas en este dispositivo; al volver la conexión, recarga la app para sincronizar.</p>`;
  else if(status==="signedout")h=`<p class="cl-t"><b>Tus datos están solo en este dispositivo.</b> Entra con tu cuenta de Google para guardarlos en la nube y compartirlos con el cuerpo técnico.</p><div class="cl-row">${B("signin","Entrar con Google","primary")}</div>`;
  else if(status==="noteam")h=`<p class="cl-t">Hola, <b>${esc(user&&user.displayName||"")}</b>. Crea el equipo, o únete con el código que te pase el entrenador.</p>
    <div class="cl-row">${B("create","Crear equipo","primary")}<input class="txtin cl-code" id="clCode" placeholder="Código del equipo" autocomplete="off" spellcheck="false">${B("join","Unirme")}</div>
    <div class="cl-row">${B("signout","Cerrar sesión")}</div>`;
  else{
    const n=team&&team.miembros?team.miembros.length:1;const owner=team&&user&&team.owner===user.uid;
    const names=team&&team.perfiles?Object.values(team.perfiles).map(p=>p.nombre||p.email).filter(Boolean).join(", "):"";
    const sync=status==="connecting"?"Sincronizando…":pending.size?"Subiendo cambios…":lastSync?`Sincronizado a las ${hhmm(lastSync)}`:"Sincronizado";
    h=`<p class="cl-t"><b>${esc(team&&team.nombre||TEAM_NAME)}</b> · ${n} ${n===1?"miembro":"miembros"}${names?` (${esc(names)})`:""}<br><span class="cl-s">${sync}${user?` · ${esc(user.email||"")}`:""}</span></p>
      <div class="cl-row">${B("copy","Copiar código")}${owner?B("open",team&&team.abierto?"Cerrar invitaciones":"Abrir invitaciones"):""}${B("signout","Cerrar sesión")}</div>
      ${owner?`<p class="cl-s">Para que entre el resto del cuerpo técnico: pásales el código. ${team&&team.abierto?"Las invitaciones están abiertas; ciérralas cuando estéis todos.":"Las invitaciones están cerradas: nadie más puede unirse."}</p>`:""}`;
  }
  h+=`<div class="cl-row cl-foot"><button type="button" class="cl-link" data-cloud="wipe">${armWipe?"Pulsa otra vez: se borran los datos de este dispositivo":"Borrar los datos de este dispositivo"}</button></div>`;
  if(err)h+=`<p class="cl-err">${esc(err)}</p>`;
  if(info)h+=`<p class="cl-s">${esc(info)}</p>`;
  const old=document.getElementById("clCode");const keep=old?old.value:"";const foc=old&&document.activeElement===old;
  box.innerHTML=`<div class="cl-ic" aria-hidden="true">☁️</div><div class="cl-body">${h}</div>`;
  const nw=document.getElementById("clCode");if(nw&&keep){nw.value=keep;if(foc)nw.focus();}
}
window.STC_cloudPaint=paint;
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-cloud]");if(!b)return;const a=b.dataset.cloud;
  if(a==="signin")signIn();else if(a==="signout")signOutNow();else if(a==="create")createTeam();
  else if(a==="join"){const i=document.getElementById("clCode");joinTeam(i&&i.value);}
  else if(a==="copy")copyCode(b);else if(a==="open")toggleOpen();else if(a==="wipe")wipeDevice();
});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target&&e.target.id==="clCode"){e.preventDefault();joinTeam(e.target.value);}});
// estado para las pruebas
window.STC_CLOUD={get status(){return status;},get eid(){return eid;},get pending(){return pending.size;},get ready(){return ready;},get err(){return err;}};
init();
