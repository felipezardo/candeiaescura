/**
 * Envio de imagens e áudios (botão e arrastar/soltar).
 */
import { $ } from '../core/dom.js';
import { toast } from '../core/toast.js';
import { USE_FB } from './firebase.js';
import { saveLib } from './library.js';
import { vol } from './music.js';
import { LS, VT, uid } from './state.js';
import { redo } from './views.js';

const small=(f,mx,q)=>new Promise(ok=>{const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{const sz=(m,q)=>{const k=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',q)};const r={id:uid(),title:f.name.replace(/\.\w+$/,''),src:sz(1600,.82),th:sz(240,.7)};{let m=1600,q=.82;while(r.src.length>650000&&m>800){m-=300;q-=.06;r.src=sz(m,q)}}URL.revokeObjectURL(u);ok(r)};im.onerror=()=>{URL.revokeObjectURL(u);ok(null)};im.src=u});
async function addFiles(files){let n=0;for(const f of files){if(f.type.startsWith('image/')){const r=await small(f);if(r){VT.lib.imgs.push(r);n++}}else if(f.type.startsWith('audio/')){if(f.size>(USE_FB?5e6:12e6)){toast('Áudio acima de '+(USE_FB?5:12)+' MB: use um link do YouTube ou comprima o arquivo');continue}VT.lib.tracks.push({id:uid(),kind:'file',title:f.name.replace(/\.\w+$/,''),data:await f.arrayBuffer(),mime:f.type});n++}}
  if(n){await saveLib();redo();toast(n+' item(ns) adicionado(s)')}}

/** Registra os ouvintes de eventos deste módulo. */
export function initUploads() {
  ['#vt-img','#vt-aud'].forEach(s=>$(s).addEventListener('change',e=>{addFiles([...e.target.files]);e.target.value=''}));
  $('#vt-mini input').addEventListener('input',e=>{VT.vol=e.target.value/100;LS.setItem('co-vol',VT.vol);vol()});
  addEventListener('dragover',e=>{if(location.hash==='#mestre')e.preventDefault()});
  addEventListener('drop',e=>{if(location.hash==='#mestre'&&e.dataTransfer&&e.dataTransfer.files.length){e.preventDefault();addFiles([...e.dataTransfer.files])}});
}
