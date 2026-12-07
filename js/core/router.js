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
  renderHooks.forEach(fn=>fn());
}
const pages={};
const renderHooks=[];
const refreshHandlers=[];

/** Chama fn depois de cada render() — para painéis que vivem fora de #app. */
export function onRender(fn){renderHooks.push(fn)}

/** Registra quem pode repintar só uma parte da tela. fn devolve true se tratou o pedido. */
export function registerRefresh(fn){refreshHandlers.push(fn)}

/** Repinta depois de mudar dados da ficha: só o painel da ficha, se estiver aberto; senão a página. */
export function refreshView(){if(!refreshHandlers.some(fn=>fn()))render()}
/** Registra a função que desenha uma rota; retornar vazio cai na página inicial. */
export function registerPage(name,fn){pages[name]=fn}

/** Registra os ouvintes de eventos deste módulo. */
export function initRouter() {
  addEventListener('hashchange',()=>{render(true);scrollTo(0,0)});
}
