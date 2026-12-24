// ================================================================ IA: Claude propone ejercicios nuevos con el contexto de la semana
// La clave de la API se guarda solo en este dispositivo: stcIA.v1 no empieza por «pizarra», así que no se sube a la nube ni va en las copias.
// Los ejercicios que se guardan desde aquí (pizarraEjApp.v1) sí se comparten con el cuerpo técnico y se suman a la BBDD del Excel.
const LSIA="stcIA.v1",LSEX="pizarraEjApp.v1";
const IA_MODELS=[["claude-sonnet-5-5","Sonnet 5.5 · equilibrado (unos 4 céntimos por propuesta)"],["claude-opus-5-5","Opus 5.5 · el más fino (unos 8 céntimos)"],["claude-haiku-4-5-20251001","Haiku 4.5 · rápido y barato (unos 2 céntimos)"]];
const IA_TIPOS=["Rondo","Juego de Posición","Posesión","Posesión Orientada","Ataque-Defensa","Oleadas","Duelos","Circuito Técnico-Táctico","Finalización","Trabajo de Transiciones","Partido Condicionado","SSG (Small-Sided Game)","Ejercicio Integrado","Activación","Lúdico / Desconexión","ABP Ofensivas","ABP Defensivas"];
let IAS={key:"",model:IA_MODELS[0][0]},EJX={items:[]},IA=null;
function loadIa(){try{const s=JSON.parse(localStorage.getItem(LSIA)||"null");if(s&&typeof s==="object")IAS={...IAS,...s};}catch(e){}}
const saveIa=()=>{try{localStorage.setItem(LSIA,JSON.stringify(IAS));}catch(e){}};
function loadEjx(){try{const s=JSON.parse(localStorage.getItem(LSEX)||"null");EJX=s&&Array.isArray(s.items)?s:{items:[]};}catch(e){EJX={items:[]};}}
const saveEjx=()=>{try{localStorage.setItem(LSEX,JSON.stringify(EJX));}catch(e){}};
// los de la app se suman a la BBDD; si el Excel ya trae uno con el mismo nombre (ya lo pegaste), manda el del Excel y el de la app se retira
// (24-dic) dos ejercicios fijos para poder apuntar esos días en la sesión (y sus ausencias): los tests físicos y el partido lúdico.
// No están en el Excel ni se recomiendan; se añaden a la sesión con el «+» como cualquier otro.
const EJ_FIJOS=[
 {id:"TF01",nombre:"Tests físicos",estado:"Completa",tipo:"Test físico",escala:"Individual",formato:"Por estaciones",md:"",momento:"",principio:"",total:50,cf:"Media-Alta",cc:"Baja",ce:"Media",
  desc:"Batería de la toma: 10 y 30 m, agilidad T, salto horizontal, Demi-Cooper 6′ y abdominales 60″. Se apuntan en Físico › Tests › «Pasar un test».",obj:"Medir la condición física y compararla con la toma anterior.",normas:"",puntos:"",material:"Conos, cinta métrica, cronómetro (el de la app)",ticket:""},
 {id:"PL01",nombre:"Partido lúdico (con los que haya)",estado:"Completa",tipo:"Lúdico / Desconexión",escala:"Colectiva",formato:"Continuo",md:"",momento:"",principio:"",total:20,cf:"Media",cc:"Media",ce:"Baja",
  desc:"Partido normal con los que haya, sin condiciones: equipos equilibrados, reglas de partido y a jugar.",obj:"Disfrutar y soltar, sobre todo después de una sesión exigente o de tests.",normas:"Sin condiciones.",puntos:"",material:"Petos, balones, 2 porterías",ticket:""}];
function ejxMerge(){if(!EJ||!EJ.items)return;EJ.items=EJ.items.filter(x=>!x.app);const byName=new Map(EJ.items.map(x=>[norm(x.nombre),x.id]));
  if(EJ.source==="excel"){const gone=EJX.items.filter(x=>byName.has(norm(x.nombre)));
    if(gone.length){ejxRemap(new Map(gone.map(x=>[x.id,byName.get(norm(x.nombre))])));EJX.items=EJX.items.filter(x=>!byName.has(norm(x.nombre)));saveEjx();}}
  EJX.items.forEach(x=>{if(!EJ.items.some(y=>y.id===x.id))EJ.items.push({...x,app:true,usos:x.usos||[]});});
  EJ_FIJOS.forEach(x=>{if(!EJ.items.some(y=>y.id===x.id))EJ.items.push({...x,app:true,fijo:true,usos:[]});});}
function ejxReload(){loadEjx();ejxMerge();}
// el ejercicio de la app que el Excel ya trae (mismo nombre) se retira: sus sesiones, borradores y dibujo pasan al ID del Excel (17-dic)
function ejxRemap(M){if(!M||!M.size)return;const sw=a=>Array.isArray(a)?a.map(i=>M.get(i)||i):a;let cs=false,cd=false;
  if(typeof SEM!=="undefined"&&SEM&&SEM.ses)Object.values(SEM.ses).forEach(x=>{if(x&&Array.isArray(x.items)&&x.items.some(i=>M.has(i))){x.items=sw(x.items);cs=true;}});
  if(typeof sess!=="undefined"&&sess){if(Array.isArray(sess.items))sess.items=sw(sess.items);Object.values(sess.drafts||{}).forEach(d=>{if(d&&Array.isArray(d.items))d.items=sw(d.items);});}
  if(typeof DIB!=="undefined"&&DIB)M.forEach((to,from)=>{if(DIB[from]){if(!DIB[to])DIB[to]=DIB[from];delete DIB[from];cd=true;}});
  if(typeof ejSel!=="undefined"&&M.has(ejSel))ejSel=M.get(ejSel);
  if(cs&&typeof saveSem==="function")saveSem();if(cd&&typeof saveDib==="function")saveDib();}
function ejxNextId(){const ids=new Set((EJ&&EJ.items||[]).map(x=>x.id).concat(EJX.items.map(x=>x.id)));let i=1;while(ids.has("IA"+String(i).padStart(3,"0")))i++;return "IA"+String(i).padStart(3,"0");}
function ejxAdd(x){const it={...x,id:ejxNextId(),estado:"Revisar",fuente:"IA · Claude",fecha:entIso(new Date()),tags:["ia",x.tags].filter(Boolean).join("; "),usos:[]};delete it.app;
  EJX.items.push(it);saveEjx();ejxMerge();saveEj();return it.id;}

// ---------------------------------------------------------------- contexto y petición
function iaScout(n){const C=PLN.cal;const W=C&&C.weeks.find(w=>w.n===n);if(!W||!/^J\d+$/.test(W.jor||"")||stcRetirado(W.rival))return null;const rx=new RegExp("^"+W.jor+"(?!\\d)");return (C.scout||[]).find(o=>rx.test(o.ida)||rx.test(o.vuelta))||null;}
function iaPlayers(){const tot0=typeof nHoy==="function"?nHoy():20;if(!DATA||DATA.source!=="excel")return {f:Math.max(4,tot0-2),g:2};
  const P=DATA.players.filter(p=>typeof avail!=="function"||avail(p));const g=P.filter(p=>p.dem==="POR").length;const tot=filt&&filt.n?filt.n:P.length;return {f:Math.max(0,tot-g),g};}
function iaOpen(slot){const n=PLN.cal?(wkSel??todayWeek()):null;const md=sess.day&&sess.day!=="Libre"?sess.day:"MD-4";const d=n!=null?ptDayOf(n,md):"";const g=n!=null?mcGet(n):null;const pl=iaPlayers();
  const prin=g?((d&&g.foco[d])||g.pri||""):"";const r=prin?ptResolve(prin):null;const old=IA||{};
  IA={slot:slot||"pri",n,md,d,prin:r?r.key:prin,f:pl.f,g:pl.g,extra:old.extra||"",busy:false,err:"",out:old.out||[],raw:old.raw||"",saved:old.saved||{}};iaPaint();}
const IA_REF={"MD-5":"duración: espacio grande (más de ~150 m² por jugador), series de 6-10' a intensidad media-alta; es 48 h después del partido",
 "MD-4":"tensión: espacio reducido (menos de ~100 m² por jugador), duelos, aceleraciones, frenadas y cambios de dirección; series de 2-6' con pausa amplia",
 "MD-3":"duración: espacio grande y volumen","MD-2":"velocidad: esfuerzos de 5-15\" a máxima intensidad con recuperación completa (pausa 1:4 o más), poco volumen, nada de carga física alta, en forma de competición",
 "MD-1":"activación: sesión de 50-55', sin duelos reales ni esprints de más de 10 m"};
function iaSummary(){const S=IA;const sl=PT_SLOT.find(s=>s[0]===S.slot)||PT_SLOT[1];const g=S.n!=null?mcGet(S.n):null;const T=g&&MC_T[g.micro];
  return `Pedirá 3 ejercicios para el bloque ${sl[1].toLowerCase()} de ${S.d?entFmt(S.d)+" · ":""}${S.md}${MD_TEN[S.md]?` (${MD_TEN[S.md]})`:""}${T?`, microciclo de ${T.n.toLowerCase()}`:""}, con ${S.f} de campo y ${S.g} porteros${S.prin?`, sobre «${ptLabel(S.prin)}»`:""}. Lleva el modelo, los principios del catálogo, el rival y tus normas, y la lista de la BBDD para que no repita.`;}
function iaPrompt(){const S=IA;const g=S.n!=null?mcGet(S.n):null;const T=g&&MC_T[g.micro];const r=S.prin?ptResolve(S.prin):null;const sc=S.n!=null?iaScout(S.n):null;
  const sl=PT_SLOT.find(s=>s[0]===S.slot)||PT_SLOT[1];const ten=MD_TEN[S.md]||"";const model=(MAC.modelo!=null?MAC.modelo:(PLN.plan&&PLN.plan.modelo))||"";
  const cat=ptActive().map(p=>`- ${p.mom} · ${p.n}: ${p.subs.map(s=>s.n).join("; ")}`).join("\n");
  const SK={sistema:"Sistema",presion:"Su presión",construyen:"Cómo construyen",pivote:"Su pivote",atacan:"Atacan por",abp:"ABP",clave:"Jugadores clave",duele:"Nos puede doler"};
  const scout=sc?Object.keys(SK).filter(k=>sc[k]).map(k=>`${SK[k]}: ${sc[k]}`).join(" · "):"";
  const hasJ=g&&/^J\d+$/.test(g.W.jor||"")&&!stcRetirado(g.W.rival);
  const lista=(EJ&&EJ.items||[]).filter(x=>!x.fijo).map(x=>`${x.id} · ${x.nombre}`).join("\n");
  return `Eres el preparador físico y el entrenador asistente de un Juvenil B (sub-19, Primera Juvenil, Aragón) que trabaja con periodización táctica. Propón 3 ejercicios NUEVOS para un bloque concreto de una sesión.

EQUIPO
- 3 sesiones de 90' (martes, miércoles y viernes) y partido el domingo. Cada sesión: rutina inicial de 10', 3 ejercicios y rutina final de 10'.
- Campo de fútbol 11 entero, porterías grandes, miniporterías, conos y petos de 4 colores.
- Modelo de juego: ${model||"1-4-2-3-1; con balón, salida de 3 con pausa, juego posicional y 5 carriles; sin balón, bloque medio 1-4-4-2 o presión alta según rival; tras pérdida, 5\" de presión o reorganizar; al recuperar, verticales si hay ventaja."}
- Principios del modelo (usa estos nombres exactos en "principio" y "sub"):
${cat}

LA SESIÓN
- ${S.n!=null?`Semana ${S.n}`:"Semana sin calendario"}${T?`, microciclo de ${T.n.toLowerCase()} (reparto de tiempo general/dirigida/especial/competitiva: ${T.d.join("/")} %)`:""}.
- Día: ${S.d?entFmt(S.d)+" · ":""}${S.md}${ten?` · ${ten}`:""}. Referencia: ${IA_REF[S.md]||"sin referencia"}.
${hasJ?`- Rival del domingo: ${g.W.rival}.${scout?` ${scout}.`:""}\n`:""}- Principio a trabajar: ${r?`${r.p.mom} · ${r.p.n}${r.s?` › ${r.s}`:""}${ptSubC(r)?` (comportamiento observable: ${ptSubC(r)})`:""}`:S.prin||"el que mejor encaje con el día y el microciclo"}.
- Bloque: ${sl[1].toLowerCase()} (${sl[2].toLowerCase()}).
- Jugadores: ${S.f} de campo y ${S.g} porteros.
${S.extra?`- Lo que pide el entrenador: ${S.extra}\n`:""}
NORMAS DEL ENTRENADOR (obligatorias)
- En formato continuo o por series nadie espera parado: si sobran, comodín (mejor del doble pivote). Solo en oleadas o estaciones se espera turno.
- Misma carga física para todos los equipos; si el comodín no presiona, que el puesto rote en cada serie.
- Los porteros siempre tienen papel: en las porterías o de comodines.
- Cada ejercicio lleva una regla de provocación que obliga a que aparezca el principio.
- Medidas reales en metros y tiempos en minutos; que los m² por jugador cuadren con el día.
- Nada de castigos (ni recoger material ni dar vueltas): premios o puntos.
- Ticket Bicoach: 5 líneas muy cortas (TÍTULO, PRINCIPIO, EXPLICACIÓN, PUNTOS, OBJETIVO), una línea cada una.
- Español de España, lenguaje técnico y conciso.

NO REPITAS ninguno de estos, que ya están en la base de datos:
${lista}

RESPUESTA: solo un array JSON, sin texto antes ni después, con 3 objetos con estas claves:
"nombre","tipo","formato","escala","md","tension","momento","principio","sub","jmin","jopt","jmax","comodines","gk","largo","ancho","series","tserie","rec","cf","cc","ce","desc","normas","provocacion","puntos","obj","comp","claves","var","prog","reg","material","ticket"
Valores: tipo = uno de ${IA_TIPOS.join(", ")}; formato = Series, Continuo, Oleadas o Estaciones; escala = Individual, Grupal, Sectorial, Intersectorial o Colectiva; md = ${S.md}; tension = Duración (extensión), Tensión (fuerza), Velocidad, Activación o Recuperación; momento = OO, OD, TOD, TDO, ABP o Mixto; cf, cc y ce = Baja, Media-Baja, Media, Media-Alta o Alta; jmin, jopt, jmax, largo, ancho, series, tserie y rec = números; gk = Sí o No; ticket con saltos de línea (\\n).`;}

// ---------------------------------------------------------------- llamada y lectura de la respuesta
async function iaCall(prompt){const ac=new AbortController();const to=setTimeout(()=>ac.abort(),180000);
  try{const r=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",signal:ac.signal,
      headers:{"x-api-key":IAS.key,"anthropic-version":"2023-06-01","content-type":"application/json","anthropic-dangerous-direct-browser-access":"true"},
      body:JSON.stringify({model:IAS.model,max_tokens:8000,messages:[{role:"user",content:prompt}]})});
    const j=await r.json().catch(()=>null);
    if(!r.ok){const m=j&&j.error&&j.error.message;throw new Error(r.status===401?"La clave no vale (401). Revísala en la configuración.":r.status===429?"Demasiadas peticiones o sin saldo (429). Espera un poco o mira el saldo en la consola de Anthropic.":r.status===529?"Claude está saturado ahora mismo (529). Prueba en un rato.":m||`Error ${r.status}.`);}
    return ((j&&j.content)||[]).filter(b=>b.type==="text").map(b=>b.text).join("\n");}
  catch(e){if(e.name==="AbortError")throw new Error("Claude ha tardado demasiado. Prueba otra vez o con Sonnet.");if(e instanceof TypeError)throw new Error("No hay conexión con la API de Claude. ¿Hay internet?");throw e;}
  finally{clearTimeout(to);}}
function iaParse(t){let s=String(t||"").trim().replace(/^```(?:json)?\s*/i,"").replace(/```\s*$/,"");let j=null;const a=s.indexOf("["),b=s.lastIndexOf("]");
  if(a>=0&&b>a){try{j=JSON.parse(s.slice(a,b+1));}catch(e){}}
  if(!j){const c=s.indexOf("{"),d=s.lastIndexOf("}");if(c>=0&&d>c){try{const o=JSON.parse(s.slice(c,d+1));j=Array.isArray(o.ejercicios)?o.ejercicios:[o];}catch(e){}}}
  if(!Array.isArray(j))throw new Error("No encuentro los ejercicios en la respuesta: tiene que ser el bloque JSON que empieza por [ .");
  const out=j.filter(o=>o&&typeof o==="object"&&o.nombre).map(iaNorm);if(!out.length)throw new Error("La respuesta no trae ningún ejercicio con nombre.");return out;}
function iaNorm(o){const x={};const str=k=>o[k]==null?"":String(o[k]).trim();
  ["nombre","tipo","formato","escala","md","tension","momento","principio","sub","comodines","gk","cf","cc","ce","desc","normas","puntos","obj","comp","claves","var","prog","reg","material","ticket"].forEach(k=>x[k]=str(k));
  ["jmin","jopt","jmax","largo","ancho","series","tserie","rec"].forEach(k=>x[k]=num(typeof o[k]==="number"?o[k]:str(k)));
  if(str("provocacion"))x.normas=(x.normas?x.normas+"\n":"")+"Regla de provocación: "+str("provocacion");
  ["cf","cc","ce"].forEach(k=>{const v=LOADS.find(l=>norm(l)===norm(x[k]));if(v)x[k]=v;});
  const tp=IA_TIPOS.find(t=>norm(t)===norm(x.tipo));if(tp)x.tipo=tp;
  if(x.largo&&x.ancho&&(x.jopt||x.jmax))x.m2=Math.round(x.largo*x.ancho/(x.jopt||x.jmax));
  if(x.series&&x.tserie)x.total=Math.round(x.series*(x.tserie+(x.rec||0))*10)/10;
  return x;}

// ---------------------------------------------------------------- ventana
const iaSec=(t,v)=>v?`<div><h4>${t}</h4><p class="txt">${esc(v)}</p></div>`:"";
function iaCard(x,i){const sid=IA.saved[i];
  return `<article class="iacard"><div class="kicker">Propuesta ${i+1}${sid?` · guardada como ${esc(sid)}`:""}</div><h3>${esc(x.nombre)}</h3>
    <div class="meta">${x.tipo?`<span class="tag">${esc(x.tipo)}</span>`:""}${x.momento?`<span class="tag mom">${esc(x.momento)}</span>`:""}${x.md?`<span class="tag">${esc(x.md)}</span>`:""}${x.largo&&x.ancho?`<span>${x.largo}×${x.ancho} m${x.m2!=null?` · ${x.m2} m²/jug.`:""}</span>`:""}${x.series?`<span>${x.series} × ${x.tserie}' + ${x.rec||0}'${x.total?` = ${x.total}'`:""}</span>`:""}${x.jmin!=null||x.jmax!=null?`<span>${x.jmin??"?"}-${x.jmax??"?"} jugadores</span>`:""}</div>
    <div class="loads"><span>Física <b>${esc(x.cf||"–")}</b> ${lvlBars(x.cf)}</span><span>Cognitiva <b>${esc(x.cc||"–")}</b> ${lvlBars(x.cc)}</span><span>Emocional <b>${esc(x.ce||"–")}</b> ${lvlBars(x.ce)}</span></div>
    ${x.principio?`<p class="txt"><b>Principio:</b> ${esc(x.principio)}${x.sub?` › ${esc(x.sub)}`:""}</p>`:""}
    ${iaSec("Descripción",x.desc)}${iaSec("Normas",x.normas)}${iaSec("Puntuación",x.puntos)}${iaSec("Comodines",x.comodines)}${iaSec("Claves de coaching",x.claves)}
    ${x.ticket?`<pre class="ticket">${esc(x.ticket)}</pre>`:""}
    <div class="dibacts">${sid?`<button type="button" class="btn" data-ia-sess="${esc(sid)}">${sess.items.includes(sid)?"Ya está en la sesión":"Añadir a la sesión"}</button>`:`<button type="button" class="btn primary" data-ia-save="${i}">Guardar en la BBDD</button><button type="button" class="btn" data-ia-save="${i}" data-sess="1">Guardar y añadir a la sesión</button>`}</div></article>`;}
function iaPaint(){let m=$("#iaModal");if(!m){m=document.createElement("div");m.id="iaModal";m.className="dibm";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.setAttribute("aria-label","Pedir ejercicios nuevos a Claude");document.body.appendChild(m);}
  m.hidden=false;document.body.classList.add("noscroll");const S=IA;const hasKey=!!IAS.key;
  m.innerHTML=`<div class="dibbox iabox"><div class="dibhead"><div><div class="kicker">Asistente</div><h2>Pedir ejercicios nuevos a Claude</h2></div><div class="dibacts"><button type="button" class="btn" data-ia="close">Cerrar</button></div></div>
    <div class="iactx">
      <label class="f">Día<select data-iaf="md">${MD_DAYS.filter(([k])=>k!=="Libre").map(([k,t])=>`<option value="${k}"${k===S.md?" selected":""}>${esc(t)}</option>`).join("")}</select></label>
      <label class="f">Bloque<select data-iaf="slot">${PT_SLOT.map(([k,t,d])=>`<option value="${k}"${k===S.slot?" selected":""}>${t} · ${esc(d.toLowerCase())}</option>`).join("")}</select></label>
      <label class="f iaprin">Principio<select data-iaf="prin">${ptOptions(S.prin,{blank:"El que mejor encaje"})}</select>${S.prin?`<small class="tpcap">${esc(ptLabel(S.prin))}</small>`:""}</label>
      <label class="f">De campo<input class="txtin" type="number" min="4" max="30" inputmode="numeric" data-iaf="f" value="${S.f}"></label>
      <label class="f">Porteros<input class="txtin" type="number" min="0" max="4" inputmode="numeric" data-iaf="g" value="${S.g}"></label>
      <label class="f wide">Lo que quieres (opcional)<textarea class="txtin" data-iaf="extra" rows="2" placeholder="Por ejemplo: que acabe en portería grande, con transición tras robo, con sus saques de banda…">${esc(S.extra)}</textarea></label>
    </div>
    <p class="muted iasum">${esc(iaSummary())}</p>
    <div class="dibacts">${hasKey?`<button type="button" class="btn primary" data-ia="ask"${S.busy?" disabled":""}>${S.busy?"Pensando… (puede tardar un minuto)":"Proponer con Claude"}</button>`:""}<button type="button" class="btn${hasKey?"":" primary"}" data-ia="copy">Copiar la petición</button>${hasKey?"":`<a class="btn" href="https://claude.ai/new" target="_blank" rel="noopener">Abrir Claude</a>`}<span class="toast" id="iaToast"></span></div>
    ${hasKey?"":`<p class="muted iahelp">Sin clave de la API: copia la petición, pégala en Claude (en el proyecto del equipo) y pega aquí abajo lo que te conteste. Con la clave (abajo, en «Configurar») lo hace la app sola.</p>`}
    <details class="iapaste"${!hasKey||S.raw?" open":""}><summary>Pegar la respuesta de Claude</summary><textarea class="txtin tapaste" data-iaf="raw" rows="4" placeholder="Pega aquí el bloque que empieza por [">${esc(S.raw)}</textarea><div><button type="button" class="btn" data-ia="read">Leer la propuesta</button></div></details>
    ${S.err?`<div class="banner"><b>No ha salido.</b><span>${esc(S.err)}</span></div>`:""}
    ${S.out.length?`<div class="iaout">${S.out.map((x,i)=>iaCard(x,i)).join("")}</div>`:""}
    <details class="iacfg"${hasKey?"":""}><summary>Configurar la conexión con Claude${hasKey?" · conectada":""}</summary>
      <p class="muted">La clave de la API se guarda solo en este dispositivo: no se sube a la nube del equipo ni va en las copias de seguridad. Créala en la consola de Anthropic (console.anthropic.com › API keys) y ponle un límite de gasto mensual. Cada propuesta de 3 ejercicios cuesta unos céntimos.</p>
      <div class="iactx"><label class="f wide">Clave de la API<input class="txtin" type="password" autocomplete="off" spellcheck="false" data-iaf="key" value="${esc(IAS.key)}" placeholder="sk-ant-…"></label>
      <label class="f wide">Modelo<select data-iaf="model">${IA_MODELS.map(([k,t])=>`<option value="${k}"${k===IAS.model?" selected":""}>${esc(t)}</option>`).join("")}</select></label></div>
      ${hasKey?`<button type="button" class="btn" data-ia="forget">Olvidar la clave en este dispositivo</button>`:""}</details></div>`;}
// en Ajustes: cómo se usa con la suscripción y, plegada, la clave de la API (pago por uso)
function iaCfgHtml(){const hasKey=!!IAS.key;
  return `<p class="ajn" style="margin:0">Con tu suscripción, sin gastar créditos.${hlp("En Entrenamiento › sesión de un día › «Pedir uno nuevo a Claude», pulsa «Copiar la petición», pégala en Claude (mejor en el proyecto del equipo) y pega aquí la respuesta con «Pegar la respuesta de Claude». La app la convierte en fichas.","Cómo pedir ejercicios a Claude")}</p>
    <details class="iacfg"${hasKey?" open":""}><summary>Clave de la API (de pago por uso, opcional)${hasKey?" · puesta":""}</summary>
      <p class="muted">Solo si quieres que la app pida los ejercicios sola. Se cobra aparte de la suscripción, por uso. La clave se guarda solo en este dispositivo: no se sube a la nube ni va en las copias.</p>
      <div class="iactx"><label class="f wide">Clave de la API<input class="txtin" type="password" autocomplete="off" spellcheck="false" data-iaset="key" value="${esc(IAS.key)}" placeholder="sk-ant-…"></label>
      <label class="f wide">Modelo<select data-iaset="model">${IA_MODELS.map(([k,t])=>`<option value="${k}"${k===IAS.model?" selected":""}>${esc(t)}</option>`).join("")}</select></label></div>
      ${hasKey?`<button type="button" class="btn" data-iaset-forget="1">Olvidar la clave en este dispositivo</button>`:""}</details>`;}
(()=>{const v=$("#viewAjustes");if(!v)return;
  v.addEventListener("change",e=>{const k=e.target.dataset&&e.target.dataset.iaset;if(!k)return;if(k==="key")IAS.key=e.target.value.trim();else if(k==="model")IAS.model=e.target.value;saveIa();if(typeof renderAjustes==="function")renderAjustes();});
  v.addEventListener("click",e=>{if(e.target.closest("[data-iaset-forget]")){IAS.key="";saveIa();if(typeof renderAjustes==="function")renderAjustes();}});})();
function iaClose(){const m=$("#iaModal");if(m)m.hidden=true;document.body.classList.remove("noscroll");}
const iaShown=()=>{const m=$("#iaModal");return !!(IA&&m&&!m.hidden);};
function iaRefocus(sel){setTimeout(()=>{const e=document.querySelector("#iaModal "+sel);if(e)e.focus();},0);}

document.addEventListener("click",async e=>{const op=e.target.closest("[data-ia-open]");if(op){e.preventDefault();iaOpen(op.dataset.iaOpen);iaRefocus("[data-iaf='md']");return;}
  if(!iaShown())return;const S=IA;
  if(e.target.id==="iaModal"){iaClose();return;}
  const sv=e.target.closest("[data-ia-save]");if(sv){const i=+sv.dataset.iaSave;const x=S.out[i];if(!x||S.saved[i])return;const id=ejxAdd(x);S.saved[i]=id;
    if(sv.dataset.sess&&!sess.items.includes(id))sess.items.push(id);saveEj();renderEj();iaPaint();return;}
  const ss=e.target.closest("[data-ia-sess]");if(ss){const id=ss.dataset.iaSess;if(!sess.items.includes(id)){sess.items.push(id);saveEj();renderEj();}iaPaint();return;}
  const a=e.target.closest("[data-ia]");if(!a)return;const k=a.dataset.ia;
  if(k==="close"){iaClose();return;}
  if(k==="copy"){copyText(iaPrompt(),"#iaToast","Petición copiada: pégala en Claude");return;}
  if(k==="forget"){IAS.key="";saveIa();iaPaint();return;}
  if(k==="read"){try{S.out=iaParse(S.raw);S.saved={};S.err="";}catch(err){S.err=err.message;}iaPaint();return;}
  if(k==="ask"&&!S.busy){S.busy=true;S.err="";iaPaint();try{const t=await iaCall(iaPrompt());S.raw=t;S.out=iaParse(t);S.saved={};}catch(err){S.err=err.message||String(err);}S.busy=false;if(iaShown())iaPaint();}});
document.addEventListener("change",e=>{if(!iaShown())return;const k=e.target.dataset&&e.target.dataset.iaf;if(!k)return;const S=IA;const v=e.target.value;
  if(k==="md"){S.md=v;S.d=S.n!=null?ptDayOf(S.n,v):"";}else if(k==="slot"||k==="prin")S[k]=v;else if(k==="f"||k==="g")S[k]=Math.max(0,parseInt(v,10)||0);
  else if(k==="key"){IAS.key=v.trim();saveIa();}else if(k==="model"){IAS.model=v;saveIa();}else return;
  iaPaint();iaRefocus(`[data-iaf='${k}']`);});
document.addEventListener("input",e=>{if(!iaShown())return;const k=e.target.dataset&&e.target.dataset.iaf;if(k==="extra"||k==="raw")IA[k]=e.target.value;});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&iaShown())iaClose();});

// ---------------------------------------------------------------- ficha de un ejercicio creado en la app
const EJX_COLS=["ID","Nombre del ejercicio","Fecha creación","Fuente / Autor","Estado ficha","Tipo de tarea","Escala","Formato","Día (MD)","Tensión dominante","Momento de juego","Principio(s) del MJ","Subprincipio(s)","Nº jug. mín.","Nº jug. óptimo","Nº jug. máx.","Comodines","Incluye GK","Largo (m)","Ancho (m)","m² por jugador","Series","Tiempo/serie (min)","Recuperación (min)","Duración total (min)","Carga física","Carga cognitiva","Carga emocional","Descripción / Desarrollo","Normas / Reglas","Puntuación","Objetivo(s)","Comportamientos observables","Claves de coaching","Variantes","Progresiones","Regresiones","Material necesario","Ticket Bicoach","Apto retorno lesión","Posiciones que trabaja","Rival / contexto","Diagrama (ruta/URL)","Vídeo (URL)","Etiquetas","Nº veces utilizado","Fechas de uso","Última fecha uso","Eficacia percibida","Notas post-uso"];
function ejxNextEj(){let mx=0;(EJ&&EJ.items||[]).forEach(x=>{const m=/^EJ(\d+)$/.exec(x.id||"");if(m)mx=Math.max(mx,+m[1]);});return "EJ"+String(mx+1).padStart(3,"0");}
function ejxRow(x){const id=ejxNextEj();return {id,row:EJX_COLS.map(h=>{const k=EJ_HEAD[h];let v=k==="id"?id:["fechas","ultima","veces","eficacia","notas"].includes(k)?"":x[k];v=v==null?"":String(v);
  return /[\t\n"]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}).join("\t")};}
function ejxDetailHtml(x){if(!x||!x.app)return "";
  if(x.fijo)return `<div class="banner ok iadet"><b>Ejercicio fijo de la app.</b><span>Sirve para apuntar en la sesión ${x.id==="TF01"?"el día de tests (y quién faltó)":"el partido lúdico de final de sesión"}. No está en el Excel ni sale en las recomendaciones.</span>${x.id==="TF01"?`<span class="dibacts"><button type="button" class="btn" data-ejx-fis>Abrir Físico › Pasar un test</button></span>`:""}</div>`;const vb=(String(x.nombre||"").match(/\(variante de ([A-Z]{2}\d{3})\)/)||[])[1];
  return `<div class="banner ok iadet"><b>Creado en la app${x.fuente?` · ${esc(x.fuente)}`:""}.</b><span>${vb?`Es una variante de ${esc(vb)}: en el Excel va en la columna «Variantes» de ese ejercicio. Aquí se queda como ejercicio propio para poder ponerlo en las sesiones.`:`No está en el Excel de la BBDD. Cópialo como fila y pégalo al final de la hoja «Base de Datos»: cuando vuelvas a cargar el Excel, este se retira solo y sus sesiones y su dibujo pasan al del Excel.`}</span>
  <span class="dibacts">${x.estado==="Revisar"?`<button type="button" class="btn" data-ejx-ok="${esc(x.id)}">Dar por revisado</button>`:""}<button type="button" class="btn" data-ejx-row="${esc(x.id)}">Copiar fila para el Excel</button><button type="button" class="btn" data-ejx-del="${esc(x.id)}">Borrar de la app</button></span><span class="toast" id="ejxToast"></span></div>`;}
(()=>{const dt=$("#ejDetail");if(!dt)return;dt.addEventListener("click",e=>{
  if(e.target.closest("[data-ejx-fis]")){if(typeof fisSub!=="undefined")fisSub="tests";setTab("fisico");window.scrollTo({top:0});return;}
  const ok=e.target.closest("[data-ejx-ok]");if(ok){const it=EJX.items.find(x=>x.id===ok.dataset.ejxOk);if(it){it.estado="Completa";saveEjx();ejxMerge();saveEj();renderEj();}return;}
  const rw=e.target.closest("[data-ejx-row]");if(rw){const x=EJ.items.find(y=>y.id===rw.dataset.ejxRow);if(x){const r=ejxRow(x);copyText(r.row,"#ejxToast",`Copiada como ${r.id}: pégala en la primera fila libre de «Base de Datos»`);}return;}
  const dl=e.target.closest("[data-ejx-del]");if(dl){const id=dl.dataset.ejxDel;EJX.items=EJX.items.filter(x=>x.id!==id);saveEjx();ejxMerge();sess.items=sess.items.filter(i=>i!==id);if(ejSel===id)ejSel=null;saveEj();renderEj();}});})();
loadIa();loadEjx();ejxMerge();
