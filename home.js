// ================================================================ PORTADA: bloques principales, escudo, iconos de pestañas
let homeMsg="",hmFiles="",hmExpMsg="",hmImp=null;
const HM_UP=`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M5 20h14"/></svg>`;
const HM_ICONS={
 home:`<rect x="8" y="8" width="20" height="20" rx="4"/><rect x="36" y="8" width="20" height="20" rx="4"/><rect x="8" y="36" width="20" height="20" rx="4"/><rect x="36" y="36" width="20" height="20" rx="4"/>`,
 once:`<rect x="11" y="4" width="42" height="56" rx="4"/><path d="M11 32H53"/><circle cx="32" cy="32" r="5"/><path d="M24 60v-6h16v6M24 4v6h16V4"/><g fill="currentColor" stroke="none"><circle cx="19" cy="49" r="2.8"/><circle cx="27.5" cy="51" r="2.8"/><circle cx="36.5" cy="51" r="2.8"/><circle cx="45" cy="49" r="2.8"/><circle cx="21" cy="40" r="2.8"/><circle cx="43" cy="40" r="2.8"/><circle cx="32" cy="42" r="2.8"/><circle cx="19" cy="20" r="2.8"/><circle cx="32" cy="17" r="2.8"/><circle cx="45" cy="20" r="2.8"/></g>`,
 abp:`<path d="M6 56H58"/><path d="M16 56V7"/><path d="M16 8L45 15.5L16 23Z" fill="currentColor"/><path d="M31 56A15 15 0 0 0 16 41"/><circle cx="44" cy="47" r="6.5"/>`,
 ej:`<path d="M7 56H57"/><path d="M14 56L28 9H36L50 56Z"/><path d="M23 27H41M18.5 42H45.5"/>`,
 plantilla:`<path d="M23 8L9 15.5L14.5 27L21 24V56H43V24L49.5 27L55 15.5L41 8C39 13 35.5 16 32 16S25 13 23 8Z"/>`,
 psico:`<path d="M24 58V47C15.5 43 10.5 36 10.5 27C10.5 15.5 19.5 7 31 7C42 7 51 15 51 26L56 35L51 37V44C51 47.5 48.5 50 45 50H40V58"/><path d="M26.5 22.5C28 18 36 17.5 37.5 23C38.5 27 34 28.5 32 31"/><circle cx="32" cy="37.5" r="1.6" fill="currentColor"/>`,
 fisico:`<circle cx="32" cy="37" r="19.5"/><path d="M32 37V25M25 6H39M32 6V17.5M47.5 18L52 13.5"/>`,
 analista:`<path d="M7 56H57"/><rect x="11" y="35" width="9" height="21" rx="1.5"/><rect x="27.5" y="23" width="9" height="33" rx="1.5"/><rect x="44" y="12" width="9" height="44" rx="1.5"/>`,
 ajustes:`<path d="M51.9 27.2L58.7 28.2L58.7 35.8L51.9 36.8L49.5 42.7L53.6 48.2L48.2 53.6L42.7 49.5L36.8 51.9L35.8 58.7L28.2 58.7L27.2 51.9L21.3 49.5L15.8 53.6L10.4 48.2L14.5 42.7L12.1 36.8L5.3 35.8L5.3 28.2L12.1 27.2L14.5 21.3L10.4 15.8L15.8 10.4L21.3 14.5L27.2 12.1L28.2 5.3L35.8 5.3L36.8 12.1L42.7 14.5L48.2 10.4L53.6 15.8L49.5 21.3Z"/><circle cx="32" cy="32" r="8.5"/>`,
 rival:`<circle cx="18" cy="44" r="11"/><circle cx="46" cy="44" r="11"/><path d="M9 38L16 13H26L29.5 33M55 38L48 13H38L34.5 33"/><path d="M29.5 31H34.5V41H29.5Z"/>`
};
const HM_SVG=(k,cls)=>`<svg class="${cls||""}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${HM_ICONS[k]}</svg>`;
// escudo: si el artefacto tiene escudo.png, se usa; si no, un monograma provisional
const HM_CREST_SVG=`<svg viewBox="0 0 64 72" aria-hidden="true" focusable="false"><path d="M32 3L59 11V34C59 52 47 63 32 69C17 63 5 52 5 34V11Z" fill="#1E5631" stroke="#fff" stroke-width="3"/><path d="M32 10L52.5 16V34C52.5 47.5 43.5 56 32 61.5C20.5 56 11.5 47.5 11.5 34V16Z" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/><text x="32" y="43" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,Arial,sans-serif" font-weight="700" font-size="21" letter-spacing="1" fill="#fff">STC</text></svg>`;
let HM_CREST_OK=false;
function hmCrest(){return HM_CREST_OK?`<img src="escudo.png" alt="Escudo del Stadium Casablanca">`:HM_CREST_SVG;}
function hmPaintCrests(){document.querySelectorAll(".crestslot").forEach(n=>{n.innerHTML=hmCrest();});}
(()=>{try{const i=new Image();i.onload=()=>{HM_CREST_OK=true;hmPaintCrests();};i.src="escudo.png";}catch(e){}})();

// menú de la portada: bloques bajos y anchos, en el orden del día a día
const HM_MENU=[
 {k:"plantilla",t:"Plantilla",ic:"plantilla",c:"#F7F9F3",i:"#16231B",go:"plantilla"},
 {k:"jornada",t:"Jornada",ic:"once",c:"#F2C230",i:"#2A1F05",go:"once"},
 {k:"ej",t:"Entrenamiento",ic:"ej",c:"#D9483B",i:"#FFFFFF",go:"ej"},
 {k:"psico",t:"Psicología",ic:"psico",c:"#6C4FA3",i:"#FFFFFF",go:"psico"},
 {k:"fisico",t:"Preparador físico",ic:"fisico",c:"#B85A17",i:"#FFFFFF",go:"fisico"},
 {k:"analista",t:"Analista",ic:"analista",c:"#12706F",i:"#FFFFFF",go:"analista"},
 {k:"rival",t:"Scouting",ic:"rival",c:"#1D3F66",i:"#FFFFFF",go:"rival"}
];
const HM_TABCOL={tabHome:"var(--s-home)",tabOnce:"var(--s-once)",tabAbp:"var(--s-abp)",tabEj:"#FF8A7A",tabRival:"#8DB8F0"};
const HM_TABIC={tabHome:"home",tabOnce:"once",tabAbp:"abp",tabEj:"ej",tabRival:"rival"};

function hmStatus(k){try{
  if(k==="plantilla"){if(typeof JUG==="undefined"||!JUG)return "Carga el Excel de plantilla para empezar";const ms=JUG.order.filter(m=>JUG.players[m]);
    const out=ms.filter(m=>unavailable.has(m)).length;const pdi=ms.reduce((a,m)=>a+((JUG.players[m].pdi&&JUG.players[m].pdi.obj)||[]).filter(o=>o.estado==="Sin empezar"||o.estado==="En curso").length,0);
    const hoyP=entIso(new Date());const venc=ms.reduce((a,m)=>a+((JUG.players[m].pdi&&JUG.players[m].pdi.obj)||[]).filter(o=>(o.estado==="Sin empezar"||o.estado==="En curso")&&o.rev&&o.rev<hoyP).length,0);
    return [venc?`${venc} revisión${venc>1?"es":""} de PDI pasada${venc>1?"s":""}`:"",out?`${out} no disponible${out>1?"s":""}`:"",`${ms.length} jugadores`,!venc&&pdi?`${pdi} objetivos en marcha`:""].filter(Boolean).join(" · ");}
  if(k==="fisico"){try{if(PLN.cal&&typeof fisDays==="function"){const ds=fisDays(fisWeekN());const hoyF=entIso(new Date());const sin=ds.filter(x=>x.d<=hoyF&&x.t!=="extra"&&!(FIS.rpe[x.d]&&FIS.rpe[x.d].r&&Object.keys(FIS.rpe[x.d].r).length));
      if(sin.length){const d=sin[sin.length-1].d;return `Falta la RPE del ${entFmt(d)}${sin.length>1?` (y ${sin.length-1} día${sin.length>2?"s":""} más)`:""}`;}}}catch(e){}
    return typeof fisStatus==="function"?fisStatus():"Tests y carga";}
  if(k==="psico"){if(typeof psTotalAvisos!=="function")return "Charlas y conducta";const n=psTotalAvisos();const p=PSI.charlas.filter(c=>c.estado==="Pendiente").length;
    return n?`${n} aviso${n>1?"s":""}${p?` · ${p} charla${p>1?"s":""} pendiente${p>1?"s":""}`:""}`:"Sin avisos";}
  if(k==="analista"){if(typeof anaFixtures!=="function"||!PLN.cal)return "Resultados, jugadores y liga";const fx=anaFixtures().filter(f=>!f.amistoso);const R=fx.map(anaRes).filter(Boolean);
    const pts=R.reduce((a,r)=>a+(r.gf>r.gc?3:r.gf===r.gc?1:0),0);const pos=ligaPos();
    const hoyA=entIso(new Date());const jug=fx.filter(f=>f.fecha<=hoyA&&!(typeof stcRetirado==="function"&&stcRetirado(f.rival)));const ult=jug[jug.length-1];
    if(ult&&(!anaRes(ult)||!Object.keys((ANA.partidos[ult.id]||{}).conv||{}).length))return `Falta apuntar ${ult.j} contra ${ult.rival}`;
    const last=fx.filter(f=>anaRes(f)).slice(-1)[0];return [`${pts} puntos${pos?` · ${pos}º`:""}`,last?`último: ${last.rival} ${anaRes(last).gf}-${anaRes(last).gc}`:""].filter(Boolean).join(" · ");}
  if(k==="jornada"){const fx=typeof rvNextFixture==="function"?rvNextFixture():null;const amW=hmAmSemana();const nx=fx&&fx.retirado?(amW?`Sin liga esta semana · amistoso contra ${amW.rival}`:"Esta semana descansamos"):(()=>{const n=rvAutoNext();if(!n)return "";const l=rvNextLeg(rvFicha(n));return `${l?l.txt.split(" · ")[0]+" · ":""}${n}`;})();
    return [nx,sys].filter(Boolean).join(" · ");}
  if(k==="once"){const ex=DATA&&DATA.source==="excel";const n=DATA&&DATA.players?DATA.players.length:0;const out=typeof unavailable!=="undefined"&&unavailable?unavailable.size:0;
    return ex?`${sys} · ${n} jugadores${out?` · ${out} no disponible${out>1?"s":""}`:""}`:`${sys} · datos de ejemplo: carga tu Excel de plantilla`;}
  if(k==="abp")return "Jugadas a favor y en contra con su reparto de puestos";
  if(k==="ej"){try{if(PLN.cal&&typeof trainDays==="function"){const n=todayWeek();const W=PLN.cal.weeks.find(w=>w.n===n);const hoyE=entIso(new Date());
      const d=W&&trainDays(W).find(x=>x>=hoyE);if(d){const sv=SEM.ses&&SEM.ses[d];const md=typeof mdFor==="function"?mdFor(n,(new Date(d+"T12:00:00").getDay()+6)%7):"";const dia=entFmt(d);const Dia=dia.charAt(0).toUpperCase()+dia.slice(1);
        return sv&&sv.items&&sv.items.length?`${Dia}${md?" · "+md:""}: sesión lista (${sv.items.length} tareas)`:`${Dia}${md?" · "+md:""}: sin sesión`;}}}catch(e){}
    const parts=[];
    parts.push(EJ&&EJ.source==="excel"?`${EJ.items.length} ejercicios en la BBDD`:"BBDD de ejemplo: carga la tuya");
    if(PLN&&PLN.cal&&Array.isArray(PLN.cal.sessions)){const t=new Date();const iso=`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,"0")}-${String(t.getDate()).padStart(2,"0")}`;
      const nx=PLN.cal.sessions.find(s=>s.date>=iso&&s.items&&s.items.length);if(nx){const d=new Date(nx.date+"T12:00:00");parts.push(`próxima sesión ${d.toLocaleDateString("es-ES",{weekday:"short",day:"numeric",month:"short"})}`);}}
    else parts.push("sin calendario cargado");
    if(sess&&sess.items&&sess.items.length)parts.push(`sesión en preparación: ${sess.items.length} tarea${sess.items.length>1?"s":""}`);
    return parts.join(" · ");}
  if(k==="rival"){const fx=rvNextFixture();if(fx&&fx.retirado){const a=hmAmSemana();return a?`Sin liga esta semana (${fx.txt}) · amistoso contra ${a.rival}`:`Esta semana descansamos (${fx.txt})`;}const n=rvAutoNext();if(!n)return "";const f=rvFicha(n);const l=rvNextLeg(f);return `Próximo: ${n}${l?` · ${l.txt} · ${l.casa?"en casa":"fuera"}`:""}${f.sistema?` · ${f.sistema}`:""}`;}
 }catch(e){}return "";}
function hmQuick(k){
  if(k==="once")return [["ph:dibujo","Dibujo"],["ph:ataque","Con balón"],["ph:bloque","Bloque medio"],["ph:presion","Presión alta"]];
  if(k==="abp")return [["go:abp","A favor"],["go:abpd","En contra"]];
  if(k==="ej")return [["ej:#wk","Semana"],["ej:#sess","Sesión"],["ej:.ejmain","Ejercicios"]];
  if(k==="rival")return [["rv:ficha","Ficha"],["rv:plan","Plan de partido"],["rv:live","En el partido"],["rv:guia","Guía"]];
  return [];}
let hmMonth=null;var hmAdminOpen=false;
const HM_MES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
// amistoso de esta semana que aún no se ha jugado (function: se usa antes de esta línea)
function hmAmSemana(){try{if(typeof anaAmistosos!=="function"||!PLN.cal)return null;const h=hmIso(new Date());const n=weekOfDate(h);return anaAmistosos().find(a=>a.fecha>=h&&weekOfDate(a.fecha)===n)||null;}catch(e){return null;}}
const hmIso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
// qué hay cada día: entrenos (martes, miércoles y viernes de las semanas con competición o pretemporada) y partidos del calendario
function hmDays(){const out={};const C=PLN&&PLN.cal;if(!C||!Array.isArray(C.weeks))return out;
  // días de entreno de cada semana: martes, miércoles y viernes salvo que se hayan cambiado (Entrenamiento), más los que tengan sesión guardada
  C.weeks.forEach(w=>{if(!w.lunes)return;(typeof trainDays==="function"?trainDays(w):[]).forEach(d=>{(out[d]=out[d]||{w:w.n}).ent=true;});});
  (C.sessions||[]).forEach(se=>{const o=out[se.date]=out[se.date]||{};if(se.items&&se.items.length){o.ent=true;o.items=se.items.map(i=>i.t);}
    if(se.match){const m=/^(J\d+)\s*·\s*(.+?)\s*\((CASA|FUERA)\)\s*$/i.exec(se.match);
      if(m)o.match={j:m[1],r:m[2],casa:/casa/i.test(m[3]),rest:stcRetirado(m[2])};else o.match={j:"",r:se.match,casa:false,rest:false};o.ent=false;}});
  C.weeks.forEach(w=>{const l=new Date(w.lunes+"T12:00:00");for(let i=0;i<7;i++){const d=new Date(l);d.setDate(d.getDate()+i);const k=hmIso(d);if(out[k])out[k].w=w.n;}
    // partido movido a otro día de esa semana (p. ej., sábado)
    if(typeof wkMatch==="function"){const m=wkMatch(w.n);if(m){const from=Object.keys(out).find(k=>out[k].match&&out[k].w===w.n);if(from&&from!==m.date){(out[m.date]=out[m.date]||{w:w.n}).match=out[from].match;out[m.date].ent=false;out[m.date].hora=m.hora;delete out[from].match;}
      else if(from)out[from].hora=m.hora;}}});
  if(typeof anaAmistosos==="function")anaAmistosos().forEach(a=>{const o=out[a.fecha]=out[a.fecha]||{};if(o.match&&!o.match.rest)return;
    o.match={j:"Amistoso",r:a.rival,casa:a.casa,rest:false,am:a.id};o.ent=false;o.hora=a.hora;if(o.w==null)try{o.w=weekOfDate(a.fecha);}catch(e){}});
  if(typeof SEM!=="undefined")Object.entries(SEM.ses||{}).forEach(([d,ap])=>{const o=out[d]=out[d]||{};o.ent=true;o.items=(ap.items||[]).map(id=>{const x=EJ&&EJ.items?EJ.items.find(e=>e.id===id):null;return x?`${x.id} ${x.nombre}`:id;});o.saved=true;});
  return out;}
function hmCal(){const t=new Date();if(!hmMonth)hmMonth=new Date(t.getFullYear(),t.getMonth(),1);
  const y=hmMonth.getFullYear(),m=hmMonth.getMonth();const first=new Date(y,m,1);const off=(first.getDay()+6)%7;const days=new Date(y,m+1,0).getDate();
  const D=hmDays();const today=hmIso(t);const has=Object.keys(D).length>0;
  let cells="";for(let i=0;i<off;i++)cells+=`<div class="cd out" aria-hidden="true"></div>`;
  for(let d=1;d<=days;d++){const k=hmIso(new Date(y,m,d));const o=D[k]||{};const mt=o.match;
    const chip=mt?(mt.rest?`<span class="cm rest"><span class="lg">Descanso</span><span class="sh">Desc.</span></span>`:mt.am?`<span class="cm match am">${stcCrest(mt.r)}<span class="lg">Amistoso</span><span class="sh">Am.</span><small>${mt.casa?"C":"F"}${o.hora?" "+esc(o.hora):""}</small></span>`:`<span class="cm match">${stcCrest(mt.r)}<span>${esc(mt.j||"Partido")}</span><small>${mt.casa?"C":"F"}${o.hora?" "+esc(o.hora):""}</small></span>`):o.ent?`<span class="cm ent${o.saved?" saved":""}"><i></i><span>${o.saved?"Sesión":"Entreno"}</span></span>`:"";
    const lbl=`${d} de ${HM_MES[m]}${mt?(mt.rest?": descanso":`: ${mt.j} ${mt.r}, ${mt.casa?"en casa":"fuera"}${o.hora?`, a las ${o.hora}`:""}`):o.ent?": entrenamiento":""}`;
    let wk=o.w;if(wk==null)try{wk=weekOfDate(k);}catch(e){wk=null;}
    const act=mt&&mt.am?`data-cal="am:${esc(mt.am)}"`:mt&&!mt.rest?`data-cal="rv:${esc(mt.r)}"`:wk!=null?`data-cal="dia:${k}"`:"";
    cells+=`<${act?"button type=\"button\"":"div"} class="cd${k===today?" today":""}${mt?" hasm":o.ent?" hase":""}" ${act} aria-label="${esc(lbl)}"${o.items?` title="${esc(o.items.join(" · "))}"`:""}><span class="dn">${d}</span>${chip}</${act?"button":"div"}>`;}
  return `<section class="hcal" aria-label="Calendario"><div class="hcal-h"><h2>${HM_MES[m][0].toUpperCase()+HM_MES[m].slice(1)} <span>${y}</span></h2><button type="button" class="btn" data-temp="1">Ver la temporada</button>
    <div class="hcal-nav"><button type="button" class="btn" data-mon="-1" aria-label="Mes anterior">‹</button><button type="button" class="btn" data-mon="0">Hoy</button><button type="button" class="btn" data-mon="1" aria-label="Mes siguiente">›</button></div></div>
    <div class="hcal-g" role="grid"><div class="cw">L</div><div class="cw">M</div><div class="cw">X</div><div class="cw">J</div><div class="cw">V</div><div class="cw">S</div><div class="cw">D</div>${cells}</div>
    <p class="hcal-l">${has?`<span class="cm ent"><i></i><span>Entreno</span></span><span class="cm match"><span>J</span></span> Partido (C en casa, F fuera) <span class="cm match am"><span>Amistoso</span></span> <span class="cm rest">Descanso</span> · Pulsa un partido para ver al rival, o cualquier otro día para preparar su sesión.`:"Carga el calendario de la temporada para ver entrenos y partidos."}</p></section>`;}
// ---------------------------------------------------------------- próximo partido (ventana 2 en el móvil)
const hmFirst=s=>String(s||"").split(/[.\n;]/).map(x=>x.trim()).filter(Boolean)[0]||"";
function hmTblPos(name){try{if(typeof ligaTable!=="function")return null;const t=ligaTable();if(!t.length||!t.completa)return null;const k=stcNorm(name);if(!k)return null;
  const i=t.findIndex(r=>{const n=stcNorm(r.id);return n===k||n.includes(k)||k.includes(n);});return i>=0?{pos:i+1,r:t[i]}:null;}catch(e){return null;}}
const hmForm=a=>a&&a.length?`<span class="racha">${a.slice(-5).map(x=>`<i class="${x}">${x}</i>`).join("")}</span>`:"";
function hmNextBig(n,f,l,lt){const th=hmTblPos(n),us=hmTblPos(ANA_US);const dano=hmFirst(f.dano),duele=hmFirst(f.duele);
  const st=[th?[`${th.pos}º`,`${n} · ${th.r.pts} pts`]:null,us?[`${us.pos}º`,`Nosotros · ${us.r.pts} pts`]:null,f.resIda&&l&&l.k==="Vuelta"?[f.resIda,"Resultado de la ida"]:null,f.sistema?[f.sistema,"Su sistema"]:null].filter(Boolean);
  const fm=[th&&th.r.last.length?`<span><b>${esc(n)}</b>${hmForm(th.r.last)}</span>`:"",us&&us.r.last.length?`<span><b>Nosotros</b>${hmForm(us.r.last)}</span>`:""].filter(Boolean);
  const [j,...w]=(lt||"").split(" · ");
  return `<div class="hnext big"><span class="k">Próximo partido${j?` · ${esc(j)}`:""}</span>
    <div class="hnx-t">${stcCrest(n,"hnxc")}<b>${esc(n)}</b></div>
    <span class="hnx-w">${esc(w.join(" · "))}${l?` · ${l.casa?"en casa":"fuera"}`:""}</span>
    ${st.length?`<div class="hnx-s">${st.map(([v,k])=>`<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join("")}</div>`:""}
    ${fm.length?`<div class="hnx-f"><span class="k">Últimos 5</span>${fm.join("")}</div>`:""}
    ${dano||duele?`<dl class="hnx-k">${dano?`<div><dt>Les hacemos daño</dt><dd>${esc(dano)}</dd></div>`:""}${duele?`<div><dt>Nos puede doler</dt><dd>${esc(duele)}</dd></div>`:""}</dl>`:""}
    <div class="row"><button type="button" class="btn primary" data-go="once">Preparar la jornada</button><button type="button" class="btn" data-hq="rv:plan">Plan de partido</button><button type="button" class="btn" data-hq="rv:ficha">Ficha del rival</button></div></div>`;}
function hmNextHtml(){
  let nx="";try{const L=RVS.live;
    const amH=(a,liga)=>`<div class="hnext"><span class="k">Próximo partido · amistoso</span><b>${stcCrest(a.rival)}${esc(a.rival)}</b><span>${esc(entFmt(a.fecha))}${a.hora?` · ${esc(a.hora)}`:""} · ${a.casa?"en casa":"fuera"}${liga?` · después, ${esc(liga)}`:""}</span>
        <div class="row"><button type="button" class="btn primary" data-go="once">Preparar el partido</button><button type="button" class="btn" data-cal="am:${esc(a.id)}">Abrir en Analista</button></div></div>`;
    const hoyI=hmIso(new Date());const am=typeof anaAmistosos==="function"?anaAmistosos().find(a=>a.fecha>=hoyI):null;const g=k=>L.ev.filter(e=>e.k===k).length;
    if(L&&L.rival&&(L.running||(L.ev.length&&rvSecs()>0))){nx=`<div class="hnext live"><span class="k">Partido en curso</span><b>${esc(L.rival)} · ${g("golNos")}-${g("golEllos")}</b><span>${L.half}ª parte · minuto ${rvAbs(L.half,rvMinNow())}′${L.running?"":" · reloj parado"}</span><div class="row"><button type="button" class="btn primary" data-hq="rv:live">Abrir el directo</button></div></div>`;}
    else{const fx=rvNextFixture();
     // fecha del próximo de liga (con el día real de la semana) para compararla con el amistoso
     let ligaF=null,ligaT="";try{const n0=rvAutoNext();const l0=n0?rvNextLeg(rvFicha(n0)):null;if(l0){ligaF=hmIso(l0.d);const wm0=PLN.cal&&typeof wkMatch==="function"?wkMatch(weekOfDate(ligaF)):null;if(wm0&&!wm0.amistoso)ligaF=wm0.date;ligaT=`${n0} el ${entFmt(ligaF)}`;}}catch(e){}
     if(am&&(!ligaF||am.fecha<ligaF||(fx&&fx.retirado&&weekOfDate(am.fecha)===weekOfDate(hoyI))))nx=amH(am,ligaT);
     else if(fx&&fx.retirado)nx=`<div class="hnext rest"><span class="k">Esta semana</span><b>Descanso</b><span>${esc(fx.txt)} · ${esc(fx.r)} se ha retirado</span>
        <div class="row"><button type="button" class="btn" data-hq="ej:#wk">Ver la semana</button></div></div>`;
     else{const n=rvAutoNext();if(n){const f=rvFicha(n);const l=rvNextLeg(f);
      // día y hora reales si se han puesto en la semana (Entrenamiento)
      let lt=l?l.txt:"";try{if(l&&PLN.cal&&typeof wkMatch==="function"){const wm=wkMatch(weekOfDate(hmIso(l.d)));if(wm)lt=`${l.txt.split(" · ")[0]} · ${entFmt(wm.date)}${wm.hora?` · ${wm.hora}`:""}`;}}catch(e){}
      nx=hmNextBig(n,f,l,lt);}}}}catch(e){}
  return nx||`<div class="hnext"><span class="k">Próximo partido</span><b>Sin calendario</b><span>Carga el calendario de la temporada en Ajustes (el engranaje de arriba).</span></div>`;}
// ---------------------------------------------------------------- portada: en el móvil, ventanas enteras (menú ↔ liga, próximo partido, calendario)
let hmHzPos=0;
const HM_BACK=`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`;
function hmLigaPaint(){const L=$("#hmLiga");if(!L||typeof ligaHtml!=="function")return;const st=L.scrollTop;L.innerHTML=ligaHtml();L.scrollTop=st;}
function renderHome(){const box=$("#viewHome");if(!box)return;
  const hz0=$("#hmHz"),lg0=$("#hmLiga");const hzL=hz0?hz0.scrollLeft:0,lgT=lg0?lg0.scrollTop:0;
  const nx=hmNextHtml();
  const menu=HM_MENU.map(it=>`<button type="button" class="mb${it.soon?" soon":""}" style="--mc:${it.c};--mi:${it.i}" ${it.soon?`data-soon="${it.t}"`:`data-go="${it.go}"`}>
     <span class="mbi">${HM_SVG(it.ic)}</span><span class="mbt"><b>${it.t}</b><span>${esc(hmStatus(it.k))}</span></span><span class="mbc" aria-hidden="true">›</span></button>`).join("");
  const gear=`<button type="button" class="hmgear" data-go="ajustes" aria-label="Ajustes: documentos, copias, nube e IA" title="Ajustes">${HM_SVG("ajustes")}<i class="hmgear-dot" aria-hidden="true"></i></button>`;
  const head=cls=>`<header class="hm-head ${cls}" aria-label="Equipo"><div class="htxt"><div class="club">Stadium Casablanca</div><h2>Juvenil B</h2><p>Primera Juvenil · Temporada 26/27</p></div><div class="crestslot">${hmCrest()}</div>${gear}</header>`;
  box.innerHTML=`${head("hm-head-big")}
   <div class="hm-pages" id="hmPages">
     <section class="hm-pg hm-p1" data-pg="0" aria-label="Menú y liga">
       <div class="hm-hz" id="hmHz">
         <div class="hm-hpg hm-main" data-hp="0">${head("hm-head-sm")}
           <nav class="hm-menu" aria-label="Secciones">${menu}</nav>
           <div class="hm-hdots"><button type="button" data-hz="0" aria-current="true">Menú</button><button type="button" data-hz="1">Liga ›</button></div></div>
         <section class="hm-hpg hm-liga" data-hp="1" id="hmLiga" aria-label="Liga">${typeof ligaHtml==="function"?ligaHtml():""}</section>
       </div></section>
     <section class="hm-pg hm-p2 hm-next" data-pg="1" aria-label="Próximo partido">${nx}</section>
     <section class="hm-pg hm-p3" data-pg="2" aria-label="Calendario">
       <div class="hm-cal">${hmCal()}</div>
     </section>
   </div>
   <nav class="hm-vdots" aria-label="Ventanas de la portada">${["Menú","Próximo partido","Calendario"].map((t,i)=>`<button type="button" data-pgo="${i}" aria-label="${t}"${i?"":` aria-current="true"`}></button>`).join("")}</nav>`;
  const hz=$("#hmHz");if(hz){hz.scrollLeft=hzL;hmHzDots();}const lg=$("#hmLiga");if(lg)lg.scrollTop=lgT;
  hmPgWatch();
  if(window.STC_cloudPaint)window.STC_cloudPaint();}
// ---------------------------------------------------------------- Ajustes (engranaje arriba a la derecha del menú): documentos, copias, nube, datos cargados e IA
function hmRe(){if(typeof tab!=="undefined"&&tab==="ajustes")renderAjustes();else renderHome();}
function renderAjustes(){const box=$("#viewAjustes");if(!box)return;
  box.innerHTML=`${homeMsg?`<div class="banner"><b>Aviso.</b><span>${esc(homeMsg)}</span></div>`:""}
   ${hmImp&&hmImp.pack?`<div class="banner"><b>¿Añadir «${esc(hmImp.pack.titulo||"paquete de datos")}»?</b><span>Añade ${esc(hmImp.desc)}. No borra nada más${window.STC_CLOUD&&STC_CLOUD.eid?" y se sube a la nube del equipo":""}.</span><button type="button" class="btn primary" data-hq="impok">Añadir</button><button type="button" class="btn" data-hq="impno">Cancelar</button></div>`:hmImp?`<div class="banner"><b>¿Importar la copia del ${esc(hmImp.fecha)}?</b><span>Sustituye ${hmImp.n} ${hmImp.n===1?"bloque":"bloques"} de datos de este dispositivo${window.STC_CLOUD&&STC_CLOUD.eid?" y de la nube del equipo":""}.</span><button type="button" class="btn primary" data-hq="impok">Importar</button><button type="button" class="btn" data-hq="impno">Cancelar</button></div>`:""}
   <section class="card ajs" aria-labelledby="ajDoc"><h2 id="ajDoc">Documentos y copias${hlp("«Cargar documentos» admite la plantilla, el calendario, la planificación, la BBDD de ejercicios y los escudos, varios a la vez. «Exportar copia» guarda todo lo de la app en un archivo; «Importar copia» lo recupera en otro dispositivo o carga un paquete preparado por Claude.")}</h2>
     <div class="hload"><label class="btn primary" for="fileIn">${HM_UP}Cargar documentos</label><button type="button" class="btn" data-hq="export">Exportar copia</button><label class="btn" for="impIn">Importar copia</label><input type="file" id="impIn" accept=".json,application/json" hidden>${hmFiles&&!homeMsg?`<span class="hok">${esc(hmFiles)}</span>`:""}${hmExpMsg?`<span class="hok">${esc(hmExpMsg)}</span>`:""}</div>
</section>
   <section class="card ajs" aria-labelledby="ajNube"><h2 id="ajNube">Nube del cuerpo técnico <small id="cloudSum">…</small></h2>
     <section class="cloudbox" id="cloudBox" aria-label="Nube del cuerpo técnico" aria-live="polite"></section></section>
   <section class="card ajs" aria-labelledby="ajDat"><h2 id="ajDat">Datos cargados</h2>${typeof onceDataHtml==="function"?onceDataHtml():""}${typeof ejBbddHtml==="function"?ejBbddHtml():""}</section>
   <section class="card ajs" aria-labelledby="ajIa"><h2 id="ajIa">IA · Claude</h2>${typeof iaCfgHtml==="function"?iaCfgHtml():""}</section>`;
  if(window.STC_cloudPaint)window.STC_cloudPaint();}
// puntos: horizontal (menú/liga) y vertical (ventanas)
function hmHzDots(){const hz=$("#hmHz");if(!hz)return;const i=Math.round(hz.scrollLeft/Math.max(1,hz.clientWidth));hmHzPos=i;
  document.querySelectorAll(".hm-hdots [data-hz]").forEach(b=>{if(+b.dataset.hz===i)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current");});}
let hmPgObs=null;
function hmPgWatch(){if(hmPgObs)hmPgObs.disconnect();if(!("IntersectionObserver" in window))return;
  hmPgObs=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>=.5){const i=e.target.dataset.pg;document.querySelectorAll(".hm-vdots [data-pgo]").forEach(b=>{if(b.dataset.pgo===i)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current");});}});},{threshold:[.5]});
  document.querySelectorAll(".hm-pg").forEach(p=>hmPgObs.observe(p));
  const hz=$("#hmHz");if(hz)hz.addEventListener("scroll",()=>{clearTimeout(hz._t);hz._t=setTimeout(hmHzDots,60);},{passive:true});}
function hmSnap(){document.documentElement.classList.toggle("hm-snap",typeof tab!=="undefined"&&tab==="home");}
$("#viewHome").addEventListener("toggle",e=>{if(e.target.id==="hAdmin")hmAdminOpen=e.target.open;const lg=e.target.dataset&&e.target.dataset.lg;if(lg&&typeof ligaOpen!=="undefined"){if(e.target.open)ligaOpen.add(lg);else ligaOpen.delete(lg);}},true);
$("#viewHome").addEventListener("click",e=>{if(e.target.closest("#hAdmin > summary"))window.STC_adminTouched=true;});
function hmGo(a){const [kind,v]=a.split(":");
  if(kind==="go"){setTab(v);}
  else if(kind==="ph"){try{phase=v;}catch(e){}setTab("once");try{render();}catch(e){}}
  else if(kind==="ej"){if(typeof ejSub!=="undefined"){ejSub="semana";ejWin=null;}setTab("ej");const el=document.querySelector(v);if(el)setTimeout(()=>el.scrollIntoView({behavior:"smooth",block:"start"}),30);return;}
  else if(kind==="rv"){try{RVS.sub=v;saveRival();}catch(e){}setTab("rival");}
  window.scrollTo({top:0});}
// copia de seguridad: todo lo que la pizarra guarda en este navegador, en un JSON
async function hmExport(b){
  const claves={};let n=0,bytes=0;
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&/^pizarra/i.test(k)){const v=localStorage.getItem(k);claves[k]=v;n++;bytes+=v?v.length:0;}}}catch(e){}
  if(!n){hmExpMsg="En este dispositivo no hay datos guardados de la pizarra. Exporta desde el móvil u ordenador donde la usas.";hmRe();return;}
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
  hmRe();
}
// importar una copia (la del artefacto de claude.ai o la de otro dispositivo)
function hmReadCopy(file){
  const r=new FileReader();
  r.onload=()=>{try{const d=JSON.parse(String(r.result||""));
      if(d&&d.app==="pizarra-stc"&&d.paquete){const desc=hmPackDesc(d);if(!desc)throw new Error("El paquete está vacío.");hmImp={pack:d,desc};homeMsg="";hmRe();return;}
      if(!d||d.app!=="pizarra-stc"||!d.claves||typeof d.claves!=="object")throw new Error("Este archivo no es una copia de la pizarra.");
      const claves={};Object.keys(d.claves).forEach(k=>{if(/^pizarra/.test(k)&&typeof d.claves[k]==="string")claves[k]=d.claves[k];});
      const n=Object.keys(claves).length;if(!n)throw new Error("La copia está vacía.");
      hmImp={claves,n,fecha:d.exportado?new Date(d.exportado).toLocaleDateString("es-ES"):"archivo"};homeMsg="";}
    catch(e){hmImp=null;homeMsg=e.message||String(e);}
    hmRe();};
  r.onerror=()=>{homeMsg="No se ha podido leer el archivo.";hmRe();};
  r.readAsText(file);
}
// paquete: datos sueltos que se AÑADEN (ejercicios, sesiones, test de finalización) sin sustituir el resto
function hmPackDesc(d){const p=[];const ej=(d.ejercicios||[]).length;if(ej)p.push(`${ej} ejercicio${ej===1?"":"s"} a la BBDD`);
  const ss=Object.keys(d.sesiones||{}).sort();if(ss.length)p.push(`${ss.length===1?"la sesión":"las sesiones"} del ${ss.map(x=>typeof entFmt==="function"?entFmt(x):x).join(" y del ")}${typeof SEM!=="undefined"&&ss.some(x=>SEM.ses[x])?" (sustituye la que había guardada)":""}`);
  const fs=(d.finalizacion&&d.finalizacion.ses||[]).length;if(fs)p.push(`${fs} ${fs===1?"sesión":"sesiones"} del test de finalización`);return p.join(", ");}
function hmPackApply(d){const out=[];const P=(DATA&&DATA.players||[]).map(p=>p.name);const nm=m=>{const k=norm(m);return P.find(x=>norm(x)===k)||m;};const idMap={};
  if(Array.isArray(d.ejercicios)&&typeof EJX!=="undefined"){const all=(EJ&&EJ.items||[]).concat(EJX.items);const ids=new Set(all.map(x=>x.id));let n=0;
    d.ejercicios.forEach(x=>{if(!x||!x.nombre)return;const same=all.find(y=>norm(y.nombre)===norm(x.nombre));if(same){idMap[x.id]=same.id;return;}
      let id=x.id&&!ids.has(x.id)?x.id:null;if(!id){let i=1;while(ids.has("AP"+String(i).padStart(3,"0")))i++;id="AP"+String(i).padStart(3,"0");}ids.add(id);idMap[x.id]=id;
      const it={...x,id,usos:[]};delete it.app;EJX.items.push(it);n++;});
    if(n){saveEjx();ejxMerge();saveEj();out.push(`${n} ejercicio${n===1?"":"s"}`);}}
  if(d.sesiones&&typeof SEM!=="undefined"){let n=0;Object.entries(d.sesiones).forEach(([day,ap])=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!ap||!Array.isArray(ap.items))return;
      SEM.ses[day]={items:ap.items.map(id=>idMap[id]||id),md:ap.md||"",t:Date.now()};if(ap.notas)SEM.ses[day].notas=ap.notas;n++;});
    if(n){saveSem();out.push(`${n} ${n===1?"sesión":"sesiones"} de entrenamiento`);}}
  if(d.finalizacion&&typeof FIN!=="undefined"){const F=d.finalizacion;let n=0;
    (F.ses||[]).forEach(s=>{if(!s||!s.id||FIN.ses.some(x=>x.id===s.id))return;const r={},gk={};
      Object.entries(s.r||{}).forEach(([pr,byM])=>{r[pr]={};Object.entries(byM).forEach(([m,byT])=>{r[pr][nm(m)]=byT;});});
      Object.entries(s.gk||{}).forEach(([pr,byT])=>{gk[pr]={};Object.entries(byT).forEach(([t,g])=>{gk[pr][t]=nm(g);});});
      FIN.ses.push({...s,r,gk,fuera:(s.fuera||[]).map(nm)});n++;});
    if(Array.isArray(F.orden)&&!(FIN.orden&&FIN.orden.length))FIN.orden=F.orden.map(nm);
    if(n||F.orden){saveFin();}if(n)out.push(`${n} ${n===1?"sesión":"sesiones"} del test de finalización`);}
  return out;}
const hmImpChange=e=>{if(e.target.id!=="impIn")return;const f=e.target.files&&e.target.files[0];e.target.value="";if(f)hmReadCopy(f);};
$("#viewHome").addEventListener("change",hmImpChange);$("#viewAjustes").addEventListener("change",hmImpChange);
function hmClick(e){const b=e.target.closest("button");if(!b)return;
  if(b.dataset.hz!=null){const hz=$("#hmHz");if(hz)hz.scrollTo({left:+b.dataset.hz*hz.clientWidth,behavior:"smooth"});return;}
  if(b.dataset.pgo!=null){const pg=document.querySelector(`.hm-pg[data-pg="${b.dataset.pgo}"]`);if(pg)pg.scrollIntoView({behavior:"smooth",block:"start"});return;}
  if(b.dataset.aact&&typeof ligaAct==="function"&&ligaAct(b.dataset.aact,b,$("#hmLiga")||document)){hmRe();return;}
  if(b.dataset.hq==="export"){hmExport(b);return;}
  if(b.dataset.hq==="impno"){hmImp=null;hmRe();return;}
  if(b.dataset.hq==="impok"&&hmImp&&hmImp.pack){const d=hmImp.pack,desc=hmImp.desc;hmImp=null;let r=null;try{r=hmPackApply(d);}catch(err){homeMsg="No se ha podido añadir el paquete: "+(err.message||err);hmRe();return;}
    hmExpMsg=`Añadido: ${r.join(", ")||"nada nuevo (ya estaba todo)"}.`;if(window.STC_reload)window.STC_reload();else hmRe();return;}
  if(b.dataset.hq==="impok"&&hmImp){const c=hmImp.claves,n=hmImp.n;hmImp=null;
    // una copia sin las jugadas de ABP no borra las que ya hay
    if(c["pizarraPriv.v1"]){try{const inc=JSON.parse(c["pizarraPriv.v1"]),cur=JSON.parse(localStorage.getItem("pizarraPriv.v1")||"null");
      if(inc&&cur){["plays","dplays"].forEach(k=>{if(!Array.isArray(inc[k])&&Array.isArray(cur[k]))inc[k]=cur[k];});c["pizarraPriv.v1"]=JSON.stringify(inc);}}catch(err){}}
    Object.keys(c).forEach(k=>{try{localStorage.setItem(k,c[k]);}catch(err){}});
    hmExpMsg=`Copia importada: ${n} ${n===1?"bloque":"bloques"} de datos.`;
    if(window.STC_reload)window.STC_reload();else hmRe();return;}
  if(b.dataset.go){if(b.dataset.go==="rival"&&b.classList.contains("mb")&&typeof RVS!=="undefined"){RVS.sub="rivales";try{saveRival();}catch(err){}}setTab(b.dataset.go);window.scrollTo({top:0});return;}
  if(b.dataset.temp){if(typeof ejSub!=="undefined"){ejSub="temporada";ejWin=null;}setTab("ej");window.scrollTo({top:0});return;}
  if(b.dataset.mon!=null){const t=new Date();hmMonth=b.dataset.mon==="0"?new Date(t.getFullYear(),t.getMonth(),1):new Date(hmMonth.getFullYear(),hmMonth.getMonth()+(+b.dataset.mon),1);hmRe();return;}
  if(b.dataset.cal){const [k,v]=b.dataset.cal.split(/:(.*)/s);
    if(k==="am"){try{anaSub="partidos";anaSel=v;anaVid=false;}catch(err){}setTab("analista");window.scrollTo({top:0});return;}
    if(k==="dia"){if(typeof ejOpenDay==="function")ejOpenDay(v);return;}
    if(k==="wk"){wkSel=+v;savePl();if(typeof ejSub!=="undefined"){ejSub="semana";ejWin=null;}setTab("ej");setTimeout(()=>{const w=$("#wk");if(w)w.scrollIntoView({behavior:"smooth",block:"start"});},30);return;}
    if(k==="rv"){try{const r=rvRows().find(x=>stcNorm(x.rival)&&(stcNorm(v).includes(stcNorm(x.rival))||stcNorm(x.rival).includes(stcNorm(v))));RVS.sel=r?r.rival:v;RVS.selFor=rvAutoNext();RVS.sub="ficha";saveRival();}catch(err){}setTab("rival");window.scrollTo({top:0});return;}}
  if(b.dataset.soon){homeMsg=`${b.dataset.soon} está en construcción: llega en las próximas entregas.`;hmRe();window.scrollTo({top:0});return;}
  if(b.dataset.hq==="onceforget"){if(typeof onceForget==="function")onceForget();hmRe();return;}
  if(b.dataset.hq==="ejforget"){if(typeof ejForget==="function")ejForget();hmRe();return;}
  if(b.dataset.hq)hmGo(b.dataset.hq);}
$("#viewHome").addEventListener("click",hmClick);$("#viewAjustes").addEventListener("click",hmClick);
// ABP: un solo bloque con «A favor / En contra»
$("#abpMode").addEventListener("click",e=>{const m=e.target.closest("button")?.dataset.m;if(m&&m!==tab)setTab(m);});
// barra de sección (fuera de la portada): volver al inicio y nombre del bloque
const HM_TITLES={ajustes:["Ajustes","ajustes","#F7F9F3"],psico:["Psicología","psico","#C9B6F0"],fisico:["Preparador físico","fisico","#F3A36A"],plantilla:["Plantilla","plantilla","#F7F9F3"],analista:["Analista","analista","#7FD3CF"],once:["Jornada","once","#F2C230"],abp:["Jornada","once","#F2C230"],pizarra:["Jornada","once","#F2C230"],abpd:["Jornada","once","#F2C230"],ej:["Entrenamiento","ej","#FF8A7A"],rival:["Scouting","rival","#8DB8F0"]};
(()=>{const h=document.querySelector("header.top");if(!h)return;const d=document.createElement("div");d.className="secbar";d.id="secbar";h.insertBefore(d,h.firstChild);
  d.addEventListener("click",e=>{if(e.target.closest("[data-home]")){setTab("home");window.scrollTo({top:0});return;}
    const pss=e.target.closest("[data-pssub]");if(pss){psTab=pss.dataset.pssub;psView="lista";psOpen="";hmSecbar();renderPsico();window.scrollTo({top:0});return;}
    const pls=e.target.closest("[data-plsub]");if(pls){plTab=pls.dataset.plsub;plView="lista";plEdit=false;hmSecbar();renderPlantilla();window.scrollTo({top:0});return;}
    const rs=e.target.closest("[data-rvsub]");if(rs){RVS.sub=rs.dataset.rvsub;try{rvArmSet(0);}catch(err){}saveRival();hmSecbar();renderRival();window.scrollTo({top:0});return;}
    const as=e.target.closest("[data-asub]");if(as){anaSub=as.dataset.asub;hmSecbar();renderAnalista();window.scrollTo({top:0});return;}
    const fs=e.target.closest("[data-fsub]");if(fs){fisSub=fs.dataset.fsub;hmSecbar();renderFisico();window.scrollTo({top:0});return;}
    const es=e.target.closest("[data-esub]");if(es){ejGo(es.dataset.esub,null);return;}
    const j=e.target.closest("[data-jsub]");if(j&&j.dataset.jsub!==tab&&!(j.dataset.jsub==="abp"&&tab==="abpd"))setTab(j.dataset.jsub);});})();
function hmSecbar(){const d=$("#secbar");if(!d)return;const T=HM_TITLES[tab];if(!T){d.innerHTML="";return;}
  d.innerHTML=`<button type="button" class="back" data-home aria-label="Volver al inicio"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span class="crestslot">${hmCrest()}</span></button><h1 class="sectitle" style="--sc:${T[2]}">${HM_SVG(T[1],"sti")}${T[0]}</h1>${tab==="plantilla"&&typeof plTab!=="undefined"?`<div class="seg jsub" role="group" aria-label="Apartados de la plantilla">${[["jug","Jugadores"],["pdi","Desarrollo"]].map(([k,t])=>`<button type="button" data-plsub="${k}" aria-pressed="${plTab===k}">${t}</button>`).join("")}</div>`:""}${tab==="psico"&&typeof psTab!=="undefined"?`<div class="seg jsub" role="group" aria-label="Apartados de psicología">${[["vest","Vestuario"],["seg","Seguimiento"],["res","Resumen"]].map(([k,t])=>`<button type="button" data-pssub="${k}" aria-pressed="${psView==="win"?psFrom===k:psTab===k}">${t}</button>`).join("")}</div>`:""}${tab==="rival"&&typeof RVS!=="undefined"?`<div class="seg jsub" role="group" aria-label="Apartados de scouting">${RV_SUBS.map(([k,t])=>`<button type="button" data-rvsub="${k}" aria-pressed="${(RVS.sub==="guia"?"ficha":RVS.sub)===k}">${t}</button>`).join("")}</div>`:""}${tab==="analista"&&typeof anaSub!=="undefined"?`<div class="seg jsub" role="group" aria-label="Apartados del analista">${[["partidos","Partidos"],["resumen","Resumen"],["jugadores","Jugadores"],["final","Finalización"]].map(([k,t])=>`<button type="button" data-asub="${k}" aria-pressed="${anaSub===k}">${t}</button>`).join("")}</div>`:""}${tab==="fisico"&&typeof fisSub!=="undefined"?`<div class="seg jsub" role="group" aria-label="Apartados del preparador físico">${[["tests","Tests"],["carga","Carga"]].map(([k,t])=>`<button type="button" data-fsub="${k}" aria-pressed="${fisSub===k}">${t}</button>`).join("")}</div>`:""}${tab==="ej"&&typeof ejSub!=="undefined"?`<div class="seg jsub ejtabs" role="group" aria-label="Apartados de entrenamiento">${EJ_SUBS.map(([k,t])=>`<button type="button" data-esub="${k}" aria-pressed="${ejSub===k}">${t}</button>`).join("")}</div>`:""}${["once","abp","abpd","pizarra"].includes(tab)?`<div class="seg jsub" role="group" aria-label="Apartados de la jornada"><button type="button" data-jsub="once" aria-pressed="${tab==="once"}">Alineación</button><button type="button" data-jsub="abp" aria-pressed="${tab==="abp"||tab==="abpd"}">ABP</button><button type="button" data-jsub="pizarra" aria-pressed="${tab==="pizarra"}">Pizarra</button></div>`:""}`;}
$("#fileIn").addEventListener("change",e=>{const fs=[...(e.target.files||[])];if(!fs.length)return;
  homeMsg="";hmFiles="Cargado: "+fs.map(f=>f.name.replace(/\.[a-z0-9]+$/i,"")).join(" · ");
  setTimeout(()=>{if(tab==="home"||tab==="ajustes")hmRe();},1500);});
function afterTab(){document.body.dataset.tab=tab;hmSnap();if(tab!=="home"&&tab!=="ajustes"){homeMsg="";hmFiles="";hmExpMsg="";}const mm=$("#abpMode");if(mm)[...mm.children].forEach(b=>b.setAttribute("aria-pressed",b.dataset.m===tab));hmSecbar();}
// iconos y color de cada pestaña
Object.entries(HM_TABIC).forEach(([id,ic])=>{const b=document.getElementById(id);if(!b)return;b.insertAdjacentHTML("afterbegin",HM_SVG(ic,"ti"));b.style.setProperty("--sc",HM_TABCOL[id]);});
// cuadros de texto que crecen solos donde el navegador no sabe hacerlo con CSS (field-sizing)
(function(){if(window.CSS&&CSS.supports&&CSS.supports("field-sizing","content"))return;
  const fit=t=>{if(!t.isConnected||!t.getClientRects().length)return;t.style.height="auto";const cs=getComputedStyle(t);
    let h=t.scrollHeight+parseFloat(cs.borderTopWidth)+parseFloat(cs.borderBottomWidth);const mx=parseFloat(cs.maxHeight);
    if(mx&&h>mx){h=mx;t.style.overflowY="auto";}else t.style.overflowY="";t.style.height=h+"px";};
  let q=0;const all=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;document.querySelectorAll("textarea").forEach(fit);});};
  document.addEventListener("input",e=>{if(e.target.tagName==="TEXTAREA")fit(e.target);},true);
  document.addEventListener("focusin",e=>{if(e.target.tagName==="TEXTAREA")fit(e.target);},true);
  document.addEventListener("toggle",all,true);
  new MutationObserver(all).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","open"]});
  let w=innerWidth;addEventListener("resize",()=>{if(innerWidth!==w){w=innerWidth;document.querySelectorAll("textarea").forEach(t=>t.style.height="");all();}});
  all();})();
hmPaintCrests();
afterTab();
if(tab==="home")renderHome();
// la portada refleja lo que cambie en otras pestañas (marcador en directo, Excel cargado)
setInterval(()=>{if(tab==="home"&&!document.hidden){const a=document.activeElement;if(!a||!$("#viewHome").contains(a))renderHome();}},30000);
