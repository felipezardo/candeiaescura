/**
 * Divisor ajustável entre a cena e a coluna de rolagens.
 */
import { LS } from './state.js';



/** Registra os ouvintes de eventos deste módulo. */
export function initSplitter() {
  document.addEventListener('pointerdown',e=>{const sp=e.target.closest('#split');if(!sp)return;const g=sp.parentElement;sp.setPointerCapture(e.pointerId);
    const mv=ev=>{const r=g.getBoundingClientRect();g.style.setProperty('--rw',Math.max(0,Math.min(640,r.right-ev.clientX-6))+'px')},up=()=>{sp.removeEventListener('pointermove',mv);sp.removeEventListener('pointerup',up);LS.setItem('co-rw',parseInt(g.style.getPropertyValue('--rw'))||0)};
    sp.addEventListener('pointermove',mv);sp.addEventListener('pointerup',up);e.preventDefault()});
  document.addEventListener('dblclick',e=>{const sp=e.target.closest('#split');if(sp){sp.parentElement.style.setProperty('--rw','300px');LS.setItem('co-rw',300)}});
}
