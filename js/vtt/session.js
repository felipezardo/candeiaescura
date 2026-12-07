/**
 * Envio de mensagens do mestre e escolha entre Firebase e P2P para host/join/leave.
 */
import { DB, USE_FB, fbBc, fbHost, fbJoin, fbLeave } from './firebase.js';
import { p2pHost, p2pJoin, p2pLeave } from './p2p.js';
import { $ } from '../core/dom.js';
import { S, save } from '../sheet/state.js';
import { VT } from './state.js';

export const bc=m=>VT.fb?fbBc(m):VT.conns.forEach(c=>c.open&&c.send(m));
export const host=c=>USE_FB&&DB?fbHost(c):p2pHost(c);
/** A ficha escolhida no formulário de entrada vira a ficha atual (é ela que vai para a sala). */
const useChosenChar=()=>{const el=$('#vt-char');if(el&&S.chars.some(c=>c.id===el.value)){S.cur=el.value;save()}};
export const join=()=>{useChosenChar();return USE_FB&&DB?fbJoin():p2pJoin()};
export const leave=s=>VT.fb?fbLeave(s):p2pLeave(s);
