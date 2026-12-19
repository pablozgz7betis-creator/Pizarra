// ================================================================ ENTRENAMIENTO: semana real, ausencias, sesiones guardadas, carga planificada, dibujos y temporada
const LSS="pizarraSem.v1",LSAU="pizarraAus.v1",LSD="pizarraDib.v1";
let SEM={w:{},ses:{}},AUS={reg:{}},DIB={},ejSub="semana",ejWin=null,ejFrom="ejer",ejFiltOpen=false;
function loadEnt(){const g=(k,d)=>{try{const s=JSON.parse(localStorage.getItem(k)||"null");return s&&typeof s==="object"?s:d;}catch(e){return d;}};
  SEM=g(LSS,{w:{},ses:{}});SEM.w=SEM.w||{};SEM.ses=SEM.ses||{};AUS=g(LSAU,{reg:{}});AUS.reg=AUS.reg||{};DIB=g(LSD,{});
  // plantón del martes 15-dic (Pablo, 15-dic): las faltas sin avisar de ese día pasan a «Plantón» (una sola vez)
  if(!AUS.mig){const r=AUS.reg["2026-12-15"];if(r)Object.keys(r).forEach(m=>{if(r[m]==="F")r[m]="P";});AUS.mig=1;if(localStorage.getItem(LSAU))saveAus();}}
// nota única de la semana: la del día a día; si aún no se han juntado, lleva delante la de planificación
function wkNota(n){const o=SEM.w[n]||{};const g=typeof mcGet==="function"?mcGet(n):null;const pn=(g&&g.notas)||"";const dn=o.notas||"";
  if(o.nj)return dn;if(pn&&dn&&!dn.includes(pn))return pn+"\n"+dn;return dn||pn;}
const saveSem=()=>{try{localStorage.setItem(LSS,JSON.stringify(SEM));}catch(e){}};
const saveAus=()=>{try{localStorage.setItem(LSAU,JSON.stringify(AUS));}catch(e){}};
const saveDib=()=>{try{localStorage.setItem(LSD,JSON.stringify(DIB));}catch(e){}};
const entIso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const entDay=(lunes,o)=>{const d=new Date(lunes+"T12:00:00");d.setDate(d.getDate()+o);return entIso(d);};
const DOW_N=["lunes","martes","miércoles","jueves","viernes","sábado","domingo"];
const entFmt=iso=>{const d=new Date(iso+"T12:00:00");return `${DOW_N[(d.getDay()+6)%7]} ${d.getDate()}-${["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"][d.getMonth()]}`;};

// ---------------------------------------------------------------- partido de la semana y MD
// amistosos de una semana (los guarda el Analista)
function wkAmistosos(n){if(typeof anaAmistosos!=="function"||!PLN.cal)return [];return anaAmistosos().filter(a=>weekOfDate(a.fecha)===n);}
function wkMatch(n){const C=PLN.cal;if(!C)return null;const W=C.weeks.find(w=>w.n===n);if(!W)return null;
  // sin partido de liga esa semana (pretemporada, descanso, Navidad), manda el amistoso: el MD se cuenta desde él
  if(!/^J\d+$/.test(W.jor||"")||stcRetirado(W.rival)){const a=wkAmistosos(n)[0];if(!a)return null;return {dow:(new Date(a.fecha+"T12:00:00").getDay()+6)%7,hora:a.hora,date:a.fecha,amistoso:true,rival:a.rival,casa:a.casa,id:a.id};}
  const o=SEM.w[n]||{};const s=C.sessions.find(x=>x.match&&weekOfDate(x.date)===n);const dow=o.dia!=null&&o.dia!==""?+o.dia:(s?s.dow:6);
  return {dow,hora:o.hora||"",date:entDay(W.lunes,dow)};}
function mdFor(n,dow){const m=wkMatch(n);if(!m)return null;const d=m.dow-dow;return d>0?"MD-"+d:d===0?"MD":"MD+"+(-d);}
const MD_TEN={"MD-5":"duración","MD-4":"tensión","MD-3":"duración","MD-2":"velocidad","MD-1":"activación"};
function wkMatchHtml(n,W){const m=wkMatch(n);if(!m)return "";const o=SEM.w[n]||{};
  const otros=wkAmistosos(n).filter(a=>a.id!==m.id);const extra=otros.length?`<div class="wkmatch">${otros.map(a=>`<span class="tag">Además, amistoso contra ${esc(a.rival)} el ${esc(entFmt(a.fecha))}${a.hora?` a las ${esc(a.hora)}`:""} · ${a.casa?"en casa":"fuera"}</span>`).join("")}</div>`:"";
  if(m.amistoso)return `<div class="wkmatch"><span><b>Amistoso</b> contra ${stcCrest(m.rival)}${esc(m.rival)} · ${esc(entFmt(m.date))} · ${m.casa?"en casa":"fuera"}</span>
    <label>a las <input type="time" data-amhora="${esc(m.id)}" value="${esc(m.hora||"")}" aria-label="Hora del amistoso"></label><span class="tag">Semana sin liga: el MD se cuenta desde el amistoso</span></div>${extra}`;
  return extra+`<div class="wkmatch"><label>Se juega el <select id="wkDia" aria-label="Día del partido">${[5,6,4].map(d=>`<option value="${d}"${m.dow===d?" selected":""}>${DOW_N[d]} ${entFmt(entDay(W.lunes,d)).split(" ")[1]}</option>`).join("")}</select></label>
    <label>a las <input id="wkHora" type="time" value="${esc(o.hora||"")}" aria-label="Hora del partido"></label>${m.dow===5?`<span class="tag">Sábado: el viernes es MD-1</span>`:""}</div>`;}

// ---------------------------------------------------------------- carga planificada (UA = minutos × esfuerzo percibido previsto)
const RPE_CF={1:3,2:4,3:5,4:6.5,5:8};
const LOAD_OBJ={"MD-5":[450,600],"MD-4":[400,520],"MD-3":[450,600],"MD-2":[250,350],"MD-1":[150,250]};
function loadOf(items){const xs=(items||[]).map(id=>EJ&&EJ.items?EJ.items.find(x=>x.id===id):null).filter(Boolean);let ua=RUTINAS*3,min=RUTINAS,sin=0;
  xs.forEach(x=>{if(!x.total){sin++;return;}min+=x.total;ua+=x.total*(RPE_CF[lv(x.cf)]||5);});return {ua:Math.round(ua),min,sin,n:xs.length};}
function loadTag(L,md){const o=LOAD_OBJ[md];if(!o||!L.n)return "";const c=L.ua<o[0]*0.9?"bajo":L.ua>o[1]*1.1?"alto":"ok";
  return `<span class="ldtag ${c}" title="Objetivo orientativo para ${md} (${MD_TEN[md]||""}): ${o[0]}-${o[1]} UA">${L.ua} UA${c==="alto"?" · por encima":c==="bajo"?" · por debajo":""}</span>`;}
const sesOf=d=>SEM.ses[d]||null;
function sesDayHtml(d,ap,md){const xs=ap.items.map(id=>EJ&&EJ.items?EJ.items.find(x=>x.id===id):null).filter(Boolean);const L=loadOf(ap.items);
  return `<ol class="wkses">${xs.map(x=>`<li>${dibThumb(x.id,d)}<span><b>${esc(x.id)}</b> ${esc(x.nombre)}${x.total?` · ${x.total}'`:""}</span></li>`).join("")}</ol>
    <div class="wkload">${L.min}' · ${loadTag(L,md)||`${L.ua} UA`}</div>${ap.notas?`<details class="wknotas"><summary>Equipos y notas</summary><p>${esc(ap.notas)}</p></details>`:""}
    <button type="button" class="btn" data-ses-open="${d}">Abrir en «Sesión»</button>`;}
function saveSesTo(d,md){const old=SEM.ses[d];if(!sess.items.length){delete SEM.ses[d];saveSem();return;}SEM.ses[d]={items:sess.items.slice(),md,t:Date.now()};if(old&&old.notas)SEM.ses[d].notas=old.notas;saveSem();}

// ---------------------------------------------------------------- ausencias
// el plantón va al final del ciclo para no añadir un toque a lo de siempre
// orden del ciclo de toques por uso (Pablo, 17-dic): retraso, lesión, justificada, sin avisar; luego plantón y sin clasificar
const AU_COD=[["","Presente"],["R","Retraso"],["L","Lesión o enfermedad"],["J","Justificada (avisó)"],["F","Falta sin avisar"],["P","Plantón"],["A","Sin clasificar"]];
// el retraso se apunta aquí y cuenta solo en la conducta (Pablo, 17-dic); el jugador sí entrenó: no es ausencia
const auAus=c=>!!c&&c!=="R";
const auNext=c=>{const i=AU_COD.findIndex(x=>x[0]===(c||""));return AU_COD[(i+1)%AU_COD.length][0];};
function auPlayers(){if(!DATA||DATA.source!=="excel")return [];const ord=(typeof JUG!=="undefined"&&JUG&&JUG.order)||[];
  return DATA.players.map(p=>p.name).sort((a,b)=>{const ia=ord.indexOf(a),ib=ord.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib);});}
function auTot(m,from){const t={F:0,P:0,J:0,L:0,A:0,R:0};Object.entries(AUS.reg).forEach(([d,r])=>{if(from&&d<from)return;const c=r&&r[m];if(c&&t[c]!=null)t[c]++;});return t;}
// días de entreno: martes, miércoles y viernes (salvo Navidad y vacaciones), o los que se hayan cambiado esa semana, más cualquier día con sesión guardada
function baseDays(W){return /navidad|libre|santa|vacac/i.test(W.meso||"")?[]:[1,2,4].map(o=>entDay(W.lunes,o));}
function trainDays(W){const o=SEM.w[W.n];const b=o&&Array.isArray(o.dias)?o.dias:baseDays(W);const ini=W.lunes,fin=entDay(W.lunes,6);
  const extra=Object.keys(SEM.ses||{}).filter(d=>d>=ini&&d<=fin);return [...new Set(b.concat(extra))].sort();}
function renderAus(n,W){const box=$("#aus");if(!box)return;const ms=auPlayers();
  if(!ms.length){box.innerHTML=`<div class="wkhead"><h2>Ausencias</h2></div><p class="note" style="margin:0">Carga el Excel de plantilla para pasar lista.</p>`;return;}
  const days=trainDays(W);const o=SEM.w[n]||{};const hoy=entIso(new Date());
  const lunes2=entDay(W.lunes,-7);const sum=ms.map(m=>({m,t:auTot(m),r:auTot(m,lunes2)}));
  const perDay=days.map(d=>ms.filter(m=>AUS.reg[d]&&auAus(AUS.reg[d][m])).length);
  const lastD=[...days].reverse().find(d=>d<=hoy&&AUS.reg[d]);const les=lastD?ms.filter(m=>AUS.reg[lastD][m]==="L"&&!unavailable.has(m)):[];
  const cur=typeof todayWeek==="function"?todayWeek():n;
  box.innerHTML=`<div class="wkhead"><div><h2>Ausencias · semana ${W.n}</h2><div class="muted" style="font-size:12.5px">${esc(W.rango)}${n===cur?" · esta semana":""}</div><div class="muted" style="font-size:12.5px;margin-top:4px">Pulsa una casilla para cambiarla: ${AU_COD.slice(1).map(([c,t])=>`<b class="auc ${c}">${c}</b> ${t.toLowerCase()}`).join(" · ")}</div></div>
    <div class="wknav"><button type="button" class="btn" data-aunav="-1" aria-label="Semana anterior">◀</button><button type="button" class="btn" data-aunav="0"${n===cur?" disabled":""}>Hoy</button><button type="button" class="btn" data-aunav="1" aria-label="Semana siguiente">▶</button></div></div>
    ${days.length?`<div class="autbl" role="table" aria-label="Ausencias de la semana ${n}">
      <div class="aur hdr" role="row"><span role="columnheader">Jugador</span>${days.map((d,i)=>`<span role="columnheader"><span class="lg">${entFmt(d)}</span><span class="sh">${"LMXJVSD"[(new Date(d+"T12:00:00").getDay()+6)%7]} ${+d.slice(8)}</span><small>${perDay[i]?`${perDay[i]} fuera`:""}</small></span>`).join("")}<span role="columnheader" title="Últimas 2 semanas">2 sem.</span><span role="columnheader"><span class="lg">Temporada</span><span class="sh">Total</span></span></div>
      ${sum.map(({m,t,r})=>{const tot=t.F+t.P+t.J+t.L+t.A,rr=r.F+r.P+r.J+r.L+r.A;return `<div class="aur" role="row"><span role="cell" class="aun">${esc(shortName(m))}</span>${days.map(d=>{const c=(AUS.reg[d]||{})[m]||"";
        return `<span role="cell"><button type="button" class="aub ${c}" data-au="${d}|${esc(m)}" aria-label="${esc(shortName(m))}, ${entFmt(d)}: ${AU_COD.find(x=>x[0]===c)[1]}">${c||"·"}</button></span>`;}).join("")}
        <span role="cell" class="aus2${rr>=2?" hi":""}">${rr||""}</span><span role="cell" class="aust" title="F ${t.F} · P ${t.P} · J ${t.J} · L ${t.L} · A ${t.A} · R ${t.R}">${tot?`${tot}${t.F?` <i class="auc F">F${t.F}</i>`:""}${t.P?` <i class="auc P">P${t.P}</i>`:""}${t.L?` <i class="auc L">L${t.L}</i>`:""}`:""}${t.R?` <i class="auc R">R${t.R}</i>`:""}</span></div>`;}).join("")}</div>`
      :`<p class="note" style="margin:0">Semana sin entrenamientos.</p>`}
    ${les.length?`<div class="banner"><b>Lesionados o enfermos el ${entFmt(lastD)}:</b><span>${les.map(m=>esc(shortName(m))).join(", ")}.</span><button type="button" class="btn" data-au-out="${esc(les.join("|"))}">Marcarlos no disponibles en la Jornada</button></div>`:""}
`;
}

// ---------------------------------------------------------------- importar ausencias del Excel de plantilla (solo si la app aún no tiene)
function ausFromWorkbook(wb,match){if(!match||Object.keys(AUS.reg).length)return 0;const R=sheetRows(wb,"AUSENCIAS");if(!R)return 0;
  const hr=R.findIndex(r=>r&&/^jugador$/i.test(String(r[0]||"").trim()));if(hr<0)return 0;const H=R[hr];
  // columnas de fecha del registro de temporada (a partir de la columna M)
  const cols=[];for(let c=12;c<H.length;c++){const d=xlDate(H[c]);if(/^\d{4}-\d{2}-\d{2}$/.test(d))cols.push([c,d]);}
  let n=0;R.slice(hr+1).forEach(r=>{if(!r||!r[0])return;const m=match(String(r[0]));if(!m)return;cols.forEach(([c,d])=>{const v=String(r[c]??"").trim().toUpperCase();if(/^[FJLAPR]$/.test(v)){(AUS.reg[d]=AUS.reg[d]||{})[m]=v;n++;}});});
  if(n)saveAus();return n;}

// ---------------------------------------------------------------- dibujo de ejercicios
const DB_TOOLS=[["sel","Mover"],["msel","Seleccionar"],["a","Equipo 1"],["b","Equipo 2"],["d","Equipo 3"],["e","Equipo 4"],["c","Comodín"],["g","Portero"],["cono","Cono"],["bal","Balón"],["port","Portería"],["mini","Miniportería"],["pase","Pase"],["cond","Conducción"],["mov","Desmarque"],["zona","Zona"],["lin","Línea"],["txt","Texto"]];
// colores de peto: cada equipo del dibujo puede llevar el que quieras
const DB_PAL=[["rojo","#D9483B"],["azul","#2F6FD0"],["blanco","#F4F4F4"],["negro","#1B1B1B"],["naranja","#FF7A1A"],["amarillo","#F2C230"],["verde","#1E9E55"],["morado","#7B4FC9"],["rosa","#E85FA8"],["celeste","#5BC0EB"]];
const DB_COL={a:"#D9483B",b:"#2F6FD0",d:"#F4F4F4",e:"#1B1B1B",c:"#F2C230",g:"#1E9E55"};
const DB_TEAM=["a","b","d","e","c","g"];
const dbCol=(d,t)=>(d&&d.cols&&d.cols[t])||DB_COL[t];
const dbLight=c=>{const h=c.replace("#","");const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return (r*299+g*587+b*114)/1000>150;};
// espacio del ejercicio desdoblado en espejo (d.split "x": dos espacios lado a lado; "y": uno encima del otro), con un pasillo entre medias
const dibZgap=d=>Math.max(2,Math.round(Math.max(d.w||40,d.h||30)*.08));
function dibDims(d){if(d.bg==="medio")return [52.5,68];if(d.bg==="zona"){const w=Math.max(8,d.w||40),h=Math.max(8,d.h||30),g=dibZgap(d);return d.split==="x"?[2*w+g,h]:d.split==="y"?[w,2*h+g]:[w,h];}return [105,68];}
// zona de espera (Pablo, 16-dic): franja debajo del campo para los que esperan turno; se enciende con su casilla
function dibEsp(d){if(!d||!d.esp)return null;const [Wd,Hd]=dibDims(d);const Mx=Math.max(Wd,Hd);const m=Math.max(1,Mx*.045);const r=Mx*(Mx<40?.026:.019);return {y:Hd+m*1.3,h:Math.max(r*5,Hd*.16)};}
// medidas automáticas (Pablo, 17-dic): con los jugadores ya metidos en una zona, la app calcula su tamaño según el día (MD) y el tipo de tarea,
// la redimensiona (el dibujo va a escala) y le pone la medida como texto. m² por jugador de campo (sin porteros), según la referencia del morfociclo
// (MD-5/MD-3 duración, espacio grande; MD-4 tensión, espacio reducido; MD-2 velocidad; MD-1 activación) y las referencias habituales de juegos reducidos.
const MED_MD=[["MD-5","duración","dur"],["MD-4","tensión","ten"],["MD-3","duración","dur"],["MD-2","velocidad","vel"],["MD-1","activación","act"]];
const MED_RAP={dur:{rondo:28,pos:120,par:200},ten:{rondo:18,pos:60,par:80},vel:{rondo:24,pos:90,par:160},act:{rondo:18,pos:60,par:90}};
const MED_FAM={rondo:"rondo",pos:"posesión",par:"partido"};
function medMdDef(x){const m=x&&String(x.md||"").match(/MD-[1-5]/);return m?m[0]:"MD-4";}
const medIn=(a,r,tol)=>a.x>=r.x-tol&&a.x<=r.x+r.w+tol&&a.y>=r.y-tol&&a.y<=r.y+r.h+tol;
const medRect=o=>({x:Math.min(o.x,o.x+o.w),y:Math.min(o.y,o.y+o.h),w:Math.abs(o.w),h:Math.abs(o.h)});
// cuenta lo que hay dentro de un rectángulo y propone su tamaño
function medCalc(d,R,skip,x){const st=(MED_MD.find(m=>m[0]===d.md)||MED_MD[1])[2];const tm={a:0,b:0,d:0,e:0};let com=0,gk=0,gol=false;
  d.it.forEach((o,i)=>{if(i===skip)return;const a=dibAnchor(o);if((o.t==="port"||o.t==="mini")&&medIn(a,R,2.5))gol=true;if(!medIn(a,R,.3))return;
    if(o.t==="c")com++;else if(o.t==="g")gk++;else if(tm[o.t]!=null)tm[o.t]++;});
  const cs=Object.values(tm).filter(Boolean).sort((p,q)=>q-p);const n=cs.reduce((p,q)=>p+q,0)+com;if(n<2)return null;
  const c1=cs[0]||0,c2=cs[1]||0;const fam=gol||gk?"par":(/rondo/i.test(x&&x.tipo||"")||(c2>0&&c1>=2*c2&&n<=12))?"rondo":"pos";
  const rap=MED_RAP[st][fam];const A=rap*n;const r=Math.min(2.5,Math.max(1,Math.max(R.w,R.h)/Math.max(.1,Math.min(R.w,R.h))));
  let L=Math.max(5,Math.round(Math.sqrt(A*r))),S=Math.max(5,Math.round(A/Math.sqrt(A*r)));
  const horiz=R.w>=R.h;const W=horiz?L:S,H=horiz?S:L;
  const lab=`${W}×${H} m · ${MED_FAM[fam]} ${cs.length>1?cs.join("v"):c1}${com?"+"+com:""} · ${d.md} (${rap} m²/jug.)`;return {W,H,lab,fam,rap,n};}
// escala lo que hay dentro de R para que quepa en el rectángulo nuevo N
function medScale(d,R,N,skip){const kx=N.w/R.w,ky=N.h/R.h;const mv=(px,py)=>[N.x+(px-R.x)*kx,N.y+(py-R.y)*ky];
  d.it.forEach((o,i)=>{if(i===skip)return;const a=dibAnchor(o);if(!medIn(a,R,.3)&&!((o.t==="port"||o.t==="mini")&&medIn(a,R,2.5)))return;
    if(o.x1!=null){[o.x1,o.y1]=mv(o.x1,o.y1);[o.x2,o.y2]=mv(o.x2,o.y2);}else if(o.t==="zona"){const q=medRect(o);const [nx,ny]=mv(q.x,q.y);o.x=nx;o.y=ny;o.w=q.w*kx;o.h=q.h*ky;}else{[o.x,o.y]=mv(o.x,o.y);}});}
function medApply(){const d=DE.d;const [Wd,Hd]=dibDims(d);const msg=[];let hecho=0;
  d.it.forEach((o,i)=>{if(o.t!=="zona")return;const R=medRect(o);if(R.w<1||R.h<1)return;const c=medCalc(d,R,i,DE.x);if(!c)return;
    let nw=c.W,nh=c.H,no="";if(nw>Wd||nh>Hd){no=` No cabe en el fondo elegido: queda en ${Math.round(Math.min(nw,Wd))}×${Math.round(Math.min(nh,Hd))} m.`;nw=Math.min(nw,Wd);nh=Math.min(nh,Hd);}
    const cx=R.x+R.w/2,cy=R.y+R.h/2;const N={x:Math.min(Math.max(0,cx-nw/2),Wd-nw),y:Math.min(Math.max(0,cy-nh/2),Hd-nh),w:nw,h:nh};
    medScale(d,R,N,i);o.x=N.x;o.y=N.y;o.w=N.w;o.h=N.h;o.lab=c.lab;hecho++;msg.push(c.lab+"."+no);});
  // sin zonas con jugadores: en «Espacio del ejercicio» se mide el espacio entero
  if(!hecho&&d.bg==="zona"&&!d.split){const R={x:0,y:0,w:Wd,h:Hd};const c=medCalc(d,R,-1,DE.x);
    if(c){const inS=d.it.map(o=>{const a=dibAnchor(o);return medIn(a,R,.3);});const kx=c.W/Wd,ky=c.H/Hd;
      dibKeepEsp(d,()=>{d.w=c.W;d.h=c.H;});d.it.forEach((o,i)=>{if(!inS[i])return;if(o.x1!=null){o.x1*=kx;o.x2*=kx;o.y1*=ky;o.y2*=ky;}else if(o.t==="zona"){o.x*=kx;o.y*=ky;o.w*=kx;o.h*=ky;}else{o.x*=kx;o.y*=ky;}});
      d.medLab=c.lab.replace(/^\S+ m · /,"");hecho++;msg.push(c.lab+".");
      const m=$("#dibModal");if(m){const iw=m.querySelector('[data-de="w"]'),ih=m.querySelector('[data-de="h"]');if(iw)iw.value=c.W;if(ih)ih.value=c.H;}}}
  DE.note=hecho?msg.join(" "):"Dibuja una zona y mete dentro a todos los jugadores (o usa «Espacio del ejercicio»), y vuelve a pulsar.";return hecho;}
// ticket (Pablo, 17-dic): franja con el texto corto del ejercicio (principio, explicación, objetivo), debajo del campo y de la espera; sale también en la imagen
function dibTk(d){if(!d||!d.tk||!String(d.tk).trim())return null;const [Wd,Hd]=dibDims(d);const Mx=Math.max(Wd,Hd);const m=Math.max(1,Mx*.045);const fs=Mx*.03;const e=dibEsp(d);
  const max=Math.max(12,Math.floor(Wd/(fs*.52)));const lines=[];String(d.tk).split(/\n/).map(x=>x.trim()).filter(Boolean).forEach(l=>{let r=l;while(r.length>max){let i=r.lastIndexOf(" ",max);if(i<max*.5)i=max;lines.push(r.slice(0,i));r=r.slice(i).trim();}lines.push(r);});
  const lh=fs*1.4;return {y:(e?e.y+e.h:Hd)+m*.9,h:lines.length*lh+fs*1.1,lines,fs,lh};}
function dibTkDef(x){if(!x)return "";if(x.ticket&&String(x.ticket).trim())return String(x.ticket).trim();return [x.principio?`Principio: ${x.principio}${x.sub?" › "+x.sub:""}`:"",x.obj?`Objetivo: ${x.obj}`:"",x.normas?`Normas: ${x.normas}`:""].filter(Boolean).join("\n");}
const dibTotH=d=>{const t=dibTk(d);if(t)return t.y+t.h;const e=dibEsp(d);return e?e.y+e.h:dibDims(d)[1];};
const dibAnchor=o=>o.x1!=null?{x:(o.x1+o.x2)/2,y:(o.y1+o.y2)/2}:o.t==="zona"?{x:o.x+o.w/2,y:o.y+o.h/2}:{x:o.x,y:o.y};
// si cambia el tamaño del lienzo, lo que está en la zona de espera se queda en ella
function dibKeepEsp(d,mut){const E0=dibEsp(d);const inE=E0?d.it.map(o=>dibAnchor(o).y>=E0.y-.01):[];mut();const E1=dibEsp(d);
  if(E0&&E1){const dy=E1.y-E0.y;if(dy)d.it.forEach((o,i)=>{if(!inE[i])return;if(o.x1!=null){o.y1+=dy;o.y2+=dy;}else o.y+=dy;});}}
// porterías que salen solas con medio campo (1) y campo entero (2); las que pone uno a mano no se tocan
function dibAutoGoals(d){d.it=(d.it||[]).filter(o=>!(o.auto&&o.t==="port"));if(d.bg==="zona")return;const [Wd,Hd]=dibDims(d);
  (d.bg==="medio"?[Wd]:[0,Wd]).forEach(x=>{if(!d.it.some(o=>o.t==="port"&&Math.abs(o.x-x)<3&&Math.abs(o.y-Hd/2)<6))d.it.push({t:"port",x,y:Hd/2,auto:1});});}
function dibSvg(d,opt){opt=opt||{};const [Wd,Hd]=dibDims(d);const TH=dibTotH(d);const Mx=Math.max(Wd,Hd);const m=Math.max(1,Mx*.045);const k=Mx/105;const r=Mx*(Mx<40?.026:.019);const sw=Mx*.0036;const fs=Mx*.03;
  let s=`<svg class="dibsvg${opt.cls?" "+opt.cls:""}" viewBox="${-m} ${-m} ${Wd+2*m} ${TH+2*m}"${opt.edit?` style="width:min(100%,calc(66vh * ${((Wd+2*m)/(TH+2*m)).toFixed(3)}))"`:""} xmlns="http://www.w3.org/2000/svg"${opt.id?` id="${opt.id}"`:""} role="img" aria-label="${esc(opt.label||"Dibujo del ejercicio")}">
    <defs><marker id="ah${opt.id||""}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="${4}" markerHeight="${4}" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker></defs>
    <rect x="${-m}" y="${-m}" width="${Wd+2*m}" height="${TH+2*m}" fill="#2E7D4A"/>`;
  for(let i=0;i<Wd;i+=Wd/10)s+=`<rect x="${i}" y="0" width="${Wd/20}" height="${Hd}" fill="#fff" fill-opacity=".045"/>`;
  const L=`fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="${sw}"`;
  if(d.bg==="zona"){const w=Math.max(8,d.w||40),h=Math.max(8,d.h||30),g=dibZgap(d);
    (d.split==="x"?[[0,0],[w+g,0]]:d.split==="y"?[[0,0],[0,h+g]]:[[0,0]]).forEach(([zx,zy])=>{s+=`<rect x="${zx}" y="${zy}" width="${w}" height="${h}" ${L} stroke-dasharray="${sw*5} ${sw*3.5}"/><text x="${zx+w/2}" y="${zy-m*.3}" text-anchor="middle" font-size="${fs*.75}" fill="#fff" fill-opacity=".8">${Math.round(w)} × ${Math.round(h)} m${d.medLab&&!d.split?` · ${esc(d.medLab)}`:""}</text>`;});}
  else{s+=`<rect x="0" y="0" width="${Wd}" height="${Hd}" ${L}/>`;const half=d.bg==="medio";
    const area=(x0,dir)=>`<rect x="${dir>0?x0:x0-16.5}" y="${(Hd-40.3)/2}" width="16.5" height="40.3" ${L}/><rect x="${dir>0?x0:x0-5.5}" y="${(Hd-18.3)/2}" width="5.5" height="18.3" ${L}/><circle cx="${x0+dir*11}" cy="${Hd/2}" r=".3" fill="#fff"/>`;
    if(!half){s+=`<line x1="${Wd/2}" y1="0" x2="${Wd/2}" y2="${Hd}" ${L}/><circle cx="${Wd/2}" cy="${Hd/2}" r="9.15" ${L}/>`+area(0,1)+area(Wd,-1);}
    else{s+=`<path d="M0 ${Hd/2-9.15}A9.15 9.15 0 0 1 0 ${Hd/2+9.15}" ${L}/>`+area(Wd,-1);}}
  const E=dibEsp(d);if(E)s+=`<rect x="0" y="${E.y}" width="${Wd}" height="${E.h}" fill="#000" fill-opacity=".16" stroke="#fff" stroke-opacity=".55" stroke-width="${sw}" stroke-dasharray="${sw*2} ${sw*2}"/><text x="${sw*6}" y="${E.y+fs*.95}" font-size="${fs*.8}" font-weight="700" fill="#fff" fill-opacity=".75">Espera</text>`;
  const TK=dibTk(d);if(TK)s+=`<g class="dibtk"><rect x="0" y="${TK.y}" width="${Wd}" height="${TK.h}" rx="${TK.fs*.4}" fill="#0c1a12" fill-opacity=".88"/>${TK.lines.map((l,i)=>{const c=l.indexOf(":");const lab=c>0&&c<22?l.slice(0,c+1):"";return `<text x="${TK.fs*.7}" y="${TK.y+TK.fs*.55+TK.lh*(i+.78)}" font-size="${TK.fs}" fill="#fff">${lab?`<tspan font-weight="700" fill="#cfe8a9">${esc(lab)}</tspan>${esc(l.slice(c+1))}`:esc(l)}</text>`;}).join("")}</g>`;
  (d.it||[]).forEach((o,i)=>{const sel=(opt.sel===i||(opt.msel&&opt.msel.has(i)))?` class="dsel"`:"";const di=opt.edit?` data-i="${i}"`:"";
    if(DB_TEAM.includes(o.t)){const col=dbCol(d,o.t),lt=dbLight(col);s+=`<g${di}${sel} transform="translate(${o.x} ${o.y})">${o.k?`<circle r="${r*1.5}" fill="none" stroke="#F2C230" stroke-width="${sw*1.1}"/>`:o.wk?`<circle r="${r*1.5}" fill="none" stroke="#fff" stroke-width="${sw*.9}" stroke-dasharray="${sw*1.6} ${sw*1.2}"/>`:""}<circle r="${r}" fill="${col}" stroke="${lt?"#16231B":"#fff"}" stroke-width="${sw*.8}"/>${o.n?`<text y="${r*.38}" text-anchor="middle" font-size="${r*1.05}" font-weight="700" fill="${lt?"#16231B":"#fff"}">${esc(o.n)}</text>`:""}${o.p&&!d.nonm&&!opt.nn?`<text y="${r*2.25}" text-anchor="middle" font-size="${r*1.15}" font-weight="700" fill="#fff" stroke="#16231B" stroke-width="${sw*.8}" paint-order="stroke">${esc(typeof shortName==="function"?shortName(o.p):o.p)}</text>`:""}</g>`;}
    else if(o.t==="cono")s+=`<path${di}${sel} d="M${o.x} ${o.y-r*.8}L${o.x+r*.7} ${o.y+r*.55}H${o.x-r*.7}Z" fill="#FF8C1A" stroke="#fff" stroke-width="${sw*.5}"/>`;
    else if(o.t==="bal")s+=`<circle${di}${sel} cx="${o.x}" cy="${o.y}" r="${r*.55}" fill="#fff" stroke="#111" stroke-width="${sw*.6}"/>`;
    else if(o.t==="port"||o.t==="mini"){const h=o.t==="port"?7.32:3;const vert=o.v!==false;s+=`<rect${di}${sel} x="${vert?o.x-.6:o.x-h/2}" y="${vert?o.y-h/2:o.y-.6}" width="${vert?1.2:h}" height="${vert?h:1.2}" fill="#fff" stroke="#111" stroke-width="${sw*.4}"/>`;}
    else if(o.t==="txt")s+=`<text${di}${sel} x="${o.x}" y="${o.y}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#fff" stroke="#16231B" stroke-width="${sw*.9}" paint-order="stroke">${esc(o.s||"")}</text>`;
    else if(o.t==="zona"){s+=`<rect${di}${sel} x="${Math.min(o.x,o.x+o.w)}" y="${Math.min(o.y,o.y+o.h)}" width="${Math.abs(o.w)}" height="${Math.abs(o.h)}" fill="${o.c||"#F2C230"}" fill-opacity=".22" stroke="${o.c||"#F2C230"}" stroke-width="${sw}" stroke-dasharray="${sw*4} ${sw*2.5}"/>`;
      // medida en grande y, debajo, tarea y día (se lee también en zonas pequeñas sobre el campo entero)
      if(o.lab){const q=medRect(o);const [l1,...rest]=o.lab.split(" · ");const l2=rest.join(" · ");const f1=fs*.8,f2=fs*.55;const T=(y,f,t,w)=>`<text x="${q.x+q.w/2}" y="${y}" text-anchor="middle" font-size="${f}" font-weight="${w}" fill="#fff" stroke="#16231B" stroke-width="${sw*1.1}" paint-order="stroke">${esc(t)}</text>`;
        s+=T(q.y-f2*.5-f2*1.15,f1,l1,800)+T(q.y-f2*.5,f2,l2,600);}}
    else if(o.t==="lin"){s+=`<path${di}${sel} d="M${o.x1} ${o.y1}L${o.x2} ${o.y2}" fill="none" stroke="#F2C230" stroke-width="${sw*1.2}" stroke-dasharray="${sw*4} ${sw*2.5}" stroke-linecap="round"/>`;
      if(opt.edit)s+=`<path data-i="${i}" d="M${o.x1} ${o.y1}L${o.x2} ${o.y2}" stroke="transparent" stroke-width="${r*1.6}"/>`;}
    else if(o.t==="pase"||o.t==="mov"||o.t==="cond"){let dpath;
      if(o.t==="cond"){const dx=o.x2-o.x1,dy=o.y2-o.y1,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len,waves=Math.max(2,Math.round(len/(r*2.4))),N=waves*8;let p=`M${o.x1} ${o.y1}`;
        for(let j=1;j<=N;j++){const t=j/N,a=t>.88?0:Math.sin(t*waves*2*Math.PI)*r*.5;p+=`L${(o.x1+dx*t+nx*a).toFixed(2)} ${(o.y1+dy*t+ny*a).toFixed(2)}`;}dpath=p;}
      else dpath=`M${o.x1} ${o.y1}L${o.x2} ${o.y2}`;
      s+=`<path${di}${sel} d="${dpath}" fill="none" stroke="#fff" stroke-width="${sw*1.3}"${o.t==="pase"?` stroke-dasharray="${sw*4} ${sw*3}"`:""} marker-end="url(#ah${opt.id||""})" stroke-linecap="round"/>`;
      if(opt.edit)s+=`<path data-i="${i}" d="M${o.x1} ${o.y1}L${o.x2} ${o.y2}" stroke="transparent" stroke-width="${r*1.6}"/>`;}
  });
  if(opt.extra)s+=opt.extra;
  return s+`</svg>`;}
// dos dibujos por ejercicio (Pablo, 19-dic): el base (la explicación, sin nombres) y el del día, que se crea copiando el base
// al meter el ejercicio en un entreno: ahí van nombres, medidas y los jugadores que haya ese día. Clave del día: S:fecha:EJ.
const dibDayKey=(d,id)=>`S:${d}:${id}`;
const dibIsBase=id=>!/^(S|PZ):/.test(String(id));
function dibThumb(id,day){const dd=day&&DIB[dibDayKey(day,id)];const d=dd||DIB[id];return d&&d.it&&d.it.length?`<span class="dibth" aria-hidden="true">${dibSvg(d,{id:"t"+(dd?day:"")+id,nn:!dd})}</span>`:"";}
let dibDayArm="";
function dibDetail(x){const box=$("#dibBox");if(!box)return;const d=DIB[x.id];const day=ejFrom==="ses"&&sess&&sess.date?sess.date:"";
  const base=`<div class="dibprev${day?" dibsmall":""}">${d&&d.it&&d.it.length?dibSvg(d,{id:"p"+x.id,label:"Dibujo de "+x.nombre,nn:true}):`<p class="txt muted">Sin dibujo todavía.</p>`}</div>
    <div class="dibacts"><button type="button" class="btn${d||day?"":" primary"}" data-dib-ed="${esc(x.id)}">${d?"Editar el dibujo base":"Dibujar el ejercicio"}</button>${d&&!day?`<button type="button" class="btn" data-dib-png="${esc(x.id)}">Descargar imagen</button>`:""}</div>`;
  if(!day){box.innerHTML=`<h3>Dibujo${typeof hlp==="function"?hlp("Es el dibujo base: la explicación del ejercicio, sin nombres. Cuando lo metas en un día de entreno, ábrelo desde la sesión de ese día y tendrás el dibujo del día para poner nombres, medidas y quitar o añadir jugadores."):""}</h3>${base}`;return;}
  const k=dibDayKey(day,x.id);const dd=DIB[k];const fe=typeof entFmt==="function"?entFmt(day):day;
  box.innerHTML=`<h3>Dibujo del ${esc(fe)}</h3>
    <div class="dibprev">${dd?dibSvg(dd,{id:"q"+x.id,label:`Dibujo de ${x.nombre} el ${fe}`}):d?dibSvg(d,{id:"q"+x.id,nn:true}):`<p class="txt muted">Sin dibujo base todavía: dibuja primero el ejercicio.</p>`}</div>
    <div class="dibacts"><button type="button" class="btn primary" data-dib-day="${esc(x.id)}">${dd?"Editar el dibujo del día":"Preparar el dibujo del día"}</button>
      ${dd?`<button type="button" class="btn" data-dib-daypng="${esc(x.id)}">Descargar imagen</button><button type="button" class="btn" data-dib-dayreset="${esc(x.id)}">${dibDayArm===k?"¿Seguro? Toca otra vez":"Volver a copiar el base"}</button>`:""}</div>
    <p class="muted" style="font-size:12.5px;margin:4px 0 0">${dd?"Con nombres y medidas de este día. El dibujo base no cambia.":"Se copia el dibujo base y aquí pones nombres, medidas y los jugadores que tengas ese día."}</p>
    <details class="dibbase"><summary>Dibujo base (la explicación, sin nombres)</summary>${base}</details>`;}
// abre el dibujo del día (lo crea copiando el base)
function dibOpenDay(id,day){const x=EJ.items.find(e=>e.id===id);const k=dibDayKey(day,id);const fe=typeof entFmt==="function"?entFmt(day):day;
  dibOpen(k,{ex:id,day,kicker:`Dibujo del ${fe}`,title:x?x.nombre:id,base:()=>DIB[id]?JSON.parse(JSON.stringify(DIB[id])):(()=>{const b={bg:x&&x.largo&&x.ancho?"zona":"campo",w:x&&x.largo||40,h:x&&x.ancho||30,it:[]};dibAutoGoals(b);return b;})()});}
// los disponibles ese día (sin los que faltan en Ausencias) y los de otras categorías
function dibDayPlayers(day){const L=dibPlayers();const reg=(typeof AUS!=="undefined"&&AUS.reg&&AUS.reg[day])||{};const falta=m=>typeof auAus==="function"&&auAus(reg[m]);
  return {disp:L.filter(m=>!falta(m)),fuera:L.filter(falta),guests:(typeof GUESTS!=="undefined"?GUESTS:[]).filter(g=>!L.includes(g))};}
async function dibPng(d,name,nn){const svg=dibSvg(d,{id:"x",nn:!!nn});const vb=svg.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);const ratio=vb[3]/vb[2];const W_=1600,H_=Math.round(W_*ratio);
  const img=new Image();const url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));
  await new Promise((ok,ko)=>{img.onload=ok;img.onerror=ko;img.src=url;});const c=document.createElement("canvas");c.width=W_;c.height=H_;c.getContext("2d").drawImage(img,0,0,W_,H_);URL.revokeObjectURL(url);
  const blob=await new Promise(r=>c.toBlob(r,"image/png"));const dl=await DLP;await dl.save({filename:`${name}.png`,data:blob});}
// editor
let DE=null; // {id,d,tool,sel,hist,drag,txt}
function dibPlayers(){if(typeof DATA==="undefined"||!DATA||DATA.source!=="excel")return [];const P=DATA.players.map(p=>p.name);const ord=(typeof JUG!=="undefined"&&JUG&&JUG.order)||[];
  return [...ord.filter(m=>P.includes(m)),...P.filter(m=>!ord.includes(m))];}
// opt (Pizarra de Jornada, 18-dic): {board, kicker, title, base()} para dibujos que no son de un ejercicio
function dibOpen(id,opt){opt=opt||{};const x=EJ.items.find(e=>e.id===(opt.ex||id));const base=DIB[id]?JSON.parse(JSON.stringify(DIB[id])):opt.base?opt.base():{bg:x&&x.largo&&x.ancho?"zona":"campo",w:x&&x.largo||40,h:x&&x.ancho||30,it:[]};
  if(!DIB[id]&&!opt.base)dibAutoGoals(base);
  DE={id,x,opt,d:base,base:dibIsBase(id)&&!opt.board,tool:opt.board?"sel":"a",sel:-1,ms:null,ax:null,note:"",hist:[],drag:null,txt:""};
  let m=$("#dibModal");if(!m){m=document.createElement("div");m.id="dibModal";m.className="dibm";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");document.body.appendChild(m);}
  m.hidden=false;document.body.classList.add("noscroll");dibPaint(true);}
function dibClose(){const m=$("#dibModal");if(m)m.hidden=true;document.body.classList.remove("noscroll");DE=null;}
function dibPush(){DE.hist.push(JSON.stringify(DE.d));if(DE.hist.length>60)DE.hist.shift();}
function dibPaint(full){const m=$("#dibModal");if(!m||!DE)return;const d=DE.d;
  if(full){m.innerHTML=`<div class="dibbox"><div class="dibhead"><div><div class="kicker">${esc(DE.opt&&DE.opt.kicker||DE.id)}</div><h2>${esc(DE.opt&&DE.opt.title||(DE.x?DE.x.nombre:"Ejercicio"))}</h2></div>
      <div class="dibacts"><button type="button" class="btn" data-de="cancel">Cancelar</button><button type="button" class="btn primary" data-de="save">Guardar</button></div></div>
    <div class="dibtools" role="toolbar" aria-label="Herramientas de dibujo">${DB_TOOLS.map(([k,t])=>`<button type="button" class="dt dt-${k}" data-tool="${k}" aria-pressed="${DE.tool===k}" title="${t}"><span class="ic"></span>${t}</button>`).join("")}</div>
    <div class="dibpal" hidden></div>
    <div class="dibstage" id="dibStage"></div><div class="dibpick off" id="dibPick" aria-hidden="true"></div><div class="dibselbar" id="dibSelBar" hidden></div><p class="muted dibhint" id="dibHint"></p>
    <div class="dibopts"><label>Fondo <select data-de="bg"><option value="campo"${d.bg==="campo"?" selected":""}>Campo entero</option><option value="medio"${d.bg==="medio"?" selected":""}>Medio campo</option><option value="zona"${d.bg==="zona"?" selected":""}>Espacio del ejercicio</option></select></label>
      <span class="dibzona"${d.bg==="zona"?"":" hidden"}><label>Largo <input type="number" min="8" max="105" data-de="w" value="${d.w||40}"> m</label> <label>Ancho <input type="number" min="8" max="68" data-de="h" value="${d.h||30}"> m</label></span>
      <label class="dibchk"><input type="checkbox" data-de="esp"${d.esp?" checked":""}> Zona de espera</label>
      ${DE.opt&&DE.opt.board?"":`<label class="dibchk"><input type="checkbox" data-de="tk"${d.tk?" checked":""}> Ticket</label>`}
      ${DE.opt&&DE.opt.board?"":`<span class="dibmed"><label>Día <select data-de="md">${MED_MD.map(([k,t])=>`<option value="${k}"${(d.md||medMdDef(DE.x))===k?" selected":""}>${k} · ${t}</option>`).join("")}</select></label><button type="button" class="btn" data-de="medir">Medidas automáticas</button>${typeof hlp==="function"?hlp("Mete a todos los jugadores en la zona y pulsa. La app cuenta los jugadores de campo (sin porteros), mira si es rondo, posesión o partido (con porterías) y el día, y le da a la zona su tamaño con la medida escrita encima. m² por jugador: duración (MD-5, MD-3) rondo 28 · posesión 120 · partido 200; tensión (MD-4) 18 · 60 · 80; velocidad (MD-2) 24 · 90 · 160; activación (MD-1) 18 · 60 · 90. Si cambias el día, se recalcula. «Deshacer» lo devuelve como estaba.","Cómo se calculan las medidas"):""}</span>`}
      <label class="dibtkw"${d.tk?"":" hidden"}>Texto del ticket <textarea class="txtin" data-de="tkt" rows="3" placeholder="Una línea por dato: principio, explicación para los jugadores, objetivo">${esc(d.tk||"")}</textarea></label>
      <label class="dibtxt">Texto <input type="text" maxlength="30" data-de="txt" value="${esc(DE.txt)}" placeholder="Escribe y pulsa en el campo"></label>
      <button type="button" class="btn" data-de="undo">Deshacer</button><button type="button" class="btn" data-de="rot">Girar portería</button><button type="button" class="btn" data-de="del">Borrar lo seleccionado</button><button type="button" class="btn" data-de="clear">Vaciar</button></div>
    </div>`;}
  m.querySelectorAll("[data-tool]").forEach(b=>{b.setAttribute("aria-pressed",b.dataset.tool===DE.tool);if(DB_TEAM.includes(b.dataset.tool)){const ic=b.querySelector(".ic");if(ic){ic.style.background=dbCol(d,b.dataset.tool);ic.style.boxShadow="inset 0 0 0 1.5px rgba(0,0,0,.35)";}}});
  const pal=m.querySelector(".dibpal");if(pal){const t=DE.tool;const on=DB_TEAM.includes(t);pal.hidden=!on;
    if(on){const nm=(DB_TOOLS.find(x=>x[0]===t)||[])[1];const cur=dbCol(d,t);pal.innerHTML=`<span>Color de ${esc((nm||"").toLowerCase())}:</span>${DB_PAL.map(([n,c])=>`<button type="button" class="sw${c===cur?" on":""}" data-col="${c}" style="background:${c}" aria-label="${n}" aria-pressed="${c===cur}" title="${n}"></button>`).join("")}`;}}
  const z=m.querySelector(".dibzona");if(z)z.hidden=d.bg!=="zona";
  const bs=m.querySelector('select[data-de="bg"]');if(bs)bs.value=d.bg;const ck=m.querySelector('input[data-de="esp"]');if(ck)ck.checked=!!d.esp;
  let ex="";if(DE.mr){const [W0,H0]=dibDims(d);const sw0=Math.max(W0,H0)*.0036;ex=`<rect x="${DE.mr.x}" y="${DE.mr.y}" width="${DE.mr.w}" height="${DE.mr.h}" fill="#fff" fill-opacity=".08" stroke="#fff" stroke-width="${sw0}" stroke-dasharray="${sw0*3} ${sw0*2}"/>`;}
  $("#dibStage").innerHTML=dibSvg(DE.pv?{...d,it:d.it.concat([DE.pv])}:d,{id:"ed",nn:DE.base,edit:true,sel:DE.sel,msel:DE.ms,extra:ex,label:"Lienzo del dibujo"});
  const sb=$("#dibSelBar");if(sb){const on=DE.tool==="msel";sb.hidden=!on;if(on){const n=DE.ms?DE.ms.size:0;const ax=dibAxis();
    sb.innerHTML=`<span>${n?`${n} seleccionado${n===1?"":"s"}`:"Nada seleccionado"}</span><button type="button" class="btn" data-de="all">Todo</button><button type="button" class="btn primary" data-de="mir"${n?"":" disabled"}>Espejo</button><button type="button" class="btn" data-de="ax" aria-label="Cambiar el eje del espejo" title="Cambiar el eje del espejo">Eje ${ax==="x"?"↔":"↕"}</button><button type="button" class="btn" data-de="mdel"${n?"":" disabled"}>Borrar</button>`;}}
  const pk=$("#dibPick");if(pk){const it=DE.sel>=0?d.it[DE.sel]:null;const on=!!it&&DB_TEAM.includes(it.t)&&!DE.base;pk.classList.toggle("off",!on);if(on)pk.removeAttribute("aria-hidden");else{pk.setAttribute("aria-hidden","true");pk.innerHTML="";}
    if(on){const day=DE.opt&&DE.opt.day;const G=day?dibDayPlayers(day):{disp:dibPlayers(),fuera:[],guests:(typeof GUESTS!=="undefined"?GUESTS:[])};
      const op=(m,t)=>`<option value="${esc(m)}"${it.p===m?" selected":""}>${esc(typeof shortName==="function"?shortName(m):m)}${it.p!==m&&d.it.some(o=>o.p===m)?" · ya está":""}${t||""}</option>`;
      pk.innerHTML=`<label>¿Quién es? <select data-de="pl"><option value="">Sin nombre</option>${G.disp.map(m=>op(m)).join("")}${G.fuera.length?`<optgroup label="Faltan ese día">${G.fuera.map(m=>op(m," · falta")).join("")}</optgroup>`:""}${G.guests.length?`<optgroup label="Otras categorías">${G.guests.map(m=>op(m)).join("")}</optgroup>`:""}${it.p&&![...G.disp,...G.fuera,...G.guests].includes(it.p)?op(it.p):""}<option value="__new">+ Otro jugador (escribir)…</option></select></label>`;}}
  const nt=DE.note;DE.note="";
  $("#dibHint").textContent=nt||{sel:"Pulsa un elemento para seleccionarlo y arrástralo para moverlo.",msel:"Arrastra un recuadro sobre lo que quieras reflejar, o pulsa «Todo»."+(d.bg==="zona"&&!d.split?" En el espacio del ejercicio, el espejo crea al lado un segundo espacio igual.":""),pase:"Arrastra desde el origen hasta el destino del pase.",cond:"Arrastra para dibujar la conducción.",mov:"Arrastra para dibujar el desmarque.",zona:"Arrastra para marcar la zona.",lin:"Arrastra para dibujar la línea.",txt:"Escribe el texto arriba y pulsa en el campo."}[DE.tool]||"Pulsa en el campo para colocarlo.";
  // dibujo del día: cuántos hay ese día y cuántos hay en el dibujo
  if(DE.opt&&DE.opt.day&&!nt){const G=dibDayPlayers(DE.opt.day);const n=d.it.filter(o=>DB_TEAM.includes(o.t)).length;const h=$("#dibHint");if(h&&G.disp.length)h.textContent+=` · Ese día: ${G.disp.length} disponibles${G.fuera.length?` (faltan ${G.fuera.map(m=>typeof shortName==="function"?shortName(m):m).join(", ")})`:""} · en el dibujo: ${n}.`;}}
// eje del espejo: campo entero, a la otra mitad; medio campo, a la otra banda; espacio del ejercicio, el que tenga el desdoble (o a la derecha)
function dibAxis(){return DE.ax||(DE.d.bg==="medio"?"y":DE.d.bg==="zona"&&DE.d.split?DE.d.split:"x");}
// espejo (Pablo, 16-dic): copia simétrica de lo seleccionado; jugadores con el mismo color y número, sin nombre
function dibMirror(){const d=DE.d;if(!DE.ms||!DE.ms.size)return;const ax=dibAxis();dibPush();
  if(d.bg==="zona"&&!d.split)dibKeepEsp(d,()=>{d.split=ax;});
  const [Wd,Hd]=dibDims(d);const E=dibEsp(d);const A=ax==="x"?Wd:Hd;const f=v=>Math.round((A-v)*10)/10;
  const near=c=>{const a=dibAnchor(c);return d.it.some(o=>o.t===c.t&&Math.hypot(dibAnchor(o).x-a.x,dibAnchor(o).y-a.y)<.5);};
  const add=[];let esp=0;
  [...DE.ms].sort((a,b)=>a-b).forEach(i=>{const o=d.it[i];if(!o)return;
    if(ax==="y"&&E&&dibAnchor(o).y>=E.y-.01){esp++;return;}
    const c=JSON.parse(JSON.stringify(o));delete c.p;delete c.auto;
    if(ax==="x"){if(c.x1!=null){c.x1=f(c.x1);c.x2=f(c.x2);}else if(c.t==="zona"){c.x=f(c.x);c.w=-c.w;}else c.x=f(c.x);}
    else{if(c.y1!=null){c.y1=f(c.y1);c.y2=f(c.y2);}else if(c.t==="zona"){c.y=f(c.y);c.h=-c.h;}else c.y=f(c.y);}
    if(!near(c))add.push(c);});
  const n0=d.it.length;d.it.push(...add);DE.ms=new Set(add.map((_,k)=>n0+k));DE.sel=-1;
  DE.note=(add.length?`Reflejado${add.length===1?"":"s"} ${add.length} elemento${add.length===1?"":"s"}. Los jugadores nuevos van sin nombre: tócalos con «Mover» o con su equipo para elegir quién es.`:"Al otro lado ya había lo mismo: no se ha copiado nada.")+(esp?" Los de la zona de espera solo se reflejan con el eje ↔.":"");}
function dibDelSel(){if(!DE.ms||!DE.ms.size)return;dibPush();const S=DE.ms;DE.d.it=DE.d.it.filter((_,i)=>!S.has(i));DE.ms=null;DE.sel=-1;}
function dibPt(e){const svg=$("#dibStage svg");const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());const [Wd,Hd]=dibDims(DE.d);
  return {x:Math.round(Math.max(-2,Math.min(Wd+2,q.x))*10)/10,y:Math.round(Math.max(-2,Math.min(dibTotH(DE.d)+2,q.y))*10)/10};}
document.addEventListener("pointerdown",e=>{if(!DE||!e.target.closest("#dibStage svg"))return;e.preventDefault();const p=dibPt(e);const t=DE.tool;
  const hit=e.target.closest("[data-i]");
  const hitIt=hit?DE.d.it[+hit.dataset.i]:null;
  if(hitIt&&DB_TEAM.includes(hitIt.t)&&DB_TEAM.includes(t)){DE.sel=+hit.dataset.i;dibPush();DE.drag={k:"move",p0:p,o0:JSON.parse(JSON.stringify(hitIt))};dibPaint();return;}
  if(t==="sel"){DE.sel=hit?+hit.dataset.i:-1;if(hit){dibPush();DE.drag={k:"move",p0:p,o0:JSON.parse(JSON.stringify(DE.d.it[DE.sel]))};}dibPaint();return;}
  if(t==="msel"){DE.drag={k:"msel",p0:p,p1:p,hit:hit?+hit.dataset.i:-1};return;}
  if(["pase","cond","mov","zona","lin"].includes(t)){DE.drag={k:t,p0:p,p1:p};return;}
  DE.drag={k:"place",p0:p};});
document.addEventListener("pointermove",e=>{if(!DE||!DE.drag)return;const p=dibPt(e);const g=DE.drag;
  if(g.k==="move"){const o=DE.d.it[DE.sel],dx=p.x-g.p0.x,dy=p.y-g.p0.y,a=g.o0;if(o.x1!=null){o.x1=a.x1+dx;o.y1=a.y1+dy;o.x2=a.x2+dx;o.y2=a.y2+dy;}else{o.x=a.x+dx;o.y=a.y+dy;}dibPaint();return;}
  if(g.k==="msel"){g.p1=p;DE.mr={x:Math.min(g.p0.x,p.x),y:Math.min(g.p0.y,p.y),w:Math.abs(p.x-g.p0.x),h:Math.abs(p.y-g.p0.y)};dibPaint();return;}
  if(g.k!=="place"){g.p1=p;DE.pv=g.k==="zona"?{t:"zona",x:g.p0.x,y:g.p0.y,w:p.x-g.p0.x,h:p.y-g.p0.y}:{t:g.k,x1:g.p0.x,y1:g.p0.y,x2:p.x,y2:p.y};dibPaint();}});
document.addEventListener("pointerup",e=>{if(!DE||!DE.drag)return;const g=DE.drag;DE.drag=null;DE.pv=null;const p=g.p1||g.p0;
  if(g.k==="move"){dibPaint();return;}
  if(g.k==="msel"){DE.mr=null;const q=g.p1||g.p0;
    if(Math.hypot(q.x-g.p0.x,q.y-g.p0.y)<1){if(g.hit>=0){const S=DE.ms||new Set();S.has(g.hit)?S.delete(g.hit):S.add(g.hit);DE.ms=S.size?S:null;}else DE.ms=null;}
    else{const x0=Math.min(g.p0.x,q.x),x1=Math.max(g.p0.x,q.x),y0=Math.min(g.p0.y,q.y),y1=Math.max(g.p0.y,q.y);
      const S=new Set();DE.d.it.forEach((o,i)=>{const a=dibAnchor(o);if(a.x>=x0&&a.x<=x1&&a.y>=y0&&a.y<=y1)S.add(i);});DE.ms=S.size?S:null;}
    dibPaint();return;}
  if(g.k==="place"){const t=DE.tool;dibPush();const o={t,x:g.p0.x,y:g.p0.y};
    if(DB_TEAM.includes(t)){if(t!=="g"&&t!=="c")o.n=String(DE.d.it.filter(i=>i.t===t).length+1);}
    if(t==="txt"){if(!DE.txt.trim()){DE.hist.pop();$("#dibHint").textContent="Escribe primero el texto arriba.";return;}o.s=DE.txt.trim();}
    DE.d.it.push(o);DE.sel=DE.d.it.length-1;dibPaint();return;}
  const q=g.p1||p;if(Math.hypot(q.x-g.p0.x,q.y-g.p0.y)<1){dibPaint();return;}dibPush();
  DE.d.it.push(g.k==="zona"?{t:"zona",x:g.p0.x,y:g.p0.y,w:q.x-g.p0.x,h:q.y-g.p0.y}:{t:g.k,x1:g.p0.x,y1:g.p0.y,x2:q.x,y2:q.y});DE.sel=DE.d.it.length-1;dibPaint();});
document.addEventListener("click",async e=>{
  const ed=e.target.closest("[data-dib-ed]");if(ed){dibOpen(ed.dataset.dibEd);return;}
  const pn=e.target.closest("[data-dib-png]");if(pn){const id=pn.dataset.dibPng;try{await dibPng(DIB[id],`dibujo_${id}`,dibIsBase(id));}catch(err){}return;}
  const dy=e.target.closest("[data-dib-day]");if(dy&&sess&&sess.date){dibOpenDay(dy.dataset.dibDay,sess.date);return;}
  const dp=e.target.closest("[data-dib-daypng]");if(dp&&sess&&sess.date){const id=dp.dataset.dibDaypng;try{await dibPng(DIB[dibDayKey(sess.date,id)],`dibujo_${id}_${sess.date}`);}catch(err){}return;}
  const dr=e.target.closest("[data-dib-dayreset]");if(dr&&sess&&sess.date){const k=dibDayKey(sess.date,dr.dataset.dibDayreset);
    if(dibDayArm!==k){dibDayArm=k;renderEjDetail();setTimeout(()=>{if(dibDayArm===k){dibDayArm="";renderEjDetail();}},4000);return;}dibDayArm="";delete DIB[k];saveDib();renderEjDetail();return;}
  if(!DE)return;const sw=e.target.closest("[data-col]");if(sw&&DB_TEAM.includes(DE.tool)){dibPush();DE.d.cols={...(DE.d.cols||{}),[DE.tool]:sw.dataset.col};dibPaint();return;}
  const tb=e.target.closest("[data-tool]");if(tb){DE.tool=tb.dataset.tool;DE.sel=-1;if(DE.tool!=="msel")DE.ms=null;dibPaint();return;}
  const a=e.target.closest("button[data-de]");if(!a)return;const k=a.dataset.de;
  if(k==="cancel"){dibClose();return;}
  if(k==="save"){const id=DE.id;if(DE.d.it.some(o=>!o.auto))DIB[id]=DE.d;else delete DIB[id];saveDib();dibClose();if(String(id).startsWith("PZ:")){if(typeof renderPiz==="function")renderPiz();}else if(typeof renderEj==="function")renderEj();return;}
  if(k==="medir"){const d=DE.d;if(!d.md)d.md=medMdDef(DE.x);dibPush();if(!medApply())DE.hist.pop();DE.ms=null;dibPaint();return;}
  if(k==="undo"){const h=DE.hist.pop();if(h){DE.d=JSON.parse(h);DE.sel=-1;DE.ms=null;dibPaint();}return;}
  if(k==="all"){DE.ms=DE.d.it.length?new Set(DE.d.it.map((_,i)=>i)):null;dibPaint();return;}
  if(k==="mir"){dibMirror();dibPaint();return;}
  if(k==="ax"){DE.ax=dibAxis()==="x"?"y":"x";dibPaint();return;}
  if(k==="mdel"){dibDelSel();dibPaint();return;}
  if(k==="rot"){const o=DE.d.it[DE.sel];if(o&&(o.t==="port"||o.t==="mini")){dibPush();o.v=o.v===false;dibPaint();}return;}
  if(k==="del"){if(DE.ms&&DE.ms.size){dibDelSel();dibPaint();}else if(DE.sel>=0){dibPush();DE.d.it.splice(DE.sel,1);DE.sel=-1;dibPaint();}return;}
  if(k==="clear"){if(DE.d.it.some(o=>!o.auto)){dibPush();DE.d.it=DE.d.it.filter(o=>o.auto);DE.sel=-1;DE.ms=null;dibPaint();}return;}});
document.addEventListener("change",e=>{if(!DE)return;const k=e.target.dataset&&e.target.dataset.de;if(!k)return;
  if(k==="pl"){const it=DE.d.it[DE.sel];if(!it)return;if(e.target.value==="__new"){const sel=DE.sel;e.target.value=it.p||"";if(typeof guestAsk==="function")guestAsk(n=>{if(!DE)return;const o=DE.d.it[sel];if(!o)return;dibPush();o.p=n;if(o.pos)o.pm=1;dibPaint();});return;}
    dibPush();if(e.target.value)it.p=e.target.value;else delete it.p;if(it.pos)it.pm=1;dibPaint();return;}
  if(k==="md"){const d=DE.d;d.md=e.target.value;if(d.it.some(o=>o.t==="zona"&&o.lab)||d.medLab){dibPush();medApply();}dibPaint();return;}
  if(k==="tk"){dibPush();const d=DE.d;if(e.target.checked)d.tk=dibTkDef(DE.x)||"Principio: \nObjetivo: ";else delete d.tk;const w=$("#dibModal .dibtkw");if(w){w.hidden=!d.tk;const ta=w.querySelector("textarea");if(ta)ta.value=d.tk||"";}dibPaint();return;}
  if(k==="esp"){dibPush();const d=DE.d;if(e.target.checked)d.esp=true;else{const E=dibEsp(d);const n0=d.it.length;if(E)d.it=d.it.filter(o=>dibAnchor(o).y<E.y-.01);d.esp=false;const q=n0-d.it.length;if(q)DE.note=`Quitado${q===1?"":"s"} ${q} de la zona de espera. «Deshacer» los recupera.`;}DE.ms=null;dibPaint();return;}
  if(k==="bg"){dibPush();const d=DE.d;dibKeepEsp(d,()=>{d.bg=e.target.value;if(d.bg!=="zona")delete d.split;dibAutoGoals(d);});DE.ms=null;DE.ax=null;dibPaint();}
  else if(k==="w"||k==="h"){dibPush();const d=DE.d;const v=Math.max(8,num(e.target.value)||30);
    // con el espacio desdoblado, lo del segundo espacio se mueve con él
    const ax=d.split==="x"&&k==="w"?"x":d.split==="y"&&k==="h"?"y":null;const o0=ax?(ax==="x"?Math.max(8,d.w||40):Math.max(8,d.h||30))+dibZgap(d):0;const E0=dibEsp(d);
    const in2=ax?d.it.map(o=>{const a=dibAnchor(o);return !(E0&&a.y>=E0.y-.01)&&(ax==="x"?a.x:a.y)>o0-dibZgap(d)/2;}):[];
    dibKeepEsp(d,()=>{d[k]=v;});delete d.medLab;
    if(ax){const o1=(ax==="x"?Math.max(8,d.w||40):Math.max(8,d.h||30))+dibZgap(d);const dv=o1-o0;if(dv)d.it.forEach((o,i)=>{if(!in2[i])return;if(ax==="x"){if(o.x1!=null){o.x1+=dv;o.x2+=dv;}else o.x+=dv;}else{if(o.y1!=null){o.y1+=dv;o.y2+=dv;}else o.y+=dv;}});}
    dibPaint();}});
document.addEventListener("input",e=>{if(DE&&e.target.dataset&&e.target.dataset.de==="tkt"){DE.d.tk=e.target.value;dibPaint();return;}
  if(DE&&e.target.dataset&&e.target.dataset.de==="txt"){DE.txt=e.target.value;if(DE.tool!=="txt"){DE.tool="txt";const m=$("#dibModal");m.querySelectorAll("[data-tool]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.tool==="txt"));}}});
document.addEventListener("keydown",e=>{if(!DE)return;if(e.key==="Escape"){dibClose();return;}
  if((e.key==="Delete"||e.key==="Backspace")&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){if(DE.ms&&DE.ms.size){e.preventDefault();dibDelSel();dibPaint();}else if(DE.sel>=0){e.preventDefault();dibPush();DE.d.it.splice(DE.sel,1);DE.sel=-1;dibPaint();}}
  if((e.ctrlKey||e.metaKey)&&e.key==="z"){e.preventDefault();const h=DE.hist.pop();if(h){DE.d=JSON.parse(h);DE.sel=-1;DE.ms=null;dibPaint();}}});

// ---------------------------------------------------------------- pestañas y ventanas de Entrenamiento
// Semana (y la ventana de la sesión de un día) · Ausencias · Ejercicios (y la ventana de cada ejercicio) · Temporada · Modelo
const EJ_SUBS=[["semana","Semana"],["aus","Ausencias"],["ejer","Ejercicios"],["temporada","Temporada"],["modelo","Modelo"]];
function ejApplySub(){const S=ejSub,Wn=ejWin;const vis=(sel,on)=>{const e=document.querySelector(sel);if(e)e.hidden=!on;};
  vis("#wk",S==="semana"&&!Wn);vis("#sess",S==="semana"&&Wn==="ses");vis("#aus",S==="aus");
  vis("#viewEj .ejlist",S==="ejer"&&Wn!=="ej");vis("#ejDetail",Wn==="ej");vis("#viewEj .ejmain",S==="ejer"||Wn==="ej");
  const tp=$("#temporada");if(tp){tp.hidden=S!=="temporada";if(S==="temporada"&&typeof renderTemporada==="function")renderTemporada();}
  const mo=$("#modelo");if(mo){mo.hidden=S!=="modelo";if(S==="modelo"&&typeof renderModelo==="function")renderModelo();}}
function ejGo(sub,win){ejSub=sub;ejWin=win||null;if(typeof hmSecbar==="function")hmSecbar();renderEj();window.scrollTo({top:0});}
// sesión de un día: cada fecha tiene la suya; lo que no se ha guardado se queda como borrador al cambiar de día
const sesDow=d=>(new Date(d+"T12:00:00").getDay()+6)%7;
function sesMdOf(d){let n=null;try{n=weekOfDate(d);}catch(e){}const md=n!=null&&typeof mdFor==="function"?mdFor(n,sesDow(d)):null;return md&&MD_DAYS.some(m=>m[0]===md)?md:"Libre";}
const sesSaved=d=>(SEM.ses[d]&&SEM.ses[d].items)||[];
function sesDirty(){return !!sess.date&&sess.items.join("|")!==sesSaved(sess.date).filter(id=>EX(id)).join("|");}
function sesNextDay(){if(!PLN.cal)return null;const hoy=entIso(new Date());const ds=[];PLN.cal.weeks.forEach(W=>trainDays(W).forEach(d=>{if(d>=hoy)ds.push(d);}));ds.sort();return ds[0]||null;}
function sesSwitch(d){if(!d||sess.date===d)return;
  if(sess.date&&sesDirty())(sess.drafts=sess.drafts||{})[sess.date]={items:sess.items.slice(),day:sess.day};
  const dr=(sess.drafts||{})[d];const ap=SEM.ses[d];
  sess.date=d;sess.items=dr?dr.items.slice():ap?ap.items.filter(id=>EX(id)):[];sess.day=dr?dr.day:ap&&ap.md&&MD_DAYS.some(m=>m[0]===ap.md)?ap.md:sesMdOf(d);
  if(dr)delete sess.drafts[d];saveEj();}
// abre la sesión de una fecha (desde la semana o desde el calendario de la portada)
function ejOpenDay(d){if(!PLN.cal)return;let n=null;try{n=weekOfDate(d);}catch(e){}if(n==null)return;wkSel=n;savePl();sesSwitch(d);ejSub="semana";ejWin="ses";
  if(tab!=="ej")setTab("ej");else{if(typeof hmSecbar==="function")hmSecbar();renderEj();}window.scrollTo({top:0});}
// cambiar el entreno de día (o quitarlo): la sesión guardada se va con él
function sesMoveDay(d,d2){let n=null;try{n=weekOfDate(d);}catch(e){}const W=n!=null&&PLN.cal.weeks.find(w=>w.n===n);if(!W||d===d2)return "";
  if(d2&&SEM.ses[d2]&&SEM.ses[d])return `El ${entFmt(d2)} ya tiene una sesión guardada: vacíala antes o elige otro día.`;
  const o=SEM.w[n]=SEM.w[n]||{};let dias=(Array.isArray(o.dias)?o.dias:baseDays(W)).filter(x=>x!==d);if(d2)dias.push(d2);o.dias=[...new Set(dias)].sort();
  if(SEM.ses[d]){if(d2)SEM.ses[d2]={...SEM.ses[d],md:sesMdOf(d2),t:Date.now()};delete SEM.ses[d];}
  {let ch=false;Object.keys(DIB).filter(k=>k.startsWith(`S:${d}:`)).forEach(k=>{if(d2)DIB[`S:${d2}:`+k.slice(`S:${d}:`.length)]=DIB[k];delete DIB[k];ch=true;});if(ch)saveDib();}
  if(sess.drafts&&sess.drafts[d]){if(d2)sess.drafts[d2]=sess.drafts[d];delete sess.drafts[d];}
  if(sess.date===d){if(d2){sess.date=d2;sess.day=sesMdOf(d2);}else{sess.date=null;sess.items=[];ejWin=null;}}
  saveSem();saveEj();return "";}
let sesMsg="";
(()=>{const box=$("#viewEj");if(!box)return;
  box.addEventListener("click",e=>{const t=e.target;
    const bk=t.closest("[data-ejback]");if(bk){const k=bk.dataset.ejback;if(k==="ses")ejGo("semana","ses");else ejGo(k,null);return;}
    const sd=t.closest("[data-sday]");if(sd){ejOpenDay(sd.dataset.sday);return;}
    const ad=t.closest("[data-sesadd]");if(ad){ejGo("ejer",null);return;}
    const og=t.closest("[data-ejopen]");if(og){ejSel=og.dataset.ejopen;ejFrom=ejSub==="semana"?"ses":"ejer";saveEj();ejWin="ej";if(typeof hmSecbar==="function")hmSecbar();renderEjDetail();ejApplySub();window.scrollTo({top:0});return;}
    const fc=t.closest("[data-fchip]");if(fc){const k=fc.dataset.fchip;filt[k]=k==="fit"?false:k==="n"?null:"";saveEj();renderEjFilters();renderEjList();return;}
    if(t.closest("#fTog")){ejFiltOpen=!ejFiltOpen;renderEjFilters();return;}
    const an=t.closest("[data-aunav]");if(an&&PLN.cal){const C=PLN.cal;const v=an.dataset.aunav;const cur=wkSel??todayWeek();wkSel=v==="0"?null:Math.min(C.weeks[C.weeks.length-1].n,Math.max(C.weeks[0].n,cur+(+v)));savePl();renderEj();return;}
    const sv=t.closest("[data-ses-save]");if(sv&&sess.date){saveSesTo(sess.date,sess.day);sesMsg=`Guardada en el ${entFmt(sess.date)}.`;renderEj();setTimeout(()=>{sesMsg="";const m=$("#sesMsg");if(m)m.textContent="";},2600);return;}});
  box.addEventListener("change",e=>{const t=e.target;
    if(t.id==="sesMove"&&sess.date){const v=t.value;if(v===sess.date)return;sesMsg=sesMoveDay(sess.date,v==="none"?null:v);renderEj();return;}
    if(t.id==="sesOtro"&&t.value){ejOpenDay(t.value);return;}});})();
(()=>{const wk=$("#wk");if(wk){wk.addEventListener("change",e=>{const t=e.target;const n=wkSel??todayWeek();
    if(t.id==="wkDia"){(SEM.w[n]=SEM.w[n]||{}).dia=+t.value;saveSem();renderWeek();}
    if(t.id==="wkHora"){(SEM.w[n]=SEM.w[n]||{}).hora=t.value;saveSem();}
    if(t.id==="wkNotas"){const v=t.value.trim();(SEM.w[n]=SEM.w[n]||{}).notas=v;SEM.w[n].nj=1;saveSem();
      if(typeof mcSet==="function"){const W=PLN.cal.weeks.find(w=>w.n===n);mcSet(n,"notas",v===(W&&W.notas||"")?undefined:v);}}
    if(t.dataset&&t.dataset.amhora&&typeof ANA!=="undefined"&&ANA.partidos[t.dataset.amhora]){ANA.partidos[t.dataset.amhora].hora=t.value;saveAna();}});}
  const au=$("#aus");if(au){au.addEventListener("click",e=>{const b=e.target.closest("[data-au]");if(b){const [d,m]=b.dataset.au.split("|");const r=AUS.reg[d]=AUS.reg[d]||{};const c=auNext(r[m]);
      if(c)r[m]=c;else delete r[m];if(!Object.keys(r).length)delete AUS.reg[d];saveAus();const n=wkSel??todayWeek();renderAus(n,PLN.cal.weeks.find(w=>w.n===n));
      const nb=document.querySelector(`[data-au="${CSS.escape(b.dataset.au)}"]`);if(nb)nb.focus();return;}
    const o=e.target.closest("[data-au-out]");if(o){o.dataset.auOut.split("|").forEach(m=>unavailable.add(m));save();const n=wkSel??todayWeek();renderAus(n,PLN.cal.weeks.find(w=>w.n===n));}});}
})();
function entReload(){loadEnt();}
loadEnt();
