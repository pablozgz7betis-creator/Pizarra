// ================================================================ PORTADA: bloques principales, escudo, iconos de pestañas
let homeMsg="",hmFiles="",hmExpMsg="",hmImp=null;
const HM_UP=`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg>`;
const HM_ICONS={
 home:`<rect x="8" y="8" width="20" height="20" rx="4"/><rect x="36" y="8" width="20" height="20" rx="4"/><rect x="8" y="36" width="20" height="20" rx="4"/><rect x="36" y="36" width="20" height="20" rx="4"/>`,
 once:`<rect x="11" y="4" width="42" height="56" rx="4"/><path d="M11 32H53"/><circle cx="32" cy="32" r="5"/><path d="M24 60v-6h16v6M24 4v6h16V4"/><g fill="currentColor" stroke="none"><circle cx="19" cy="49" r="2.8"/><circle cx="27.5" cy="51" r="2.8"/><circle cx="36.5" cy="51" r="2.8"/><circle cx="45" cy="49" r="2.8"/><circle cx="21" cy="40" r="2.8"/><circle cx="43" cy="40" r="2.8"/><circle cx="32" cy="42" r="2.8"/><circle cx="19" cy="20" r="2.8"/><circle cx="32" cy="17" r="2.8"/><circle cx="45" cy="20" r="2.8"/></g>`,
 abp:`<path d="M6 56H58"/><path d="M16 56V7"/><path d="M16 8L45 15.5L16 23Z" fill="currentColor"/><path d="M31 56A15 15 0 0 0 16 41"/><circle cx="44" cy="47" r="6.5"/>`,
 ej:`<path d="M7 56H57"/><path d="M14 56L28 9H36L50 56Z"/><path d="M23 27H41M18.5 42H45.5"/>`,
 rival:`<circle cx="18" cy="44" r="11"/><circle cx="46" cy="44" r="11"/><path d="M9 38L16 13H26L29.5 33M55 38L48 13H38L34.5 33"/><path d="M29.5 31H34.5V41H29.5Z"/>`
};
const HM_SVG=(k,cls)=>`<svg class="${cls||""}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${HM_ICONS[k]}</svg>`;
// escudo: si el artefacto tiene escudo.png, se usa; si no, un monograma provisional
const HM_CREST_SVG=`<svg viewBox="0 0 64 72" aria-hidden="true" focusable="false"><path d="M32 3L59 11V34C59 52 47 63 32 69C17 63 5 52 5 34V11Z" fill="#1E5631" stroke="#fff" stroke-width="3"/><path d="M32 10L52.5 16V34C52.5 47.5 43.5 56 32 61.5C20.5 56 11.5 47.5 11.5 34V16Z" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/><text x="32" y="43" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,Arial,sans-serif" font-weight="700" font-size="21" letter-spacing="1" fill="#fff">STC</text></svg>`;
let HM_CREST_OK=false;
function hmCrest(){return HM_CREST_OK?`<img src="escudo.png" alt="Escudo del Stadium Casablanca">`:HM_CREST_SVG;}
function hmPaintCrests(){document.querySelectorAll(".crestslot").forEach(n=>{n.innerHTML=hmCrest();});}
(()=>{try{const i=new Image();i.onload=()=>{HM_CREST_OK=true;hmPaintCrests();};i.src="escudo.png";}catch(e){}})();

const HM_SEC=[
 {k:"once",tab:"once",t:"Alineación",ic:"once",d:"El once, los roles y cada fase: con balón, bloque medio y presión alta. Imagen para el grupo."},
 {k:"abp",tab:"abp",t:"ABP",ic:"abp",d:"Córners, faltas y saques de banda, a favor y en contra, con quién va a cada puesto."},
 {k:"ej",tab:"ej",t:"Entrenamientos",ic:"ej",d:"La semana del calendario, la sesión del día y la base de datos de ejercicios."},
 {k:"rival",tab:"rival",t:"Scouting",ic:"rival",d:"Guía de ojeo, ficha del rival, plan de partido y registro en directo."}
];
const HM_TABCOL={tabHome:"var(--s-home)",tabOnce:"var(--s-once)",tabAbp:"var(--s-abp)",tabEj:"#FF8A7A",tabRival:"#8DB8F0"};
const HM_TABIC={tabHome:"home",tabOnce:"once",tabAbp:"abp",tabEj:"ej",tabRival:"rival"};

function hmStatus(k){try{
  if(k==="once"){const ex=DATA&&DATA.source==="excel";const n=DATA&&DATA.players?DATA.players.length:0;const out=typeof unavailable!=="undefined"&&unavailable?unavailable.size:0;
    return ex?`${sys} · ${n} jugadores${out?` · ${out} no disponible${out>1?"s":""}`:""}`:`${sys} · datos de ejemplo: carga tu Excel de plantilla`;}
  if(k==="abp")return "Jugadas a favor y en contra con su reparto de puestos";
  if(k==="ej"){const parts=[];
    parts.push(EJ&&EJ.source==="excel"?`${EJ.items.length} ejercicios en la BBDD`:"BBDD de ejemplo: carga la tuya");
    if(PLN&&PLN.cal&&Array.isArray(PLN.cal.sessions)){const t=new Date();const iso=`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;
      const nx=PLN.cal.sessions.find(s=>s.date>=iso&&s.items&&s.items.length);if(nx){const d=new Date(nx.date+"T12:00:00");parts.push(`próxima sesión ${d.toLocaleDateString("es-ES",{weekday:"short",day:"numeric",month:"short"})}`);}}
    else parts.push("sin calendario cargado");
    if(sess&&sess.items&&sess.items.length)parts.push(`sesión en preparación: ${sess.items.length} tarea${sess.items.length>1?"s":""}`);
    return parts.join(" · ");}
  if(k==="rival"){const fx=rvNextFixture();if(fx&&fx.retirado)return `Esta semana descansamos (${fx.txt})`;const n=rvAutoNext();if(!n)return "";const f=rvFicha(n);const l=rvNextLeg(f);return `Próximo: ${n}${l?` · ${l.txt} · ${l.casa?"en casa":"fuera"}`:""}${f.sistema?` · ${f.sistema}`:""}`;}
 }catch(e){}return "";}
function hmQuick(k){
  if(k==="once")return [["ph:dibujo","Dibujo"],["ph:ataque","Con balón"],["ph:bloque","Bloque medio"],["ph:presion","Presión alta"]];
  if(k==="abp")return [["go:abp","A favor"],["go:abpd","En contra"]];
  if(k==="ej")return [["ej:#wk","Semana"],["ej:#sess","Sesión"],["ej:.ejmain","Ejercicios"]];
  if(k==="rival")return [["rv:ficha","Ficha"],["rv:plan","Plan de partido"],["rv:live","En el partido"],["rv:guia","Guía"]];
  return [];}
function renderHome(){const box=$("#viewHome");if(!box)return;
  let nx="";try{const L=RVS.live;const g=k=>L.ev.filter(e=>e.k===k).length;
    if(L&&L.rival&&(L.running||(L.ev.length&&rvSecs()>0))){nx=`<div class="hnext live"><span class="k">Partido en curso</span><b>${esc(L.rival)} · ${g("golNos")}-${g("golEllos")}</b><span>${L.half}ª parte · minuto ${rvAbs(L.half,rvMinNow())}′${L.running?"":" · reloj parado"}</span><div class="row"><button type="button" class="btn primary" data-hq="rv:live">Volver al registro</button></div></div>`;}
    else{const fx=rvNextFixture();
     if(fx&&fx.retirado)nx=`<div class="hnext rest"><span class="k">Esta semana</span><b>Descanso</b><span>${esc(fx.txt)} · ${esc(fx.r)} se ha retirado</span>
        <div class="row"><button type="button" class="btn" data-hq="ej:#wk">Ver la semana</button></div></div>`;
     else{const n=rvAutoNext();if(n){const f=rvFicha(n);const l=rvNextLeg(f);
      nx=`<div class="hnext"><span class="k">Próximo partido</span><b>${stcCrest(n)}${esc(n)}</b><span>${l?`${esc(l.txt)} · ${l.casa?"en casa":"fuera"}`:""}${f.sistema?` · ${esc(f.sistema)}`:""}${f.resIda&&l&&l.k==="Vuelta"?` · ida ${esc(f.resIda)}`:""}</span>
        <div class="row"><button type="button" class="btn primary" data-hq="rv:plan">Plan de partido</button><button type="button" class="btn" data-hq="rv:ficha">Ficha</button></div></div>`;}}}}catch(e){}
  box.innerHTML=`${homeMsg?`<div class="banner"><b>Aviso.</b><span>${esc(homeMsg)}</span></div>`:""}
   <section class="hero" aria-label="Equipo"><div class="crestslot">${hmCrest()}</div>
    <div class="htxt"><div class="club">Stadium Casablanca</div><h2>Juvenil B</h2><p>Primera Juvenil · Temporada 26/27</p>
     <div class="hload"><label class="btn primary" for="fileIn">${HM_UP}Cargar documentos</label><button type="button" class="btn" data-hq="export">Exportar copia</button><label class="btn" for="impIn">Importar copia</label><input type="file" id="impIn" accept=".json,application/json" hidden>${hmFiles&&!homeMsg?`<span class="hok">${esc(hmFiles)}</span>`:""}${hmExpMsg?`<span class="hok">${esc(hmExpMsg)}</span>`:""}</div></div>${nx}</section>
   ${hmImp?`<div class="banner"><b>¿Importar la copia del ${esc(hmImp.fecha)}?</b><span>Sustituye ${hmImp.n} ${hmImp.n===1?"bloque":"bloques"} de datos de este dispositivo${window.STC_CLOUD&&STC_CLOUD.eid?" y de la nube del equipo":""}.</span><button type="button" class="btn primary" data-hq="impok">Importar</button><button type="button" class="btn" data-hq="impno">Cancelar</button></div>`:""}
   <section class="cloudbox" id="cloudBox" aria-label="Nube del cuerpo técnico" aria-live="polite"></section>
   <div class="hgrid">${HM_SEC.map(s=>`<article class="hcard ${s.k}">
     ${HM_SVG(s.ic,"hwm")}
     <button type="button" class="hmain" data-go="${s.tab}">${HM_SVG(s.ic,"hico")}<h2>${s.t}</h2><p>${s.d}</p><span class="st">${esc(hmStatus(s.k))}</span></button>
     <div class="hq">${hmQuick(s.k).map(([a,t])=>`<button type="button" data-hq="${a}">${t}</button>`).join("")}</div></article>`).join("")}</div>
   <p class="hfoot">«Cargar documentos» admite la plantilla, el calendario, la planificación y la BBDD de ejercicios, varios a la vez. Los datos se guardan en este dispositivo y, si entras con tu cuenta, en la nube del equipo.</p>`;
  if(window.STC_cloudPaint)window.STC_cloudPaint();}
function hmGo(a){const [kind,v]=a.split(":");
  if(kind==="go"){setTab(v);}
  else if(kind==="ph"){try{phase=v;}catch(e){}setTab("once");try{render();}catch(e){}}
  else if(kind==="ej"){setTab("ej");const el=document.querySelector(v);if(el)setTimeout(()=>el.scrollIntoView({behavior:"smooth",block:"start"}),30);return;}
  else if(kind==="rv"){try{RVS.sub=v;saveRival();}catch(e){}setTab("rival");}
  window.scrollTo({top:0});}
// copia de seguridad: todo lo que la pizarra guarda en este navegador, en un JSON
async function hmExport(b){
  const claves={};let n=0,bytes=0;
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/^pizarra/i.test(k)){const v=localStorage.getItem(k);claves[k]=v;n++;bytes+=v?v.length:0;}}}catch(e){}
  if(!n){hmExpMsg="En este dispositivo no hay datos guardados de la pizarra. Exporta desde el móvil u ordenador donde la usas.";renderHome();return;}
  const d=new Date();const hoy=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  const txt=JSON.stringify({app:"pizarra-stc",formato:1,exportado:d.toISOString(),claves});
  const fn=`pizarra-stc-copia-${hoy}.json`;const kb=Math.max(1,Math.round(txt.length/1024));
  b.disabled=true;b.textContent="Preparando…";
  let ok=false,code="";
  try{const dl=typeof DLP!=="undefined"?await DLP:null;if(dl){await dl.save({filename:fn,data:new Blob([txt],{type:"application/json"})});ok=true;}}
  catch(err){code=(err&&err.code)||"error";}
  if(ok)hmExpMsg=`Copia lista: ${fn} · ${n} bloques de datos · ${kb} KB.`;
  else if(code==="declined")hmExpMsg="Descarga cancelada.";
  else{try{await navigator.clipboard.writeText(txt);hmExpMsg=`Aquí no se puede descargar: he copiado la copia (${n} bloques · ${kb} KB) al portapapeles. Pégala ya en un correo o una nota para guardarla.`;}
    catch(e){hmExpMsg="Aquí no se puede descargar ni copiar. Prueba desde el ordenador.";}}
  renderHome();
}
// importar una copia (la del artefacto de claude.ai o la de otro dispositivo)
function hmReadCopy(file){
  const r=new FileReader();
  r.onload=()=>{try{const d=JSON.parse(String(r.result||""));
      if(!d||d.app!=="pizarra-stc"||!d.claves||typeof d.claves!=="object")throw new Error("Este archivo no es una copia de la pizarra.");
      const claves={};Object.keys(d.claves).forEach(k=>{if(/^pizarra/.test(k)&&typeof d.claves[k]==="string")claves[k]=d.claves[k];});
      const n=Object.keys(claves).length;if(!n)throw new Error("La copia está vacía.");
      hmImp={claves,n,fecha:d.exportado?new Date(d.exportado).toLocaleDateString("es-ES"):"archivo"};homeMsg="";}
    catch(e){hmImp=null;homeMsg=e.message||String(e);}
    renderHome();};
  r.onerror=()=>{homeMsg="No se ha podido leer el archivo.";renderHome();};
  r.readAsText(file);
}
$("#viewHome").addEventListener("change",e=>{if(e.target.id!=="impIn")return;const f=e.target.files&&e.target.files[0];e.target.value="";if(f)hmReadCopy(f);});
$("#viewHome").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
  if(b.dataset.hq==="export"){hmExport(b);return;}
  if(b.dataset.hq==="impno"){hmImp=null;renderHome();return;}
  if(b.dataset.hq==="impok"&&hmImp){const c=hmImp.claves,n=hmImp.n;hmImp=null;
    // una copia sin las jugadas de ABP no borra las que ya hay
    if(c["pizarraPriv.v1"]){try{const inc=JSON.parse(c["pizarraPriv.v1"]),cur=JSON.parse(localStorage.getItem("pizarraPriv.v1")||"null");
      if(inc&&cur){["plays","dplays"].forEach(k=>{if(!Array.isArray(inc[k])&&Array.isArray(cur[k]))inc[k]=cur[k];});c["pizarraPriv.v1"]=JSON.stringify(inc);}}catch(err){}}
    Object.keys(c).forEach(k=>{try{localStorage.setItem(k,c[k]);}catch(err){}});
    hmExpMsg=`Copia importada: ${n} ${n===1?"bloque":"bloques"} de datos.`;
    if(window.STC_reload)window.STC_reload();else renderHome();return;}
  if(b.dataset.go){setTab(b.dataset.go);window.scrollTo({top:0});return;}
  if(b.dataset.hq)hmGo(b.dataset.hq);});
// ABP: un solo bloque con «A favor / En contra»
$("#abpMode").addEventListener("click",e=>{const m=e.target.closest("button")?.dataset.m;if(m&&m!==tab)setTab(m);});
// barra de sección (fuera de la portada): volver al inicio y nombre del bloque
const HM_TITLES={once:["Alineación","once","var(--s-once)"],abp:["ABP","abp","var(--s-abp)"],abpd:["ABP","abp","var(--s-abp)"],ej:["Entrenamientos","ej","#FF8A7A"],rival:["Scouting","rival","#8DB8F0"]};
(()=>{const h=document.querySelector("header.top");if(!h)return;const d=document.createElement("div");d.className="secbar";d.id="secbar";h.insertBefore(d,h.firstChild);
  d.addEventListener("click",e=>{if(e.target.closest("[data-home]")){setTab("home");window.scrollTo({top:0});}});})();
function hmSecbar(){const d=$("#secbar");if(!d)return;const T=HM_TITLES[tab];if(!T){d.innerHTML="";return;}
  d.innerHTML=`<button type="button" class="back" data-home aria-label="Volver al inicio"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span class="crestslot">${hmCrest()}</span></button><h1 class="sectitle" style="--sc:${T[2]}">${HM_SVG(T[1],"sti")}${T[0]}</h1>`;}
$("#fileIn").addEventListener("change",e=>{const fs=[...(e.target.files||[])];if(!fs.length)return;
  homeMsg="";hmFiles="Cargado: "+fs.map(f=>f.name.replace(/\.[a-z0-9]+$/i,"")).join(" · ");
  setTimeout(()=>{if(tab==="home")renderHome();},1500);});
function afterTab(){document.body.dataset.tab=tab;if(tab!=="home"){homeMsg="";hmFiles="";hmExpMsg="";}const mm=$("#abpMode");if(mm)[...mm.children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===tab));hmSecbar();}
// iconos y color de cada pestaña
Object.entries(HM_TABIC).forEach(([id,ic])=>{const b=document.getElementById(id);if(!b)return;b.insertAdjacentHTML("afterbegin",HM_SVG(ic,"ti"));b.style.setProperty("--sc",HM_TABCOL[id]);});
hmPaintCrests();
afterTab();
if(tab==="home")renderHome();
// la portada refleja lo que cambie en otras pestañas (marcador en directo, Excel cargado)
setInterval(()=>{if(tab==="home"&&!document.hidden){const a=document.activeElement;if(!a||!$("#viewHome").contains(a))renderHome();}},30000);
