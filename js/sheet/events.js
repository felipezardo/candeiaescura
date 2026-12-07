/**
 * Eventos da ficha: cliques (data-a), campos e atalhos de teclado.
 */
import { $ } from '../core/dom.js';
import { closeM, help, openM } from '../core/modal.js';
import { refreshView, render } from '../core/router.js';
import { toast } from '../core/toast.js';
import { AB2 } from '../data/abilities.js';
import { RL, fin, resetRoll, rollDice, rollUI, settle } from './dice.js';
import { exportChar } from './io.js';
import { ptrIn } from './portrait.js';
import { C, S, mk, save, sp } from './state.js';
import { applyPre, guide, setMax } from './views.js';



/** Registra os ouvintes de eventos deste módulo. */
export function initSheetEvents() {
  document.addEventListener('click',e=>{
    const t=e.target.closest('[data-a]');
    if(!t){if(e.target.id==='md')closeM();return}
    if(t.classList.contains('x'))e.stopPropagation();
    const a=t.dataset.a,v=t.dataset,i=+v.i,c=C();
    switch(a){
      case'help':help(v.v);return;
      case'close':closeM();return;
      case'new':{const n=mk();S.chars.push(n);S.cur=n.id;save();location.hash==='#ficha'?render(true):location.hash='ficha';return}
      case'ptr':$('#ptr-file').click();return;
      case'ptrx':e.stopPropagation();c.img='';save();$('#ptr').innerHTML=ptrIn(c);return;
      case'exp':exportChar(v.v);return;
      case'imp':$('#imp-file').click();return;
      case'open':S.cur=v.v;save();location.hash='ficha';return;
      case'ask':openM(`<div class="mod"><h2>Excluir ficha?</h2><p>Esta ação não pode ser desfeita.</p><div class="row"><button class="btn" data-a="del" data-v="${v.v}">Excluir</button><button class="btn" data-a="close">Cancelar</button></div></div>`);return;
      case'del':S.chars=S.chars.filter(x=>x.id!=v.v);save();closeM();render(true);return;
      case'mp':{const x=c.dr[v.d];if(i>=x.max)return toast('Acima do máximo de '+v.d);x.cur=x.cur===i+1?i:i+1;break}
      case'tri':{const x=c.dr[v.d];if(i>=Math.floor(x.max/3))return toast('Cada 3 pontos de Máx. liberam 1 resistência');x.r[i]=x.r[i]?0:1;break}
      case'dot':{const n=v.n;c.ac[n]=(c.ac[n]||0)===i+1?i:i+1;break}
      case'gold':c.gold[v.n]=!c.gold[v.n];break;
      case'mkp':{const m=c.mk;m[v.t]=m[v.t]===i+1?i:i+1;if(m[v.t]===3)toast('Trilha cheia: incapacitado!');break}
      case'task':c.ks=[];c.eq=[];toast('Nova tarefa: equipamento e chaves limpos');break;
      case'roll':resetRoll({n:v.n,d:v.d,mot:0,x:0,gx:0,cx:0,res:null,burned:false});openM(rollUI());return;
      case'st':{const f=v.f,mx=f==='mot'?c.dr[RL.d].cur:f==='cx'?(S.circ.gd||0):9;RL[f]=Math.max(0,Math.min(mx,RL[f]+ +v.s));openM(rollUI());return}
      case'go':{const x=c.dr[RL.d],r=c.ac[RL.n]||0,g=c.gold[RL.n]?1:0,sp0=Math.min(RL.mot,x.cur),cx=Math.min(RL.cx,S.circ.gd||0),n=r+sp0+RL.x+cx,gc=n>0?Math.min(n,g+RL.gx+cx):g+RL.gx+cx;x.cur-=sp0;S.circ.gd=(S.circ.gd||0)-cx;RL.res=rollDice(n,gc);settle(RL.res,c);RL.mot=0;RL.cx=0;RL.burned=false;save();refreshView();openM(rollUI());return}
      case'burn':{const x=c.dr[RL.d],k=x.r.slice(0,Math.floor(x.max/3)).indexOf(0);if(k<0)return toast('Sem resistência disponível em '+RL.d);x.r[k]=1;const g=c.gold[RL.n]?1:0;RL.res=rollDice(c.ac[RL.n]||0,g);settle(RL.res,c);RL.burned=true;save();refreshView();openM(rollUI());return}
      case'pick':fin(RL.res,v.v,c);save();refreshView();openM(rollUI());return;
      case'repre':if(c.spec){applyPre(c,c.spec);toast('Valores iniciais de '+c.spec+' reaplicados')}else toast('Escolha uma especialidade primeiro');break;
      case'fin':c.done=true;break;
      case'reopen':c.done=false;break;
      case'mxset':{const o=v.g==='d'?c.dr[v.t]:S.circ.rs[v.t];setMax(o,i);break}
      case'rp':{const o=S.circ.rs[v.t];if(i>=o.max)return toast('Defina primeiro o Máx.');o.cur=o.cur===i+1?i:i+1;break}
      case'heal':c.heal=(c.heal||0)===i+1?i:i+1;if(c.heal===6)toast('Cicatriz curada! Um ponto de ação pode ser trocado.');break;
      case'cn':S.circ.il=S.circ.il===i+1?i:i+1;break;
      case'il':{const c=S.circ,old=c.il,sum=old+ +v.v;c.il=Math.min(24,sum);c.ex=Math.max(0,sum-24);if(c.ab&&c.ab['Gestão de Recursos']&&[7,14,21].some(m=>old<m&&sum>=m))toast('Marco de iluminação: recupere 1 recurso (Curar, Renovar ou Treinar)');if(sum>=24)toast('Contador cheio: avanço de círculo!'+(c.ex?' Sobram '+c.ex+' para o próximo ciclo.':''));break}
      case'clr':S.circ.il=Math.min(24,S.circ.ex||0);S.circ.ex=0;break;
      case'gd':S.circ.gd=S.circ.gd===i+1?i:i+1;break;
      case'ctask':S.circ.gd=3;toast('Dados dourados restaurados');break;
      default:return;
    }
    save();refreshView();
  });
  document.addEventListener('input',e=>{
    const t=e.target,k=t.dataset.k;
    if(!k||t.type==='checkbox'||t.tagName==='SELECT')return;
    const o=t.dataset.r?S.circ:C();
    sp(o,k,t.value);
    save();
  });
  document.addEventListener('change',e=>{
    const t=e.target,k=t.dataset.k;
    if(!k)return;
    const o=t.dataset.r?S.circ:C();
    if(t.tagName==='SELECT'&&(k==='role'||k==='spec')){
      const c=C(),v=t.value;
      if(k==='role'){c.role=v;c.spec='';c.ab={};c.ks=[];c.eq=[];c.heal=0;if(AB2[v])c.ab[AB2[v][0][0]]=true}
      else{(AB2[c.spec]||[]).forEach(([n])=>delete c.ab[n]);c.spec=v;c.ks=[];c.eq=[];c.heal=0;if(v){applyPre(c,v);c.ab[AB2[v][0][0]]=true;c.done=false;toast('Valores iniciais de '+v+' aplicados')}}
      save();refreshView();return;
    }
    if(t.type==='checkbox'){
      if(k.startsWith('eq.')&&t.checked){
        const lim=3+(o.ab&&o.ab['Equipado']?1:0);
        if((o.eq||[]).filter(Boolean).length>=lim){
          t.checked=false;
          t.parentElement.classList.add('shake');
          setTimeout(()=>t.parentElement.classList.remove('shake'),400);
          toast('Limite de '+lim+' equipamentos por tarefa');
          return;
        }
      }
      sp(o,k,t.checked);
      save();
      // Se mudou habilidade que tem sub-opção (O Grande Truque, Um Passo à Frente, Cuidados Médicos, Equipado) ou Treinamento de Energia no círculo, re-renderiza sem piscar
      const abName=k.startsWith('ab.')?k.slice(3):'';
      if(['O Grande Truque','Um Passo à Frente','Cuidados Médicos','Equipado','Treinamento de Energia'].includes(abName)){
        refreshView();
        return;
      }
      // Atualiza apenas o contador de equipamentos e o guia de criação sem destruir os checkboxes
      if(!t.dataset.r&&o){
        const eqCount=$('#eq-count');
        if(eqCount){const lim=3+(o.ab&&o.ab['Equipado']?1:0);eqCount.textContent=`${(o.eq||[]).filter(Boolean).length}/${lim}`;}
        const gw=$('#guide-wrap');
        if(gw){const tmp=document.createElement('div');tmp.innerHTML=guide(o);gw.replaceWith(tmp.firstElementChild);}
      }
      return;
    }
    sp(o,k,t.value);
    save();
    if(t.dataset.num)refreshView();
  });
  addEventListener('keydown',e=>{if(e.key==='Escape')closeM();if((e.key==='Enter'||e.key===' ')&&e.target.id==='ptr'){e.preventDefault();$('#ptr-file').click()}});
}
