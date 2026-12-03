/**
 * Tokens: criação, aparência, painel e fotos.
 */
import { $, esc } from '../../core/dom.js';
import { closeM, openM } from '../../core/modal.js';
import { toast } from '../../core/toast.js';
import { B, bGM, bRef } from './core.js';
import { fogDrawSoon } from './fog/render.js';
import { clean } from '../firebase.js';
import { CID, VT, uid } from '../state.js';

export const TCOLS=['#e0b45f','#d24a3a','#4a9fe0','#5cc16b','#a05ce0','#f08a3c','#2fc4b2','#e060a8','#9bd13b','#8a8f98','#f2f2f2','#a8743c'];
const bColor=()=>{const u=new Set(Object.values(B.tokens).map(t=>(t.c||'').toLowerCase()));return TCOLS.find(c=>!u.has(c))||TCOLS[Object.keys(B.tokens).length%TCOLS.length]};
export function bBw(){const c=$('#toks'),f=$('#fit');if(!c||!f)return;const px=(parseFloat(f.style.width)||f.clientWidth)*B.ts/100;c.style.setProperty('--bw',Math.max(1,Math.min(3,px*.045)).toFixed(1)+'px')}
const tokSig=t=>(t.i||'').length+'|'+(t.n||'')+'|'+(t.c||'');
const tokH=(id,t)=>`<div class="tok${VT.role==='player'&&VT.pm!==false&&id==='pl_'+CID?' own':''}" data-id="${esc(id)}" data-sig="${esc(tokSig(t))}" style="left:${t.x*100}%;top:${t.y*100}%;width:${B.ts}%;--tc:${esc(t.c||'#e0b45f')}">${t.i?`<img src="${esc(t.i)}" draggable="false" alt="">`:`<span style="background:${esc(t.c||'#8c2a22')}">${esc((t.n||'?').trim().charAt(0).toUpperCase())}</span>`}<em>${esc(t.n||'')}</em>${bGM()?`<button class="tx" data-vt="tokx" data-id="${esc(id)}" aria-label="Remover token">×</button>`:''}</div>`;
export function bTokAll(){const c=$('#toks');if(!c)return;c.classList.toggle('sm',B.ts<3.6);bBw();c.innerHTML=Object.entries(B.tokens).map(([id,t])=>tokH(id,t)).join('');fogDrawSoon()}
function bTokRaw(id){const c=$('#toks');if(!c)return;const t=B.tokens[id],el=c.querySelector('[data-id="'+CSS.escape(id)+'"]');
  if(!t){el&&el.remove();return}if(!el){c.insertAdjacentHTML('beforeend',tokH(id,t));return}if(el.dataset.sig!==tokSig(t)){el.outerHTML=tokH(id,t);return}el.style.left=t.x*100+'%';el.style.top=t.y*100+'%'}
const bThumb=(src,ctr)=>new Promise(ok=>{if(!src)return ok('');const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=96;const k=Math.max(96/im.width,96/im.height);c.getContext('2d').drawImage(im,(96-im.width*k)/2,ctr?(96-im.height*k)/2:0,im.width*k,im.height*k);ok(c.toDataURL('image/jpeg',.7))};im.onerror=()=>ok('');im.src=src});
function tokPut(id,t){if(!B.sid)return toast('Mostre uma imagem de cena primeiro');B.tokens[id]=t;bRef('tokens/'+id).set(clean(t));bTok(id)}
export async function tokAddPlayer(cid){const p=VT.pl[cid];if(!p||!B.sid)return toast('Mostre uma imagem de cena primeiro');const key='pl_'+cid;
  if(B.tokens[key]){bRef('tokens/'+key).remove();delete B.tokens[key];bTok(key);closeM();return}
  const ch=p.char||{},i=await bThumb(ch.img),h=[...cid].reduce((a,c)=>a+c.charCodeAt(0),0);
  tokPut(key,{n:ch.name||p.name,i,c:bColor(),x:.45+Math.random()*.1,y:.45+Math.random()*.1});closeM()}
export function tokPanel(){const tk=Object.entries(B.tokens).map(([id,t])=>`<div class="tr">${t.i?`<img src="${esc(t.i)}" alt="" style="width:30px;height:30px;border-radius:50%;object-fit:cover">`:''}<span>${esc(t.n||'')}</span><input type="color" value="${esc(t.c||'#e0b45f')}" data-tc="${esc(id)}" title="Cor do token"><button class="btn" data-vt="tokph" data-id="${esc(id)}">Foto</button>${t.i?`<button class="btn" data-vt="tokpx" data-id="${esc(id)}">Sem foto</button>`:''}</div>`).join('');const rows=Object.entries(VT.pl).map(([cid,p])=>`<div class="tr"><span>${esc((p.char&&p.char.name)||p.name)}${p.on?'':' <small>(offline)</small>'}</span><button class="btn" data-vt="tokadd" data-id="${esc(cid)}">${B.tokens['pl_'+cid]?'Remover':'Colocar'}</button></div>`).join('')||'<p class="cnote">Nenhum jogador na sala ainda.</p>';
  return `<div class="mod"><h2>Tokens</h2>${rows}${tk?`<h3 style="margin-top:14px;font-size:18px">Na cena (foto e cor do token)</h3>${tk}<p><button class="btn" data-vt="tokrc">Cores diferentes para todos</button></p>`:''}<h3 style="margin-top:14px;font-size:18px">Marcador (NPC, monstro, objeto)</h3><div class="bar2"><input id="npc-name" type="text" placeholder="Nome" style="background:#fff1;color:var(--p)"><input id="npc-photo" type="file" accept="image/*" title="Foto (opcional)" style="max-width:220px;border:0"><button class="btn" data-vt="npcadd">Adicionar</button></div><p><button class="btn" data-vt="pmtoggle">Jogadores movem o próprio token: ${VT.pm!==false?'ligado':'desligado'}</button></p><p class="cnote">Use o botão ✥ na barra para arrastar os tokens. O × aparece ao passar o mouse sobre o token.</p><div class="row"><button class="btn" data-a="close">Fechar</button></div></div>`}
export async function npcAdd(){const n=(($('#npc-name')||{}).value||'').trim()||'NPC',f=$('#npc-photo')&&$('#npc-photo').files[0];let i='';
  if(f){const u=URL.createObjectURL(f);i=await bThumb(u,true);URL.revokeObjectURL(u)}
  tokPut('npc_'+uid(),{n,i,c:bColor(),x:.5,y:.5});closeM()}
/** Atualiza um token e recalcula a névoa (a visão depende da posição dos tokens). */
export function bTok(id){bTokRaw(id);fogDrawSoon()}

/** Registra os ouvintes de eventos deste módulo. */
export function initTokens() {
  $('#tok-file').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';const id=B.tokPh;if(!f||!id||!B.sid||!B.tokens[id])return;
    const u=URL.createObjectURL(f),i=await bThumb(u,true);URL.revokeObjectURL(u);if(!i)return toast('Não foi possível ler a imagem');
    B.tokens[id].i=i;bRef('tokens/'+id+'/i').set(i);bTok(id);openM(tokPanel());toast('Foto do token atualizada')});
  document.addEventListener('input',e=>{const id=e.target.dataset&&e.target.dataset.tc;if(!id||!B.tokens[id])return;B.tokens[id].c=e.target.value;bTok(id);clearTimeout(B.tcT);B.tcT=setTimeout(()=>{if(B.sid&&B.tokens[id])bRef('tokens/'+id+'/c').set(B.tokens[id].c)},250)});
}
