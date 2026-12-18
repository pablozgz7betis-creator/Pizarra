// ================================================================ OJEADOR: vista de rivales, datos de liga, la ida y el directo al Analista
const OJ_KEYS=()=>["sistema",...RV_XL.map(x=>x[1]),...RV_EX.map(x=>x[0]),...RV_PH.map(x=>x[0]),"dano","duele"];
function ojComplete(f){const K=OJ_KEYS();const n=K.filter(k=>String(f[k]||"").trim()).length;return Math.round(n/K.length*100);}
// partido de ida o vuelta contra ese rival, tal como está en Analista
function ojFix(name,leg){const r=rvRows().find(x=>x.rival===name);if(!r||typeof anaFixtures!=="function")return null;const l=rvLeg(leg==="Ida"?r.ida:r.vuelta);if(!l)return null;
  return anaFixtures().find(f=>f.id==="J"+l.j)||null;}
function ojRes(name,leg){const f=ojFix(name,leg);const r=f?anaRes(f):null;return r?{...r,f}:null;}
function ojResTxt(name){return ["Ida","Vuelta"].map(k=>{const r=ojRes(name,k);return r?`${k}: <b class="ojr ${anaOut(r)}">${r.gf}-${r.gc}</b>`:"";}).filter(Boolean).join(" · ");}
function ojLiga(name){if(typeof ligaTable!=="function")return null;const t=ligaTable();const i=t.findIndex(x=>x.id===name);if(i<0)return null;return {...t[i],pos:t.completa?i+1:0};}
function ojLigaLine(name){const r=ojLiga(name);if(!r||!r.pj)return "";const pm=v=>(v/r.pj).toLocaleString("es-ES",{maximumFractionDigits:1});
  return `<div class="ojliga">${r.pos?`<b>${r.pos}º</b> · `:""}${r.pts} pts en ${r.pj} · marcan ${pm(r.gf)} y encajan ${pm(r.gc)} por partido <span class="racha">${r.last.slice(-5).map(x=>`<i class="${x}">${x}</i>`).join("")}</span></div>`;}
// mini campo con su sistema (su portería arriba)
function ojSisSvg(sis){const P=typeof rivPoints==="function"?rivPoints(sis):null;if(!P)return "";
  return `<svg class="ojsis" viewBox="-2 -2 72 70" role="img" aria-label="Su sistema: ${esc(sis)}"><rect x="-2" y="-2" width="72" height="70" fill="#2E7D4A"/><rect x="0" y="0" width="68" height="66" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".5"/>
    <rect x="14" y="0" width="40" height="16.5" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".5"/><line x1="0" y1="66" x2="68" y2="66" stroke="#fff" stroke-opacity=".7" stroke-width=".5"/>
    ${P.map(q=>`<circle cx="${q.x}" cy="${q.y}" r="2.6" fill="#D9483B" stroke="#fff" stroke-width=".6"/>`).join("")}</svg>`;}
// lo que pasó en la ida, para preparar la vuelta
function ojIdaHtml(name){const f=ojFix(name,"Ida");const r=f?anaRes(f):null;if(!r)return "";const p=ANA.partidos[f.id]||{};const ind=p.ind||{};
  const goles=(p.goles||[]).filter(g=>g.m).map(g=>`${g.m==="pp"?"en propia":shortName(g.m)}${g.min!=null&&g.min!==""?` ${g.min}′`:""}`);
  const pr=ANA_PRIO.filter(([k])=>p.prio&&p.prio[k]).map(([k,t])=>`${t} ${p.prio[k]}/5`);
  const iv=[["ocNos","ocasiones nuestras"],["ocEllos","ocasiones suyas"],["superan","superan nuestra presión"],["largo2","ganan el largo o la 2ª"],["contra","transiciones suyas con peligro"]].filter(([k])=>ind[k]).map(([k,t])=>`${ind[k]} ${t}`);
  return `<section class="card rvcard ojida"><div class="squadhead"><h2>Lo que pasó en la ida</h2><span class="muted" style="font-size:12.5px">${esc(f.j)} · ${esc(anaFecha(f.fecha))} · ${f.casa?"en casa":"fuera"}</span></div>
    <div class="ojidar"><b class="ojr big ${anaOut(r)}">${r.gf}-${r.gc}</b><div>${goles.length?`<p><b>Goles:</b> ${esc(goles.join(", "))}</p>`:""}${pr.length?`<p><b>Prioridades:</b> ${esc(pr.join(" · "))}</p>`:""}${iv.length?`<p><b>Datos:</b> ${esc(iv.join(" · "))}</p>`:""}</div></div>
    ${p.notas?`<p class="note" style="margin:0">${esc(p.notas)}</p>`:`<p class="muted" style="margin:0;font-size:13px">Sin análisis apuntado en Analista.</p>`}</section>`;}
// vista de todos los rivales: cuándo toca, cómo van, qué tenemos ojeado
function ojRivalesHtml(){const now=Date.now();const rows=rvRows().filter(r=>!stcRetirado(r.rival)).map(r=>{const f=rvFicha(r.rival);const l=rvNextLeg(r);const c=ojComplete(f);
    const days=l&&!l.past?Math.round((l.d.getTime()-now)/864e5):null;return {r,f,l,c,days,lg:ojLiga(r.rival)};})
    .sort((a,b)=>(a.days==null?999:a.days)-(b.days==null?999:b.days));
  const pend=rows.filter(o=>o.days!=null&&o.days<=21&&o.c<60);
  return `<section class="card rvcard"><div class="squadhead"><h2>Rivales${hlp("Por orden de partido. La barra es lo que tiene rellenado su ficha de ojeo; pulsa un rival para abrir su ficha.")}</h2></div>
    ${pend.length?`<div class="banner"><b>Por ojear antes de jugar:</b><span>${pend.map(o=>`${esc(o.r.rival)} (${o.l.txt}, ficha al ${o.c}%)`).join(" · ")}</span></div>`:""}
    <div class="ojtbl" role="table"><div class="ojrow hdr" role="row"><span>Rival</span><span>Próximo</span><span>Liga</span><span>Resultados</span><span>Ficha</span></div>
    ${rows.map(o=>`<button type="button" class="ojrow" role="row" data-oj="${esc(o.r.rival)}"><span class="ojn">${stcCrest(o.r.rival)}<b>${esc(o.r.rival)}</b>${o.f.sistema?`<small>${esc(o.f.sistema)}</small>`:""}</span>
      <span>${o.l&&!o.l.past?`${esc(o.l.txt)} · ${o.l.casa?"casa":"fuera"}${o.days!=null&&o.days<=7?` <i class="tag">esta semana</i>`:""}`:`<span class="muted">jugado</span>`}</span>
      <span>${o.lg&&o.lg.pj?`${o.lg.pos?o.lg.pos+"º · ":""}${o.lg.pts} pts <span class="racha">${o.lg.last.slice(-3).map(x=>`<i class="${x}">${x}</i>`).join("")}</span>`:`<span class="muted">–</span>`}</span>
      <span>${ojResTxt(o.r.rival)||`<span class="muted">–</span>`}</span>
      <span class="ojc"><i style="--p:${o.c}%" class="${o.c>=60?"ok":o.c>=30?"mid":"lo"}"></i>${o.c}%</span></button>`).join("")}</div></section>`;}
// el registro en directo pasa al partido de Analista
function ojLiveToAna(){const L=RVS.live;if(!L||!L.ev.length)return "No hay nada registrado en el directo.";if(typeof anaFixtures!=="function")return "";
  const fx=anaFixtures().filter(f=>f.rival===L.rival);if(!fx.length)return `No encuentro el partido contra ${L.rival} en el calendario.`;
  const hoy=Date.now();const f=fx.sort((a,b)=>Math.abs(Date.parse(a.fecha)-hoy)-Math.abs(Date.parse(b.fecha)-hoy))[0];const p=anaPart(f.id);const c=k=>L.ev.filter(x=>x.k===k).length;
  ANA_IND.forEach(([k])=>{p.ind[k]=c(k);});p.gf=c("golNos");p.gc=c("golEllos");
  if(L.notes&&L.notes.length&&!p.notas)p.notas=L.notes.map(n=>`${rvAbs(n.h,n.m)}′ ${n.txt}`).join("\n");saveAna();
  return `Pasado al Analista (${f.j} · ${f.rival}): marcador ${p.gf}-${p.gc} e indicadores. Completa allí la convocatoria y los goleadores.`;}
