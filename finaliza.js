// ================================================================ ANALISTA › FINALIZACIÓN: test de finalización por baterías, tandas y portero
// pizarraFin.v1 = {ses:[{id,fecha,bat,pasada,nt,gk:{F01:{1:"MARTÍN"}},r:{F01:{LATO:{1:"G",2:"P"}}},fuera:[],notas}],orden:[nombres]}
// G = gol · P = parada · F = fuera o poste. El portero se elige una vez por tanda y cada prueba; las paradas y los goles encajados salen de ahí.
const LSFIN="pizarraFin.v1";
let FIN={ses:[],orden:null},finUI={ses:null,pr:null,t:1,mode:"sum",vista:"apuntar",aus:false,undo:[],last:null,ed:false};
function loadFin(){try{const s=JSON.parse(localStorage.getItem(LSFIN)||"null");FIN=s&&typeof s==="object"?s:{};}catch(e){FIN={};}if(!Array.isArray(FIN.ses))FIN.ses=[];}
const saveFin=()=>{try{localStorage.setItem(LSFIN,JSON.stringify(FIN));}catch(e){}};
function finReload(){loadFin();}
const FIN_Z={Z1:"Área pequeña",Z2:"Centro del área",Z3:"Área escorada",Z4:"Frontal centro",Z5:"Frontal escorada",Z6:"Media distancia"};
// batería de pruebas (hoja PRUEBAS del Excel del test)
const FIN_PR=[
 ["F01","A","Pase de la muerte","Z2","Primer toque","Interior",1,"Un compañero conduce hasta la línea de fondo y da un pase atrás raso al punto de penalti. El rematador entra en carrera desde la frontal y remata de primera.","Atacar el balón en carrera, no esperarlo. Interior, ajustado y abajo."],
 ["F02","A","Remate de primera con la pierna mala","Z1","Primer toque","Pie no dominante",3,"Pase raso al primer palo desde el lado que obliga a rematar con la pierna no dominante. Remate de primera.","Si remata con la pierna buena, no cuenta: no lo apuntes."],
 ["F03","A","Centro y remate de cabeza","Z2","Primer toque","Cabeza",2,"Centro bombeado desde banda (centra el siguiente de la fila). Ataque al primer o segundo palo en carrera y remate de cabeza.","Centro malo: no lo apuntes. Cabeza hacia abajo y al palo contrario al que viene el balón."],
 ["F04","A","Pared y remate de primera","Z2","Primer toque","Empeine",2,"Pase al apoyo fijo en la frontal, pared, entrada en el área y remate de primera.","No controlar."],
 ["F05","B","Control orientado y tiro desde la frontal","Z4","Tras control","Empeine",2,"Recibe de perfil un pase desde un lado, controla orientado hacia la portería y tira con 2 toques como máximo.","El primer control decide el tiro: si controla hacia atrás, tiro peor."],
 ["F06","B","Conducción hacia dentro y tiro cruzado","Z5","Tras conducción","Rosca",2,"Sale desde la banda a la altura de la frontal, conduce hacia dentro y tira cruzado al palo largo.","Desde los dos lados: así sale también con la pierna mala."],
 ["F07","B","Tiro lejano","Z6","Tras control","Empeine",2,"Pase horizontal, control y tiro desde más de 22 m.","Va en pareja con F08."],
 ["F08","B","Remate al rechace","Z1","Rechace","Libre",2,"Mientras uno tira de lejos (F07), el otro sale desde la frontal a seguir el tiro.","Solo se apunta si hay rechace y llega a rematarlo."],
 ["F09","C","Volea o media volea","Z4","Primer toque","Volea",3,"Balón bombeado a la frontal (lanzado con la mano, como un rechace de córner). Remate de volea o media volea, sin controlar.","Cuerpo encima del balón: si se echa atrás, el tiro sale por arriba."],
 ["F10","C","Mano a mano tras ruptura","Z2","Mano a mano","Definición",2,"Desmarque de ruptura desde unos 30 m, pase en profundidad y definición contra el portero en 6 segundos como máximo.","Fíjate en cómo define: ajustado, regate al portero o vaselina."],
 ["F11","C","1 contra 1 con defensor","Z4","Con defensor","Definición",3,"Recibe en la frontal con un defensor saliendo desde dentro. 5 segundos para tirar.","Sirve también como dato del defensor: que tape el tiro cruzado."],
 ["F12","C","Penalti","Z2","Balón parado","Libre",1,"Penalti con portero.","Sirve para fijar los tres lanzadores."]
].map(([id,bat,n,zona,sit,sup,dif,como,clave])=>({id,bat,n,zona,sit,sup,dif,como,clave}));
const FIN_BAT={A:"Dentro del área",B:"Desde fuera",C:"Definición y oposición"};
const FIN_O=[["G","Gol"],["P","Parada"],["F","Fuera"]];
const FIN_MIN=5; // intentos mínimos para dar un %
const finPr=id=>FIN_PR.find(p=>p.id===id);
const finSesSel=()=>FIN.ses.find(s=>s.id===finUI.ses)||null;
const finSorted=()=>FIN.ses.slice().sort((a,b)=>a.fecha<b.fecha?1:a.fecha>b.fecha?-1:(b.id>a.id?1:-1));
function finGKs(){const g=(DATA&&DATA.players||[]).filter(p=>p.dem==="POR").map(p=>p.name);return g.length?g:["MARTÍN","PRIETO"];}
function finAll(){const P=(DATA&&DATA.players||[]).filter(p=>p.dem!=="POR").map(p=>p.name);const ord=(FIN.orden||[]).filter(m=>P.includes(m));return ord.concat(P.filter(m=>!ord.includes(m)));}
const finAbs=(s,m)=>{const a=AUS&&AUS.reg&&AUS.reg[s.fecha];return !!(a&&auAus(a[m]));};
function finPlayers(s){const out=(s.fuera||[]);return finAll().filter(m=>finUI.aus||(!out.includes(m)&&!finAbs(s,m)));}
const finRes=(s,pr,m,t)=>((s.r[pr]||{})[m]||{})[t]||"";
function finSet(s,pr,m,t,v){const prev=finRes(s,pr,m,t);s.r[pr]=s.r[pr]||{};const o=s.r[pr][m]=s.r[pr][m]||{};if(v)o[t]=v;else delete o[t];if(!Object.keys(o).length)delete s.r[pr][m];
  finUI.undo.push({s:s.id,pr,m,t,prev});finUI.ed=false;if(finUI.undo.length>60)finUI.undo.shift();finUI.last={pr,m,t};saveFin();}
const finGk=(s,pr,t)=>((s.gk||{})[pr]||{})[t]||"";
function finGkSet(s,pr,t,g){s.gk=s.gk||{};const o=s.gk[pr]=s.gk[pr]||{};if(g)o[t]=g;else delete o[t];saveFin();}
const finIni=g=>shortName(g).charAt(0).toUpperCase();
function finNew(){const hoy=entIso(new Date());const bat=finUI.newBat||"A";const pas=FIN.ses.filter(s=>s.bat===bat).length+1;
  const s={id:"f"+Date.now().toString(36),fecha:hoy,bat,pasada:pas,nt:3,gk:{},r:{},fuera:[],notas:""};FIN.ses.push(s);saveFin();finUI.ses=s.id;finUI.pr=FIN_PR.find(p=>p.bat===bat).id;finUI.t=1;finUI.undo=[];finUI.ed=true;}

// ---------------------------------------------------------------- recuentos
function finCount(list){const c={i:0,g:0,p:0,f:0};list.forEach(v=>{if(!v)return;c.i++;if(v==="G")c.g++;else if(v==="P")c.p++;else c.f++;});return c;}
// todos los tiros: {s,pr,m,t,v,gk}
function finShots(ses){const out=[];(ses||FIN.ses).forEach(s=>Object.entries(s.r||{}).forEach(([pr,byM])=>Object.entries(byM).forEach(([m,byT])=>Object.entries(byT).forEach(([t,v])=>{if(v)out.push({s,pr,m,t:+t,v,gk:finGk(s,pr,+t)});}))));return out;}
const finPct=(a,b)=>b?Math.round(a/b*100):null;

// ---------------------------------------------------------------- pantalla
function finHtml(){if(finUI.ses&&!finSesSel())finUI.ses=null;if(!finUI.ses&&FIN.ses.length)finUI.ses=finSorted()[0].id;const s=finSesSel();
  const opts=finSorted().map(x=>{const c=finCount(finShots([x]).map(q=>q.v));return `<option value="${esc(x.id)}"${x.id===finUI.ses?" selected":""}>${esc(anaFecha?anaFecha(x.fecha):x.fecha)} · batería ${esc(x.bat)} · ${x.pasada}.ª pasada${c.i?` · ${c.g}/${c.i} goles`:""}</option>`;}).join("");
  return `<section class="card fin"><div class="adh"><div><div class="kicker">Analista</div><h2>Test de finalización</h2></div>
      <div class="seg" role="group" aria-label="Vista">${[["apuntar","Apuntar"],["res","Resultados"]].map(([k,t])=>`<button type="button" data-finv="${k}" aria-pressed="${finUI.vista===k}">${t}</button>`).join("")}</div></div>
    <div class="finses">${FIN.ses.length?`<label class="f">Sesión<select data-finf="ses">${opts}</select></label>`:`<p class="muted" style="margin:0">Todavía no hay ninguna sesión del test.</p>`}
      <span class="finnew"><select data-finf="newbat" aria-label="Batería de la sesión nueva">${Object.entries(FIN_BAT).map(([k,t])=>`<option value="${k}"${(finUI.newBat||"A")===k?" selected":""}>Batería ${k} · ${esc(t)}</option>`).join("")}</select><button type="button" class="btn" data-fin="new">Nueva sesión</button></span></div>
    ${finUI.vista==="res"?finResHtml():s?finEntryHtml(s):""}</section>`;}
function finSesEdHtml(s){return `<details class="fined"${finUI.ed?" open":""}><summary>Datos de la sesión</summary><div class="finedg">
    <label class="f">Fecha<input type="date" data-finf="fecha" value="${esc(s.fecha)}"></label>
    <label class="f">Batería<select data-finf="bat">${Object.keys(FIN_BAT).map(k=>`<option${k===s.bat?" selected":""}>${k}</option>`).join("")}</select></label>
    <label class="f">Pasada<input type="number" min="1" max="9" data-finf="pasada" value="${s.pasada}"></label>
    <label class="f">Tandas por prueba<select data-finf="nt">${[1,2,3,4,5].map(v=>`<option${v===s.nt?" selected":""}>${v}</option>`).join("")}</select></label>
    <label class="f wide">Notas<input class="txtin" data-finf="notas" value="${esc(s.notas||"")}" placeholder="Campo, viento, quién centró…"></label></div>
    <button type="button" class="btn ghost" data-fin="del">Borrar esta sesión</button></details>`;}
function finEntryHtml(s){const prs=FIN_PR.filter(p=>p.bat===s.bat);if(!finUI.pr||!prs.some(p=>p.id===finUI.pr))finUI.pr=prs[0].id;const P=finPr(finUI.pr);
  if(finUI.t>s.nt)finUI.t=s.nt;const t=finUI.t;const ms=finPlayers(s);const gks=finGKs();const gk=finGk(s,P.id,t);
  const done=ms.filter(m=>finRes(s,P.id,m,t)).length;
  // el siguiente que tira: el primero sin tiro en esta tanda después del último que apuntaste
  let nx=null;const li=finUI.last&&finUI.last.pr===P.id&&finUI.last.t===t?ms.indexOf(finUI.last.m):-1;
  for(let k=1;k<=ms.length;k++){const m=ms[(li+k+ms.length)%ms.length];if(!finRes(s,P.id,m,t)){nx=m;break;}}if(li<0){nx=ms.find(m=>!finRes(s,P.id,m,t))||null;}
  const chip=pr=>{const c=finCount(finShots([s]).filter(q=>q.pr===pr.id).map(q=>q.v));return `<button type="button" data-finpr="${pr.id}" aria-pressed="${pr.id===P.id}"><b>${pr.id}</b> ${esc(pr.n)}${c.i?` <small>${c.g}/${c.i}</small>`:""}</button>`;};
  const tandas=Array.from({length:s.nt},(_,i)=>i+1);
  const cell=(m,tt)=>{const v=finRes(s,P.id,m,tt);return `<button type="button" class="fint-c o${v||"0"}${tt===t?" cur":""}" data-fint="${tt}" aria-label="${esc(shortName(m))}, tanda ${tt}: ${v?FIN_O.find(o=>o[0]===v)[1]:"sin tiro"}">${v||"·"}</button>`;};
  const row=m=>{const v=finRes(s,P.id,m,t);const c=finCount(tandas.map(tt=>finRes(s,P.id,m,tt)));
    return `<tr class="${m===nx?"next":""}${v?" hecho":""}" data-finm="${esc(m)}"><th scope="row" class="avn">${esc(shortName(m))}<span class="fintmini" aria-hidden="true">${tandas.map(tt=>`<i class="o${finRes(s,P.id,m,tt)||"0"}${tt===t?" cur":""}">${finRes(s,P.id,m,tt)||"·"}</i>`).join("")}</span><button type="button" class="finx" data-finout="${esc(m)}" aria-label="${esc(shortName(m))} no está hoy" title="No está hoy">×</button></th>
      ${tandas.map(tt=>`<td class="ftc">${cell(m,tt)}</td>`).join("")}
      ${FIN_O.map(([o,on])=>`<td><button type="button" class="fino o${o}${v===o?" on":""}" data-fino="${o}" aria-label="${esc(shortName(m))}: ${on}" aria-pressed="${v===o}">${on}</button></td>`).join("")}
      <td class="avs">${c.i?`${c.g}/${c.i}`:""}</td></tr>`;};
  const gs=finShots([s]).filter(q=>q.pr===P.id&&q.v!=="F");const gkSum=gks.map(g=>{const q=gs.filter(x=>x.gk===g);const pa=q.filter(x=>x.v==="P").length;return q.length?`${esc(shortName(g))}: ${pa} parada${pa===1?"":"s"} de ${q.length} a puerta`:"";}).filter(Boolean).join(" · ");
  const sinGk=gs.filter(x=>!x.gk).length;const last=finUI.undo.length?finUI.undo[finUI.undo.length-1]:null;
  const outs=(s.fuera||[]);
  return `${finSesEdHtml(s)}
    <div class="seg finprs" role="group" aria-label="Prueba">${prs.map(chip).join("")}</div>
    <details class="fininfo"><summary>${esc(P.zona)} · ${esc(FIN_Z[P.zona]||"")} · ${esc(P.sit.toLowerCase())} · ${esc(P.sup.toLowerCase())} · dificultad ${P.dif}</summary><p>${esc(P.como)}</p><p class="muted">${esc(P.clave)}</p></details>
    <div class="finbar">
      <div class="seg" role="group" aria-label="Tanda">${tandas.map(tt=>{const g=finGk(s,P.id,tt);return `<button type="button" data-fintanda="${tt}" aria-pressed="${tt===t}">Tanda ${tt}${g?` <small>${esc(finIni(g))}</small>`:""}</button>`;}).join("")}</div>
      <div class="seg fingk${gk?"":" falta"}" role="group" aria-label="Portero de la tanda ${t}">${gks.map(g=>`<button type="button" data-fingk="${esc(g)}" aria-pressed="${g===gk}">${esc(shortName(g))}</button>`).join("")}</div>
      <div class="seg" role="group" aria-label="Qué hace pulsar">${[["sum","Pulsar apunta"],["res","Pulsar borra"]].map(([k,tt])=>`<button type="button" data-finmode="${k}" aria-pressed="${finUI.mode===k}">${tt}</button>`).join("")}</div>
      <button type="button" class="btn" data-fin="undo"${last?"":" disabled"}>${last?`Deshacer: ${esc(shortName(last.m))}, ${esc(last.pr)} T${last.t}`:"Deshacer"}</button></div>
    <p class="muted avhint">${gk?`Tanda ${t} con ${esc(shortName(gk))} en portería.`:`<b class="finwarn">Elige quién está de portero en la tanda ${t}.</b>`} ${finUI.mode==="res"?"Modo borrar: pulsa el resultado que quieres quitar.":`Pulsa Gol, Parada o Fuera en la fila de cada uno; el siguiente en tirar se marca solo. ${done}/${ms.length} han tirado.`}</p>
    ${done===ms.length&&ms.length?`<div class="banner ok finfull"><b>Tanda ${t} completa.</b>${t<s.nt?`<button type="button" class="btn primary" data-fintanda="${t+1}" data-finnext="1">Pasar a la tanda ${t+1}</button>`:(()=>{const i=prs.findIndex(p=>p.id===P.id);return i<prs.length-1?`<button type="button" class="btn primary" data-finpr="${prs[i+1].id}" data-finnext="1">Siguiente prueba: ${prs[i+1].id}</button>`:`<span>Batería terminada.</span>`;})()}</div>`:""}
    <div class="avg fing"><table class="avt fint"><thead><tr><th class="avn" scope="col">Jugador</th>${tandas.map(tt=>`<th scope="col" class="ftc${tt===t?" cur":""}">T${tt}</th>`).join("")}${FIN_O.map(([o,on])=>`<th scope="col" class="o${o}">${on}</th>`).join("")}<th scope="col" class="avs">Goles</th></tr></thead>
      <tbody>${ms.map(row).join("")}</tbody></table></div>
    <p class="muted fingks">${gkSum||"Sin tiros a puerta todavía en esta prueba."}${sinGk?` · <b class="finwarn">${sinGk} tiro${sinGk===1?"":"s"} a puerta sin portero elegido</b>`:""}</p>
    ${outs.length||!finUI.aus?`<p class="muted fingks">${outs.length?`No están hoy: ${outs.map(m=>`<button type="button" class="pname" data-finin="${esc(m)}">${esc(shortName(m))} ↺</button>`).join(", ")}. `:""}<label class="chk"><input type="checkbox" data-finf="aus"${finUI.aus?" checked":""}> Mostrar también a los que faltan</label></p>`:""}`;}
function finResHtml(){const S=finShots();if(!S.length)return `<p class="muted">Sin datos todavía.</p>`;
  const prs=FIN_PR.filter(p=>S.some(q=>q.pr===p.id));const ms=finAll().filter(m=>S.some(q=>q.m===m));
  const by=(m,pr)=>finCount(S.filter(q=>q.m===m&&(!pr||q.pr===pr)).map(q=>q.v));
  const pts=m=>S.filter(q=>q.m===m&&q.v==="G").reduce((a,q)=>a+(finPr(q.pr)||{dif:1}).dif,0);
  const rows=ms.map(m=>{const c=by(m);return {m,c,pts:pts(m),pg:finPct(c.g,c.i),pp:finPct(c.g+c.p,c.i)};}).sort((a,b)=>b.pts-a.pts||((b.pg||0)-(a.pg||0)));
  const shade=(g,i)=>i>=FIN_MIN?`style="background:color-mix(in srgb,var(--accent) ${Math.round(g/i*70)}%,transparent)"`:"";
  const cellPr=(m,pr)=>{const c=by(m,pr);if(!c.i)return `<td class="z">·</td>`;return `<td ${shade(c.g,c.i)} title="${c.g} goles de ${c.i}${c.i<FIN_MIN?` (pocos intentos para un %)`:""}">${c.i>=FIN_MIN?finPct(c.g,c.i)+" %":`<span class="muted">${c.g}/${c.i}</span>`}</td>`;};
  const gks=finGKs();const gkRow=g=>{const q=S.filter(x=>x.gk===g&&x.v!=="F");const pa=q.filter(x=>x.v==="P").length;
    return `<tr><th scope="row" class="avn">${esc(shortName(g))}</th><td>${q.length}</td><td>${q.length-pa}</td><td>${pa}</td><td><b>${q.length?finPct(pa,q.length)+" %":"–"}</b></td>${Object.keys(FIN_Z).map(z=>{const qz=q.filter(x=>(finPr(x.pr)||{}).zona===z);const pz=qz.filter(x=>x.v==="P").length;return `<td title="${pz} de ${qz.length}">${qz.length?`${finPct(pz,qz.length)} % <small class="muted">(${qz.length})</small>`:"·"}</td>`;}).join("")}</tr>`;};
  const grp=(key,lab)=>{const vals=[...new Set(FIN_PR.map(p=>p[key]))];return `<table class="avt finsm"><thead><tr><th class="avn" scope="col">${lab}</th><th scope="col">Intentos</th><th scope="col">Goles</th><th scope="col">% gol</th></tr></thead><tbody>${vals.map(v=>{const q=S.filter(x=>(finPr(x.pr)||{})[key]===v);if(!q.length)return "";const c=finCount(q.map(x=>x.v));return `<tr><th scope="row" class="avn">${esc(v)}</th><td>${c.i}</td><td>${c.g}</td><td><b>${finPct(c.g,c.i)} %</b></td></tr>`;}).join("")}</tbody></table>`;};
  const noGk=S.filter(x=>x.v!=="F"&&!x.gk).length;
  return `<p class="muted avhint">Todas las sesiones juntas. Puntos = goles × dificultad de la prueba. El % de cada prueba sale con ${FIN_MIN} intentos o más; antes, goles/intentos. Con 3 tandas, un gol arriba o abajo mueve el % más de 30 puntos: las conclusiones, a partir de dos pasadas por la misma batería.</p>
    <h3 class="finh">Jugadores</h3>
    <div class="avg fing"><table class="avt finres"><thead><tr><th class="avn" scope="col">Jugador</th><th scope="col">Puntos</th><th scope="col">Intentos</th><th scope="col">Goles</th><th scope="col">% gol</th><th scope="col">% a puerta</th>${prs.map(p=>`<th scope="col" title="${esc(p.n)}">${p.id}<br><small>${esc(p.n.split(" ").slice(0,2).join(" "))}</small></th>`).join("")}</tr></thead>
      <tbody>${rows.map(r=>`<tr><th scope="row" class="avn">${esc(shortName(r.m))}</th><td><b>${r.pts}</b></td><td>${r.c.i}</td><td>${r.c.g}</td><td>${r.pg!=null?r.pg+" %":"–"}</td><td>${r.pp!=null?r.pp+" %":"–"}</td>${prs.map(p=>cellPr(r.m,p.id)).join("")}</tr>`).join("")}</tbody></table></div>
    <h3 class="finh">Porteros</h3>
    <div class="avg fing"><table class="avt finres"><thead><tr><th class="avn" scope="col">Portero</th><th scope="col">A puerta</th><th scope="col">Goles</th><th scope="col">Paradas</th><th scope="col">% paradas</th>${Object.entries(FIN_Z).map(([z,n])=>`<th scope="col" title="${esc(n)}">${z}<br><small>${esc(n)}</small></th>`).join("")}</tr></thead><tbody>${gks.map(gkRow).join("")}</tbody></table></div>
    ${noGk?`<p class="muted fingks"><b class="finwarn">${noGk} tiros a puerta no tienen portero</b>: elígelo en la tanda correspondiente.</p>`:""}
    <h3 class="finh">El equipo por situación y superficie</h3><div class="fingrp">${grp("sit","Situación")}${grp("sup","Superficie")}</div>
    <h3 class="finh">Sesiones</h3><ul class="finlist">${finSorted().map(x=>{const c=finCount(finShots([x]).map(q=>q.v));const nm=new Set(finShots([x]).map(q=>q.m)).size;return `<li><button type="button" class="linkbtn" data-finopen="${esc(x.id)}">${esc(anaFecha(x.fecha))} · batería ${esc(x.bat)} · ${x.pasada}.ª pasada</button> <span class="muted">· ${nm} jugadores · ${c.i} intentos · ${c.i?finPct(c.g,c.i)+" % de gol":""}</span></li>`;}).join("")}</ul>`;}

// ---------------------------------------------------------------- eventos
function finRe(focusSel){renderAnalista();if(focusSel)setTimeout(()=>{const e=document.querySelector("#viewAnalista "+focusSel);if(e){e.focus({preventScroll:true});}},0);}
function finScrollNext(){setTimeout(()=>{const r=document.querySelector("#viewAnalista .fint tr.next");if(!r)return;const b=r.getBoundingClientRect();if(b.top<80||b.bottom>window.innerHeight-20)r.scrollIntoView({block:"center",behavior:"smooth"});},0);}
(()=>{const box=$("#viewAnalista");if(!box)return;
  box.addEventListener("click",e=>{if(typeof anaSub==="undefined"||anaSub!=="final")return;const t=e.target;const s=finSesSel();
    const v=t.closest("[data-finv]");if(v){finUI.vista=v.dataset.finv;finRe();return;}
    const a=t.closest("[data-fin]");if(a){const k=a.dataset.fin;
      if(k==="new"){finNew();finUI.vista="apuntar";finRe();return;}
      if(k==="del"&&s){if(!a.dataset.sure){a.dataset.sure="1";a.textContent="Pulsa otra vez para borrarla";return;}FIN.ses=FIN.ses.filter(x=>x!==s);saveFin();finUI.ses=null;finRe();return;}
      if(k==="undo"){const u=finUI.undo.pop();if(!u)return;const x=FIN.ses.find(q=>q.id===u.s);if(x){x.r[u.pr]=x.r[u.pr]||{};const o=x.r[u.pr][u.m]=x.r[u.pr][u.m]||{};if(u.prev)o[u.t]=u.prev;else delete o[u.t];saveFin();finUI.pr=u.pr;finUI.t=u.t;finUI.last=null;}finRe();return;}}
    const op=t.closest("[data-finopen]");if(op){finUI.ses=op.dataset.finopen;finUI.vista="apuntar";finRe();window.scrollTo({top:0});return;}
    if(!s)return;
    const pr=t.closest("[data-finpr]");if(pr){finUI.pr=pr.dataset.finpr;finUI.t=1;finUI.last=null;finRe(pr.dataset.finnext?null:`[data-finpr="${finUI.pr}"]`);return;}
    const td=t.closest("[data-fintanda]");if(td){finUI.t=+td.dataset.fintanda;finUI.last=null;
      // al cambiar de tanda, si no hay portero: el otro (en cada tanda cambia)
      if(!finGk(s,finUI.pr,finUI.t)){const prev=finGk(s,finUI.pr,finUI.t-1);const g=finGKs();if(prev&&g.length===2)finGkSet(s,finUI.pr,finUI.t,g.find(x=>x!==prev));}
      finRe(td.dataset.finnext?null:`[data-fintanda="${finUI.t}"]`);finScrollNext();return;}
    const gk=t.closest("[data-fingk]");if(gk){const g=gk.dataset.fingk;finGkSet(s,finUI.pr,finUI.t,finGk(s,finUI.pr,finUI.t)===g?"":g);finRe(`[data-fingk="${CSS.escape(g)}"]`);return;}
    const md=t.closest("[data-finmode]");if(md){finUI.mode=md.dataset.finmode;finRe(`[data-finmode="${finUI.mode}"]`);return;}
    const ot=t.closest("[data-finout]");if(ot){s.fuera=(s.fuera||[]).concat(ot.dataset.finout);saveFin();finRe();return;}
    const inn=t.closest("[data-finin]");if(inn){s.fuera=(s.fuera||[]).filter(m=>m!==inn.dataset.finin);saveFin();finRe();return;}
    const row=t.closest("tr[data-finm]");const m=row&&row.dataset.finm;
    const tc=t.closest("[data-fint]");if(tc&&m){const tt=+tc.dataset.fint;if(finUI.mode==="res"){if(finRes(s,finUI.pr,m,tt))finSet(s,finUI.pr,m,tt,"");}else finUI.t=tt;finRe();return;}
    const o=t.closest("[data-fino]");if(o&&m){const val=o.dataset.fino;const cur=finRes(s,finUI.pr,m,finUI.t);
      if(finUI.mode==="res"){if(cur===val)finSet(s,finUI.pr,m,finUI.t,"");else{o.classList.add("nope");setTimeout(()=>o.classList.remove("nope"),400);return;}}
      else{if(!finGk(s,finUI.pr,finUI.t)&&finUI.t>1){const prev=finGk(s,finUI.pr,finUI.t-1);const g=finGKs();if(prev&&g.length===2)finGkSet(s,finUI.pr,finUI.t,g.find(x=>x!==prev));}
        finSet(s,finUI.pr,m,finUI.t,val);}
      finRe();const el=box.querySelector(`tr[data-finm="${CSS.escape(m)}"] [data-fino="${val}"]`);if(el)el.classList.add("flash");finScrollNext();}});
  box.addEventListener("change",e=>{if(typeof anaSub==="undefined"||anaSub!=="final")return;const t=e.target;const k=t.dataset&&t.dataset.finf;if(!k)return;const s=finSesSel();
    if(k==="ses"){finUI.ses=t.value;finUI.pr=null;finUI.t=1;finUI.last=null;finUI.ed=false;finRe();return;}
    if(k==="newbat"){finUI.newBat=t.value;return;}
    if(k==="aus"){finUI.aus=t.checked;finRe();return;}
    if(!s)return;
    if(k==="fecha"&&/^\d{4}-\d{2}-\d{2}$/.test(t.value))s.fecha=t.value;
    else if(k==="bat"){s.bat=t.value;finUI.pr=null;}
    else if(k==="pasada")s.pasada=Math.max(1,parseInt(t.value,10)||1);
    else if(k==="nt")s.nt=+t.value;
    else if(k==="notas")s.notas=t.value;
    finUI.ed=true;saveFin();finRe(`[data-finf="${k}"]`);});})();
loadFin();
