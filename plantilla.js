// ================================================================ PLANTILLA
// Lista con las medias; al pulsar un jugador, su ventana (desglose, comparación, roles, incompatibilidades y datos).
// Pestaña Desarrollo: los planes de desarrollo individual (PDI) de todos y el de cada uno.
// Los datos viven en «pizarraJug.v1» (se sincroniza con el equipo). Solo motes y edad: ni nombres ni fechas de nacimiento.
const LSJ="pizarraJug.v1";
let JUG=null,plPending=null,plMsg="",plSel=null,plCmp="",plLine="all",plSort="orden",plEdit=false,plQ="",plView="lista",plTab="jug";

// ---------------------------------------------------------------- esquema de atributos (si el Excel trae otros nombres, mandan los del Excel)
const PL_LAB={
 tt:{B:"Control / 1er toque",C:"Conducción",D:"Pase corto",E:"Pase largo",F:"Centro / Asistencia",G:"Remate (pie)",H:"Remate (cabeza)",I:"Regate 1vs1",
     J:"Posicionamiento",K:"Lectura del juego",L:"Anticipación",M:"Juego sin balón",N:"Salida de balón",O:"Transición O→D",P:"Transición D→O",
     Q:"Pressing",R:"Cobertura defensiva",S:"Marcaje individual",T:"Entrada / duelo",U:"Juego aéreo defensivo",
     V:"Paradas / reflejos",W:"Salidas y achiques",X:"1vs1 / mano a mano",Y:"Juego aéreo (centros)",Z:"Juego con pie",AA:"Organización defensiva"},
 fi:{B:"Abdominales 60″",C:"30 m (s)",D:"Agilidad T (s)",E:"Salto horizontal (cm)",F:"Demi-Cooper 6′ (m)",
     G:"Velocidad",H:"Resistencia",I:"Fuerza",J:"Potencia / explosividad",K:"Agilidad / cambio de dirección",L:"Resistencia al contacto",M:"Recuperación"},
 me:{B:"Liderazgo",C:"Tolerancia a la presión",D:"Concentración",E:"Comunicación táctica",F:"Actitud competitiva",G:"Resiliencia / adversidad",
     H:"Disposición al sacrificio",I:"Aprendizaje / coachability",J:"Disciplina táctica",K:"Gestión del error",L:"Inteligencia emocional",M:"Valentía / agresividad"}
};
const PL_RANGE=(a,b)=>{const o=[];for(let c=XLSX_COL(a);c<=XLSX_COL(b);c++)o.push(XLSX_LET(c));return o;};
function XLSX_COL(l){let n=0;for(const ch of l)n=n*26+(ch.charCodeAt(0)-64);return n-1;}
function XLSX_LET(n){let s="";n++;while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26);}return s;}
const PL_BLOCKS=[
 {k:"tec",t:"Técnicos",s:"tt",c:PL_RANGE("B","I")},
 {k:"tac",t:"Tácticos",s:"tt",c:PL_RANGE("J","P")},
 {k:"def",t:"Defensivos",s:"tt",c:PL_RANGE("Q","U")},
 {k:"por",t:"Portero",s:"tt",c:PL_RANGE("V","AA"),gk:true},
 {k:"fis",t:"Físico (valoración)",s:"fi",c:PL_RANGE("G","M")},
 {k:"men",t:"Mental y competencial",s:"me",c:PL_RANGE("B","M")}
];
const PL_TESTS=PL_RANGE("B","F");
// áreas del diamante: las mismas que el COMPARADOR del Excel
const PL_AREAS=[["Técnica",[["tt","B"],["tt","C"],["tt","D"],["tt","I"]]],["Ataque",[["tt","F"],["tt","G"],["tt","M"],["tt","P"]]],["Visión y pase",[["tt","E"],["tt","K"],["tt","N"]]],
 ["Duelo defensivo",[["tt","Q"],["tt","S"],["tt","T"]]],["Lectura defensiva",[["tt","J"],["tt","L"],["tt","O"],["tt","R"]]],["Juego aéreo",[["tt","H"],["tt","U"]]],
 ["Velocidad",[["fi","G"],["fi","J"],["fi","K"]]],["Físico",[["fi","H"],["fi","I"],["fi","L"],["fi","M"]]],["Mental",PL_RANGE("B","M").map(l=>["me",l])]];
const PL_AREAS_GK=[["Paradas",[["tt","V"]]],["Salidas",[["tt","W"]]],["1 contra 1",[["tt","X"]]],["Juego aéreo",[["tt","Y"]]],["Juego con pie",[["tt","Z"]]],["Organización",[["tt","AA"]]],["Mental",PL_RANGE("B","M").map(l=>["me",l])]];
const PL_ESTADOS=["Sin empezar","En curso","Conseguido","Aparcado"];
const PL_CTX=["Siempre","Ambos laterales o carrileros ofensivos","Ambos laterales o carrileros","Ambos en el doble pivote"];
const PL_AREA_PDI=["Técnica","Táctica","Física","Mental"];

// ---------------------------------------------------------------- guardar y cargar
function saveJug(){try{localStorage.setItem(LSJ,JSON.stringify(JUG));}catch(e){plMsg="No se ha podido guardar en este dispositivo.";}}
function loadJug(){try{const s=JSON.parse(localStorage.getItem(LSJ)||"null");JUG=s&&s.players?s:null;}catch(e){JUG=null;}}
const plLab=(s,l)=>(JUG&&JUG.labels&&JUG.labels[s]&&JUG.labels[s][l])||PL_LAB[s][l]||l;
const plVal=(m,s,l)=>{const j=JUG&&JUG.players[m];const o=j&&j[s];return o&&o[l]!=null?o[l]:null;};
const plAvg=a=>{const v=a.filter(x=>x!=null);return v.length?Math.round(v.reduce((x,y)=>x+y,0)/v.length*100)/100:null;};
const plIsGK=m=>{const j=JUG&&JUG.players[m];const p=DATA&&DATA.players?DATA.players.find(x=>x.name===m):null;return (j&&j.dem==="POR")||(p&&p.dem==="POR");};
function plMeans(m){const tt=plAvg(PL_RANGE("B","U").map(l=>plVal(m,"tt",l))),fi=plAvg(PL_RANGE("G","M").map(l=>plVal(m,"fi",l))),me=plAvg(PL_RANGE("B","M").map(l=>plVal(m,"me",l)));
  const gk=plIsGK(m)?plAvg(PL_RANGE("V","AA").map(l=>plVal(m,"tt",l))):null;return {tt,fi,me,gk,glob:plAvg([tt,fi,me])};}
function plAreas(m,gk){return (gk?PL_AREAS_GK:PL_AREAS).map(([n,cs])=>[n,plAvg(cs.map(([s,l])=>plVal(m,s,l)))]);}

// ---------------------------------------------------------------- índices de rol y ABP a partir de los atributos (los mismos pesos que el Excel)
function plIdx(p){const ix={};Object.keys(W).forEach(code=>{if((code==="POR-L")!==(p.dem==="POR"))return;let s=0,d=0;
  for(const [S,L,wt] of W[code]){const v=plVal(p.name,S.toLowerCase(),L);if(v==null)continue;s+=wt*v;d+=wt;}if(d>0&&s>0)ix[code]=Math.round(s/d*10)/10;});return ix;}
function plAbp(p){if(p.dem==="POR")return {};const h10=a=>a?Math.max(1,Math.min(10,1+(a-160)/3.5)):null;const ab={};
  for(const k in ABP_W){let s=0,d=0;for(const [S,L,wt] of ABP_W[k]){const v=S==="AL"?h10(p.alt):plVal(p.name,S.toLowerCase(),L);if(v==null)continue;s+=wt*v;d+=wt;}if(d>0)ab[k]=Math.round(s/d*10)/10;}
  return ab;}
// la Jornada usa lo que diga la Plantilla: altura, índices de rol y de ABP
function applyJug(){if(!JUG||!DATA||!DATA.players)return;
  DATA.players.forEach(p=>{const j=JUG.players[p.name];if(!j)return;if(j.alt)p.alt=j.alt;
    const ix=plIdx(p);if(Object.keys(ix).length)p.idx={...(p.idx||{}),...ix};const ab=plAbp(p);if(Object.keys(ab).length)p.abp=ab;});
  if(typeof ensureDerived==="function")ensureDerived(DATA);}
function jugReload(){loadJug();applyJug();}

// ---------------------------------------------------------------- importar del Excel de plantilla (nombres y fechas solo de paso, para emparejar)
function parseJug(wb,motes){
  const rows=n=>sheetRows(wb,n)||[];const TT=rows("TÉCNICO-TÁCTICO"),FI=rows("FÍSICO"),ME=rows("MENTAL-COMPETENCIAL"),PLR=rows("PLANTILLA"),DB=rows("DEBILIDADES INDIVIDUALES");
  const nz=v=>String(v??"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[^A-Z0-9 ]/g," ").replace(/\s+/g," ").trim();
  const labs=(R,a,b)=>{const h=R[3]||[];const o={};PL_RANGE(a,b).forEach(l=>{const v=h[XLSX_COL(l)];if(v)o[l]=String(v).replace(/\s+/g," ").trim();});return o;};
  const labels={tt:labs(TT,"B","AA"),fi:labs(FI,"B","M"),me:labs(ME,"B","M")};
  const set=new Set(motes);const P={};motes.forEach(m=>P[m]={mote:m});
  const grab=(R,a,b,key)=>{for(let i=4;i<R.length;i++){const r=R[i]||[];const m=String(r[0]??"").trim();if(!set.has(m))continue;const o={};
    PL_RANGE(a,b).forEach(l=>{const v=num(r[XLSX_COL(l)]);if(v!=null)o[l]=v;});P[m][key]=o;}};
  grab(TT,"B","AA","tt");grab(FI,"B","M","fi");grab(ME,"B","M","me");
  for(let i=4;i<ME.length;i++){const r=ME[i]||[];const m=String(r[0]??"").trim();const t=r[XLSX_COL("O")];if(set.has(m)&&t!=null&&String(t).trim())P[m].rend=String(t).trim();}
  // datos de la hoja PLANTILLA: se emparejan por nombre y apellidos y luego se descartan
  const hr=PLR.findIndex(r=>(r||[]).some(v=>nz(v)==="NOMBRE"));const H=(PLR[hr]||[]).map(nz);const ci=k=>H.findIndex(h=>h.startsWith(k));
  const C={nom:ci("NOMBRE"),ape:ci("APELLIDOS"),edad:ci("EDAD"),dem:ci("DEMARCACION"),dem2:ci("2DA"),pos:ci("POSICION"),pie:ci("PIERNA"),alt:ci("ALTURA"),peso:ci("PESO"),club:ci("ANO CLUB"),niv:ci("NIVEL"),obs:ci("OBSERV")};
  const g=(r,k)=>C[k]>=0?r[C[k]]:null;
  const pr=hr<0?[]:PLR.slice(hr+1).filter(r=>r&&nz(g(r,"nom"))).map(r=>({tok:(nz(g(r,"nom"))+" "+nz(g(r,"ape"))).split(" ").filter(Boolean),ape:nz(g(r,"ape")),r}));
  const ALIAS=(typeof PRIV!=="undefined"&&PRIV.alias)||{};const used=new Set();const rowOf={};
  motes.forEach((m,mi)=>{const k=nz(m);const al=ALIAS[k]?nz(ALIAS[k]):"";let best=-1,bs=0;
    pr.forEach((x,i)=>{if(used.has(i))return;let s=0;if(al&&x.ape.includes(al))s=10;else if(x.tok.includes(k))s=8;else if(k.length>=3&&x.tok.some(t=>t.startsWith(k)))s=6;else if(x.tok.some(t=>t.length>=4&&k.startsWith(t)))s=4;if(s>bs){bs=s;best=i;}});
    if(best<0&&pr.length===motes.length&&!used.has(mi))best=mi;
    if(best>=0){used.add(best);rowOf[m]=best;const r=pr[best].r;const t=v=>v==null?"":String(v).replace(/\s+/g," ").trim();
      Object.assign(P[m],{edad:num(g(r,"edad")),dem:t(g(r,"dem")),dem2:t(g(r,"dem2")),pos:t(g(r,"pos")),pie:t(g(r,"pie")),alt:num(g(r,"alt")),peso:num(g(r,"peso")),club:num(g(r,"club")),niv:t(g(r,"niv")),obs:t(g(r,"obs"))});}});
  // debilidades: la hoja usa nombre y apellidos → se busca la fila de PLANTILLA que más se parece
  const byRow={};Object.entries(rowOf).forEach(([m,i])=>byRow[i]=m);
  const matchFull=name=>{const tk=nz(name).split(" ").filter(t=>t.length>=3);let best=-1,bs=0;
    pr.forEach((x,i)=>{const s=tk.filter(t=>x.tok.includes(t)).reduce((a,t)=>a+(x.ape.includes(t)?2:1),0);if(s>bs){bs=s;best=i;}});return byRow[best]||null;};
  const dh=DB.findIndex(r=>(r||[]).some(v=>/^JUGADOR$/.test(nz(v))));
  if(dh>=0)DB.slice(dh+1).forEach(r=>{if(!r||!nz(r[0]))return;
    const m=matchFull(r[0]);if(!m)return;const t=v=>v==null?"":String(v).replace(/\s+/g," ").trim();
    const deb={tec:t(r[2]),tac:t(r[3]),fis:"",men:t(r[4])};const plan=t(r[5]);const area=(/^(t[eé]cnica|t[aá]ctica|f[ií]sica|mental)/i.exec(plan)||[])[1]||"";
    const A=area?PL_AREA_PDI.find(a=>nz(a)===nz(area))||"":"";
    P[m].pdi={deb,obj:plan?[{id:"o"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),area:A||(area?area:""),plan:A?plan.replace(/^[^:]*:\s*/,""):plan,ind:t(r[6]),resp:"",rev:"",estado:PL_ESTADOS.includes(t(r[7]))?t(r[7]):"Sin empezar"}]:[]};});
  motes.forEach(m=>{P[m].pdi=P[m].pdi||{deb:{tec:"",tac:"",fis:"",men:""},obj:[]};});
  const res={v:1,labels,order:motes.slice(),players:P,loaded:Date.now(),edited:0};
  Object.defineProperty(res,"_match",{value:matchFull,enumerable:false}); // solo para importar otras hojas; no se guarda
  return res;
}
// llamada desde «Cargar documentos» con el libro de plantilla
function plFromWorkbook(wb){
  const motes=(DATA&&DATA.players?DATA.players:[]).map(p=>p.name);
  const j=parseJug(wb,motes);JUG=j;saveJug();applyJug();plMsg="";
  if(typeof ausFromWorkbook==="function")ausFromWorkbook(wb,j._match);
  if(typeof anaFromWorkbook==="function")anaFromWorkbook(wb,j._match);
  if(typeof psiFromWorkbook==="function")psiFromWorkbook(wb,j._match);
  if(typeof fisFromWorkbook==="function"){if(!FIS)loadFis();fisFromWorkbook(wb,j._match);}
}

// ---------------------------------------------------------------- edición
function plTouch(){JUG.edited=Date.now();saveJug();applyJug();}
function plSetAttr(m,s,l,v){const j=JUG.players[m];j[s]=j[s]||{};if(v==null)delete j[s][l];else j[s][l]=Math.max(1,Math.min(10,v));plTouch();}
function plSetField(m,k,v){JUG.players[m][k]=v;plTouch();}
function plSetRating(m,code,v){const p=DATA.players.find(x=>x.name===m);if(!p)return;p.ratings=p.ratings||{};if(v>0)p.ratings[code]=v;else delete p.ratings[code];
  if(DATA.derived)DATA.derived=DATA.derived.filter(c=>c!==code||!p.ratings[code]);save();JUG.edited=Date.now();saveJug();}

// ---------------------------------------------------------------- exportar a Excel (copia para consultar o imprimir)
function plExportXlsx(){
  if(!JUG)return;const wb=XLSX.utils.book_new();const ms=JUG.order.filter(m=>JUG.players[m]);
  const sheet=(name,aoa)=>XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),name);
  sheet("PLANTILLA",[["Jugador","Demarcación","2ª demarcación","Posición específica","Edad","Pierna","Altura (cm)","Peso (kg)","Años en el club","Nivel anterior","Observaciones"],
    ...ms.map(m=>{const j=JUG.players[m];return [m,j.dem||"",j.dem2||"",j.pos||"",j.edad??"",j.pie||"",j.alt??"",j.peso??"",j.club??"",j.niv||"",j.obs||""];})]);
  const blk=(s,a,b,extra)=>[["Jugador",...PL_RANGE(a,b).map(l=>plLab(s,l)),...extra.map(e=>e[0])],...ms.map(m=>[m,...PL_RANGE(a,b).map(l=>plVal(m,s,l)??""),...extra.map(e=>e[1](m)??"")])];
  sheet("TÉCNICO-TÁCTICO",blk("tt","B","AA",[["Media campo",m=>plMeans(m).tt],["Media portero",m=>plMeans(m).gk]]));
  {const fl=(m,l)=>{if(typeof FIS_T==="undefined"||!FIS)return plVal(m,"fi",l);const T=FIS_T.find(x=>x.fi===l);const L=T&&fisLast(m,T.k);return T?(L?L.v:null):plVal(m,"fi",l);};
   sheet("FÍSICO",[["Jugador",...PL_RANGE("B","M").map(l=>plLab("fi",l)),"Media física"],...ms.map(m=>[m,...PL_RANGE("B","M").map(l=>fl(m,l)??""),plMeans(m).fi??""])]);}
  sheet("MENTAL-COMPETENCIAL",blk("me","B","M",[["Media mental",m=>plMeans(m).me],["Rendimiento partido vs entreno",m=>JUG.players[m].rend||""]]));
  const codes=ROLES_BASE.map(r=>r[0]);
  sheet("ROLES",[["Jugador","Demarcación",...codes.map(c=>ROLE_NAME[c]||c)],["","",...codes],...ms.map(m=>{const p=DATA.players.find(x=>x.name===m);return [m,p?p.dem:"",...codes.map(c=>p&&p.ratings&&p.ratings[c]?p.ratings[c]:"")];})]);
  sheet("DEBILIDADES Y PDI",[["Jugador","Debilidad técnica","Debilidad táctica","Debilidad física","Debilidad mental","Área","Plan de mejora","Indicador","Responsable","Revisión","Estado"],
    ...ms.flatMap(m=>{const d=JUG.players[m].pdi||{deb:{},obj:[]};const base=[m,d.deb.tec||"",d.deb.tac||"",d.deb.fis||"",d.deb.men||""];
      return d.obj.length?d.obj.map((o,i)=>[...(i?["","","","",""]:base),o.area,o.plan,o.ind,o.resp,o.rev,o.estado]):[[...base,"","","","","",""]];})]);
  if(typeof fisExportSheets==="function")fisExportSheets().forEach(([n,aoa])=>sheet(n,aoa));
  const out=XLSX.write(wb,{bookType:"xlsx",type:"array"});const d=new Date();
  const fn=`Plantilla_STC_${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}.xlsx`;
  return DLP.then(dl=>dl.save({filename:fn,data:new Blob([out],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})})).then(()=>fn);
}

// ---------------------------------------------------------------- pintar
const PL_LINE=d=>{d=String(d||"").toUpperCase();if(d==="POR")return "POR";if(/^(DFC|LT|LD|LI|CAR|DF)/.test(d))return "DEF";if(/^(DEL|DC|EX)/.test(d))return "DEL";return "MED";};
const PL_LINES=[["all","Todos"],["POR","Porteros"],["DEF","Defensas"],["MED","Medios"],["DEL","Delanteros"]];
const plTone=v=>v==null?"":v>=7.5?"hi":v>=5.5?"mid":"lo";
const plFmt=v=>v==null?"–":(Math.round(v*10)/10).toLocaleString("es-ES",{minimumFractionDigits:1,maximumFractionDigits:1});
function plRadar(m,cmp){const gk=plIsGK(m);const A=plAreas(m,gk),B=cmp?plAreas(cmp,gk):null;const n=A.length;const R=96,cx=150,cy=132;
  const pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/n;const r=R*Math.max(0,Math.min(10,v||0))/10;return [cx+r*Math.cos(a),cy+r*Math.sin(a)];};
  let s=`<svg class="plradar" viewBox="0 0 300 268" role="img" aria-label="Perfil por áreas de ${esc(shortName(m))}${cmp?" comparado con "+esc(shortName(cmp)):""}">`;
  [2,4,6,8,10].forEach(k=>{s+=`<polygon points="${A.map((_,i)=>pt(i,k).join(",")).join(" ")}" class="g${k===10?" o":""}"/>`;});
  A.forEach((_,i)=>{const [x,y]=pt(i,10);s+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="ax"/>`;});
  const poly=(L,c)=>`<polygon points="${L.map(([,v],i)=>pt(i,v).join(",")).join(" ")}" class="${c}"/>`+L.map(([,v],i)=>v==null?"":`<circle cx="${pt(i,v)[0]}" cy="${pt(i,v)[1]}" r="2.6" class="${c}d"/>`).join("");
  if(B)s+=poly(B,"pb");s+=poly(A,"pa");
  A.forEach(([nm,v],i)=>{const a=-Math.PI/2+i*2*Math.PI/n;const x=cx+(R+14)*Math.cos(a),y=cy+(R+14)*Math.sin(a);const anc=Math.abs(Math.cos(a))<0.25?"middle":Math.cos(a)>0?"start":"end";
    s+=`<text x="${x}" y="${y+3}" text-anchor="${anc}" class="lb">${esc(nm)}</text>`;});
  return s+`</svg>`;}
function plRow(m){const j=JUG.players[m];const p=DATA.players.find(x=>x.name===m);const M=plMeans(m);const out=typeof unavailable!=="undefined"&&unavailable.has(m);
  const nat=p&&p.ratings?Object.entries(p.ratings).filter(([,v])=>v>=3).map(([c])=>c):[];const act=(j.pdi&&j.pdi.obj||[]).filter(o=>o.estado==="Sin empezar"||o.estado==="En curso").length;
  return `<button type="button" class="plr${plSel===m?" sel":""}${out?" out":""}" data-pl="${esc(m)}" aria-pressed="${plSel===m}">
    <span class="plr-n"><b>${esc(shortName(m))}</b><small>${esc(j.pos||j.dem||"")}${j.edad?` · ${j.edad} años`:""}${j.alt?` · ${j.alt} cm`:""}${out?" · no disponible":""}</small></span>
    <span class="plr-dem">${esc(j.dem||"")}</span>
    <span class="plr-m">${M.gk!=null?`<i class="${plTone(M.gk)}" title="Media de portero">${plFmt(M.gk)}<em>POR</em></i>`:`<i class="${plTone(M.tt)}" title="Técnico-táctica">${plFmt(M.tt)}<em>T-T</em></i>`}<i class="${plTone(M.fi)}" title="Física">${plFmt(M.fi)}<em>FÍS</em></i><i class="${plTone(M.me)}" title="Mental">${plFmt(M.me)}<em>MEN</em></i><i class="g ${plTone(M.glob)}" title="Global">${plFmt(M.glob)}<em>GLOB</em></i></span>
    <span class="plr-r">${nat.slice(0,4).map(c=>`<span class="rc${isDerived(c)?" est":""}" title="${esc(ROLE_NAME[c]||c)}${isDerived(c)?" · nota estimada":""}">${esc(c)}</span>`).join("")}${act?`<span class="pdib" title="Objetivos del PDI en marcha">PDI ${act}</span>`:""}${typeof psAvisos==="function"&&psAvisos(m).length?`<span class="psib" title="${esc(psAvisos(m).map(x=>x.t).join(" · "))}">💬 ${psAvisos(m).length}</span>`:""}</span></button>`;}
function plNumIn(m,s,l){const v=plVal(m,s,l);return `<input type="number" class="plin" min="1" max="10" step="0.5" inputmode="decimal" value="${v??""}" data-at="${s}:${l}" aria-label="${esc(plLab(s,l))}">`;}
function plBar(v){return `<span class="plbar"><span style="width:${v==null?0:v*10}%" class="${plTone(v)}"></span></span><b class="plv">${v==null?"–":plFmt(v)}</b>`;}
// ---------------------------------------------------------------- ventana del jugador: medias en pequeño, desglose, comparación, roles e incompatibilidades
const PL_CHEV=`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>`;
const plCmpOk=m=>plCmp&&plCmp!==m&&JUG.players[plCmp]&&plIsGK(plCmp)===plIsGK(m)?plCmp:"";
const plActivos=m=>((JUG.players[m].pdi&&JUG.players[m].pdi.obj)||[]).filter(o=>o.estado==="Sin empezar"||o.estado==="En curso");
function plMini(M,gk,who){return `<div class="plmini${who?" "+who:""}" role="list" aria-label="Medias">${(gk?[["POR",M.gk,"Portero"]]:[["T-T",M.tt,"Técnico-táctica"]]).concat([["FÍS",M.fi,"Física"],["MEN",M.me,"Mental"],["GLOB",M.glob,"Global"]]).map(([k,v,t])=>`<span role="listitem" class="${plTone(v)}${k==="GLOB"?" g":""}" title="${t}: ${plFmt(v)}"><b>${plFmt(v)}</b><em>${k}</em></span>`).join("")}</div>`;}
function plWinBar(m,back,extra){const j=JUG.players[m];
  return `<div class="plwinbar"><button type="button" class="plback" data-plact="back" aria-label="Volver a ${back}">${PL_CHEV}<span>${back}</span></button>
    <div class="plwint"><h2>${esc(shortName(m))}</h2><p class="muted">${esc([j.pos,j.dem,j.dem2&&"también "+j.dem2].filter(Boolean).join(" · "))}</p></div>${extra||""}
    <button type="button" class="btn${plEdit?" primary":""}" data-plact="edit" aria-pressed="${plEdit}">${plEdit?"Hecho":"Editar"}</button></div>`;}
function plJugHtml(m){const j=JUG.players[m];const p=DATA.players.find(x=>x.name===m);const gk=plIsGK(m);const M=plMeans(m);const E=plEdit;
  const same=JUG.order.filter(x=>x!==m&&JUG.players[x]&&plIsGK(x)===gk);const c=plCmpOk(m);const act=plActivos(m).length;
  const fld=(k,lab,type)=>E?`<label class="plf"><span>${lab}</span><input class="txtin" data-fd="${k}" type="${type||"text"}" value="${esc(j[k]??"")}"${type==="number"?' inputmode="decimal"':""}></label>`
    :`<div class="plf"><span>${lab}</span><b>${esc(j[k]??"")||"–"}</b></div>`;
  let h=plWinBar(m,"Plantilla",plMini(M,gk));
  // comparación: arriba, porque cambia el gráfico y cada atributo
  h+=`<div class="plcmpbar"><label class="plcmp">Comparar con <select data-plact="cmp"><option value="">Nadie</option>${same.map(x=>`<option value="${esc(x)}"${c===x?" selected":""}>${esc(shortName(x))}</option>`).join("")}</select></label>
    ${c?`<div class="pllegend"><span class="a">${esc(shortName(m))}</span><span class="b">${esc(shortName(c))}</span></div>${plMini(plMeans(c),gk,"b")}`:""}</div>`;
  const att=(b,l)=>{const va=plVal(m,b.s,l);const lab=esc(plLab(b.s,l));
    if(E)return `<li${c?` class="cmped"`:""}><span>${lab}</span>${plNumIn(m,b.s,l)}${c?`<b class="plv b">${plFmt(plVal(c,b.s,l))}</b>`:""}</li>`;
    if(!c)return `<li><span>${lab}</span>${plBar(va)}</li>`;
    const vb=plVal(c,b.s,l);const d=va!=null&&vb!=null?Math.round((va-vb)*10)/10:null;
    return `<li class="cmp"><span>${lab}</span><span class="plbar2" aria-hidden="true"><span class="a" style="width:${va==null?0:va*10}%"></span><span class="b" style="width:${vb==null?0:vb*10}%"></span></span><b class="plv a">${plFmt(va)}</b><b class="plv b">${plFmt(vb)}</b><em class="pld ${d>0?"up":d<0?"dn":""}">${d==null||d===0?"=":(d>0?"+":"−")+plFmt(Math.abs(d))}</em></li>`;};
  h+=`<div class="plwgrid"><div class="plcard plradarc"><h3>Diamante <span class="muted">· escala 1-10</span></h3>${plRadar(m,c)}
      ${c?`<table class="pldiff"><tbody>${plAreas(m,gk).map(([n,v],i)=>{const w=plAreas(c,gk)[i][1];const d=v!=null&&w!=null?Math.round((v-w)*10)/10:null;
        return `<tr><th>${esc(n)}</th><td class="a">${plFmt(v)}</td><td class="b">${plFmt(w)}</td><td class="${d>0?"up":d<0?"dn":""}">${d==null?"":(d>0?"+":"")+plFmt(d)}</td></tr>`;}).join("")}</tbody></table>`:""}</div>
    ${PL_BLOCKS.filter(b=>!b.gk||gk).map(b=>{const ma=plAvg(b.c.map(l=>plVal(m,b.s,l))),mb=c?plAvg(b.c.map(l=>plVal(c,b.s,l))):null;
      return `<div class="plcard"><h3>${b.t} <span class="muted">· media ${c?`<span class="va">${plFmt(ma)}</span> <span class="vb">· ${plFmt(mb)}</span>`:plFmt(ma)}</span></h3><ul class="platt">${b.c.map(l=>att(b,l)).join("")}</ul></div>`;}).join("")}</div>`;
  // roles
  if(p){const codes=ROLES_BASE.map(r=>r[0]).filter(cd=>(cd==="POR-L")===gk);
    h+=`<div class="plcard"><h3>Roles <span class="muted">· nota 1-3 y encaje 1-10 calculado con los atributos</span></h3><div class="plroles">${codes.map(cd=>{const r=rating(p,cd),ix=idx(p,cd);
      return `<div class="plrole ${rCls(r)}"><span class="rn" title="${esc(DEF[cd]||"")}">${esc(ROLE_NAME[cd]||cd)}${isDerived(cd)?" <small>(estimada)</small>":""}</span>${E?`<select data-rl="${cd}" aria-label="Nota en ${esc(ROLE_NAME[cd]||cd)}"><option value="0"${!r?" selected":""}>–</option>${[1,2,3].map(v=>`<option value="${v}"${r===v?" selected":""}>${v}</option>`).join("")}</select>`:`<b>${r||"–"}</b>`}<span class="ri">${ix!=null?plFmt(ix):""}</span></div>`;}).join("")}</div>
      ${p.note?`<p class="plobs"><b>Notas:</b> ${esc(p.note)}</p>`:""}</div>`;}
  // incompatibilidades (las usa la Jornada)
  if(p){const inc=(DATA.incompat||[]).map((x,i)=>({...x,i})).filter(x=>x.a===m||x.b===m);const others=JUG.order.filter(x=>x!==m&&DATA.players.some(q=>q.name===x));
    h+=`<div class="plcard"><h3>Incompatibilidades <span class="muted">· parejas que no funcionan juntas</span></h3>
      ${inc.length?`<ul class="plinc">${inc.map(x=>`<li><b>${esc(shortName(x.a===m?x.b:x.a))}</b> <span class="tag">${esc(x.ctx)}</span> <span>${esc(x.motivo)}</span>${E?`<button type="button" class="btn" data-plact="delinc" data-ii="${x.i}">Quitar</button>`:""}</li>`).join("")}</ul>`:`<p class="muted">Ninguna.</p>`}
      ${E?`<div class="plfs plincadd"><label class="plf"><span>Con</span><select data-ni="b">${others.map(x=>`<option value="${esc(x)}">${esc(shortName(x))}</option>`).join("")}</select></label>
        <label class="plf"><span>Cuándo</span><select data-ni="ctx">${PL_CTX.map(cx=>`<option>${cx}</option>`).join("")}</select></label>
        <label class="plf wide"><span>Motivo</span><input class="txtin" data-ni="motivo" placeholder="Por qué no funcionan juntos"></label>
        <button type="button" class="btn" data-plact="addinc">Añadir incompatibilidad</button></div>`:""}</div>`;}
  // datos personales y enlace a su plan de desarrollo
  h+=`<div class="plcard"><h3>Datos</h3><div class="plfs">${fld("edad","Edad","number")}${fld("alt","Altura (cm)","number")}${fld("peso","Peso (kg)","number")}${fld("pie","Pierna")}${fld("dem","Demarcación")}${fld("dem2","2ª demarcación")}${fld("pos","Posición específica")}${fld("club","Años en el club","number")}${fld("niv","Nivel anterior")}</div>
    ${E?`<label class="plf wide"><span>Observaciones</span><textarea class="txtin" data-fd="obs" rows="2">${esc(j.obs||"")}</textarea></label>`:j.obs?`<p class="plobs">${esc(j.obs)}</p>`:""}
    ${j.rend?`<p class="plobs"><b>Partido vs entreno:</b> ${esc(j.rend)}</p>`:""}
    <div><button type="button" class="btn" data-plact="gopdi">Plan de desarrollo${act?` · ${act} en marcha`:""} ›</button></div></div>`;
  return h;}

// ---------------------------------------------------------------- plan de desarrollo individual (pestaña Desarrollo)
function plPdiBlock(m){const j=JUG.players[m];const E=plEdit;const d=j.pdi||{deb:{},obj:[]};const act=d.obj.filter(o=>o.estado==="Sin empezar"||o.estado==="En curso").length;
  return `<div class="plcard pdi"><h3>Debilidades</h3>
    <div class="pldeb">${[["tec","Técnica"],["tac","Táctica"],["fis","Física"],["men","Mental"]].map(([k,t])=>E?`<label class="plf wide"><span>Debilidad ${t.toLowerCase()}</span><textarea class="txtin" rows="2" data-deb="${k}">${esc(d.deb[k]||"")}</textarea></label>`:d.deb[k]?`<div class="plf wide"><span>Debilidad ${t.toLowerCase()}</span><p>${esc(d.deb[k])}</p></div>`:"").join("")||`<p class="muted">Sin debilidades apuntadas.</p>`}</div></div>
  <div class="plcard pdi"><h3>Objetivos</h3>
    ${act>2?`<p class="plwarn">Tiene ${act} objetivos en marcha. Con más de 2 por mesociclo no mejora ninguno: aparca los menos importantes.</p>`:""}
    <div class="plobjs">${d.obj.map((o,i)=>E?`<div class="plobj ed" data-oi="${i}">
        <div class="plfs"><label class="plf"><span>Área</span><select data-ob="area"><option value=""></option>${PL_AREA_PDI.map(a=>`<option${o.area===a?" selected":""}>${a}</option>`).join("")}</select></label>
        <label class="plf"><span>Estado</span><select data-ob="estado">${PL_ESTADOS.map(a=>`<option${o.estado===a?" selected":""}>${a}</option>`).join("")}</select></label>
        <label class="plf"><span>Quién lo trabaja</span><input class="txtin" data-ob="resp" value="${esc(o.resp||"")}" placeholder="Pablo, Garza…"></label>
        <label class="plf"><span>Revisión</span><input class="txtin" type="date" data-ob="rev" value="${esc(o.rev||"")}"></label></div>
        <label class="plf wide"><span>Plan de mejora</span><textarea class="txtin" rows="2" data-ob="plan">${esc(o.plan||"")}</textarea></label>
        <label class="plf wide"><span>Indicador que se ve en el campo</span><textarea class="txtin" rows="2" data-ob="ind">${esc(o.ind||"")}</textarea></label>
        <button type="button" class="btn" data-plact="delobj" data-oi="${i}">Quitar objetivo</button></div>`
      :`<div class="plobj"><div class="plobj-h"><span class="tag">${esc(o.area||"Objetivo")}</span><span class="est e${PL_ESTADOS.indexOf(o.estado)}">${esc(o.estado)}</span>${o.rev?`<span class="muted">revisión ${esc(new Date(o.rev+"T12:00:00").toLocaleDateString("es-ES",{day:"numeric",month:"short"}))}</span>`:""}${o.resp?`<span class="muted">· ${esc(o.resp)}</span>`:""}</div>
        <p>${esc(o.plan||"")}</p>${o.ind?`<p class="muted"><b>Indicador:</b> ${esc(o.ind)}</p>`:""}</div>`).join("")||`<p class="muted">Sin objetivos.</p>`}</div>
    ${E?`<button type="button" class="btn" data-plact="addobj">Añadir objetivo</button>`:`<p class="muted" style="margin:0;font-size:12.5px">Para añadir o cambiar objetivos, pulsa Editar.</p>`}</div>`;}
function plPdiWin(m){return plWinBar(m,"Desarrollo",`<button type="button" class="btn" data-plact="goattr">Ver atributos</button>`)+plPdiBlock(m);}
function plPdiOverview(){const ms=JUG.order.filter(m=>JUG.players[m]&&DATA.players.some(p=>p.name===m));const hoy=entIso(new Date());
  const objs=[];ms.forEach(m=>((JUG.players[m].pdi&&JUG.players[m].pdi.obj)||[]).forEach(o=>{if(o.estado==="Sin empezar"||o.estado==="En curso")objs.push({m,o});}));
  objs.sort((a,b)=>(a.o.rev||"9999")<(b.o.rev||"9999")?-1:(a.o.rev||"9999")>(b.o.rev||"9999")?1:0);
  const venc=objs.filter(x=>x.o.rev&&x.o.rev<hoy).length;const sinPlan=ms.filter(m=>{const d=JUG.players[m].pdi;return !d||(!Object.values(d.deb||{}).some(Boolean)&&!(d.obj||[]).length);}).length;
  const fd=d=>new Date(d+"T12:00:00").toLocaleDateString("es-ES",{weekday:"short",day:"numeric",month:"short"});
  return `<div class="adh pdih"><div><h2>Planes de desarrollo</h2><p class="muted">${objs.length} objetivo${objs.length===1?"":"s"} en marcha${venc?` · <b class="plvenc">${venc} con la revisión pasada</b>`:""}${sinPlan?` · ${sinPlan} jugador${sinPlan===1?"":"es"} sin plan`:""}</p></div></div>
    <h3 class="pdisub">Próximas revisiones</h3>
    ${objs.length?`<div class="avg"><table class="avt pdirev"><thead><tr><th scope="col">Revisión</th><th scope="col" class="avn">Jugador</th><th scope="col">Área</th><th scope="col">Objetivo</th><th scope="col">Quién</th><th scope="col">Estado</th></tr></thead><tbody>
      ${objs.map(({m,o})=>`<tr><td class="${o.rev&&o.rev<hoy?"plvenc":""}">${o.rev?esc(fd(o.rev))+(o.rev<hoy?" · pasada":""):`<span class="muted">sin fecha</span>`}</td><th scope="row" class="avn"><button type="button" class="pname" data-pdipl="${esc(m)}">${esc(shortName(m))}</button></th><td>${o.area?`<span class="tag">${esc(o.area)}</span>`:""}</td><td class="pdiplan">${esc(o.plan||"")}</td><td>${esc(o.resp||"")}</td><td><span class="est e${PL_ESTADOS.indexOf(o.estado)}">${esc(o.estado)}</span></td></tr>`).join("")}</tbody></table></div>`:`<p class="muted">Ningún objetivo en marcha.</p>`}
    <h3 class="pdisub">Jugadores</h3>
    ${(()=>{const vac=ms.filter(m=>{const d=JUG.players[m].pdi;return !d||(!Object.values(d.deb||{}).some(Boolean)&&!(d.obj||[]).length);});const con=ms.filter(m=>!vac.includes(m));
    // los que no tienen nada, en una sola línea; en cuanto se les pone algo, salen como los demás (Pablo, 17-dic)
    return `${vac.length?`<p class="pdivac"><span class="muted">Sin plan:</span> ${vac.map(m=>`<button type="button" class="pname" data-pdipl="${esc(m)}">${esc(shortName(m))}</button>`).join(", ")}</p>`:""}
    <div class="pdigrid">${con.map(m=>{const j=JUG.players[m];const d=j.pdi||{deb:{},obj:[]};const a=plActivos(m).length;const debs=[["tec","Téc"],["tac","Tác"],["fis","Fís"],["men","Men"]].filter(([k])=>d.deb&&d.deb[k]);
      return `<button type="button" class="pdip" data-pdipl="${esc(m)}"><span class="pdip-n"><b>${esc(shortName(m))}</b><small>${esc(j.pos||j.dem||"")}</small></span>
        <span class="pdip-s">${a?`<span class="pdib">${a} en marcha</span>`:`<span class="muted">sin objetivos</span>`}${a>2?`<span class="plvenc">demasiados</span>`:""}</span>
        <span class="pdip-d">${debs.length?debs.map(([,t])=>`<span class="rc">${t}</span>`).join(""):`<span class="muted">sin debilidades</span>`}</span></button>`;}).join("")}</div>`;})()}`;}

function renderPlantilla(){const box=$("#viewPlantilla");if(!box)return;
  if(!JUG||!DATA||DATA.source!=="excel"){box.innerHTML=`<div class="banner"><b>Todavía no hay plantilla.</b><span>Carga el Excel de plantilla (Jugadores_Plantilla) para importar a los jugadores con sus atributos, roles y debilidades. A partir de ahí se edita aquí.</span><label class="btn primary" for="fileIn">Cargar el Excel de plantilla</label></div>`;return;}
  const top=`${plPending?`<div class="banner"><b>Has cargado un Excel de plantilla.</b><span>La plantilla ya se edita en la app: si sigues, los atributos, roles y debilidades de la app se sustituyen por los del Excel y se borran las alineaciones guardadas.</span><button type="button" class="btn primary" data-plact="pendok">Sustituir con el Excel</button><button type="button" class="btn" data-plact="pendno">Dejar la app como está</button></div>`:""}
    ${plMsg?`<div class="banner"><b>Aviso.</b><span>${esc(plMsg)}</span></div>`:""}`;
  if(plSel&&!JUG.players[plSel]){plSel=null;plView="lista";}
  if(plView==="jugador"&&plSel){box.innerHTML=top+`<section class="card plficha plwin" id="plFicha">${plTab==="pdi"?plPdiWin(plSel):plJugHtml(plSel)}</section>`;return;}
  if(plTab==="pdi"){box.innerHTML=top+`<section class="card pdiov">${plPdiOverview()}</section>`;return;}
  let ms=JUG.order.filter(m=>JUG.players[m]&&DATA.players.some(p=>p.name===m));
  const M={};ms.forEach(m=>M[m]=plMeans(m));
  if(plLine!=="all")ms=ms.filter(m=>PL_LINE(JUG.players[m].dem)===plLine);
  if(plQ){const q=stcNorm(plQ);ms=ms.filter(m=>stcNorm(m).includes(q));}
  const by={orden:null,glob:m=>-(M[m].glob??0),tt:m=>-(M[m].gk??M[m].tt??0),fi:m=>-(M[m].fi??0),me:m=>-(M[m].me??0),edad:m=>JUG.players[m].edad??99,alt:m=>-(JUG.players[m].alt??0)}[plSort];
  if(by)ms=[...ms].sort((a,b)=>by(a)-by(b));
  const nOut=typeof unavailable!=="undefined"?JUG.order.filter(m=>unavailable.has(m)).length:0;
  box.innerHTML=top+`<div class="pltool card"><div class="seg" role="group" aria-label="Línea">${PL_LINES.map(([k,t])=>`<button type="button" data-pline="${k}" aria-pressed="${plLine===k}">${t}</button>`).join("")}</div>
      <input class="txtin plq" type="search" placeholder="Buscar jugador" value="${esc(plQ)}" aria-label="Buscar jugador" data-plact="q">
      <label class="lbl">Ordenar <select data-plact="sort">${[["orden","Orden de la plantilla"],["glob","Media global"],["tt","Técnico-táctica"],["fi","Física"],["me","Mental"],["edad","Edad"],["alt","Altura"]].map(([k,t])=>`<option value="${k}"${plSort===k?" selected":""}>${t}</option>`).join("")}</select></label>
      <span class="muted plcount">${JUG.order.length} jugadores${nOut?` · ${nOut} no disponible${nOut>1?"s":""}`:""}</span>
      <button type="button" class="btn" data-plact="xlsx">Exportar a Excel</button></div>
    <section class="card pllist" aria-label="Jugadores"><div class="plr hdr" aria-hidden="true"><span class="plr-n">Jugador</span><span class="plr-dem">Dem.</span><span class="plr-m"><i>T-T</i><i>FÍS</i><i>MEN</i><i>GLOB</i></span><span class="plr-r">Roles naturales</span></div>${ms.map(plRow).join("")||`<p class="muted" style="padding:12px">Nadie con ese filtro.</p>`}</section>`;
}
function plGo(view,tabk,m){if(m)plSel=m;plView=view;if(tabk)plTab=tabk;if(typeof hmSecbar==="function")hmSecbar();renderPlantilla();
  if(view==="lista"&&plSel){const r=document.querySelector(`#viewPlantilla [data-pl="${CSS.escape(plSel)}"]`);if(r){r.scrollIntoView({block:"center"});r.focus({preventScroll:true});return;}}
  window.scrollTo({top:0});}
// ---------------------------------------------------------------- eventos
(()=>{const box=$("#viewPlantilla");if(!box)return;
  box.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.pl){if(plCmp===b.dataset.pl)plCmp="";plGo("jugador","jug",b.dataset.pl);return;}
    if(b.dataset.pdipl){plGo("jugador",null,b.dataset.pdipl);return;}
    if(b.dataset.pline){plLine=b.dataset.pline;renderPlantilla();return;}
    const a=b.dataset.plact;if(!a)return;
    if(a==="back"){plEdit=false;plGo("lista");return;}
    if(a==="gopdi"){plGo("jugador","pdi");return;}
    if(a==="goattr"){plGo("jugador","jug");return;}
    if(a==="edit"){plEdit=!plEdit;renderPlantilla();return;}
    if(a==="addobj"){const d=JUG.players[plSel].pdi=JUG.players[plSel].pdi||{deb:{},obj:[]};d.obj.push({id:"o"+Date.now().toString(36),area:"",plan:"",ind:"",resp:"",rev:"",estado:"Sin empezar"});plTouch();renderPlantilla();return;}
    if(a==="delinc"){DATA.incompat.splice(+b.dataset.ii,1);save();JUG.edited=Date.now();saveJug();renderPlantilla();return;}
    if(a==="addinc"){const w=b.closest(".plincadd");const g=k=>w.querySelector(`[data-ni="${k}"]`).value.trim();const o=g("b");if(!o)return;
      DATA.incompat=DATA.incompat||[];DATA.incompat.push({a:plSel,b:o,ctx:g("ctx"),motivo:g("motivo")||"No funcionan juntos."});save();JUG.edited=Date.now();saveJug();renderPlantilla();return;}
    if(a==="delobj"){JUG.players[plSel].pdi.obj.splice(+b.dataset.oi,1);plTouch();renderPlantilla();return;}
    if(a==="pendok"&&plPending){const wb=plPending;plPending=null;try{loadPlantillaWb(wb,true);}catch(err){plMsg=err.message||String(err);}renderPlantilla();return;}
    if(a==="pendno"){plPending=null;renderPlantilla();return;}
    if(a==="xlsx"){b.disabled=true;try{const fn=await plExportXlsx();plMsg=`Copia en Excel lista: ${fn}. Es para consultar o imprimir: va sin nombres completos ni fechas de nacimiento.`;}catch(err){plMsg=err&&err.code==="declined"?"":"No se ha podido crear el Excel.";}renderPlantilla();return;}
  });
  box.addEventListener("change",e=>{const t=e.target;const m=plSel;
    if(t.dataset.plact==="cmp"){plCmp=t.value;renderPlantilla();return;}
    if(t.dataset.plact==="sort"){plSort=t.value;renderPlantilla();return;}
    if(!m||!JUG||!JUG.players[m])return;
    if(t.dataset.at){const [s,l]=t.dataset.at.split(":");const v=num(t.value);if(t.dataset.raw){const j=JUG.players[m];j[s]=j[s]||{};if(v==null)delete j[s][l];else j[s][l]=v;plTouch();}else plSetAttr(m,s,l,v);renderPlantilla();return;}
    if(t.dataset.fd){const k=t.dataset.fd;const v=["edad","alt","peso","club"].includes(k)?num(t.value):t.value.trim();plSetField(m,k,v);renderPlantilla();return;}
    if(t.dataset.rl){plSetRating(m,t.dataset.rl,+t.value);renderPlantilla();return;}
    if(t.dataset.deb){const d=JUG.players[m].pdi=JUG.players[m].pdi||{deb:{},obj:[]};d.deb[t.dataset.deb]=t.value.trim();plTouch();return;}
    if(t.dataset.ob){const w=t.closest("[data-oi]");const o=JUG.players[m].pdi.obj[+w.dataset.oi];o[t.dataset.ob]=t.value.trim();plTouch();if(t.tagName==="SELECT")renderPlantilla();return;}
  });
  box.addEventListener("input",e=>{if(e.target.dataset.plact==="q"){plQ=e.target.value;const pos=e.target.selectionStart;renderPlantilla();const q=box.querySelector(".plq");if(q){q.focus();try{q.setSelectionRange(pos,pos);}catch(_){}}}});
})();
jugReload();
