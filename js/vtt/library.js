/**
 * Biblioteca de imagens/sons do mestre, senha da sala e ações do mestre.
 */
import { $ } from '../core/dom.js';
import { closeM, openM } from '../core/modal.js';
import { render } from '../core/router.js';
import { toast } from '../core/toast.js';
import { DB, R, b64d, b64e, clean, fbErr } from './firebase.js';
import { applyMusic } from './music.js';
import { setScene } from './scene.js';
import { bc, host } from './session.js';
import { VT, idb, uid } from './state.js';
import { pwModal, redo, refresh } from './views.js';

export const saveLib=()=>VT.fb&&VT.role==='gm'?libSync():idb('readwrite',s=>s.put(VT.lib,'lib')).catch(()=>toast('Não foi possível salvar a biblioteca neste navegador'));
const sha=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
async function pwSet(pw){const salt=uid(),h=await sha(salt+':'+pw);await R.child('pw').set({s:salt,h});VT.hasPw=true}
async function pwCheck(code,pw){const v=(await DB.ref('salas/'+code+'/pw').once('value')).val();if(!v||!v.s)return null;return (await sha(v.s+':'+pw))===v.h}
export async function libLoad(){try{const [a,b]=await Promise.all([R.child('lib/imgs').once('value'),R.child('lib/tracks').once('value')]);
  const L={imgs:[],tracks:[]},S={i:new Set(),t:new Set()};
  a.forEach(c=>{const v=c.val()||{};L.imgs.push({id:c.key,title:v.title||'',th:v.th||''});S.i.add(c.key)});
  b.forEach(c=>{const v=c.val()||{};L.tracks.push({id:c.key,title:v.title||'',kind:v.kind,src:v.src||'',mime:v.mime||''});S.t.add(c.key)});
  VT.lib=L;VT.libIds=S;redo()}catch(e){toast('Não foi possível carregar a biblioteca da sala ('+fbErr(e)+')')}}
async function libSync(){if(!(VT.fb&&R&&VT.role==='gm'))return;const L=VT.lib,S=VT.libIds||(VT.libIds={i:new Set(),t:new Set()});let n=0;
  try{
    for(const i of L.imgs){if(!S.i.has(i.id)&&i.src){if(!n++)toast('Salvando na nuvem…');await R.child('libdata/img/'+i.id).set(i.src);await R.child('lib/imgs/'+i.id).set(clean({title:i.title||'',th:i.th||''}));S.i.add(i.id)}}
    for(const t of L.tracks){if(!S.t.has(t.id)&&(t.kind!=='file'||t.data)){if(!n++)toast('Salvando na nuvem…');if(t.kind==='file')await R.child('libdata/aud/'+t.id).set(b64e(t.data));await R.child('lib/tracks/'+t.id).set(clean({title:t.title||'',kind:t.kind,src:t.src||null,mime:t.mime||null}));S.t.add(t.id)}}
    [...S.i].forEach(id=>{if(!L.imgs.some(x=>x.id===id)){R.child('lib/imgs/'+id).remove();R.child('libdata/img/'+id).remove();S.i.delete(id)}});
    [...S.t].forEach(id=>{if(!L.tracks.some(x=>x.id===id)){R.child('lib/tracks/'+id).remove();R.child('libdata/aud/'+id).remove();S.t.delete(id)}});
    if(n)toast('Biblioteca salva na nuvem')
  }catch(e){toast('Não foi possível salvar na nuvem ('+fbErr(e)+')')}}
async function libFetch(k,id){const L=VT.lib;
  if(k==='img'){const i=L.imgs.find(x=>x.id===id);if(i&&!i.src&&VT.fb&&R)i.src=(await R.child('libdata/img/'+id).once('value')).val()||'';return i}
  const t=L.tracks.find(x=>x.id===id);if(t&&t.kind==='file'&&!t.data&&VT.fb&&R){const b=(await R.child('libdata/aud/'+id).once('value')).val();t.data=b?b64d(b):null}return t}
export async function showImg(id){const i=await libFetch('img',id);if(!i||!i.src)return toast('Não foi possível carregar a imagem');const s={id:i.id,src:i.src,title:i.title};setScene(s);bc({t:'scene',s});redo()}
export async function playTrack(id){const k=await libFetch('aud',id);if(!k)return;if(k.kind==='file'&&!k.data)return toast('Não foi possível carregar o áudio');
  const m={kind:k.kind,title:k.title,on:true,id:k.src,src:k.src,buf:k.data,mime:k.mime,tid:k.id};applyMusic(m);bc({t:'music',m});if(k.kind==='file'&&(VT.fb||VT.conns.length))toast('Enviando o áudio aos jogadores…');redo()}
export async function gmAct(a){
  if(a==='pwset')openM(pwModal());
  else if(a==='pwsave'){const p1=$('#pw1').value,p2=$('#pw2').value;if(p1.length<4)return toast('Use pelo menos 4 caracteres');if(p1!==p2)return toast('As senhas não conferem');
    try{await pwSet(p1);closeM();refresh();toast('Senha definida')}catch(e){toast('Não foi possível salvar a senha ('+fbErr(e)+')')}}
  else if(a==='pwdel'){try{await R.child('pw').remove();VT.hasPw=false;refresh();toast('Senha removida')}catch(e){toast('Erro ao remover ('+fbErr(e)+')')}}
  else if(a==='gmacc'){const code=($('#gm-code').value||'').trim().toUpperCase(),pw=$('#gm-pw').value;if(!code||!pw)return toast('Digite o código e a senha da sala');
    try{const ok=await pwCheck(code,pw);if(ok===null)return toast('Sala não encontrada ou sem senha definida');if(!ok)return toast('Senha incorreta');host(code)}catch(e){toast('Não foi possível verificar ('+fbErr(e)+')')}}
  else if(a==='libimp'){const L=VT.lib,Lo=VT.local;Lo.imgs.forEach(i=>{if(!L.imgs.some(x=>x.id===i.id))L.imgs.push(i)});Lo.tracks.forEach(t=>{if(!L.tracks.some(x=>x.id===t.id))L.tracks.push(t)});saveLib();redo()}}

/** Registra os ouvintes de eventos deste módulo. */
export function initLibrary() {
  idb('readonly',s=>s.get('lib')).then(l=>{if(l){VT.local=l;if(!VT.fb){VT.lib=l;if(location.hash==='#mestre')render()}}}).catch(()=>{});
}
