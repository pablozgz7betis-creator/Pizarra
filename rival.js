// ================================================================ RIVAL: guía de análisis, ficha de ojeo, plan y registro en directo
const RV_LS="pizarraRival.v1";
const RV_K=["rival","ida","vuelta","sistema","linea","presion","construyen","pivote","atacan","abp","clave","dano","duele","resIda","resVuelta","notas"];
// calendario de rivales (público). El scouting viene del Excel del calendario o de las fichas, nunca del código.
const RV_SEED=[["Escalerillas D-8","J1 · 6-sep · F","J18 · 24-ene · C"],["Cuarte","J2 · 13-sep · C","J19 · 31-ene · F"],["Actur P. Iglesias","J3 · 20-sep · F","J20 · 7-feb · C"],["Villa de Alagón","J4 · 27-sep · C","J21 · 14-feb · F"],["Paulinos F.C.","J5 · 4-oct · F","J22 · 21-feb · C"],["Montecarlo","J6 · 11-oct · C","J23 · 28-feb · F"],["Oliver","J7 · 25-oct · C","J24 · 7-mar · F"],["San Gregorio Arrabal","J8 · 1-nov · F","J25 · 14-mar · C"],["Caspe","J9 · 8-nov · C","J26 · 21-mar · F"],["Racing Zaragoza","J10 · 15-nov · F","J27 · 4-abr · C"],["La Cartuja","J11 · 22-nov · C","J28 · 11-abr · F"],["Villamayor","J12 · 29-nov · F","J29 · 18-abr · C"],["Valdefierro","J13 · 6-dic · C","J30 · 25-abr · F"],["Rey Fernando","J14 · 13-dic · F","J31 · 2-may · C"],["Balsas Picarral","J15 · 20-dic · C","J32 · 9-may · F"],["Alfindén","J16 · 10-ene · F","J33 · 16-may · C"],["San Agustín","J17 · 17-ene · C","J34 · 23-may · F"]].map(r=>Object.fromEntries(RV_K.map((k,i)=>[k,r[i]||""])));
// tabla «CÓMO SE TRADUCE CADA RESPUESTA A UNA DECISIÓN DEL MODELO» de la hoja SCOUTING
const RV_TRAD={
 E:{"Alta y deja espalda":"Verticalidad: extremo y punta atacan ese espacio en cuanto el receptor recibe de cara.","Baja y compacta":"No hay espalda: circulamos para moverla, pasillo interior y llegada de 2ª línea."},
 F:{"Alta y agresiva":"Salida corta de riesgo: el portero juega largo más a menudo y fijamos antes de progresar.","Esperan replegados":"Salir es fácil; el reto es romper el bloque. Amplitud y cambios de orientación."},
 G:{"Directo en largo":"No presionamos alto en balde: bloque medio, línea coordinada y ganar la segunda jugada.","Corto desde portero":"Presión alta con nuestros gatillos: merece la pena saltar arriba."},
 H:{"Recibe de espaldas":"Gatillo de oro: saltamos en cuanto le llega el pase.","Recibe de cara":"NO saltamos a ese pase: aguantamos línea y presionamos al lateral."},
 I:{"Bandas y centro":"Basculación y cierre del carril central del extremo del lado débil.","Interior entre líneas":"Distancia entre líneas reducida y vigilancia del pivote sobre ese receptor.","Contraataque":"Cuidado en transición defensiva: equilibrio permanente, no comprometer a los centrales."}
};
const RV_XL=[
 ["E","linea","Su última línea",["Alta y deja espalda","Media","Baja y compacta"]],
 ["F","presion","Su presión",["Alta y agresiva","Media","Esperan replegados"]],
 ["G","construyen","Cómo construyen",["Corto desde portero","Mixta","Directo en largo"]],
 ["H","pivote","Su pivote",["Recibe de cara","Recibe de espaldas","Apenas aparece","Doble pivote"]],
 ["I","atacan","Por dónde atacan",["Bandas y centro","Interior entre líneas","Directo a punta","Contraataque"]],
 ["J","abp","Su ABP",["Alto","Medio","Bajo"]]
];
const RV_EX=[
 ["puntas","Puntas","Cuántos delanteros fijan a nuestros centrales",["1 punta","2 puntas"]],
 ["perdida","Tras perder el balón","",["Presionan fuerte","Repliegan rápido","Se quedan quietos"]],
 ["robo","Tras robar","",["Contra directa","Aseguran la posesión"]],
 ["debil","Su lado débil","",["Basculan bien","Dejan el lado débil"]],
 ["portero","Su portero","",["Seguro por alto","Dudas por alto","Malo con el pie"]],
 ["cornerDef","Cómo defienden los córners","",["Zonal","Individual","Mixto"]],
 ["fisico","Físico","",["Aguantan los 90′","Caen al final"]],
 ["encajar","Cuando encajan","",["Se hunden","Reaccionan"]],
 ["campo","Su campo","",["Grande","Pequeño"]]
];
const RV_EXK=RV_EX.map(x=>x[0]);
// con balón y sin balón (Pablo, 18-dic): cada fase con su estructura, quién salta y su gatillo
const RV_PH=[
 ["sisBalon","Sistema con balón","Cómo se colocan al atacar",["Igual que el base","2-3-5","3-2-5","3-1-6","2-4-4","4-2-4"]],
 ["salida","Cómo sacan el balón","",["Salida de 2 + pivote","Pivote entre centrales","Salida de 3 con un lateral","Portero en línea","En largo"]],
 ["sisPres","Sistema al presionar","",["Igual que el base","1-4-4-2","1-4-2-3-1","1-4-3-3","1-4-1-4-1","1-3-4-3","1-5-3-2"]],
 ["saltan","Quién salta a presionar","",["2 puntas","Punta y mediapunta","Punta y extremo del lado","El interior al pivote","Presionan con 3"]],
 ["gatillo","Su gatillo de presión","El pase que no hay que dar",["Pase atrás","Pase al lateral","Control de espaldas","Balón al portero","Sin gatillo claro"]],
 ["perdiendo","Cuando van perdiendo","",["Pasan a 2 puntas","Meten un 9 alto","Juegan directo","Suben la presión","No cambian"]]];
// jugadores clave (máx. 3) y débiles (máx. 2)
const RV_POS=["POR","LD","DFC","LI","MCD","MC","MCO","ED","EI","DC"];
const RV_ROLK=["Pivote que cae entre centrales","9 de referencia aérea","9 que baja a recibir","Extremo a pierna cambiada","Lateral que llega","Mediapunta entre líneas","Central que conduce y rompe líneas","Lanzador de ABP","Rematador de ABP","Portero que juega con el pie"];
const RV_DEB=["Lento al espacio","No defiende el 1 contra 1","Pierde la marca en los centros","Recibe de espaldas y no gira","Flojo con la pierna mala","Sube y deja la espalda","Sale mal por alto"];
const RV_KP={claves:{max:3,lab:"Jugadores clave",ph:"Lo que defender"},debiles:{max:2,lab:"Jugadores débiles",ph:"Por dónde atacar"}};
const RV_SIS=["1-4-3-3","1-4-2-3-1","1-4-4-2","1-4-1-4-1","1-4-4-1-1","1-3-5-2","1-5-3-2","1-3-4-3","1-5-4-1"];
const RV_LAB={sistema:"Sistema",...Object.fromEntries(RV_XL.map(x=>[x[1],x[2]])),...Object.fromEntries(RV_EX.map(x=>[x[0],x[1]])),...Object.fromEntries(RV_PH.map(x=>[x[0],x[1]]))};
// ejercicios de la BBDD que salen en el plan (nombre corto y día, por si la BBDD no está cargada)
const RV_EJ={
 EJ002:["Posesión 8v8 en 4 zonas (cambio de orientación)","MD-4"],EJ003:["Posesión 4v4 + 3 comodines (amplitud)","MD-4"],EJ004:["Posesión con porterías distribuidas (ataque a la espalda)","MD-5"],
 EJ005:["Rondo posicional 4v4 + 3 (gatillo interior)","MD-4"],EJ007:["Doble rondo 5v1 con presión de 10″","MD-2"],EJ008:["Oleadas encadenadas 1v0 → 4v3","MD-2"],
 EJ010:["Partido con zona de ruptura","MD-5"],EJ011:["7v7 de duelo aéreo y segunda jugada","MD-4"],EJ012:["Test de finalización (dentro del área)","MD-4"],
 EJ014:["Salida en 3 equipos por las dos bandas","MD-5"],EJ015:["9v9 de los 5 carriles + bloque medio","MD-5"],EJ016:["Ataque-defensa con cuadrados interiores","MD-4"],
 EJ017:["ABP: córners y faltas laterales con zona de rechace","MD-2"],EJ018:["Duelos para orientar al atacante","MD-4"],EJ019:["Juego de zonas por carriles: salida y progresión","MD-5"],
 EJ020:["2v2 + apoyo con tercer hombre","MD-4"],EJ022:["Posesión a 3 equipos con gol por tercer hombre","MD-4"],EJ023:["Ruedas de tercer hombre con ruptura del lado débil","MD-2"],
 EJ024:["Rondo pañuelo: robo y salida","MD-2"],EJ025:["Balonmano con gol de cabeza y segunda jugada","MD-5"],EJ026:["Bloque medio 1-4-4-2 con salto por gatillo","MD-5"],
 EJ027:["Líneas de 4: que no pase nada por dentro","MD-4"],EJ028:["Balón largo al 9: duelo, despeje y segunda jugada","MD-4"],EJ029:["Salida en 3 zonas: superioridad atrás","MD-5"],
 EJ031:["Defender en inferioridad hasta las ayudas","MD-4"],EJ032:["Específico de centrales y laterales","MD-4"],EJ035:["Rondo que se abre: 4v2 → 7v4","MD-4"],
 EJ038:["Partido con segundo balón del entrenador","MD-4"],EJ039:["Oleadas 2v1 y 3v2: dividir y dar la banda","MD-4"],EJ040:["Rondos enfrentados: roba y sal","MD-4"],
 EJ041:["Córner en contra: zonales, marcas y rechace","MD-2"],EJ042:["Falta lateral y lejana en contra","MD-2"],EJ043:["Saque de banda largo y córner en corto en contra","MD-2"],
 EJ044:["Partido con «2 minutos para remontar»","MD-5"],EJ045:["Temporización del lateral y balón largo","MD-5"],EJ046:["Circuito: descarga del 9, apertura y llegada","MD-2"],
 EJ048:["Partido reducido: presión contra salida","MD-4"],EJ049:["Córners a favor por fases","MD-2"],EJ050:["Robo tras saque de banda rival y transición","MD-4"],
 EJ051:["Robo en el medio y contra en 3 carriles: ir o asegurar","MD-2"],EJ052:["Salida contra la presión del próximo rival","MD-5"],EJ053:["Finalización con entradas encadenadas","MD-2"],
 EJ054:["Línea de 4 contra balón largo y centro lateral","MD-4"],EJ055:["Doble área: 2 contra 2 con centradores","MD-4"]
};

// ---------------------------------------------------------------- guía
const RV_GPRE=[
 {t:"Antes de ir: fuentes y contexto",w:"lunes-martes",to:"Ficha: Su campo · Notas",b:[
  "Mejor dos partidos que uno: uno contra un equipo de arriba y otro contra uno de abajo. Contra el fuerte ves su plan sin balón; contra el débil, su ataque.",
  "Fuentes sin presupuesto: ojeo en directo, vídeo de algún padre o del club, actas de la federación (alineaciones, goleadores, minuto de los goles, cambios, tarjetas), clasificación y racha, y tus jugadores, que conocen a los suyos.",
  "Contexto: puesto y racha, en casa o fuera, campo (medidas, césped, estado), bajas y sancionados, y si su entrenador es fiel a un dibujo o cambia mucho.",
  "Patrones, no anécdotas: algo cuenta si se repite tres veces o sale en los dos partidos.",
  "Escala el esfuerzo: contra uno de abajo bastan tres cosas; contra uno directo o de arriba, la ficha entera."]},
 {t:"Su estructura: los primeros 10′ del ojeo",w:"dibujo y alturas",to:"Ficha: Sistema · Puntas · Su última línea · Su presión",b:[
  "Dibujo con balón y sin balón: casi nunca es el mismo (un 1-4-3-3 que defiende en 1-4-4-2 o en 1-4-1-4-1).",
  "Cuenta sus puntas, 1 o 2: decide nuestra salida de 3 y si el plan B 1-3-4-3 tiene sentido (solo contra 2 puntas).",
  "Altura de su última línea y de su presión: dónde empiezan a apretar, quién salta primero y a quién.",
  "Distancias: entre líneas (equipo largo o corto) y entre lateral y central (el canal)."]},
 {t:"Con balón: inicio, creación y finalización",w:"ataque organizado",to:"Ficha: Cómo construyen · Su pivote · Por dónde atacan",b:[
  "Inicio: ¿corto desde el portero o en largo? Si es largo, ¿a quién va y quién gana la segunda? ¿Abren los centrales? ¿Baja el pivote entre centrales? ¿Pierna mala del portero?",
  "Creación: ¿su pivote recibe de cara o de espaldas? ¿Tienen interiores entre líneas? ¿Laterales altos o por dentro? ¿Asociativos o de 1 contra 1?",
  "Finalización: desde qué banda centran y a qué palo, si llegan de segunda línea, si tiran de lejos o si buscan la espalda."]},
 {t:"Sin balón: bloque, línea y lado débil",w:"defensa organizada",to:"Ficha: Su lado débil · Dónde les hacemos daño",b:[
  "Bloque alto, medio o bajo; al hombre o en zona; quién salta, a quién y con qué gatillo.",
  "Qué dejan libre cuando saltan: ese es el hueco que vamos a buscar.",
  "Su línea: ¿achica o se hunde? ¿Tiene velocidad para defender la espalda? ¿El lateral contrario cierra el segundo palo?",
  "Lado débil: ¿basculan los cuatro o el extremo contrario se queda arriba?"]},
 {t:"Transiciones",w:"lo que más goles da en juveniles",to:"Ficha: Tras perder el balón · Tras robar",b:[
  "Tras perder: ¿presionan 5″, repliegan o se quedan quietos? ¿Cortan con falta?",
  "Tras robar: ¿contra directa (a quién y cuántos salen) o aseguran la posesión?",
  "Mira 4 o 5 transiciones de cada tipo antes de sacar conclusiones."]},
 {t:"Balón parado",w:"1 de cada 3 goles",to:"Ficha: Su ABP · Cómo defienden los córners · Su portero → pestaña ABP",b:[
  "Sus córners y faltas a favor: lanzador y pie, a qué zona, 2-3 rematadores (dorsal y altura), bloqueos, jugadas en corto, saques de banda largos.",
  "Cómo defienden: en zona, al hombre o mixto; cuántos en zona, si dejan gente arriba, si el portero sale por alto.",
  "Goles a balón parado a favor y en contra en las actas: marcan el nivel de su ABP."]},
 {t:"Jugadores clave y eslabones débiles",w:"nombres y dorsales",to:"Ficha: Jugadores clave · Su portero",b:[
  "2-3 jugadores clave: dorsal, puesto, pie y qué hacen. Qué hay que quitarles.",
  "1-2 eslabones débiles: lento, pierna mala, flojo por alto o que se calienta. Vale tanto como el bueno: ahí orientamos la presión y atacamos.",
  "Su portero: por alto, con el pie y en el 1 contra 1."]},
 {t:"Tramos, físico y cabeza",w:"cuándo y cómo",to:"Ficha: Físico · Cuando encajan · Notas",b:[
  "Cuándo marcan y cuándo encajan (actas): antes del descanso, al inicio de la segunda parte, últimos 15′.",
  "Si caen al final, guardamos piernas y apretamos desde el 60′; si crecen al final, los mejores siguen en el campo hasta el 90′.",
  "Cómo reaccionan al encajar (se hunden o se rebelan), si protestan al árbitro y si su banquillo los altera.",
  "Qué toca su entrenador cuando va perdiendo: dibujo, puntas, balón directo."]},
 {t:"Cerrar el ojeo: 3 + 3 + 1",w:"lo que llega al vestuario",to:"Plan de partido",b:[
  "Tres cosas donde les hacemos daño, tres que nos pueden doler y una de balón parado. Si no cabe ahí, un juvenil no lo retiene.",
  "Tradúcelo a decisiones: un ajuste de once o de rol, uno de presión o bloque, uno de ABP y un ejercicio por día del morfociclo.",
  "«Plan de partido» hace esa traducción con tu ficha y con la tabla de tu Excel. Tú decides qué entra."]}
];
const RV_GLIVE=[
 {t:"Antes del pitido",w:"calentamiento",b:[
  "¿Es el once que esperábamos? Dorsales clave, quién falta y quién juega de qué.",
  "Campo, viento y sol: quién ataca a favor en cada parte.",
  "El ayudante apunta en «En el partido»; tú miras el juego, no el móvil."]},
 {t:"0-15′: confirmar o desmentir el ojeo",w:"no tocar sin motivo",b:[
  "Dibujo real y número de puntas, altura de su línea, si salen en corto o en largo y cómo recibe su pivote.",
  "No cambies nada salvo que el plan esté claramente desmentido (por ejemplo, juegan con 2 puntas y salíamos con 2 centrales).",
  "Marca en «Confirmar el ojeo» lo que se cumple y lo que no: te dice qué decisión cambiar."]},
 {t:"15-30′: ajustes dentro del modelo",w:"sin cambiar de dibujo",b:[
  "Altura del bloque («¡ARRIBA!» / «¡BLOQUE!»), quién salta a su pivote, hacia qué banda orientamos la presión, por qué carril atacamos y el perfil de los laterales.",
  "Una corrección cada vez, al jugador más cercano a la banda, y que la pase él."]},
 {t:"30-45′: preparar el descanso",w:"elegir antes de entrar",b:[
  "Qué duelos ganamos y perdemos, por dónde nos llegan, dónde perdemos el balón.",
  "Decide ya la corrección del descanso: no la improvises en el vestuario."]},
 {t:"Descanso: 1 + 1",w:"vestuario",b:[
  "Primero 1-2′ de silencio: agua y respiración. Luego una corrección colectiva, una cosa que se está haciendo bien y, si hace falta, una individual en privado.",
  "Ganando: la siguiente acción, no el marcador. Perdiendo: lo que depende de nosotros, sin buscar culpables.",
  "«En el partido» te propone la corrección y la cosa buena con lo que ha apuntado el ayudante."]},
 {t:"45-60′: ¿qué ha cambiado el rival?",w:"su descanso también cuenta",b:[
  "Su entrenador también corrige: dibujo, puntas, altura de presión. Confírmalo en los primeros 5′.",
  "Si han cambiado, vuelve a «Confirmar el ojeo»."]},
 {t:"60-75′: fatiga y cambios",w:"piernas",b:[
  "El primer síntoma de cansancio son los duelos y las segundas jugadas: la suya y la nuestra.",
  "Cambios con piernas en banda y en la presión. Si ellos caen al final, es el momento de subir el bloque."]},
 {t:"75-90′: gestionar el marcador",w:"cierre",b:[
  "Ganando: «¡BLOQUE!», faltas tácticas lejos del área, «¡NUESTRO!» en cada córner y cambios que corten el ritmo.",
  "Perdiendo: más gente por delante del balón, balón al área y a por la segunda. Plan B 1-3-4-3 solo si juegan con 2 puntas.",
  "Empate: decide si el punto vale y no partas al equipo."]},
 {t:"Después de un gol",w:"los 5′ siguientes",b:[
  "A favor: 5′ de máxima concentración; si el rival se hunde, apretar.",
  "En contra: rutina de reinicio (mirada al capitán, palmada, la siguiente acción) y 5′ sin riesgo en la salida."]},
 {t:"Después del partido (24 h)",w:"para la vuelta",b:[
  "Compara el ojeo con lo que pasó: qué acertamos y qué no. Apúntalo en la ficha para la vuelta.",
  "El resumen de «En el partido» pasa a las notas de la ficha con un botón."]}
];

// ---------------------------------------------------------------- estado
let RVS={sub:"rivales",sel:"",selFor:"",fichas:{},live:null},rvMsg="",rvArm=0;
function rvNewLive(r){return {rival:r||"",half:1,running:false,t0:0,acc:0,ev:[],notes:[],conf:{}};}
function saveRival(){try{localStorage.setItem(RV_LS,JSON.stringify(RVS));}catch(e){}}
function loadRival(){try{const s=JSON.parse(localStorage.getItem(RV_LS)||"null");if(s&&typeof s==="object")RVS={...RVS,...s,fichas:s.fichas||{}};}catch(e){}if(!RVS.live)RVS.live=rvNewLive("");}
function rvCalScout(){try{return PLN&&PLN.cal&&Array.isArray(PLN.cal.scout)&&PLN.cal.scout.length?PLN.cal.scout:null;}catch(e){return null;}}
function rvRows(){const s=rvCalScout();if(!s)return RV_SEED;const names=new Set(s.map(r=>r.rival));return [...s,...RV_SEED.filter(r=>!names.has(r.rival))];}
function rvTrad(L,v){if(!v)return "";try{const t=PLN&&PLN.cal&&PLN.cal.trad;if(t&&t[L]&&t[L][v])return t[L][v];}catch(e){}return (RV_TRAD[L]&&RV_TRAD[L][v])||"";}

// fechas del calendario: «J13 · 6-dic · C». Una jornada sigue siendo la «próxima» hasta el domingo de esa semana a las 23:59.
const RV_MES={ene:0,feb:1,mar:2,abr:3,may:4,jun:5,jul:6,ago:7,sep:8,oct:9,nov:10,dic:11};
function rvLeg(s){const m=String(s||"").match(/J(\d+)\s*·\s*(\d{1,2})-([a-zñ]{3})\w*\s*·\s*([CF])/i);if(!m)return null;
  const mo=RV_MES[m[3].toLowerCase()];if(mo==null)return null;const y=mo>=7?2026:2027;
  return {j:+m[1],d:new Date(y,mo,+m[2]),txt:`J${m[1]} · ${m[2]}-${m[3].toLowerCase()}`,casa:m[4].toUpperCase()==="C"};}
function rvLegEnd(l){const e=new Date(l.d);e.setDate(e.getDate()+(7-e.getDay())%7);e.setHours(23,59,59,999);return e.getTime();}
function rvToday(){const t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate());}
function rvNextLeg(row){const t=rvToday();const legs=[["Ida",rvLeg(row.ida)],["Vuelta",rvLeg(row.vuelta)]].filter(x=>x[1]);
  const now=Date.now();const up=legs.filter(([,l])=>rvLegEnd(l)>=now).sort((a,b)=>a[1].d-b[1].d)[0];
  return up?{k:up[0],...up[1],past:false}:legs.length?{k:legs[legs.length-1][0],...legs[legs.length-1][1],past:true}:null;}
function rvAutoNext(){const now=Date.now();let best=null;
  rvRows().forEach(r=>{if(stcRetirado(r.rival))return;[rvLeg(r.ida),rvLeg(r.vuelta)].forEach(l=>{if(l&&rvLegEnd(l)>=now&&(!best||l.d<best.d))best={r:r.rival,d:l.d};});});
  return best?best.r:(rvRows()[0]||{}).rival||"";}
// la jornada de esta semana (o la próxima), contando las de descanso: {r, retirado, j, d, txt, casa}
function rvNextFixture(){const now=Date.now();let best=null;
  rvRows().forEach(r=>[rvLeg(r.ida),rvLeg(r.vuelta)].forEach(l=>{if(l&&rvLegEnd(l)>=now&&(!best||l.d<best.d))best={r:r.rival,retirado:stcRetirado(r.rival),...l};}));
  return best;}
function rvCur(){const auto=rvAutoNext();if(!RVS.sel||RVS.selFor!==auto||!rvRows().some(r=>r.rival===RVS.sel)){RVS.sel=auto;RVS.selFor=auto;}return RVS.sel;}

// ficha = base (Excel o copia) + cambios hechos aquí
function rvSplitWeb(notas){const m=String(notas||"").match(/^(.*?)\s*\|\|\s*Web:\s*(.*)$/s);if(!m)return {notas:String(notas||""),ex:{}};
  const ex={};m[2].split(";").forEach(p=>{const i=p.indexOf("=");if(i<0)return;const lab=p.slice(0,i).trim(),v=p.slice(i+1).trim();const d=RV_EX.find(x=>x[1]===lab);if(d&&d[3].includes(v))ex[d[0]]=v;});
  return {notas:m[1],ex};}
function rvBase(name){const r=rvRows().find(x=>x.rival===name)||{rival:name};const sp=rvSplitWeb(r.notas);return {...r,notas:sp.notas,...sp.ex};}
function rvFicha(name){const b=rvBase(name);const l=RVS.fichas[name];return l?{...b,...l,rival:name,ida:b.ida,vuelta:b.vuelta,resIda:b.resIda||l.resIda||"",resVuelta:b.resVuelta||l.resVuelta||""}:b;}
function rvSet(k,v){const n=rvCur();const f=rvFicha(n);RVS.fichas[n]={...f,[k]:v};saveRival();}
function rvPuntas(f){if(f.puntas)return f.puntas==="2 puntas"?2:1;const s=String(f.sistema||"").trim();if(!s)return 0;
  if(/(^|-)2$/.test(s)||/4-4-2$|3-5-2$|5-3-2$|4-1-3-2$/.test(s))return 2;return 1;}

// ---------------------------------------------------------------- del ojeo al plan
function rvPlan(f){
  const A=[],C=[],M={},W={},AL=[];
  const pushEj=(ids,why)=>(ids||[]).forEach(id=>{const md=rvEjMd(id);(W[md]=W[md]||{});const o=W[md][id]||(W[md][id]={id,n:0,why:[]});o.n++;if(!o.why.includes(why))o.why.push(why);});
  const add=(arr,t,src,ej,xl)=>{arr.push({t,src,xl:!!xl});pushEj(ej,src);};
  const mod=(k,t,src)=>{(M[k]=M[k]||[]).push({t,src});};
  const S=(k)=>`${RV_LAB[k]}: ${f[k]}`;
  const T=(L,k,arr,ej,alt)=>{const t=rvTrad(L,f[k]);if(t)add(arr,t,S(k),ej,true);else if(alt)add(arr,alt,S(k),ej);};
  const pun=rvPuntas(f);
  // E · su última línea
  if(f.linea==="Alta y deja espalda"){T("E","linea",A,["EJ010","EJ053","EJ023"]);
    add(A,"Desmarque de ruptura desde atrás (segunda línea o extremo de fuera a dentro): contra una línea alta, el que arranca en línea cae en fuera de juego.",S("linea"),["EJ004"]);
    mod("punta","Punta de ruptura (DC) antes que falso 9.",S("linea"));
    mod("salida","Pase largo diagonal a la espalda de su lateral preparado: lo juegan el lateral que cierra de 3er central o el pivote de cara.",S("linea"));}
  else if(f.linea==="Media")add(A,"Línea media: alterna amenaza a la espalda para hundirla y juego entre líneas cuando se hunde. Primero el desmarque de ruptura, después el apoyo.",S("linea"),["EJ004","EJ016"]);
  else if(f.linea==="Baja y compacta"){T("E","linea",A,["EJ016","EJ046","EJ003"]);
    add(A,"Contra bloque bajo valen el tiro de media distancia, el centro al segundo palo, la llegada de segunda línea y cada córner o falta lateral.",S("linea"),["EJ012","EJ049"]);
    add(C,"Con mucha gente en su campo, su arma es la contra: 3 por detrás del balón y 5″ de presión tras pérdida.",S("linea"),["EJ031","EJ007"]);
    mod("laterales","Uno alto para fijar la amplitud (LO) y el otro cierra como 3er central (LE): con los dos arriba nos matan a la contra.",S("linea"));
    mod("punta","Punta que descarga y fija centrales (DC o F9) e interior de llegada (IL).",S("linea"));}
  // F · su presión
  if(f.presion==="Alta y agresiva"){T("F","presion",C,["EJ052","EJ029"]);
    add(A,"Si saltan muchos, el hombre libre está detrás de su primera línea: atraer con el central o el portero y soltar al pivote de cara o al tercer hombre.",S("presion"),["EJ014","EJ048"]);
    mod("salida","Mixta: corto para atraerles y largo en diagonal al lado débil si saltan con 3 o más. En duda, fuera o largo: una pérdida en salida es una ocasión suya.",S("presion"));}
  else if(f.presion==="Media")add(A,"Presión media: salida con pausa para atraer y soltar; los centrales conducen hasta que salte alguien.",S("presion"),["EJ014","EJ019"]);
  else if(f.presion==="Esperan replegados"){T("F","presion",A,["EJ019","EJ002","EJ003"]);
    mod("salida","Corta y con pausa: los centrales conducen para fijar; el portero en largo solo con ventaja clara.",S("presion"));}
  // G · cómo construyen
  if(f.construyen==="Directo en largo"){T("G","construyen",C,["EJ028","EJ054","EJ011"]);
    add(C,"Contra el balón largo: un central disputa al corte, el otro cubre, el lateral cierra y el pivote vive cerca de la línea para la segunda jugada.",S("construyen"),["EJ045"]);
    mod("presion","«¡BLOQUE!» por defecto. «¡ARRIBA!» solo con gatillo claro: pase atrás al portero, pivote de espaldas, balón al lateral.",S("construyen"));
    mod("centrales","Uno al corte (CM) contra su punta de referencia y el otro de cobertura.",S("construyen"));}
  else if(f.construyen==="Corto desde portero"){T("G","construyen",A,["EJ026","EJ015","EJ022"]);
    add(C,"Si superan nuestra primera línea: la línea defensiva sube o baja a la vez y el portero barre la espalda.",S("construyen"),["EJ048"]);
    mod("presion","«¡ARRIBA!» con nuestros gatillos: pase atrás al portero, pivote de espaldas, balón al lateral. El 9 curva para orientar hacia una banda.",S("construyen"));}
  else if(f.construyen==="Mixta"){add(C,"Construcción mixta: leer el gatillo en cada saque. Si el portero mira largo, pasos atrás y a por la segunda; si juega corto al central, «¡ARRIBA!».",S("construyen"),["EJ026","EJ028"]);
    mod("presion","Bloque medio con «¡ARRIBA!» por gatillo. La voz la da el 9: lee si el portero va en largo o en corto.",S("construyen"));}
  // H · su pivote
  if(f.pivote==="Recibe de cara"){T("H","pivote",C,["EJ027"]);mod("bloque","El que sube con el 9 deja a su pivote en la sombra (tapa la línea de pase) y no salta a él.",S("pivote"));}
  else if(f.pivote==="Recibe de espaldas"){T("H","pivote",A,["EJ026","EJ022"]);mod("presion","Gatillo extra: pase a su pivote de espaldas = salta el más cercano y otro cierra su pase de cara.",S("pivote"));}
  else if(f.pivote==="Apenas aparece")add(C,"Su pivote apenas aparece: su juego no pasa por dentro. El 9 orienta la presión hacia una banda y encerramos contra la línea de cal; ojo a la segunda jugada del balón directo.",S("pivote"),["EJ050","EJ027"]);
  else if(f.pivote==="Doble pivote"){add(A,"Doble pivote: nuestro mediapunta solo está en inferioridad. Un interior o el extremo por dentro se suma para hacer 3 contra 2 por dentro.",S("pivote"),["EJ016","EJ005"]);
    mod("sistema","Si dudas entre dibujos: el 1-4-3-3 mete tres por dentro (pivote y dos interiores) contra su doble pivote.",S("pivote"));
    mod("bloque","El que sube con el 9 vigila al pivote que más toca; el otro interior cierra por dentro.",S("pivote"));}
  // I · por dónde atacan
  if(f.atacan==="Bandas y centro"){T("I","atacan",C,["EJ054","EJ039","EJ055"]);
    add(C,"En el área: el lateral contrario cierra el segundo palo, el pivote protege el punto de penalti y el extremo ayuda a su lateral para que no sea 2 contra 1.",S("atacan"),["EJ018"]);
    mod("laterales","El lateral del lado contrario al balón cierra el segundo palo antes de que salga el centro.",S("atacan"));}
  else if(f.atacan==="Interior entre líneas"){T("I","atacan",C,["EJ027"]);mod("bloque","Línea de 4 y mediocentros a 10-12 m; el pivote vigila al que recibe entre líneas.",S("atacan"));}
  else if(f.atacan==="Directo a punta")add(C,"Balón directo a su punta: que no se gire. El central se anticipa si llega, el otro cubre y ganamos la segunda.",S("atacan"),["EJ028","EJ032"]);
  else if(f.atacan==="Contraataque"){T("I","atacan",C,["EJ031","EJ038"]);
    add(C,"Tras pérdida en su campo: 5″ de presión o falta táctica lejos de nuestra área.",S("atacan"),["EJ007","EJ044"]);
    mod("laterales","Solo sube el lateral del lado del balón; el otro cierra como 3er central.",S("atacan"));}
  // J · su ABP
  if(f.abp==="Alto"){add(C,"Su balón parado es un arma: «¡NUESTRO!» en cada córner en contra, nada de faltas tontas cerca del área y despejar a banda antes que a córner.",S("abp"),["EJ041","EJ042","EJ043"]);
    mod("abp","En ABP › En contra, marca a sus 2-3 rematadores (los de Jugadores clave).",S("abp"));}
  else if(f.abp==="Medio"){mod("abp","Rutina normal de ABP en contra; repasar la zona de rechace.",S("abp"));pushEj(["EJ017"],S("abp"));}
  else if(f.abp==="Bajo")add(A,"Su balón parado es flojo: cada córner y falta lateral a favor es ventaja. Buscar el córner (centro raso que choque, conducción hasta línea de fondo).",S("abp"),["EJ049"]);
  // extras de la web
  if(pun===2){mod("salida",`${f.puntas?"Juegan con":"Su sistema lleva"} 2 puntas: salida de 3 (el lateral cierra) para tener 3 contra 2. El plan B 1-3-4-3 es una opción.`,f.puntas?S("puntas"):`Sistema: ${f.sistema}`);
    add(C,"Con 2 puntas atrás es 2 contra 2: el pivote no sale a presionar sin cobertura y el lateral contrario cierra siempre.",f.puntas?S("puntas"):`Sistema: ${f.sistema}`,["EJ031"]);}
  else if(pun===1)mod("salida",`${f.puntas?"Juegan con":"Su sistema lleva"} 1 punta: 2 centrales y el pivote bastan para salir; un lateral queda libre para subir. Plan B 1-3-4-3 no (solo contra 2 puntas).`,f.puntas?S("puntas"):`Sistema: ${f.sistema}`);
  if(f.perdida==="Presionan fuerte")add(A,"Tras perder presionan fuerte: al robar, el primer pase sale de esa zona (atrás-fuera o cambio de orientación) y atacamos la espalda que dejan.",S("perdida"),["EJ040","EJ002"]);
  else if(f.perdida==="Repliegan rápido")add(A,"Tras perder repliegan rápido: no forzar la contra. Asegurar la posesión y atacar en organizado.",S("perdida"),["EJ051"]);
  else if(f.perdida==="Se quedan quietos")add(A,"Tras perder se quedan quietos: transición ofensiva ya, atacar en menos de 6-8″.",S("perdida"),["EJ008","EJ051","EJ035"]);
  if(f.robo==="Contra directa"&&f.atacan!=="Contraataque")add(C,"Tras robar salen en contra directa: 3 por detrás del balón mientras atacamos.",S("robo"),["EJ031"]);
  else if(f.robo==="Aseguran la posesión")add(A,"Tras robar no salen rápido: nuestra presión tras pérdida tiene tiempo para recuperar arriba.",S("robo"),["EJ020","EJ024"]);
  if(f.debil==="Dejan el lado débil"){add(A,"Dejan el lado débil: cambio de orientación rápido al extremo contrario, con el lateral doblando.",S("debil"),["EJ023","EJ002"]);
    mod("laterales","El lateral del lado débil, alto para recibir el cambio.",S("debil"));}
  else if(f.debil==="Basculan bien")add(A,"Basculan bien: el cambio de orientación no basta; fijar por fuera y atacar por dentro (4 contra 3 interior).",S("debil"),["EJ016"]);
  if(f.portero==="Dudas por alto"){add(A,"Su portero duda por alto: centros cerrados al área pequeña, córners al primer palo y encima del portero, y llegar al rechace.",S("portero"),["EJ049","EJ025"]);
    mod("abp","Córners a favor cerrados hacia la portería y bloqueo al portero.",S("portero"));}
  else if(f.portero==="Seguro por alto")add(A,"Portero seguro por alto: centro atrás y raso (pase de la muerte), no colgar.",S("portero"),["EJ046"]);
  else if(f.portero==="Malo con el pie")mod("presion","Gatillo extra: pase atrás al portero = salta el 9 y cerramos el pase corto.",S("portero"));
  if(f.cornerDef==="Zonal")mod("abp","Defienden en zona: atacar el hueco entre sus zonales y llegar en carrera; bloqueo al que va a por el balón.",S("cornerDef"));
  else if(f.cornerDef==="Individual")mod("abp","Defienden al hombre: bloqueos y arrastres para liberar al mejor rematador.",S("cornerDef"));
  else if(f.cornerDef==="Mixto")mod("abp","Defensa mixta: atacar por detrás de su zonal del primer palo y bloquear a los marcadores.",S("cornerDef"));
  if(f.fisico==="Caen al final"){add(A,"Caen al final: guardar piernas, subir a «¡ARRIBA!» desde el 60′ y cambios con piernas en las bandas.",S("fisico"));mod("cambios","Desde el 55-60′, piernas frescas en banda y en la presión.",S("fisico"));}
  else if(f.fisico==="Aguantan los 90′"){add(C,"Aguantan los 90′: llegar al final con los mejores en el campo.",S("fisico"));mod("cambios","No quemar cambios antes del 60′ salvo lesión o tarjeta.",S("fisico"));}
  if(f.encajar==="Se hunden")add(A,"Cuando encajan se hunden: si marcamos, apretar 10′ más; el segundo llega.",S("encajar"));
  else if(f.encajar==="Reaccionan")add(C,"Cuando encajan reaccionan: tras marcar, 5′ de máxima concentración y balón lejos de nuestra área.",S("encajar"));
  if(f.campo==="Pequeño")add(A,"Campo pequeño: más segundas jugadas y balón parado; la presión alta cuesta menos y el balón directo rinde más.",S("campo"),["EJ011"]);
  else if(f.campo==="Grande")add(A,"Campo grande: amplitud real con los 5 carriles y cambios de orientación; más metros a su espalda.",S("campo"),["EJ019"]);
  // combinaciones y huecos
  if(f.presion==="Alta y agresiva"&&f.construyen==="Directo en largo")AL.push({l:"warn",t:"<b>Presionan arriba pero salen en largo.</b> Partido de segundas jugadas: la batalla está en el pivote y en la segunda línea, no en su salida."});
  if(f.linea==="Alta y deja espalda"&&f.presion==="Esperan replegados")AL.push({l:"warn",t:"<b>Línea alta con equipo replegado es raro.</b> Revisa el ojeo: quizá era un bloque medio-alto."});
  if(f.linea==="Baja y compacta"&&f.presion==="Alta y agresiva")add(A,"Presionan arriba con la línea baja: entre su presión y su defensa queda un hueco enorme. Superada la primera línea, el pivote recibe libre.","Su presión + su última línea",["EJ029"]);
  if(f.construyen==="Corto desde portero"&&f.pivote==="Recibe de cara")AL.push({l:"warn",t:"<b>Salen en corto y su pivote recibe de cara.</b> «¡ARRIBA!» sí, pero con su pivote en la sombra y presionando al lateral; saltar al pivote nos rompe."});
  rvPlanFases(f,A,C,M,add,mod,S);
  if(f.puntas&&f.sistema&&rvPuntas({sistema:f.sistema})!==rvPuntas({puntas:f.puntas}))AL.push({l:"warn",t:`<b>${esc(f.sistema)} con ${esc(f.puntas)}.</b> Cuenta con lo que viste en el campo (Puntas), no con el dibujo.`});
  const core=["sistema","linea","presion","construyen","pivote","atacan"].filter(k=>!f[k]);
  if(core.length)AL.push({l:core.length>=4?"err":"warn",t:`<b>Faltan ${core.length} dato${core.length>1?"s":""} del ojeo:</b> ${core.map(k=>RV_LAB[k]).join(", ")}. El plan sale genérico.`});
  // semana: los 3 más repetidos por día
  const WK={};Object.entries(W).forEach(([md,o])=>{WK[md]=Object.values(o).sort((a,b)=>b.n-a.n||a.id.localeCompare(b.id)).slice(0,3);});
  // charla: 3 ideas
  const first=s=>String(s||"").split(/[.\n;]/).map(x=>x.trim()).filter(Boolean)[0]||"";
  const ch=[];
  const d1=first(f.dano);ch.push(d1?`Les hacemos daño: ${d1.charAt(0).toLowerCase()+d1.slice(1)}.`:A[0]?`Les hacemos daño: ${A[0].t}`:"");
  const d2=first(f.duele);ch.push(d2?`Cuidado con: ${d2.charAt(0).toLowerCase()+d2.slice(1)}.`:C[0]?`Cuidado con: ${C[0].t}`:"");
  const pr=(M.presion||[])[0];ch.push(pr?`Sin balón: ${pr.t}`:(M.abp||[])[0]?`Balón parado: ${M.abp[0].t}`:"");
  return {A,C,M,W:WK,AL,ch:ch.filter(Boolean)};
}
// con balón, sin balón y jugadores (Pablo, 18-dic)
function rvKpTxt(p){return `${p.d?"su "+p.d:"su jugador"}${p.pos?` (${p.pos})`:""}`;}
function rvPlanFases(f,A,C,M,add,mod,S){
  const SAL={"Salida de 2 + pivote":[A,"Sacan con 2 centrales y el pivote: punta y mediapunta a los centrales y el interior tapa al pivote. Si saltamos juntos, robamos cerca de su área."],
    "Pivote entre centrales":[A,"Su pivote cae entre centrales y salen de 3: el 9 y los extremos cierran por dentro; el que queda libre es su lateral, y ese pase es nuestro gatillo para saltar."],
    "Salida de 3 con un lateral":[A,"Salen de 3 con un lateral que se queda: nuestro extremo de ese lado presiona al lateral-central y nuestro lateral salta a su extremo."],
    "Portero en línea":[A,"Su portero se mete en línea con los centrales: el punta le presiona curvando para tapar un lado y les obliga a jugar largo."],
    "En largo":[C,"Salen en largo: no presionamos alto en balde. Bloque medio, el central más fuerte al duelo y el pivote a la segunda jugada."]};
  if(SAL[f.salida])add(SAL[f.salida][0],SAL[f.salida][1],S("salida"));
  if(f.sisBalon&&f.sisBalon!=="Igual que el base")mod("bloque",`Con balón se ponen en ${f.sisBalon}${f.sistema?` (su base es ${f.sistema})`:""}: prepara el bloque contra ese dibujo, no contra el base.`,S("sisBalon"));
  if(f.sisPres&&f.sisPres!=="Igual que el base"){mod("salida",`Presionan en ${f.sisPres}${f.sistema?` (su base es ${f.sistema})`:""}: la salida se prepara contra ese dibujo.`,S("sisPres"));
    if(/4-4-2$|3-5-2$|5-3-2$/.test(f.sisPres))mod("salida","Al presionar ponen 2 puntas: salida de 3 (el lateral cierra) para tener 3 contra 2.",S("sisPres"));}
  const SAT={"2 puntas":[A,"Saltan sus 2 puntas: salida de 3 para tener superioridad, y el pivote recibe de cara detrás de ellos."],
    "Punta y mediapunta":[A,"Salta su mediapunta: nuestro pivote queda libre detrás; dárselo de cara y girar."],
    "Punta y extremo del lado":[A,"Salta su extremo: nuestro lateral de ese lado queda libre; cambio de orientación hacia él."],
    "El interior al pivote":[A,"Cuando su interior salta a nuestro pivote, deja libre el pasillo interior: pase al mediapunta o al extremo por dentro."],
    "Presionan con 3":[A,"Presionan con 3: atraer y soltar al lateral, que queda libre, o largo a la espalda de su línea."]};
  if(SAT[f.saltan])add(SAT[f.saltan][0],SAT[f.saltan][1],S("saltan"));
  if(f.gatillo&&f.gatillo!=="Sin gatillo claro")add(C,`Su gatillo es «${f.gatillo.toLowerCase()}»: ese pase solo con un apoyo de cara cerca, o úsalo de cebo para atraerles y jugar a su espalda.`,S("gatillo"));
  const PER={"Pasan a 2 puntas":"Si van perdiendo pasan a 2 puntas: ten preparada la salida de 3 (el lateral cierra) para la segunda parte.",
    "Meten un 9 alto":"Si van perdiendo meten un 9 alto: el central más fuerte con él y el pivote a la segunda jugada; valora meter un central más.",
    "Juegan directo":"Si van perdiendo juegan directo: baja la línea unos metros y que el pivote no se separe de los centrales.",
    "Suben la presión":"Si van perdiendo suben la presión: con ventaja, balón largo al espacio que dejan a la espalda."};
  if(PER[f.perdiendo])mod("cambios",PER[f.perdiendo],S("perdiendo"));
  const KC={"Pivote que cae entre centrales":p=>`${rvKpTxt(p)} cae entre centrales para salir de 3: nuestro 9 le tapa la línea de pase y el mediapunta salta al central que recibe.`,
    "9 de referencia aérea":p=>`${rvKpTxt(p)} es referencia aérea: el central más fuerte al duelo, el otro cubre la caída y el pivote gana la segunda jugada.`,
    "9 que baja a recibir":p=>`${rvKpTxt(p)} baja a recibir: el central le sigue hasta medio campo, el otro cierra y el pivote cubre la espalda del que salta.`,
    "Extremo a pierna cambiada":p=>`${rvKpTxt(p)} juega a pierna cambiada: el lateral le orienta hacia fuera, a su pierna mala, y el interior cierra el pasillo de dentro.`,
    "Lateral que llega":p=>`${rvKpTxt(p)} llega mucho: nuestro extremo le sigue en el repliegue y, al robar, atacamos la espalda que deja.`,
    "Mediapunta entre líneas":p=>`${rvKpTxt(p)} vive entre líneas: poca distancia entre defensa y medios; el pivote le vigila y el central salta si recibe de espaldas.`,
    "Central que conduce y rompe líneas":p=>`${rvKpTxt(p)} conduce y rompe líneas: sin espacio para conducir; el punta le orienta hacia su pierna mala o hacia el otro central.`,
    "Lanzador de ABP":p=>`${rvKpTxt(p)} lanza el balón parado: nada de faltas innecesarias cerca del área ni en los costados del último tercio.`,
    "Rematador de ABP":p=>`${rvKpTxt(p)} remata el balón parado: en los córners en contra, al hombre con nuestro mejor cabeceador.`,
    "Portero que juega con el pie":p=>`Su portero juega con el pie: solo saltamos a su pase con el gatillo; si no, bloque medio y pasillos interiores cerrados.`};
  const KD={"Lento al espacio":p=>`${rvKpTxt(p)} es lento al espacio: desmarques a su espalda y balones al espacio por su zona.`,
    "No defiende el 1 contra 1":p=>`${rvKpTxt(p)} sufre en el 1 contra 1: aislar a nuestro extremo con él y atacarle en conducción.`,
    "Pierde la marca en los centros":p=>`${rvKpTxt(p)} pierde la marca en los centros: llegada de segunda línea al área por su zona.`,
    "Recibe de espaldas y no gira":p=>`${rvKpTxt(p)} recibe de espaldas y no gira: que le llegue el balón es gatillo para saltar.`,
    "Flojo con la pierna mala":p=>`${rvKpTxt(p)} es flojo con la pierna mala: orientar la presión hacia ella.`,
    "Sube y deja la espalda":p=>`${rvKpTxt(p)} sube y deja la espalda: al robar, salir rápido por su lado.`,
    "Sale mal por alto":p=>`Su portero sale mal por alto: centros tensos al área pequeña y córners cerrados al primer palo.`};
  const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
  (f.claves||[]).forEach(p=>{if(p&&KC[p.rol])add(C,cap(KC[p.rol](p)),`Jugador clave: ${[p.d,p.pos,p.pie].filter(Boolean).join(" · ")}`);});
  (f.debiles||[]).forEach(p=>{if(p&&KD[p.deb])add(A,cap(KD[p.deb](p)),`Jugador débil: ${[p.d,p.pos].filter(Boolean).join(" · ")}`);});}
// filas de jugadores clave y débiles en la ficha
function rvKpHtml(f,k){const C=RV_KP[k];const L=(f[k]||[]).slice(0,C.max);const sel=(i,fk,vals,cur,lab)=>`<select data-kp="${k}|${i}|${fk}" aria-label="${lab}"><option value="">${lab}</option>${vals.map(v=>`<option${v===cur?" selected":""}>${esc(v)}</option>`).join("")}</select>`;
  return `<div class="wkbox rvkp"><h3>${C.lab} <small class="muted">máx. ${C.max} · ${C.ph.toLowerCase()}</small></h3>
    ${L.map((p,i)=>`<div class="rvkpr"><input class="txtin rvkpd" type="text" inputmode="numeric" maxlength="3" placeholder="Nº" aria-label="Dorsal" data-kp="${k}|${i}|d" value="${esc(p.d||"")}">${sel(i,"pos",RV_POS,p.pos,"Puesto")}${k==="claves"?sel(i,"rol",RV_ROLK,p.rol,"Rol en su esquema")+sel(i,"pie",["Diestro","Zurdo"],p.pie,"Pie"):sel(i,"deb",RV_DEB,p.deb,"Debilidad")}<button type="button" class="btn rvkpx" data-kpdel="${k}|${i}" aria-label="Quitar">×</button></div>`).join("")}
    ${L.length<C.max?`<button type="button" class="btn" data-kpadd="${k}">+ Añadir</button>`:""}</div>`;}
function rvEjMd(id){try{if(EJ&&EJ.source==="excel"){const x=EJ.items.find(o=>o.id===id);if(x&&x.md)return x.md;}}catch(e){}return (RV_EJ[id]||[])[1]||"Libre";}
function rvEjName(id){try{if(EJ&&EJ.source==="excel"){const x=EJ.items.find(o=>o.id===id);if(x)return x.nombre;}}catch(e){}return (RV_EJ[id]||[])[0]||id;}
function rvEjHave(id){try{return !!(EJ&&EJ.items&&EJ.items.some(o=>o.id===id));}catch(e){return false;}}
const RV_MODK=[["sistema","Dibujo"],["salida","Salida"],["presion","Presión"],["bloque","Bloque medio"],["centrales","Centrales"],["laterales","Laterales"],["punta","Punta"],["cambios","Cambios"],["abp","ABP"]];
const RV_MDS=[["MD-5","Duración · MD-5"],["MD-4","Tensión · MD-4"],["MD-2","Velocidad · MD-2"]];

function rvPlanText(f,P){const lg=rvNextLeg(f);const L=[];
  L.push(`PLAN vs ${f.rival}${lg?` · ${lg.txt} · ${lg.casa?"en casa":"fuera"}`:""}`);
  if(f.sistema)L.push(`Su sistema: ${f.sistema}`);
  if(f.clave)L.push(`Jugadores clave: ${f.clave}`);
  L.push("","APROVECHAR");if(f.dano)L.push(`· (ojeo) ${f.dano}`);P.A.forEach(x=>L.push(`· ${x.t}`));
  L.push("","CONTRARRESTAR");if(f.duele)L.push(`· (ojeo) ${f.duele}`);P.C.forEach(x=>L.push(`· ${x.t}`));
  const mk=RV_MODK.filter(([k])=>P.M[k]);if(mk.length){L.push("","QUÉ MODIFICAMOS");mk.forEach(([k,lab])=>P.M[k].forEach(x=>L.push(`· ${lab}: ${x.t}`)));}
  const md=RV_MDS.filter(([k])=>P.W[k]&&P.W[k].length);if(md.length){L.push("","SEMANA");md.forEach(([k,lab])=>L.push(`${lab}: ${P.W[k].map(o=>`${o.id} ${rvEjName(o.id)}`).join(" / ")}`));}
  if(P.ch.length){L.push("","CHARLA");P.ch.forEach((c,i)=>L.push(`${i+1}. ${c}`));}
  return L.join("\n");}
function rvRowTSV(f){const clean=s=>String(s||"").replace(/[\t\r\n]+/g," · ").trim();
  const ex=RV_EX.filter(x=>f[x[0]]).map(x=>`${x[1]}=${f[x[0]]}`).join("; ");
  const notas=[clean(f.notas),ex?`|| Web: ${ex}`:""].filter(Boolean).join(" ");
  return ["sistema","linea","presion","construyen","pivote","atacan","abp","clave","dano","duele","resIda","resVuelta"].map(k=>clean(f[k])).concat(clean(notas)).join("\t");}

// ---------------------------------------------------------------- en el partido
const RV_EV=[
 ["us","Nosotros",[["llegNos","Llegada nuestra al área"],["ocNos","Ocasión clara nuestra"],["golNos","Gol nuestro"],["roboAlto","Robo alto"],["perdSal","Pérdida en nuestra salida"],["abpNos","ABP a favor con peligro"]]],
 ["them","Ellos",[["llegEllos","Llegada suya al área"],["ocEllos","Ocasión clara suya"],["golEllos","Gol suyo"],["superan","Superan nuestra presión"],["largo2","Ganan el largo o la 2ª"],["contra","Transición suya con peligro"],["abpEllos","ABP en contra con peligro"]]],
 ["oth","Por dónde nos llegan",[["porIzq","Por nuestra izquierda"],["porCen","Por el centro"],["porDer","Por nuestra derecha"]]],
 ["oth","Otros",[["cambioSis","Cambian de dibujo"],["cambioRiv","Cambio suyo"],["tarjNos","Tarjeta nuestra"],["tarjEllos","Tarjeta suya"]]]
];
const RV_EVL=Object.fromEntries(RV_EV.flatMap(g=>g[2]));
const RV_TR=["0-15′","15-30′","30-45′","45-60′","60-75′","75-90′"];
const rvSecs=()=>{const L=RVS.live;return Math.max(0,(L.acc||0)+(L.running?(Date.now()-L.t0)/1000:0));};
const rvMinNow=()=>Math.floor(rvSecs()/60)+1;
const rvAbs=(h,m)=>h===2?45+m:m;
const rvTramo=(h,m)=>(h===2?3:0)+Math.min(2,Math.floor((Math.max(1,m)-1)/15));
const rvCnt=(evs,k)=>evs.filter(e=>e.k===k).length;
function rvClockTxt(){const s=Math.floor(rvSecs());return `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;}
function rvReadings(f){const L=RVS.live;const now=rvAbs(L.half,rvMinNow());const ev=L.ev;const out=[];
  const last=ev.filter(e=>rvAbs(e.h,e.m)>now-15);const n=k=>rvCnt(last,k);
  const lastGoal=[...ev].reverse().find(e=>e.k==="golNos"||e.k==="golEllos");
  if(lastGoal&&now-rvAbs(lastGoal.h,lastGoal.m)<=5)out.push(lastGoal.k==="golEllos"?{l:"err",t:"<b>Acabamos de encajar.</b> Rutina de reinicio y 5′ sin riesgo en la salida; nada de balón largo forzado."}:{l:"ok",t:`<b>Acabamos de marcar.</b> 5′ de máxima concentración${f.encajar==="Se hunden"?"; se hunden al encajar: apretar ahora":""}.`});
  if(n("superan")>=3)out.push({l:"err",t:`<b>Nos superan la presión (${n("superan")} en 15′).</b> «¡BLOQUE!» y saltar solo con gatillo; revisa quién salta y a quién.`});
  if(n("largo2")>=3)out.push({l:"err",t:`<b>Nos ganan el largo o la segunda (${n("largo2")} en 15′).</b> Central al corte, el otro cubre y los pivotes más cerca de la línea; despeje orientado a banda.`});
  if(n("perdSal")>=3)out.push({l:"err",t:`<b>Pérdidas en la salida (${n("perdSal")} en 15′).</b> Portero más en largo diagonal, lateral de 3er central para el 3 contra 2 y menos riesgo por dentro.`});
  if(n("contra")>=2)out.push({l:"warn",t:`<b>Sus transiciones hacen daño (${n("contra")} en 15′).</b> 3 por detrás del balón; los dos laterales no suben a la vez.`});
  const sides=[["porIzq","nuestra izquierda"],["porCen","el centro"],["porDer","nuestra derecha"]].map(([k,t])=>({k,t,v:n(k)})).sort((a,b)=>b.v-a.v);
  if(sides[0].v>=3&&sides[0].v>=2*sides[1].v)out.push({l:"warn",t:`<b>Nos llegan por ${sides[0].t} (${sides[0].v} en 15′).</b> ${sides[0].k==="porCen"?"Distancias cortas entre líneas y el pivote encima del que recibe.":"Basculación y ayuda del extremo de ese lado: ¿es 2 contra 1 sobre nuestro lateral?"}`});
  if(n("abpEllos")>=2)out.push({l:"warn",t:"<b>Sus balones parados dan peligro.</b> Revisa marcas y zona de rechace; ni una falta cerca del área."});
  if(n("roboAlto")>=3)out.push({l:"ok",t:`<b>La presión alta funciona (${n("roboAlto")} robos en 15′).</b> Mantener «¡ARRIBA!» con los mismos gatillos.`});
  if(now>=20&&ev.length&&n("llegNos")===0&&n("ocNos")===0)out.push({l:"warn",t:`<b>15′ sin llegar al área.</b> ${f.linea==="Alta y deja espalda"?"Su línea es alta: busca la espalda con desmarque desde atrás.":f.linea==="Baja y compacta"?"Bloque bajo: amplitud, pasillo interior y llegada de segunda línea.":"Más gente por delante del balón y ocupa los 5 carriles."}`});
  if(now>=60&&f.fisico==="Caen al final")out.push({l:"ok",t:"<b>Tramo en el que caen.</b> Sube a «¡ARRIBA!» y cambios con piernas en las bandas."});
  if(now>=75){const g=rvCnt(ev,"golNos")-rvCnt(ev,"golEllos");
    out.push(g>0?{l:"warn",t:"<b>Ganando en el cierre.</b> «¡BLOQUE!», faltas tácticas lejos del área, «¡NUESTRO!» en cada córner y cambios que corten el ritmo."}
      :g<0?{l:"warn",t:`<b>Perdiendo en el cierre.</b> Más gente por delante del balón, balón al área y a por la segunda.${rvPuntas(f)===2?" Juegan con 2 puntas: el plan B 1-3-4-3 es opción.":" Con 1 punta, el plan B 1-3-4-3 no: sube laterales."}`}
      :{l:"warn",t:"<b>Empate en el cierre.</b> Decide si el punto vale y no partas al equipo."});}
  if(!out.length)out.push({l:"ok",t:ev.length?"Nada fuera de lo normal en los últimos 15′.":"Apunta lo que pase: aquí saldrán las lecturas de los últimos 15′."});
  return out;}
function rvHalftime(){const ev=RVS.live.ev.filter(e=>e.h===1);if(!ev.length)return null;const n=k=>rvCnt(ev,k);
  const fix=[["superan","Nos superan la presión","«¡BLOQUE!» y saltar solo con gatillo."],["largo2","Nos ganan el largo y la segunda","Central al corte, cobertura y pivotes cerca de la línea."],["perdSal","Perdemos el balón en la salida","Menos riesgo por dentro: lateral de 3er central y portero en largo diagonal."],["contra","Sus transiciones","3 por detrás del balón."],["abpEllos","Su balón parado","Marcas y rechace."],["llegEllos","Llegan a nuestra área","Distancias entre líneas y basculación."]]
    .map(([k,t,d])=>({k,t,d,v:n(k)})).filter(o=>o.v>0).sort((a,b)=>b.v-a.v)[0];
  const good=[["roboAlto","Robamos arriba"],["llegNos","Llegamos al área"],["ocNos","Generamos ocasiones"],["abpNos","El balón parado a favor"]].map(([k,t])=>({k,t,v:n(k)})).filter(o=>o.v>0).sort((a,b)=>b.v-a.v)[0];
  return {fix,good,us:n("llegNos"),them:n("llegEllos")};}
function rvLiveText(f){const L=RVS.live;const g1=rvCnt(L.ev,"golNos"),g2=rvCnt(L.ev,"golEllos");const lines=[`vs ${L.rival||f.rival} · ${g1}-${g2}`,""];
  const keys=[...new Set(L.ev.map(e=>e.k))];
  keys.forEach(k=>{const by=RV_TR.map((t,i)=>L.ev.filter(e=>e.k===k&&rvTramo(e.h,e.m)===i).length);lines.push(`${RV_EVL[k]}: ${by.reduce((a,b)=>a+b,0)} (${by.map((v,i)=>v?`${RV_TR[i]} ${v}`:"").filter(Boolean).join(" · ")})`);});
  if(L.notes.length){lines.push("","Notas:");L.notes.forEach(x=>lines.push(`${rvAbs(x.h,x.m)}′ ${x.txt}`));}
  const conf=Object.entries(L.conf||{}).filter(([,v])=>v===0);if(conf.length){lines.push("","No se cumplió del ojeo:");conf.forEach(([k])=>lines.push(`· ${RV_LAB[k]||k}: ${f[k]||""}`));}
  return lines.join("\n");}
function rvAltLines(k,cur){const def=RV_XL.find(x=>x[1]===k)||RV_EX.find(x=>x[0]===k);if(!def)return [];
  return def[3].filter(v=>v!==cur).map(v=>{const P=rvPlan({[k]:v});const t=[...P.A,...P.C].map(x=>x.t)[0]||Object.values(P.M).flat().map(x=>x.t)[0]||"";return {v,t};}).filter(o=>o.t);}

// ---------------------------------------------------------------- pintar
function rvCopy(text,btn){const ok=()=>{if(!btn)return;const o=btn.dataset.lbl||btn.textContent;btn.dataset.lbl=o;btn.textContent="Copiado";setTimeout(()=>{btn.textContent=o;},1600);};
  const fb=()=>{try{const t=document.createElement("textarea");t.value=text;t.setAttribute("readonly","");t.style.position="fixed";t.style.opacity="0";document.body.appendChild(t);t.select();document.execCommand("copy");t.remove();ok();}catch(e){rvMsg="No se ha podido copiar: selecciona el texto a mano.";renderRival();}};
  try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(ok,fb);else fb();}catch(e){fb();}}
function rvList(items,cls){return `<ul class="rvl">${items.map(x=>`<li><span class="dotw ${cls}"></span><span>${x.html||esc(x.t)}${x.src?`<small>${esc(x.src)}</small>`:""}</span></li>`).join("")}</ul>`;}
function rvOpts(k,vals,cur){return `<div class="rvo" role="group" aria-label="${esc(RV_LAB[k]||k)}">${vals.map(v=>`<button type="button" data-opt="${k}" data-val="${esc(v)}" aria-pressed="${v===cur}">${esc(v)}</button>`).join("")}</div>`;}
function renderRival(){
  const box=$("#viewRival");if(!box)return;
  try{rvRender();}catch(err){box.innerHTML=`<div class="banner"><b>Error en la pestaña Rival.</b><span>${esc(err&&err.message||String(err))}</span></div>`;}
}
const RV_SUBS=[["rivales","Rivales"],["ficha","Ficha"],["plan","Plan de partido"],["live","En el partido"]];
function rvRender(){
  const name=rvCur();const f=rvFicha(name);const lg=rvNextLeg(f);const auto=rvAutoNext();const fromXl=!!rvCalScout();
  const rows=rvRows();
  const selOpts=rows.map(r=>{const l=rvNextLeg(r);return `<option value="${esc(r.rival)}"${r.rival===name?" selected":""}>${esc(r.rival)}${stcRetirado(r.rival)?" · retirado":l?` · ${esc(l.txt)}${l.casa?" (C)":" (F)"}`:""}${r.rival===auto?" · próximo":""}</option>`;}).join("");
  if(RVS.sub==="guia")RVS.sub="ficha"; // la guía vive plegada dentro de la ficha (Pablo, 17-dic)
  const res=(typeof ojResTxt==="function"&&ojResTxt(name))||[f.resIda?`Ida: ${esc(f.resIda)}`:"",f.resVuelta?`Vuelta: ${esc(f.resVuelta)}`:""].filter(Boolean).join(" · ");
  const rvMsgH=rvMsg?`<div class="banner"><b>Aviso.</b><span>${esc(rvMsg)}</span></div>`:"";
  let h=`${rvMsgH}
  <section class="card rvcard"><div class="rvbar">
    <label class="f" for="rvSel">Rival<select id="rvSel">${selOpts}</select></label>
    </div>
    <div class="rvhead"><label class="rvcrest" title="${stcCrestSrc(name)?"Cambiar el escudo":"Poner el escudo"}">${stcCrest(name)||`<span class="rvcrest0" aria-hidden="true">＋</span><span class="vh">Poner el escudo de ${esc(name)}</span>`}<input type="file" accept="image/*" data-crest="${esc(name)}" hidden></label><h2>${esc(name)}</h2>${stcRetirado(name)?`<span class="tag">Retirado · esa jornada descansamos</span>`:""}<span class="muted">${lg?`${lg.past?"Último partido":lg.k==="Ida"?"Ida":"Vuelta"} · ${esc(lg.txt)} · ${lg.casa?"en casa":"fuera"}`:""}${name===auto?" · próximo rival":""}</span>${res?`<span class="tag">${res}</span>`:""}${f.sistema?`<span class="tag mom">${esc(f.sistema)}</span>`:""}</div>
  </section>`;
  rvMsg="";
  if(typeof ojLigaLine==="function")h=h.replace("</section>",`${ojLigaLine(name)}</section>`);
  // en «Rivales» la lista hace de selector: sin la cabecera del rival
  if(RVS.sub==="rivales"&&typeof ojRivalesHtml==="function")h=(rvMsgH||"")+ojRivalesHtml();
  else if(RVS.sub==="ficha")h+=rvFichaHtml(f,fromXl)+`<details class="card rvguiaf"><summary>Cómo ojear a un rival · guía</summary>${rvGuia()}</details>`;
  else if(RVS.sub==="plan"){const lg=rvNextLeg(f);h+=(lg&&lg.k==="Vuelta"&&typeof ojIdaHtml==="function"?ojIdaHtml(name):"")+rvPlanHtml(f);}
  else h+=rvLiveHtml(f);
  $("#viewRival").innerHTML=h;
}
function rvGuia(){const sec=(g,open)=>`<details class="rvg"${open?" open":""}><summary>${esc(g.t)}<small>${esc(g.w||"")}</small></summary><ul>${g.b.map(b=>`<li>${esc(b)}</li>`).join("")}</ul>${g.to?`<p class="to">→ ${esc(g.to)}</p>`:""}</details>`;
  return `<div class="rvgrid">
   <section class="card rvcard"><div class="squadhead"><h2>Antes del partido: el ojeo</h2><span class="muted" style="font-size:12.5px">Lo que miras y dónde lo apuntas</span></div>${RV_GPRE.map((g,i)=>sec(g,i===0)).join("")}
    <button type="button" class="btn primary" data-sub="ficha" style="justify-self:start">Rellenar la ficha de ${esc(rvCur())}</button></section>
   <section class="card rvcard"><div class="squadhead"><h2>Durante el partido</h2><span class="muted" style="font-size:12.5px">Qué mirar en cada tramo</span></div>${RV_GLIVE.map((g,i)=>sec(g,i===0)).join("")}
    <button type="button" class="btn primary" data-sub="live" style="justify-self:start">Abrir el registro del partido</button></section></div>`;}
function rvFichaHtml(f,fromXl){const local=!!RVS.fichas[f.rival];const inXl=fromXl&&rvCalScout().some(r=>r.rival===f.rival);
  const fld=(k,lab,vals,hint,L)=>{const tr=L?rvTrad(L,f[k]):"";return `<div class="rvf"><div class="k"><span>${esc(lab)}</span>${hint?`<small>${esc(hint)}</small>`:""}</div>${rvOpts(k,vals,f[k])}${tr?`<p class="tr">→ ${esc(tr)}</p>`:""}</div>`;};
  const pun=rvPuntas(f);
  const ta=(k,lab,ph)=>`<label class="f" for="rvT_${k}">${esc(lab)}<textarea class="rvta" id="rvT_${k}" data-txt="${k}" placeholder="${esc(ph)}">${esc(f[k]||"")}</textarea></label>`;
  return `<section class="card rvcard">
   <div class="squadhead"><h2>Ficha de ojeo</h2>${local||inXl?"":`<span class="muted" style="font-size:12.5px">Sin datos todavía: rellénala aquí</span>`}</div>
   <div class="rvgrid">
    <div class="wkbox"><h3>Lo básico</h3>
     <div class="rvf"><div class="k"><span>Sistema <small>col. D</small></span></div><div class="ojsisrow"><input class="txtin" id="rvSis" list="rvSisL" value="${esc(f.sistema||"")}" placeholder="1-4-3-3" autocomplete="off"><datalist id="rvSisL">${RV_SIS.map(s=>`<option value="${s}">`).join("")}</datalist>${typeof ojSisSvg==="function"?ojSisSvg(f.sistema):""}</div></div>
     ${RV_XL.map(([L,k,lab,vals])=>fld(k,lab,vals,"",L)).join("")}</div>
    <div class="wkbox"><h3>Para afinar el plan</h3>
     ${RV_EX.map(([k,lab,hint,vals])=>fld(k,lab,vals,k==="puntas"&&!f.puntas&&pun?`Por el sistema: ${pun} punta${pun>1?"s":""}`:hint)).join("")}</div>
   </div>
   <div class="rvgrid">
    <div class="wkbox"><h3>Con balón</h3>${RV_PH.slice(0,2).map(([k,lab,hint,vals])=>fld(k,lab,vals,hint)).join("")}</div>
    <div class="wkbox"><h3>Sin balón</h3>${RV_PH.slice(2,5).map(([k,lab,hint,vals])=>fld(k,lab,vals,hint)).join("")}${fld("perdiendo",RV_PH[5][1],RV_PH[5][3],"")}</div>
   </div>
   <div class="rvgrid">${rvKpHtml(f,"claves")}${rvKpHtml(f,"debiles")}</div>
   <div class="rvgrid">${String(f.clave||"").trim()?ta("clave","Jugadores (texto de antes)","10 MP rápido y habilidoso · 47 DC alto, descarga bien"):""}${ta("dano","Dónde les hacemos daño","Saltando su línea de 4 con un pase vertical…")}${ta("duele","Qué nos puede doler","Descargas del 9 y llegada de segunda línea…")}${ta("notas","Notas (ABP, campo, entrenador, para la vuelta)","Falta en la frontal en contra: no saltar…")}</div>
   <div class="sessfoot"><button type="button" class="btn primary" data-sub="plan">Ver el plan de partido</button>
    <button type="button" class="btn" data-act="copyrow">Copiar fila para el Excel</button>
    ${inXl&&local?`<button type="button" class="btn" data-act="import">Traer lo del Excel</button>`:""}
    ${local?`<button type="button" class="btn" data-act="revert">${rvArm===1?"Pulsa otra vez para deshacer":"Deshacer mis cambios"}</button>`:""}</div>
   <p class="phint hq">${hlp(`«Copiar fila para el Excel» copia de Sistema a Notas: pégala en la columna D de la fila de ${esc(f.rival)} en SCOUTING. Lo de «Para afinar el plan» va al final de Notas tras «|| Web:» y vuelve a la ficha cuando cargas el Excel.`)}</p>
  </section>`;}
// lista con 3 a la vista y el resto plegado (Pablo, 17-dic)
function rvListFold(L,c){return L.length<=3?rvList(L,c):rvList(L.slice(0,3),c)+`<details class="rvmore"><summary>Ver ${L.length-3} más</summary>${rvList(L.slice(3),c)}</details>`;}
function rvPlanHtml(f){const P=rvPlan(f);
  const A=[...(f.dano?[{html:`<b>Tu ojeo:</b> ${esc(f.dano)}`}]:[]),...P.A];const C=[...(f.duele?[{html:`<b>Tu ojeo:</b> ${esc(f.duele)}`}]:[]),...P.C];
  const mk=RV_MODK.filter(([k])=>P.M[k]);
  const ej=o=>{const have=rvEjHave(o.id);const nm=esc(rvEjName(o.id));return `<li><span class="dotw ok"></span><span>${have?`<button type="button" class="rvlink" data-ej="${o.id}"><b>${o.id}</b> ${nm}</button>`:`<b>${o.id}</b> ${nm}`}<small>${esc(o.why.join(" · "))}</small></span></li>`;};
  return `<section class="card rvcard">
   <div class="squadhead"><h2>Plan contra ${esc(f.rival)}</h2><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" data-sub="ficha">Editar la ficha</button><button type="button" class="btn primary" data-act="copyplan">Copiar el plan</button></div></div>
   ${P.AL.length?`<ul class="warn">${P.AL.map(w=>`<li><span class="dotw ${w.l}"></span><span>${w.t}</span></li>`).join("")}</ul>`:""}
   ${f.clave?`<p class="note" style="margin:0"><b>Jugadores clave:</b> ${esc(f.clave)}</p>`:""}
   <div class="wkbox rvclaves"><h3>Charla · 3 ideas</h3>${P.ch.length?`<ol style="margin:0;padding-left:18px;display:grid;gap:6px;font-size:14px">${P.ch.map(c=>`<li>${esc(c)}</li>`).join("")}</ol>`:`<p class="empty">Rellena la ficha para ver las claves.</p>`}</div>
   <div class="rvgrid">
    <div class="wkbox"><h3>Aprovechar · dónde les hacemos daño</h3>${A.length?rvListFold(A,"ok"):`<p class="empty">Rellena la ficha para ver propuestas.</p>`}</div>
    <div class="wkbox"><h3>Contrarrestar · qué nos puede doler</h3>${C.length?rvListFold(C,"err"):`<p class="empty">Rellena la ficha para ver propuestas.</p>`}</div>
   </div>
   <div class="wkbox"><h3>Qué modificamos</h3>${mk.length?`<dl class="rvmod">${mk.map(([k,lab])=>`<dt>${lab}</dt><dd>${P.M[k].map(x=>`<div>${esc(x.t)}<small class="muted" style="display:block;font-size:12px">${esc(x.src)}</small></div>`).join("")}</dd>`).join("")}</dl>`:`<p class="empty">Sin cambios propuestos: nuestro plan de siempre.</p>`}
    <p class="phint hq">${hlp(`Sin datos del ojeo, se mantiene el modelo: salida de 3, «¡BLOQUE!» con «¡ARRIBA!» por gatillo y 5″ de presión tras pérdida.`)}</p></div>
   <div class="rvgrid">
    <div class="wkbox"><h3>Semana · ejercicios de la BBDD</h3>${RV_MDS.map(([k,lab])=>P.W[k]&&P.W[k].length?`<div><h4 style="margin:0 0 4px;font:700 12px var(--f-body)">${lab}</h4><ul class="rvl">${P.W[k].map(ej).join("")}</ul></div>`:"").join("")||`<p class="empty">Rellena la ficha para ver ejercicios.</p>`}
     <p class="phint hq">${hlp(`Si jugáis en sábado, el viernes es MD-1: de aquí, solo activación y balón parado. ${rvEjHave("EJ052")?"Pulsa un ejercicio para abrir su ficha.":"Carga la BBDD en Inicio › «Cargar documentos» para abrir cada ficha desde aquí."}`)}</p></div>
   </div></section>`;}
function rvLiveHtml(f){const L=RVS.live;const name=f.rival;
  if(L.rival&&L.rival!==name&&(L.ev.length||L.notes.length))return `<section class="card rvcard"><div class="banner"><b>Hay un partido apuntado contra ${esc(L.rival)}</b><span>(${L.ev.length} acciones).</span>
    <button type="button" class="btn" data-act="keeplive">Seguir con ${esc(L.rival)}</button><button type="button" class="btn" data-act="copylive">Copiar su resumen</button><button type="button" class="btn primary" data-act="newlive">${rvArm===2?"Pulsa otra vez: se borra el anterior":`Empezar uno nuevo contra ${esc(name)}`}</button></div></section>`;
  if(L.rival!==name){L.rival=name;saveRival();}
  const g1=rvCnt(L.ev,"golNos"),g2=rvCnt(L.ev,"golEllos");const m=rvMinNow();
  const btns=RV_EV.map(([cls,t,items])=>`<div><h3>${t}</h3><div class="rvev ${cls}">${items.map(([k,lab])=>`<button type="button" data-ev="${k}"><span>${lab}</span><b>${rvCnt(L.ev,k)}</b></button>`).join("")}</div></div>`).join("");
  const lastE=L.ev[L.ev.length-1];
  const tbl=(()=>{const keys=RV_EV.flatMap(g=>g[2].map(x=>x[0])).filter(k=>L.ev.some(e=>e.k===k));if(!keys.length)return `<p class="empty">Todavía no hay nada apuntado.</p>`;
    return `<div class="rvtw"><table class="rvt"><thead><tr><th scope="col">Acción</th>${RV_TR.map(t=>`<th scope="col">${t}</th>`).join("")}<th scope="col">Total</th></tr></thead><tbody>${keys.map(k=>{const by=RV_TR.map((_,i)=>L.ev.filter(e=>e.k===k&&rvTramo(e.h,e.m)===i).length);return `<tr><th scope="row">${RV_EVL[k]}</th>${by.map(v=>`<td>${v||""}</td>`).join("")}<td><b>${by.reduce((a,b)=>a+b,0)}</b></td></tr>`;}).join("")}</tbody></table></div>`;})();
  const conf=[["sistema"],["puntas"],["linea"],["presion"],["construyen"],["pivote"],["atacan"]].map(([k])=>k).filter(k=>k==="puntas"?rvPuntas(f):f[k]);
  const confH=conf.length?conf.map(k=>{const exp=k==="puntas"?(f.puntas||`${rvPuntas(f)} punta${rvPuntas(f)>1?"s":""}`):f[k];const v=(L.conf||{})[k];
    const alts=v===0&&k!=="sistema"?rvAltLines(k,k==="puntas"?(f.puntas||(rvPuntas(f)===2?"2 puntas":"1 punta")):f[k]):[];
    return `<div class="rvf"><div class="k"><span>${esc(RV_LAB[k])}: <span class="muted">${esc(exp)}</span></span></div><div class="rvo"><button type="button" data-conf="${k}" data-cv="1" aria-pressed="${v===1}">Se cumple</button><button type="button" data-conf="${k}" data-cv="0" aria-pressed="${v===0}">No se cumple</button></div>
      ${v===0?(alts.length?`<ul class="rvl">${alts.map(a=>`<li><span class="dotw warn"></span><span><b>Si es «${esc(a.v)}»:</b> ${esc(a.t)}</span></li>`).join("")}</ul>`:`<p class="tr">Apunta en notas qué ves y ajusta el plan.</p>`):""}</div>`;}).join(""):`<p class="empty">La ficha está vacía: rellénala para poder confirmar el ojeo.</p>`;
  const ht=rvHalftime();
  return `<section class="card rvcard">
   <div class="rvlive"><div><div class="rvclock" id="rvClock">${rvClockTxt()}</div><div class="muted" id="rvMin" style="font-size:12.5px">${L.half}ª parte · minuto ${rvAbs(L.half,m)}′</div></div>
    <div class="rvscore" aria-label="Marcador">${g1} – ${g2}</div>
    <div class="rvctl">${L.running?`<button type="button" class="btn" data-act="pause">Pausa</button>`:`<button type="button" class="btn primary" data-act="start">${rvSecs()>0?"Seguir":L.half===1?"Empezar 1ª parte":"Empezar 2ª parte"}</button>`}
     ${L.half===1?`<button type="button" class="btn" data-act="half2">Pasar a la 2ª parte</button>`:""}<button type="button" class="btn" data-act="minus" aria-label="Restar un minuto">−1′</button><button type="button" class="btn" data-act="plus" aria-label="Sumar un minuto">+1′</button></div></div>
   ${btns}
   <div class="sessfoot"><button type="button" class="btn" data-act="undo"${lastE?"":" disabled"}>Deshacer${lastE?`: ${esc(RV_EVL[lastE.k])} (${rvAbs(lastE.h,lastE.m)}′)`:""}</button>
    <input class="txtin" id="rvNote" placeholder="Nota con minuto: «su 10 baja a recibir»" style="flex:1 1 220px;width:auto" maxlength="200"><button type="button" class="btn" data-act="note">Añadir nota</button></div>
  </section>
  <div class="rvgrid">
   <section class="card rvcard"><h2>Lectura ahora</h2><div id="rvRead">${rvReadHtml(f)}</div>
    ${ht?`<div class="wkbox"><h3>Para el descanso: 1 + 1</h3><ul class="rvl">${ht.fix?`<li><span class="dotw err"></span><span><b>Corregir: ${esc(ht.fix.t)}</b> (${ht.fix.v}). ${esc(ht.fix.d)}</span></li>`:""}${ht.good?`<li><span class="dotw ok"></span><span><b>Reforzar: ${esc(ht.good.t)}</b> (${ht.good.v}).</span></li>`:""}<li><span class="dotw warn"></span><span>Llegadas al área en la 1ª parte: ${ht.us} nuestras, ${ht.them} suyas.</span></li></ul></div>`:""}</section>
   <section class="card rvcard"><h2>Confirmar el ojeo (0-15′)</h2>${confH}</section>
  </div>
  <section class="card rvcard"><div class="squadhead"><h2>Por tramos</h2><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn primary" data-act="toana">Pasar al Analista</button><button type="button" class="btn" data-act="copylive">Copiar resumen</button><button type="button" class="btn" data-act="tonotes">Llevar a las notas de la ficha</button><button type="button" class="btn" data-act="reset">${rvArm===3?"Pulsa otra vez para borrar":"Borrar el partido"}</button></div></div>
   ${tbl}
   ${L.notes.length?`<div><h3>Notas</h3><ul class="rvl">${L.notes.map((x,i)=>`<li><span class="dotw warn"></span><span><b>${rvAbs(x.h,x.m)}′</b> ${esc(x.txt)} <button type="button" class="rvlink" data-delnote="${i}" aria-label="Borrar nota">×</button></span></li>`).join("")}</ul></div>`:""}
  </section>`;}
function rvReadHtml(f){return `<ul class="rvl">${rvReadings(f).map(o=>`<li><span class="dotw ${o.l}"></span><span>${o.t}</span></li>`).join("")}</ul>`;}

// ---------------------------------------------------------------- eventos
function rvArmSet(n){rvArm=n;clearTimeout(rvArmSet.t);if(n)rvArmSet.t=setTimeout(()=>{rvArm=0;if(tab==="rival")renderRival();},4000);}
$("#viewRival").addEventListener("click",e=>{
  const oj=e.target.closest("[data-oj]");if(oj){RVS.sel=oj.dataset.oj;RVS.selFor=rvAutoNext();RVS.sub="ficha";saveRival();if(typeof hmSecbar==="function")hmSecbar();renderRival();window.scrollTo({top:0});return;}
  if(e.target.closest('[data-act="toana"]')&&typeof ojLiveToAna==="function"){rvMsg=ojLiveToAna();renderRival();window.scrollTo({top:0});return;}
  const b=e.target.closest("button");if(!b||!$("#viewRival").contains(b))return;const L=RVS.live;
  if(b.dataset.sub){RVS.sub=b.dataset.sub;rvArmSet(0);saveRival();if(typeof hmSecbar==="function")hmSecbar();renderRival();window.scrollTo({top:0,behavior:"smooth"});return;}
  if(b.dataset.opt){const k=b.dataset.opt,v=b.dataset.val;const f=rvFicha(rvCur());rvSet(k,f[k]===v?"":v);renderRival();return;}
  if(b.dataset.kpadd){const k=b.dataset.kpadd;const f=rvFicha(rvCur());const L=(f[k]||[]).slice();if(L.length<RV_KP[k].max){L.push({});rvSet(k,L);}renderRival();return;}
  if(b.dataset.kpdel){const [k,i]=b.dataset.kpdel.split("|");const f=rvFicha(rvCur());const L=(f[k]||[]).slice();L.splice(+i,1);rvSet(k,L);renderRival();return;}
  if(b.dataset.ej){try{ejSel=b.dataset.ej;setTab("ej");const d=$("#ejDetail");if(d)d.scrollIntoView({behavior:"smooth",block:"start"});}catch(err){}return;}
  if(b.dataset.ev){L.ev.push({k:b.dataset.ev,h:L.half,m:rvMinNow()});saveRival();renderRival();return;}
  if(b.dataset.conf){L.conf=L.conf||{};const v=+b.dataset.cv;L.conf[b.dataset.conf]=L.conf[b.dataset.conf]===v?undefined:v;saveRival();renderRival();return;}
  if(b.dataset.delnote!=null){L.notes.splice(+b.dataset.delnote,1);saveRival();renderRival();return;}
  const a=b.dataset.act;if(!a)return;const f=rvFicha(rvCur());
  if(a==="copyplan")return rvCopy(rvPlanText(f,rvPlan(f)),b);
  if(a==="copyrow")return rvCopy(rvRowTSV(f),b);
  if(a==="copylive")return rvCopy(rvLiveText(rvFicha(L.rival||rvCur())),b);
  if(a==="import"){delete RVS.fichas[f.rival];saveRival();rvMsg="";renderRival();return;}
  if(a==="revert"){if(rvArm!==1){rvArmSet(1);renderRival();return;}rvArmSet(0);delete RVS.fichas[f.rival];saveRival();renderRival();return;}
  if(a==="start"){L.running=true;L.t0=Date.now();}
  else if(a==="pause"){L.acc=rvSecs();L.running=false;}
  else if(a==="half2"){L.half=2;L.acc=0;L.running=false;}
  else if(a==="minus"){if(L.running){L.acc=rvSecs();L.t0=Date.now();}L.acc=Math.max(0,(L.acc||0)-60);}
  else if(a==="plus"){if(L.running){L.acc=rvSecs();L.t0=Date.now();}L.acc=(L.acc||0)+60;}
  else if(a==="undo"){L.ev.pop();}
  else if(a==="note"){const i=$("#rvNote");const t=i&&i.value.trim();if(!t)return;L.notes.push({h:L.half,m:rvMinNow(),txt:t.slice(0,200)});}
  else if(a==="keeplive"){RVS.sel=L.rival;}
  else if(a==="newlive"){if(rvArm!==2){rvArmSet(2);renderRival();return;}rvArmSet(0);RVS.live=rvNewLive(rvCur());}
  else if(a==="reset"){if(rvArm!==3){rvArmSet(3);renderRival();return;}rvArmSet(0);RVS.live=rvNewLive(rvCur());}
  else if(a==="tonotes"){const t=rvLiveText(f);const cur=f.notas?f.notas+"\n\n":"";rvSet("notas",cur+`Partido ${new Date().toLocaleDateString("es-ES")}:\n`+t);rvMsg="";RVS.sub="ficha";}
  saveRival();renderRival();
});
$("#viewRival").addEventListener("change",async e=>{const t=e.target;
  if(t.dataset&&t.dataset.crest!=null){const f=t.files&&t.files[0];const who=t.dataset.crest;t.value="";if(!f)return;
    try{stcSaveCrests({[stcNorm(who)]:await stcCrestData(f)});}catch(err){rvMsg=err.message||String(err);}renderRival();return;}
  if(t.id==="rvSel"){RVS.sel=t.value;RVS.selFor=rvAutoNext();rvArmSet(0);saveRival();renderRival();return;}
  if(t.id==="rvSis"){rvSet("sistema",t.value.trim());renderRival();return;}});
$("#viewRival").addEventListener("input",e=>{const t=e.target.closest("textarea[data-txt]");if(!t)return;rvSet(t.dataset.txt,t.value);});
// jugadores clave y débiles: se guardan al cambiar (el dorsal, al salir de la casilla)
$("#viewRival").addEventListener("change",e=>{const t=e.target.closest("[data-kp]");if(!t)return;const [k,i,fk]=t.dataset.kp.split("|");const f=rvFicha(rvCur());const L=(f[k]||[]).map(o=>({...o}));if(!L[+i])return;
  const v=fk==="d"?t.value.replace(/\D/g,"").slice(0,3):t.value;if(v)L[+i][fk]=v;else delete L[+i][fk];rvSet(k,L);});
$("#viewRival").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="rvNote"){e.preventDefault();const b=$("#viewRival").querySelector('[data-act="note"]');if(b)b.click();}});
let rvLastMin=0;
setInterval(()=>{if(typeof tab==="undefined"||tab!=="rival"||RVS.sub!=="live"||!RVS.live||!RVS.live.running)return;
  const c=$("#rvClock");if(c)c.textContent=rvClockTxt();const m=rvMinNow();
  if(m!==rvLastMin){rvLastMin=m;const mm=$("#rvMin");if(mm)mm.textContent=`${RVS.live.half}ª parte · minuto ${rvAbs(RVS.live.half,m)}′`;const r=$("#rvRead");if(r)r.innerHTML=rvReadHtml(rvFicha(rvCur()));}},1000);

loadRival();
if(typeof tab!=="undefined"&&tab==="rival")renderRival();
