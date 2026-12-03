/**
 * Barra de ferramentas do mestre para o quadro.
 */
import { $ } from '../../core/dom.js';
import { B, COLS, bGM } from './core.js';
import { fogTools } from './fog/toolbar.js';

export function bTools(){fogTools();const f=$('#fit');if(f){f.classList.toggle('gmove',bGM()&&B.mode==='move');f.classList.toggle('draw',bGM()&&B.mode!=='move')}
  const t=$('#btb');if(!t)return;const sig=[bGM(),B.mode,B.color,B.sid].join('|');if(t.dataset.sig===sig)return;t.dataset.sig=sig;
  if(!bGM()||!B.sid){t.innerHTML='';return}
  t.innerHTML=`<div class="btb"><button class="${B.mode==='move'?'on':''}" data-vt="bm" data-id="move" title="Mover tokens e dar zoom">✥</button><button class="${B.mode==='pen'?'on':''}" data-vt="bm" data-id="pen" title="Desenhar">✎</button><button class="${B.mode==='eraser'?'on':''}" data-vt="bm" data-id="eraser" title="Borracha">⌫</button>${COLS.map(c=>`<i class="sw ${B.color===c?'on':''}" style="background:${c}" data-vt="bc" data-id="${c}"></i>`).join('')}<input id="bw" type="range" min="2" max="14" value="${B.w}" title="Espessura do traço"><button data-vt="bundo" title="Desfazer o último traço">↶</button><button data-vt="bclr" title="Apagar todos os desenhos">Limpar</button><button data-vt="btok">Tokens</button><input id="bts" type="range" min="1.5" max="14" step="0.5" value="${B.ts}" title="Tamanho dos tokens"></div>`}
