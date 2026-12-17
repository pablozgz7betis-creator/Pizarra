// ================================================================ PSICOLOGÍA: charlas, temas pendientes, avisos y conducta
// Datos en «pizarraPsi.v1» (los ve todo el cuerpo técnico). Son datos de menores: hechos y acuerdos, sin diagnósticos.
const LSPS="pizarraPsi.v1";
let PSI={v:1,charlas:[],temas:[],cond:{base:{},reg:[],cons:{}}},psSel="__grupo",psOpen="",psMsg="",psTab="vest",psView="lista",psFrom="vest",psAnim="";
function loadPsi(){try{const s=JSON.parse(localStorage.getItem(LSPS)||"null");if(s&&typeof s==="object")PSI={v:1,charlas:s.charlas||[],temas:s.temas||[],cond:{base:(s.cond&&s.cond.base)||{},reg:(s.cond&&s.cond.reg)||[],cons:(s.cond&&s.cond.cons)||{}}};}catch(e){}psMigrar();}
// las faltas sin avisar, los plantones y (desde el 17-dic) los retrasos se apuntan solo en Ausencias: aquí se leen, sin + ni −.
// Lo que se apuntó antes con los contadores de aquí pasa a Ausencias, en su día (también si llega de un dispositivo con la versión anterior).
const PS_DE_AUS=new Set(["F","P","R"]);
function psMigrar(){const c=PSI.cond;if(typeof AUS==="undefined"||!AUS||!AUS.reg)return;const mov=c.reg.filter(r=>PS_DE_AUS.has(r.t));if(!mov.length)return;
  mov.forEach(r=>{if(!r.fecha||!r.m)return;const t=r.t==="F"&&r.fecha==="2026-12-15"?"P":r.t;const d=AUS.reg[r.fecha]=AUS.reg[r.fecha]||{};if(t==="P"||!d[r.m])d[r.m]=t;});
  c.reg=c.reg.filter(r=>!PS_DE_AUS.has(r.t));saveAus();if(localStorage.getItem(LSPS))savePsi();}
function savePsi(){try{localStorage.setItem(LSPS,JSON.stringify(PSI));}catch(e){psMsg="No se ha podido guardar en este dispositivo.";}}
const PS_COND=[["F","Falta sin avisar",3],["P","Plantón",3],["R","Retraso",2],["M","Material sin recoger",2],["V","Móvil en el vestuario",2],["D","No ducharse",1],["E","Esfuerzo insuficiente",2],["X","Falta de respeto",3]];
// la falta de respeto no espera a acumularse: una sola ya pide hablar con él
const PS_COND_YA=new Set(["X"]);
const PS_EST=["Pendiente","Hecha","Cerrada"];
const PS_GRUPOS=["Toda la plantilla","Capitanes","Defensas","Medios","Delanteros","Porteros","Titulares","Suplentes"];
const psId=()=>"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const psHoy=()=>entIso(new Date());
const psAdd=(iso,d)=>{const x=new Date(iso+"T12:00:00");x.setDate(x.getDate()+d);return entIso(x);};

// ---------------------------------------------------------------- conducta: lo apuntado aquí + lo que vino del Excel + faltas sin avisar de Ausencias
function psCond(m){const t=Object.fromEntries(PS_COND.map(([k])=>[k,0]));const b=PSI.cond.base[m]||{};Object.keys(t).forEach(k=>t[k]+=b[k]||0);
  PSI.cond.reg.filter(r=>r.m===m&&!PS_DE_AUS.has(r.t)).forEach(r=>{if(t[r.t]!=null)t[r.t]++;});
  if(typeof AUS!=="undefined")Object.values(AUS.reg||{}).forEach(r=>{const c=r&&r[m];if(PS_DE_AUS.has(c))t[c]++;});
  const pts=-PS_COND.reduce((a,[k,,w])=>a+t[k]*w,0);return {t,pts};}
// ---------------------------------------------------------------- avisos de cada jugador (la «notificación» junto a su nombre)
function psAvisos(m){const out=[];const hoy=psHoy();
  PSI.charlas.filter(c=>c.tipo==="ind"&&c.m===m).forEach(c=>{
    if(c.estado==="Pendiente")out.push({k:"pend",t:`Charla pendiente: ${c.motivo||"sin motivo"}`,c:c.id});
    else if(c.estado==="Hecha"&&c.rev&&c.rev<=hoy&&!c.cumple)out.push({k:"rev",t:`Revisar el acuerdo (desde el ${anaFecha(c.rev)}): ${c.acuerdo||c.motivo||""}`,c:c.id});});
  PSI.temas.filter(x=>x.m===m&&!x.ok).forEach(x=>out.push({k:"tema",t:`Tema: ${x.txt}`}));
  const C=psCond(m);const last=PSI.charlas.filter(c=>c.m===m&&c.fecha).map(c=>c.fecha).sort().pop()||"";const reciente=last&&last>=psAdd(hoy,-14);
  const rep=PS_COND.filter(([k])=>C.t[k]>=3).map(([k,n])=>`${n.toLowerCase()} ×${C.t[k]}`);
  PSI.cond.reg.filter(r=>r.m===m&&PS_COND_YA.has(r.t)&&!(last&&last>=r.fecha)).forEach(r=>out.push({k:"cond",t:`${(PS_COND.find(x=>x[0]===r.t)||[0,r.t])[1]} el ${anaFecha(r.fecha)}${r.nota?`: ${r.nota}`:""}. Habla con él antes del próximo entreno`}));
  if((C.pts<=-6||rep.length)&&!reciente)out.push({k:"cond",t:`Conducta ${C.pts}${rep.length?` (${rep.join(", ")})`:""}: conviene hablar con él`});
  // faltas sin avisar recientes
  if(typeof AUS!=="undefined"){const f2=Object.entries(AUS.reg||{}).filter(([d,r])=>d>=psAdd(hoy,-14)&&r&&r[m]==="F").length;if(f2>=2)out.push({k:"aus",t:`${f2} faltas sin avisar en 2 semanas`});}
  return out;}
function psAvisosGrupo(){return PSI.charlas.filter(c=>c.tipo==="grp"&&c.estado==="Pendiente").length+PSI.temas.filter(x=>!x.m&&!x.ok).length;}
function psTotalAvisos(){return psPlayers().reduce((a,m)=>a+psAvisos(m).length,0)+psAvisosGrupo();}
function psPlayers(){return typeof anaPlayers==="function"?anaPlayers():[];}

// ---------------------------------------------------------------- importar del Excel de plantilla (solo si aquí aún no hay nada)
function psiFromWorkbook(wb,match){if(PSI.charlas.length||Object.keys(PSI.cond.base).length)return 0;let n=0;
  const C=sheetRows(wb,"CHARLAS INDIVIDUALES");const motes=new Set(psPlayers());const T=v=>v==null?"":String(v).replace(/\s+/g," ").trim();
  if(C){const hr=C.findIndex(r=>r&&/^fecha$/i.test(T(r[0]))&&/^jugador$/i.test(T(r[1])));
    if(hr>=0)C.slice(hr+1).forEach(r=>{if(!r||!T(r[1]))return;let m=T(r[1]).toUpperCase();if(!motes.has(m)){const mm=match&&match(T(r[1]));if(mm)m=mm;else if(!motes.has(m))return;}
      const est=T(r[11]);PSI.charlas.push({id:psId(),tipo:"ind",m,fecha:xlDate(r[0])||"",prio:T(r[2]),motivo:T(r[3]),preg:T(r[4]),msj:T(r[5]),dice:T(r[6]),acuerdo:T(r[7]),ind:T(r[8]),rev:xlDate(r[9])||"",cumple:T(r[10]),estado:PS_EST.includes(est)?est:"Pendiente"});n++;});}
  const D=sheetRows(wb,"DISCIPLINA");
  if(D&&match){const hr=D.findIndex(r=>r&&/^jugador$/i.test(T(r[0])));if(hr>=0)D.slice(hr+1).forEach(r=>{if(!r||!T(r[0]))return;const m=match(T(r[0]));if(!m)return;
    const b={};["F","R","M","V","D","E"].forEach((k,i)=>{const v=num(r[2+i]);if(v)b[k]=v;});if(Object.keys(b).length){PSI.cond.base[m]=b;n++;}
    const cons=T(r[9]);if(cons)PSI.cond.cons[m]=cons;});}
  if(n)savePsi();return n;}

// ---------------------------------------------------------------- pintar
const psStat=(m)=>{const C=psCond(m);return C.pts;};
// orden de Plantilla (el del Excel) y su línea
function psOrdered(){const ms=psPlayers();const ord=(typeof JUG!=="undefined"&&JUG&&JUG.order)||[];const ix=m=>{const i=ord.indexOf(m);return i<0?999+ms.indexOf(m):i;};return ms.slice().sort((a,b)=>ix(a)-ix(b));}
function psLine(m){const j=typeof JUG!=="undefined"&&JUG&&JUG.players&&JUG.players[m];if(j&&typeof PL_LINE==="function")return PL_LINE(j.dem);return typeof anaGK==="function"&&anaGK(m)?"POR":"";}
const PS_LINES=[["POR","Porteros"],["DEF","Defensas"],["MED","Medios"],["DEL","Delanteros"]];
// orden al deslizar en las ventanas: el Grupo y después los jugadores
const psSeq=()=>["__grupo",...psOrdered()];
const PS_BACK=`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`;
const psName=k=>k==="__grupo"?"Grupo":shortName(k);
function renderPsico(){const box=$("#viewPsico");if(!box)return;const ms=psPlayers();
  if(!ms.length){box.innerHTML=`<div class="banner"><b>Falta la plantilla.</b><span>Carga el Excel de plantilla para traer las charlas y la hoja de conductas.</span></div>`;return;}
  if(psSel!=="__grupo"&&!ms.includes(psSel)){psSel="__grupo";psView="lista";}
  const head=psMsg?`<div class="banner"><b>Aviso.</b><span>${esc(psMsg)}</span></div>`:"";psMsg="";
  if(psView==="win"){const Q=psSeq();const i=Q.indexOf(psSel);const pv=Q[(i-1+Q.length)%Q.length],nx=Q[(i+1)%Q.length];
    box.innerHTML=head+`<section class="card psdet pswin${psAnim?" "+psAnim:""}" id="psDet" aria-live="polite">
      <div class="plwinbar pswinbar"><button type="button" class="plback" data-psback="1">${PS_BACK}<span>${psFrom==="seg"?"Seguimiento":"Vestuario"}</span></button>
        <div class="psnav"><button type="button" class="btn" data-psnav="-1" aria-label="Anterior: ${esc(psName(pv))}">‹ ${esc(psName(pv))}</button><span class="muted">${i+1}/${Q.length}</span><button type="button" class="btn" data-psnav="1" aria-label="Siguiente: ${esc(psName(nx))}">${esc(psName(nx))} ›</button></div></div>
      ${psSel==="__grupo"?psGrupoHtml():psJugHtml(psSel)}</section>`;psAnim="";return;}
  if(psTab==="seg"){box.innerHTML=head+`<section class="card psseg">${psSegHtml()}</section>`;return;}
  if(psTab==="res"){box.innerHTML=head+`<section class="card psresc">${psResHtml()}</section>`;return;}
  // Vestuario: el Grupo arriba y los jugadores por líneas, una fila cada uno
  const ng=psAvisosGrupo();const ngc=PSI.charlas.filter(c=>c.tipo==="grp").length;
  const row=m=>{const A=psAvisos(m);const pts=psStat(m);const nc=PSI.charlas.filter(c=>c.tipo==="ind"&&c.m===m).length;
    return `<button type="button" class="psr2" data-ps="${esc(m)}"><span class="psr2-n"><b>${esc(shortName(m))}</b>${A.length?`<small>${esc(A[0].t)}</small>`:""}</span>
      <span class="psr2-a">${A.length?`<i class="psb2" title="${esc(A.map(a=>a.t).join(" · "))}">${A.length}</i>`:""}</span>
      <span class="psr2-c">${pts<0?`<span class="pspts ${pts<=-6?"lo":"mid"}">${pts}</span>`:""}</span>
      <span class="psr2-h">${nc||""}</span><span class="psr2-go" aria-hidden="true">›</span></button>`;};
  const ord=psOrdered();const grupos=PS_LINES.map(([k,t])=>[t,ord.filter(m=>psLine(m)===k)]).filter(([,L])=>L.length);const sueltos=ord.filter(m=>!PS_LINES.some(([k])=>psLine(m)===k));
  box.innerHTML=head+`<section class="card pslist2" aria-label="Vestuario">
      <button type="button" class="psr2 grp" data-ps="__grupo"><span class="psr2-n"><b>Grupo</b><small>Charlas y temas del equipo</small></span>
        <span class="psr2-a">${ng?`<i class="psb2" title="${ng} pendientes">${ng}</i>`:""}</span><span class="psr2-c"></span><span class="psr2-h">${ngc||""}</span><span class="psr2-go" aria-hidden="true">›</span></button>
      <div class="psr2 hdr" aria-hidden="true"><span class="psr2-n">Jugador</span><span class="psr2-a">Avisos</span><span class="psr2-c">Conducta</span><span class="psr2-h">Charlas</span><span class="psr2-go"></span></div>
      ${grupos.map(([t,L])=>`<h3 class="psline">${t}</h3>${L.map(row).join("")}`).join("")}${sueltos.length?`<h3 class="psline">Otros</h3>${sueltos.map(row).join("")}`:""}</section>`;}
// abrir una ventana (Grupo o jugador) o moverse entre ellas
function psGo(k,from,anim){psSel=k;psView="win";if(from)psFrom=from;psAnim=anim||"";renderPsico();window.scrollTo({top:0});}
function psNav(d){const Q=psSeq();const i=Q.indexOf(psSel);if(i<0)return;psOpen="";psGo(Q[(i+d+Q.length)%Q.length],null,d>0?"psin-r":"psin-l");}
// pestaña Resumen: la conducta de cada uno frente a lo que se ha hecho con él (charlas y acuerdos). Solo para leer.
function psResHtml(){const ord=psOrdered();const hecha=c=>c.estado==="Hecha"||c.estado==="Cerrada";
  const R=ord.map((m,i)=>{const C=psCond(m);const ch=PSI.charlas.filter(c=>c.tipo==="ind"&&c.m===m);const ac=ch.filter(c=>hecha(c)&&c.acuerdo);
    return {m,i,C,h:ch.filter(hecha).length,p:ch.filter(c=>c.estado==="Pendiente").length,ac,si:ac.filter(c=>c.cumple==="Sí").length,ep:ac.filter(c=>c.cumple==="En parte").length,no:ac.filter(c=>c.cumple==="No").length};})
    .sort((a,b)=>a.C.pts-b.C.pts||a.i-b.i);
  const max=Math.max(1,...R.map(o=>-o.C.pts));const neg=R.filter(o=>o.C.pts<0).length;const sinInt=R.filter(o=>o.C.pts<=-6&&!o.h).length;
  const G=PSI.charlas.filter(c=>c.tipo==="grp");const gh=G.filter(hecha).length,gp=G.filter(c=>c.estado==="Pendiente").length;
  const pl=(n,a,b)=>`${n} ${n===1?a:b}`;
  const row=o=>{const pts=o.C.pts;const cls=pts<=-6?"lo":pts<0?"mid":"";
    const des=PS_COND.filter(([k])=>o.C.t[k]).map(([k,n])=>`${n.toLowerCase()} ×${o.C.t[k]}`).join(" · ");
    const chs=[o.h?pl(o.h,"hecha","hechas"):"",o.p?pl(o.p,"pendiente","pendientes"):""].filter(Boolean).join(" · ");
    const sinRev=o.ac.length-o.si-o.ep-o.no;
    const acs=o.ac.length?[o.si?`${o.si} cumplido${o.si===1?"":"s"}`:"",o.ep?`${o.ep} en parte`:"",o.no?`<b class="psno">${o.no} no cumplido${o.no===1?"":"s"}</b>`:"",sinRev?`${sinRev} sin revisar`:""].filter(Boolean).join(" · "):"";
    return `<div class="psrr"><b class="psrr-n">${esc(shortName(o.m))}</b>
      <span class="psrr-b" aria-label="Conducta ${pts}"><span class="psbar">${pts<0?`<i class="${cls}" style="width:${Math.max(4,Math.round(-pts/max*100))}%"></i>`:""}</span><span class="psbar-v">${pts}</span></span>
      <span class="psrr-d">${des?esc(des):`<span class="muted">sin incidencias</span>`}</span>
      <span class="psrr-c">${pts<=-6&&!o.h?`<span class="psflag">${o.p?"Sin charla hecha":"Sin charlas"}</span>`:""}${chs?`<span>Charlas: ${chs}</span>`:pts<=-6?"":`<span class="muted">Sin charlas</span>`}${acs?`<span>Acuerdos: ${acs}</span>`:""}</span></div>`;};
  return `<div class="adh"><div><h2>Resumen</h2><p class="muted">${pl(neg,"jugador","jugadores")} con puntos negativos${sinInt?` · <b class="plvenc">${sinInt} con −6 o menos y sin charla hecha</b>`:""} · charlas de grupo: ${gh} hecha${gh===1?"":"s"}, ${gp} pendiente${gp===1?"":"s"}</p></div></div>
    <div class="psres"><div class="psrr hdr" aria-hidden="true"><span class="psrr-n">Jugador</span><span class="psrr-b">Conducta</span><span class="psrr-d">Desglose</span><span class="psrr-c">Charlas y acuerdos</span></div>${R.filter(o=>!psVacio(o)).map(row).join("")}</div>
    ${R.some(psVacio)?`<p class="psvac"><span class="muted">Sin incidencias ni charlas:</span> ${R.filter(psVacio).map(o=>esc(shortName(o.m))).join(", ")}</p>`:""}`;}
// sin nada que contar: van todos en una línea; en cuanto tienen algo, salen como los demás (Pablo, 17-dic)
const psVacio=o=>o.C.pts>=0&&!PS_COND.some(([k])=>o.C.t[k])&&!o.h&&!o.p&&!o.ac.length;
// pestaña Seguimiento: próximas revisiones y avisos de cada jugador
function psSegHtml(){const ms=psOrdered();const hoy=psHoy();
  const fd=d=>new Date(d+"T12:00:00").toLocaleDateString("es-ES",{weekday:"short",day:"numeric",month:"short"});
  const rv=[];PSI.charlas.forEach(c=>{const who=c.tipo==="grp"?"__grupo":c.m;if(who!=="__grupo"&&!ms.includes(who))return;
    if(c.estado==="Pendiente")rv.push({c,who,d:c.fecha||"",q:"Charla pendiente",t:c.motivo||""});
    else if(c.estado==="Hecha"&&c.rev&&!c.cumple)rv.push({c,who,d:c.rev,q:"Revisar el acuerdo",t:c.acuerdo||c.motivo||""});});
  rv.sort((a,b)=>(a.d||"9999")<(b.d||"9999")?-1:(a.d||"9999")>(b.d||"9999")?1:0);
  const venc=rv.filter(x=>x.d&&x.d<hoy).length;
  // las charlas pendientes y las revisiones ya salen arriba
  const avis=ms.map(m=>({m,A:psAvisos(m).filter(a=>a.k!=="pend"&&a.k!=="rev")})).filter(o=>o.A.length);
  return `<div class="adh"><div><h2>Seguimiento</h2><p class="muted">${rv.length} charla${rv.length===1?"":"s"} o acuerdo${rv.length===1?"":"s"} por revisar${venc?` · <b class="plvenc">${venc} con la fecha pasada</b>`:""}</p></div></div>
    <h3 class="pdisub">Próximas revisiones</h3>
    ${rv.length?`<div class="psrvl">${rv.map(x=>`<button type="button" class="psrv" data-ps="${esc(x.who)}" data-psc="${esc(x.c.id)}"><span class="psrv-d${x.d&&x.d<hoy?" plvenc":""}">${x.d?esc(fd(x.d))+(x.d<hoy?" · pasada":""):"sin fecha"}</span><b>${esc(psName(x.who))}</b><span class="pse${x.q==="Revisar el acuerdo"?" e1":""}">${x.q==="Revisar el acuerdo"?"Revisar acuerdo":"Pendiente"}</span><span class="psrv-t">${esc(x.t)}</span></button>`).join("")}</div>`:`<p class="muted">Nada por revisar.</p>`}
    <h3 class="pdisub">Avisos de cada jugador</h3><p class="muted" style="margin:0">Conducta, temas y ausencias. Las charlas están arriba.</p>
    ${avis.length?`<div class="psavl">${avis.map(o=>`<button type="button" class="psavr" data-ps="${esc(o.m)}"><b>${esc(shortName(o.m))}</b><span>${o.A.map(a=>`<span class="psav1 ${a.k}">${esc(a.t)}</span>`).join("")}</span></button>`).join("")}</div>`:`<p class="psok">Nadie con avisos.</p>`}`;}
function psCharlaHtml(c,withWho){const open=psOpen===c.id;
  const hdr=`<span class="pse e${PS_EST.indexOf(c.estado)}">${esc(c.estado)}</span>${withWho?`<b>${esc(c.tipo==="grp"?c.grupo||"Grupo":shortName(c.m))}</b> · `:""}<span>${esc(c.motivo||"Sin motivo")}</span><small class="muted">${c.fecha?anaFecha(c.fecha):"sin fecha"}${c.prio?` · ${esc(c.prio)}`:""}${c.rev?` · revisión ${anaFecha(c.rev)}`:""}${c.cumple?` · cumple: ${esc(c.cumple)}`:""}</small>`;
  if(!open)return `<button type="button" class="psc" data-pc="${c.id}">${hdr}</button>`;
  const f=(k,lab,ph,rows)=>`<label class="plf wide"><span>${lab}</span><textarea class="txtin" rows="${rows||2}" data-cf="${k}" placeholder="${esc(ph||"")}">${esc(c[k]||"")}</textarea></label>`;
  return `<div class="psc open" data-ci="${c.id}"><button type="button" class="psch" data-pc="${c.id}">${hdr}</button>
    <div class="plfs"><label class="plf"><span>Fecha</span><input class="txtin" type="date" data-cf="fecha" value="${esc(c.fecha||"")}"></label>
      <label class="plf"><span>Estado</span><select data-cf="estado">${PS_EST.map(x=>`<option${c.estado===x?" selected":""}>${x}</option>`).join("")}</select></label>
      <label class="plf"><span>Prioridad o momento</span><input class="txtin" data-cf="prio" value="${esc(c.prio||"")}" placeholder="Antes del partido…"></label>
      ${c.tipo==="grp"?`<label class="plf"><span>Con quién</span><select data-cf="grupo">${PS_GRUPOS.map(x=>`<option${c.grupo===x?" selected":""}>${x}</option>`).join("")}</select></label>`:""}</div>
    ${f("motivo","Motivo","Qué ha pasado o qué quieres conseguir")}
    ${f("preg","Preguntas clave","Empieza preguntando: ¿cómo te estás viendo…?")}
    ${f("msj","Mensaje o instrucción","1 o 2 cosas concretas que tiene que hacer")}
    ${c.tipo==="ind"?f("dice","Lo que dice él","Apunta sus palabras, no tu interpretación"):f("dice","Cómo lo recibe el grupo","")}
    ${f("acuerdo","Acuerdo (máx. 2)","Lo que se compromete a hacer")}
    ${f("ind","Indicador que se ve en el campo","Cómo sabrás si lo cumple")}
    <div class="plfs"><label class="plf"><span>Revisión</span><input class="txtin" type="date" data-cf="rev" value="${esc(c.rev||"")}"></label>
      <label class="plf"><span>¿Cumple?</span><select data-cf="cumple"><option value=""></option>${["Sí","En parte","No"].map(x=>`<option${c.cumple===x?" selected":""}>${x}</option>`).join("")}</select></label></div>
    <div class="arow"><button type="button" class="btn" data-pa="delc" data-id="${c.id}">Borrar la charla</button></div></div>`;}
function psTemasHtml(m){const L=PSI.temas.filter(x=>(m?x.m===m:!x.m));
  return `<div class="ablk"><h3>Temas para hablar</h3>${L.length?`<ul class="pstemas">${L.map(x=>`<li class="${x.ok?"ok":""}"><label class="chk"><input type="checkbox" data-tm="${x.id}"${x.ok?" checked":""}> ${esc(x.txt)}</label><small class="muted">${anaFecha(x.fecha)}</small><button type="button" class="btn sm" data-pa="deltema" data-id="${x.id}" aria-label="Quitar">×</button></li>`).join("")}</ul>`:`<p class="muted" style="margin:0">Nada pendiente.</p>`}
    <div class="arow"><input class="txtin pstin" id="psTema" placeholder="${m?"Algo que quieras hablar con él":"Algo que quieras hablar con el grupo"}"><button type="button" class="btn" data-pa="addtema">Añadir tema</button></div></div>`;}
function psJugHtml(m){const A=psAvisos(m);const C=psCond(m);const j=(typeof JUG!=="undefined"&&JUG&&JUG.players[m])||null;
  const me=j&&j.me?Object.entries(j.me).filter(([,v])=>v!=null&&v<6).sort((a,b)=>a[1]-b[1]).slice(0,4).map(([l,v])=>`${plLab("me",l)} ${String(v).replace(".",",")}`):[];
  const deb=j&&j.pdi&&j.pdi.deb&&j.pdi.deb.men;const objM=j&&j.pdi?(j.pdi.obj||[]).filter(o=>o.area==="Mental"&&(o.estado==="Sin empezar"||o.estado==="En curso")):[];
  const ch=PSI.charlas.filter(c=>c.tipo==="ind"&&c.m===m).sort((a,b)=>(b.fecha||"9")>(a.fecha||"9")?1:-1);
  const rec=PSI.cond.reg.filter(r=>r.m===m).sort((a,b)=>a.fecha<b.fecha?1:-1).slice(0,6);
  return `<div class="adh"><div><div class="kicker">${esc(j?j.pos||j.dem||"":"")}</div><h2>${esc(shortName(m))}</h2></div><button type="button" class="btn primary" data-pa="newc">Nueva charla</button></div>
    ${A.length?`<ul class="psav">${A.map(a=>`<li class="${a.k}">${esc(a.t)}${a.c?` <button type="button" class="btn sm" data-pc="${a.c}">Abrir</button>`:""}</li>`).join("")}</ul>`:`<p class="psok">Sin avisos.</p>`}
    ${me.length||deb||objM.length?`<div class="ablk"><h3>Lo que ya sabemos <span class="muted">· de su ficha en Plantilla</span></h3>
      ${deb?`<p class="psp"><b>Debilidad mental:</b> ${esc(deb)}</p>`:""}${objM.map(o=>`<p class="psp"><b>Objetivo mental (${esc(o.estado)}):</b> ${esc(o.plan)}${o.ind?` <span class="muted">· ${esc(o.ind)}</span>`:""}</p>`).join("")}
      ${me.length?`<p class="psp"><b>Lo más bajo de su perfil mental:</b> ${esc(me.join(" · "))}</p>`:""}</div>`:""}
    ${psTemasHtml(m)}
    <div class="ablk"><h3>Charlas <span class="muted">· 5-10′ a solas · empieza preguntando · termina con 1-2 instrucciones · revisión a los 7 días</span></h3>
      <div class="pscs">${ch.map(c=>psCharlaHtml(c,false)).join("")||`<p class="muted" style="margin:0">Ninguna todavía.</p>`}</div></div>
    <div class="ablk"><h3>Conducta <span class="pspts big ${C.pts<=-6?"lo":C.pts<0?"mid":"ok"}">${C.pts}</span> <span class="muted">· aparte del rendimiento: la actitud no se compensa jugando</span></h3>
      <div class="pscond">${PS_COND.map(([k,n,w])=>PS_DE_AUS.has(k)?`<div class="actr ro"><span>${esc(n)} <small class="muted">−${w} · desde Ausencias</small></span><span></span><b>${C.t[k]}</b><span></span></div>`:`<div class="actr"><span>${esc(n)} <small class="muted">−${w}</small></span><button type="button" data-cd="${k}:-1" aria-label="Quitar uno">−</button><b>${C.t[k]}</b><button type="button" data-cd="${k}:1" aria-label="Apuntar uno hoy">+</button></div>`).join("")}</div>
      <p class="muted" style="margin:0;font-size:12px">«+» lo apunta con fecha de hoy. Las faltas sin avisar salen también de las ausencias (F).${PSI.cond.base[m]?" Incluye lo importado al empezar.":""}</p>
      ${rec.length?`<ul class="psrec">${rec.map(r=>`<li><span>${anaFecha(r.fecha)} · <b>${esc((PS_COND.find(x=>x[0]===r.t)||[0,r.t])[1])}</b></span><input class="txtin" data-rnota="${esc(r.id)}" value="${esc(r.nota||"")}" placeholder="${PS_COND_YA.has(r.t)?"Qué pasó y con quién (compañero, cuerpo técnico, árbitro, rival)":"Qué pasó (opcional)"}" aria-label="Qué pasó"></li>`).join("")}</ul>`:""}
      <label class="plf wide"><span>Decisión o consecuencia</span><input class="txtin" data-cons="${esc(m)}" value="${esc(PSI.cond.cons[m]||"")}" placeholder="Lo que has decidido y se lo has dicho (minutos, convocatoria, una charla…)"></label></div>`;}
function psGrupoHtml(){const ch=PSI.charlas.filter(c=>c.tipo==="grp").sort((a,b)=>(b.fecha||"9")>(a.fecha||"9")?1:-1);
  return `<div class="adh"><div><h2>Grupo</h2></div><button type="button" class="btn primary" data-pa="newg">Nueva charla de grupo</button></div>
    <div class="ablk"><h3>Charlas de grupo</h3><div class="pscs">${ch.map(c=>psCharlaHtml(c,true)).join("")||`<p class="muted" style="margin:0">Ninguna todavía.</p>`}</div></div>
    ${psTemasHtml("")}`;}

// ---------------------------------------------------------------- eventos
(()=>{const box=$("#viewPsico");if(!box)return;const rer=()=>{savePsi();renderPsico();};
  box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.ps){psOpen=b.dataset.psc||"";psGo(b.dataset.ps,psView==="win"?null:psTab);return;}
    if(b.dataset.psback){const k=psSel;psView="lista";psTab=psFrom;psOpen="";if(typeof hmSecbar==="function")hmSecbar();renderPsico();
      const r=document.querySelector(`#viewPsico [data-ps="${CSS.escape(k)}"]`);if(r){r.scrollIntoView({block:"center"});r.focus({preventScroll:true});}else window.scrollTo({top:0});return;}
    if(b.dataset.psnav){psNav(+b.dataset.psnav);return;}
    if(b.dataset.pc){psOpen=psOpen===b.dataset.pc?"":b.dataset.pc;renderPsico();return;}
    if(b.dataset.cd){const [k,v]=b.dataset.cd.split(":");if(PS_DE_AUS.has(k))return;const m=psSel;let nuevo=null;if(+v>0){nuevo=psId();PSI.cond.reg.push({id:nuevo,m,fecha:psHoy(),t:k});}
      else{const i=PSI.cond.reg.map((r,i)=>[r,i]).filter(([r])=>r.m===m&&r.t===k).sort((a,b)=>a[0].fecha<b[0].fecha?1:-1)[0];if(i)PSI.cond.reg.splice(i[1],1);else if(PSI.cond.base[m]&&PSI.cond.base[m][k]>0)PSI.cond.base[m][k]--;}
      rer();if(nuevo&&PS_COND_YA.has(k)){const el=box.querySelector(`[data-rnota="${CSS.escape(nuevo)}"]`);if(el)el.focus();}return;}
    const a=b.dataset.pa;if(!a)return;
    if(a==="newc"||a==="newg"){const c={id:psId(),tipo:a==="newc"?"ind":"grp",m:a==="newc"?psSel:"",grupo:a==="newg"?"Toda la plantilla":"",fecha:psHoy(),prio:"",motivo:"",preg:"",msj:"",dice:"",acuerdo:"",ind:"",rev:"",cumple:"",estado:"Pendiente"};
      PSI.charlas.push(c);psOpen=c.id;rer();return;}
    if(a==="delc"){PSI.charlas=PSI.charlas.filter(c=>c.id!==b.dataset.id);psOpen="";rer();return;}
    if(a==="addtema"){const i=$("#psTema");const t=i&&i.value.trim();if(!t)return;PSI.temas.push({id:psId(),m:psSel==="__grupo"?"":psSel,txt:t,fecha:psHoy(),ok:false});rer();return;}
    if(a==="deltema"){PSI.temas=PSI.temas.filter(x=>x.id!==b.dataset.id);rer();return;}});
  box.addEventListener("change",e=>{const t=e.target;
    if(t.dataset.tm){const x=PSI.temas.find(y=>y.id===t.dataset.tm);if(x){x.ok=t.checked;rer();}return;}
    if(t.dataset.rnota){const r=PSI.cond.reg.find(x=>x.id===t.dataset.rnota);if(r){const v=t.value.trim();if(v)r.nota=v;else delete r.nota;savePsi();}return;}
    if(t.dataset.cons){const v=t.value.trim();if(v)PSI.cond.cons[t.dataset.cons]=v;else delete PSI.cond.cons[t.dataset.cons];savePsi();return;}
    if(t.dataset.cf){const w=t.closest("[data-ci]");const c=w&&PSI.charlas.find(x=>x.id===w.dataset.ci);if(!c)return;const k=t.dataset.cf;c[k]=t.value.trim?t.value.trim():t.value;
      if(k==="estado"&&c.estado==="Hecha"&&!c.rev)c.rev=psAdd(c.fecha||psHoy(),7);
      savePsi();if(t.tagName==="SELECT"||t.type==="date")renderPsico();return;}});
  let t0=null;
  box.addEventListener("touchstart",e=>{if(psView!=="win"||e.touches.length!==1){t0=null;return;}if(e.target.closest("input,textarea,select,[contenteditable],.avg")){t0=null;return;}const p=e.touches[0];t0={x:p.clientX,y:p.clientY,t:Date.now()};},{passive:true});
  box.addEventListener("touchend",e=>{if(!t0||psView!=="win")return;const p=e.changedTouches[0];const dx=p.clientX-t0.x,dy=p.clientY-t0.y,dt=Date.now()-t0.t;t0=null;
    if(dt<700&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.6)psNav(dx<0?1:-1);},{passive:true});
  document.addEventListener("keydown",e=>{if(typeof tab==="undefined"||tab!=="psico"||psView!=="win")return;if(e.target.closest&&e.target.closest("input,textarea,select,[contenteditable]"))return;
    if(e.key==="ArrowRight"){e.preventDefault();psNav(1);}else if(e.key==="ArrowLeft"){e.preventDefault();psNav(-1);}});
  box.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="psTema"){e.preventDefault();const b=box.querySelector('[data-pa="addtema"]');if(b)b.click();}});
})();
function psiReload(){loadPsi();}
loadPsi();
