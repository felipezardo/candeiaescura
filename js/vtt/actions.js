/**
 * Despacho de cliques com data-vt (botões do VTT).
 */
import { $, esc } from '../core/dom.js';
import { closeM, openM } from '../core/modal.js';
import { toast } from '../core/toast.js';
import { fogAct } from './board/fog/controller.js';
import { bAct } from './board/interaction.js';
import { DB, USE_FB, fbRemoveOffline } from './firebase.js';
import { keepAlive } from './keepalive.js';
import { gmAct, playTrack, saveLib, showImg } from './library.js';
import { applyMusic, aud, mini, vol } from './music.js';
import { setScene } from './scene.js';
import { bc, host, join, leave } from './session.js';
import { LS, VT, idb, rooms, uid } from './state.js';
import { redo, refresh, viewH, who } from './views.js';
import { Z, zap, zreset } from './zoom.js';



/** Registra os ouvintes de eventos deste módulo. */
export function initActions() {
  document.addEventListener('click',e=>{if(e.target.closest('nav a')){const n=$('#nav');n&&n.classList.remove('open')}const t=e.target.closest('[data-vt]');if(!t)return;const a=t.dataset.vt,id=t.dataset.id,L=VT.lib;
    switch(a){
    case'menu':{const n=$('#nav');n.classList.toggle('open');t.setAttribute('aria-expanded',n.classList.contains('open'))}break;
    case'min':VT.min=!VT.min;LS.setItem('co-min',VT.min?'1':'0');mini();break;
    case'kick':{const k=VT.pl[id];if(!k)break;if(k.on&&k.conn)openM(`<div class="mod"><h2>Remover jogador?</h2><p>${esc(k.name)} será desconectado da sala.</p><div class="row"><button class="btn" data-vt="kickok" data-id="${id}">Remover</button><button class="btn" data-a="close">Cancelar</button></div></div>`);else{delete VT.pl[id];who()}break}
    case'kickok':{const k=VT.pl[id];if(k&&k.conn){const c=k.conn;try{c.send({t:'kick'})}catch(x){}setTimeout(()=>{try{c.close()}catch(x){}},300);VT.conns=VT.conns.filter(x=>x!==c)}delete VT.pl[id];closeM();who();break}
    case'clroff':Object.keys(VT.pl).forEach(k=>{if(!VT.pl[k].on)delete VT.pl[k]});if(VT.fb)fbRemoveOffline();who();break;
    case'zin':Z.s*=1.4;zap();break;case'zout':Z.s/=1.4;zap();break;case'zrst':zreset();break;
    case'fs':{const st=$('#stage');if(document.fullscreenElement)document.exitFullscreen();else if(st&&st.requestFullscreen)st.requestFullscreen().catch(()=>toast('Tela cheia indisponível neste navegador'));break}
    case'libimp':case'pwset':case'pwsave':case'pwdel':case'gmacc':gmAct(a);break;
    case'bm':case'bc':case'bundo':case'bclr':case'btok':case'tokadd':case'npcadd':case'tokx':case'pmtoggle':case'tokph':case'tokpx':case'tokrc':bAct(a,id);break;
    case'fogtog':case'fogundo':case'fogclr':case'fogpv':fogAct(a);break;
    case'host':host();break;case'join':join();break;case'leave':closeM();leave();break;
    case'reopen':host(id);break;
    case'ka':if(VT.kaBlocked&&LS.getItem('co-ka')!=='0')keepAlive(true);else{LS.setItem('co-ka',LS.getItem('co-ka')==='0'?'1':'0');keepAlive(true)}break;
    case'delroom':{LS.setItem('co-rooms',JSON.stringify(rooms().filter(r=>r.code!==id)));if(USE_FB&&DB)DB.ref('salas/'+id).remove().catch(()=>{});idb('readwrite',s=>s.delete('room-'+id)).catch(()=>{});refresh();break}
    case'endask':openM('<div class="mod"><h2>Encerrar a sala?</h2><p>Todos os jogadores serão desconectados. O link continua guardado em <b>Minhas salas</b> e você pode reabrir a mesma sala depois.</p><div class="row"><button class="btn" data-vt="leave">Encerrar sala</button><button class="btn" data-a="close">Cancelar</button></div></div>');break;
    case'copy':{const u=location.origin+location.pathname+'?sala='+VT.code;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('Link copiado'),()=>prompt('Copie o link:',u));break}
    case'clearlog':VT.log=[];bc({t:'clearlog'});{const r=$('#rolls');if(r)r.innerHTML=''}toast('Rolagens limpas');break;
    case'view':openM(viewH(id));break;
    case'addimg':$('#vt-img').click();break;
    case'urlimg':{const u=$('#vt-url').value.trim();if(!/^https?:\/\//.test(u))return toast('Cole um link de imagem que comece com http');L.imgs.push({id:uid(),title:(decodeURIComponent(u.split('/').pop().split('?')[0])||'Imagem').replace(/\.\w+$/,''),src:u,th:u});saveLib();redo();break}
    case'show':showImg(id);break;
    case'hide':setScene(null);bc({t:'scene',s:null});redo();break;
    case'delimg':L.imgs=L.imgs.filter(x=>x.id!==id);if(VT.scene&&VT.scene.id===id){setScene(null);bc({t:'scene',s:null})}saveLib();redo();break;
    case'addtr':{const u=$('#vt-tl').value.trim(),n=$('#vt-tt').value.trim(),y=u.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
      if(y)L.tracks.push({id:uid(),kind:'yt',src:y[1],title:n||'YouTube '+y[1]});
      else if(/^https?:\/\//.test(u))L.tracks.push({id:uid(),kind:'url',src:u,title:n||decodeURIComponent(u.split('/').pop().split('?')[0])||'Áudio'});
      else return toast('Cole um link do YouTube ou de um arquivo de áudio');saveLib();redo();break}
    case'addaud':$('#vt-aud').click();break;
    case'deltr':L.tracks=L.tracks.filter(x=>x.id!==id);saveLib();redo();break;
    case'play':playTrack(id);break;
    case'stopm':{const m={on:false};applyMusic(m);bc({t:'music',m});redo();break}
    case'mute':VT.mute=!VT.mute;vol();mini();break;
    case'unblock':aud.play().then(()=>{VT.blocked=false;mini()}).catch(()=>{});break}});
}
