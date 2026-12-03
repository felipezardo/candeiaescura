/**
 * Retrato do personagem: envio, enquadramento (zoom/arrastar) e salvamento.
 */
import { $ } from '../core/dom.js';
import { closeM, openM } from '../core/modal.js';
import { toast } from '../core/toast.js';
import { C, save } from './state.js';

export const ptrIn=c=>c.img?`<img src="${c.img}" alt="Retrato"><button class="px" data-a="ptrx" aria-label="Remover retrato" title="Remover retrato">×</button>`:'<span>＋<br>Retrato</span>';
const PE={im:null,sq:false,z:1,x:0,y:0,p:new Map(),d:0};
const peClamp=z=>Math.max(1,Math.min(4,z));
const peHtml=()=>{const w=PE.sq?280:240,h=PE.sq?280:320;return `<div class="mod" style="max-width:340px;text-align:center"><h2>Ajustar retrato</h2><p class="cnote">Arraste a imagem para posicionar e use o zoom para encaixar.</p><canvas id="pe" width="${w}" height="${h}" style="touch-action:none;cursor:grab;border:2px solid var(--g);border-radius:12px 3px 12px 3px;max-width:100%"></canvas><div class="st" style="justify-content:center"><button data-pe="z" data-s="-1" aria-label="Menos zoom">−</button><input id="pez" type="range" min="1" max="4" step="0.02" value="${PE.z}" style="width:160px;border:0"><button data-pe="z" data-s="1" aria-label="Mais zoom">+</button></div><div class="row" style="justify-content:center"><button class="btn ${PE.sq?'':'on'}" data-pe="f" data-v="p">Retrato 3:4</button><button class="btn ${PE.sq?'on':''}" data-pe="f" data-v="s">Quadrado 1:1</button></div><div class="row"><button class="btn" data-a="close">Cancelar</button><button class="btn" data-pe="save">Salvar</button></div></div>`};
function peRender(g,W,H){const im=PE.im,k=Math.max(W/im.width,H/im.height)*PE.z,w=im.width*k,h=im.height*k;
  PE.x=Math.max(-(w-W)/2/W,Math.min((w-W)/2/W,PE.x));PE.y=Math.max(-(h-H)/2/H,Math.min((h-H)/2/H,PE.y));
  g.fillStyle='#e9dfc8';g.fillRect(0,0,W,H);g.drawImage(im,W/2+PE.x*W-w/2,H/2+PE.y*H-h/2,w,h)}
const peDraw=()=>{const cv=$('#pe');if(cv)peRender(cv.getContext('2d'),cv.width,cv.height)};
const peSync=()=>{const s=$('#pez');if(s)s.value=PE.z};
function ptrEdit(im){const c=C();PE.im=im;PE.sq=!!(c&&c.sq);PE.z=1;PE.x=PE.y=0;PE.p.clear();PE.d=0;openM(peHtml());peDraw()}
function peSave(){const c=C();if(!c)return;const W=PE.sq?240:180,H=240,cv=document.createElement('canvas');cv.width=W;cv.height=H;peRender(cv.getContext('2d'),W,H);
  c.img=cv.toDataURL('image/jpeg',.85);c.sq=PE.sq;save();closeM();const b=$('#ptr');if(b){b.innerHTML=ptrIn(c);b.classList.toggle('sq',!!c.sq)}toast('Retrato atualizado')}

/** Registra os ouvintes de eventos deste módulo. */
export function initPortrait() {
  document.addEventListener('click',e=>{const t=e.target.closest('[data-pe]');if(!t)return;const a=t.dataset.pe;
    if(a==='z'){PE.z=peClamp(PE.z+(+t.dataset.s)*.25);peSync();peDraw()}
    else if(a==='f'){PE.sq=t.dataset.v==='s';PE.x=PE.y=0;openM(peHtml());peDraw()}
    else if(a==='save')peSave()});
  document.addEventListener('input',e=>{if(e.target.id==='pez'){PE.z=+e.target.value;peDraw()}});
  document.addEventListener('pointerdown',e=>{if(e.target.id!=='pe')return;PE.p.set(e.pointerId,{x:e.clientX,y:e.clientY});try{e.target.setPointerCapture(e.pointerId)}catch(x){}
    if(PE.p.size===2){const[a,b]=[...PE.p.values()];PE.d=Math.hypot(a.x-b.x,a.y-b.y)}});
  document.addEventListener('pointermove',e=>{if(!PE.p.has(e.pointerId))return;const cv=$('#pe');if(!cv)return;const o=PE.p.get(e.pointerId),n={x:e.clientX,y:e.clientY},r=cv.getBoundingClientRect();PE.p.set(e.pointerId,n);
    if(PE.p.size===2){const[a,b]=[...PE.p.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(PE.d>0)PE.z=peClamp(PE.z*d/PE.d);PE.d=d;peSync()}
    else{PE.x+=(n.x-o.x)/r.width;PE.y+=(n.y-o.y)/r.height}peDraw()});
  ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,e=>{PE.p.delete(e.pointerId);PE.d=0}));
  document.addEventListener('wheel',e=>{if(e.target.id!=='pe')return;e.preventDefault();PE.z=peClamp(PE.z*(e.deltaY<0?1.08:1/1.08));peSync();peDraw()},{passive:false});
  $('#ptr-file').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';const c=C();if(!f||!c)return;
    const im=new Image(),u=URL.createObjectURL(f);
    im.onload=()=>{URL.revokeObjectURL(u);ptrEdit(im)};
    im.onerror=()=>{URL.revokeObjectURL(u);toast('Não foi possível ler a imagem')};im.src=u});
}
