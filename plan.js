// ================================================================ PLANIFICACIÓN: modelo de juego (catálogo de principios), temporada editable y recomendador de ejercicios
// Lo que se edita aquí se guarda en pizarraMacro.v1 (se comparte con el cuerpo técnico). Lo que no se toca sale de los Excel de calendario y planificación.
const LSMAC="pizarraMacro.v1";
let MAC={sem:{},meso:{},prin:null,modelo:null},tpSel=null;
function loadMac(){try{const s=JSON.parse(localStorage.getItem(LSMAC)||"null");MAC=s&&typeof s==="object"?s:{};}catch(e){MAC={};}
  MAC.sem=MAC.sem||{};MAC.meso=MAC.meso||{};if(!Array.isArray(MAC.prin))MAC.prin=null;}
const saveMac=()=>{try{localStorage.setItem(LSMAC,JSON.stringify(MAC));}catch(e){}};
function planReload(){loadMac();ptCache=null;}

// ---------------------------------------------------------------- catálogo de principios
const PT_MOM=[["OO","Ataque organizado"],["OD","Defensa organizada"],["TDO","Al recuperar"],["TOD","Tras pérdida"],["ABP","Balón parado"],["EQ","Equipo"]];
const PT_MOMN=Object.fromEntries(PT_MOM);
// nuestro modelo (1-4-2-3-1, taxonomía de la BBDD) más las prioridades de noviembre: ser un equipo, las dos áreas, coberturas y vigilancias
const PT_BASE=[
 ["OO","Salida con pausa",1,[["Salida de 3","Dos centrales y el lateral de equilibrio que se cierra (o el pivote que baja)"],["Atraer y soltar","Fijar la presión por un lado y salir por el otro; portero como hombre libre"],["Salir por las dos bandas","Reconocer el lado débil de su presión"]]],
 ["OO","Juego posicional",2,[["5 carriles ocupados","Siempre dos abiertos en las bandas y gente en los dos interiores y el centro"],["Hombre libre por dentro","4 contra 3 por dentro: doble pivote, mediapunta y exterior que se mete"],["Tercer hombre","Pase al que fija para liberar al que llega"],["Cambio de orientación","Lado fuerte, lado débil"]]],
 ["OO","Laterales asimétricos",2,[["Lateral alto + exterior por dentro","En el lado del lateral ofensivo, el exterior se mete por dentro"],["Lateral de equilibrio","Se queda o se cierra para la salida de 3; en su lado, exterior abierto"]]],
 ["OO","3 por detrás del balón",3,[["2 centrales + pivote","Al atacar, siempre tres por detrás del balón para la transición"]]],
 ["OO","Progresión rápida",2,[["2 toques en campo propio","Conducir solo para avanzar o fijar; nunca en horizontal en campo propio"],["Ataque a la espalda","Desmarque de ruptura cuando el pasador levanta la cabeza"]]],
 ["OO","Finalización",1,[["Ataque del área","Primer palo, punto de penalti y segundo palo ocupados"],["Llegada de segunda línea","Mediapunta y pivote de llegada"],["Ataque al rechace","Seguir el tiro; dos por delante del área"]]],
 ["OD","Bloque medio 1-4-4-2",2,[["Mediapunta con el delantero","Los exteriores bajan a la línea de cuatro; líneas juntas"],["Basculación","Sin balones a la espalda"]]],
 ["OD","Salto de presión",1,[["«¡ARRIBA!» / «¡BLOQUE!»","Con gatillo saltan todos a la vez; si no hay robo, vuelven al bloque"],["Gatillos de presión","Pivote de espaldas, pase atrás al portero, lateral pegado a la banda"],["Orientar hacia fuera","Cerrar dentro y llevar la salida a la banda"]]],
 ["OD","Defensa de la profundidad",1,[["Perfil y retroceso","Si nadie presiona al poseedor, la línea retrocede perfilada"],["Coberturas y vigilancias","Ante balón largo: uno salta, el de al lado cubre, nadie a la misma altura"]]],
 ["OD","Defensa del área",1,[["Duelo y despeje","Contacto antes del control; despeje fuera"],["Orientar al atacante hacia fuera","Tapar el tiro cruzado al palo largo"],["Ayudas en banda","Que nadie se quede solo en un 2 contra 1"],["Defender el rechace","Primero a la segunda jugada; la frontal ocupada"]]],
 ["TOD","Tras pérdida: presionar o reorganizar",1,[["5\" de presión inmediata","Si estamos juntos"],["Reorganizar detrás del balón","Si no estamos juntos: todos detrás del balón, sin entrar"],["Falta táctica","Cortar la contra en campo rival"]]],
 ["TDO","Al recuperar: verticales",2,[["Primer pase a la espalda","Con los más rápidos"],["Atacar en menos de 6-8\"","Si hay ventaja, ir"],["Consolidar sin ventaja","Si no hay ventaja, asegurar la posesión"]]],
 ["ABP","Córners y faltas en contra",2,[["«¡NUESTRO!»","Un capitán lo grita antes del saque: primer balón y rechace son nuestros"],["Zona de rechace","Dos jugadores fijos en la zona de rechace"]]],
 ["ABP","Córners a favor",2,[["Jugadas propias","Las jugadas de córner del equipo"]]],
 ["ABP","Saque de banda en contra",1,[["Marca por delante + zona de caída","Cerca del área: el que marca, por delante y sin dejar girar; el central, a 2 m detrás"]]],
 ["EQ","Cohesión de grupo (fuera del MJ)",1,[["Comunicación","Hablar y organizar, corregir sin reprochar"],["Competir juntos","Ganar como equipo, no como individuos"]]]];
// biblioteca: principios de otros modelos, para activarlos si cambia el nuestro
const PT_LIB=[
 ["OO","Juego directo y segunda jugada","Campo malo, rival que presiona muy alto o un 9 que gana por arriba",[["Balón largo al 9"],["Ocupar la zona de caída"],["Ganar el segundo balón"]]],
 ["OO","Salida de 3 con carrileros","Si pasas a línea de 3 (1-3-4-3, 1-3-5-2)",[["Carrileros altos y abiertos"],["Central exterior que conduce"],["Interiores entre líneas"]]],
 ["OO","Ataque por bandas y centros","Con extremos de desborde y un 9 rematador",[["1 contra 1 del extremo"],["Centro temprano"],["Tres en el área"]]],
 ["OO","Juego entre líneas","Con falso 9 o un mediapunta que se gira",[["Recibir perfilado entre líneas"],["Falso 9 que baja y arrastra"],["Ataque al espacio que deja"]]],
 ["OO","Rotaciones en el centro del campo","Contra marcajes al hombre en el medio",[["Permuta interior-pivote"],["Arrastrar marcas"],["Llegar desde atrás"]]],
 ["OO","Ataque con dos puntas","Si juegas 1-4-4-2 o 1-3-5-2",[["Uno fija y otro ataca el espacio"],["Pared de puntas"],["Cruces en el área"]]],
 ["OO","Posesión para gestionar el resultado","Para cerrar partidos o bajar el ritmo",[["Pausa y amplitud"],["Atraer y cambiar"],["No perder en zona de riesgo"]]],
 ["OD","Presión alta al hombre","Contra salidas cortas con poca calidad técnica",[["Emparejamientos en la salida"],["Saltar al pase atrás"],["Portero de líbero"]]],
 ["OD","Presión zonal en bloque alto","Para robar arriba sin perder la estructura",[["Saltos en cadena"],["Cerrar el pasillo interior"],["Línea alta y fuera de juego"]]],
 ["OD","Trampa de presión en banda","Contra equipos que salen por fuera",[["Dejar salir por fuera"],["Encerrar contra la banda"],["Vigilar el cambio de orientación"]]],
 ["OD","Bloque bajo","Contra rivales muy superiores o para defender un resultado",[["Líneas juntas en campo propio"],["Defensa de centros"],["Salida rápida tras robo"]]],
 ["OD","Defensa con línea de 5","Con carrileros o si el rival ataca con 5 arriba",[["El carrilero baja a la línea"],["El central exterior salta"],["Central libre de cobertura"]]],
 ["OD","Marcaje al jugador clave","Contra un rival que depende de un jugador",[["Seguimiento al 10"],["Ayudas al que marca"]]],
 ["TDO","Contraataque largo","Con bloque bajo y jugadores rápidos",[["Primer pase al espacio"],["Conducción del exterior"],["Llegada de 3 al área"]]],
 ["TDO","Pausa tras robo","Si tras robar se pierde el balón enseguida",[["Asegurar el primer pase"],["Salir de la zona de presión"],["Atraer y luego acelerar"]]],
 ["TOD","Repliegue intensivo","Si la presión tras pérdida no está madura",[["Correr hacia la propia portería"],["Cerrar el carril central"],["Temporizar al poseedor"]]],
 ["ABP","Saques de banda a favor","Con un lanzador de banda largo",[["Banda larga al área"],["Banda corta con ventaja"]]],
 ["ABP","Faltas a favor","Con un buen lanzador",[["Falta directa"],["Falta lateral ensayada"]]],
 ["ABP","Saque de puerta","Para decidir si salir en corto o en largo",[["Salida en corto"],["Saque largo a zona"]]],
 ["ABP","Penaltis","Antes de eliminatorias o tandas",[["Lanzadores y orden"],["Estudio del portero rival"]]]];
function ptSeed(){const mk=a=>a.map(([n,c])=>({n,c:c||""}));
  return PT_BASE.map(([mom,n,p,subs],i)=>({id:"b"+(i+1),mom,n,p,on:true,subs:mk(subs)})).concat(PT_LIB.map(([mom,n,cuando,subs],i)=>({id:"l"+(i+1),mom,n,p:2,on:false,lib:true,cuando,subs:mk(subs)})));}
function ptAll(){if(!MAC.prin)MAC.prin=ptSeed();return MAC.prin;}
const ptActive=()=>ptAll().filter(p=>p.on);
const ptStrip=s=>norm(s).replace(/^(oo|od|tdo|tod|to|td|abp|eq)\s*·\s*/,"").trim();
function ptByName(n){const k=ptStrip(n);if(!k)return null;return ptAll().find(p=>norm(p.n)===k)||null;}
// nombres del calendario (modelo de octubre) → principio y subprincipio del catálogo
const PT_OLD=[[/salida corta desde portero|apertura de centrales|salida de 3/,"Salida con pausa","Salida de 3"],[/pivote como opcion interior/,"Juego posicional","Hombre libre por dentro"],
 [/circulacion y cambios de orientacion|cambio de orientacion/,"Juego posicional","Cambio de orientación"],[/fijar para liberar al tercero|tercer hombre/,"Juego posicional","Tercer hombre"],
 [/ocupacion de los 5 carriles|5 carriles/,"Juego posicional","5 carriles ocupados"],[/interiorizacion de extremos|amplitud y desdoblamiento/,"Laterales asimétricos","Lateral alto + exterior por dentro"],
 [/desmarque de ruptura/,"Progresión rápida","Ataque a la espalda"],[/llegada de 2a linea|segunda linea/,"Finalización","Llegada de segunda línea"],[/finalizacion/,"Finalización",""],
 [/orientar la presion/,"Salto de presión","Orientar hacia fuera"],[/presion alta|gatillo/,"Salto de presión","Gatillos de presión"],[/basculacion/,"Bloque medio 1-4-4-2","Basculación"],
 [/bloque medio/,"Bloque medio 1-4-4-2",""],[/cobertura del central|defensa de la profundidad|coberturas/,"Defensa de la profundidad",""],
 [/contacto en emparejamientos/,"Defensa del área","Duelo y despeje"],[/defensa del area/,"Defensa del área",""],
 [/consolidar sin ventaja/,"Al recuperar: verticales","Consolidar sin ventaja"],[/ataque rapido|verticalidad|extremos al espacio|al recuperar/,"Al recuperar: verticales","Atacar en menos de 6-8\""],
 [/presion tras perdida/,"Tras pérdida: presionar o reorganizar","5\" de presión inmediata"],[/cerrar lineas|repliegue ordenado/,"Tras pérdida: presionar o reorganizar","Reorganizar detrás del balón"],
 [/falta tactica/,"Tras pérdida: presionar o reorganizar","Falta táctica"],[/tras perdida/,"Tras pérdida: presionar o reorganizar",""],[/abp ofensiva|corners? a favor/,"Córners a favor",""],
 [/abp defensiva|segundo balon|corners? y faltas en contra/,"Córners y faltas en contra",""],[/saque de banda/,"Saque de banda en contra",""],[/cohesion/,"Cohesión de grupo (fuera del MJ)",""]];
// texto (clave «Principio › Subprincipio», principio suelto o nombre antiguo) → {p,s,key}
function ptResolve(str){const s=String(str||"").trim();if(!s)return null;const [a,b]=s.split(" › ");const p=ptByName(a);
  if(p){const sb=b?((p.subs.find(x=>norm(x.n)===norm(b))||{n:b.trim()}).n):"";return {p,s:sb,key:sb?p.n+" › "+sb:p.n,exact:true};}
  const ns=norm(s);const m=PT_OLD.find(([rx])=>rx.test(ns));if(m){const q=ptByName(m[1]);if(q)return {p:q,s:m[2]||"",key:m[2]?q.n+" › "+m[2]:q.n,exact:false,old:s};}
  return null;}
const ptIsKey=s=>{const r=ptResolve(s);return !!(r&&r.exact);};
function ptLabel(str,o){const r=ptResolve(str);if(!r)return String(str||"");o=o||{};return `${o.mom===false?"":r.p.mom+" · "}${r.p.n}${r.s?` › ${r.s}`:""}`;}
const ptSubC=r=>r&&r.s?((r.p.subs.find(x=>x.n===r.s)||{}).c||""):"";
function ptOptions(cur,o){o=o||{};const r=cur?ptResolve(cur):null;const ck=r&&ptActive().includes(r.p)?r.key:"";let h=`<option value="">${esc(o.blank||"—")}</option>`;let found=!cur||!!ck;
  PT_MOM.forEach(([m,mn])=>{const ps=ptActive().filter(p=>p.mom===m);if(!ps.length)return;h+=`<optgroup label="${esc(m+" · "+mn)}">`;
    ps.forEach(p=>{h+=`<option value="${esc(p.n)}"${ck===p.n?" selected":""}>${esc(p.n)}</option>`;
      if(o.subs!==false)p.subs.forEach(s=>{const k=p.n+" › "+s.n;h+=`<option value="${esc(k)}"${ck===k?" selected":""}>   › ${esc(s.n)}</option>`;});});h+=`</optgroup>`;});
  if(!found)h+=`<option value="${esc(cur)}" selected>${esc(cur)} (del calendario)</option>`;return h;}

// ¿cuánto trabaja un ejercicio un principio? 3 si lo lleva en la ficha, +2 si además casa el subprincipio
function ptExScore(x,r){if(!r||!x)return 0;const ps=splitList(x.principio).map(norm);const pn=norm(r.p.n);let s=0;
  if(ps.includes(pn))s+=3;else{const txt=norm([x.principio,x.nombre,x.tags].join(" "));const tk=pn.split(/[^a-z0-9]+/).filter(t=>t.length>=5);if(tk.length&&tk.filter(t=>txt.includes(t)).length>=Math.min(2,tk.length))s+=1.5;}
  if(r.s){const ns=norm(r.s);const tx=norm([x.sub,x.nombre,x.comp,x.obj,x.tags].join(" "));if(tx.includes(ns))s+=2;else{const tk=ns.split(/[^a-z0-9]+/).filter(t=>t.length>=5);if(tk.length&&tk.every(t=>tx.includes(t)))s+=1.5;}}
  return s;}

// ---------------------------------------------------------------- nivel de especificidad de la tarea (Seirul·lo) y tipos de microciclo
const PT_NIV=["General","Dirigida","Especial","Competitiva"];
function ptNivel(x){const t=norm([x.tipo,x.formato].join(" "));const nm=norm(x.nombre);
  if(/^test|ludico|desconexion|recuperacion/.test(t))return 0;
  if(/circuito|analitico|activacion|rueda/.test(t)||/rueda/.test(nm))return 1;
  if(/partido|integrado/.test(t)||(/ataque-defensa/.test(t)&&(x.jopt||0)>=14))return 3;
  return 2;}
// reparto objetivo de tiempo por nivel [general, dirigida, especial, competitiva] y factor de carga
const MC_T={
 mant:{n:"Mantenimiento",a:"M",c:"#257de0",cd:"#338ced",d:[5,25,35,35],f:1,txt:"La semana normal de liga: equilibrio entre dirigido, especial y competitivo."},
 comp:{n:"Competición",a:"C",c:"#f47230",cd:"#e76624",d:[0,0,50,50],f:.9,txt:"Partido clave o semana cargada: solo especial y competitivo, menos volumen y más rival."},
 tesp:{n:"Transformación especial",a:"TE",c:"#00b894",cd:"#00a888",d:[0,40,40,20],f:1,txt:"Final de pretemporada o vuelta de un parón: especial y dirigido, entra lo competitivo."},
 tdir:{n:"Transformación dirigida",a:"TD",c:"#f2a600",cd:"#d28e05",d:[20,40,40,0],f:1.1,txt:"Pretemporada: tareas dirigidas y especiales, volumen alto, todavía sin competitivo."},
 prep:{n:"Preparatorio",a:"P",c:"#ee7fac",cd:"#e24d8b",d:[50,40,10,0],f:.85,txt:"Primera semana de pretemporada: general y dirigido, adaptar antes de cargar."},
 rec:{n:"Recarga",a:"R",c:"#008a17",cd:"#0aac23",d:[30,20,30,20],f:.7,txt:"Parón, finde libre o semana sin liga: baja la carga, lúdico y cohesión, repaso de lo flojo. (No es de Seirul·lo: es nuestro.)"}};
const MC_ORD=["prep","tdir","tesp","mant","comp","rec"];
const mcChip=(k,o)=>{const T=MC_T[k];if(!T)return "";return `<span class="mcchip${o&&o.big?" big":""}" style="--mc:${T.c};--mcd:${T.cd};color:${dbLight(T.c)?"#16231B":"#fff"}" title="Microciclo: ${esc(T.n)}">${esc(o&&o.big?T.n:T.a)}</span>`;};
const mcDist=d=>`<span class="mcdist" role="img" aria-label="Reparto: ${PT_NIV.map((n,i)=>`${n.toLowerCase()} ${d[i]}%`).join(", ")}">${d.map((v,i)=>v?`<i class="n${i}" style="flex:${v}" title="${PT_NIV[i]} ${v}%">${v>=15?PT_NIV[i][0]:""}</i>`:"").join("")}</span>`;

// ---------------------------------------------------------------- mesociclos
const MESO_COL={pretemp:"#7a5c2e",adapt:"#2F6FD0",desarr:"#1E7A45",navidad:"#8a8a8a",libre:"#8a8a8a",ssanta:"#8a8a8a",relanz:"#6C4FA3",decis:"#D9483B",rfinal:"#B85A17"};
const MESO_CARGAS=["Baja","Media","Media-alta","Alta","Máxima","Progresiva"];
const MC_CARGA={baja:.75,media:.9,"media-alta":1,alta:1.08,maxima:1.12,progresiva:.9};
const mcRestMeso=k=>/navidad|libre|santa|vacac|paron/i.test(k||"");
function mcCargaDef(k){return mcRestMeso(k)?"Baja":/pretemp/i.test(k)?"Progresiva":/decis/i.test(k)?"Máxima":/relanz|r\.final/i.test(k)?"Alta":/desarr/i.test(k)?"Media-alta":"Media";}
function mcMesoInfo(k){const o=MAC.meso[k]||{};const x=typeof mesoOf==="function"&&PLN.plan?mesoOf(k):null;
  return {k,n:o.n||MESO_N[k]||k,obj:o.obj??(x?x.obj:""),enf:o.enf??(x?x.enf:""),carga:o.carga||(x&&x.carga)||mcCargaDef(k),fase:x?x.fase:"",col:o.col||MESO_COL[stcNorm(k)]||"#4a6b57",custom:!!o.custom};}
function mcMesoOfWeek(w){const o=MAC.sem[w.n];return o&&Object.prototype.hasOwnProperty.call(o,"meso")?o.meso:w.meso;}
function mcMesoKeys(){const C=PLN.cal;const ks=[];if(C)C.weeks.forEach(w=>{const m=mcMesoOfWeek(w);if(m&&!ks.includes(m))ks.push(m);});Object.keys(MAC.meso).forEach(k=>{if(!ks.includes(k)&&MAC.meso[k].custom)ks.push(k);});return ks;}

// ---------------------------------------------------------------- la semana: Excel + lo editado en la app
function mcMicroDef(n,W,meso,imp){const C=PLN.cal;
  if(mcRestMeso(meso))return "rec";if(/^J\d+$/.test(W.jor||"")&&stcRetirado(W.rival))return "rec";
  if(/pretemp/i.test(meso)){const first=C.weeks.find(w=>/pretemp/i.test(mcMesoOfWeek(w)));return first&&first.n===n?"prep":"tdir";}
  const p1=C.weeks.find(w=>w.n===n-1),p2=C.weeks.find(w=>w.n===n-2);if(p1&&p2&&mcRestMeso(mcMesoOfWeek(p1))&&mcRestMeso(mcMesoOfWeek(p2)))return "tesp";
  if(imp==="A"||/decis/i.test(meso))return "comp";return "mant";}
function mcGet(n){const C=PLN.cal;const W=C&&C.weeks.find(w=>w.n===n);if(!W)return null;const o=MAC.sem[n]||{};const has=k=>Object.prototype.hasOwnProperty.call(o,k);
  const meso=has("meso")?o.meso:W.meso;const imp=o.imp||"";
  return {n,W,meso,imp,pri:has("pri")?o.pri:W.pri,sec:has("sec")?o.sec:W.sec,sub:o.sub||"",foco:o.foco||{},notas:has("notas")?o.notas:W.notas,
    micro:MC_T[o.micro]?o.micro:mcMicroDef(n,W,meso,imp),microAuto:!MC_T[o.micro],ed:Object.keys(o).length>0};}
function mcSet(n,k,v){const o=MAC.sem[n]=MAC.sem[n]||{};if(v===undefined)delete o[k];else o[k]=v;if(!Object.keys(o).length)delete MAC.sem[n];saveMac();ptCache=null;}
const mcDow=d=>(new Date(d+"T12:00:00").getDay()+6)%7;
// carga objetivo de los entrenos de la semana (media por jugador): suma de los objetivos de cada día × carga del mesociclo × tipo de microciclo
function mcObj(n){const g=mcGet(n);if(!g)return null;const days=trainDays(g.W);if(!days.length)return null;let lo=0,hi=0;
  days.forEach(d=>{const md=mdFor(n,mcDow(d))||{1:"MD-5",2:"MD-4",4:"MD-2"}[mcDow(d)];const o=LOAD_OBJ[md]||[300,450];lo+=o[0];hi+=o[1];});
  const f=(MC_CARGA[norm(mcMesoInfo(g.meso).carga).replace(/\s+/g,"")]||1)*((MC_T[g.micro]||{}).f||1);return [Math.round(lo*f),Math.round(hi*f)];}
function mcLoad(n){const g=mcGet(n);if(!g)return {plan:null,real:null};const days=trainDays(g.W);let plan=0,hp=false;
  days.forEach(d=>{const s=SEM.ses&&SEM.ses[d];if(s&&s.items&&s.items.length){plan+=loadOf(s.items).ua;hp=true;}});
  let real=null;try{if(typeof fisDays==="function"){if(!FIS&&typeof loadFis==="function")loadFis();let r=0,hr=false;fisDays(n).filter(x=>x.t!=="par").forEach(x=>{const t=fisDayTeam(x);if(t.ua!=null){r+=t.ua;hr=true;}});if(hr)real=r;}}catch(e){}
  return {plan:hp?plan:null,real};}

// ---------------------------------------------------------------- estado de cada principio (semanas desde la última vez)
let ptCache=null;
function ptMarks(){const C=PLN.cal;const M={};if(!C)return M;const get=n=>M[n]=M[n]||{pri:null,sec:null,ses:new Set()};
  const addS=(str,w)=>{const r=ptResolve(str);if(r)get(w).ses.add(r.p.id);};
  C.sessions.forEach(s=>{const w=weekOfDate(s.date);if(!w)return;s.items.forEach(it=>(it.ps||[]).forEach(p=>addS(p,w)));});
  Object.entries(SEM.ses||{}).forEach(([d,ap])=>{const w=weekOfDate(d);if(!w)return;(ap.items||[]).forEach(id=>{const x=EJ&&EJ.items&&EJ.items.find(e=>e.id===id);if(x)splitList(x.principio).forEach(p=>addS(p,w));});});
  C.weeks.forEach(W=>{const g=mcGet(W.n);const a=ptResolve(g.pri),b=ptResolve(g.sec);const m=get(W.n);if(a)m.pri=a.p.id;if(b)m.sec=b.p.id;});
  return M;}
function ptStatus(cur){if(ptCache&&ptCache.cur===cur&&Date.now()-ptCache.t<800)return ptCache.v;const M=ptMarks();
  const v=ptActive().map(p=>{const ws=Object.entries(M).filter(([w,m])=>+w<=cur&&(m.pri===p.id||m.sec===p.id||m.ses.has(p.id))).map(([w])=>+w);
    const last=ws.length?Math.max(...ws):0;const since=last?cur-last:null;const st=p.p===1&&(since==null||since>4)?"toca":(since==null||since>6)?"revisar":"ok";
    return {...p,last,since,count:ws.length,rec:ws.filter(w=>cur-w<4).length,st};});
  ptCache={cur,t:Date.now(),v};return v;}

// ---------------------------------------------------------------- recomendador: 3 opciones por bloque y la combinación que mejor encaja por cargas
const PT_SLOT=[["ini","Inicio","Activación con contenido"],["pri","Principal","La tensión del día con el principio"],["fin","Final","Partido o tarea competitiva"]];
function ptSlotOk(x,k,md,micro){const t=norm([x.tipo,x.formato].join(" "))+" | "+norm(x.nombre);const cf=lv(x.cf);if(/^test/.test(norm(x.tipo)))return false;
  if(k==="ini")return /rondo|activacion|rueda|circuito|juego de posicion|posesion|ludico/.test(t)&&!/orientada|abp/.test(t)&&cf<=4&&(x.total==null||x.total<=25);
  if(k==="pri")return !/activacion|ludico|abp/.test(t)||(micro==="rec"&&/ludico/.test(t))||((md==="MD-2"||md==="MD-1")&&/abp/.test(t));
  if(k==="fin")return /partido|ssg|ataque-defensa|finalizacion|oleadas|duelos|ludico|transicion|torneo/.test(t)||((md==="MD-2"||md==="MD-1")&&/abp/.test(t));
  return true;}
function ptLastUse(x,date){let best=null;(x.usos||[]).forEach(d=>{if(/^\d{4}-\d{2}-\d{2}$/.test(d)&&(!date||d<date)&&(!best||d>best))best=d;});
  Object.entries(SEM.ses||{}).forEach(([d,s])=>{if(s&&s.items&&s.items.includes(x.id)&&(!date||d<date)&&(!best||d>best))best=d;});return best;}
function ptCtx(n,md,d){const g=mcGet(n);if(!g)return null;const W=g.W;const wm=typeof wkMatch==="function"?wkMatch(n):null;
  const rival=wm&&wm.amistoso?wm.rival:/^J\d+$/.test(W.jor||"")&&!stcRetirado(W.rival)?W.rival.replace(/\s*\((Casa|Fuera)\)\s*$/i,""):"";
  return {n,md,d:d||"",g,micro:g.micro,pri:ptResolve(g.pri),sec:ptResolve(g.sec),sub:ptResolve(g.sub),foco:d?ptResolve(g.foco[d]):null,
    toca:ptStatus(n).filter(p=>p.st==="toca").map(p=>({p,s:"",key:p.n})),rival,np:typeof nHoy==="function"?nHoy():20};}
function ptScoreEx(x,c,k){let s=0;const why=[];const md=c.md;const tgt=c.foco||c.pri;
  if(tgt){const v=ptExScore(x,tgt);if(v){s+=v*1.4;why.push(c.foco?"Foco del día":"Principal");}}
  if(c.sec){const v=ptExScore(x,c.sec);if(v){s+=v*.7;why.push("Secundario");}}
  if(c.sub){const v=ptExScore(x,c.sub);if(v){s+=v*.8;why.push("A corregir");}}
  if(!why.length&&c.toca.length){const t=c.toca.find(r=>ptExScore(x,r)>=3);if(t){s+=1.2;why.push("Toca: "+t.p.n);}}
  if(x.md===md){s+=2.5;why.push("Para "+md);}
  const ten=MD_TEN[md]||"";if(ten&&norm(x.tension).includes(norm(ten).slice(0,5)))s+=1;
  if(k!=="ini"&&x.m2!=null){if(md==="MD-4"){if(x.m2<100){s+=1;why.push(x.m2+" m²/jug.");}else if(x.m2>150)s-=2.5;}
    if(md==="MD-5"||md==="MD-3"){if(x.m2>150){s+=1;why.push(x.m2+" m²/jug.");}else if(x.m2<70&&k==="fin")s-=1;}}
  const cf=lv(x.cf);if(md==="MD-2"){if(cf>=5)s-=6;else if(cf===4)s-=1.5;}if(md==="MD-1"&&cf>=4)s-=8;if(k==="ini"&&cf>=4)s-=1;
  const T=MC_T[c.micro];if(T){s+=T.d[ptNivel(x)]/25;if(c.micro==="rec"){if(/ludico|cohesion/.test(norm([x.tipo,x.principio].join(" ")))){s+=3;why.push("Recarga");}if(cf>=4)s-=1.5;}}
  if(c.rival&&x.rival&&stcNorm(x.rival).includes(stcNorm(c.rival).slice(0,6))){s+=2;why.push("Rival");}
  if((md==="MD-2"||md==="MD-1")&&k==="fin"&&/abp/i.test(x.tipo||""))s+=1.5;
  const f=fit(x,c.np);if(f.c==="err")return null;if(f.c==="warn")s-=.8;
  const lu=ptLastUse(x,c.d);const ago=lu?Math.round((Date.parse(c.d||entIso(new Date()))-Date.parse(lu))/864e5):null;
  if(ago!=null&&ago<7){s-=3;why.push(`Hecho hace ${ago} día${ago===1?"":"s"}`);}else if(ago!=null&&ago<14)s-=1;else if(ago==null)s+=.3;
  if(x.estado==="Revisar")s-=.3;if(!x.total)s-=.5;
  return {x,s,why};}
function ptCombo(xs,c){let adj=0;const L=loadOf(xs.map(x=>x.id));const o=LOAD_OBJ[c.md];
  if(L.min>95)adj-=(L.min-95)/4;else if(L.min<55)adj-=1.5;
  if(o&&!L.sin){if(L.ua>o[1]*1.1)adj-=2.5;else if(L.ua<o[0]*.9)adj-=1.5;else adj+=1;}
  if(xs.length===3&&xs.every(x=>lv(x.cf)>=4))adj-=3;
  const T=MC_T[c.micro];if(T){const v=[0,0,0,0];xs.forEach(x=>v[ptNivel(x)]+=x.total||15);const S=v.reduce((a,b)=>a+b,0)||1;adj-=v.reduce((a,q,i)=>a+Math.abs(q/S*100-T.d[i]),0)/60;}
  return {adj,L,o};}
function ptRec(c){if(!c||!EJ||!EJ.items)return null;const cand={};
  PT_SLOT.forEach(([k])=>{cand[k]=EJ.items.filter(x=>ptSlotOk(x,k,c.md,c.micro)).map(x=>ptScoreEx(x,c,k)).filter(Boolean).sort((a,b)=>b.s-a.s);});
  const used=new Set(),pick={};["pri","ini","fin"].forEach(k=>{pick[k]=cand[k].filter(o=>!used.has(o.x.id)).slice(0,3);pick[k].forEach(o=>used.add(o.x.id));});
  let best=null;const A=pick.ini.length?pick.ini:[null],B=pick.pri.length?pick.pri:[null],Cc=pick.fin.length?pick.fin:[null];
  A.forEach(a=>B.forEach(b=>Cc.forEach(z=>{const xs=[a,b,z].filter(Boolean);if(!xs.length)return;const ev=ptCombo(xs.map(o=>o.x),c);const sc=xs.reduce((t,o)=>t+o.s,0)+ev.adj;if(!best||sc>best.sc)best={sc,xs,ev};})));
  return {pick,best};}
function ptComboTxt(b,md){if(!b)return "";const L=b.ev.L,o=b.ev.o;return `${Math.round(L.min)}' con rutinas · ${L.ua} UA${o?` (objetivo ${md}: ${o[0]}-${o[1]})`:""} · física ${b.xs.map(q=>(q.x.cf||"?").toLowerCase()).join(" → ")}`;}

// la fecha del día de la semana n que corresponde a un MD (si hay entreno ese día)
function ptDayOf(n,md){const C=PLN.cal;const W=C&&C.weeks.find(w=>w.n===n);if(!W)return "";return trainDays(W).find(d=>(mdFor(n,mcDow(d))||{1:"MD-5",2:"MD-4",4:"MD-2"}[mcDow(d)])===md)||"";}
// bloque de recomendaciones del panel «Sesión»
function ptRecSessHtml(){if(!PLN.cal||!EJ||!EJ.items||!EJ.items.length)return "";let n=wkSel??todayWeek();if(sess.date){try{const w=weekOfDate(sess.date);if(w!=null)n=w;}catch(e){}}const md=sess.day;if(md==="Libre")return "";
  const d=sess.date||ptDayOf(n,md);const c=ptCtx(n,md,d);if(!c)return "";const R=ptRec(c);if(!R)return "";const bestIds=R.best?R.best.xs.map(o=>o.x.id):[];
  const tgt=c.foco||c.pri;const T=MC_T[c.micro];
  const li=o=>{const x=o.x;const inS=sess.items.includes(x.id);return `<li class="${bestIds.includes(x.id)?"best":""}"><button type="button" class="addbtn" data-prec-add="${esc(x.id)}" aria-pressed="${inS}" aria-label="${inS?"Quitar de":"Añadir a"} la sesión ${esc(x.id)}">${inS?"✓":"+"}</button>
    <span class="pr-t"><b>${esc(x.id)}</b> ${esc(x.nombre)}</span><span class="pr-m">${x.total?x.total+"' · ":""}${lvlBars(x.cf)}${o.why.slice(0,3).map(w=>`<i>${esc(w)}</i>`).join("")}</span></li>`;};
  return `<details class="prec"${sess.items.length<3?" open":""}><summary><span class="pr-h">Recomendados para ${d?esc(entFmt(d)):"el día"} · ${esc(md)}${MD_TEN[md]?` · ${esc(MD_TEN[md])}`:""}</span>
      <span class="pr-s">${mcChip(c.micro)} ${T?esc(T.n):""}${tgt?` · ${c.foco?"foco":"principal"}: ${esc(ptLabel(tgt.key))}`:" · sin principio elegido para la semana"}</span></summary>
    ${R.best?`<div class="prbest"><div><b>Combinación recomendada:</b> ${R.best.xs.map(o=>esc(o.x.id)).join(" → ")}<br><span class="muted">${esc(ptComboTxt(R.best,md))}</span></div><button type="button" class="btn primary" data-prec-use="${esc(bestIds.join("|"))}">Cargar en la sesión</button></div>`:""}
    <div class="prgrid">${PT_SLOT.map(([k,t,dd])=>`<div class="prslot"><h4>${t} <small>${dd}</small></h4>${R.pick[k].length?`<ol>${R.pick[k].map(li).join("")}</ol>`:`<p class="muted">Nada en la BBDD que encaje.</p>`}<button type="button" class="btn ghost" data-ia-open="${k}">Pedir uno nuevo a Claude</button></div>`).join("")}</div>
    <p class="pr-n muted">Se elige por el principio de la semana (o el foco del día), el MD, el espacio, el tipo de microciclo, los jugadores de hoy y lo que se ha hecho hace poco. La combinación además cuadra minutos, la carga del día y el reparto de tareas del microciclo.</p></details>`;}
// propuesta corta en cada día de la «Semana»: solo los ejercicios
function ptRecDayIds(n,md,d){if(!EJ||!EJ.items||!EJ.items.length||!md||/^MD\+|^MD$/.test(md))return [];const c=ptCtx(n,md,d);const R=c?ptRec(c):null;return R&&R.best?R.best.xs.map(o=>o.x.id):[];}
// propuesta corta en cada día de la «Semana»
function ptRecDayHtml(n,md,d){if(!EJ||!EJ.items||!EJ.items.length||!md||/^MD\+|^MD$/.test(md))return "";const c=ptCtx(n,md,d);const R=ptRec(c);if(!R||!R.best)return "";
  const ids=R.best.xs.map(o=>o.x.id);return `<div class="prday"><span><b>Propuesta:</b> ${ids.map(esc).join(" + ")} <small class="muted">· ${Math.round(R.best.ev.L.min)}' · ${R.best.ev.L.ua} UA</small></span><button type="button" class="btn" data-prec-use="${esc(ids.join("|"))}" data-prec-md="${esc(md)}">Preparar con esta propuesta</button></div>`;}

// compensación tras el partido (lo de los vídeos: cada uno según los minutos que jugó)
function mcCompHtml(n,d){if(typeof anaFixtures!=="function"||typeof ANA==="undefined"||!ANA||!d)return "";const lim=entDay(d,-4);
  const f=anaFixtures().filter(x=>x.fecha<d&&x.fecha>=lim).sort((a,b)=>a.fecha<b.fecha?1:-1)[0];if(!f)return "";const p=ANA.partidos[f.id];if(!p||!p.conv||!Object.values(p.conv).includes("T"))return "";
  const M=anaMinutes(p);const ms=(DATA&&DATA.source==="excel"?DATA.players:[]).filter(q=>q.dem!=="POR"&&(typeof avail!=="function"||avail(q))).map(q=>q.name);if(!ms.length)return "";
  const full=ms.filter(m=>(M[m]||0)>=60),poco=ms.filter(m=>(M[m]||0)<30);const nm=a=>a.map(m=>esc(shortName(m))).join(", ");
  return `<div class="mccomp"><b>Tras ${f.amistoso?"el amistoso":esc(f.j)} contra ${esc(f.rival)}:</b>${full.length?`<span><i class="cdot hi"></i>Jugaron 60' o más (${full.length}): menos series hoy. ${nm(full)}.</span>`:""}${poco.length?`<span><i class="cdot lo"></i>Menos de 30' o no jugaron (${poco.length}): compensan, una serie más o velocidad al final. ${nm(poco)}.</span>`:""}</div>`;}

// ---------------------------------------------------------------- TEMPORADA: mapa, carga, editor de la semana y lista
function renderTemporada(){const box=$("#temporada");if(!box)return;const C=PLN.cal;
  if(!C){box.innerHTML=`<p class="note">Carga el calendario de la temporada para ver la planificación.</p>`;return;}
  const cur=todayWeek();if(tpSel==null||!C.weeks.some(w=>w.n===tpSel))tpSel=wkSel??cur;const G=C.weeks.map(w=>mcGet(w.n));const NW=G.length;const marks=ptMarks();
  // mesociclos en bloques seguidos
  const groups=[];G.forEach(g=>{const l=groups[groups.length-1];if(l&&l.k===g.meso)l.w.push(g);else groups.push({k:g.meso,w:[g]});});
  const fx=typeof anaFixtures==="function"?anaFixtures():[];
  const resOf=g=>{const f=fx.find(x=>x.n===g.n&&!x.amistoso);const r=f&&typeof anaRes==="function"?anaRes(f):null;if(r){const o=anaOut(r);return `<span class="tpres ${o}" title="${esc(g.W.jor)} · ${r.gf}-${r.gc}">${{G:"V",E:"E",P:"D"}[o]}</span>`;}
    if(/^J\d+$/.test(g.W.jor||"")&&stcRetirado(g.W.rival))return `<span class="tpres z" title="Descanso">–</span>`;
    if(/^J\d+$/.test(g.W.jor||""))return `<span class="tpres j" title="${esc(g.W.jor)} · ${esc(g.W.rival)}">${esc(g.W.jor.slice(1))}</span>`;
    return typeof wkAmistosos==="function"&&wkAmistosos(g.n).length?`<span class="tpres am" title="Amistoso">A</span>`:"";};
  const L=G.map(g=>({o:mcObj(g.n),...mcLoad(g.n)}));const mx=Math.max(400,...L.flatMap(l=>[l.o?l.o[1]:0,l.plan||0,l.real||0]))*1.05;
  const ldCell=(l,g)=>{const H=40,y=v=>H-Math.max(0,v)/mx*H;const tip=`S${g.n}: objetivo ${l.o?l.o[0]+"-"+l.o[1]+" UA":"sin entrenos"}${l.plan!=null?` · planificada ${l.plan}`:""}${l.real!=null?` · real ${l.real}`:""}`;
    return `<svg viewBox="0 0 22 ${H}" class="tpld" role="img" aria-label="${esc(tip)}"><title>${esc(tip)}</title>${l.o?`<rect x="1" y="${y((l.o[0]+l.o[1])/2).toFixed(1)}" width="20" height="${(H-y((l.o[0]+l.o[1])/2)).toFixed(1)}" rx="2" class="band"/>`:""}${l.plan!=null?`<rect x="3" y="${y(l.plan).toFixed(1)}" width="7" height="${(H-y(l.plan)).toFixed(1)}" rx="1.5" class="plan"/>`:""}${l.real!=null?`<rect x="12" y="${y(l.real).toFixed(1)}" width="7" height="${(H-y(l.real)).toFixed(1)}" rx="1.5" class="real"/>`:""}</svg>`;};
  const cc=g=>`tpc${g.n===cur?" tpcur":""}${g.n===tpSel?" tpsel":""}`;
  const rows=[];
  rows.push(`<span class="tpl tph">Semana</span>${G.map(g=>`<button type="button" class="${cc(g)} tpn" data-tpw="${g.n}" aria-pressed="${g.n===tpSel}" aria-label="Semana ${g.n}, ${esc(g.W.rango)}">${g.n}</button>`).join("")}`);
  rows.push(`<span class="tpl">Mesociclo</span>${groups.map(gr=>{const I=mcMesoInfo(gr.k);return `<span class="tpmeso" style="grid-column:span ${gr.w.length};background:${I.col}" title="${esc(I.n)}: ${gr.w.length} semanas${I.carga?" · carga "+esc(I.carga):""}">${esc(gr.w.length>=3?I.n:"")}</span>`;}).join("")}`);
  rows.push(`<span class="tpl">Microciclo</span>${G.map(g=>`<span class="${cc(g)}" data-tpw="${g.n}">${mcChip(g.micro)}</span>`).join("")}`);
  rows.push(`<span class="tpl">Partido</span>${G.map(g=>`<span class="${cc(g)}" data-tpw="${g.n}">${resOf(g)}</span>`).join("")}`);
  rows.push(`<span class="tpl">Carga de los entrenos</span>${G.map((g,i)=>`<span class="${cc(g)} tpldc" data-tpw="${g.n}">${ldCell(L[i],g)}</span>`).join("")}`);
  PT_MOM.forEach(([m,mn])=>{const ps=ptActive().filter(p=>p.mom===m);if(!ps.length)return;rows.push(`<span class="tpgrp">${esc(m)} · ${esc(mn)}</span>`);
    ps.forEach(p=>{rows.push(`<span class="tpl tpp" title="Prioridad ${p.p}">${p.p>=1&&p.p<=3?`<b class="pp p${p.p}">P${p.p}</b> `:""}${esc(p.n)}</span>${G.map(g=>{const k=marks[g.n]||{};const v=k.pri===p.id?`<i class="mk pri" title="Principal"></i>`:k.sec===p.id?`<i class="mk sec" title="Secundario"></i>`:k.ses&&k.ses.has(p.id)?`<i class="mk ses" title="Trabajado en sesiones"></i>`:"";return `<span class="${cc(g)}" data-tpw="${g.n}">${v}</span>`;}).join("")}`);});});
  box.innerHTML=`<div class="wkhead"><div><h2>Temporada 2026/27</h2><div class="muted" style="font-size:12.5px">${NW} semanas · pulsa una semana para editarla</div></div></div>
    <div class="tpwrap" id="tpWrap"><div class="tpmap" style="--nw:${NW}" role="grid" aria-label="Mapa de la temporada por semanas">${rows.join("")}</div></div>
    <div class="tpleg"><span><i class="mk pri"></i>Principal</span><span><i class="mk sec"></i>Secundario</span><span><i class="mk ses"></i>Trabajado en sesiones</span>
      <span class="fsleg"><span class="band">Carga objetivo</span><span class="plan">Planificada</span><span class="real">Real (RPE)</span></span>
      <span><span class="tpres G">V</span>Victoria</span><span><span class="tpres E">E</span>Empate</span><span><span class="tpres P">D</span>Derrota</span>${MC_ORD.map(k=>`<span>${mcChip(k)} ${esc(MC_T[k].n)}</span>`).join("")}</div>
    <div id="tpEd">${tpEditorHtml(tpSel)}</div>
    <details class="tplist"><summary>Semanas por mesociclo</summary>${groups.map(gr=>{const I=mcMesoInfo(gr.k);return `<section class="tmeso"><header><h3>${esc(I.n)}</h3>${I.obj?`<p>${esc(I.obj)}${I.carga?` · <b>carga ${esc(I.carga)}</b>`:""}</p>`:""}</header>
      <div class="tweeks">${gr.w.map(g=>`<button type="button" class="tw${g.n===cur?" cur":""}" data-tpw="${g.n}"><span class="twn">S${g.n} <small>${esc(g.W.rango)}</small> ${mcChip(g.micro)}</span><span class="twr">${/^J\d+$/.test(g.W.jor||"")?(stcRetirado(g.W.rival)?"Descanso":`${stcCrest(g.W.rival)}${esc(g.W.jor)} · ${esc(g.W.rival.replace(/-.*$|\s*\((Casa|Fuera)\)\s*$/i,""))}`):esc(g.W.rival||I.n)}</span>${g.pri?`<span class="twp">${esc(ptLabel(g.pri))}</span>`:""}</button>`).join("")}</div></section>`;}).join("")}</details>`;
  const wr=$("#tpWrap"),cw=wr&&wr.querySelector(".tpn.tpsel");if(wr&&cw)wr.scrollLeft=Math.max(0,cw.offsetLeft-wr.clientWidth/2);}
function tpEditorHtml(n){const g=mcGet(n);if(!g)return "";const W=g.W;const T=MC_T[g.micro];const I=mcMesoInfo(g.meso);const days=trainDays(W);const o=mcObj(n);
  const cap=v=>v?`<small class="tpcap">${esc(ptLabel(v))}</small>`:"";const sel=(k,inner,lab,extra,c)=>`<label class="f">${lab}<select data-mc="${k}"${extra||""}>${inner}</select>${c||""}</label>`;
  const riv=/^J\d+$/.test(W.jor||"")?(stcRetirado(W.rival)?`${esc(W.jor)} · descanso (rival retirado)`:`${stcCrest(W.rival)}${esc(W.jor)} · ${esc(W.rival)}`):esc(W.rival||I.n);
  return `<section class="tped" aria-label="Editar la semana ${n}"><div class="tped-h"><div><div class="kicker">Semana ${n} · ${esc(W.rango)}</div><h3>${riv}</h3>
      <div class="muted" style="font-size:12.5px">${esc(I.n)}${I.carga?` · carga ${esc(I.carga)}`:""}${o?` · objetivo de los entrenos ${o[0]}-${o[1]} UA`:""}${g.ed?` · <b>editada en la app</b>`:" · como en el Excel"}</div></div>
    <div class="dibacts"><button type="button" class="btn" data-tpprev aria-label="Semana anterior">◀</button><button type="button" class="btn" data-tpnext aria-label="Semana siguiente">▶</button><button type="button" class="btn primary" data-tp-open="${n}">Abrir la semana</button>${g.ed?`<button type="button" class="btn" data-tp-reset="${n}">Volver a lo del Excel</button>`:""}</div></div>
    <div class="tpedgrid">
      ${sel("meso",mcMesoKeys().map(k=>`<option value="${esc(k)}"${k===g.meso?" selected":""}>${esc(mcMesoInfo(k).n)}</option>`).join(""),"Mesociclo")}
      ${sel("micro",`<option value=""${g.microAuto?" selected":""}>Automático (${esc(MC_T[mcMicroDef(n,W,g.meso,g.imp)].n)})</option>`+MC_ORD.map(k=>`<option value="${k}"${!g.microAuto&&k===g.micro?" selected":""}>${esc(MC_T[k].n)}</option>`).join(""),"Tipo de microciclo")}
      ${sel("imp",[["","—"],["A","A · partido clave o rival directo"],["B","B · normal"],["C","C · asequible"]].map(([v,t])=>`<option value="${v}"${v===g.imp?" selected":""}>${t}</option>`).join(""),"Importancia del partido")}
      ${sel("pri",ptOptions(g.pri,{blank:"— sin principal"}),"Principio principal","",cap(g.pri))}
      ${sel("sec",ptOptions(g.sec,{blank:"— sin secundario"}),"Secundario","",cap(g.sec))}
      ${sel("sub",ptOptions(g.sub,{blank:"— ninguno"}),"Subprincipio a corregir (uno)","",cap(g.sub))}
    </div>
    ${T?`<div class="tpmc">${mcChip(g.micro,{big:true})}<span>${esc(T.txt)}</span>${mcDist(T.d)}</div>`:""}
    ${days.length?`<div class="tpdays">${days.map(d=>{const md=mdFor(n,mcDow(d))||"";return `<label class="f"><span>${esc(entFmt(d))}${md?` · ${esc(md)}${MD_TEN[md]?` · ${esc(MD_TEN[md])}`:""}`:""}</span><select data-mc="foco" data-d="${d}">${ptOptions(g.foco[d],{blank:"Foco: el principal de la semana"})}</select>${cap(g.foco[d])}</label>`;}).join("")}</div>`:`<p class="muted" style="margin:0;font-size:13px">Semana sin entrenos.</p>`}
    <label class="f">Notas de la planificación<textarea class="txtin" data-mc="notas" rows="2" placeholder="Por qué este principio, qué pasó el domingo, qué toca corregir…">${esc(g.notas||"")}</textarea></label></section>`;}

const mcRuns=ws=>{const r=[];ws.forEach(w=>{const l=r[r.length-1];if(l&&w===l[1]+1)l[1]=w;else r.push([w,w]);});return r.map(([a,b])=>a===b?`S${a}`:`S${a}–S${b}`).join(", ");};
// ---------------------------------------------------------------- MODELO: catálogo de principios, biblioteca, mesociclos y microciclos
function renderModelo(){const box=$("#modelo");if(!box)return;const all=ptAll();const modelo=MAC.modelo!=null?MAC.modelo:(PLN.plan&&PLN.plan.modelo)||"";
  const cur=PLN.cal?todayWeek():null;const st=cur?Object.fromEntries(ptStatus(cur).map(p=>[p.id,p])):{};
  const row=p=>{const s=st[p.id];return `<div class="ptrow${p.on?"":" off"}"><label class="chk"><input type="checkbox" data-pt-on="${p.id}"${p.on?" checked":""}> <span class="ptn">${p.custom?`<input class="txtin" data-pt-name="${p.id}" value="${esc(p.n)}" aria-label="Nombre del principio">`:esc(p.n)}</span></label>
      <select data-pt-p="${p.id}" aria-label="Prioridad de ${esc(p.n)}">${[1,2,3].map(v=>`<option value="${v}"${p.p===v?" selected":""}>Prioridad ${v}</option>`).join("")}</select>
      ${s?`<span class="ptst ${s.st}">${s.since==null?"nunca":s.since===0?"esta semana":`hace ${s.since} sem.`}</span>`:"<span></span>"}
      <div class="ptsubs">${p.subs.map((x,i)=>`<span class="ptsub" title="${esc(x.c||"")}">${esc(x.n)}<button type="button" data-pt-subdel="${p.id}|${i}" aria-label="Quitar ${esc(x.n)}">×</button></span>`).join("")}<input class="txtin ptsubin" data-pt-subadd="${p.id}" placeholder="+ subprincipio" aria-label="Añadir subprincipio a ${esc(p.n)}"></div>
      ${p.custom||p.lib?`<button type="button" class="btn ghost" data-pt-del="${p.id}">${p.custom?"Borrar":"Devolver a la biblioteca"}</button>`:""}</div>`;};
  const act=all.filter(p=>!p.lib||p.on);const lib=all.filter(p=>p.lib&&!p.on);
  box.innerHTML=`<div class="wkhead"><div><h2>Modelo de juego</h2><div class="muted" style="font-size:12.5px">El catálogo de principios manda en toda la app: desplegables de la temporada, recomendaciones y propuestas de la IA.</div></div></div>
    <label class="f">Modelo vigente (resumen)<textarea class="txtin" data-mo="modelo" rows="3">${esc(modelo)}</textarea></label>
    <section class="ptcat"><h3>Principios de nuestro modelo</h3>${PT_MOM.map(([m,mn])=>{const ps=act.filter(p=>p.mom===m);return `<div class="ptmom"><h4>${esc(m)} · ${esc(mn)}</h4>${ps.map(row).join("")||`<p class="muted">Ninguno.</p>`}</div>`;}).join("")}
      <div class="ptnew"><select id="ptNewMom" aria-label="Momento del nuevo principio">${PT_MOM.map(([m,mn])=>`<option value="${m}">${m} · ${esc(mn)}</option>`).join("")}</select><input class="txtin" id="ptNewName" placeholder="Nuevo principio" aria-label="Nombre del nuevo principio"><button type="button" class="btn" data-pt-new>Añadir</button></div></section>
    <details class="ptlib"${lib.length?"":" hidden"}><summary>Biblioteca de principios de otros modelos (${lib.length})</summary><p class="muted">Si cambia el modelo, actívalos: entran en los desplegables y en las recomendaciones.</p>
      ${PT_MOM.map(([m,mn])=>{const ps=lib.filter(p=>p.mom===m);return ps.length?`<div class="ptmom"><h4>${esc(m)} · ${esc(mn)}</h4>${ps.map(p=>`<div class="ptlibrow"><div><b>${esc(p.n)}</b> <span class="muted">· ${esc(p.cuando||"")}</span><div class="ptsubs">${p.subs.map(x=>`<span class="ptsub">${esc(x.n)}</span>`).join("")}</div></div><button type="button" class="btn" data-pt-on-lib="${p.id}">Añadir al modelo</button></div>`).join("")}</div>`:"";}).join("")}</details>
    <section class="ptcat"><h3>Mesociclos</h3><div class="metbl">${mcMesoKeys().map(k=>{const I=mcMesoInfo(k);const ws=PLN.cal?PLN.cal.weeks.filter(w=>mcMesoOfWeek(w)===k).map(w=>w.n):[];
      return `<div class="merow"><span class="mecol" style="background:${I.col}"></span><input class="txtin" data-me="${esc(k)}|n" value="${esc(I.n)}" aria-label="Nombre del mesociclo"><span class="muted mews">${ws.length?`${mcRuns(ws)} · ${ws.length} sem.`:"sin semanas"}</span>
        <select data-me="${esc(k)}|carga" aria-label="Carga del mesociclo">${MESO_CARGAS.map(c=>`<option${norm(c)===norm(I.carga)?" selected":""}>${c}</option>`).join("")}</select>
        <input class="txtin meobj" data-me="${esc(k)}|obj" value="${esc(I.obj||"")}" placeholder="Objetivo" aria-label="Objetivo del mesociclo"></div>`;}).join("")}</div>
      <div class="ptnew"><input class="txtin" id="meNew" placeholder="Nuevo mesociclo (luego asígnalo a sus semanas en la temporada)" aria-label="Nombre del nuevo mesociclo"><button type="button" class="btn" data-me-new>Crear</button></div></section>
    <section class="ptcat"><h3>Tipos de microciclo</h3><p class="muted" style="margin:0 0 8px">Reparto de tiempo por nivel de tarea: <b>general</b> (sin balón o fuera del fútbol), <b>dirigida</b> (circuitos, ruedas, activación), <b>especial</b> (rondos, posesiones, reducidos, oleadas, ABP) y <b>competitiva</b> (partidos condicionados).</p>
      <div class="mctypes">${MC_ORD.map(k=>{const T=MC_T[k];return `<div class="mctype">${mcChip(k,{big:true})}<p>${esc(T.txt)}</p>${mcDist(T.d)}<small class="muted">Carga ×${T.f}</small></div>`;}).join("")}</div></section>
    <section class="ptcat"><h3>Referencia del morfociclo (martes, miércoles, viernes con partido el domingo)</h3><div class="mfref">
      <div><b>Martes · MD-5 · duración</b><p>Espacio grande (+150 m²/jug.), series de 6-10'. Es MD+2: 48 h tras el partido. Los que jugaron 60' o más, menos series; los que no jugaron, compensan (una serie más o velocidad al final). Carga cognitiva alta: es el día del contenido táctico grande.</p></div>
      <div><b>Miércoles · MD-4 · tensión</b><p>Espacio reducido (menos de 100 m²/jug.), duelos, aceleraciones y frenadas; series de 2-6' con pausa amplia. Pliometría de ciclo largo y 10' de prevención (nórdicos, Copenhague) en la rutina inicial. Carga cognitiva baja.</p></div>
      <div><b>Viernes · MD-2 · velocidad</b><p>Esfuerzos de 5-15" a tope con pausa de 1:4 o más; pliometría de ciclo corto; plan del rival y ABP. Todo en forma de competición (equipos, puntos). Poco volumen.</p></div>
      <div><b>Si se juega el sábado</b><p>Cada día se adelanta uno: martes MD-4, miércoles MD-3, viernes MD-1 (activación, 50-55', sin duelos reales ni esprints de más de 10 m).</p></div></div></section>`;}

// ---------------------------------------------------------------- eventos
function tpRefocus(sel){setTimeout(()=>{const e=document.querySelector(sel);if(e)e.focus();},0);}
(()=>{const tp=$("#temporada");if(tp){
    tp.addEventListener("click",e=>{const w=e.target.closest("[data-tpw]");if(w){tpSel=+w.dataset.tpw;renderTemporada();const ed=$("#tpEd");if(ed&&w.closest(".tplist"))ed.scrollIntoView({behavior:"smooth",block:"start"});tpRefocus(`.tpn[data-tpw="${tpSel}"]`);return;}
      if(e.target.closest("[data-tpprev],[data-tpnext]")){const C=PLN.cal;const nx=e.target.closest("[data-tpnext]")?1:-1;const ns=Math.min(C.weeks[C.weeks.length-1].n,Math.max(C.weeks[0].n,tpSel+nx));tpSel=ns;renderTemporada();tpRefocus(nx>0?"[data-tpnext]":"[data-tpprev]");return;}
      const op=e.target.closest("[data-tp-open]");if(op){wkSel=+op.dataset.tpOpen;savePl();ejSub="semana";ejWin=null;if(typeof hmSecbar==="function")hmSecbar();renderEj();window.scrollTo({top:0});return;}
      const rs=e.target.closest("[data-tp-reset]");if(rs){delete MAC.sem[+rs.dataset.tpReset];saveMac();ptCache=null;renderTemporada();return;}
      const go=e.target.closest("[data-esub-go]");if(go){ejSub=go.dataset.esubGo;if(typeof hmSecbar==="function")hmSecbar();ejApplySub();window.scrollTo({top:0});}});
    tp.addEventListener("change",e=>{const t=e.target;const k=t.dataset&&t.dataset.mc;if(!k)return;const n=tpSel;
      if(k==="foco"){const g=mcGet(n);const f={...g.foco};if(t.value)f[t.dataset.d]=t.value;else delete f[t.dataset.d];mcSet(n,"foco",Object.keys(f).length?f:undefined);}
      else if(k==="micro"||k==="imp"||k==="sub")mcSet(n,k,t.value||undefined);
      else if(k==="notas"){const W=PLN.cal.weeks.find(w=>w.n===n);mcSet(n,"notas",t.value.trim()===(W.notas||"")?undefined:t.value.trim());}
      else{const W=PLN.cal.weeks.find(w=>w.n===n);mcSet(n,k,t.value===(W[k]||"")?undefined:t.value);}
      renderTemporada();tpRefocus(`[data-mc="${k}"]${t.dataset.d?`[data-d="${t.dataset.d}"]`:""}`);});}
  const mo=$("#modelo");if(mo){const P=id=>ptAll().find(p=>p.id===id);const done=(sel)=>{saveMac();ptCache=null;renderModelo();if(sel)tpRefocus(sel);};
    mo.addEventListener("click",e=>{const t=e.target;
      const go=t.closest("[data-esub-go]");if(go){ejSub=go.dataset.esubGo;if(typeof hmSecbar==="function")hmSecbar();ejApplySub();window.scrollTo({top:0});return;}
      const sd=t.closest("[data-pt-subdel]");if(sd){const [id,i]=sd.dataset.ptSubdel.split("|");const p=P(id);if(p){p.subs.splice(+i,1);done();}return;}
      const lb=t.closest("[data-pt-on-lib]");if(lb){const p=P(lb.dataset.ptOnLib);if(p){p.on=true;done();}return;}
      const dl=t.closest("[data-pt-del]");if(dl){const p=P(dl.dataset.ptDel);if(!p)return;if(p.custom)MAC.prin=ptAll().filter(q=>q!==p);else p.on=false;done();return;}
      if(t.closest("[data-pt-new]")){const nm=($("#ptNewName").value||"").trim();if(!nm)return;if(ptByName(nm)){const p=ptByName(nm);p.on=true;done();return;}
        ptAll().push({id:"c"+Date.now().toString(36),mom:$("#ptNewMom").value,n:nm,p:2,on:true,custom:true,subs:[]});done("#ptNewName");return;}
      if(t.closest("[data-me-new]")){const nm=($("#meNew").value||"").trim();if(!nm)return;const k="m"+Date.now().toString(36);const cols=["#0f766e","#9333ea","#be123c","#a16207","#1d4ed8"];
        MAC.meso[k]={n:nm,custom:true,col:cols[Object.keys(MAC.meso).length%cols.length]};done("#meNew");}});
    mo.addEventListener("change",e=>{const t=e.target,d=t.dataset||{};
      if(d.ptOn){const p=P(d.ptOn);if(p){p.on=t.checked;done(`[data-pt-on="${d.ptOn}"]`);}return;}
      if(d.ptP){const p=P(d.ptP);if(p){p.p=+t.value;done(`[data-pt-p="${d.ptP}"]`);}return;}
      if(d.ptName){const p=P(d.ptName);const v=t.value.trim();if(p&&v){p.n=v;done();}return;}
      if(d.ptSubadd){const p=P(d.ptSubadd);const v=t.value.trim();if(p&&v&&!p.subs.some(x=>norm(x.n)===norm(v))){p.subs.push({n:v,c:""});done(`[data-pt-subadd="${d.ptSubadd}"]`);}return;}
      if(d.me){const [k,f]=d.me.split("|");const o=MAC.meso[k]=MAC.meso[k]||{};const v=t.value.trim();if(v)o[f]=v;else delete o[f];if(!Object.keys(o).length)delete MAC.meso[k];done();return;}
      if(d.mo==="modelo"){MAC.modelo=t.value;saveMac();}});}
  // recomendaciones (panel «Sesión» y días de la «Semana»)
  const onRec=e=>{const a=e.target.closest("[data-prec-add]");if(a){toggleSess(a.dataset.precAdd);return true;}
    const u=e.target.closest("[data-prec-use]");if(u){const ids=u.dataset.precUse.split("|").filter(id=>EJ.items.some(x=>x.id===id));if(u.dataset.precMd)sess.day=u.dataset.precMd;sess.items=ids;saveEj();renderEj();
      const s=$("#sess");if(s&&u.dataset.precMd)s.scrollIntoView({behavior:"smooth",block:"start"});return true;}
    const ed=e.target.closest("[data-tp-edit]");if(ed){tpSel=+ed.dataset.tpEdit;ejSub="temporada";ejWin=null;if(typeof hmSecbar==="function")hmSecbar();ejApplySub();setTimeout(()=>{const x=$("#tpEd");if(x)x.scrollIntoView({block:"start"});},0);return true;}
    return false;};
  const ss=$("#sess");if(ss)ss.addEventListener("click",onRec);const wk=$("#wk");if(wk)wk.addEventListener("click",onRec);
})();
loadMac();
