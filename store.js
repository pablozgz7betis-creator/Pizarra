// STC · capa de datos.
// La pizarra sigue leyendo y escribiendo en localStorage (es la caché del dispositivo).
// Aquí se intercepta cada escritura de una clave «pizarra…» para que cloud.js la suba a la nube del equipo.
// Este archivo va en <head>, antes que el resto de scripts, para no perder ninguna escritura.
(function(){
  "use strict";
  var PREFIX=/^pizarra/;
  // Campos de pantalla de cada dispositivo: no se comparten (cada uno tiene su pestaña, filtros, selección…)
  var PERSONAL={
    "pizarraEj.v1":["filt","tab","ejSel"],
    "pizarraPlan.v1":["wkSel"],
    "pizarraAbp.v1":["mode","play","dplay","sel"],
    "pizarraRival.v1":["sub","sel","selFor"]
  };
  var ls=null;try{ls=window.localStorage;}catch(e){}
  var rawSet=Storage.prototype.setItem,rawRemove=Storage.prototype.removeItem;
  var listeners=[];
  function hash(str){var h=0x811c9dc5;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193);}return (h>>>0).toString(16)+"-"+str.length.toString(36);}
  // valor sin los campos personales (es lo que se sube y lo que se compara)
  function shared(key,val){
    if(val==null)return null;var p=PERSONAL[key];if(!p)return val;
    try{var o=JSON.parse(val);if(!o||typeof o!=="object"||Array.isArray(o))return val;var c={};for(var k in o){if(p.indexOf(k)<0)c[k]=o[k];}return JSON.stringify(c);}catch(e){return val;}
  }
  // valor que llega de la nube + campos personales de este dispositivo
  function mergeIn(key,remote,local){
    var p=PERSONAL[key];if(!p||local==null)return remote;
    try{var r=JSON.parse(remote),l=JSON.parse(local);if(!r||typeof r!=="object"||!l||typeof l!=="object")return remote;
      p.forEach(function(k){if(Object.prototype.hasOwnProperty.call(l,k))r[k]=l[k];});return JSON.stringify(r);}catch(e){return remote;}
  }
  function emit(k,v){for(var i=0;i<listeners.length;i++){try{listeners[i](k,v);}catch(e){}}}
  if(ls){
    Storage.prototype.setItem=function(k,v){rawSet.call(this,k,v);if(this===ls&&PREFIX.test(k))emit(k,String(v));};
    Storage.prototype.removeItem=function(k){rawRemove.call(this,k);if(this===ls&&PREFIX.test(k))emit(k,null);};
  }
  window.hlp=function(html,lab){return '<span class="hlp"><button type="button" class="hlpb" aria-label="'+(lab||"Ayuda")+'" aria-expanded="false">?</button><span class="hlpt" role="note">'+html+'</span></span>';};
  document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".hlpb");var keep=b?b.parentNode:(e.target.closest&&e.target.closest(".hlpt")?e.target.closest(".hlp"):null);
    var ops=document.querySelectorAll(".hlp.open");for(var i=0;i<ops.length;i++){if(ops[i]!==keep){ops[i].classList.remove("open");ops[i].firstChild.setAttribute("aria-expanded","false");}}
    if(b){e.preventDefault();e.stopPropagation();var w=b.parentNode,o=!w.classList.contains("open");w.classList.toggle("open",o);b.setAttribute("aria-expanded",String(o));
      if(o){window.hlpY=window.scrollY;var r=b.getBoundingClientRect(),t=w.querySelector(".hlpt"),W=Math.min(320,window.innerWidth-24);t.style.width=W+"px";
        t.style.left=Math.max(12,Math.min(window.innerWidth-W-12,r.left+r.width/2-W/2))+"px";var top=r.bottom+8;t.style.top=top+"px";
        var h=t.offsetHeight;if(top+h>window.innerHeight-8&&r.top-8-h>8)t.style.top=(r.top-8-h)+"px";}}},true);
  window.addEventListener("scroll",function(){var ops=document.querySelectorAll(".hlp.open");if(!ops.length||Math.abs(window.scrollY-(window.hlpY||0))<40)return;for(var i=0;i<ops.length;i++){ops[i].classList.remove("open");ops[i].firstChild.setAttribute("aria-expanded","false");}},{passive:true});
  window.STC_STORE={
    PREFIX:PREFIX,PERSONAL:PERSONAL,hash:hash,shared:shared,mergeIn:mergeIn,
    onLocalChange:function(f){listeners.push(f);},
    get:function(k){try{return ls?ls.getItem(k):null;}catch(e){return null;}},
    // escribe sin avisar a la nube (lo que llega de la nube, o borrar el dispositivo)
    setQuiet:function(k,v){if(!ls)return;try{if(v==null)rawRemove.call(ls,k);else rawSet.call(ls,k,v);}catch(e){}},
    keys:function(){var r=[];if(!ls)return r;for(var i=0;i<ls.length;i++){var k=ls.key(i);if(k&&PREFIX.test(k))r.push(k);}return r;}
  };
})();
