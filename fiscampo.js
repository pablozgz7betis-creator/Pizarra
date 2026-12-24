// ================================================================ Físico › Pasar un test en el campo (Pablo, 22-dic)
// Demi-Cooper: distancia de la vuelta a mano, un toque por vuelta en cada jugador y, al final, los metros del último tramo.
//   Cuenta atrás de 6′ con avisos (mitad, último minuto, final).
// Abdominales: cuenta atrás de 60″ y las repeticiones de cada uno.
// Agilidad y 10/30 m: cronómetro por jugador; se guardan los intentos y en la tabla va el mejor.
// El salto se apunta en la tabla, sin herramienta. Todo escribe en la toma abierta, en las mismas casillas de la tabla.
let fcK="",fcSel="",fcPhase="run",fcArm=false,fcClk=null,fcIv=0,fcAC=null,fcWL=null;const fcTap={};
const FC_DUR={cooper:360,abs:60};
const FC_MARKS={cooper:[[180,2],[300,2]],abs:[[30,1],[55,1],[56,1],[57,1],[58,1],[59,1]]};
const FC_INT={t30:2,agi:2}; // intentos por jugador (protocolo: mejor de 2)
// (24-dic) por debajo de esto no es un tiempo, es un toque doble o una prueba: no se guarda. Récords de élite: T ≈ 8,5″, 30 m ≈ 3,6″, 10 m ≈ 1,5″
const FC_MIN={agi:7,t30:3.2,t10:1.2};let fcLast=null,fcMsg="",fcStopAt=0;
const FC_TABS=[["cooper","Demi-Cooper"],["abs","Abdominales"],["agi","Agilidad"],["t30","10 y 30 m"]];
const fcCam=()=>{const c=FIS.cam=FIS.cam||{};c.coop=c.coop||{};c.int=c.int||{};return c;};
const fcT=()=>fisToma||fisDefToma();
function fcOrder(){const o={POR:0,DEF:1,MED:2,DEL:3};const L=m=>o[fisGK(m)?"POR":PL_LINE(fisDem(m))];return fisPlayers().slice().sort((a,b)=>(L(a)??4)-(L(b)??4));}
function fcAus(m){try{return auAus((AUS.reg[entIso(new Date())]||{})[m]);}catch(e){return false;}}
const fcInts=(t,m,k)=>(((fcCam().int[t]||{})[m]||{})[k])||[];

// ---------------------------------------------------------------- sonido, vibración y pantalla encendida
function fcBeep(f,d,n){try{fcAC=fcAC||new (window.AudioContext||window.webkitAudioContext)();if(fcAC.state==="suspended")fcAC.resume();
  for(let i=0;i<(n||1);i++){const o=fcAC.createOscillator(),g=fcAC.createGain();o.frequency.value=f||880;o.connect(g);g.connect(fcAC.destination);
    const t=fcAC.currentTime+i*((d||.15)+.09);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.45,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+(d||.15));o.start(t);o.stop(t+(d||.15)+.02);}}catch(e){}}
const fcVib=p=>{try{if(navigator.vibrate)navigator.vibrate(p);}catch(e){}};
async function fcWake(on){try{if(on&&!fcWL&&navigator.wakeLock)fcWL=await navigator.wakeLock.request("screen");if(!on&&fcWL){const w=fcWL;fcWL=null;await w.release();}}catch(e){}}

// ---------------------------------------------------------------- reloj
const fcMMSS=s=>{s=Math.max(0,Math.ceil(s));return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;};
function fcClockText(k){const c=fcClk;
  if(k==="sw"){if(!c||c.k!=="sw")return "0,00";return fisF((performance.now()-c.start)/1000,2);}
  if(!c||c.k!==k)return fcMMSS(FC_DUR[k]);const el=(performance.now()-c.start)/1000;if(el<0)return String(Math.ceil(-el));return fcMMSS(c.dur-el);}
function fcClockSub(k){const c=fcClk;if(k==="sw")return c&&c.k==="sw"&&c.split!=null?`10 m: ${fisF(c.split,2)} s`:"";
  if(!c||c.k!==k)return "";const el=(performance.now()-c.start)/1000;if(el<0)return "Preparados…";
  if(k==="cooper")return el<180?"Primera mitad":el<300?"Segunda mitad":"Último minuto";return el<30?"":"Segunda mitad";}
function fcTick(){const c=fcClk;if(!c){clearInterval(fcIv);fcIv=0;return;}
  if(c.dur){const el=(performance.now()-c.start)/1000;
    [-3,-2,-1].forEach(s=>{if(el>=s&&el<0&&!c.f.has(s)){c.f.add(s);fcBeep(660,.12);}});
    if(el>=0&&!c.f.has(0)){c.f.add(0);fcBeep(990,.45);fcVib(200);}
    (FC_MARKS[c.k]||[]).forEach(([s,n])=>{if(el>=s&&!c.f.has(s)){c.f.add(s);fcBeep(880,.15,n);fcVib(120);}});
    if(el>=c.dur){fcBeep(990,.7,2);fcVib([300,120,300]);const k=c.k;fcClk=null;fcWake(false);if(k==="cooper")fcPhase="tramo";renderFisico();return;}}
  const k=c.dur?c.k:"sw";const e=document.getElementById("fcClock");if(e)e.textContent=fcClockText(k);const s=document.getElementById("fcClockSub");if(s)s.textContent=fcClockSub(k);}
function fcRun(on){clearInterval(fcIv);fcIv=on?setInterval(fcTick,fcClk&&fcClk.dur?100:31):0;fcWake(!!on);}
function fcClockHtml(k){const run=fcClk&&fcClk.k===k;
  return `<div class="fcclk"><div><div class="fcbig" id="fcClock" aria-live="off">${fcClockText(k)}</div><div class="muted fcsub" id="fcClockSub">${fcClockSub(k)}</div></div>
    <button type="button" class="btn${run?"":" primary"}" data-fcgo="${k}">${run?"Parar":"Empezar"}</button></div>`;}

// ---------------------------------------------------------------- pantallas
function fcHtml(t){const tn=FIS_TOMAS.find(x=>x[0]===t)||["","","",t];
  const head=`<div class="adh"><div><div class="kicker">En el campo · toma ${esc(tn[3])}</div><h2>Pasar un test</h2></div>
    <div class="seg fcseg" role="group" aria-label="Test">${FC_TABS.map(([k,n])=>`<button type="button" data-fck="${k}" aria-pressed="${fcK===k}">${n}</button>`).join("")}</div></div>`;
  if(!fcK)return `<section class="card fscamp">${head}<p class="muted fcnote">Cuenta atrás, contador de vueltas y cronómetro: lo que marques se apunta solo en la tabla de esta toma. El salto se apunta directamente en la tabla.</p></section>`;
  return `<section class="card fscamp">${head}${fcK==="cooper"?fcCoopHtml(t):fcK==="abs"?fcAbsHtml(t):fcSwHtml(t)}</section>`;}

function fcCoopTxt(o,lap){return `${o.v} v${lap?` · ${fisF(o.v*lap+(o.x||0),0)} m`:""}`;} // v = vueltas
function fcCoopHtml(t){const c=fcCam();const lap=c.lap||"";const C=c.coop[t]||{};const ms=fcOrder();
  const tiles=ms.map(m=>{const o=C[m]||{v:0,x:0};const aus=fcAus(m)?" aus":"";
    if(fcPhase==="tramo")return `<div class="fct tr${aus}"><b>${esc(shortName(m))}</b><span class="fcv">${fcCoopTxt(o,lap)}</span>
      <label class="fcx">+ <input class="txtin fcxin" type="number" inputmode="numeric" min="0" step="1" data-fcx="${esc(m)}" value="${o.x||""}" placeholder="0" aria-label="Metros del último tramo de ${esc(shortName(m))}"> m</label></div>`;
    return `<div class="fct${aus}"><button type="button" class="fcl" data-fcl="${esc(m)}"><b>${esc(shortName(m))}</b><span class="fcv" data-fcv="${esc(m)}">${fcCoopTxt(o,lap)}</span></button>
      <button type="button" class="fcm" data-fcm="${esc(m)}" aria-label="Quitar una vuelta a ${esc(shortName(m))}"${o.v?"":" disabled"}>−1</button></div>`;}).join("");
  return `<div class="fcrow"><label class="plf"><span>Vuelta del recorrido</span><span class="fcin"><input class="txtin" type="number" inputmode="numeric" min="1" step="1" data-fclap value="${lap}" placeholder="p. ej. 300"> m</span></label>${fcClockHtml("cooper")}</div>
    <div class="seg fcph" role="group" aria-label="Qué apuntas"><button type="button" data-fcph="run" aria-pressed="${fcPhase!=="tramo"}">Vueltas</button><button type="button" data-fcph="tramo" aria-pressed="${fcPhase==="tramo"}">Último tramo</button></div>
    <p class="muted fcnote">${fcPhase==="tramo"?"Apunta los metros que ha hecho cada uno después de su última vuelta completa. Total = vueltas × vuelta + tramo.":`Toca al jugador cada vez que cierra una vuelta («v» son vueltas). Si vuelves a tocarlo antes de 5″ no cuenta, por si tocas dos veces.${lap?"":" <b>Pon la distancia de la vuelta</b> para que salgan los metros: las vueltas se cuentan igual."}`}</p>
    <div class="fcgrid">${tiles}</div>
    <div class="row fcacts"><button type="button" class="btn" data-fcreset${Object.keys(C).length?"":" disabled"}>${fcArm?"¿Seguro? Toca otra vez":"Empezar de cero esta toma"}</button></div>`;}

function fcAbsHtml(t){const ms=fcOrder();
  return `${fcClockHtml("abs")}<p class="muted fcnote">Por parejas: uno hace y el compañero cuenta las completas. Al acabar, apunta las repeticiones.</p>
    <div class="fclist">${ms.map(m=>{const v=fisV(m,"abs",t);return `<label class="fcr${fcAus(m)?" aus":""}"><span>${esc(shortName(m))}</span><input class="fsin" type="number" inputmode="numeric" min="0" step="1" data-tv="${esc(m)}|abs" value="${v??""}" aria-label="Abdominales de ${esc(shortName(m))}"></label>`;}).join("")}</div>`;}

function fcNext(t,cur){const k=fcK;const ms=fcOrder().filter(m=>!fcAus(m));if(!ms.length)return cur||"";const n=FC_INT[k]||2;const i=ms.indexOf(cur);
  for(let j=1;j<=ms.length;j++){const m=ms[(i+j+ms.length)%ms.length];if(fcInts(t,m,k).length<n)return m;}return cur||ms[0];}
function fcSwHtml(t){const k=fcK;const T=fisT(k);const ms=fcOrder();if(!fcSel||!ms.includes(fcSel))fcSel=fcNext(t,"");
  const run=fcClk&&fcClk.k==="sw";const I=fcInts(t,fcSel,k);const n=FC_INT[k]||2;const best=fisV(fcSel,k,t);const b10=k==="t30"?fisV(fcSel,"t10",t):null;
  const opt=m=>{const L=fcInts(t,m,k).length;return `<option value="${esc(m)}"${m===fcSel?" selected":""}>${esc(shortName(m))}${L?` · ${L} de ${n}`:""}${fcAus(m)?" · falta hoy":""}</option>`;};
  const last=fcLast&&fcLast.k===k?`<div class="fclast"><span>Guardado: <b>${esc(shortName(fcLast.m))}</b> ${fisF(fcLast.t,2)} s${fcLast.s!=null?` · 10 m ${fisF(fcLast.s,2)}`:""}</span><button type="button" class="btn" data-fclastdel>Borrar este tiempo</button></div>`:"";
  const warn=fcMsg?`<div class="banner warn fcwarn">${fcMsg}</div>`:"";
  return `${warn}${last}<div class="fcrow"><label class="plf"><span>Jugador</span><select class="txtin" data-fcsel${run?" disabled":""}>${ms.map(opt).join("")}</select></label>
      <button type="button" class="btn" data-fcnext${run?" disabled":""}>Siguiente</button></div>
    <div class="fcsww"><div class="fcbig" id="fcClock">${fcClockText("sw")}</div><div class="muted fcsub" id="fcClockSub">${fcClockSub("sw")}</div></div>
    <button type="button" class="fcsw${run?" on":""}" data-fcsw>${run?"Llegada":`Salida · ${esc(shortName(fcSel))}`}</button>
    ${run?`<div class="row fcacts">${k==="t30"?`<button type="button" class="btn" data-fcsplit>Paso por 10 m</button>`:""}<button type="button" class="btn" data-fcnulo>Nulo (no cuenta)</button></div>`:""}
    <div class="fcints"><b>${esc(shortName(fcSel))}</b> · ${I.length?I.map((a,i)=>`<span class="fcint">${i+1}º ${fisF(a.t,2)} s${a.s!=null?` <small>(10 m ${fisF(a.s,2)})</small>`:""}<button type="button" data-fcdel="${i}" aria-label="Borrar el intento ${i+1}" title="Borrar este intento">×</button></span>`).join(""):`<span class="muted">sin intentos</span>`}
      ${best!=null?`<span class="fcbest">En la tabla: <b>${fisF(best,T.dec)} s</b>${b10!=null?` · 10 m ${fisF(b10,2)} s`:""}</span>`:""}</div>
    <p class="muted fcnote">Mejor de ${n}: en la tabla va el mejor intento. Al parar pasa solo al siguiente que le falten intentos.${k==="t30"?" «Paso por 10 m» toma el parcial del mismo esprint.":""} Con el cronómetro del móvil el margen es de 0,1-0,2 s: que cronometre siempre la misma persona, desde la llegada. Un tiempo imposible (por debajo de ${fisF(FC_MIN[k],1)} s) no se guarda.</p>`;}

// ---------------------------------------------------------------- guardar
function fcCoopSave(t,m){const c=fcCam();const C=c.coop[t]=c.coop[t]||{};const o=C[m]=C[m]||{v:0,x:0};
  if(c.lap&&(o.v||o.x))fisSet(m,"cooper",t,o.v*c.lap+(o.x||0));else if(c.lap)fisSet(m,"cooper",t,null);else saveFis();}
function fcBest(t,m,k,had10){const L=fcInts(t,m,k);fisSet(m,k,t,L.length?Math.round(Math.min(...L.map(a=>a.t))*100)/100:null);
  if(k==="t30"){const s=L.map(a=>a.s).filter(x=>x!=null);if(s.length)fisSet(m,"t10",t,Math.round(Math.min(...s)*100)/100);else if(had10)fisSet(m,"t10",t,null);}}

(()=>{const box=document.getElementById("viewFisico");if(!box)return;
  // salida y llegada al apoyar el dedo, no al levantarlo: el cronómetro arranca y para en el mismo gesto
  box.addEventListener("pointerdown",e=>{const b=e.target.closest("[data-fcsw],[data-fcsplit]");if(!b||b.disabled)return;e.preventDefault();const now=performance.now();const t=fcT();if(!fisToma)fisToma=t;
    if(b.dataset.fcsplit!=null){if(fcClk&&fcClk.k==="sw"){fcClk.split=(now-fcClk.start)/1000;fcBeep(880,.08);fcTick();}return;}
    if(!fcClk){if(!fcSel||now-fcStopAt<700)return; // un rebote del dedo justo al parar no arranca otra carrera
      fcClk={k:"sw",start:now,split:null,m:fcSel};fcMsg="";fcLast=null;fcBeep(990,.08);fcRun(true);renderFisico();return;}
    if(fcClk.k!=="sw")return;const c=fcClk;fcClk=null;fcRun(false);fcStopAt=now;const tt=Math.round((now-c.start)/10)/100;const k=fcK;
    if(tt<FC_MIN[k]){fcMsg=`<b>No se ha guardado: ${fisF(tt,2)} s.</b> Es imposible en ${esc(fisT(k).n)} (por debajo de ${fisF(FC_MIN[k],1)} s): ¿un toque doble? Que repita ${esc(shortName(c.m))}.`;fcSel=c.m;fcBeep(330,.3);renderFisico();return;}
    const sp=k==="t30"&&c.split!=null&&c.split>=FC_MIN.t10&&c.split<tt?Math.round(c.split*100)/100:null;
    const T=fcCam().int[t]=fcCam().int[t]||{};const P=T[c.m]=T[c.m]||{};(P[k]=P[k]||[]).push(sp!=null?{t:tt,s:sp}:{t:tt});
    fcBest(t,c.m,k,false);fcBeep(660,.12);fcLast={m:c.m,k,t:tt,s:sp,i:P[k].length-1};fcMsg="";fcSel=fcNext(t,c.m);renderFisico();});
  box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const t=fcT();
    if(b.dataset.fck){if(fcClk){fisMsg="Para el reloj antes de cambiar de test.";renderFisico();return;}fcK=fcK===b.dataset.fck?"":b.dataset.fck;fcSel="";fcPhase="run";fcArm=false;fcLast=null;fcMsg="";renderFisico();return;}
    if(b.dataset.fcgo){const k=b.dataset.fcgo;if(fcClk&&fcClk.k===k){fcClk=null;fcRun(false);renderFisico();return;}if(fcClk)return;
      if(!fisToma)fisToma=t;fcBeep(660,.01);fcClk={k,start:performance.now()+3000,dur:FC_DUR[k],f:new Set()};if(k==="cooper")fcPhase="run";fcRun(true);renderFisico();return;}
    if(b.dataset.fcph){fcPhase=b.dataset.fcph;renderFisico();return;}
    if(b.dataset.fcl!=null){const m=b.dataset.fcl;const now=Date.now();const tile=b.closest(".fct");
      if(fcTap[m]&&now-fcTap[m]<5000){if(tile){tile.classList.remove("dup");void tile.offsetWidth;tile.classList.add("dup");}return;}
      fcTap[m]=now;if(!fisToma)fisToma=t;const c=fcCam();const C=c.coop[t]=c.coop[t]||{};const o=C[m]=C[m]||{v:0,x:0};o.v++;fcCoopSave(t,m);fcVib(30);
      const v=box.querySelector(`[data-fcv="${CSS.escape(m)}"]`);if(v)v.textContent=fcCoopTxt(o,c.lap);const mb=box.querySelector(`[data-fcm="${CSS.escape(m)}"]`);if(mb)mb.disabled=false;
      if(tile){tile.classList.remove("ok");void tile.offsetWidth;tile.classList.add("ok");}const rs=box.querySelector("[data-fcreset]");if(rs)rs.disabled=false;return;}
    if(b.dataset.fcm!=null){const m=b.dataset.fcm;const c=fcCam();const o=(c.coop[t]||{})[m];if(!o||!o.v)return;o.v--;fcTap[m]=0;fcCoopSave(t,m);
      const v=box.querySelector(`[data-fcv="${CSS.escape(m)}"]`);if(v)v.textContent=fcCoopTxt(o,c.lap);b.disabled=!o.v;return;}
    if(b.dataset.fcreset!=null){if(!fcArm){fcArm=true;b.textContent="¿Seguro? Toca otra vez";setTimeout(()=>{if(fcArm){fcArm=false;renderFisico();}},4000);return;}
      fcArm=false;const c=fcCam();const C=c.coop[t]||{};Object.keys(C).forEach(m=>fisSet(m,"cooper",t,null));delete c.coop[t];Object.keys(fcTap).forEach(m=>delete fcTap[m]);fcPhase="run";saveFis();renderFisico();return;}
    if(b.dataset.fcnext!=null){fcSel=fcNext(t,fcSel);renderFisico();return;}
    if(b.dataset.fcnulo!=null){const c=fcClk;fcClk=null;fcRun(false);if(c&&c.m)fcSel=c.m;renderFisico();return;}
    if(b.dataset.fclastdel!=null&&fcLast){const L=fcInts(t,fcLast.m,fcLast.k);const had10=L.some(a=>a.s!=null);const i=L.findIndex((a,j)=>j===fcLast.i&&a.t===fcLast.t);
      if(i>=0){L.splice(i,1);fcBest(t,fcLast.m,fcLast.k,had10);}fcSel=fcLast.m;fcLast=null;renderFisico();return;}
    if(b.dataset.fcdel!=null){const k=fcK;const L=fcInts(t,fcSel,k);const i=+b.dataset.fcdel;if(!L[i])return;const had10=L.some(a=>a.s!=null);L.splice(i,1);
      if(fcLast&&fcLast.m===fcSel&&fcLast.k===k)fcLast=null;fcBest(t,fcSel,k,had10);renderFisico();return;}});
  box.addEventListener("change",e=>{const el=e.target;const t=fcT();
    if(el.dataset.fcsel!=null){fcSel=el.value;fcMsg="";renderFisico();return;}
    if(el.dataset.fclap!=null){const v=Math.round(+el.value);const c=fcCam();c.lap=v>0?v:null;if(!fisToma)fisToma=t;Object.keys(c.coop[t]||{}).forEach(m=>fcCoopSave(t,m));saveFis();renderFisico();return;}
    if(el.dataset.fcx!=null){const m=el.dataset.fcx;const v=Math.max(0,Math.round(+el.value||0));const c=fcCam();const C=c.coop[t]=c.coop[t]||{};const o=C[m]=C[m]||{v:0,x:0};o.x=v;if(!fisToma)fisToma=t;fcCoopSave(t,m);
      const tile=el.closest(".fct");const s=tile&&tile.querySelector(".fcv");if(s)s.textContent=fcCoopTxt(o,c.lap);return;}});
})();
