/**
 * Rolagem de dados (regras do sistema) e interface da rolagem.
 */
import { hb } from '../core/modal.js';
import { C, S } from './state.js';

export const RL={};
export const face=v=>String.fromCharCode(9855+v);
export function rollDice(n,gc){const z=n<=0,k=z?2:n,d=Array.from({length:k},(_,i)=>({v:1+Math.floor(Math.random()*6),g:i<gc})),vs=d.map(o=>o.v),gm=Math.max(0,...d.filter(o=>o.g).map(o=>o.v));return{d,z,gc,gm,gmax:gm,best:z?Math.min(...vs):Math.max(...vs),s:vs.filter(v=>v===6).length,pick:null,fin:null,rec:false,l:'',q:''}}
export function fin(R0,pick,c){R0.pick=pick;R0.fin=pick==='gold'?R0.gm:R0.best;const crit=!R0.z&&pick==='best'&&R0.s>1,v=R0.fin;R0.l=crit?'Sucesso crítico':v===6?'Sucesso':v>=4?'Sucesso misto':'Falha';R0.q=crit?'sc2':v===6?'s6':v>=4?'m':'f';const rec=R0.gc>0&&(pick==='gold'||(R0.z?R0.d.some(o=>o.g&&o.v===R0.best):R0.gm===R0.best));if(rec){const x=c.dr[RL.d];x.cur=Math.min(x.max,x.cur+1);R0.rec=true}rollListeners.forEach(fn=>{try{fn(R0,c)}catch(e){console.error(e)}})}
export const settle=(R0,c)=>{if(R0.gc>0&&!R0.z&&R0.gm<R0.best)return;fin(R0,'best',c)};
export function rollUI(){const c=C(),x=c.dr[RL.d],r=c.ac[RL.n]||0,g=!!c.gold[RL.n],cir=S.circ.ab&&S.circ.ab['Treinamento de Energia']?(S.circ.gd||0):0,tot=r+RL.mot+RL.x+RL.cx,R0=RL.res,stp=(l,f)=>`<div class="st">${l} <button data-a="st" data-f="${f}" data-s="-1">-</button><b>${RL[f]}</b><button data-a="st" data-f="${f}" data-s="1">+</button></div>`;
let body='';if(R0){body=`<div class="dice">${R0.d.map((o,i)=>`<div class="dw"><i class="die ${o.g?'gl':''} ${R0.fin!=null&&o.v===R0.fin?'k':'dim'}" style="--n:${i}">${face(o.v)}</i>${o.g?'<em class="gb">dourado</em>':''}</div>`).join('')}</div>`;
body+=R0.pick==null?`<div class="cnote" style="text-align:center">Há um dado dourado melhor ou pior que o maior: escolha o resultado.</div><div class="row" style="justify-content:center"><button class="btn" data-a="pick" data-v="best">Maior: ${R0.best}</button><button class="btn" data-a="pick" data-v="gold">Dourado: ${R0.gm} (+1 ${RL.d})</button></div>`:`<div class="res ${R0.q}">${R0.l}</div>${R0.rec?`<div class="cnote" style="text-align:center">Dado dourado: +1 ponto de ${RL.d} recuperado.</div>`:''}`}
return `<div class="mod"><h2>${g?'◆ ':''}${RL.n} <small>(${RL.d})</small> ${hb('rolagem')}</h2><div>Dados da ação: <b>${r}</b>${g?' · ação dourada: um dado será dourado':''}</div>${stp(`Motivação gasta (${x.cur} disp.)`,'mot')}${stp('Dados extras de habilidades','x')}${stp('Dados dourados de habilidades','gx')}${cir?stp(`Dados dourados do círculo (${cir})`,'cx'):''}<div class="cnote">${tot<=0?'Sem dados: role 2 e use o menor.':'Total: '+tot+'d6'}</div>${body}<div class="row">${R0&&R0.pick!=null&&!RL.burned?'<button class="btn" data-a="burn">Queimar resistência e rolar de novo</button>':''}<button class="btn" data-a="go">${R0?'Rolar outra vez':'Rolar'}</button><button class="btn" data-a="close">Fechar</button></div></div>`}
/** Estado da rolagem em andamento (mutado no lugar para poder ser importado). */
const rollListeners=[];
/** Chama fn(resultado, personagem) sempre que uma rolagem é concluída. */
export const onRollResolved=fn=>rollListeners.push(fn);
export const resetRoll=o=>{Object.keys(RL).forEach(k=>delete RL[k]);Object.assign(RL,o)};
