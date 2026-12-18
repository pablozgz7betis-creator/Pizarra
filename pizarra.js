// =============================================================================
// Jornada › Pizarra (Pablo, 18-dic): campo libre con mi once y el sistema del rival
// de esta semana, para ver zonas muertas, por dónde salir, dónde aparecer.
// No se apunta nada: se mueven los muñecos con el editor de los dibujos de ejercicios.
// Se guarda por jornada (DIB["PZ:J15"]) para que siga igual al volver.
// =============================================================================
let pzArm=0;

// el próximo partido (el de esta semana): el primero que no ha pasado
function pzFix(){try{const hoy=entIso(new Date());const fx=(typeof anaFixtures==="function"?anaFixtures():[]).filter(f=>!f.amistoso);return fx.find(f=>f.fecha>=hoy)||null;}catch(e){return null;}}
const pzId=f=>f?"PZ:"+f.id:"PZ:libre";
function pzRivSys(){const r=typeof rivSystem==="function"?rivSystem():{s:""};return r.s||"1-4-4-2";}

// mi once (sistema y nombres de «Alineación») atacando hacia la derecha; el rival en espejo
function pzBase(rs){const d={bg:"campo",w:105,h:68,it:[],pz:1,rs};
  const S=SYS[sys];const L=(lineups&&lineups[sys])||{};
  if(S&&S.pos)S.pos.forEach(p=>{const pl=L[p.id]&&L[p.id].player;d.it.push({t:p.id==="POR"?"g":"a",x:+(105-p.y).toFixed(1),y:+p.x.toFixed(1),...(pl?{p:shortName(pl)}:{})});});
  // si uno de los suyos cae encima de uno de los míos, se aparta un poco para que se vean los dos
  const mine=d.it.slice();(rivPoints(rs)||rivPoints("1-4-4-2")).forEach(p=>{let x=105-p.y,y=p.x;if(mine.some(o=>Math.hypot(o.x-x,o.y-y)<3.2))x+=3.6;d.it.push({t:"b",x:+x.toFixed(1),y:+y.toFixed(1)});});
  return d;}
function pzCur(){const f=pzFix();const id=pzId(f);return {f,id,d:DIB[id]||pzBase(pzRivSys()),saved:!!DIB[id]};}

function renderPiz(){const box=$("#viewPiz");if(!box)return;const {f,id,d,saved}=pzCur();
  const rs=d.rs||pzRivSys();const fich=typeof rivSystem==="function"?rivSystem():{s:"",src:""};
  box.innerHTML=`<section class="card pzc">
    <div class="pzh"><div><div class="kicker">${f?`${esc(f.j)} · ${esc(entFmt(f.fecha))}`:"Sin partido próximo"}</div>
      <h2>${f?`${esc(f.rival)} <span class="muted" style="font-weight:500;font-size:15px">(${f.casa?"casa":"fuera"})</span>`:"Pizarra libre"}${typeof hlp==="function"?hlp("Tu once sale de «Alineación» (sistema y nombres) y el rival, del sistema de su ficha de Scouting. Toca el campo para mover a los jugadores con las herramientas de los dibujos: flechas, zonas, conos y texto. No se apunta nada: queda guardada para esta jornada y la siguiente empieza limpia.","Cómo funciona la pizarra"):""}</h2></div>
      <div class="pzctl"><label class="lbl">Su sistema <select id="pzRs">${RIV_SYS.map(k=>`<option value="${k}"${rs===k?" selected":""}>${k}${fich.s===k?" (ficha)":""}</option>`).join("")}</select></label>
        <label class="dibchk"><input type="checkbox" id="pzNm"${d.nonm?"":" checked"}> Nombres</label></div></div>
    <button type="button" class="pzboard" data-pz-open aria-label="Abrir la pizarra para mover a los jugadores">${dibSvg(d,{id:"pz"})}</button>
    <div class="row pzacts"><button type="button" class="btn primary" data-pz-open>Mover jugadores</button>
      <button type="button" class="btn" data-pz-reset${saved?"":" disabled"}>${pzArm?"¿Seguro? Toca otra vez":"Volver a colocar"}</button>
      <button type="button" class="btn" data-pz-png>Descargar imagen</button></div>
    <p class="muted" style="margin:0;font-size:12.5px">${saved?"Guardada para esta jornada.":`Tu once de «Alineación» (${esc(sys)}) contra su ${esc(rs)}.`}</p></section>`;}

(()=>{const box=$("#viewPiz");if(!box)return;
  box.addEventListener("click",async e=>{
    if(e.target.closest("[data-pz-open]")){const {f,id,d}=pzCur();const base=JSON.parse(JSON.stringify(d));
      dibOpen(id,{board:true,kicker:f?`Pizarra · ${f.j}`:"Pizarra",title:f?f.rival:"Pizarra libre",base:()=>base});return;}
    if(e.target.closest("[data-pz-reset]")){if(!pzArm){pzArm=1;renderPiz();setTimeout(()=>{if(pzArm){pzArm=0;renderPiz();}},4000);return;}
      pzArm=0;const {id,d}=pzCur();const nd=pzBase(d.rs||pzRivSys());if(d.nonm){nd.nonm=1;DIB[id]=nd;}else delete DIB[id];saveDib();renderPiz();return;}
    if(e.target.closest("[data-pz-png]")){const {f,d}=pzCur();try{await dibPng(d,`pizarra_${f?f.j+"_"+f.rival:"libre"}`.replace(/[^\wÁÉÍÓÚÑáéíóúñ-]+/g,"_"));}catch(err){}return;}});
  box.addEventListener("change",e=>{const {id,d,saved}=pzCur();
    if(e.target.id==="pzNm"){const nd=saved?d:JSON.parse(JSON.stringify(d));if(e.target.checked)delete nd.nonm;else nd.nonm=1;DIB[id]=nd;saveDib();renderPiz();}
    // cambiar su sistema recoloca a los suyos (los míos se quedan donde estén)
    if(e.target.id==="pzRs"){const rs=e.target.value;const nd=JSON.parse(JSON.stringify(d));nd.rs=rs;nd.it=nd.it.filter(o=>o.t!=="b");pzBase(rs).it.filter(o=>o.t==="b").forEach(o=>nd.it.push(o));DIB[id]=nd;saveDib();renderPiz();}});})();
