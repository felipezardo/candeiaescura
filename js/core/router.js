/**
 * Roteador por hash (#inicio, #ficha, #circulo, #cena, #mestre). As páginas se registram com registerPage().
 */
import { $ } from './dom.js';
import { C } from '../sheet/state.js';

let lastRoute = null;
export function render(forceAnim){
  const h=location.hash.slice(1),c=C(),app=$('#app');
  const routeKey = h + ':' + (c ? c.id : '');
  const isRouteChange = forceAnim || (routeKey !== lastRoute);
  lastRoute = routeKey;
  if (!isRouteChange) app.classList.add('no-anim');
  else app.classList.remove('no-anim');
  app.innerHTML=(pages[h]&&pages[h]())||(pages.inicio?pages.inicio():'');
  document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('cur',a.getAttribute('href')==='#'+(h||'inicio')));
}
const pages={};
/** Registra a função que desenha uma rota; retornar vazio cai na página inicial. */
export function registerPage(name,fn){pages[name]=fn}

/** Registra os ouvintes de eventos deste módulo. */
export function initRouter() {
  addEventListener('hashchange',()=>{render(true);scrollTo(0,0)});
}
