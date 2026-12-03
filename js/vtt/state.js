/**
 * Estado global do VTT, identificadores e utilitários de sala.
 */

export const PFX='candela-obscura-vtt-',LS=localStorage;
export const VT={role:'off',peer:null,conns:[],gm:null,code:'',pl:{},who:[],log:[],scene:null,music:null,vol:+(LS.getItem('co-vol')||.5),mute:false,blocked:false,lib:{imgs:[],tracks:[]},pre:'',last:'',min:LS.getItem('co-min')==='1'};
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
export const idb=(m,f)=>new Promise((ok,no)=>{const r=indexedDB.open('co-gm',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>{const tx=r.result.transaction('k',m),q=f(tx.objectStore('k'));tx.oncomplete=()=>ok(q&&q.result);tx.onerror=()=>no(tx.error)};r.onerror=()=>no(r.error)});
export const snap=c=>{const o=JSON.parse(JSON.stringify(c));o.notes='';return o};
export const SS=sessionStorage;
export const CID=(()=>{let c=SS.getItem('co-cid');if(!c){c=uid()+uid();SS.setItem('co-cid',c)}return c})();
export const AL='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),b=>AL[b%AL.length]).join('');
export const rooms=()=>{try{return JSON.parse(LS.getItem('co-rooms')||'[]')}catch(e){return[]}};
export const putRoom=code=>{const a=rooms().filter(r=>r.code!==code);a.unshift({code,ts:Date.now()});LS.setItem('co-rooms',JSON.stringify(a.slice(0,12)))};
export const linkOf=c=>location.origin+location.pathname+'?sala='+c;
