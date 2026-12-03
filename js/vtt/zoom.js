/**
 * Zoom e arraste da cena (roda, pinça, duplo toque).
 */
import { $ } from '../core/dom.js';
import { B, bGM } from './board/core.js';

export const Z={s:1,x:0,y:0,p:new Map(),d:0,t:0};
export const zap=()=>{const z=$('#zm'),st=$('#stage');if(!z||!st)return;if(Z.s<=1){Z.s=1;Z.x=Z.y=0}else{Z.s=Math.min(Z.s,6);const mx=st.clientWidth*(Z.s-1)/2,my=st.clientHeight*(Z.s-1)/2;Z.x=Math.max(-mx,Math.min(mx,Z.x));Z.y=Math.max(-my,Math.min(my,Z.y))}z.style.transform=`translate(${Z.x}px,${Z.y}px) scale(${Z.s})`;st.style.touchAction=Z.s>1?'none':'pan-y'};
export const zreset=()=>{Z.s=1;Z.x=Z.y=0;Z.p.clear();zap()};

/** Registra os ouvintes de eventos deste módulo. */
export function initZoom() {
  document.addEventListener('pointerdown',e=>{const st=e.target.closest('#stage');if(!st||e.target.closest('button')||e.target.closest('.tok')||(e.target.id==='bcv'&&B.mode!=='move'&&bGM()))return;Z.p.set(e.pointerId,{x:e.clientX,y:e.clientY});try{st.setPointerCapture(e.pointerId)}catch(x){}
    if(Z.p.size===1){const n=Date.now();if(n-Z.t<300){if(Z.s>1)zreset();else{Z.s=2.5;zap()}Z.t=0}else Z.t=n}
    if(Z.p.size===2){const[a,b]=[...Z.p.values()];Z.d=Math.hypot(a.x-b.x,a.y-b.y)}});
  document.addEventListener('pointermove',e=>{if(!Z.p.has(e.pointerId))return;const o=Z.p.get(e.pointerId),n={x:e.clientX,y:e.clientY};Z.p.set(e.pointerId,n);
    if(Z.p.size===2){const[a,b]=[...Z.p.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(Z.d>0)Z.s*=d/Z.d;Z.d=d;Z.x+=(n.x-o.x)/2;Z.y+=(n.y-o.y)/2;zap()}
    else if(Z.s>1){Z.x+=n.x-o.x;Z.y+=n.y-o.y;zap()}});
  ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,e=>{Z.p.delete(e.pointerId);Z.d=0}));
  document.addEventListener('wheel',e=>{if(!e.target.closest('#stage'))return;e.preventDefault();Z.s*=e.deltaY<0?1.15:1/1.15;zap()},{passive:false});
}
