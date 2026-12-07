/**
 * Histórico de rolagens compartilhado na mesa.
 */
import { $, esc } from '../core/dom.js';
import { toast } from '../core/toast.js';
import { RL, face, onRollResolved } from '../sheet/dice.js';
import { bc } from './session.js';
import { paintLastRoll } from './sheet-drawer.js';
import { VT, uid } from './state.js';

export const rollH=e=>`<div class="re"><div class="rh"><b>${esc(e.who)}</b> · ${esc(e.act)} <small>${esc(e.drv)}${e.gold?' · ◆':''}</small></div><div class="dice">${e.d.map((o,i)=>`<div class="dw"><i class="die sm ${o.g?'gl':''} ${o.v===e.fin?'k':'dim'}" style="--n:${i}">${face(o.v)}</i>${o.g?'<em class="gb">dourado</em>':''}</div>`).join('')}</div><div class="res ${e.q}">${esc(e.l)}${e.rec?' · +1 motivação':''}</div></div>`;
export function addRoll(e,mine,quiet){if(VT.log.some(x=>x.id===e.id))return;VT.log.push(e);if(VT.log.length>60)VT.log.shift();
  const r=$('#rolls');if(r){const n=r.querySelector('.cnote');if(n)n.remove();r.insertAdjacentHTML('afterbegin',rollH(e))}else if(!mine&&!quiet)toast(`${e.who}: ${e.act} — ${e.l}`);
  if(mine){if(VT.role==='player'&&VT.gm&&VT.gm.open)VT.gm.send({t:'roll',e});else if(VT.role==='gm')bc({t:'roll',e})}paintLastRoll()}
export function initRolls(){onRollResolved((R0,c)=>addRoll({id:uid(),who:c.name||'Sem nome',act:RL.n,drv:RL.d,gold:!!c.gold[RL.n],d:R0.d.map(o=>({v:o.v,g:o.g})),fin:R0.fin,l:R0.l,q:R0.q,rec:R0.rec},true))}
