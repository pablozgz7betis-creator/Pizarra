// ================================================================ ANALISTA: partidos, jugadores y liga
// Datos en «pizarraAna.v1» (se sincroniza). Los resultados de J1-J9 salen del Excel de planificación mientras no se editen aquí.
const LSAN="pizarraAna.v1",ANA_DUR=90,ANA_US="Stadium Casablanca";
let ANA={v:1,partidos:{},base:null,liga:{res:{}}},anaSub="partidos",anaSel=null,anaParse=null,anaMsg="",anaPlSel="",anaSort="min",anaVid=false,anaAccMode="sum",anaUndo=[],anaLigaUndo=null,anaLigaOk="",anaJugV="res",anaPer90=false;
function loadAna(){try{const s=JSON.parse(localStorage.getItem(LSAN)||"null");if(s&&typeof s==="object"){ANA={v:1,partidos:s.partidos||{},base:s.base||null,liga:{res:(s.liga&&s.liga.res)||{},clas:(s.liga&&s.liga.clas)||null}};}}catch(e){}}
function saveAna(){try{localStorage.setItem(LSAN,JSON.stringify(ANA));}catch(e){anaMsg="No se ha podido guardar en este dispositivo.";}}
const ANA_PRIO=[["equipo","Ser un equipo"],["areas","Las dos áreas"],["cober","Coberturas ante balón largo"]];
const ANA_IND=[["llegNos","Llegadas al área"],["ocNos","Ocasiones claras"],["roboAlto","Robos altos"],["perdSal","Pérdidas en salida"],["abpNos","ABP a favor con peligro"],
  ["llegEllos","Llegadas suyas"],["ocEllos","Ocasiones suyas"],["superan","Superan nuestra presión"],["largo2","Ganan el largo o la 2ª"],["contra","Transiciones suyas con peligro"],["abpEllos","ABP en contra con peligro"]];
// acciones individuales: las columnas del Excel ESTADÍSTICAS PARTIDO
const ANA_ACC=[["oca","Genera ocasión"],["desc","Descarga"],["ter","3er hombre"],["salta","Pase que salta líneas"],["pmg","Pérdida que genera (marca)"],["rpa","Robo en presión alta"],["pps","Pérdida en pase de salida"],
  ["pcp","Pérdida en campo propio"],["rpv","Recuperación y pase vertical"],["ptp","Presión tras pérdida"],["robo","Robo"],["anti","Anticipación"],["rclave","Robo clave"],["cob","Cobertura"],["lleg","Llegada de 2ª línea"]];
const ANA_ACC_GK=[["parada","Parada"],["pdec","Parada clave (evita un gol cantado; no la cuentes también como parada)"],["uno","1 contra 1 o achique ganado"],["bma","Balón muerto en el área"],["salOk","Salida con éxito"],["salKo","Salida con error"],["salLib","Salida de líbero"],["aereo","Aéreo ganado"],
  ["pieOk","Salida limpia con el pie bajo presión"],["pps","Pérdida en pase de salida"],["errGol","Error que acaba en ocasión o gol"]];
// origen de los goles en contra: el ABP primero, porque es lo que más se entrena por separado
const ANA_GC_ORIG=[["cor","Córner"],["fal","Falta"],["ban","Saque de banda"],["pen","Penalti"],["tra","Transición o contraataque"],["org","Ataque organizado"],["cen","Centro lateral"],["err","Error nuestro en salida"],["lej","Disparo lejano"],["otr","Otro"]];
const ANA_GC_ABP=new Set(["cor","fal","ban","pen"]);

// ---------------------------------------------------------------- partidos de la temporada (calendario + amistosos)
function anaFixtures(){const C=PLN.cal;const out=[];if(!C)return out;
  (C.sessions||[]).forEach(se=>{const m=/^(J\d+)\s*·\s*(.+?)\s*\((CASA|FUERA)\)\s*$/i.exec(se.match||"");if(!m||stcRetirado(m[2]))return;
    const n=weekOfDate(se.date);const wm=typeof wkMatch==="function"&&n?wkMatch(n):null;
    out.push({id:m[1],j:m[1],rival:anaRival(m[2]),casa:/casa/i.test(m[3]),fecha:wm?wm.date:se.date,hora:wm&&wm.hora||"",n});});
  anaAmistosos().forEach(a=>out.push({...a,j:"Amistoso",amistoso:true}));
  return out.sort((a,b)=>a.fecha<b.fecha?-1:1);}
// amistosos (se leen directamente: wkMatch los usa y anaFixtures usa wkMatch)
function anaAmistosos(){if(typeof ANA==="undefined"||!ANA||!ANA.partidos)return [];return Object.values(ANA.partidos).filter(p=>p.amistoso&&p.fecha).map(p=>({id:p.id,rival:p.rival||"Amistoso",casa:!!p.casa,fecha:p.fecha,hora:p.hora||""})).sort((a,b)=>(a.fecha+a.hora)<(b.fecha+b.hora)?-1:1);}
function anaRival(name){try{const r=rvRows().find(x=>{const a=stcNorm(x.rival),b=stcNorm(name);return a&&(b.includes(a)||a.includes(b)||stcTokens(x.rival).every(t=>b.includes(t)));});return r?r.rival:name;}catch(e){return name;}}
// resultado: el de la app; si no hay, el del Excel de planificación (escrito local-visitante)
function anaRes(f){const p=ANA.partidos[f.id];if(p&&p.gf!=null&&p.gc!=null)return {gf:p.gf,gc:p.gc,src:"app"};
  const r=f.n&&PLN.plan&&PLN.plan.sem[f.n]&&PLN.plan.sem[f.n].res;const m=/^(\d+)\s*-\s*(\d+)$/.exec(String(r||"").trim());if(!m)return null;
  const a=+m[1],b=+m[2];return f.casa?{gf:a,gc:b,src:"excel"}:{gf:b,gc:a,src:"excel"};}
const anaOut=r=>r?(r.gf>r.gc?"G":r.gf<r.gc?"P":"E"):"";
function anaPart(id){const p=ANA.partidos[id]||(ANA.partidos[id]={id,notas:""});["conv","ind","prio","acc","nota"].forEach(k=>{p[k]=p[k]||{};});["cambios","goles","tarj"].forEach(k=>{p[k]=p[k]||[];});return p;}

// ---------------------------------------------------------------- minutos y totales por jugador
// goles encajados por portero en un partido: con el minuto, el que estaba; sin minuto, si jugó uno solo, suyo
function anaGcPor(f,p){const out={};if(!p)return out;const I=anaInterv(p);const gks=Object.keys(I).filter(m=>anaGK(m)&&I[m].fin>I[m].ini);if(!gks.length)return out;
  gks.forEach(m=>out[m]=0);const r=anaRes(f);const tot=r?r.gc:(p.gcl||[]).length;let n=0;
  (p.gcl||[]).forEach(g=>{let m=g.por&&gks.includes(g.por)?g.por:null;const mi=+g.min;if(!m&&g.min!==""&&g.min!=null&&!isNaN(mi))m=gks.find(k=>mi>=I[k].ini&&(mi<I[k].fin||(I[k].fin>=ANA_DUR&&mi>=ANA_DUR)));
    if(!m&&gks.length===1)m=gks[0];if(m){out[m]++;n++;}});
  let resto=Math.max(0,tot-n);if(resto){const m=gks.slice().sort((a,b)=>(I[b].fin-I[b].ini)-(I[a].fin-I[a].ini))[0];out[m]+=resto;if(gks.length>1)out._aprox=true;}
  return out;}
function anaInterv(p){const out={};if(!p)return out;const conv=p.conv||{};
  Object.entries(conv).forEach(([m,st])=>{if(st==="T")out[m]={ini:0,fin:ANA_DUR};});
  (p.cambios||[]).forEach(c=>{const mi=Math.max(0,Math.min(ANA_DUR,+c.min||0));if(c.sale&&out[c.sale])out[c.sale].fin=Math.min(out[c.sale].fin,mi);if(c.entra){out[c.entra]={ini:mi,fin:ANA_DUR};}});
  (p.tarj||[]).forEach(t=>{if((t.tipo==="R"||t.tipo==="AA")&&out[t.m]){out[t.m].fin=Math.min(out[t.m].fin,Math.max(out[t.m].ini,+t.min||ANA_DUR));}});
  return out;}
function anaMinutes(p){const out={};if(!p)return out;const conv=p.conv||{};
  Object.entries(conv).forEach(([m,st])=>{if(st==="T")out[m]={ini:0,fin:ANA_DUR};});
  (p.cambios||[]).forEach(c=>{const mi=Math.max(0,Math.min(ANA_DUR,+c.min||0));if(c.sale&&out[c.sale])out[c.sale].fin=Math.min(out[c.sale].fin,mi);if(c.entra){out[c.entra]={ini:mi,fin:ANA_DUR};}});
  (p.tarj||[]).forEach(t=>{if((t.tipo==="R"||t.tipo==="AA")&&out[t.m]){out[t.m].fin=Math.min(out[t.m].fin,Math.max(out[t.m].ini,+t.min||ANA_DUR));}});
  const r={};Object.entries(out).forEach(([m,o])=>{r[m]=Math.max(0,o.fin-o.ini);});return r;}
function anaTotals(){const T={};const z=()=>({pj:0,tit:0,min:0,goles:0,asist:0,ama:0,dama:0,roja:0,acc:{},src:""});
  const B=ANA.base&&ANA.base.players||{};Object.entries(B).forEach(([m,b])=>{const t=T[m]=z();["pj","min","goles","asist","ama","dama","roja","gc","cero"].forEach(k=>t[k]=b[k]||0);t.acc={...(b.acc||{})};t.src="excel";});
  const hasta=anaCorte(),hastaMin=anaCorteMin();
  // los amistosos no suman a la temporada, igual que en tu Excel (allí van aparte, como pretemporada)
  anaFixtures().forEach(f=>{const p=ANA.partidos[f.id];if(!p||f.amistoso||(hasta&&f.fecha<=hasta))return;const M=anaMinutes(p);
    const GC=anaRes(f)?anaGcPor(f,p):{};Object.entries(GC).forEach(([m,n])=>{if(m==="_aprox")return;const t=T[m]=T[m]||z();t.gc=(t.gc||0)+n;if(GC._aprox)t.gcAprox=true;if(!n&&M[m]>=60&&!(hastaMin&&f.fecha<=hastaMin))t.cero=(t.cero||0)+1;});
    const minEnExcel=hastaMin&&f.fecha<=hastaMin;
    if(!minEnExcel)Object.entries(M).forEach(([m,mi])=>{const t=T[m]=T[m]||z();if(mi>0)t.pj++;if((p.conv||{})[m]==="T")t.tit++;t.min+=mi;});
    (p.goles||[]).forEach(g=>{if(g.m&&g.m!=="pp"){(T[g.m]=T[g.m]||z()).goles++;}if(g.as){(T[g.as]=T[g.as]||z()).asist++;}});
    (p.tarj||[]).forEach(x=>{const t=T[x.m]=T[x.m]||z();if(x.tipo==="A")t.ama++;else if(x.tipo==="AA")t.dama++;else if(x.tipo==="R")t.roja++;});
    Object.entries(p.acc||{}).forEach(([m,a])=>{const t=T[m]=T[m]||z();Object.entries(a).forEach(([k,v])=>{t.acc[k]=(t.acc[k]||0)+v;});});});
  return T;}

// goles en contra apuntados: de dónde vienen y en qué tramo del partido
function anaGcHtml(fx){const L=[];let enc=0;fx.forEach(f=>{const p=ANA.partidos[f.id];const r=anaRes(f);if(f.amistoso)return;if(r)enc+=r.gc;(p&&p.gcl||[]).forEach(g=>L.push(g));});if(!L.length)return "";
  const bar=(rows,n)=>{const mx=Math.max(1,...rows.map(x=>x[1]));return rows.filter(x=>x[1]).map(([t,v,abp])=>`<div class="agcr"><span>${esc(t)}</span><i style="--p:${Math.round(v/mx*100)}%"${abp?' class="abp"':""}></i><b>${v}</b><small>${Math.round(v/n*100)} %</small></div>`).join("");};
  const conO=L.filter(g=>g.orig);const orig=ANA_GC_ORIG.map(([k,t])=>[t,conO.filter(g=>g.orig===k).length,ANA_GC_ABP.has(k)]).sort((a,b)=>b[1]-a[1]);const abp=conO.filter(g=>ANA_GC_ABP.has(g.orig)).length;
  const conM=L.filter(g=>g.min!==""&&g.min!=null&&!isNaN(+g.min));const tr=[[0,15],[16,30],[31,45],[46,60],[61,75],[76,200]].map(([a,b])=>[b>100?"76-90+":`${a}-${b}`,conM.filter(g=>+g.min>=a&&+g.min<=b).length]);
  return `<div><h3>Goles en contra <span class="muted">${L.length} apuntados de ${enc}</span></h3>
    ${conO.length?`<p class="muted" style="margin:0 0 4px;font-size:12.5px">${abp} de ${conO.length} de balón parado (${Math.round(abp/conO.length*100)} %).</p>${bar(orig,conO.length)}`:""}
    ${conM.length?`<h4 style="margin:8px 0 2px">Cuándo</h4>${bar(tr,conM.length)}`:""}</div>`;}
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
// los partidos jugados y los minutos de La Cartuja (J11) también están en el Excel; sus goles, asistencias y tarjetas, no (Pablo, 15-dic).
// Hasta esta fecha no se suman partidos ni minutos de la app; goles, asistencias, tarjetas y acciones sí (desde el corte normal).
function anaCorteMin(){const b=ANA.base;if(!b)return "";const h=anaCorte();const j=b.minHastaJ||(b.hastaJ==="J10"?"J11":"");const f=j?anaFixtures().find(x=>x.id===j):null;return f&&f.fecha>h?f.fecha:h;}

// ---------------------------------------------------------------- liga
function ligaTeams(){const rows=(typeof rvRows==="function"?rvRows():[]).map(r=>r.rival);const T=[{id:ANA_US,names:[ANA_US]}];
  rows.forEach(r=>T.push({id:r,names:[r]}));
  (PLN.cal?PLN.cal.weeks:[]).forEach(w=>{if(!/^J\d+$/.test(w.jor||""))return;const nm=w.rival.replace(/\s*\((Casa|Fuera)\)\s*$/i,"");const id=anaRival(nm);const t=T.find(x=>x.id===id);if(t&&!t.names.includes(nm))t.names.push(nm);});
  const SUF=new Set(["c","d","f","u","a","at","cf","cd","ud","ad","sd","fc","club","futbol","deportivo","deportiva","b","efb","e","de","la","el","del","sad","-"]);
  const words=s=>String(s).normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[–—−‐‑]/g,"-").replace(/-/g," - ").replace(/[^a-z0-9\- ]+/g," ").split(/\s+/).filter(Boolean);
  T.forEach(t=>{t.tok={};t.names.forEach(n=>words(n).forEach(w=>{t.tok[w]=Math.max(t.tok[w]||0,words(n).filter(x=>x===w).length);}));});
  const cnt={};T.forEach(t=>Object.keys(t.tok).forEach(w=>{cnt[w]=(cnt[w]||0)+1;}));
  T.forEach(t=>{t.dist=new Set(Object.keys(t.tok).filter(w=>cnt[w]===1&&w.length>=4&&!SUF.has(w)&&!/^\d+$/.test(w)));});
  return {T,SUF,words};}
// trocea el texto pegado de la federación en equipos, números y guiones
function ligaEvents(text){const {T,SUF,words}=ligaTeams();const W=words(text);const ev=[];let i=0;
  while(i<W.length){let hit=null;
    for(const t of T){if(!(W[i] in t.tok))continue;for(let j=i;j<Math.min(W.length,i+3);j++){if(t.dist.has(W[j])){hit=t;break;}if(!(W[j] in t.tok))break;}if(hit)break;}
    if(hit){const used={};let k=i;while(k<W.length){const w=W[k];if(w in hit.tok&&(used[w]||0)<hit.tok[w]){used[w]=(used[w]||0)+1;k++;continue;}if(SUF.has(w)&&!/^\d+$/.test(w)&&w!=="-"){k++;continue;}if(w==="-"&&k+1<W.length&&!/^\d+$/.test(W[k+1])){k++;continue;}break;}
      ev.push({t:"team",id:hit.id,a:i,b:k-1});i=k;continue;}
    if(/^\d{1,3}$/.test(W[i]))ev.push({t:"num",v:+W[i],a:i,b:i});else if(W[i]==="-")ev.push({t:"dash",a:i,b:i});
    i++;}
  return {W,ev};}
// lee el texto de una jornada copiada de la federación: «EQUIPO 2 - 1 EQUIPO»
function ligaParseText(text){const {W,ev}=ligaEvents(text);const jm=/jornada\s+(\d+)/i.exec(text);
  const res=[],usados=new Set();
  for(let x=0;x+4<ev.length;x++){const [A,n1,d,n2,B]=ev.slice(x,x+5);
    if(A.t==="team"&&n1.t==="num"&&d.t==="dash"&&n2.t==="num"&&B.t==="team"&&A.id!==B.id&&n1.a-A.b-1<=3&&d.a===n1.a+1&&n2.a===d.a+1&&B.a===n2.a+1){res.push({h:A.id,a:B.id,gh:n1.v,ga:n2.v});usados.add(n1.a);}}
  // marcadores que no he sabido emparejar con dos equipos: se enseñan para que se vea qué falla
  const raros=[];for(let x=0;x+2<ev.length;x++){const [n1,d,n2]=ev.slice(x,x+3);if(n1.t==="num"&&d.t==="dash"&&n2.t==="num"&&d.a===n1.a+1&&n2.a===d.a+1&&!usados.has(n1.a)&&!(W[n2.a+1]==="-"&&/^\d{2,4}$/.test(W[n2.a+2]||""))&&W[n1.a-1]!=="-")raros.push(W.slice(Math.max(0,n1.a-5),n2.a+6).join(" "));}
  // partidos sin marcador (suspendido, aplazado)
  const sus=[];W.forEach((w,i)=>{if(!/^(suspendido|aplazado|suspendida|aplazada)$/.test(w))return;const A=[...ev].reverse().find(e=>e.t==="team"&&e.b<i),B=ev.find(e=>e.t==="team"&&e.a>i);if(A&&B)sus.push({h:A.id,a:B.id,t:w});});
  // si no viene «Jornada N», se saca de nuestro partido (rival y campo: la ida y la vuelta cambian de campo)
  let j=jm?+jm[1]:null,jPor="";const fx=anaFixtures().filter(f=>!f.amistoso);
  const ours=res.find(r=>r.h===ANA_US||r.a===ANA_US)||sus.find(r=>r.h===ANA_US||r.a===ANA_US);
  if(ours){const casa=ours.h===ANA_US,riv=casa?ours.a:ours.h;const f=fx.find(f=>f.rival===riv&&!!f.casa===casa);
    if(f){const n=+f.j.slice(1);if(!j){j=n;jPor=`por nuestro partido contra ${riv}, ${casa?"en casa":"fuera"}`;}else if(j!==n)jPor=`ojo: el texto dice jornada ${j}, pero nuestro partido contra ${riv} es la ${f.j}`;
      const r=anaRes(f);if(r&&"gh" in ours){const gf=casa?ours.gh:ours.ga,gc=casa?ours.ga:ours.gh;if(r.gf!==gf||r.gc!==gc)jPor+=`${jPor?" · ":""}en Partidos tienes ${r.gf}-${r.gc} y la federación da ${gf}-${gc}`;}}}
  return {j,jPor,res,sus,raros,clas:ligaParseClas(text)};}
// lee la clasificación pegada: «1 EQUIPO 31 13 9 4 0 29 10 G G E G G 0» (puntos, J, G, E, P, F, C, últimos, sanción)
// o con los puntos al final. El orden de las columnas se deduce: J = G + E + P y puntos = 3G + E (menos la sanción).
function ligaParseClas(text){const {W,ev}=ligaEvents(text);const jm=/jornada\s+(\d+)/i.exec(text);const rows=[];
  ev.forEach((t,x)=>{if(t.t!=="team")return;const N=[];let y=x+1,at=t.b+1;while(y<ev.length&&ev[y].t==="num"&&ev[y].a===at&&N.length<10){N.push(ev[y].v);at++;y++;}
    if(N.length<7)return;const last=[];let k=at;while(k<W.length&&/^[gep]$/.test(W[k])&&last.length<5){last.push(W[k].toUpperCase());k++;}
    const pv=ev[x-1];rows.push({id:t.id,N,last,ps:pv&&pv.t==="num"&&pv.b===t.a-1?pv.v:null});});
  if(!rows.length)return null;
  const LAY=[["pts","pj","g","e","p","gf","gc"],["pj","g","e","p","gf","gc","pts"]];
  const mk=(r,L)=>{const o={id:r.id};L.forEach((k,i)=>o[k]=r.N[i]);return o;};
  const ok=o=>o.pj===o.g+o.e+o.p&&o.pts<=3*o.g+o.e&&o.pts>=3*o.g+o.e-9;
  const best=LAY.map(L=>({L,n:rows.filter(r=>ok(mk(r,L))).length})).sort((a,b)=>b.n-a.n)[0];if(best.n<3)return null;
  const out=[];rows.forEach(r=>{const o=mk(r,best.L);if(!ok(o)||out.some(z=>z.id===o.id))return;o.last=r.last;o.ps=r.ps;out.push(o);});
  if(out.every(o=>o.ps!=null))out.sort((a,b)=>a.ps-b.ps);
  return out.length>=3?{j:jm?+jm[1]:null,rows:out}:null;}
// tabla: nuestros partidos salen de «Partidos»; el retirado no cuenta
function ligaTable(){const {T}=ligaTeams();const rows={};T.forEach(t=>{if(!stcRetirado(t.id))rows[t.id]={id:t.id,pj:0,g:0,e:0,p:0,gf:0,gc:0,pts:0,last:[]};});
  // mezclar nuestros 13 partidos con 1 o 2 jornadas de los demás da una tabla falsa: se calcula hasta la jornada N
  // si están pegadas todas de la 1 a la N, y nuestros partidos también hasta la N
  let N=0;while((ANA.liga.res[N+1]||[]).length)N++;
  const nuestra=Math.max(0,...anaFixtures().filter(f=>!f.amistoso&&anaRes(f)).map(f=>+f.j.slice(1)));
  const games=[];Object.entries(ANA.liga.res).forEach(([j,L])=>{if(+j>N)return;(L||[]).forEach(r=>{if(r.h!==ANA_US&&r.a!==ANA_US)games.push({...r,j:+j});});});
  anaFixtures().filter(f=>!f.amistoso).forEach(f=>{const r=anaRes(f);if(!r)return;const j=+f.j.slice(1);if(j>N)return;games.push(f.casa?{h:ANA_US,a:f.rival,gh:r.gf,ga:r.gc,j}:{h:f.rival,a:ANA_US,gh:r.gc,ga:r.gf,j});});
  games.sort((a,b)=>a.j-b.j).forEach(g=>{const H=rows[g.h],A=rows[g.a];if(!H||!A)return;
    H.pj++;A.pj++;H.gf+=g.gh;H.gc+=g.ga;A.gf+=g.ga;A.gc+=g.gh;
    if(g.gh>g.ga){H.g++;A.p++;H.pts+=3;H.last.push("G");A.last.push("P");}else if(g.gh<g.ga){A.g++;H.p++;A.pts+=3;H.last.push("P");A.last.push("G");}else{H.e++;A.e++;H.pts++;A.pts++;H.last.push("E");A.last.push("E");}});
  const out=Object.values(rows).sort((a,b)=>b.pts-a.pts||(b.gf-b.gc)-(a.gf-a.gc)||b.gf-a.gf||a.id.localeCompare(b.id));
  // está al día si llega hasta nuestra última jornada jugada (o la anterior)
  out.hasta=N;out.nuestra=nuestra;out.completa=N>0&&N>=nuestra-1;out.fuente="calculada";
  // la clasificación oficial pegada manda, salvo que los resultados apuntados sean de una jornada posterior y estén completos
  const C=ANA.liga.clas;const maxJ=games.length?Math.max(...games.map(g=>g.j)):0;
  if(C&&C.rows&&C.rows.length&&(!out.completa||C.j==null||C.j>=Math.max(maxJ,N))){const o=C.rows.filter(r=>!stcRetirado(r.id)).map(r=>({...r,last:r.last||[]}));o.completa=true;o.fuente="oficial";o.j=C.j;o.fecha=C.fecha;return o;}
  return out;}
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
// posición de cada jugador (la de la ficha) y orden de portero a delantero
const ANA_DEM_ORD=["POR","LTD","LD","DFC","LTI","LI","CAR","MCD","IND","MC","MCO","EXD","EXI","EX","DEL","DC"];
const anaDem=m=>{const p=DATA&&DATA.players?DATA.players.find(x=>x.name===m):null;const j=typeof JUG!=="undefined"&&JUG&&JUG.players&&JUG.players[m];return String((p&&p.dem)||(j&&j.dem)||"").toUpperCase();};
function anaByPos(ms){const o=m=>{const i=ANA_DEM_ORD.indexOf(anaDem(m));return i<0?50:i;};return ms.slice().sort((a,b)=>o(a)-o(b)||shortName(a).localeCompare(shortName(b)));}
// nombres cortos para las columnas (el largo sale al pasar por encima); en rojo, pérdidas y errores
const ANA_SH={oca:"Genera ocasión",desc:"Descarga",ter:"3er hombre",salta:"Pase salta líneas",pmg:"Pérdida que da ocasión",rpa:"Robo presión alta",pps:"Pérdida pase salida",pcp:"Pérdida campo propio",rpv:"Recup. y pase vertical",ptp:"Presión tras pérdida",robo:"Robo",anti:"Anticipación",rclave:"Robo clave",cob:"Cobertura",lleg:"Llegada 2ª línea",
  parada:"Parada",pdec:"Parada clave",uno:"1v1 o achique ganado",bma:"Balón muerto en el área",salOk:"Salida con éxito",salKo:"Salida con error",salLib:"Salida de líbero",aereo:"Aéreo ganado",pieOk:"Salida con el pie bajo presión",errGol:"Error que da ocasión o gol"};
const ANA_NEG=new Set(["pmg","pps","pcp","salKo","errGol"]);
function renderAnalista(){const box=$("#viewAnalista");if(!box)return;
  const head=anaMsg?`<div class="banner"><b>Aviso.</b><span>${esc(anaMsg)}</span></div>`:"";anaMsg="";
  if(!PLN.cal){box.innerHTML=head+`<div class="banner"><b>Falta el calendario.</b><span>Carga el Excel del calendario de la temporada para ver los partidos.</span></div>`;return;}
  box.innerHTML=head+(anaSub==="final"&&typeof finHtml==="function"?finHtml():anaSub==="jugadores"?anaJugHtml():anaSub==="resumen"?anaResumenHtml():anaPartidosHtml());}
// resumen de la temporada (pestaña propia desde el 17-dic). Solo liga: los amistosos no suman (Pablo, 8-dic)
function anaResumenHtml(){const fx=anaFixtures().filter(f=>!f.amistoso);const jug=fx.filter(f=>anaRes(f));const R=jug.map(f=>anaRes(f));
  if(!R.length)return `<section class="card"><p class="muted" style="margin:0">Aún no hay partidos de liga con resultado. Apúntalos en «Partidos».</p></section>`;
  const g=R.filter(r=>r.gf>r.gc).length,e=R.filter(r=>r.gf===r.gc).length,p=R.filter(r=>r.gf<r.gc).length;
  const pts=R.reduce((a,r)=>a+(r.gf>r.gc?3:r.gf===r.gc?1:0),0);const gf=R.reduce((a,r)=>a+r.gf,0),gc=R.reduce((a,r)=>a+r.gc,0);
  const pos=ligaPos();
  const pr=ANA_PRIO.map(([k,t])=>[t,fx.map(f=>{const v=ANA.partidos[f.id]&&ANA.partidos[f.id].prio[k];return v?+v:null;})]);
  const oc=[fx.map(f=>{const i=ANA.partidos[f.id]&&ANA.partidos[f.id].ind;return i&&i.ocNos!=null?i.ocNos:null;}),fx.map(f=>{const i=ANA.partidos[f.id]&&ANA.partidos[f.id].ind;return i&&i.ocEllos!=null?i.ocEllos:null;})];
  const hasPr=pr.some(([,v])=>v.some(x=>x!=null)),hasOc=oc.some(v=>v.some(x=>x!=null));
  return `<section class="card asum"><div class="asumg">
      <div class="stat"><div class="v">${pts}</div><div class="k">puntos de liga${pos?` · ${pos}º`:""}</div></div>
      <div class="stat"><div class="v">${g}-${e}-${p}</div><div class="k">ganados, empatados, perdidos</div></div>
      <div class="stat"><div class="v">${gf}:${gc}</div><div class="k">goles a favor y en contra</div></div>
      <div class="stat"><div class="v racha">${jug.slice(-5).map(f=>`<i class="${anaOut(anaRes(f))}">${anaOut(anaRes(f))}</i>`).join("")||"–"}</div><div class="k">últimos 5</div></div></div>
    <div class="acharts">${anaGcHtml(fx)}<div><h3>Goles por partido</h3>${anaBars(jug)||`<p class="muted">Sin resultados.</p>`}</div>
      ${hasPr?`<div><h3>Las 3 prioridades <span class="muted">(1-5 por partido)</span></h3>${pr.map(([t,v],i)=>`<div class="aprio"><span>${esc(t)}</span>${anaSpark(v,5,"p"+i,t)}</div>`).join("")}</div>`:""}
      ${hasOc?`<div><h3>Ocasiones claras</h3><div class="aprio"><span>Nuestras</span>${anaSpark(oc[0],Math.max(5,...oc[0].filter(x=>x!=null)),"p0","Ocasiones nuestras")}</div><div class="aprio"><span>Suyas</span>${anaSpark(oc[1],Math.max(5,...oc[1].filter(x=>x!=null)),"p2","Ocasiones suyas")}</div></div>`:""}</div></section>`;}
// partidos: lo último jugado arriba; los que faltan, debajo y plegados (Pablo, 17-dic)
function anaPartidosHtml(){const fx=anaFixtures();const hoy=entIso(new Date());
  if(anaVid){const f=anaSel&&fx.find(x=>x.id===anaSel);if(f)return anaVidHtml(f);anaVid=false;}
  const sel=anaSel&&fx.find(f=>f.id===anaSel);
  const jugados=fx.filter(f=>f.fecha<=hoy).reverse(),prox=fx.filter(f=>f.fecha>hoy);
  const row=f=>{const r=anaRes(f);const p=ANA.partidos[f.id];const has=p&&Object.keys(p.conv||{}).length;
      return `<button type="button" class="am${anaSel===f.id?" sel":""}${f.fecha>hoy?" fut":""}" data-am="${esc(f.id)}"><span class="amj">${esc(f.j==="Amistoso"?"Am.":f.j)}</span><span class="amr">${stcCrest(f.rival)}<b>${esc(f.rival)}</b><small>${esc(anaFecha(f.fecha))} · ${f.casa?"casa":"fuera"}</small></span>
        <span class="ams ${anaOut(r)}">${r?`${r.gf}-${r.gc}`:f.fecha>hoy?"":"–"}</span><span class="amf">${has?"✓":""}</span></button>`;};
  return `<div class="amain"><section class="card alist" aria-label="Partidos">${prox[0]?row(prox[0]):""}${jugados.map(row).join("")||`<p class="muted">Aún no se ha jugado ningún partido.</p>`}
      ${prox.length>1?`<details class="amprox"><summary>Próximos partidos (${prox.length-1})</summary>${prox.slice(1).map(row).join("")}</details>`:""}
      <div class="amadd"><button type="button" class="btn" data-aact="amistoso">Añadir amistoso</button></div></section>
      <section class="card adet" id="anaDet">${sel?anaMatchHtml(sel):`<p class="muted">Elige un partido para registrar el resultado, la convocatoria, los minutos y el análisis.</p>`}</section></div>`;}
function anaMatchHtml(f){const p=anaPart(f.id);const r=anaRes(f);const ms=anaPlayers();const M=anaMinutes(p);const conv=p.conv||{};
  const hasta=anaCorte();const enBase=hasta&&f.fecha<=hasta;
  const played=ms.filter(m=>M[m]>0);const tit=ms.filter(m=>conv[m]==="T"),sup=ms.filter(m=>conv[m]==="S");
  const opt=(L,v,empty)=>`<option value="">${empty||"—"}</option>`+L.map(m=>`<option value="${esc(m)}"${m===v?" selected":""}>${esc(shortName(m))}</option>`).join("");
  const nG=(p.goles||[]).length;const live=typeof RVS!=="undefined"&&RVS.live&&RVS.live.ev&&RVS.live.ev.length;
  return `<div class="adh"><div><div class="kicker">${esc(f.j)} · ${esc(anaFecha(f.fecha))}${f.hora?" · "+esc(f.hora):""} · ${f.casa?"en casa":"fuera"}</div><h2>${stcCrest(f.rival)}${esc(f.rival)}</h2></div>
      <div class="ares"><label>Nosotros<input type="number" min="0" max="30" inputmode="numeric" data-af="gf" value="${p.gf??(r?r.gf:"")}"></label><span>–</span><label>Ellos<input type="number" min="0" max="30" inputmode="numeric" data-af="gc" value="${p.gc??(r?r.gc:"")}"></label></div></div>
    ${r&&r.src==="excel"&&p.gf==null?`<p class="note">Resultado importado del calendario. Si lo cambias aquí, manda el de la app.</p>`:""}
    ${f.amistoso?`<div class="arow"><label class="f">Rival<input class="txtin" data-af="rival" value="${esc(f.rival)}"></label><label class="f">Fecha<input class="txtin" type="date" data-af="fecha" value="${esc(f.fecha)}"></label><label class="f">Hora<input class="txtin" type="time" data-af="hora" value="${esc(f.hora||"")}"></label><label class="chk"><input type="checkbox" data-af="casa"${f.casa?" checked":""}> En casa</label><button type="button" class="btn" data-aact="delam">Borrar amistoso</button></div>`:""}
    <div class="ablk"><h3>Las 3 prioridades <span class="muted">· nota del 1 al 5</span></h3><div class="aprios">${ANA_PRIO.map(([k,t])=>`<div class="apr"><span>${esc(t)}</span><div class="seg" role="group" aria-label="${esc(t)}">${[1,2,3,4,5].map(v=>`<button type="button" data-prio="${k}:${v}" aria-pressed="${+p.prio[k]===v}">${v}</button>`).join("")}</div></div>`).join("")}</div></div>
    <div class="ablk"><h3>Indicadores del equipo ${live?`<button type="button" class="btn sm" data-aact="live">Traer del directo</button>`:""}</h3>
      <div class="aind">${[["Nosotros",ANA_IND.slice(0,5)],["Ellos",ANA_IND.slice(5)]].map(([g,L])=>`<div><h4>${g}</h4>${L.map(([k,t])=>`<div class="actr"><span>${esc(t)}</span><button type="button" data-ind="${k}:-1" aria-label="Restar">−</button><b>${p.ind[k]||0}</b><button type="button" data-ind="${k}:1" aria-label="Sumar">+</button></div>`).join("")}</div>`).join("")}</div></div>
    <div class="ablk"><h3>Convocatoria y minutos <button type="button" class="btn sm" data-aact="once">Traer el once de la Jornada</button></h3>
      ${enBase?`<p class="note">Este partido ya está en el acumulado importado (llega hasta ${esc(ANA.base.hastaJ||"")}): sus minutos, goles y tarjetas se guardan pero no se suman otra vez. Si no estaba, cambia el corte en «Jugadores».</p>`:""}
      <div class="aconv">${ms.map(m=>{const st=conv[m]||"";return `<div class="acv"><span>${esc(shortName(m))}${M[m]!=null?` <small>${M[m]}'</small>`:""}</span><div class="seg" role="group" aria-label="${esc(shortName(m))}">${[["T","Titular"],["S","Suplente"],["","No"]].map(([k,t])=>`<button type="button" data-conv="${esc(m)}:${k}" aria-pressed="${st===k}">${t}</button>`).join("")}</div></div>`;}).join("")}</div>
      <h4>Cambios</h4>${(p.cambios||[]).map((c,i)=>`<div class="arow" data-ci="${i}"><label class="f">Sale<select data-cf="sale">${opt(tit.concat(sup),c.sale)}</select></label><label class="f">Entra<select data-cf="entra">${opt(sup,c.entra)}</select></label><label class="f">Minuto<input class="txtin amin" type="number" min="0" max="${ANA_DUR}" data-cf="min" value="${c.min??""}"></label><button type="button" class="btn" data-aact="delc" data-i="${i}">Quitar</button></div>`).join("")}
      <button type="button" class="btn" data-aact="addc">Añadir cambio</button></div>
    <div class="ablk"><h3>Nota de cada jugador <span class="muted">· del 1 al 10, cuando veas el vídeo · la usa la recomendación de once</span></h3>
      ${played.length?`<div class="anotas">${played.map(m=>`<label class="anota"><span>${esc(shortName(m))} <small>${M[m]}'</small></span><input class="txtin" type="number" min="1" max="10" step="0.5" inputmode="decimal" data-nota="${esc(m)}" value="${p.nota[m]??""}" aria-label="Nota de ${esc(shortName(m))}"></label>`).join("")}</div>
        ${(n=>n?`<p class="muted" style="margin:0;font-size:12.5px">Media del equipo: ${anaNotaMedia(p).toFixed(1).replace(".",",")} (${n} notas). Puntúa respecto a lo que pide su rol, no respecto a los demás.</p>`:"")(Object.keys(p.nota).length)}`
        :`<p class="muted" style="margin:0">Marca primero quién jugó en «Convocatoria y minutos».</p>`}</div>
    <div class="ablk"><h3>Goles <span class="muted">${nG} de ${p.gf??(r?r.gf:0)}</span></h3>${(p.goles||[]).map((g,i)=>`<div class="arow" data-gi="${i}"><label class="f">Gol de<select data-gf="m">${opt(played,g.m,"—")}<option value="pp"${g.m==="pp"?" selected":""}>En propia puerta</option></select></label><label class="f">Asistencia<select data-gf="as">${opt(played,g.as,"Sin asistencia")}</select></label><label class="f">Minuto<input class="txtin amin" type="number" min="0" max="${ANA_DUR+10}" data-gf="min" value="${g.min??""}"></label><button type="button" class="btn" data-aact="delg" data-i="${i}">Quitar</button></div>`).join("")}
      <button type="button" class="btn" data-aact="addg">Añadir gol</button></div>
    <div class="ablk"><h3>Goles en contra <span class="muted">${(p.gcl||[]).length} de ${p.gc??(r?r.gc:0)} · con el minuto se sabe qué portero estaba; el origen dice qué entrenar</span></h3>
      ${(p.gcl||[]).map((g,i)=>`<div class="arow" data-gci="${i}"><label class="f">Minuto<input class="txtin amin" type="number" min="0" max="${ANA_DUR+10}" data-gcf="min" value="${g.min??""}"></label>
        <label class="f">De dónde viene<select data-gcf="orig"><option value="">—</option>${ANA_GC_ORIG.map(([k,t])=>`<option value="${k}"${g.orig===k?" selected":""}>${esc(t)}</option>`).join("")}</select></label>
        <label class="f">Portero<select data-gcf="por"><option value="">Según el minuto</option>${played.filter(anaGK).map(m=>`<option value="${esc(m)}"${g.por===m?" selected":""}>${esc(shortName(m))}</option>`).join("")}</select></label>
        <button type="button" class="btn" data-aact="delgc" data-i="${i}">Quitar</button></div>`).join("")}
      <button type="button" class="btn" data-aact="addgc">Añadir gol en contra</button></div>
    <div class="ablk"><h3>Tarjetas</h3>${(p.tarj||[]).map((t,i)=>`<div class="arow" data-ti="${i}"><label class="f">Jugador<select data-tf="m">${opt(played,t.m)}</select></label><label class="f">Tipo<select data-tf="tipo">${[["A","Amarilla"],["AA","Doble amarilla"],["R","Roja directa"]].map(([k,x])=>`<option value="${k}"${t.tipo===k?" selected":""}>${x}</option>`).join("")}</select></label><label class="f">Minuto<input class="txtin amin" type="number" min="0" max="${ANA_DUR+10}" data-tf="min" value="${t.min??""}"></label><button type="button" class="btn" data-aact="delt" data-i="${i}">Quitar</button></div>`).join("")}
      <button type="button" class="btn" data-aact="addt">Añadir tarjeta</button></div>
    <div class="ablk"><h3>Acciones del vídeo <span class="muted">· todos los jugadores en una tabla</span></h3>
      ${(n=>n?`<p class="muted" style="margin:0;font-size:13px">${n} acciones apuntadas en ${Object.keys(p.acc).filter(m=>Object.values(p.acc[m]||{}).some(v=>v>0)).length} jugadores.</p>`:"")(Object.values(p.acc||{}).reduce((a,o)=>a+Object.values(o||{}).reduce((x,y)=>x+y,0),0))}
      <div class="arow"><button type="button" class="btn primary" data-aact="vidon">${Object.keys(p.acc||{}).length?"Seguir apuntando":"Apuntar acciones del vídeo"}</button></div></div>
    <div class="ablk"><h3>Análisis del partido</h3><textarea class="txtin" rows="4" data-af="notas" placeholder="Qué funcionó, qué no, y qué se lleva a la semana">${esc(p.notas||"")}</textarea></div>`;}
// ---------------------------------------------------------------- acciones del vídeo: rejilla jugadores × acciones
function anaVidGrid(p,ms,gk){const A=gk?ANA_ACC_GK:ANA_ACC;if(!ms.length)return "";const acc=p.acc||{};const v=(m,k)=>(acc[m]||{})[k]||0;
  const f=gk?anaFixtures().find(x=>x.id===p.id):null;const GC=f?anaGcPor(f,p):{};
  const pos=m=>A.filter(([k])=>!ANA_NEG.has(k)).reduce((s,[k])=>s+v(m,k),0),neg=m=>A.filter(([k])=>ANA_NEG.has(k)).reduce((s,[k])=>s+v(m,k),0);
  const cell=(m,k)=>anaAccMode==="txt"?`<input class="avi" type="number" min="0" step="1" inputmode="numeric" data-acv="${esc(m)}|${k}" value="${v(m,k)||""}" aria-label="${esc(shortName(m))}, ${esc(ANA_SH[k])}">`
    :`<button type="button" class="avc${v(m,k)?"":" z"}${ANA_NEG.has(k)?" neg":""}" data-ac="${esc(m)}|${k}" aria-label="${esc(shortName(m))}, ${esc(ANA_SH[k])}: ${v(m,k)}">${v(m,k)||"·"}</button>`;
  return `<table class="avt"><thead><tr><th class="avn" scope="col">${gk?"Portero":"Jugador"}</th>${A.map(([k,t])=>`<th scope="col" class="${ANA_NEG.has(k)?"neg":""}" title="${esc(t)}"><span>${esc(ANA_SH[k]||t)}</span></th>`).join("")}<th scope="col" class="avs" title="Acciones buenas">Buenas</th><th scope="col" class="avs neg" title="Pérdidas y errores">Malas</th>${gk?`<th scope="col" class="avs" title="Goles encajados con él en el campo (de «Goles en contra» y el resultado)">Encaj.</th>`:""}</tr></thead>
    <tbody>${ms.map(m=>`<tr><th scope="row" class="avn"><small>${esc(anaDem(m))}</small>${esc(shortName(m))}</th>${A.map(([k])=>`<td>${cell(m,k)}</td>`).join("")}<td class="avs">${pos(m)||""}</td><td class="avs neg">${neg(m)||""}</td>${gk?`<td class="avs">${GC[m]??""}</td>`:""}</tr>`).join("")}</tbody>
    <tfoot><tr><th scope="row" class="avn">Equipo</th>${A.map(([k])=>`<td class="avs">${ms.reduce((a,m)=>a+v(m,k),0)||""}</td>`).join("")}<td class="avs">${ms.reduce((a,m)=>a+pos(m),0)||""}</td><td class="avs neg">${ms.reduce((a,m)=>a+neg(m),0)||""}</td>${gk?`<td class="avs"></td>`:""}</tr></tfoot></table>`;}
function anaVidHtml(f){const p=anaPart(f.id);const M=anaMinutes(p);let ms=anaPlayers().filter(m=>M[m]>0);const todos=!ms.length;if(todos)ms=anaPlayers();ms=anaByPos(ms);
  const hasta=anaCorte();const enBase=hasta&&f.fecha<=hasta;const last=anaUndo.length?anaUndo[anaUndo.length-1]:null;
  return `<section class="card avid"><div class="adh"><div><div class="kicker">${esc(f.j)} · ${esc(anaFecha(f.fecha))} · ${f.casa?"casa":"fuera"}</div><h2>Acciones del vídeo · ${esc(f.rival)}</h2></div>
      <button type="button" class="btn" data-aact="vidoff">Volver al partido</button></div>
    <div class="avbar"><div class="seg" role="group" aria-label="Qué hace pulsar una casilla">${[["sum","Pulsar suma 1"],["res","Pulsar resta 1"],["txt","Escribir el número"]].map(([k,t])=>`<button type="button" data-avm="${k}" aria-pressed="${anaAccMode===k}">${t}</button>`).join("")}</div>
      <button type="button" class="btn" data-aact="undo"${last?"":" disabled"}>${last?`Deshacer: ${esc(shortName(last.m))}, ${esc(ANA_SH[last.k])}`:"Deshacer"}</button></div>
    <p class="muted avhint">${anaAccMode==="txt"?"Escribe el total de cada casilla; Intro baja al siguiente jugador.":"Pausa el vídeo, pulsa la casilla del jugador y sigue. Si te equivocas, «Deshacer»."} En rojo, pérdidas y errores. Ordenados por posición.</p>
    ${todos?`<p class="plwarn">Aún no has marcado quién jugó en «Convocatoria y minutos»: salen todos.</p>`:""}
    ${enBase?`<p class="note">Este partido ya está en el acumulado importado: lo que apuntes aquí se guarda pero no se suma otra vez en «Jugadores».</p>`:""}
    <div class="avg" id="avgScroll">${anaVidGrid(p,ms.filter(m=>!anaGK(m)),false)}${anaVidGrid(p,ms.filter(anaGK),true)}</div></section>`;}
function anaJugAccHtml(T,ms){const tbl=(gk)=>{const A=gk?ANA_ACC_GK:ANA_ACC;const L=anaByPos(ms.filter(m=>!!anaGK(m)===gk));if(!L.length)return "";
    const val=(m,k)=>{const t=T[m];const x=t&&t.acc[k]||0;return anaPer90?(t&&t.min>=90?x/t.min*90:null):x;};
    const mx={};A.forEach(([k])=>{mx[k]=Math.max(0,...L.map(m=>val(m,k)||0));});
    const f=x=>x==null?"–":x?(anaPer90?x.toFixed(1).replace(".",","):x):"";
    const gkx=m=>{const t=T[m]||{};const a=t.acc||{};const par=(a.parada||0)+(a.pdec||0),gc=t.gc||0,so=a.salOk||0,sk=a.salKo||0;
      return `<td class="avs">${gc}${t.gcAprox?"*":""}</td><td class="avs">${gc?Math.round((t.min||0)/gc):"–"}</td><td class="avs">${t.cero||0}</td><td class="avs">${par+gc?Math.round(par/(par+gc)*100)+" %":"–"}</td><td class="avs">${so+sk?Math.round(so/(so+sk)*100)+" %":"–"}</td>`;};
    return `<table class="avt ro"><thead><tr><th class="avn" scope="col">${gk?"Portero":"Jugador"}</th><th scope="col" class="avs">Min.</th>${gk?`<th scope="col" class="avs" title="Goles encajados con él en el campo">Encaj.</th><th scope="col" class="avs" title="Minutos por gol encajado">Min./gol</th><th scope="col" class="avs" title="Partidos con 60′ o más sin encajar">A cero</th><th scope="col" class="avs" title="Paradas ÷ (paradas + goles encajados)">% paradas</th><th scope="col" class="avs" title="Salidas con éxito ÷ salidas">% salidas</th>`:""}${A.map(([k,t])=>`<th scope="col" class="${ANA_NEG.has(k)?"neg":""}" title="${esc(t)}"><span>${esc(ANA_SH[k]||t)}</span></th>`).join("")}</tr></thead>
      <tbody>${L.map(m=>`<tr><th scope="row" class="avn"><small>${esc(anaDem(m))}</small>${esc(shortName(m))}</th><td class="avs">${(T[m]&&T[m].min)||""}</td>${gk?gkx(m):""}${A.map(([k])=>{const x=val(m,k);return `<td class="${x&&x===mx[k]?(ANA_NEG.has(k)?"topn":"top"):""}">${f(x)}</td>`;}).join("")}</tr>`).join("")}</tbody></table>`;};
  return `<div class="avg">${tbl(false)}${tbl(true)}</div><p class="muted" style="font-size:12px;margin:0">${anaPer90?"Por cada 90 minutos jugados (con 90′ o más), para comparar a los que juegan poco con los que juegan mucho.":"Totales: el acumulado importado más lo que apuntas en cada partido."} Destacado, el más alto de cada columna. Se cambian en cada partido, en «Acciones del vídeo».${Object.values(T).some(t=>t.gcAprox)?" * Algún gol encajado sin minuto en un partido con dos porteros: va al que más jugó.":""} El % de paradas mide mejor al portero que los goles encajados, que dependen de toda la defensa.</p>`;}
function anaJugHtml(){const T=anaTotals();const ms=anaPlayers();const tot=anaFixtures().filter(f=>!f.amistoso&&anaRes(f)).length;
  const rows=ms.map(m=>({m,t:T[m]||{pj:0,tit:0,min:0,goles:0,asist:0,ama:0,dama:0,roja:0,acc:{}}}));
  const ord=anaByPos(ms);const key={pos:r=>ord.indexOf(r.m),min:r=>-r.t.min,goles:r=>-r.t.goles,asist:r=>-r.t.asist,pj:r=>-r.t.pj,tarj:r=>-(r.t.ama+r.t.dama*2+r.t.roja*3)}[anaSort]||(()=>0);rows.sort((a,b)=>key(a)-key(b));
  const top=[["pos","Posición"],["min","Minutos"],["goles","Goles"],["asist","Asistencias"],["pj","Partidos"],["tarj","Tarjetas"]];
  const lfx=anaFixtures().filter(f=>!f.amistoso);
  return `<section class="card ajug"><div class="ajh"><h2>Jugadores</h2><span class="muted">${ANA.base?`Acumulado importado + los partidos que registres después`:`Lo registrado en cada partido`}</span>
      ${ANA.base?`<label class="lbl">El acumulado importado llega hasta <select data-aact="corte">${lfx.map(f=>`<option value="${esc(f.id)}"${(ANA.base.hastaJ||"")===f.id?" selected":""}>${esc(f.j)} · ${esc(f.rival)}</option>`).join("")}</select></label>`:""}
      <div class="seg" role="group" aria-label="Qué ver">${[["res","Resumen"],["acc","Acciones del vídeo"]].map(([k,t])=>`<button type="button" data-ajv="${k}" aria-pressed="${anaJugV===k}">${t}</button>`).join("")}</div>
      ${anaJugV==="acc"?`<div class="seg" role="group" aria-label="Cómo contar">${[[false,"Totales"],[true,"Por 90′"]].map(([k,t])=>`<button type="button" data-a90="${k}" aria-pressed="${anaPer90===k}">${t}</button>`).join("")}</div>`
        :`<label class="lbl">Ordenar <select data-aact="sort">${top.map(([k,t])=>`<option value="${k}"${anaSort===k?" selected":""}>${t}</option>`).join("")}</select></label>`}</div>
    ${anaJugV==="acc"?anaJugAccHtml(T,ms):`<div class="atbl" role="table"><div class="atr hdr" role="row"><span>Jugador</span><span>Pos.</span><span>PJ</span><span>Min.</span><span>% min.</span><span title="Media de las notas 1-10 que has puesto">Nota</span><span>Goles</span><span>Asist.</span><span>Min/gol</span><span title="Porteros: goles encajados con él en el campo">Goles en contra</span><span title="Porteros: paradas que evitan un gol cantado">Paradas clave</span><span>Tarjetas</span><span>Acciones destacadas</span></div>
    ${rows.map(({m,t})=>{const pct=tot?Math.round(t.min/(tot*ANA_DUR)*100):0;const acc=Object.entries(t.acc).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>`${(ANA_ACC.concat(ANA_ACC_GK).find(x=>x[0]===k)||[k,k])[1]} ${v}`).join(" · ");
      return `<div class="atr" role="row"><span class="atn">${esc(shortName(m))}</span><span class="muted">${esc(anaDem(m))}</span><span>${t.pj}</span><span>${t.min}</span><span><i class="apct" style="--p:${Math.min(100,pct)}%"></i>${pct}%</span><span>${(N=>N.length?`${(N.reduce((a,o)=>a+o.v,0)/N.length).toFixed(1).replace(".",",")} <small class="muted">(${N.length})</small>`:"")(anaNotas(m))}</span><span>${t.goles||""}</span><span>${t.asist||""}</span><span>${t.goles?Math.round(t.min/t.goles):""}</span><span>${anaGK(m)?`${t.gc||0}${t.gcAprox?"*":""}`:""}</span><span>${anaGK(m)?((t.acc||{}).pdec||0):""}</span><span>${t.ama?`<i class="tc a">${t.ama}</i>`:""}${t.dama?`<i class="tc aa">${t.dama}</i>`:""}${t.roja?`<i class="tc r">${t.roja}</i>`:""}</span><span class="aac">${esc(acc)}</span></div>`;}).join("")}</div>`}</section>`;}
// La Liga vive en la pantalla inicial (a la derecha del menú): clasificación a la vista; actualizar, añadir a mano y cada jornada, plegados
let ligaOpen=new Set(),ligaErr="";
function ligaHtml(){const tab=ligaTable();const js=Object.keys(ANA.liga.res).map(Number).sort((a,b)=>a-b);const {T}=ligaTeams();const teams=T.filter(t=>!stcRetirado(t.id)).map(t=>t.id);
  const ret=T.filter(t=>stcRetirado(t.id)).map(t=>t.id);const vacia=tab.fuente!=="oficial"&&!tab.hasta;
  const op=k=>ligaOpen.has(k)?" open":"";
  return `<div class="lghead"><button type="button" class="plback" data-hz="0" aria-label="Volver al menú"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span>Menú</span></button><h2>Liga</h2></div>
    <section class="card atab"><h3 class="lgsub">Clasificación</h3>
      <p class="muted" style="font-size:12.5px;margin:0">${tab.fuente==="oficial"?`La de la federación${tab.j?`, jornada ${tab.j}`:""}${tab.fecha?`, pegada el ${esc(anaFecha(tab.fecha))}`:""}.`:tab.hasta?`Calculada hasta la jornada ${tab.hasta}, con las jornadas pegadas y nuestros partidos.`:""}</p>
      ${vacia?`<p class="plwarn">Aún no hay clasificación. Lo más rápido: abre «Actualizar desde la federación» y pega una vez la clasificación. Si no, pega las jornadas desde la 1 y se va calculando.</p>`
        :tab.completa?"":`<p class="plwarn">Va por la jornada ${tab.hasta} y nosotros por la ${tab.nuestra}: pega desde la ${tab.hasta+1}, o la clasificación de la federación, para tenerla al día.</p>`}
      ${vacia?"":`<div class="ltbl lgt" role="table"><div class="ltr hdr" role="row"><span>#</span><span>Equipo</span><span>Pts</span><span>PJ</span><span>G</span><span>E</span><span>P</span><span>GF</span><span>GC</span><span>DG</span><span>Últimos</span></div>
      ${tab.map((r,i)=>`<div class="ltr${r.id===ANA_US?" us":""}" role="row"><span>${i+1}</span><span class="ltn">${r.id===ANA_US?`<span class="crestslot mini">${typeof hmCrest==="function"?hmCrest():""}</span>`:stcCrest(r.id)}${esc(r.id)}</span><b>${r.pts}</b><span>${r.pj}</span><span>${r.g}</span><span>${r.e}</span><span>${r.p}</span><span>${r.gf}</span><span>${r.gc}</span><span>${r.gf-r.gc>0?"+":""}${r.gf-r.gc}</span><span class="racha">${r.last.slice(-5).map(x=>`<i class="${x}">${x}</i>`).join("")}</span></div>`).join("")}</div>`}
      <p class="muted" style="font-size:12px;margin:6px 0 0;text-align:right">${hlp(`${tab.fuente==="oficial"?"Orden de la federación.":"Desempate por diferencia de goles y goles a favor (la federación aplica antes el enfrentamiento directo)."}${ret.length?` ${esc(ret.join(", "))}: retirado, sus partidos no cuentan.`:""}${tab.fuente==="oficial"?"":" Nuestros partidos salen de Analista › Partidos."}`,"Cómo se ordena la tabla")}</p></section>
    ${anaLigaOk?`<div class="aok"><span>✓ ${esc(anaLigaOk)}</span>${anaLigaUndo?`<button type="button" class="btn sm" data-aact="ligaundo">Deshacer</button>`:""}</div>`:""}
    ${ligaErr?`<p class="plwarn" style="margin:0">${esc(ligaErr)}</p>`:""}
    <details class="lgd" data-lg="fed"${op("fed")}><summary>Actualizar desde la federación</summary><div class="lgdb apaste">
      <p class="note" style="margin:0">Copia la página de la jornada de la federación, con los resultados («EQUIPO 2 - 1 EQUIPO») y la clasificación si viene debajo, y pégala aquí. Vale también solo la clasificación.</p>
      <textarea class="txtin tapaste" id="ligaTxt" rows="5" placeholder="Jornada 15 (20-12-2026)&#10;CUARTE-C.D.  2 - 1  OLIVER-C.D.&#10;…"></textarea>
      <div class="arow"><button type="button" class="btn primary" data-aact="parse">Leer y guardar</button></div>
      ${anaParse?`<div class="aprev"><div class="arow"><label class="f">Jornada<select id="ligaJ">${Array.from({length:34},(_,i)=>i+1).map(n=>`<option${n===anaParse.j?" selected":""}>${n}</option>`).join("")}</select></label><span class="muted">${anaParse.res.length} resultado${anaParse.res.length===1?"":"s"} reconocido${anaParse.res.length===1?"":"s"}</span></div>
        ${anaParse.jPor?`<p class="${/^ojo|Partidos/.test(anaParse.jPor)?"plwarn":"muted"}" style="margin:0;font-size:13px">${/^ojo/.test(anaParse.jPor)?"":"Jornada sacada "}${esc(anaParse.jPor)}.</p>`:anaParse.jGuess?`<p class="plwarn" style="margin:0;font-size:13px">El texto no dice la jornada y no estamos en ella: elígela arriba antes de guardar.</p>`:""}
        ${anaParse.sus&&anaParse.sus.length?`<p class="muted" style="margin:0;font-size:13px">Sin resultado: ${anaParse.sus.map(x=>`${esc(x.h)} - ${esc(x.a)} (${esc(x.t)})`).join(" · ")}.</p>`:""}
        ${anaParse.raros&&anaParse.raros.length?`<p class="plwarn" style="margin:0;font-size:13px">No he sabido de quién son estos marcadores: ${anaParse.raros.map(t=>`«…${esc(t)}…»`).join(" · ")}. Añádelos a mano o mándame el texto.</p>`:""}
        ${anaParse.res.length?`<ul class="lres">${anaParse.res.map((r,i)=>`<li><label class="chk"><input type="checkbox" data-pi="${i}" checked> ${esc(r.h)} <b>${r.gh}-${r.ga}</b> ${esc(r.a)}</label></li>`).join("")}</ul>`:""}
        ${anaParse.clas?`<p class="muted" style="margin:0"><b>Clasificación reconocida:</b> ${anaParse.clas.rows.length} equipos${anaParse.clas.j?`, jornada ${anaParse.clas.j}`:""}. ${anaParse.clas.rows.slice(0,3).map((r,i)=>`${i+1}º ${esc(r.id)} ${r.pts}`).join(" · ")}…</p>`:""}
        ${anaParse.res.length||anaParse.clas?`<button type="button" class="btn primary" data-aact="savepar">Guardar${anaParse.res.length&&anaParse.clas?" resultados y clasificación":anaParse.clas?" la clasificación":" la jornada"}</button>`:`<p class="plwarn">No he reconocido ni resultados ni clasificación. Comprueba que el texto tiene los nombres de los equipos y los números, o añade los resultados a mano.</p>`}</div>`:""}</div></details>
    <details class="lgd" data-lg="man"${op("man")}><summary>Añadir un resultado a mano</summary><div class="lgdb"><div class="arow amanual"><label class="f">Jornada<input class="txtin amin" type="number" min="1" max="34" id="mJ" value="${js.length?js[js.length-1]:1}"></label><label class="f">Local<select id="mH">${teams.filter(t=>t!==ANA_US).map(t=>`<option>${esc(t)}</option>`).join("")}</select></label><input class="txtin amin" type="number" min="0" id="mGh" aria-label="Goles local"><input class="txtin amin" type="number" min="0" id="mGa" aria-label="Goles visitante"><label class="f">Visitante<select id="mA">${teams.filter(t=>t!==ANA_US).map(t=>`<option>${esc(t)}</option>`).join("")}</select></label><button type="button" class="btn" data-aact="addman">Añadir</button></div></div></details>
    ${js.length?`<h3 class="lgsub lgres">Resultados</h3>${js.slice().reverse().map(j=>`<details class="lgd" data-lg="j${j}"${op("j"+j)}><summary>Jornada ${j} <small>${ANA.liga.res[j].length} partido${ANA.liga.res[j].length===1?"":"s"}</small></summary><div class="lgdb"><ul class="lres">${ANA.liga.res[j].map((r,i)=>`<li>${stcCrest(r.h)}${esc(r.h)} <b>${r.gh}-${r.ga}</b> ${esc(r.a)}${stcCrest(r.a)} <button type="button" class="btn sm" data-aact="delres" data-j="${j}" data-i="${i}" aria-label="Quitar ${esc(r.h)} ${r.gh}-${r.ga} ${esc(r.a)}">×</button></li>`).join("")}</ul></div></details>`).join("")}`:""}`;}
// acciones de la Liga (las llama la pantalla inicial); devuelve true si era suya
function ligaAct(a,b,root){if(!["parse","ligaundo","savepar","addman","delres"].includes(a))return false;ligaErr="";
  const q=sel=>root.querySelector(sel);
  if(a==="parse"){const t=q("#ligaTxt");anaLigaOk="";anaLigaUndo=null;anaParse=ligaParseText(t?t.value:"");if(!anaParse.j){const js=Object.keys(ANA.liga.res).map(Number);anaParse.j=js.length?Math.max(...js)+1:1;anaParse.jGuess=true;}
    // si está todo claro (jornada sabida, nada raro, nuestro resultado cuadra) se guarda directamente, con deshacer
    const P=anaParse;const claro=(P.res.length||P.clas)&&!P.jGuess&&!P.raros.length&&!/^ojo|Partidos/.test(P.jPor||"");
    if(claro){anaLigaUndo=JSON.stringify(ANA.liga);const msg=[];if(P.res.length){const L=(ANA.liga.res[P.j]||[]).filter(x=>!P.res.some(k=>k.h===x.h&&k.a===x.a));ANA.liga.res[P.j]=L.concat(P.res);msg.push(`Jornada ${P.j} guardada: ${P.res.length} resultados${P.jPor?` (${P.jPor})`:""}`);}
      if(P.clas){ANA.liga.clas={j:P.clas.j||P.j,fecha:entIso(new Date()),rows:P.clas.rows};msg.push(`clasificación de la jornada ${ANA.liga.clas.j} guardada`);}
      anaParse=null;anaLigaOk=msg.join(" · ")+".";if(t)t.value="";saveAna();ligaOpen.delete("fed");}
    else ligaOpen.add("fed");
    return true;}
  if(a==="ligaundo"){if(anaLigaUndo){const L=JSON.parse(anaLigaUndo);ANA.liga={res:L.res||{},clas:L.clas||null};anaLigaUndo=null;anaLigaOk="";saveAna();}return true;}
  if(a==="savepar"){if(!anaParse)return true;anaLigaUndo=JSON.stringify(ANA.liga);const j=+q("#ligaJ").value;const keep=anaParse.res.filter((r,i)=>{const c=root.querySelector(`[data-pi="${i}"]`);return !c||c.checked;});
    const msg=[];if(keep.length){const L=(ANA.liga.res[j]||[]).filter(x=>!keep.some(k=>k.h===x.h&&k.a===x.a));ANA.liga.res[j]=L.concat(keep);msg.push(`jornada ${j}: ${keep.length} resultados guardados`);}
    if(anaParse.clas){ANA.liga.clas={j:anaParse.clas.j||j,fecha:entIso(new Date()),rows:anaParse.clas.rows};msg.push(`clasificación de la jornada ${ANA.liga.clas.j} guardada`);}
    anaParse=null;anaLigaOk=msg.join(" · ").replace(/^./,c=>c.toUpperCase())+".";ligaOpen.delete("fed");saveAna();return true;}
  if(a==="addman"){const j=+q("#mJ").value,h=q("#mH").value,aw=q("#mA").value,gh=num(q("#mGh").value),ga=num(q("#mGa").value);
    if(!j||h===aw||gh==null||ga==null){ligaErr="Revisa la jornada, los equipos y el marcador.";ligaOpen.add("man");return true;}
    (ANA.liga.res[j]=ANA.liga.res[j]||[]).push({h,a:aw,gh,ga});ligaOpen.add("j"+j);anaLigaOk=`Añadido a la jornada ${j}: ${h} ${gh}-${ga} ${aw}.`;anaLigaUndo=null;saveAna();return true;}
  if(a==="delres"){const L=ANA.liga.res[b.dataset.j];if(L){L.splice(+b.dataset.i,1);if(!L.length)delete ANA.liga.res[b.dataset.j];}saveAna();return true;}
  return false;}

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
    if(a==="addgc"){(p.gcl=p.gcl||[]).push({min:"",orig:"",por:""});rer();return;}
    if(a==="delgc"){(p.gcl||[]).splice(+b.dataset.i,1);rer();return;}
    if(a==="delg"){p.goles.splice(+b.dataset.i,1);rer();return;}
    if(a==="addt"){p.tarj.push({m:"",tipo:"A",min:""});rer();return;}
    if(a==="delt"){p.tarj.splice(+b.dataset.i,1);rer();return;}
  });
  // rejilla del vídeo: un toque suma (o resta) 1; se repinta solo la rejilla sin perder el desplazamiento
  const vidRe=()=>{const sc=$("#avgScroll");const x=sc?sc.scrollLeft:0;renderAnalista();const n=$("#avgScroll");if(n)n.scrollLeft=x;};
  const accSet=(p,m,k,val)=>{const prev=(p.acc[m]||{})[k]||0;val=Math.max(0,Math.round(val||0));if(val===prev)return false;anaUndo.push({id:p.id,m,k,prev});if(anaUndo.length>200)anaUndo.shift();
    const o=p.acc[m]=p.acc[m]||{};if(val)o[k]=val;else delete o[k];if(!Object.keys(o).length)delete p.acc[m];saveAna();return true;};
  box.addEventListener("click",e=>{const c=e.target.closest("[data-ac],[data-avm],[data-ajv],[data-a90]");if(!c)return;
    if(c.dataset.avm){anaAccMode=c.dataset.avm;vidRe();return;}
    if(c.dataset.ajv){anaJugV=c.dataset.ajv;renderAnalista();return;}
    if(c.dataset.a90){anaPer90=c.dataset.a90==="true";renderAnalista();return;}
    const p=anaSel&&anaPart(anaSel);if(!p)return;const i=c.dataset.ac.lastIndexOf("|");const m=c.dataset.ac.slice(0,i),k=c.dataset.ac.slice(i+1);const prev=(p.acc[m]||{})[k]||0;
    if(accSet(p,m,k,prev+(anaAccMode==="res"?-1:1))){vidRe();const el=box.querySelector(`[data-ac="${CSS.escape(c.dataset.ac)}"]`);if(el)el.classList.add(anaAccMode==="res"?"flashn":"flash");}});
  // escribiendo: Intro baja al siguiente jugador en la misma acción
  box.addEventListener("keydown",e=>{const t=e.target;if(e.key!=="Enter"||!t.dataset||!t.dataset.acv)return;e.preventDefault();const k=t.dataset.acv.slice(t.dataset.acv.lastIndexOf("|")+1);
    const col=[...box.querySelectorAll("[data-acv]")].filter(x=>x.dataset.acv.endsWith("|"+k));const nx=col[col.indexOf(t)+1];const key=nx?nx.dataset.acv:null;t.blur();
    if(key)setTimeout(()=>{const el=box.querySelector(`[data-acv="${CSS.escape(key)}"]`);if(el){el.focus();try{el.select();}catch(err){}}},20);});
  box.addEventListener("click",e=>{const b=e.target.closest("button[data-aact]");if(!b)return;const a=b.dataset.aact;
    if(a==="vidon"){anaVid=true;anaUndo=[];renderAnalista();window.scrollTo({top:0});return;}
    if(a==="vidoff"){anaVid=false;renderAnalista();return;}
    if(a==="undo"){const u=anaUndo.pop();if(u){const p=anaPart(u.id);const o=p.acc[u.m]=p.acc[u.m]||{};if(u.prev)o[u.k]=u.prev;else delete o[u.k];if(!Object.keys(o).length)delete p.acc[u.m];saveAna();}vidRe();return;}});
  box.addEventListener("change",e=>{const t=e.target;
    if(t.dataset.aact==="sort"){anaSort=t.value;renderAnalista();return;}
    if(t.dataset.aact==="corte"&&ANA.base){ANA.base.hastaJ=t.value;delete ANA.base.hasta;saveAna();renderAnalista();return;}
    if(t.dataset.aact==="accpl"){anaPlSel=t.value;renderAnalista();return;}
    const f=anaSel&&anaFixtures().find(x=>x.id===anaSel);if(!f)return;const p=anaPart(f.id);
    if(t.dataset.acv){const i=t.dataset.acv.lastIndexOf("|");const m=t.dataset.acv.slice(0,i),k=t.dataset.acv.slice(i+1);accSet(p,m,k,num(t.value)||0);
      // repinta los totales y vuelve a la casilla a la que ibas
      setTimeout(()=>{const a=document.activeElement;const key=a&&a.dataset?a.dataset.acv:null;vidRe();if(key){const el=box.querySelector(`[data-acv="${CSS.escape(key)}"]`);if(el){el.focus();try{el.select();}catch(err){}}}},0);return;}
    if(t.dataset.nota){const v=num(String(t.value).replace(",","."));if(v==null)delete p.nota[t.dataset.nota];else p.nota[t.dataset.nota]=Math.max(1,Math.min(10,v));saveAna();return;}
    if(t.dataset.af){const k=t.dataset.af;if(k==="gf"||k==="gc"){const v=num(t.value);if(v==null)delete p[k];else p[k]=v;}else if(k==="casa")p.casa=t.checked;else p[k]=t.value.trim();saveAna();if(k!=="notas")renderAnalista();return;}
    const row=(attr)=>t.closest(`[data-${attr}]`);
    if(t.dataset.cf){const i=+row("ci").dataset.ci;p.cambios[i][t.dataset.cf]=t.dataset.cf==="min"?num(t.value):t.value;if(t.dataset.cf==="entra"&&t.value&&p.conv[t.value]!=="T")p.conv[t.value]="S";saveAna();renderAnalista();return;}
    if(t.dataset.gcf){const i=+row("gci").dataset.gci;p.gcl[i][t.dataset.gcf]=t.dataset.gcf==="min"?num(t.value):t.value;saveAna();renderAnalista();return;}
    if(t.dataset.gf){const i=+row("gi").dataset.gi;p.goles[i][t.dataset.gf]=t.dataset.gf==="min"?num(t.value):t.value;saveAna();renderAnalista();return;}
    if(t.dataset.tf){const i=+row("ti").dataset.ti;p.tarj[i][t.dataset.tf]=t.dataset.tf==="min"?num(t.value):t.value;saveAna();renderAnalista();return;}});
})();
function anaReload(){loadAna();}
loadAna();
