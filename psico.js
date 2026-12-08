// ================================================================ PSICOLOGÍA: charlas, temas pendientes, avisos y conducta
// Datos en «pizarraPsi.v1» (los ve todo el cuerpo técnico). Son datos de menores: hechos y acuerdos, sin diagnósticos.
const LSPS="pizarraPsi.v1";
let PSI={v:1,charlas:[],temas:[],cond:{base:{},reg:[],cons:{}}},psSel="__grupo",psOpen="",psMsg="";
function loadPsi(){try{const s=JSON.parse(localStorage.getItem(LSPS)||"null");if(s&&typeof s==="object")PSI={v:1,charlas:s.charlas||[],temas:s.temas||[],cond:{base:(s.cond&&s.cond.base)||{},reg:(s.cond&&s.cond.reg)||[],cons:(s.cond&&s.cond.cons)||{}}};}catch(e){}}
function savePsi(){try{localStorage.setItem(LSPS,JSON.stringify(PSI));}catch(e){psMsg="No se ha podido guardar en este dispositivo.";}}
const PS_COND=[["F","Falta sin avisar",3],["R","Retraso",2],["M","Material sin recoger",2],["V","Móvil en el vestuario",2],["D","No ducharse",1],["E","Esfuerzo insuficiente",2],["X","Falta de respeto",3]];
// la falta de respeto no espera a acumularse: una sola ya pide hablar con él
const PS_COND_YA=new Set(["X"]);
const PS_EST=["Pendiente","Hecha","Cerrada"];
const PS_GRUPOS=["Toda la plantilla","Capitanes","Defensas","Medios","Delanteros","Porteros","Titulares","Suplentes"];
const psId=()=>"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const psHoy=()=>entIso(new Date());
const psAdd=(iso,d)=>{const x=new Date(iso+"T12:00:00");x.setDate(x.getDate()+d);return entIso(x);};

// ---------------------------------------------------------------- conducta: lo apuntado aquí + lo que vino del Excel + faltas sin avisar de Ausencias
function psCond(m){const t=Object.fromEntries(PS_COND.map(([k])=>[k,0]));const b=PSI.cond.base[m]||{};Object.keys(t).forEach(k=>t[k]+=b[k]||0);
  PSI.cond.reg.filter(r=>r.m===m).forEach(r=>{if(t[r.t]!=null)t[r.t]++;});
  if(typeof AUS!=="undefined")Object.values(AUS.reg||{}).forEach(r=>{if(r&&r[m]==="F")t.F++;});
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
function renderPsico(){const box=$("#viewPsico");if(!box)return;const ms=psPlayers();
  if(!ms.length){box.innerHTML=`<div class="banner"><b>Falta la plantilla.</b><span>Carga el Excel de plantilla para traer las charlas y la hoja de conductas.</span></div>`;return;}
  if(psSel!=="__grupo"&&!ms.includes(psSel))psSel="__grupo";
  const head=psMsg?`<div class="banner"><b>Aviso.</b><span>${esc(psMsg)}</span></div>`:"";psMsg="";
  const ng=psAvisosGrupo();
  box.innerHTML=head+`<div class="psmain"><section class="card pslist" aria-label="Jugadores">
      <button type="button" class="psr grp${psSel==="__grupo"?" sel":""}" data-ps="__grupo"><b>Grupo</b><small>Charlas de equipo y conducta de todos</small>${ng?`<i class="psb" title="${ng} pendientes">${ng}</i>`:""}</button>
      ${ms.map(m=>{const A=psAvisos(m);const pts=psStat(m);return `<button type="button" class="psr${psSel===m?" sel":""}" data-ps="${esc(m)}"><b>${esc(shortName(m))}</b><small>${pts<0?`<span class="pspts ${pts<=-6?"lo":"mid"}">${pts}</span>`:""}${(n=>n?` ${n} charla${n>1?"s":""}`:"")(PSI.charlas.filter(c=>c.m===m).length)}</small>${A.length?`<i class="psb" title="${esc(A.map(a=>a.t).join(" · "))}">${A.length}</i>`:""}</button>`;}).join("")}</section>
    <section class="card psdet" id="psDet" aria-live="polite">${psSel==="__grupo"?psGrupoHtml():psJugHtml(psSel)}</section></div>`;}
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
      <div class="pscond">${PS_COND.map(([k,n,w])=>`<div class="actr"><span>${esc(n)} <small class="muted">−${w}</small></span><button type="button" data-cd="${k}:-1" aria-label="Quitar uno">−</button><b>${C.t[k]}</b><button type="button" data-cd="${k}:1" aria-label="Apuntar uno hoy">+</button></div>`).join("")}</div>
      <p class="muted" style="margin:0;font-size:12px">«+» lo apunta con fecha de hoy. Las faltas sin avisar salen también de las ausencias (F).${PSI.cond.base[m]?" Incluye lo que traía tu Excel.":""}</p>
      ${rec.length?`<ul class="psrec">${rec.map(r=>`<li><span>${anaFecha(r.fecha)} · <b>${esc((PS_COND.find(x=>x[0]===r.t)||[0,r.t])[1])}</b></span><input class="txtin" data-rnota="${esc(r.id)}" value="${esc(r.nota||"")}" placeholder="${PS_COND_YA.has(r.t)?"Qué pasó y con quién (compañero, cuerpo técnico, árbitro, rival)":"Qué pasó (opcional)"}" aria-label="Qué pasó"></li>`).join("")}</ul>`:""}
      <label class="plf wide"><span>Decisión o consecuencia</span><input class="txtin" data-cons="${esc(m)}" value="${esc(PSI.cond.cons[m]||"")}" placeholder="Lo que has decidido y se lo has dicho (minutos, convocatoria, una charla…)"></label></div>`;}
function psGrupoHtml(){const ms=psPlayers();const ch=PSI.charlas.filter(c=>c.tipo==="grp").sort((a,b)=>(b.fecha||"9")>(a.fecha||"9")?1:-1);
  const conds=ms.map(m=>({m,C:psCond(m)})).filter(o=>o.C.pts<0).sort((a,b)=>a.C.pts-b.C.pts);
  const avis=ms.map(m=>({m,A:psAvisos(m)})).filter(o=>o.A.length);
  return `<div class="adh"><div><div class="kicker">Vestuario</div><h2>Grupo</h2></div><button type="button" class="btn primary" data-pa="newg">Nueva charla de grupo</button></div>
    ${avis.length?`<div class="ablk"><h3>Avisos por jugador</h3><ul class="psav">${avis.map(o=>`<li class="${o.A[0].k}"><button type="button" class="rvlink" data-ps="${esc(o.m)}">${esc(shortName(o.m))}</button>: ${esc(o.A.map(a=>a.t).join(" · "))}</li>`).join("")}</ul></div>`:""}
    ${psTemasHtml("")}
    <div class="ablk"><h3>Charlas de grupo</h3><div class="pscs">${ch.map(c=>psCharlaHtml(c,true)).join("")||`<p class="muted" style="margin:0">Ninguna todavía.</p>`}</div></div>
    <div class="ablk"><h3>Conducta del grupo</h3>${conds.length?`<div class="pstbl">${conds.map(o=>`<button type="button" class="psrow" data-ps="${esc(o.m)}"><b>${esc(shortName(o.m))}</b><span class="pspts ${o.C.pts<=-6?"lo":"mid"}">${o.C.pts}</span><small>${PS_COND.filter(([k])=>o.C.t[k]).map(([k,n])=>`${n.toLowerCase()} ×${o.C.t[k]}`).join(" · ")}</small></button>`).join("")}</div>`:`<p class="muted" style="margin:0">Nadie con puntos negativos.</p>`}</div>`;}

// ---------------------------------------------------------------- eventos
(()=>{const box=$("#viewPsico");if(!box)return;const rer=()=>{savePsi();renderPsico();};
  box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.ps){psSel=b.dataset.ps;psOpen="";renderPsico();if(window.matchMedia("(max-width:980px)").matches){const d=$("#psDet");if(d)d.scrollIntoView({behavior:"smooth",block:"start"});}return;}
    if(b.dataset.pc){psOpen=psOpen===b.dataset.pc?"":b.dataset.pc;renderPsico();return;}
    if(b.dataset.cd){const [k,v]=b.dataset.cd.split(":");const m=psSel;let nuevo=null;if(+v>0){nuevo=psId();PSI.cond.reg.push({id:nuevo,m,fecha:psHoy(),t:k});}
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
  box.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="psTema"){e.preventDefault();const b=box.querySelector('[data-pa="addtema"]');if(b)b.click();}});
})();
function psiReload(){loadPsi();}
loadPsi();
