// ================================================================ PREPARADOR FÍSICO: tests en tres tomas y carga real (RPE de sesión) frente a la planificada
// Datos en «pizarraFis.v1» (se sincroniza con el equipo). Solo motes, como el resto de la app.
const LSF="pizarraFis.v1";
let FIS=null,fisColT="t10",fisColD="",fisSub="tests",fisToma="",fisSel="",fisWk=null,fisMsg="",fisProto=false,fisSeeded=false;
const fisEmpty=()=>({v:1,tomas:{ini:{fecha:""},nav:{fecha:""},abr:{fecha:""}},tests:{},rpe:{}});
function loadFis(){FIS=fisEmpty();fisSeeded=false;
  try{const s=JSON.parse(localStorage.getItem(LSF)||"null");if(s&&typeof s==="object"){FIS.tomas={...FIS.tomas,...(s.tomas||{})};FIS.tests=s.tests||{};FIS.rpe=s.rpe||{};FIS.cam=s.cam||{};}}catch(e){}
  // si aún no hay tests guardados, se enseñan los de la ficha (la toma inicial del Excel) sin escribir nada hasta que se edite
  if(!Object.keys(FIS.tests).length&&typeof JUG!=="undefined"&&JUG&&JUG.players){Object.entries(JUG.players).forEach(([m,j])=>{FIS_T.forEach(T=>{const v=T.fi&&j.fi?j.fi[T.fi]:null;
    if(v!=null){((FIS.tests[m]=FIS.tests[m]||{})[T.k]={ini:v});fisSeeded=true;}});});}}
function saveFis(){fisSeeded=false;try{localStorage.setItem(LSF,JSON.stringify(FIS));}catch(e){fisMsg="No se ha podido guardar en este dispositivo.";}}

// ---------------------------------------------------------------- batería
const FIS_TOMAS=[["ini","Inicial","Pretemporada","inicial"],["nav","Navidad","Antes del parón, cuando acaba la primera vuelta","de Navidad"],["abr","Abril","Después de Semana Santa, sin partido exigente esa semana","de abril"]];
const fisTomaDe=t=>(FIS_TOMAS.find(x=>x[0]===t)||[])[3]||t;
const FIS_TN={ini:"Ini",nav:"Nav",abr:"Abr"};
// sentido −1: menos es mejor · ruido: cambio por debajo del cual no se puede distinguir del error de medida
const FIS_T=[
 {k:"t10",n:"10 m",u:"s",dir:-1,ruido:0.05,dec:2,fi:null,q:"Aceleración"},
 {k:"t30",n:"30 m",u:"s",dir:-1,ruido:0.10,dec:2,fi:"C",q:"Velocidad máxima"},
 {k:"agi",n:"Agilidad T",u:"s",dir:-1,ruido:0.20,dec:1,fi:"D",q:"Cambio de dirección"},
 {k:"salto",n:"Salto horizontal",u:"cm",dir:1,ruido:6,dec:0,fi:"E",q:"Potencia de piernas"},
 {k:"cooper",n:"Demi-Cooper 6′",u:"m",dir:1,ruido:40,dec:0,fi:"F",q:"Resistencia aeróbica"},
 {k:"abs",n:"Abdominales 60″",u:"rep.",dir:1,ruido:3,dec:0,fi:"B",q:"Fuerza del tronco"}];
const FIS_PROTO={
 t10:"Parcial del mismo esprint de 30 m. Salida de pie, pie adelantado a 0,5 m de la línea, sin balanceo.",
 t30:"Mejor de 2 intentos con 3′ de pausa. A mano el error es de ±0,1-0,2 s: siempre el mismo cronometrador, o fotocélulas.",
 agi:"Test T: 9,14 m al frente y 4,57 m a cada lado. Toca cada cono con la mano, desplazamiento lateral sin cruzar pies. Mejor de 2.",
 salto:"Pies paralelos, brazos libres, caída estable: si se va atrás es nulo. Se mide al talón más retrasado. Mejor de 3.",
 cooper:"6′ a máxima distancia en un circuito marcado cada 25 m: vueltas más el último tramo. Distancia ÷ 100 = VAM en km/h.",
 abs:"Banco o suelo a 45°, pies sujetos, manos al pecho, codos a los muslos. 60″. Solo cuentan las completas."};
const FIS_PROTO_GEN="Las tres tomas iguales: mismo campo, misma hora, mismo calzado y el mismo calentamiento. Velocidad, agilidad y salto con piernas frescas; la carrera y los abdominales, al final o al día siguiente. Nunca después de un día de carga alta.";
const fisT=k=>FIS_T.find(T=>T.k===k);
const fisF=(v,dec)=>v==null||isNaN(v)?"–":(+v).toFixed(dec).replace(".",",");
const fisV=(m,k,t)=>{const o=FIS.tests[m]&&FIS.tests[m][k];return o&&o[t]!=null?o[t]:null;};
function fisSet(m,k,t,v){const p=FIS.tests[m]=FIS.tests[m]||{};const o=p[k]=p[k]||{};if(v==null)delete o[t];else o[t]=v;saveFis();}
const fisTomaHas=t=>Object.values(FIS.tests).some(p=>Object.values(p).some(o=>o&&o[t]!=null));
function fisLast(m,k){for(const t of ["abr","nav","ini"]){const v=fisV(m,k,t);if(v!=null)return {v,t};}return null;}
function fisPrev(m,k,t){const o=["ini","nav","abr"];for(let i=o.indexOf(t)-1;i>=0;i--){const v=fisV(m,k,o[i]);if(v!=null)return {v,t:o[i]};}return null;}
function fisPlayers(){return typeof anaPlayers==="function"?anaPlayers():[];}
const fisGK=m=>typeof anaGK==="function"&&anaGK(m);
function fisDem(m){const p=DATA&&DATA.players?DATA.players.find(x=>x.name===m):null;const j=typeof JUG!=="undefined"&&JUG&&JUG.players[m];return (p&&p.dem)||(j&&j.dem)||"";}
// cambio que merece la pena: el mayor entre el ruido de medida y 0,2 × la dispersión del equipo en la toma inicial
function fisSWC(k){const T=fisT(k);const vs=fisPlayers().filter(m=>!fisGK(m)).map(m=>fisV(m,k,"ini")).filter(v=>v!=null);if(vs.length<5)return T.ruido;
  const mu=vs.reduce((a,b)=>a+b,0)/vs.length;const sd=Math.sqrt(vs.reduce((a,b)=>a+(b-mu)**2,0)/(vs.length-1));return Math.max(T.ruido,0.2*sd);}
function fisDelta(m,k,t){const v=fisV(m,k,t),p=fisPrev(m,k,t);if(v==null||!p)return null;const T=fisT(k);const d=v-p.v;const thr=fisSWC(k);
  return {d,from:p.t,thr,cls:Math.abs(d)<thr?"eq":d*T.dir>0?"up":"dn"};}
function fisChip(D,T){if(!D)return "";const s=(D.d>0?"+":D.d<0?"−":"")+fisF(Math.abs(D.d),T.dec);const ic=D.cls==="up"?"✓":D.cls==="dn"?"!":"≈";
  const tt=D.cls==="eq"?`Igual que en ${FIS_TN[D.from]}: el cambio es menor que el margen de ±${fisF(D.thr,T.dec)} ${T.u}`:D.cls==="up"?`Mejora real frente a ${FIS_TN[D.from]}`:`Empeora frente a ${FIS_TN[D.from]}`;
  return `<small class="fsd ${D.cls}" title="${esc(tt)}">${ic} ${s}</small>`;}
// posición en el equipo (porteros con porteros): pct 1 = el mejor, 0 = el peor
function fisRank(m,k,t){const T=fisT(k);const gk=fisGK(m);const me=fisV(m,k,t);if(me==null)return null;
  const pool=fisPlayers().filter(x=>fisGK(x)===gk).map(x=>fisV(x,k,t)).filter(v=>v!=null);if(pool.length<2)return null;
  const better=pool.filter(v=>(v-me)*T.dir>0).length,same=pool.filter(v=>v===me).length;return {pos:better+1,n:pool.length,pct:1-(better+(same-1)/2)/(pool.length-1)};}
// la toma con datos suficientes para comparar (8 de campo o los 2 porteros); si la del jugador aún va a medias, se usa la anterior
const fisMinN=m=>fisGK(m)?2:8;
function fisRefToma(k,gk){return ["abr","nav","ini"].find(t=>fisPlayers().filter(m=>!!fisGK(m)===!!gk&&fisV(m,k,t)!=null).length>=(gk?2:8))||null;}
function fisRankRef(m,k){const L=fisLast(m,k);if(!L)return null;let R=fisRank(m,k,L.t);if(R&&R.n>=fisMinN(m))return {R,t:L.t};
  const rt=fisRefToma(k,fisGK(m));if(rt&&rt!==L.t&&fisV(m,k,rt)!=null){R=fisRank(m,k,rt);if(R)return {R,t:rt};}return null;}
const fisVam=m=>{const L=fisLast(m,"cooper");return L?L.v/100:null;};
function fisDefToma(){const mo=new Date().getMonth();const due=mo===11||mo===0?"nav":mo===3||mo===4?"abr":"";if(due&&!fisTomaHas(due))return due;
  return ["abr","nav","ini"].find(fisTomaHas)||"ini";}

// ---------------------------------------------------------------- valoración subjetiva de la ficha frente al test
const FIS_SUBJ=[["G","Velocidad",["t30","t10"]],["J","Potencia / explosividad",["salto"]],["K","Agilidad / cambio de dirección",["agi"]],["H","Resistencia",["cooper"]]];
function fisSubjPct(m,l){const pool=fisPlayers().filter(x=>!fisGK(x)).map(x=>[x,plVal(x,"fi",l)]).filter(([,v])=>v!=null);const me=plVal(m,"fi",l);if(me==null||pool.length<5)return null;
  const better=pool.filter(([,v])=>v>me).length,same=pool.filter(([,v])=>v===me).length;return 1-(better+(same-1)/2)/(pool.length-1);}
function fisDiscrep(m){if(fisGK(m)||typeof plVal!=="function")return [];const out=[];
  FIS_SUBJ.forEach(([l,n,ks])=>{const k=ks.find(k=>fisRankRef(m,k));if(!k)return;const R=fisRankRef(m,k).R;const s=fisSubjPct(m,l);if(!R||s==null)return;
    const d=s-R.pct;if(Math.abs(d)>=0.5)out.push({n,k,alto:d>0,sv:plVal(m,"fi",l),pos:R.pos,tot:R.n});});return out;}

// ---------------------------------------------------------------- importar la hoja TESTS FÍSICOS del Excel de plantilla
function fisFromWorkbook(wb,match){if(!match||(Object.keys(FIS.tests).length&&!fisSeeded))return 0;const R=sheetRows(wb,"TESTS FÍSICOS");if(!R)return 0;
  const T=v=>v==null?"":String(v).replace(/\s+/g," ").trim();const hr=R.findIndex(r=>r&&/^jugador$/i.test(T(r[0])));if(hr<0)return 0;
  const H=R[hr],S=R[hr+1]||[];const KEYS=[[/\b10\s*m\b/i,"t10"],[/\b30\s*m\b/i,"t30"],[/agilidad/i,"agi"],[/salto/i,"salto"],[/cooper/i,"cooper"],[/abdom/i,"abs"]];const cols=[];
  H.forEach((h,c)=>{const k=(KEYS.find(([re])=>re.test(T(h)))||[])[1];if(!k)return;for(let i=0;i<3;i++){const s=T(S[c+i]).toLowerCase();const t=/^ini/.test(s)?"ini":/^nav/.test(s)?"nav":/^abr/.test(s)?"abr":"";if(t)cols.push([c+i,k,t]);}});
  if(!cols.length)return 0;const tests={};let n=0;
  for(let i=hr+2;i<R.length;i++){const r=R[i];if(!r||!T(r[0]))continue;if(/^protocolo/i.test(T(r[0])))break;const m=match(T(r[0]));if(!m)continue;
    cols.forEach(([c,k,t])=>{const v=num(r[c]);if(v!=null){((tests[m]=tests[m]||{})[k]=tests[m][k]||{})[t]=v;n++;}});}
  if(!n)return 0;FIS.tests=tests;saveFis();return n;}

// ---------------------------------------------------------------- carga: RPE de sesión (Foster) × minutos = UA
// FIS.rpe[fecha] = {min (duración real), r:{mote:RPE 0-10}, tipo:"ent"|"par"}
function fisWeekN(){const C=PLN.cal;if(!C)return null;if(fisWk!=null&&C.weeks.some(w=>w.n===fisWk))return fisWk;const t=todayWeek();if(t)return t;
  const hoy=entIso(new Date());const past=C.weeks.filter(w=>w.lunes<=hoy);return (past.length?past[past.length-1]:C.weeks[0]).n;}
const fisDow=d=>(new Date(d+"T12:00:00").getDay()+6)%7;
function fisDays(n){const C=PLN.cal;const W=C&&C.weeks.find(w=>w.n===n);if(!W)return [];const ds=new Map();
  trainDays(W).forEach(d=>ds.set(d,"ent"));const mt=wkMatch(n);if(mt)ds.set(mt.date,"par");
  if(typeof wkAmistosos==="function")wkAmistosos(n).forEach(a=>ds.set(a.fecha,"par"));
  Object.keys(FIS.rpe).forEach(d=>{if(d>=W.lunes&&d<=entDay(W.lunes,6)&&!ds.has(d))ds.set(d,"extra");});
  return [...ds.entries()].sort((a,b)=>a[0]<b[0]?-1:1).map(([d,t])=>({d,t,md:mdFor(n,fisDow(d))}));}
function fisPlan(d){const s=typeof SEM!=="undefined"&&SEM.ses?SEM.ses[d]:null;if(!s||!s.items||!s.items.length)return null;const L=loadOf(s.items);return L.n?L:null;}
// partido de ese día (los amistosos también cargan)
function fisFix(d){if(typeof anaFixtures!=="function")return null;const L=anaFixtures().filter(f=>f.fecha===d);return L.find(f=>!f.amistoso)||L[0]||null;}
// minutos de cada jugador: en el partido, los del Analista; en el entreno, la duración de la sesión
function fisMinutos(d,tipo){const R=FIS.rpe[d]||{};if(tipo==="par"){const f=fisFix(d);const p=f&&typeof ANA!=="undefined"?ANA.partidos[f.id]:null;
    if(p&&p.conv&&Object.values(p.conv).some(v=>v==="T")){const M=anaMinutes(p);return {by:M,def:0,src:"ana"};}return {by:null,def:R.min!=null?R.min:90,src:"dur"};}
  const P=fisPlan(d);return {by:null,def:R.min!=null?R.min:P?Math.round(P.min):90,src:R.min!=null?"real":P?"plan":"def"};}
function fisUA(d,tipo,m,M){const R=FIS.rpe[d];const r=R&&R.r?R.r[m]:null;if(r==null)return null;M=M||fisMinutos(d,tipo);const mi=M.by?(M.by[m]||0):M.def;return Math.round(r*mi);}
function fisDayTeam(x){const ms=fisPlayers();const M=fisMinutos(x.d,x.t);const R=FIS.rpe[x.d];const rs=ms.map(m=>R&&R.r?R.r[m]:null).filter(v=>v!=null);
  const uas=ms.map(m=>fisUA(x.d,x.t,m,M)).filter(v=>v!=null&&(x.t!=="par"||v>0));const P=x.t==="ent"||x.t==="extra"?fisPlan(x.d):null;
  return {n:rs.length,rpe:rs.length?rs.reduce((a,b)=>a+b,0)/rs.length:null,ua:uas.length?Math.round(uas.reduce((a,b)=>a+b,0)/uas.length):null,plan:P,M};}
function fisWeekLoad(m,n,days){days=days||fisDays(n);let s=0,any=false;days.forEach(x=>{const u=fisUA(x.d,x.t,m);if(u!=null){s+=u;any=true;}});return any?s:null;}
function fisWeekHasData(n){return fisDays(n).some(x=>FIS.rpe[x.d]&&FIS.rpe[x.d].r&&Object.keys(FIS.rpe[x.d].r).length);}
// media de las 4 semanas anteriores con datos del equipo (las semanas sin ningún RPE no cuentan)
function fisChronic(m,n){const C=PLN.cal;const prev=C.weeks.filter(w=>w.n<n).map(w=>w.n).reverse().filter(fisWeekHasData).slice(0,4);if(prev.length<2)return null;
  const v=prev.map(k=>fisWeekLoad(m,k)||0);return v.reduce((a,b)=>a+b,0)/v.length;}
const fisMedian=a=>{const s=a.slice().sort((x,y)=>x-y);if(!s.length)return null;const h=s.length>>1;return s.length%2?s[h]:(s[h-1]+s[h])/2;};

// ---------------------------------------------------------------- gráfica de barras: planificada frente a real (una sola escala)
function fisNice(max){const c=[25,50,100,200,250,500,1000,2000];return c.find(s=>max/s<=4)||5000;}
function fisBar(x,w,y0,y1,cls,tip){const h=y0-y1;if(h<=0)return "";const r=Math.min(4,h,w/2);
  return `<path class="${cls}" d="M${x} ${y0}V${y1+r}Q${x} ${y1} ${x+r} ${y1}H${x+w-r}Q${x+w} ${y1} ${x+w} ${y1+r}V${y0}Z"><title>${esc(tip)}</title></path>`;}
function fisBars(G,opt){const n=G.length;if(!n)return "";const gw=opt.gw||72,H=opt.h||180,top=18,bot=36,ph=H-top-bot;
  const max=Math.max(50,...G.flatMap(g=>[g.plan||0,g.real||0,g.band?g.band[1]:0]))*1.08;const W=n*gw+30;const y=v=>top+ph*(1-v/max);const bw=Math.max(6,Math.min(20,(gw-16)/2));
  let s=`<svg class="fsbars" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.label)}" style="max-width:${Math.max(W*1.15,260)}px">`;
  const st=fisNice(max);for(let v=st;v<max;v+=st)s+=`<line x1="28" x2="${W}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="gl"/><text x="24" y="${(y(v)+3).toFixed(1)}" class="tk">${v}</text>`;
  G.forEach((g,i)=>{const x0=30+i*gw,cx=x0+gw/2;const one=opt.single;
    if(g.band)s+=`<rect x="${x0+4}" y="${y(g.band[1]).toFixed(1)}" width="${gw-8}" height="${(y(g.band[0])-y(g.band[1])).toFixed(1)}" rx="3" class="band"/>`;
    if(!one&&g.plan!=null)s+=fisBar(cx-bw-1,bw,y(0),y(g.plan),"plan",`${g.lab}: planificada ${g.plan} UA`);
    if(g.real!=null){const xr=one?cx-bw/2:cx+1;s+=fisBar(xr,bw,y(0),y(g.real),"real",`${g.lab}: real ${g.real} UA`);if(opt.vals!==false)s+=`<text x="${xr+bw/2}" y="${(y(g.real)-4).toFixed(1)}" class="vl">${g.real}</text>`;}
    s+=`<text x="${cx}" y="${H-bot+15}" class="xl">${esc(g.lab)}</text>${g.sub?`<text x="${cx}" y="${H-bot+28}" class="xs">${esc(g.sub)}</text>`:""}`;
    s+=`<rect x="${x0}" y="${top}" width="${gw}" height="${ph}" class="hit"><title>${esc(g.tip||g.lab)}</title></rect>`;});
  return s+`<line x1="28" x2="${W}" y1="${y(0)}" y2="${y(0)}" class="base"/></svg>`;}
const fisLegend=band=>`<div class="fsleg" aria-hidden="true"><span class="plan">Planificada</span><span class="real">Real (RPE × minutos)</span>${band===false?"":`<span class="band">Objetivo orientativo del día</span>`}</div>`;

// ---------------------------------------------------------------- pintar
// enseña en el móvil solo la columna elegida (data-show) — regla por cada clave presente
function fisColCss(){let st=document.getElementById("fisColCss");if(!st){st=document.createElement("style");st.id="fisColCss";document.head.appendChild(st);}
  const ks=new Set();document.querySelectorAll("#viewFisico [data-fk]").forEach(e=>ks.add(e.dataset.fk));
  st.textContent="@media(max-width:640px){"+[...ks].filter(k=>/^[\w-]+$/.test(k)).map(k=>`.fstbl[data-show="${k}"] [data-fk="${k}"]`).join(",")+(ks.size?"{display:grid!important}":"")+"}";}
function renderFisico(){const box=$("#viewFisico");if(!box)return;if(!FIS)loadFis();setTimeout(fisColCss,0);
  const head=fisMsg?`<div class="banner"><b>Aviso.</b><span>${esc(fisMsg)}</span></div>`:"";fisMsg="";
  if(!fisPlayers().length){box.innerHTML=head+`<div class="banner"><b>Falta la plantilla.</b><span>Carga el Excel de plantilla para traer los tests y pasar la RPE.</span></div>`;return;}
  box.innerHTML=head+(fisSub==="carga"?fisCargaHtml():fisTestsHtml());}

function fisTestsHtml(){const ms=fisPlayers();if(fisSel&&!ms.includes(fisSel))fisSel="";const t=fisToma||fisDefToma();const tn=FIS_TOMAS.find(x=>x[0]===t);
  const lines=[["POR","Porteros"],["DEF","Defensas"],["MED","Centrocampistas"],["DEL","Delanteros"]];const cols=`minmax(var(--fsnw),1.1fr) repeat(${FIS_T.length},minmax(var(--fscw),1fr))`;
  const field=ms.filter(m=>!fisGK(m));
  const foot=(lab,fn)=>`<div class="fsr ft" role="row" style="grid-template-columns:${cols}"><span role="cell" class="fsn">${lab}</span>${FIS_T.map(T=>`<span role="cell" data-fk="${T.k}">${fn(T)}</span>`).join("")}</div>`;
  const mean=(T,tt)=>{const v=field.map(m=>fisV(m,T.k,tt)).filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null;};
  const best=T=>{const v=field.map(m=>[m,fisV(m,T.k,t)]).filter(([,x])=>x!=null).sort((a,b)=>(a[1]-b[1])*T.dir*-1);return v.length?`${esc(shortName(v[0][0]))} <small class="muted">${fisF(v[0][1],T.dec)}</small>`:"–";};
  const prevT=t==="nav"?"ini":t==="abr"?(fisTomaHas("nav")?"nav":"ini"):"";
  return `${fisSel?fisDetHtml(fisSel):""}${typeof fcHtml==="function"?fcHtml(t):""}
  <section class="card fsbat"><div class="adh"><div><div class="kicker">Batería de tests</div><h2>Toma ${esc(tn[3])}</h2></div>
      <div class="seg" role="group" aria-label="Toma">${FIS_TOMAS.map(([k,n])=>`<button type="button" data-ft="${k}" aria-pressed="${t===k}"${fisTomaHas(k)?"":` class="empty" title="Sin datos todavía"`}>${n}</button>`).join("")}</div></div>
    <div class="fsmeta"><label class="plf"><span>Fecha de la toma</span><input class="txtin" type="date" data-tf="${t}" value="${esc((FIS.tomas[t]||{}).fecha||"")}"></label>
      <p class="muted">${esc(tn[2])}.${fisTomaHas(t)?"":" Apunta los resultados directamente en la tabla: se guardan al salir de cada casilla."}</p>
      <button type="button" class="btn" data-fa="proto" aria-expanded="${fisProto}">${fisProto?"Ocultar el protocolo":"Ver el protocolo"}</button></div>
    ${fisProto?`<div class="fsproto"><p><b>Para que las tres tomas se puedan comparar.</b> ${esc(FIS_PROTO_GEN)}</p><dl>${FIS_T.map(T=>`<dt>${esc(T.n)}</dt><dd>${esc(FIS_PROTO[T.k])}</dd>`).join("")}</dl></div>`:""}
    <label class="fscolsel">Prueba <select data-fcol="t">${FIS_T.map(T=>`<option value="${T.k}"${fisColT===T.k?" selected":""}>${esc(T.n)} (${esc(T.u)} ${T.dir<0?"↓":"↑"})</option>`).join("")}</select></label>
    <div class="fstw"><div class="fstbl" data-show="${fisColT}" role="table" aria-label="Tests físicos, toma ${esc(tn[3])}">
      <div class="fsr hdr" role="row" style="grid-template-columns:${cols}"><span role="columnheader" class="fsn">Jugador</span>${FIS_T.map(T=>`<span role="columnheader" data-fk="${T.k}" title="${esc(T.q)}: ${T.dir<0?"menos es mejor":"más es mejor"}">${esc(T.n)}<small>${esc(T.u)} ${T.dir<0?"↓":"↑"}</small></span>`).join("")}</div>
      ${lines.map(([L,ln])=>{const g=ms.filter(m=>(fisGK(m)?"POR":PL_LINE(fisDem(m)))===L);if(!g.length)return "";
        return `<div class="fsg" role="row"><span role="cell">${ln}</span></div>`+g.map(m=>`<div class="fsr${fisSel===m?" sel":""}" role="row" style="grid-template-columns:${cols}"><span role="cell" class="fsn"><button type="button" class="pname" data-fsel="${esc(m)}">${esc(shortName(m))}</button></span>${FIS_T.map(T=>{const v=fisV(m,T.k,t);
          return `<span role="cell" class="fsc" data-fk="${T.k}"><input class="fsin" type="number" step="any" inputmode="decimal" data-tv="${esc(m)}|${T.k}" value="${v??""}" aria-label="${esc(shortName(m))}, ${esc(T.n)} (${T.u}), toma ${esc(tn[3])}">${fisChip(fisDelta(m,T.k,t),T)}</span>`;}).join("")}</div>`).join("");}).join("")}
      ${foot("Media de campo",T=>{const a=mean(T,t),b=prevT?mean(T,prevT):null;return `${fisF(a,T.dec)}${a!=null&&b!=null?` <small class="muted">(${FIS_TN[prevT]} ${fisF(b,T.dec)})</small>`:""}`;})}
      ${foot("Mejor de campo",best)}
    </div></div>
    <p class="muted fsnote">✓ mejora · ≈ igual · ! empeora${hlp("«Igual» es un cambio dentro del margen de error de la prueba. Cada casilla se compara con la toma anterior del mismo jugador.")}</p></section>
  ${fisLecturaHtml(t)}
  ${fisVamHtml()}`;}

function fisLecturaHtml(t){const ms=fisPlayers().filter(m=>!fisGK(m));const out=[];
  if(!fisTomaHas(t))out.push(`<li><b>Esta toma está vacía.</b> ${t==="nav"?"Hazla antes de irse de vacaciones y repártela en dos días: velocidad, agilidad y salto el primero; Demi-Cooper y abdominales el segundo. Si la haces a la vuelta, mides lo que han perdido en el parón, no lo que ha dejado la primera vuelta.":"Cuando la tengas, aquí verás quién mejora y quién empeora de verdad."}</li>`);
  const tt=fisTomaHas(t)?t:["abr","nav","ini"].find(fisTomaHas);if(!tt)return "";
  // techo en el Demi-Cooper
  const ct=fisRefToma("cooper",false);const cv=ct?ms.map(m=>fisV(m,"cooper",ct)).filter(v=>v!=null):[];if(cv.length){const mx=Math.max(...cv);const k=cv.filter(v=>v===mx).length;
    if(k>=3)out.push(`<li><b>${k} jugadores marcan exactamente ${fisF(mx,0)} m en el Demi-Cooper.</b> Eso huele a techo: si el recorrido acababa ahí o se redondeó, la prueba no separa a los mejores y no podrás ver si mejoran. Mide la distancia real, con marcas cada 25 m.</li>`);}
  // prioridades: en el 25 % peor en dos o más pruebas
  const pr=ms.map(m=>({m,ks:FIS_T.filter(T=>{const X=fisRankRef(m,T.k);return X&&X.R.pct<=0.25;}).map(T=>T.n)})).filter(o=>o.ks.length>=2).sort((a,b)=>b.ks.length-a.ks.length);
  if(pr.length)out.push(`<li><b>En el cuarto más bajo del equipo en dos pruebas o más:</b> ${pr.map(o=>`<button type="button" class="pname" data-fsel="${esc(o.m)}">${esc(shortName(o.m))}</button> <span class="muted">(${esc(o.ks.join(", "))})</span>`).join(" · ")}. Son los primeros a los que mirar en el PDI físico y en los compensatorios.</li>`);
  // la ficha dice una cosa y el test otra
  const ds=ms.map(m=>({m,D:fisDiscrep(m)})).filter(o=>o.D.length);
  if(ds.length)out.push(`<li><b>Tu valoración de la ficha no cuadra con el test</b> en ${ds.length} jugador${ds.length>1?"es":""}: ${ds.slice(0,6).map(o=>`<button type="button" class="pname" data-fsel="${esc(o.m)}">${esc(shortName(o.m))}</button> <span class="muted">(${o.D.map(d=>`${d.n.split(" /")[0].toLowerCase()} ${d.alto?"alta":"baja"} en la ficha, ${d.pos}º de ${d.tot} en ${esc(fisT(d.k).n)}`).join("; ")})</span>`).join(" · ")}${ds.length>6?" · …":""}. O el test se hizo mal ese día o el ojo te engaña: el que es rápido con balón y lee antes no siempre es el más rápido en línea recta.</li>`);
  // evolución
  if(tt!=="ini"){const ev=FIS_T.map(T=>{const D=ms.map(m=>[m,fisDelta(m,T.k,tt)]).filter(([,d])=>d);return {T,up:D.filter(([,d])=>d.cls==="up").length,eq:D.filter(([,d])=>d.cls==="eq").length,dn:D.filter(([,d])=>d.cls==="dn").map(([m])=>m),n:D.length};}).filter(o=>o.n);
    const pl=(n,a,b)=>`${n} ${n===1?a:b}`;
    if(ev.length)out.push(`<li><b>Frente a la toma anterior:</b> ${ev.map(o=>`${esc(o.T.n)}: ${[o.up?pl(o.up,"mejora","mejoran"):"",o.eq?pl(o.eq,"igual","iguales"):"",o.dn.length?`${pl(o.dn.length,"empeora","empeoran")} (${o.dn.slice(0,4).map(m=>esc(shortName(m))).join(", ")}${o.dn.length>4?"…":""})`:""].filter(Boolean).join(", ")}`).join(" · ")}.</li>`);
    const sp=ms.filter(m=>["t10","t30"].some(k=>{const d=fisDelta(m,k,tt);return d&&d.cls==="dn";}));
    if(sp.length)out.push(`<li><b>Pierden velocidad:</b> ${sp.map(m=>esc(shortName(m))).join(", ")}. En juveniles, antes de culpar al entrenamiento mira si han crecido o ganado peso desde la toma anterior, y si han jugado pocos minutos.</li>`);}
  if(!out.length)return "";
  return `<section class="card fslect"><h3>Lectura del preparador</h3><ul>${out.join("")}</ul></section>`;}

function fisVamHtml(){const L=fisPlayers().filter(m=>!fisGK(m)).map(m=>({m,v:fisVam(m)})).filter(o=>o.v).sort((a,b)=>b.v-a.v);if(L.length<6)return "";
  const k=Math.ceil(L.length/3);const G=[L.slice(0,k),L.slice(k,2*k),L.slice(2*k)].filter(g=>g.length);const d=(v,p,s)=>Math.round(v/3.6*s*p);
  return `<section class="card fsvam"><h3>Grupos de carrera por VAM <span class="muted">· VAM estimada = Demi-Cooper ÷ 100</span></h3>
    <p class="muted" style="margin:0 0 8px">Para quien no ha jugado (compensatorio) o vuelve de una lesión. Al resto la resistencia se la dan los juegos de la semana.</p>
    <div class="fsvg">${G.map((g,i)=>{const mu=g.reduce((a,o)=>a+o.v,0)/g.length;return `<div class="fsvc"><b>Grupo ${"ABC"[i]} · ${fisF(mu,1)} km/h</b>
      <p>Intermitente 15″-15″: <b>${d(mu,1,15)}&nbsp;m</b> al 100&nbsp;% · <b>${d(mu,1.1,15)}&nbsp;m</b> al 110&nbsp;%</p><p class="muted">${g.map(o=>`${esc(shortName(o.m))} ${fisF(o.v,1)}`).join(" · ")}</p></div>`;}).join("")}</div></section>`;}

function fisDetHtml(m){const j=typeof JUG!=="undefined"&&JUG&&JUG.players[m];const vam=fisVam(m);const D=fisDiscrep(m);const deb=j&&j.pdi&&j.pdi.deb&&j.pdi.deb.fis;
  const C=PLN.cal;const n=C?fisWeekN():null;const wks=C?C.weeks.filter(w=>w.n<=n).slice(-8).map(w=>({lab:"S"+w.n,real:fisWeekLoad(m,w.n),plan:null,tip:`Semana ${w.n}`})).filter(g=>g.real!=null):[];
  return `<section class="card fsdet" aria-live="polite"><div class="adh"><div><div class="kicker">${esc(fisDem(m)||"")}${fisGK(m)?" · se compara con los porteros":""}</div><h2>${esc(shortName(m))}</h2></div><button type="button" class="btn" data-fsel="">Cerrar</button></div>
    <div class="fsdg">${FIS_T.map(T=>{const vals=["ini","nav","abr"].map(t=>[t,fisV(m,T.k,t)]);if(vals.every(([,v])=>v==null))return "";const X=fisRankRef(m,T.k);const R=X&&X.R;
      return `<div class="fsdc"><div class="fsdh"><b>${esc(T.n)}</b><small class="muted">${esc(T.q)}</small></div>
        <div class="fsdt">${vals.map(([t,v])=>`<span><small>${FIS_TN[t]}</small><b>${fisF(v,T.dec)}</b>${v!=null?fisChip(fisDelta(m,T.k,t),T):""}</span>`).join("")}</div>
        ${R?`<div class="fsrk" title="Puesto ${R.pos} de ${R.n}"><i style="width:${Math.round(R.pct*100)}%"></i></div><small class="muted">${R.pos}º de ${R.n} ${fisGK(m)?"porteros":"jugadores de campo"} en la toma ${esc(fisTomaDe(X.t))}.</small>`:""}</div>`;}).join("")}</div>
    ${vam?`<p class="psp"><b>VAM estimada:</b> ${fisF(vam,1)} km/h · 15″-15″: ${Math.round(vam/3.6*15)} m al 100 %, ${Math.round(vam/3.6*15*1.1)} m al 110 %.</p>`:""}
    ${D.length?`<p class="psp"><b>Ficha frente a test:</b> ${D.map(d=>`le tienes ${fisF(d.sv,0)} en ${esc(d.n.toLowerCase())} y es ${d.pos}º de ${d.tot} en ${esc(fisT(d.k).n)}`).join("; ")}.</p>`:""}
    ${deb?`<p class="psp"><b>Debilidad física del PDI:</b> ${esc(deb)}</p>`:""}
    ${wks.length?`<div><h3 class="fsh3">Carga semanal <span class="muted">· UA</span></h3>${fisBars(wks,{label:`Carga semanal de ${shortName(m)}`,gw:46,h:140,single:true})}</div>`:""}</section>`;}

function fisCargaHtml(){const C=PLN.cal;if(!C)return `<div class="banner"><b>Falta el calendario.</b><span>Carga el Excel del calendario para tener las semanas y los partidos.</span></div>`;
  const n=fisWeekN();const W=C.weeks.find(w=>w.n===n);const days=fisDays(n);const ms=fisPlayers();const hoy=entIso(new Date());
  const ret=W.rival&&typeof stcRetirado==="function"&&stcRetirado(W.rival);
  const wt=/^J\d+$/.test(W.jor||"")?(ret?`${W.jor} · descanso`:`${W.jor} · ${W.rival||""}`):(W.meso||"");
  const T=days.map(x=>({x,T:fisDayTeam(x)}));
  const G=T.map(({x,T:t})=>{const lab=`${"LMXJVSD"[fisDow(x.d)]} ${+x.d.slice(8)}`;const band=x.md&&LOAD_OBJ[x.md]?LOAD_OBJ[x.md]:null;
    const tip=`${entFmt(x.d)}${x.md?` · ${x.md}`:""}${x.t==="par"?" · partido":""}: ${t.plan?`planificada ${t.plan.ua} UA (RPE prevista ${fisF(t.plan.ua/t.plan.min,1)})`:"sin sesión planificada"}${t.ua!=null?` · real ${t.ua} UA (RPE media ${fisF(t.rpe,1)}, ${t.n} jugadores)`:" · sin RPE"}`;
    return {lab,sub:x.t==="par"?"Partido":x.md||"",plan:t.plan?t.plan.ua:null,real:t.ua,band:x.t==="par"?null:band,tip};});
  const ent=T.filter(o=>o.x.t!=="par");const sp=ent.reduce((a,o)=>a+(o.T.plan?o.T.plan.ua:0),0);const sr=ent.filter(o=>o.T.ua!=null).reduce((a,o)=>a+o.T.ua,0);
  const both=ent.filter(o=>o.T.plan&&o.T.ua!=null);const bp=both.reduce((a,o)=>a+o.T.plan.ua,0),br=both.reduce((a,o)=>a+o.T.ua,0);
  const par=T.find(o=>o.x.t==="par");
  // lectura de la semana: días que se sintieron más duros o más suaves de lo planificado
  const lec=both.map(({x,T:t})=>{const d=(t.ua-t.plan.ua)/t.plan.ua;if(Math.abs(d)<0.2)return "";const rp=t.plan.ua/t.plan.min;
    return `<li><b>${esc(entFmt(x.d))}${x.md?` (${x.md}${MD_TEN[x.md]?`, ${MD_TEN[x.md]}`:""})`:""}</b>: ${d>0?"más dura":"más suave"} de lo previsto, RPE ${fisF(t.rpe,1)} frente a ${fisF(rp,1)}. ${d>0?(x.md==="MD-1"||x.md==="MD-2"?"A tan pocos días del partido sobra intensidad: recorta duelos o volumen.":"Si se repite, sube la carga física de esas tareas en la BBDD."):"Si se repite, la BBDD sobrevalora esas tareas o el grupo no compitió."}</li>`;}).filter(Boolean);
  // por jugador
  const rows=ms.map(m=>{const L=fisWeekLoad(m,n,days);const ch=fisChronic(m,n);const au=days.map(x=>{const c=(AUS.reg[x.d]||{})[m]||"";return auAus(c)?c:"";});return {m,L,ch,r:L!=null&&ch?L/ch:null,au};});
  const med=fisMedian(rows.filter(o=>o.L!=null).map(o=>o.L));
  const mt=par?fisMinutos(par.x.d,"par"):null;
  rows.forEach(o=>{const f=[];if(o.r!=null&&o.r>=1.3)f.push(["pico",`+${Math.round((o.r-1)*100)} % sobre sus 4 semanas`]);
    if(mt&&mt.by&&par.T.n&&(mt.by[o.m]||0)===0&&o.L!=null&&!o.au.includes("L"))f.push(["comp","No jugó: compensatorio"]);
    else if(med&&o.L!=null&&o.L<0.6*med)f.push(["bajo","Carga baja"]);
    if(o.r!=null&&o.r<=0.7&&!f.length)f.push(["bajo",`−${Math.round((1-o.r)*100)} % sobre sus 4 semanas`]);o.f=f;});
  const cols=`minmax(var(--fsnw),1fr) repeat(${days.length},minmax(var(--fsdw),.8fr)) 64px 64px minmax(120px,1.3fr)`;
  return `<section class="card fswk"><div class="adh"><div><div class="kicker">Semana ${n} · ${esc(W.rango||"")}</div><h2>${esc(wt)}</h2></div>
      <div class="arow"><button type="button" class="btn" data-fa="wk:-1" aria-label="Semana anterior">‹</button><button type="button" class="btn" data-fa="wk:0">Esta semana</button><button type="button" class="btn" data-fa="wk:1" aria-label="Semana siguiente">›</button></div></div>
    ${days.length?`${fisLegend()}<div class="fschart">${fisBars(G,{label:`Carga planificada y real de la semana ${n}`,gw:92})}</div>
    <div class="fssum"><span><small>Entrenos planificados</small><b>${sp?`${sp} UA`:"–"}</b></span><span><small>Entrenos reales</small><b>${sr?`${sr} UA`:"–"}</b>${bp?`<small class="${br>bp*1.1?"hi":br<bp*0.9?"lo":""}">${br>=bp?"+":"−"}${Math.abs(Math.round((br-bp)/bp*100))} % en los días con las dos</small>`:""}</span>${par?`<span><small>Partido</small><b>${par.T.ua!=null?`${par.T.ua} UA`:"–"}</b><small>${par.T.ua!=null?"media de los que jugaron":"sin RPE"}</small></span>`:""}</div>
    ${lec.length?`<ul class="fslec">${lec.join("")}</ul>`:""}`:`<p class="muted">Semana sin entrenamientos en el calendario. Si entrenáis, añade la sesión abajo.</p>`}</section>
  <section class="card fsrpe"><div class="adh"><div><div class="kicker">RPE de sesión · 0-10</div><h2>Lo que dicen los jugadores${hlp("Pregúntalo a cada uno a solas, 20-30′ después de acabar: «¿Cómo de dura ha sido la sesión?». Si lo dicen en voz alta delante del grupo, copian al primero. 1 muy fácil · 3 moderada · 5 dura · 7 muy dura · 10 máxima.","Cómo preguntar la RPE")}</h2></div></div>
    ${days.length?`<div class="arow fsfill"><label>Rellenar los vacíos del <select id="fsFillD">${days.map(x=>`<option value="${x.d}"${x.d===hoy?" selected":""}>${esc(entFmt(x.d))}</option>`).join("")}</select></label>
      <label>con <input id="fsFillV" class="txtin" type="number" min="0" max="10" step="1" value="5" style="width:64px"></label><button type="button" class="btn" data-fa="fill">Rellenar</button>
      <span class="muted">(se saltan los que tienen ausencia)</span></div>
    ${(()=>{const hoyD=entIso(new Date());if(!days.some(x=>x.d===fisColD)){const p=days.filter(x=>x.d<=hoyD);fisColD=(p.length?p[p.length-1]:days[0]).d;}
      return `<label class="fscolsel">Día <select data-fcol="d">${days.map(x=>`<option value="${x.d}"${fisColD===x.d?" selected":""}>${esc(entFmt(x.d))} · ${x.t==="par"?"partido":esc(x.md||"sesión")}</option>`).join("")}</select></label>`;})()}
    <div class="fstw"><div class="fstbl fsrt" data-show="${fisColD}" role="table" aria-label="RPE de la semana ${n}">
      <div class="fsr hdr" role="row" style="grid-template-columns:${cols}"><span role="columnheader" class="fsn">Jugador</span>${T.map(({x,T:t})=>{const M=t.M;
        return `<span role="columnheader" data-fk="${x.d}"><span>${esc(entFmt(x.d))}</span><small>${x.t==="par"?"Partido":esc(x.md||"Sesión")}</small>
          ${x.t==="par"&&M.src==="ana"?`<small class="muted">min del Analista</small>`:`<label class="fsmin"><input type="number" class="fsin" min="0" step="5" data-dmin="${x.d}" value="${M.def}" aria-label="Duración real del ${esc(entFmt(x.d))} en minutos">′</label>`}
          ${t.n?`<small>RPE ${fisF(t.rpe,1)}${t.plan?` · prev. ${fisF(t.plan.ua/t.plan.min,1)}`:""}</small>`:""}${x.t==="extra"?`<button type="button" class="btn sm" data-fa="delday:${x.d}">Quitar</button>`:""}</span>`;}).join("")}
        <span role="columnheader" data-fk="sem">Semana<small>UA</small></span><span role="columnheader" data-fk="r4" title="Carga de esta semana frente a la media de sus 4 semanas anteriores con datos">vs 4 sem.</span><span role="columnheader">Aviso</span></div>
      ${rows.map(o=>`<div class="fsr" role="row" style="grid-template-columns:${cols}"><span role="cell" class="fsn"><button type="button" class="pname" data-fsel="${esc(o.m)}" data-fsgo="1">${esc(shortName(o.m))}</button></span>
        ${days.map((x,i)=>{const R=FIS.rpe[x.d];const v=R&&R.r?R.r[o.m]:null;const u=fisUA(x.d,x.t,o.m);const a=o.au[i];
          return `<span role="cell" class="fsc${a?" aus":""}" data-fk="${x.d}"><input class="fsin" type="number" min="0" max="10" step="0.5" inputmode="decimal" data-rp="${x.d}|${esc(o.m)}" value="${v??""}" placeholder="${a||""}" aria-label="${esc(shortName(o.m))}, RPE del ${esc(entFmt(x.d))}${a?` (ausencia ${a})`:""}">${u!=null?`<small class="muted">${u}</small>`:""}</span>`;}).join("")}
        <span role="cell" class="fstot" data-fk="sem">${o.L!=null?o.L:""}</span><span role="cell" data-fk="r4" class="fsratio${o.r!=null&&o.r>=1.3?" hi":o.r!=null&&o.r<=0.7?" lo":""}">${o.r!=null?`${Math.round(o.r*100)} %`:""}</span>
        <span role="cell" class="fsflags">${o.f.map(([c,t])=>`<i class="fsfl ${c}">${esc(t)}</i>`).join("")}</span></div>`).join("")}
    </div></div>`:""}
    <div class="arow fsadd"><label>Otra sesión esta semana <input id="fsAddD" class="txtin" type="date" min="${W.lunes}" max="${entDay(W.lunes,6)}"></label><button type="button" class="btn" data-fa="addday">Añadir</button></div>
    <p class="muted fsnote">UA = RPE × minutos. En el partido se usan los minutos del Analista; si el partido aún no está apuntado allí, la duración para todos. «vs 4 sem.» compara con la media de sus cuatro semanas anteriores con datos: por encima del 130 % es un pico. Es orientativo, no predice lesiones.</p></section>
  ${fisTemporadaHtml(n)}`;}

function fisTemporadaHtml(n){const C=PLN.cal;const ms=fisPlayers();
  const G=C.weeks.filter(w=>w.n<=n&&fisWeekHasData(w.n)).slice(-14).map(w=>{const ds=fisDays(w.n);const ent=ds.filter(x=>x.t!=="par").map(x=>fisDayTeam(x));
    const plan=ent.reduce((a,t)=>a+(t.plan?t.plan.ua:0),0);const real=ent.filter(t=>t.ua!=null).reduce((a,t)=>a+t.ua,0);const p=ds.find(x=>x.t==="par");const pt=p?fisDayTeam(p):null;
    return {lab:"S"+w.n,sub:w.jor&&/^J/.test(w.jor)?w.jor:"",plan:plan||null,real:real||null,tip:`Semana ${w.n}: entrenos planificados ${plan||"–"} UA · reales ${real||"–"} UA${pt&&pt.ua!=null?` · partido ${pt.ua} UA`:""}`};});
  if(G.length<2)return "";
  return `<section class="card"><h3>Temporada <span class="muted">· carga de los entrenos por semana, media por jugador</span></h3>${fisLegend(false)}<div class="fschart">${fisBars(G,{label:"Carga semanal de los entrenos, planificada y real",gw:60})}</div></section>`;}

// ---------------------------------------------------------------- resumen para la portada
function fisStatus(){if(!FIS)loadFis();const parts=[];const last=["abr","nav","ini"].find(fisTomaHas);
  const due=fisDefToma();const ms=fisPlayers();const cnt=t=>ms.filter(m=>FIS.tests[m]&&Object.values(FIS.tests[m]).some(o=>o&&o[t]!=null)).length;
  parts.push(!last?"Sin tests todavía":due!==last&&!fisTomaHas(due)?`Tests ${fisTomaDe(due)} pendientes`:cnt(last)<ms.length/2?`Tests ${fisTomaDe(last)}: ${cnt(last)} de ${ms.length} jugadores`:`Última toma: ${fisTomaDe(last).replace(/^de /,"")}`);
  try{if(PLN.cal){const n=fisWeekN();const ds=fisDays(n);const hoy=entIso(new Date());const past=ds.filter(x=>x.d<=hoy);const con=past.filter(x=>FIS.rpe[x.d]&&FIS.rpe[x.d].r&&Object.keys(FIS.rpe[x.d].r).length).length;
    if(past.length)parts.push(`RPE de la semana: ${con} de ${past.length} día${past.length>1?"s":""}`);}}catch(e){}
  return parts.join(" · ");}

// ---------------------------------------------------------------- hojas para la copia en Excel de la plantilla
function fisExportSheets(){const ms=fisPlayers();const out=[];
  out.push(["TESTS FÍSICOS",[["Jugador",...FIS_T.flatMap(T=>FIS_TOMAS.map(([k,n])=>`${T.n} (${T.u}) ${n}`))],...ms.map(m=>[m,...FIS_T.flatMap(T=>FIS_TOMAS.map(([k])=>fisV(m,T.k,k)??""))])]]);
  const rows=[];Object.keys(FIS.rpe).sort().forEach(d=>{const n=PLN.cal?weekOfDate(d):null;const x=n?fisDays(n).find(y=>y.d===d):null;const t=x?x.t:"ent";const M=fisMinutos(d,t);
    Object.entries(FIS.rpe[d].r||{}).forEach(([m,r])=>{const mi=M.by?(M.by[m]||0):M.def;rows.push([d,n??"",x&&x.md||"",t==="par"?"Partido":"Entreno",m,r,mi,Math.round(r*mi)]);});});
  if(rows.length)out.push(["CARGA RPE",[["Fecha","Semana","MD","Tipo","Jugador","RPE","Minutos","UA"],...rows]]);
  return out;}

// ---------------------------------------------------------------- eventos
(()=>{const box=$("#viewFisico");if(!box)return;
  const keep=()=>{const a=document.activeElement;if(!a||!box.contains(a)||!a.dataset)return null;for(const k of ["tv","rp","dmin"])if(a.dataset[k])return [k,a.dataset[k]];return null;};
  const rer=()=>setTimeout(()=>{const f=keep();renderFisico();if(f){const el=box.querySelector(`[data-${f[0]}="${CSS.escape(f[1])}"]`);if(el){el.focus();try{el.select();}catch(e){}}}},0);
  const val=(t,lo,hi)=>{const s=String(t.value||"").replace(",",".").trim();if(s==="")return null;const v=parseFloat(s);if(isNaN(v))return undefined;return lo!=null?Math.max(lo,Math.min(hi,v)):v;};
  box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.ft){fisToma=b.dataset.ft;renderFisico();return;}
    if(b.dataset.fsel!=null){fisSel=b.dataset.fsel;if(b.dataset.fsgo)fisSub="tests";if(typeof hmSecbar==="function")hmSecbar();renderFisico();if(fisSel){const d=box.querySelector(".fsdet");if(d)d.scrollIntoView({behavior:"smooth",block:"start"});}return;}
    const a=b.dataset.fa;if(!a)return;
    if(a==="proto"){fisProto=!fisProto;renderFisico();return;}
    if(a.startsWith("wk:")){const C=PLN.cal;const v=+a.slice(3);if(!v)fisWk=null;else{const n=fisWeekN()+v;if(C.weeks.some(w=>w.n===n))fisWk=n;}renderFisico();return;}
    if(a==="fill"){const d=$("#fsFillD").value;const v=val($("#fsFillV"),0,10);if(!d||v==null)return;const n=fisWeekN();const x=fisDays(n).find(y=>y.d===d);const R=FIS.rpe[d]=FIS.rpe[d]||{r:{}};R.r=R.r||{};if(x&&x.t==="par")R.tipo="par";
      let k=0;fisPlayers().forEach(m=>{if(R.r[m]!=null)return;if(auAus((AUS.reg[d]||{})[m]))return;if(x&&x.t==="par"){const M=fisMinutos(d,"par");if(M.by&&!(M.by[m]>0))return;}R.r[m]=v;k++;});
      saveFis();fisMsg=k?"":"No había casillas vacías ese día.";renderFisico();return;}
    if(a==="addday"){const i=$("#fsAddD");const d=i&&i.value;if(!d)return;FIS.rpe[d]=FIS.rpe[d]||{r:{},tipo:"extra"};saveFis();renderFisico();return;}
    if(a.startsWith("delday:")){const d=a.slice(7);const R=FIS.rpe[d];if(R&&R.r&&Object.keys(R.r).length){fisMsg="Ese día tiene RPE apuntadas: bórralas primero.";renderFisico();return;}delete FIS.rpe[d];saveFis();renderFisico();return;}});
  box.addEventListener("change",e=>{const t=e.target;
    if(t.dataset&&t.dataset.fcol){if(t.dataset.fcol==="t")fisColT=t.value;else fisColD=t.value;const tb=t.closest("section").querySelector(".fstbl");if(tb)tb.dataset.show=t.value;return;}
    if(t.dataset.tf){(FIS.tomas[t.dataset.tf]=FIS.tomas[t.dataset.tf]||{}).fecha=t.value||"";saveFis();return;}
    if(t.dataset.tv){const [m,k]=t.dataset.tv.split("|");const v=val(t);if(v===undefined){t.value="";return;}const tt=fisToma||fisDefToma();if(!fisToma)fisToma=tt;
      fisSet(m,k,tt,v);rer();return;}
    if(t.dataset.rp){const i=t.dataset.rp.indexOf("|");const d=t.dataset.rp.slice(0,i),m=t.dataset.rp.slice(i+1);const v=val(t,0,10);if(v===undefined){t.value="";return;}
      const R=FIS.rpe[d]=FIS.rpe[d]||{r:{}};R.r=R.r||{};if(v==null)delete R.r[m];else R.r[m]=v;saveFis();rer();return;}
    if(t.dataset.dmin){const d=t.dataset.dmin;const v=val(t,0,240);const R=FIS.rpe[d]=FIS.rpe[d]||{r:{}};if(v==null)delete R.min;else R.min=Math.round(v);saveFis();rer();return;}});
  box.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.matches&&e.target.matches(".fsin")){e.preventDefault();const all=[...box.querySelectorAll(e.target.dataset.rp?"[data-rp]":"[data-tv]")];
    // Intro baja a la casilla de debajo (mismo día o misma prueba)
    const key=e.target.dataset.rp?e.target.dataset.rp.split("|")[0]:e.target.dataset.tv.split("|")[1];const col=all.filter(x=>e.target.dataset.rp?x.dataset.rp.startsWith(key+"|"):x.dataset.tv.endsWith("|"+key));
    const i=col.indexOf(e.target);const nx=col[i+1];e.target.blur();if(nx)setTimeout(()=>{const el=box.querySelector(e.target.dataset.rp?`[data-rp="${CSS.escape(nx.dataset.rp)}"]`:`[data-tv="${CSS.escape(nx.dataset.tv)}"]`);if(el){el.focus();try{el.select();}catch(err){}}},10);}});
  // desde la ficha de Plantilla
  const pl=$("#viewPlantilla");if(pl)pl.addEventListener("click",e=>{const b=e.target.closest("[data-gofis]");if(!b)return;fisSel=b.dataset.gofis;fisSub="tests";setTab("fisico");window.scrollTo({top:0});});
})();
function fisReload(){loadFis();}
loadFis();
