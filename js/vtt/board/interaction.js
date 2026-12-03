/**
 * Interação do quadro: ações, arrastar tokens, desenhar e apagar.
 */
import { $ } from '../../core/dom.js';
import { openM } from '../../core/modal.js';
import { B, bAr, bDraw, bGM, bPt, bRef } from './core.js';
import { fogPointerDown, fogPointerMove, fogPointerUp } from './fog/controller.js';
import { fogDrawSoon } from './fog/render.js';
import { isFogMode } from './fog/state.js';
import { TCOLS, bTok, bTokAll, npcAdd, tokAddPlayer, tokPanel } from './tokens.js';
import { bTools } from './toolbar.js';
import { R } from '../firebase.js';
import { CID, VT } from '../state.js';

export function bAct(a,id){
  if(a==='bm'){B.mode=id;bTools()}
  else if(a==='bc'){B.color=id;if(B.mode==='eraser')B.mode='pen';bTools()}
  else if(a==='bundo'){const k=B.mine.pop();if(k&&B.sid){bRef('strokes/'+k).remove();delete B.strokes[k];bDraw()}}
  else if(a==='bclr'){if(B.sid){bRef('strokes').remove();B.strokes={};B.mine=[];bDraw()}}
  else if(a==='btok')openM(tokPanel());
  else if(a==='tokadd')tokAddPlayer(id);
  else if(a==='npcadd')npcAdd()
  else if(a==='tokrc'){Object.keys(B.tokens).forEach((id,i)=>{const c=TCOLS[i%TCOLS.length];B.tokens[id].c=c;bRef('tokens/'+id+'/c').set(c);bTok(id)});openM(tokPanel())}
  else if(a==='tokph'){B.tokPh=id;$('#tok-file').click()}
  else if(a==='tokpx'&&B.tokens[id]){bRef('tokens/'+id+'/i').remove();delete B.tokens[id].i;bTok(id);openM(tokPanel())}
  else if(a==='pmtoggle'){VT.pm=!(VT.pm!==false);if(R)R.child('meta/pm').set(VT.pm);openM(tokPanel())}
  else if(a==='tokx'&&B.sid){bRef('tokens/'+id).remove();delete B.tokens[id];bTok(id)}}
const bSend=()=>{const s=B.cur;if(!s||!B.sid)return;bRef('strokes/'+s.id).set({c:s.c,w:s.w,p:s.pts.map(v=>Math.round(v*10000)).join(','),u:Date.now()})};
function bErase(p){let ch=false;const r=bAr();Object.entries(B.strokes).forEach(([id,s])=>{for(let i=0;i<s.pts.length;i+=2){if(Math.hypot(s.pts[i]-p.x,(s.pts[i+1]-p.y)*r)<.025){delete B.strokes[id];bRef('strokes/'+id).remove();ch=true;break}}});if(ch)bDraw()}

/** Registra os ouvintes de eventos deste módulo. */
export function initBoardInteraction() {
  document.addEventListener('pointerdown',e=>{const own=VT.role==='player'&&VT.fb&&VT.pm!==false;if(!(bGM()||own)||!B.sid)return;
    const tk=e.target.closest&&e.target.closest('.tok');
    if(tk&&(own?tk.dataset.id==='pl_'+CID:B.mode==='move')&&!e.target.closest('button')){B.drag={id:tk.dataset.id,el:tk,last:0};try{tk.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault();return}
    if(bGM()&&e.target.id==='bcv'&&B.mode!=='move'){try{e.target.setPointerCapture(e.pointerId)}catch(x){}const p=bPt(e);
      if(B.mode==='pen'){const id=bRef('strokes').push().key;B.cur={id,c:B.color,w:B.w,pts:[p.x,p.y],last:Date.now()};B.strokes[id]=B.cur;B.mine.push(id);bDraw();bSend()}
      else if(isFogMode(B.mode))fogPointerDown(p);else{B.erasing=true;bErase(p)}e.preventDefault()}});
  document.addEventListener('pointermove',e=>{
    if(B.drag){const p=bPt(e),t=B.tokens[B.drag.id];if(!t)return;t.x=p.x;t.y=p.y;B.drag.el.style.left=p.x*100+'%';B.drag.el.style.top=p.y*100+'%';fogDrawSoon();const n=Date.now();if(n-B.drag.last>100){B.drag.last=n;bRef('tokens/'+B.drag.id).update({x:p.x,y:p.y})}}
    else if(B.cur){const p=bPt(e),l=B.cur.pts.length;if(Math.hypot(p.x-B.cur.pts[l-2],(p.y-B.cur.pts[l-1])*bAr())>.002){B.cur.pts.push(p.x,p.y);bDraw();if(Date.now()-B.cur.last>350){B.cur.last=Date.now();bSend()}}}
    else if(B.erasing)bErase(bPt(e));
    else fogPointerMove(e)});
  ['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,()=>{
    if(B.drag){const d=B.drag;B.drag=null;const t=B.tokens[d.id];if(t&&B.sid)bRef('tokens/'+d.id).update({x:t.x,y:t.y})}
    if(B.cur){bSend();B.cur=null}B.erasing=false;fogPointerUp()}));
  document.addEventListener('input',e=>{if(e.target.id==='bw')B.w=+e.target.value;else if(e.target.id==='bts'){B.ts=+e.target.value;bTokAll()}});
  document.addEventListener('change',e=>{if(e.target.id==='bts'&&B.sid&&bGM())bRef('ts').set(B.ts)});
}
