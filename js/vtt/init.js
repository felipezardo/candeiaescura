/**
 * Inicialização do VTT: registra páginas, entra pelo link da sala e retoma sessões.
 */
import { $ } from '../core/dom.js';
import { registerPage, render } from '../core/router.js';
import { USE_FB, fbResume } from './firebase.js';
import { tryJoin } from './p2p.js';
import { host } from './session.js';
import { SS, VT } from './state.js';
import { cena, mestre, refresh } from './views.js';

const q=new URLSearchParams(location.search).get('sala');

/** Registra os ouvintes de eventos deste módulo. */
export function initVtt() {
  registerPage('cena',cena);registerPage('mestre',mestre);
  if(q){VT.pre=q.toUpperCase();if(location.hash!=='#cena')location.hash='cena'}
  addEventListener('hashchange',()=>{const n=$('#nav');n&&n.classList.remove('open')});
  try{const w=JSON.parse(SS.getItem('co-want')||'null'),o=SS.getItem('co-open');
    if(USE_FB)fbResume(w,o,q);else if(w&&w.code&&(!q||q.toUpperCase()===w.code)){VT.want=w;VT.wasIn=true;VT.role='player';VT.code=w.code;VT.on=false;VT.att=0;refresh();setTimeout(tryJoin,400)}
    else if(o&&!q)setTimeout(()=>host(o),400)}catch(e){}
  refresh();
  render();
}
