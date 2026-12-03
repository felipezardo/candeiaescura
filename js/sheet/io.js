/**
 * Exportar e importar fichas em JSON.
 */
import { $ } from '../core/dom.js';
import { render } from '../core/router.js';
import { toast } from '../core/toast.js';
import { D, ROLES, SP } from '../data/rules.js';
import { S, mk, save } from './state.js';

export function exportChar(id){const c=S.chars.find(x=>x.id===id);if(!c)return;
  const nm=((c.name||'personagem').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\w]+/g,'-').replace(/^-+|-+$/g,''))||'personagem';
  const blob=new Blob([JSON.stringify({app:'candela-obscura-ficha',v:1,char:c},null,1)],{type:'application/json'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='ficha-'+nm+'.json';document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);toast('Ficha exportada')}
function normChar(o){if(!o||typeof o!=='object'||!(o.dr||o.ac))throw new Error('formato');
  const c=Object.assign(mk(),o),str=k=>{c[k]=typeof c[k]==='string'?c[k]:''};
  c.id=Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  if(typeof c.img!=='string'||!/^data:image\/(jpeg|png|webp|gif);base64,/.test(c.img)||c.img.length>400000)c.img='';
  ['name','pron','circle','style','trig','quest','role','spec','eqc','notes'].forEach(str);
  c.dr={};D.forEach(([d])=>{const x=(o.dr&&o.dr[d])||{},mx=Math.max(0,Math.min(9,+x.max||0));c.dr[d]={max:mx,cur:Math.max(0,Math.min(mx,+x.cur||0)),r:[0,1,2].map(i=>x.r&&x.r[i]?1:0)}});
  c.mk=Object.assign({c:0,m:0,s:0},o.mk);['c','m','s'].forEach(k=>{c.mk[k]=Math.max(0,Math.min(3,+c.mk[k]||0))});
  ['ac','gold','ab','opt'].forEach(k=>{if(!c[k]||typeof c[k]!=='object'||Array.isArray(c[k]))c[k]={}});
  ['eq','ks','scx'].forEach(k=>{if(!Array.isArray(c[k]))c[k]=[]});
  c.sc=[0,1,2].map(i=>String((o.sc||[])[i]||''));c.rel=Array.from({length:8},(_,i)=>String((o.rel||[])[i]||''));
  if(!SP.some(x=>x.n===c.spec))c.spec='';if(!ROLES[c.role]){c.role='';c.spec=''}
  return c}

/** Registra os ouvintes de eventos deste módulo. */
export function initImport() {
  $('#imp-file').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
    const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result),c=normChar(j&&j.char?j.char:j);S.chars.push(c);save();if((location.hash.slice(1)||'inicio')!=='inicio')location.hash='inicio';else render(true);toast('Ficha “'+(c.name||'Sem nome')+'” importada')}catch(err){toast('Arquivo inválido: não é uma ficha exportada')}};
    r.onerror=()=>toast('Não foi possível ler o arquivo');r.readAsText(f)});
}
