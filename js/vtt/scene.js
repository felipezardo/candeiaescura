/**
 * Cena atual: marcação HTML do palco e troca de imagem.
 */
import { $, esc } from '../core/dom.js';
import { bAttach } from './board/core.js';
import { VT } from './state.js';
import { Z } from './zoom.js';

export const stageH=()=>VT.scene&&VT.scene.src?`<div id="zm" class="zm"><div id="fit" class="fit"><img src="${esc(VT.scene.src)}" alt="" draggable="false"><canvas id="bcv"></canvas><canvas id="fcv" hidden></canvas><div id="toks"></div></div></div><div class="stb"><button data-vt="zin" aria-label="Aproximar">+</button><button data-vt="zout" aria-label="Afastar">−</button><button data-vt="zrst" aria-label="Ajustar à tela">⟲</button><button data-vt="fs" aria-label="Tela cheia">⛶</button></div>`:'<div class="empty">A cena ainda não foi revelada…</div>';
export function setScene(s){VT.scene=s;const st=$('#stage');Z.s=1;Z.x=Z.y=0;Z.p.clear();if(st){st.innerHTML=stageH();st.style.touchAction='pan-y'}bAttach(s&&s.id)}
