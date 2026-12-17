// ================================================================ RECOMENDACIÓN DE ONCE (Jornada > Alineación)
// Recomienda; decide el entrenador. Pesan: rol, semana de entrenamiento, nota del partido anterior, temporada, rival y continuidad.
// La conducta y el físico solo avisan (decisión de Pablo, 8-dic): no restan puntos.
let recOpen=false,recMsg="";
const REC_ATK=["DC","SP","F9","MPI","EXT","IL","MP"];
// rasgos del rival (campos del scouting) → qué atributos pesan más en qué roles
const REC_RIV=[
 {on:f=>f.linea==="Alta y deja espalda",roles:["DC","SP","MPI","EXT","IL","CAO","LO"],at:[["fi","G"],["fi","J"]],w:1,t:"su línea alta deja espalda: cuenta la velocidad"},
 {on:f=>f.linea==="Baja y compacta",roles:["MP","F9","MPI","EXT","IO","INT"],at:[["tt","I"],["tt","K"]],w:.8,t:"se encierran atrás: cuenta el 1 contra 1 y la lectura"},
 {on:f=>f.presion==="Alta y agresiva"||f.perdida==="Presionan fuerte",roles:["CS","CM","CB","CC","PIV","IO","MCD"],at:[["tt","N"],["tt","B"]],w:1,t:"presionan alto: cuenta sacar el balón bajo presión"},
 {on:f=>f.presion==="Alta y agresiva"||f.perdida==="Presionan fuerte",roles:["POR-L"],at:[["tt","Z"]],w:1,t:"presionan alto: cuenta el juego con el pie"},
 {on:f=>f.construyen==="Directo en largo"||f.atacan==="Directo a punta",roles:["CS","CM","CB","CC"],at:[["tt","U"],["tt","R"]],w:1,t:"juegan en largo: cuenta el juego aéreo y la cobertura"},
 {on:f=>f.construyen==="Directo en largo"||f.atacan==="Directo a punta",roles:["MCD","PIV","B2B"],at:[["tt","T"],["tt","L"]],w:.6,t:"juegan en largo: cuenta ganar la segunda jugada"},
 {on:f=>f.construyen==="Corto desde portero",roles:["DC","SP","MP","F9","EXT","MPI"],at:[["tt","Q"]],w:.8,t:"salen en corto: cuenta la presión de los de arriba"},
 {on:f=>f.atacan==="Contraataque"||f.robo==="Contra directa",roles:["PIV","MCD","LE","CS","CM","CC"],at:[["tt","O"]],w:.8,t:"contraatacan: cuenta la transición defensiva"},
 {on:f=>f.atacan==="Bandas y centro",roles:["LO","LE","LI","CAR","CAO","CAD"],at:[["tt","S"],["tt","U"]],w:.6,t:"atacan por banda y centran: cuenta el marcaje y el juego aéreo de los laterales"},
 {on:f=>typeof rvPuntas==="function"&&rvPuntas(f)===2,roles:["CS","CM","CB","CC"],at:[["tt","T"],["tt","S"]],w:.6,t:"juegan con 2 puntas: cuenta el duelo de los centrales"},
 {on:f=>f.pivote==="Recibe de cara",roles:["MP","SP","F9","DC"],at:[["tt","Q"],["tt","K"]],w:.5,t:"su pivote recibe de cara: hay que taparlo"}];
const recClamp=(v,a)=>Math.max(-a,Math.min(a,v));
const recF=(v,d)=>(v>0?"+":v<0?"−":"")+Math.abs(v).toFixed(d==null?1:d).replace(".",",");

// ---------------------------------------------------------------- contexto: próximo partido, el anterior, días de entrenamiento entre medias
function recCtx(){const hoy=entIso(new Date());const fx=typeof anaFixtures==="function"?anaFixtures().filter(f=>!f.amistoso):[];
  const next=fx.find(f=>f.fecha>=hoy)||null;const past=fx.filter(f=>f.fecha<hoy);
  const prev=[...past].reverse().find(f=>{const p=ANA.partidos[f.id];return p&&p.conv&&Object.keys(p.conv).length;})||past[past.length-1]||null;
  const conNota=[...past].reverse().filter(f=>{const p=ANA.partidos[f.id];return p&&p.nota&&Object.keys(p.nota).length;}).slice(0,2);
  // días de entrenamiento desde el partido anterior hasta hoy (o hasta el día antes del próximo)
  const desde=prev?prev.fecha:entIso(new Date(Date.now()-14*864e5)),hasta=next&&next.fecha<=hoy?next.fecha:hoy;const days=[];
  if(PLN.cal)PLN.cal.weeks.forEach(W=>{trainDays(W).forEach(d=>{if(d>desde&&d<=hasta&&(!next||d<next.fecha))days.push(d);});});
  const nN=next?weekOfDate(next.fecha):null;const md=d=>nN&&weekOfDate(d)===nN?mdFor(nN,(new Date(d+"T12:00:00").getDay()+6)%7):null;
  let f=null;if(next&&typeof rvFicha==="function"){try{f=rvFicha(next.rival);}catch(e){}}
  const riv=f?REC_RIV.filter(r=>{try{return r.on(f);}catch(e){return false;}}):[];
  return {hoy,next,prev,conNota,days,md,f,riv,T:typeof anaTotals==="function"?anaTotals():{}};}

// media del equipo en unos atributos (para que el ajuste por rival sea relativo a la plantilla)
function recTeamMean(at){const ms=DATA.players.filter(p=>p.dem!=="POR").map(p=>p.name);const v=ms.map(m=>{const xs=at.map(([s,l])=>plVal(m,s,l)).filter(x=>x!=null);return xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:null;}).filter(x=>x!=null);
  return v.length?v.reduce((a,b)=>a+b,0)/v.length:6;}

// ---------------------------------------------------------------- puntuación de un jugador en un puesto
function recScore(p,role,C){const m=p.name;const F=[];const r=rating(p,role),ix=idx(p,role);const base=score(p,role);
  F.push({k:"rol",v:base,t:r?`nota ${r} de ${ROLE_NAME[role]||role}${ix!=null?`, encaje ${String(ix).replace(".",",")}`:""}`:`sin nota de ${ROLE_NAME[role]||role}`});
  // semana: entrenos que se ha perdido desde el partido anterior; el de tensión (MD-4) cuenta más.
  // Cuenta igual avise o no (es lo que no ha entrenado); no avisar es conducta y solo avisa.
  let sem=0;const fal=[];C.days.forEach(d=>{const c=(AUS.reg[d]||{})[m];if(!auAus(c))return;const md=C.md(d);let v=-3.5;if(md==="MD-4")v*=1.5;sem+=v;
    fal.push(`no entrenó el ${entFmt(d).split(" ")[0]}${md==="MD-4"?" (tensión)":""}${c==="L"?" por lesión o enfermedad":""}`);});
  sem=recClamp(sem,12);if(sem)F.push({k:"semana",v:sem,t:fal.join(", ")});
  // partido anterior: su nota frente a la media del equipo ese día
  let par=0;const pt=[];C.conNota.forEach((f,i)=>{const p_=ANA.partidos[f.id];const v=p_.nota[m];if(v==null)return;const med=anaNotaMedia(p_);par+=(v-med)*(i?0.75:1.5);pt.push(`${String(v).replace(".",",")} contra ${f.rival.split(/[-·]/)[0].trim()} (media ${med.toFixed(1).replace(".",",")})`);});
  par=recClamp(par,6);if(pt.length)F.push({k:"partido",v:par,t:`nota ${pt.join("; ")}`});
  // temporada: nota media (3 o más) y, arriba, goles y asistencias por 90′ (con 270′ o más)
  let tem=0;const tt=[];const N=typeof anaNotas==="function"?anaNotas(m):[];if(N.length>=3){const d=N.reduce((a,o)=>a+(o.v-o.med),0)/N.length;tem+=recClamp(d,3);tt.push(`nota media ${recF(d)} sobre el equipo en ${N.length} partidos`);}
  if(REC_ATK.includes(role)){const t=C.T[m];if(t&&t.min>=270){const ga=(t.goles+t.asist)/t.min*90;const pool=Object.values(C.T).filter(x=>x.min>=270&&x.goles+x.asist>0);const mu=pool.length?pool.reduce((a,x)=>a+(x.goles+x.asist)/x.min*90,0)/pool.length:0;
    const v=recClamp((ga-mu)*4,2);if(Math.abs(v)>=0.2){tem+=v;tt.push(`${t.goles} goles y ${t.asist} asistencias en ${t.min}′`);}}}
  if(tt.length)F.push({k:"temporada",v:tem,t:tt.join("; ")});
  // rival
  let riv=0;const rt=[];C.riv.forEach(R=>{if(!R.roles.includes(role))return;const xs=R.at.map(([s,l])=>plVal(m,s,l)).filter(x=>x!=null);if(!xs.length)return;
    const v=(xs.reduce((a,b)=>a+b,0)/xs.length-(R.at[0][1]==="Z"?6:recTeamMean(R.at)))*R.w;if(Math.abs(v)<0.3)return;riv+=v;rt.push(R);});
  riv=recClamp(riv,5);if(rt.length&&Math.abs(riv)>=0.1)F.push({k:"rival",v:riv,t:recRivTxt(rt,true)});
  // continuidad: titular en el último partido
  const pc=C.prev&&ANA.partidos[C.prev.id];if(pc&&pc.conv&&pc.conv[m]==="T")F.push({k:"cont",v:2,t:`titular contra ${C.prev.rival.split(/[-·]/)[0].trim()}`});
  return {tot:F.reduce((a,x)=>a+x.v,0),F};}

// ---------------------------------------------------------------- avisos (no restan)
function recAvisos(m,C){const out=[];
  if(typeof PSI!=="undefined"){const reg=PSI.cond.reg.filter(r=>r.m===m&&C.prev&&r.fecha>C.prev.fecha).map(r=>(PS_COND.find(x=>x[0]===r.t)||[0,r.t])[1].toLowerCase());
    const fa=C.days.filter(d=>{const c=(AUS.reg[d]||{})[m];return c==="F"||c==="P";}).map(d=>`${(AUS.reg[d]||{})[m]==="P"?"plantón":"falta sin avisar"} el ${entFmt(d).split(" ")[0]}`);
    if(reg.length||fa.length)out.push({k:"cond",t:`Conducta desde el último partido: ${[...fa,...reg].join(", ")}`});
    else if(typeof psAvisos==="function"){const a=psAvisos(m).find(x=>x.k==="cond");if(a)out.push({k:"cond",t:a.t});}
    const cons=PSI.cond.cons&&PSI.cond.cons[m];if(cons)out.push({k:"cond",t:`Decisión apuntada: ${cons}`});}
  if(C.days.some(d=>(AUS.reg[d]||{})[m]==="L"))out.push({k:"fis",t:"Viene de lesión o enfermedad esta semana: confirma que está bien"});
  if(typeof fisWeekLoad==="function"&&PLN.cal){const n=fisWeekN();[n,n-1].forEach(k=>{const L=fisWeekLoad(m,k),ch=fisChronic(m,k);if(L!=null&&ch&&L/ch>=1.3&&!out.some(o=>o.k==="pico"))out.push({k:"pico",t:`Pico de carga en la semana ${k} (+${Math.round((L/ch-1)*100)} %)`});});}
  return out;}

// ---------------------------------------------------------------- el once recomendado (mismo reparto que «Proponer», con la puntuación completa)
function recCompute(){const L=lu();const pos=SYS[sys].pos;const pool=DATA.players.filter(avail);const C=recCtx();
  const S=pos.map(ps=>pool.map(pl=>{const role=L[ps.id].role;const gkBad=(ps.id==="POR")!==(pl.dem==="POR");return gkBad?{tot:-1000,F:[]}:recScore(pl,role,C);}));
  const cost=S.map(row=>row.map(x=>-x.tot));while(cost[0]&&cost[0].length<pos.length)cost.forEach(c=>c.push(5000));
  const a=hungarian(cost);const pick=pos.map((ps,i)=>a[i]>=0&&pool[a[i]]?a[i]:-1);
  // incompatibilidades: sale el que menos puntúa y entra el mejor que quede para ese puesto
  for(let g=0;g<6;g++){let fixed=false;
    for(let i=0;i<pos.length&&!fixed;i++)for(let j=i+1;j<pos.length&&!fixed;j++){const A=pool[pick[i]],B=pool[pick[j]];if(!A||!B||!incompatFor(A.name,B.name,pos[i],pos[j]))continue;
      const k=S[i][pick[i]].tot<S[j][pick[j]].tot?i:j;const used=new Set(pick);
      const alt=pool.map((pl,x)=>[x,S[k][x].tot]).filter(([x,t])=>!used.has(x)&&t>-500).sort((p,q)=>q[1]-p[1])[0];if(alt){pick[k]=alt[0];fixed=true;}}
    if(!fixed)break;}
  const used=new Set(pick);
  const rows=pos.map((ps,i)=>{const role=L[ps.id].role;const ch=pick[i]>=0?pool[pick[i]]:null;const sc=ch?S[i][pick[i]]:null;
    const alt=pool.map((pl,x)=>[x,S[i][x]]).filter(([x,s])=>!used.has(x)&&s.tot>-500).sort((p,q)=>q[1].tot-p[1].tot)[0];
    const cur=L[ps.id].player;const ci=pool.findIndex(pl=>pl.name===cur);
    return {ps,role,m:ch?ch.name:null,sc,alt:alt?{m:pool[alt[0]].name,sc:alt[1]}:null,cur,curSc:ci>=0?S[i][ci]:null,av:ch?recAvisos(ch.name,C):[]};});
  // cambios frente al once del último partido
  const pc=C.prev&&ANA.partidos[C.prev.id];const last=pc&&pc.conv?Object.keys(pc.conv).filter(m=>pc.conv[m]==="T"):[];
  const xi=rows.map(r=>r.m).filter(Boolean);
  return {C,rows,entran:last.length?xi.filter(m=>!last.includes(m)):[],salen:last.filter(m=>!xi.includes(m)),last};}

// ---------------------------------------------------------------- pintar
const REC_K={rol:"Rol",semana:"Semana",partido:"Último partido",temporada:"Temporada",rival:"Rival",cont:"Continuidad"};
// «presionan alto: cuenta A» + «presionan alto: cuenta B» → «presionan alto: cuenta A y B»
function recRivTxt(L,raw){const e=raw?(x=>x):esc;const g=[];L.forEach(r=>{const [h,t]=r.t.split(": ");const x=g.find(y=>y.h===h);const v=t.replace(/^cuenta /,"");if(x){if(!x.v.includes(v))x.v.push(v);}else g.push({h,v:[v]});});
  return g.map(x=>`${e(x.h)}: cuenta ${e(x.v.length>1?x.v.slice(0,-1).join(", ")+" y "+x.v[x.v.length-1]:x.v[0])}`).join(" · ");}
function recChips(sc){return sc.F.filter(x=>x.k!=="rol"&&Math.abs(x.v)>=0.1).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)).map(x=>`<span class="rcch ${x.v>=0?"up":"dn"}" title="${esc(x.t)}">${REC_K[x.k]} ${recF(x.v)}</span>`).join("");}
function recWhy(sc){const xs=sc.F.filter(x=>x.k!=="rol"&&Math.abs(x.v)>=0.5).sort((a,b)=>Math.abs(b.v)-Math.abs(a.v)).slice(0,2);const r=sc.F.find(x=>x.k==="rol");return [r?r.t:"",...xs.map(x=>x.t)].filter(Boolean).join(" · ");}
function renderRec(){const box=$("#recBox");if(!box)return;box.hidden=!recOpen;if(!recOpen){box.innerHTML="";return;}
  if(!DATA||DATA.source!=="excel"){box.innerHTML=`<div class="adh"><h2>Recomendación de once</h2><button type="button" class="btn" data-rec="close">Cerrar</button></div><p class="muted">Carga el Excel de plantilla para recomendar con tus jugadores.</p>`;return;}
  const R=recCompute();const C=R.C;const nx=C.next;
  const sinNota=!C.conNota.length||(C.prev&&C.conNota[0].id!==C.prev.id);
  const avAll=R.rows.filter(r=>r.av.length);
  box.innerHTML=`<div class="adh"><div><div class="kicker">${nx?`${esc(nx.j)} · ${esc(nx.rival)} · ${esc(entFmt(nx.fecha))}`:"Sin próximo partido"} · ${esc(sys)}</div><h2>Once recomendado${hlp("Pesan el rol, la semana, la nota del último partido, la temporada, el rival y la continuidad. La conducta y el físico solo avisan. Los roles son los que tienes elegidos en el campo.","Cómo se recomienda")}</h2></div>
      <div class="arow"><button type="button" class="btn primary" data-rec="apply">Ponerlo en el campo</button><button type="button" class="btn" data-rec="close">Cerrar</button></div></div>
    ${recMsg?`<p class="rcmsg">${esc(recMsg)}</p>`:""}
    <p class="muted rcnote">${C.days.length} entreno${C.days.length===1?"":"s"} desde ${C.prev?`el partido con ${esc(C.prev.rival.split(/[-·]/)[0].trim())}`:"el último partido"}${C.riv.length?"":" · el rival no tiene rasgos en su scouting"}.</p>
    ${sinNota?`<p class="rcwarn">El último partido no tiene notas: ponlas en Analista para que cuente la forma.</p>`:""}
    ${C.riv.length?`<p class="rcriv"><b>Del rival:</b> ${recRivTxt(C.riv)}.</p>`:""}
    <div class="rctbl" role="table" aria-label="Once recomendado por puesto">
      <div class="rcr hdr" role="row"><span>Puesto</span><span>Recomendado</span><span>Por qué</span><span>Alternativa</span><span>En el campo</span></div>
      ${R.rows.map(r=>{const mg=r.alt&&r.sc?r.sc.tot-r.alt.sc.tot:null;const diff=r.cur&&r.cur!==r.m;
        return `<div class="rcr${diff?" diff":""}" role="row"><span class="rcp"><b>${esc(r.ps.lab||r.ps.id)}</b><small>${esc(ROLE_NAME[r.role]||r.role)}</small></span>
          <span class="rcm">${r.m?`<b>${esc(shortName(r.m))}</b><small>${Math.round(r.sc.tot)} pts</small>`:"<b>—</b>"}${r.av.map(a=>`<i class="rcav ${a.k}" title="${esc(a.t)}">${a.k==="cond"?"Conducta":a.k==="pico"?"Carga":"Físico"}</i>`).join("")}</span>
          <span class="rcw">${r.sc?`<span>${esc(recWhy(r.sc))}</span><span class="rcchs">${recChips(r.sc)}</span>`:""}</span>
          <span class="rca">${r.alt?`${esc(shortName(r.alt.m))} <small class="${mg<3?"close":""}">${mg<3?"casi empate":"−"+Math.round(mg)}</small>`:"—"}</span>
          <span class="rcc">${diff?`${esc(shortName(r.cur))}${r.curSc?` <small>${Math.round(r.curSc.tot)}</small>`:""} <button type="button" class="btn sm" data-rec="put" data-pos="${esc(r.ps.id)}" data-m="${esc(r.m)}">Poner a ${esc(shortName(r.m))}</button>`:r.cur?`<small class="muted">el mismo</small>`:"—"}</span></div>`;}).join("")}
    </div>
    ${R.last.length?`<div class="rcchg"><b>Frente al once ${C.prev?`contra ${esc(C.prev.rival.split(/[-·]/)[0].trim())}`:"anterior"}:</b> ${R.entran.length||R.salen.length?`entran ${R.entran.map(m=>{const r=R.rows.find(x=>x.m===m);const w=r?recWhy(r.sc).split(" · ").slice(1).join(" · "):"";return `<b>${esc(shortName(m))}</b>${w?` <small class="muted">(${esc(w)})</small>`:""}`;}).join(", ")||"nadie"}; salen ${R.salen.map(m=>{const r=R.rows.find(x=>x.cur===m&&x.curSc);const neg=r?r.curSc.F.filter(x=>x.v<=-1&&x.k!=="rol").map(x=>x.t):[];
        return `<b>${esc(shortName(m))}</b>${unavailable.has(m)?` <small class="muted">(no disponible)</small>`:neg.length?` <small class="muted">(${esc(neg.join("; "))})</small>`:""}`;}).join(", ")||"nadie"}.`:"repite el mismo once."}</div>`:""}
    ${avAll.length?`<ul class="rcavl">${avAll.map(r=>`<li><b>${esc(shortName(r.m))}:</b> ${esc(r.av.map(a=>a.t).join(" · "))}</li>`).join("")}</ul>`:""}`;}
function recShow(){recOpen=true;recMsg="";renderRec();const b=$("#recBox");if(b)b.scrollIntoView({behavior:"smooth",block:"start"});}

// ---------------------------------------------------------------- montaje en Jornada
(()=>{const v=$("#viewOnce");if(!v)return;const box=document.createElement("section");box.className="card rec";box.id="recBox";box.hidden=true;box.setAttribute("aria-live","polite");
  const main=v.querySelector(".main");v.insertBefore(box,main);
  const b=$("#btnAuto");if(b){b.textContent="Recomendar once";b.title="Recomienda un once con el rol, la semana, el último partido, el rival y la continuidad; tú decides";}
  box.addEventListener("click",e=>{const t=e.target.closest("[data-rec]");if(!t)return;const a=t.dataset.rec;
    if(a==="close"){recOpen=false;renderRec();return;}
    if(a==="apply"){const R=recCompute();const L=lu();R.rows.forEach(r=>{if(r.m)L[r.ps.id].player=r.m;});save();recMsg="Once puesto en el campo. Puedes seguir cambiando a mano.";render();return;}
    if(a==="put"){const L=lu();const id=t.dataset.pos,m=t.dataset.m;const other=Object.keys(L).find(k=>L[k].player===m);if(other&&other!==id)L[other].player=L[id].player;L[id].player=m;save();recMsg="";render();return;}});
  // si cambias sistema, roles o disponibles con la recomendación abierta, se recalcula
  const _render=render;render=function(){_render.apply(this,arguments);if(recOpen)renderRec();};
})();
