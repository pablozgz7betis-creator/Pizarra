// ================================================================ ANALISTA: partidos, jugadores y liga
// Datos en «pizarraAna.v1» (se sincroniza). Los resultados de J1-J9 salen del Excel de planificación mientras no se editen aquí.
const LSAN="pizarraAna.v1",ANA_DUR=90,ANA_US="Stadium Casablanca";
let ANA={v:1,partidos:{},base:null,liga:{res:{}}},anaSub="partidos",anaSel=null,anaParse=null,anaMsg="",anaPlSel="",anaSort="min";
function loadAna(){try{const s=JSON.parse(localStorage.getItem(LSAN)||"null");if(s&&typeof s==="object"){ANA={v:1,partidos:s.partidos||{},base:s.base||null,liga:{res:(s.liga&&s.liga.res)||{}}};}}catch(e){}}
function saveAna(){try{localStorage.setItem(LSAN,JSON.stringify(ANA));}catch(e){anaMsg="No se ha podido guardar en este dispositivo.";}}
const ANA_PRIO=[["equipo","Ser un equipo"],["areas","Las dos áreas"],["cober","Coberturas ante balón largo"]];
const ANA_IND=[["llegNos","Llegadas al área"],["ocNos","Ocasiones claras"],["roboAlto","Robos altos"],["perdSal","Pérdidas en salida"],["abpNos","ABP a favor con peligro"],
  ["llegEllos","Llegadas suyas"],["ocEllos","Ocasiones suyas"],["superan","Superan nuestra presión"],["largo2","Ganan el largo o la 2ª"],["contra","Transiciones suyas con peligro"],["abpEllos","ABP en contra con peligro"]];
// acciones individuales: las columnas del Excel ESTADÍSTICAS PARTIDO
const ANA_ACC=[["oca","Genera ocasión"],["desc","Descarga"],["ter","3er hombre"],["salta","Pase que salta líneas"],["pmg","Pérdida que genera (marca)"],["rpa","Robo en presión alta"],["pps","Pérdida en pase de salida"],
  ["pcp","Pérdida en campo propio"],["rpv","Recuperación y pase vertical"],["ptp","Presión tras pérdida"],["robo","Robo"],["anti","Anticipación"],["rclave","Robo clave"],["cob","Cobertura"],["lleg","Llegada de 2ª línea"]];
const ANA_ACC_GK=[["parada","Parada"],["bma","Balón muerto en el área"],["salOk","Salida con éxito"],["salKo","Salida con error"],["salLib","Salida de líbero"],["aereo","Aéreo ganado"]];

// ---------------------------------------------------------------- partidos de la temporada (calendario + amistosos)
function anaFixtures(){const C=PLN.cal;const out=[];if(!C)return out;
  (C.sessions||[]).forEach(se=>{const m=/^(J\d+)\s*·\s*(.+?)\s*\((CASA|FUERA)\)\s*$/i.exec(se.match||"");if(!m||stcRetirado(m[2]))return;
    const n=weekOfDate(se.date);const wm=typeof wkMatch==="function"&&n?wkMatch(n):null;
    out.push({id:m[1],j:m[1],rival:anaRival(m[2]),casa:/casa/i.test(m[3]),fecha:wm?wm.date:se.date,hora:wm&&wm.hora||"",n});});
  Object.values(ANA.partidos).filter(p=>p.amistoso).forEach(p=>out.push({id:p.id,j:"Amistoso",rival:p.rival,casa:p.casa,fecha:p.fecha,amistoso:true}));
  return out.sort((a,b)=>a.fecha<b.fecha?-1:1);}
function anaRival(name){try{const r=rvRows().find(x=>{const a=stcNorm(x.rival),b=stcNorm(name);return a&&(b.includes(a)||a.includes(b)||stcTokens(x.rival).every(t=>b.includes(t)));});return r?r.rival:name;}catch(e){return name;}}
// resultado: el de la app; si no hay, el del Excel de planificación (escrito local-visitante)
function anaRes(f){const p=ANA.partidos[f.id];if(p&&p.gf!=null&&p.gc!=null)return {gf:p.gf,gc:p.gc,src:"app"};
  const r=f.n&&PLN.plan&&PLN.plan.sem[f.n]&&PLN.plan.sem[f.n].res;const m=/^(\d+)\s*-\s*(\d+)$/.exec(String(r||"").trim());if(!m)return null;
  const a=+m[1],b=+m[2];return f.casa?{gf:a,gc:b,src:"excel"}:{gf:b,gc:a,src:"excel"};}
const anaOut=r=>r?(r.gf>r.gc?"G":r.gf<r.gc?"P":"E"):"";
function anaPart(id){const p=ANA.partidos[id]||(ANA.partidos[id]={id,notas:""});["conv","ind","prio","acc","nota"].forEach(k=>{p[k]=p[k]||{};});["cambios","goles","tarj"].forEach(k=>{p[k]=p[k]||[];});return p;}

// ---------------------------------------------------------------- minutos y totales por jugador
function anaMinutes(p){const out={};if(!p)return out;const conv=p.conv||{};
  Object.entries(conv).forEach(([m,st])=>{if(st==="T")out[m]={ini:0,fin:ANA_DUR};});
  (p.cambios||[]).forEach(c=>{const mi=Math.max(0,Math.min(ANA_DUR,+c.min||0));if(c.sale&&out[c.sale])out[c.sale].fin=Math.min(out[c.sale].fin,mi);if(c.entra){out[c.entra]={ini:mi,fin:ANA_DUR};}});
  (p.tarj||[]).forEach(t=>{if((t.tipo==="R"||t.tipo==="AA")&&out[t.m]){out[t.m].fin=Math.min(out[t.m].fin,Math.max(out[t.m].ini,+t.min||ANA_DUR));}});
  const r={};Object.entries(out).forEach(([m,o])=>{r[m]=Math.max(0,o.fin-o.ini);});return r;}
function anaTotals(){const T={};const z=()=>({pj:0,tit:0,min:0,goles:0,asist:0,ama:0,dama:0,roja:0,acc:{},src:""});
  const B=ANA.base&&ANA.base.players||{};Object.entries(B).forEach(([m,b])=>{const t=T[m]=z();["pj","min","goles","asist","ama","dama","roja"].forEach(k=>t[k]=b[k]||0);t.acc={...(b.acc||{})};t.src="excel";});
  const hasta=anaCorte();
  anaFixtures().forEach(f=>{const p=ANA.partidos[f.id];if(!p||(hasta&&f.fecha<=hasta))return;const M=anaMinutes(p);
    Object.entries(M).forEach(([m,mi])=>{const t=T[m]=T[m]||z();if(mi>0)t.pj++;if((p.conv||{})[m]==="T")t.tit++;t.min+=mi;});
    (p.goles||[]).forEach(g=>{if(g.m&&g.m!=="pp"){(T[g.m]=T[g.m]||z()).goles++;}if(g.as){(T[g.as]=T[g.as]||z()).asist++;}});
    (p.tarj||[]).forEach(x=>{const t=T[x.m]=T[x.m]||z();if(x.tipo==="A")t.ama++;else if(x.tipo==="AA")t.dama++;else if(x.tipo==="R")t.roja++;});
    Object.entries(p.acc||{}).forEach(([m,a])=>{const t=T[m]=T[m]||z();Object.entries(a).forEach(([k,v])=>{t.acc[k]=(t.acc[k]||0)+v;});});});
  return T;}

// notas 1-10 por partido (las pone el entrenador al ver el vídeo)
function anaNotaMedia(p){const v=Object.values((p&&p.nota)||{}).filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+b,0)/v.length:null;}
function anaNotas(m){return anaFixtures().map(f=>{const p=ANA.partidos[f.id];const v=p&&p.nota?p.nota[m]:null;return v!=null?{f,v,med:anaNotaMedia(p)}:null;}).filter(Boolean);}
// ---------------------------------------------------------------- importar el acumulado del Excel de plantilla (ESTADÍSTICAS PARTIDO)
function anaFromWorkbook(wb,match){if(!match||ANA.base)return 0;const R=sheetRows(wb,"ESTADÍSTICAS PARTIDO");if(!R)return 0;
  const n=v=>num(v)||0;const P={};let mode="campo",cnt=0;
  R.forEach(r=>{if(!r||r[0]==null)return;const a=String(r[0]).trim();if(/^PORTEROS$/i.test(a)){mode="por";return;}if(/^(jugador|portero)$/i.test(a))return;
    const m=match(a);if(!m)return;const o=P[m]=P[m]||{pj:0,min:0,goles:0,asist:0,ama:0,dama:0,roja:0,acc:{}};
    o.pj=n(r[3]);o.min=n(r[4]);
    if(mode==="campo"){o.goles=n(r[6]);o.asist=n(r[8]);ANA_ACC.forEach(([k],i)=>{const v=n(r[10+i]);if(v)o.acc[k]=v;});o.ama=n(r[25]);o.dama=n(r[26]);o.roja=n(r[27]);}
    else{o.gc=n(r[6]);o.cero=n(r[8]);[["parada",10],["bma",13],["salOk",14],["salKo",15],["salLib",17],["aereo",18]].forEach(([k,c])=>{const v=n(r[c]);if(v)o.acc[k]=v;});}
    cnt++;});
  // el acumulado del Excel llega hasta Racing (J10): lo de La Cartuja en adelante se registra en la app (Pablo, 8-dic)
  if(!cnt)return 0;ANA.base={hastaJ:"J10",players:P};saveAna();return cnt;}
// fecha de corte del acumulado: los partidos hasta ese día ya están dentro del Excel
function anaCorte(){const b=ANA.base;if(!b)return "";if(b.hastaJ){const f=anaFixtures().find(x=>x.id===b.hastaJ);if(f)return f.fecha;}return b.hasta||"";}

// ---------------------------------------------------------------- liga
function ligaTeams(){const rows=(typeof rvRows==="function"?rvRows():[]).map(r=>r.rival);const T=[{id:ANA_US,names:[ANA_US]}];
  rows.forEach(r=>T.push({id:r,names:[r]}));
  (PLN.cal?PLN.cal.weeks:[]).forEach(w=>{if(!/^J\d+$/.test(w.jor||""))return;const nm=w.rival.replace(/\s*\((Casa|Fuera)\)\s*$/i,"");const id=anaRival(nm);const t=T.find(x=>x.id===id);if(t&&!t.names.includes(nm))t.names.push(nm);});
  const SUF=new Set(["c","d","f","u","a","at","cf","cd","ud","ad","sd","fc","club","futbol","deportivo","deportiva","b","efb","e","de","la","el","del","sad","-"]);
  const words=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[–—]/g,"-").replace(/-/g," - ").replace(/[^a-z0-9\- ]+/g," ").split(/\s+/).filter(Boolean);
  T.forEach(t=>{t.tok={};t.names.forEach(n=>words(n).forEach(w=>{t.tok[w]=Math.max(t.tok[w]||0,words(n).filter(x=>x===w).length);}));});
  const cnt={};T.forEach(t=>Object.keys(t.tok).forEach(w=>{cnt[w]=(cnt[w]||0)+1;}));
  T.forEach(t=>{t.dist=new Set(Object.keys(t.tok).filter(w=>cnt[w]===1&&w.length>=4&&!SUF.has(w)&&!/^\d+$/.test(w)));});
  return {T,SUF,words};}
// lee el texto de una jornada copiada de la federación: «EQUIPO 2 - 1 EQUIPO»
function ligaParseText(text){const {T,SUF,words}=ligaTeams();const W=words(text);const ev=[];let i=0;
  const jm=/jornada\s+(\d+)/i.exec(text);
  while(i<W.length){let hit=null;
    for(const t of T){if(!(W[i] in t.tok))continue;for(let j=i;j<Math.min(W.length,i+3);j++){if(t.dist.has(W[j])){hit=t;break;}if(!(W[j] in t.tok))break;}if(hit)break;}
    if(hit){const used={};let k=i;while(k<W.length){const w=W[k];if(w in hit.tok&&(used[w]||0)<hit.tok[w]){used[w]=(used[w]||0)+1;k++;continue;}if(SUF.has(w)&&!/^\d+$/.test(w)&&w!=="-"){k++;continue;}if(w==="-"&&k+1<W.length&&!/^\d+$/.test(W[k+1])){k++;continue;}break;}
      ev.push({t:"team",id:hit.id,a:i,b:k-1});i=k;continue;}
    if(/^\d{1,2}$/.test(W[i]))ev.push({t:"num",v:+W[i],a:i,b:i});else if(W[i]==="-")ev.push({t:"dash",a:i,b:i});
    i++;}
  const res=[];
  for(let x=0;x+4<ev.length;x++){const [A,n1,d,n2,B]=ev.slice(x,x+5);
    if(A.t==="team"&&n1.t==="num"&&d.t==="dash"&&n2.t==="num"&&B.t==="team"&&A.id!==B.id&&n1.a===A.b+1&&d.a===n1.a+1&&n2.a===d.a+1&&B.a===n2.a+1)res.push({h:A.id,a:B.id,gh:n1.v,ga:n2.v});}
  return {j:jm?+jm[1]:null,res};}
// tabla: nuestros partidos salen de «Partidos»; el retirado no cuenta
function ligaTable(){const {T}=ligaTeams();const rows={};T.forEach(t=>{if(!stcRetirado(t.id))rows[t.id]={id:t.id,pj:0,g:0,e:0,p:0,gf:0,gc:0,pts:0,last:[]};});
  const games=[];Object.entries(ANA.liga.res).forEach(([j,L])=>(L||[]).forEach(r=>{if(r.h!==ANA_US&&r.a!==ANA_US)games.push({...r,j:+j});}));
  anaFixtures().filter(f=>!f.amistoso).forEach(f=>{const r=anaRes(f);if(!r)return;const j=+f.j.slice(1);games.push(f.casa?{h:ANA_US,a:f.rival,gh:r.gf,ga:r.gc,j}:{h:f.rival,a:ANA_US,gh:r.gc,ga:r.gf,j});});
  games.sort((a,b)=>a.j-b.j).forEach(g=>{const H=rows[g.h],A=rows[g.a];if(!H||!A)return;
    H.pj++;A.pj++;H.gf+=g.gh;H.gc+=g.ga;A.gf+=g.ga;A.gc+=g.gh;
    if(g.gh>g.ga){H.g++;A.p++;H.pts+=3;H.last.push("G");A.last.push("P");}else if(g.gh<g.ga){A.g++;H.p++;A.pts+=3;H.last.push("P");A.last.push("G");}else{H.e++;A.e++;H.pts++;A.pts++;H.last.push("E");A.last.push("E");}});
  const out=Object.values(rows).sort((a,b)=>b.pts-a.pts||(b.gf-b.gc)-(a.gf-a.gc)||b.gf-a.gf||a.id.localeCompare(b.id));
  // la tabla solo es real si el resto de equipos lleva casi los mismos partidos que nosotros
  const us=rows[ANA_US];out.completa=!!us&&out.every(r=>r.pj>=us.pj-1);return out;}
function ligaPos(){const t=ligaTable();return t.completa?t.findIndex(r=>r.id===ANA_US)+1:0;}

// ---------------------------------------------------------------- gráficos sencillos (SVG)
function anaSpark(vals,max,cls,lab){const n=vals.length;if(!n)return "";const W=260,H=54,p=6;const x=i=>p+(n===1?0:(W-2*p)*i/(n-1)),y=v=>H-p-(H-2*p)*(v/max);
  const pts=vals.map((v,i)=>v==null?null:[x(i),y(v)]);let d="";pts.forEach((q,i)=>{if(!q)return;d+=(d&&pts[i-1]?"L":"M")+q[0].toFixed(1)+" "+q[1].toFixed(1);});
  return `<svg class="aspark ${cls}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(lab)}"><line x1="${p}" y1="${y(max/2)}" x2="${W-p}" y2="${y(max/2)}" class="mid"/><path d="${d}"/>${pts.map(q=>q?`<circle cx="${q[0]}" cy="${q[1]}" r="2.6"/>`:"").join("")}</svg>`;}
function anaBars(fx){const L=fx.map(f=>({f,r:anaRes(f)})).filter(o=>o.r);if(!L.length)return "";const W=Math.max(260,L.length*26),H=110,mid=55,u=10;
  return `<svg class="abars" viewBox="0 0 ${W} ${H}" role="img" aria-label="Goles a favor y en contra por partido"><line x1="0" y1="${mid}" x2="${W}" y2="${mid}" class="axis"/>${L.map((o,i)=>{const x=8+i*26;const out=anaOut(o.r);
    return `<g><rect x="${x}" y="${mid-o.r.gf*u}" width="10" height="${o.r.gf*u}" class="gf"/><rect x="${x}" y="${mid}" width="10" height="${o.r.gc*u}" class="gc"/><text x="${x+5}" y="${H-2}" text-anchor="middle" class="t ${out}">${esc(o.f.j==="Amistoso"?"A":o.f.j.slice(1))}</text><title>${esc(o.f.j)} · ${esc(o.f.rival)}: ${o.r.gf}-${o.r.gc}</title></g>`;}).join("")}</svg>`;}

// ---------------------------------------------------------------- pintar
function anaPlayers(){const o=(typeof JUG!=="undefined"&&JUG&&JUG.order)||[];const ix=m=>{const i=o.indexOf(m);return i<0?999:i;};return (DATA&&DATA.source==="excel"?DATA.players.map(p=>p.name):[]).sort((a,b)=>ix(a)-ix(b));}
const anaGK=m=>{const p=DATA&&DATA.players?DATA.players.find(x=>x.name===m):null;return p&&p.dem==="POR";};
const anaFecha=iso=>typeof entFmt==="function"?entFmt(iso):iso;
function renderAnalista(){const box=$("#viewAnalista");if(!box)return;
  const head=anaMsg?`<div class="banner"><b>Aviso.</b><span>${esc(anaMsg)}</span></div>`:"";anaMsg="";
  if(!PLN.cal){box.innerHTML=head+`<div class="banner"><b>Falta el calendario.</b><span>Carga el Excel del calendario de la temporada para ver los partidos.</span></div>`;return;}
  box.innerHTML=head+(anaSub==="liga"?anaLigaHtml():anaSub==="jugadores"?anaJugHtml():anaPartidosHtml());}
function anaPartidosHtml(){const fx=anaFixtures();const hoy=entIso(new Date());const jug=fx.filter(f=>anaRes(f));const R=jug.map(f=>anaRes(f));
  const g=R.filter(r=>r.gf>r.gc).length,e=R.filter(r=>r.gf===r.gc).length,p=R.filter(r=>r.gf<r.gc).length;const liga=jug.filter(f=>!f.amistoso).map(anaRes);
  const pts=liga.reduce((a,r)=>a+(r.gf>r.gc?3:r.gf===r.gc?1:0),0);const gf=R.reduce((a,r)=>a+r.gf,0),gc=R.reduce((a,r)=>a+r.gc,0);
  const pos=ligaPos();const sel=anaSel&&fx.find(f=>f.id===anaSel);
  const pr=ANA_PRIO.map(([k,t])=>[t,fx.map(f=>{const v=ANA.partidos[f.id]&&ANA.partidos[f.id].prio[k];return v?+v:null;})]);
  const oc=[fx.map(f=>{const i=ANA.partidos[f.id]&&ANA.partidos[f.id].ind;return i&&i.ocNos!=null?i.ocNos:null;}),fx.map(f=>{const i=ANA.partidos[f.id]&&ANA.partidos[f.id].ind;return i&&i.ocEllos!=null?i.ocEllos:null;})];
  const hasPr=pr.some(([,v])=>v.some(x=>x!=null)),hasOc=oc.some(v=>v.some(x=>x!=null));
  return `<section class="card asum"><div class="asumg">
      <div class="stat"><div class="v">${pts}</div><div class="k">puntos de liga${pos?` · ${pos}º`:""}</div></div>
      <div class="stat"><div class="v">${g}-${e}-${p}</div><div class="k">ganados, empatados, perdidos</div></div>
      <div class="stat"><div class="v">${gf}:${gc}</div><div class="k">goles a favor y en contra</div></div>
      <div class="stat"><div class="v racha">${jug.slice(-5).map(f=>`<i class="${anaOut(anaRes(f))}">${anaOut(anaRes(f))}</i>`).join("")||"–"}</div><div class="k">últimos 5</div></div></div>
    <div class="acharts"><div><h3>Goles por partido</h3>${anaBars(jug)||`<p class="muted">Sin resultados.</p>`}</div>
      ${hasPr?`<div><h3>Las 3 prioridades <span class="muted">(1-5 por partido)</span></h3>${pr.map(([t,v],i)=>`<div class="aprio"><span>${esc(t)}</span>${anaSpark(v,5,"p"+i,t)}</div>`).join("")}</div>`:""}
      ${hasOc?`<div><h3>Ocasiones claras</h3><div class="aprio"><span>Nuestras</span>${anaSpark(oc[0],Math.max(5,...oc[0].filter(x=>x!=null)),"p0","Ocasiones nuestras")}</div><div class="aprio"><span>Suyas</span>${anaSpark(oc[1],Math.max(5,...oc[1].filter(x=>x!=null)),"p2","Ocasiones suyas")}</div></div>`:""}</div></section>
    <div class="amain"><section class="card alist" aria-label="Partidos">${fx.map(f=>{const r=anaRes(f);const p=ANA.partidos[f.id];const has=p&&Object.keys(p.conv||{}).length;
      return `<button type="button" class="am${anaSel===f.id?" sel":""}${f.fecha>hoy?" fut":""}" data-am="${esc(f.id)}"><span class="amj">${esc(f.j==="Amistoso"?"Am.":f.j)}</span><span class="amr">${stcCrest(f.rival)}<b>${esc(f.rival)}</b><small>${esc(anaFecha(f.fecha))} · ${f.casa?"casa":"fuera"}</small></span>
        <span class="ams ${anaOut(r)}">${r?`${r.gf}-${r.gc}`:f.fecha>hoy?"":"–"}</span><span class="amf">${has?"✓":""}</span></button>`;}).join("")}
      <div class="amadd"><button type="button" class="btn" data-aact="amistoso">Añadir amistoso</button></div></section>
      <section class="card adet" id="anaDet">${sel?anaMatchHtml(sel):`<p class="muted">Elige un partido para registrar el resultado, la convocatoria, los minutos y el análisis.</p>`}</section></div>`;}
function anaMatchHtml(f){const p=anaPart(f.id);const r=anaRes(f);const ms=anaPlayers();const M=anaMinutes(p);const conv=p.conv||{};
  const hasta=anaCorte();const enBase=hasta&&f.fecha<=hasta;
  const played=ms.filter(m=>M[m]>0);const tit=ms.filter(m=>conv[m]==="T"),sup=ms.filter(m=>conv[m]==="S");
  const opt=(L,v,empty)=>`<option value="">${empty||"—"}</option>`+L.map(m=>`<option value="${esc(m)}"${m===v?" selected":""}>${esc(shortName(m))}</option>`).join("");
  const nG=(p.goles||[]).length;const live=typeof RVS!=="undefined"&&RVS.live&&RVS.live.ev&&RVS.live.ev.length;
  return `<div class="adh"><div><div class="kicker">${esc(f.j)} · ${esc(anaFecha(f.fecha))}${f.hora?" · "+esc(f.hora):""} · ${f.casa?"en casa":"fuera"}</div><h2>${stcCrest(f.rival)}${esc(f.rival)}</h2></div>
      <div class="ares"><label>Nosotros<input type="number" min="0" max="30" inputmode="numeric" data-af="gf" value="${p.gf??(r?r.gf:"")}"></label><span>–</span><label>Ellos<input type="number" min="0" max="30" inputmode="numeric" data-af="gc" value="${p.gc??(r?r.gc:"")}"></label></div></div>
    ${r&&r.src==="excel"&&p.gf==null?`<p class="note">Resultado del Excel de planificación. Si lo cambias aquí, manda el de la app.</p>`:""}
    ${f.amistoso?`<div class="arow"><label class="f">Rival<input class="txtin" data-af="rival" value="${esc(f.rival)}"></label><label class="f">Fecha<input class="txtin" type="date" data-af="fecha" value="${esc(f.fecha)}"></label><label class="chk"><input type="checkbox" data-af="casa"${f.casa?" checked":""}> En casa</label><button type="button" class="btn" data-aact="delam">Borrar amistoso</button></div>`:""}
    <div class="ablk"><h3>Las 3 prioridades <span class="muted">· nota del 1 al 5</span></h3><div class="aprios">${ANA_PRIO.map(([k,t])=>`<div class="apr"><span>${esc(t)}</span><div class="seg" role="group" aria-label="${esc(t)}">${[1,2,3,4,5].map(v=>`<button type="button" data-prio="${k}:${v}" aria-pressed="${+p.prio[k]===v}">${v}</button>`).join("")}</div></div>`).join("")}</div></div>
    <div class="ablk"><h3>Indicadores del equipo ${live?`<button type="button" class="btn sm" data-aact="live">Traer del directo</button>`:""}</h3>
      <div class="aind">${[["Nosotros",ANA_IND.slice(0,5)],["Ellos",ANA_IND.slice(5)]].map(([g,L])=>`<div><h4>${g}</h4>${L.map(([k,t])=>`<div class="actr"><span>${esc(t)}</span><button type="button" data-ind="${k}:-1" aria-label="Restar">−</button><b>${p.ind[k]||0}</b><button type="button" data-ind="${k}:1" aria-label="Sumar">+</button></div>`).join("")}</div>`).join("")}</div></div>
    <div class="ablk"><h3>Convocatoria y minutos <button type="button" class="btn sm" data-aact="once">Traer el once de la Jornada</button></h3>
      ${enBase?`<p class="note">Este partido ya está en el acumulado de tu Excel (llega hasta ${esc(ANA.base.hastaJ||"")}): sus minutos, goles y tarjetas se guardan pero no se suman otra vez. Si no estaba, cambia el corte en «Jugadores».</p>`:""}
      <div class="aconv">${ms.map(m=>{const st=conv[m]||"";return `<div class="acv"><span>${esc(shortName(m))}${M[m]!=null?` <small>${M[m]}'</small>`:""}</span><div class="seg" role="group" aria-label="${esc(shortName(m))}">${[["T","Titular"],["S","Suplente"],["","No"]].map(([k,t])=>`<button type="button" data-conv="${esc(m)}:${k}" aria-pressed="${st===k}">${t}</button>`).join("")}</div></div>`;}).join("")}</div>
      <h4>Cambios</h4>${(p.cambios||[]).map((c,i)=>`<div class="arow" data-ci="${i}"><label class="f">Sale<select data-cf="sale">${opt(tit.concat(sup),c.sale)}</select></label><label class="f">Entra<select data-cf="entra">${opt(sup,c.entra)}</select></label><label class="f">Minuto<input class="txtin amin" type="number" min="0" max="${ANA_DUR}" data-cf="min" value="${c.min??""}"></label><button type="button" class="btn" data-aact="delc" data-i="${i}">Quitar</button></div>`).join("")}
      <button type="button" class="btn" data-aact="addc">Añadir cambio</button></div>
    <div class="ablk"><h3>Nota de cada jugador <span class="muted">· del 1 al 10, cuando veas el vídeo · la usa la recomendación de once</span></h3>
      ${played.length?`<div class="anotas">${played.map(m=>`<label class="anota"><span>${esc(shortName(m))} <small>${M[m]}'</small></span><input class="txtin" type="number" min="1" max="10" step="0.5" inputmode="decimal" data-nota="${esc(m)}" value="${p.nota[m]??""}" aria-label="Nota de ${esc(shortName(m))}"></label>`).join("")}</div>
        ${(n=>n?`<p class="muted" style="margin:0;font-size:12.5px">Media del equipo: ${anaNotaMedia(p).toFixed(1).replace(".",",")} (${n} notas). Puntúa respecto a lo que pide su rol, no respecto a los demás.</p>`:"")(Object.keys(p.nota).length)}`
        :`<p class="muted" style="margin:0">Marca primero quién jugó en «Convocatoria y minutos».</p>`}</div>
    <div class="ablk"><h3>Goles <span class="muted">${nG} de ${p.gf??(r?r.gf:0)}</span></h3>${(p.goles||[]).map((g,i)=>`<div class="arow" data-gi="${i}"><label class="f">Gol de<select data-gf="m">${opt(played,g.m,"—")}<option value="pp"${g.m==="pp"?" selected":""}>En propia puerta</option></select></label><label class="f">Asistencia<select data-gf="as">${opt(played,g.as,"Sin asistencia")}</select></label><label class="f">Minuto<input class="txtin amin" type="number" min="0" max="${ANA_DUR+10}" data-gf="min" value="${g.min??""}"></label><button type="button" class="btn" data-aact="delg" data-i="${i}">Quitar</button></div>`).join("")}
      <button type="button" class="btn" data-aact="addg">Añadir gol</button></div>
    <div class="ablk"><h3>Tarjetas</h3>${(p.tarj||[]).map((t,i)=>`<div class="arow" data-ti="${i}"><label class="f">Jugador<select data-tf="m">${opt(played,t.m)}</select></label><label class="f">Tipo<select data-tf="tipo">${[["A","Amarilla"],["AA","Doble amarilla"],["R","Roja directa"]].map(([k,x])=>`<option value="${k}"${t.tipo===k?" selected":""}>${x}</option>`).join("")}</select></label><label class="f">Minuto<input class="txtin amin" type="number" min="0" max="${ANA_DUR+10}" data-tf="min" value="${t.min??""}"></label><button type="button" class="btn" data-aact="delt" data-i="${i}">Quitar</button></div>`).join("")}
      <button type="button" class="btn" data-aact="addt">Añadir tarjeta</button></div>
    <details class="ablk"${anaPlSel?" open":""}><summary><h3>Acciones individuales <span class="muted">· para cuando veas el vídeo</span></h3></summary>
      <label class="f">Jugador<select data-aact="accpl">${opt(played.length?played:ms,anaPlSel,"Elige jugador")}</select></label>
      ${anaPlSel?`<div class="aacc">${(anaGK(anaPlSel)?ANA_ACC_GK:ANA_ACC).map(([k,t])=>`<div class="actr"><span>${esc(t)}</span><button type="button" data-acc="${k}:-1" aria-label="Restar">−</button><b>${(p.acc[anaPlSel]||{})[k]||0}</b><button type="button" data-acc="${k}:1" aria-label="Sumar">+</button></div>`).join("")}</div>`:""}</details>
    <div class="ablk"><h3>Análisis del partido</h3><textarea class="txtin" rows="4" data-af="notas" placeholder="Qué funcionó, qué no, y qué se lleva a la semana">${esc(p.notas||"")}</textarea></div>`;}
function anaJugHtml(){const T=anaTotals();const ms=anaPlayers();const tot=anaFixtures().filter(f=>anaRes(f)).length;
  const rows=ms.map(m=>({m,t:T[m]||{pj:0,tit:0,min:0,goles:0,asist:0,ama:0,dama:0,roja:0,acc:{}}}));
  const key={min:r=>-r.t.min,goles:r=>-r.t.goles,asist:r=>-r.t.asist,pj:r=>-r.t.pj,tarj:r=>-(r.t.ama+r.t.dama*2+r.t.roja*3)}[anaSort]||(()=>0);rows.sort((a,b)=>key(a)-key(b));
  const top=[["min","Minutos"],["goles","Goles"],["asist","Asistencias"],["pj","Partidos"],["tarj","Tarjetas"]];
  const lfx=anaFixtures().filter(f=>!f.amistoso);
  return `<section class="card ajug"><div class="ajh"><h2>Jugadores</h2><span class="muted">${ANA.base?`Acumulado de tu Excel + los partidos que registres después`:`Solo lo registrado en la app (carga el Excel de plantilla para traer el acumulado)`}</span>
      ${ANA.base?`<label class="lbl">Tu Excel llega hasta <select data-aact="corte">${lfx.map(f=>`<option value="${esc(f.id)}"${(ANA.base.hastaJ||"")===f.id?" selected":""}>${esc(f.j)} · ${esc(f.rival)}</option>`).join("")}</select></label>`:""}
      <label class="lbl">Ordenar <select data-aact="sort">${top.map(([k,t])=>`<option value="${k}"${anaSort===k?" selected":""}>${t}</option>`).join("")}</select></label></div>
    <div class="atbl" role="table"><div class="atr hdr" role="row"><span>Jugador</span><span>PJ</span><span>Tit.</span><span>Min.</span><span>% min.</span><span title="Media de las notas 1-10 que has puesto">Nota</span><span>Goles</span><span>Asist.</span><span>Min/gol</span><span>Tarjetas</span><span>Acciones destacadas</span></div>
    ${rows.map(({m,t})=>{const pct=tot?Math.round(t.min/(tot*ANA_DUR)*100):0;const acc=Object.entries(t.acc).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>`${(ANA_ACC.concat(ANA_ACC_GK).find(x=>x[0]===k)||[k,k])[1]} ${v}`).join(" · ");
      return `<div class="atr" role="row"><span class="atn">${esc(shortName(m))}</span><span>${t.pj}</span><span>${t.src==="excel"&&!t.tit?"–":t.tit}</span><span>${t.min}</span><span><i class="apct" style="--p:${Math.min(100,pct)}%"></i>${pct}%</span><span>${(N=>N.length?`${(N.reduce((a,o)=>a+o.v,0)/N.length).toFixed(1).replace(".",",")} <small class="muted">(${N.length})</small>`:"")(anaNotas(m))}</span><span>${t.goles||""}</span><span>${t.asist||""}</span><span>${t.goles?Math.round(t.min/t.goles):""}</span><span>${t.ama?`<i class="tc a">${t.ama}</i>`:""}${t.dama?`<i class="tc aa">${t.dama}</i>`:""}${t.roja?`<i class="tc r">${t.roja}</i>`:""}</span><span class="aac">${esc(acc)}</span></div>`;}).join("")}</div></section>`;}
function anaLigaHtml(){const tab=ligaTable();const js=Object.keys(ANA.liga.res).map(Number).sort((a,b)=>a-b);const {T}=ligaTeams();const teams=T.filter(t=>!stcRetirado(t.id)).map(t=>t.id);
  const ret=T.filter(t=>stcRetirado(t.id)).map(t=>t.id);
  return `<div class="aliga"><section class="card atab"><h2>Clasificación</h2>${tab.completa?"":`<p class="plwarn">Faltan jornadas de los demás equipos: hasta que pegues las que faltan, esta tabla no es la real.</p>`}
      <div class="ltbl" role="table"><div class="ltr hdr" role="row"><span>#</span><span>Equipo</span><span>PJ</span><span>G</span><span>E</span><span>P</span><span>GF</span><span>GC</span><span>DG</span><span>Pts</span><span>Últimos</span></div>
      ${tab.map((r,i)=>`<div class="ltr${r.id===ANA_US?" us":""}" role="row"><span>${i+1}</span><span class="ltn">${r.id===ANA_US?`<span class="crestslot mini">${typeof hmCrest==="function"?hmCrest():""}</span>`:stcCrest(r.id)}${esc(r.id)}</span><span>${r.pj}</span><span>${r.g}</span><span>${r.e}</span><span>${r.p}</span><span>${r.gf}</span><span>${r.gc}</span><span>${r.gf-r.gc>0?"+":""}${r.gf-r.gc}</span><b>${r.pts}</b><span class="racha">${r.last.slice(-5).map(x=>`<i class="${x}">${x}</i>`).join("")}</span></div>`).join("")}</div>
      <p class="muted" style="font-size:12px;margin:6px 0 0">Desempate por diferencia de goles y goles a favor (la federación aplica antes el enfrentamiento directo).${ret.length?` ${esc(ret.join(", "))}: retirado, sus partidos no cuentan.`:""} Nuestros partidos salen de «Partidos».</p></section>
    <section class="card apaste"><h2>Resultados de las otras jornadas</h2>
      <p class="note">Copia el texto de la jornada de la web o el PDF de la federación (las líneas «EQUIPO 2 - 1 EQUIPO») y pégalo aquí.</p>
      <textarea class="txtin" id="ligaTxt" rows="5" placeholder="Jornada 15 (20-12-2026)&#10;CUARTE-C.D.  2 - 1  OLIVER-C.D.&#10;…"></textarea>
      <div class="arow"><button type="button" class="btn primary" data-aact="parse">Leer resultados</button></div>
      ${anaParse?`<div class="aprev"><div class="arow"><label class="f">Jornada<select id="ligaJ">${Array.from({length:34},(_,i)=>i+1).map(n=>`<option${n===anaParse.j?" selected":""}>${n}</option>`).join("")}</select></label><span class="muted">${anaParse.res.length} resultados reconocidos</span></div>
        ${anaParse.res.length?`<ul class="lres">${anaParse.res.map((r,i)=>`<li><label class="chk"><input type="checkbox" data-pi="${i}" checked> ${esc(r.h)} <b>${r.gh}-${r.ga}</b> ${esc(r.a)}</label></li>`).join("")}</ul><button type="button" class="btn primary" data-aact="savepar">Guardar la jornada</button>`:`<p class="plwarn">No he reconocido ningún resultado. Comprueba que el texto tiene los nombres de los equipos y los marcadores, o añádelos a mano.</p>`}</div>`:""}
      <details><summary class="muted" style="cursor:pointer;font-size:13px">Añadir un resultado a mano</summary><div class="arow amanual"><label class="f">Jornada<input class="txtin amin" type="number" min="1" max="34" id="mJ" value="${js.length?js[js.length-1]:1}"></label><label class="f">Local<select id="mH">${teams.filter(t=>t!==ANA_US).map(t=>`<option>${esc(t)}</option>`).join("")}</select></label><input class="txtin amin" type="number" min="0" id="mGh" aria-label="Goles local"><input class="txtin amin" type="number" min="0" id="mGa" aria-label="Goles visitante"><label class="f">Visitante<select id="mA">${teams.filter(t=>t!==ANA_US).map(t=>`<option>${esc(t)}</option>`).join("")}</select></label><button type="button" class="btn" data-aact="addman">Añadir</button></div></details>
      ${js.length?`<div class="ljs">${js.slice().reverse().map(j=>`<div><h3>Jornada ${j}</h3><ul class="lres">${ANA.liga.res[j].map((r,i)=>`<li>${stcCrest(r.h)}${esc(r.h)} <b>${r.gh}-${r.ga}</b> ${esc(r.a)}${stcCrest(r.a)} <button type="button" class="btn sm" data-aact="delres" data-j="${j}" data-i="${i}" aria-label="Quitar">×</button></li>`).join("")}</ul></div>`).join("")}</div>`:""}</section></div>`;}

// ---------------------------------------------------------------- eventos
(()=>{const box=$("#viewAnalista");if(!box)return;
  const rer=()=>{saveAna();renderAnalista();};
  box.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.am){anaSel=b.dataset.am;anaPlSel="";renderAnalista();if(window.matchMedia("(max-width:980px)").matches){const d=$("#anaDet");if(d)d.scrollIntoView({behavior:"smooth",block:"start"});}return;}
    const f=anaSel&&anaFixtures().find(x=>x.id===anaSel);const p=f?anaPart(f.id):null;
    if(b.dataset.prio&&p){const [k,v]=b.dataset.prio.split(":");p.prio[k]=+p.prio[k]===+v?null:+v;rer();return;}
    if(b.dataset.ind&&p){const [k,v]=b.dataset.ind.split(":");p.ind[k]=Math.max(0,(p.ind[k]||0)+(+v));rer();return;}
    if(b.dataset.conv&&p){const [m,v]=b.dataset.conv.split(":");if(v)p.conv[m]=v;else delete p.conv[m];rer();return;}
    if(b.dataset.acc&&p&&anaPlSel){const [k,v]=b.dataset.acc.split(":");const a=p.acc[anaPlSel]=p.acc[anaPlSel]||{};a[k]=Math.max(0,(a[k]||0)+(+v));if(!a[k])delete a[k];rer();return;}
    const a=b.dataset.aact;if(!a)return;
    if(a==="amistoso"){const d=new Date();const id="A"+Date.now().toString(36);ANA.partidos[id]={id,amistoso:true,rival:"Amistoso",casa:true,fecha:entIso(d),conv:{},cambios:[],goles:[],tarj:[],ind:{},prio:{},acc:{},notas:""};anaSel=id;rer();return;}
    if(!p)return;
    if(a==="delam"){delete ANA.partidos[p.id];anaSel=null;rer();return;}
    if(a==="once"){try{const L=lineups[sys]||{};const xi=Object.values(L).map(x=>x&&x.player).filter(Boolean);anaPlayers().forEach(m=>{if(xi.includes(m))p.conv[m]="T";else if(p.conv[m]==="T")p.conv[m]="S";else if(!p.conv[m]&&!unavailable.has(m))p.conv[m]="S";});}catch(err){}rer();return;}
    if(a==="live"){const L=RVS.live;const c=k=>L.ev.filter(x=>x.k===k).length;ANA_IND.forEach(([k])=>{p.ind[k]=c(k);});if(p.gf==null)p.gf=c("golNos");if(p.gc==null)p.gc=c("golEllos");anaMsg=`Traído del directo${L.rival?" contra "+L.rival:""}: indicadores y marcador.`;rer();return;}
    if(a==="addc"){p.cambios.push({sale:"",entra:"",min:""});rer();return;}
    if(a==="delc"){p.cambios.splice(+b.dataset.i,1);rer();return;}
    if(a==="addg"){p.goles.push({m:"",as:"",min:""});rer();return;}
    if(a==="delg"){p.goles.splice(+b.dataset.i,1);rer();return;}
    if(a==="addt"){p.tarj.push({m:"",tipo:"A",min:""});rer();return;}
    if(a==="delt"){p.tarj.splice(+b.dataset.i,1);rer();return;}
  });
  box.addEventListener("click",e=>{const b=e.target.closest("button[data-aact]");if(!b)return;const a=b.dataset.aact;
    if(a==="parse"){const t=$("#ligaTxt");anaParse=ligaParseText(t?t.value:"");if(!anaParse.j){const js=Object.keys(ANA.liga.res).map(Number);anaParse.j=js.length?Math.max(...js)+1:1;}renderAnalista();return;}
    if(a==="savepar"&&anaParse){const j=+$("#ligaJ").value;const keep=anaParse.res.filter((r,i)=>{const c=box.querySelector(`[data-pi="${i}"]`);return !c||c.checked;});
      const L=(ANA.liga.res[j]||[]).filter(x=>!keep.some(k=>k.h===x.h&&k.a===x.a));ANA.liga.res[j]=L.concat(keep);anaParse=null;anaMsg=`Jornada ${j}: ${keep.length} resultados guardados.`;rer();return;}
    if(a==="addman"){const j=+$("#mJ").value,h=$("#mH").value,aw=$("#mA").value,gh=num($("#mGh").value),ga=num($("#mGa").value);if(!j||h===aw||gh==null||ga==null){anaMsg="Revisa la jornada, los equipos y el marcador.";renderAnalista();return;}
      (ANA.liga.res[j]=ANA.liga.res[j]||[]).push({h,a:aw,gh,ga});rer();return;}
    if(a==="delres"){const L=ANA.liga.res[b.dataset.j];if(L){L.splice(+b.dataset.i,1);if(!L.length)delete ANA.liga.res[b.dataset.j];}rer();return;}});
  box.addEventListener("change",e=>{const t=e.target;
    if(t.dataset.aact==="sort"){anaSort=t.value;renderAnalista();return;}
    if(t.dataset.aact==="corte"&&ANA.base){ANA.base.hastaJ=t.value;delete ANA.base.hasta;saveAna();renderAnalista();return;}
    if(t.dataset.aact==="accpl"){anaPlSel=t.value;renderAnalista();return;}
    const f=anaSel&&anaFixtures().find(x=>x.id===anaSel);if(!f)return;const p=anaPart(f.id);
    if(t.dataset.nota){const v=num(String(t.value).replace(",","."));if(v==null)delete p.nota[t.dataset.nota];else p.nota[t.dataset.nota]=Math.max(1,Math.min(10,v));saveAna();return;}
    if(t.dataset.af){const k=t.dataset.af;if(k==="gf"||k==="gc"){const v=num(t.value);if(v==null)delete p[k];else p[k]=v;}else if(k==="casa")p.casa=t.checked;else p[k]=t.value.trim();saveAna();if(k!=="notas")renderAnalista();return;}
    const row=(attr)=>t.closest(`[data-${attr}]`);
    if(t.dataset.cf){const i=+row("ci").dataset.ci;p.cambios[i][t.dataset.cf]=t.dataset.cf==="min"?num(t.value):t.value;if(t.dataset.cf==="entra"&&t.value&&p.conv[t.value]!=="T")p.conv[t.value]="S";saveAna();renderAnalista();return;}
    if(t.dataset.gf){const i=+row("gi").dataset.gi;p.goles[i][t.dataset.gf]=t.dataset.gf==="min"?num(t.value):t.value;saveAna();renderAnalista();return;}
    if(t.dataset.tf){const i=+row("ti").dataset.ti;p.tarj[i][t.dataset.tf]=t.dataset.tf==="min"?num(t.value):t.value;saveAna();renderAnalista();return;}});
})();
function anaReload(){loadAna();}
loadAna();
