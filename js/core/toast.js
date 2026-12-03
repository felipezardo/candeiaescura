/**
 * Mensagem temporária ("toast") na parte inferior da tela.
 */
import { $ } from './dom.js';

export const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t.h);t.h=setTimeout(()=>t.classList.remove('on'),2600)};
