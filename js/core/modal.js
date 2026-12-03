/**
 * Janela modal compartilhada (#md) e botões de ajuda.
 */
import { $ } from './dom.js';
import { HT } from '../data/help.js';

export const openM=h=>{const m=$('#md');m.innerHTML=h;m.hidden=false};
export const closeM=()=>{$('#md').hidden=true};
export const help=k=>openM(`<div class="mod"><h2>${HT[k][0]}</h2>${HT[k][1]}<div class="row"><button class="btn" data-a="close">Entendi</button></div></div>`);
export const hb=k=>`<button class="hq" data-a="help" data-v="${k}" aria-label="Ajuda">?</button>`;
