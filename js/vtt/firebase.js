/**
 * Sala na nuvem com Firebase Realtime Database.
 */
import { FIREBASE_CONFIG } from '../config/firebase.js';
import { $ } from '../core/dom.js';
import { toast } from '../core/toast.js';
import { C } from '../sheet/state.js';
import { bDetach } from './board/core.js';
import { bTokAll } from './board/tokens.js';
import { libLoad } from './library.js';
import { applyMusic } from './music.js';
import { addRoll } from './rolls.js';
import { setScene } from './scene.js';
import { bc, host } from './session.js';
import { CID, LS, SS, VT, newCode, putRoom, snap } from './state.js';
import { refresh, upd, who } from './views.js';

export const USE_FB=!!(typeof FIREBASE_CONFIG!=='undefined'&&FIREBASE_CONFIG.databaseURL&&window.firebase);
export let DB=null,R=null,offs=[];
if(USE_FB){try{firebase.initializeApp(FIREBASE_CONFIG);DB=firebase.database()}catch(e){console.error('Firebase',e)}}
export const b64e=buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
export const b64d=t=>{const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer};
export const clean=o=>JSON.parse(JSON.stringify(o));
const listen=(ref,ev,fn)=>{ref.on(ev,fn);offs.push(()=>ref.off(ev,fn))};
const unlisten=()=>{offs.forEach(f=>{try{f()}catch(e){}});offs=[]};
export const fbErr=e=>e&&(e.code||e.message)||'erro';
export function fbBc(m){if(!R)return;
  if(m.t==='scene')R.child('scene').set(m.s?clean(m.s):null);
  else if(m.t==='music'){const x=Object.assign({},m.m);if(x.buf){x.b64=b64e(x.buf);delete x.buf}R.child('music').set(clean(x))}
  else if(m.t==='roll')R.child('log').push(clean(m.e));
  else if(m.t==='clearlog'){R.child('log').remove();R.child('meta/clr').set(Date.now())}
  else if(m.t==='end')R.child('meta/ended').set(true)}
const fbGm={open:true,send:m=>{if(!R)return;if(m.t==='sheet')R.child('players/'+CID+'/char').set(clean(m.char));else if(m.t==='roll')R.child('log').push(clean(m.e))}};
const plSet=s=>{const v=s.val()||{};if(v.kicked)return;const id=s.key;
  VT.pl[id]={name:v.name||'Jogador',char:v.char||null,on:!!v.on,conn:{send:m=>{if(m.t==='kick'&&R)R.child('players/'+id+'/kicked').set(true)},close(){setTimeout(()=>{R&&R.child('players/'+id).remove().catch(()=>{});R&&R.child('who/'+id).remove().catch(()=>{})},1500)}}};
  who();upd(id)};
export const fbRemoveOffline=()=>{if(!R)return;R.child('players').once('value').then(s=>{s.forEach(c=>{if(!(c.val()||{}).on)c.ref.remove()})})};
export async function fbHost(code){
  if(!DB)return toast('O Firebase não iniciou. Confira a configuração no início do arquivo.');
  if(VT.role!=='off'||VT.opening)return toast('Você já está em uma sala');
  const fresh=!code;VT.opening=true;VT.code=code||'';refresh();
  try{let c=code;
    if(fresh){for(let i=0;i<6;i++){c=newCode();if(!(await DB.ref('salas/'+c+'/meta').once('value')).exists())break}}
    R=DB.ref('salas/'+c);
    const mu={ts:Date.now(),ended:false,gm:CID,gmOn:true};if(fresh)mu.clr=Date.now();
    await R.child('meta').update(mu);R.child('meta/gmOn').onDisconnect().set(false);R.child('meta/pm').once('value').then(s=>{VT.pm=s.val()!==false});if(!VT.local)VT.local=VT.lib;libLoad();R.child('pw').once('value').then(s=>{VT.hasPw=s.exists();refresh()});
    VT.code=c;VT.fb=true;VT.role='gm';VT.opening=false;VT.on=true;VT.pl={};VT.log=[];VT.reopen=!fresh;
    const lr=$('#rolls');if(lr)lr.innerHTML='';
    putRoom(c);SS.setItem('co-open',c);
    const q=R.child('log').limitToLast(60);let ready=false;
    listen(q,'value',()=>{ready=true});listen(q,'child_added',s=>{const e=s.val();if(e&&e.id)addRoll(e,false,!ready)});
    ['child_added','child_changed'].forEach(ev=>listen(R.child('players'),ev,plSet));
    listen(R.child('players'),'child_removed',s=>{delete VT.pl[s.key];who()});
    R.child('scene').once('value').then(s=>{const v=s.val();if(v&&!VT.scene)setScene(v)});
    if(fresh){R.child('scene').remove();R.child('music').remove();setScene(null)}
    refresh();toast((fresh?'Sala criada: ':'Sala reaberta: ')+c)
  }catch(e){VT.opening=false;VT.fb=false;R=null;refresh();toast('Não foi possível abrir a sala ('+fbErr(e)+'). Confira as regras do banco.')}}
export async function fbJoin(resume){
  if(!DB)return toast('O Firebase não iniciou. Confira a configuração no início do arquivo.');
  if(VT.role==='gm')return toast('Encerre a sua sala antes de entrar em outra');
  const code=resume?VT.want.code:($('#vt-code').value||'').trim().toUpperCase(),name=resume?VT.want.name:(($('#vt-name').value||'').trim()||'Jogador');
  if(!code)return toast('Digite o código da sala');
  try{const m=(await DB.ref('salas/'+code+'/meta').once('value')).val();
    if(!m){VT.want=null;SS.removeItem('co-want');if(resume){VT.role='off';refresh()}return toast('Sala não encontrada. Confira o código.')}
    if(m.ended){VT.want=null;SS.removeItem('co-want');if(resume){VT.role='off';refresh()}return toast('Esta sala está encerrada. Peça ao mestre para reabri-la.')}
    VT.want={code,name};SS.setItem('co-want',JSON.stringify(VT.want));LS.setItem('co-name',name);
    R=DB.ref('salas/'+code);VT.fb=true;VT.role='player';VT.code=code;VT.on=false;VT.gm=fbGm;VT.log=[];VT.clr=undefined;
    const me=R.child('players/'+CID),wr=R.child('who/'+CID);
    listen(DB.ref('.info/connected'),'value',s=>{VT.on=!!s.val();if(VT.on){const ch=C();VT.last=ch?JSON.stringify(snap(ch)):'';me.update({name,on:true,char:ch?clean(snap(ch)):null,kicked:null});me.onDisconnect().update({on:false});wr.set(name);wr.onDisconnect().remove()}refresh()});
    listen(me.child('kicked'),'value',s=>{if(s.val()){toast('Você foi removido da sala pelo mestre');fbLeave(true)}});
    listen(R.child('meta'),'value',s=>{const v=s.val();if(!v||v.ended){toast('O mestre encerrou a sala');fbLeave(true);return}
      if(v.clr&&v.clr!==VT.clr){if(VT.clr!==undefined){VT.log=[];const r=$('#rolls');if(r)r.innerHTML=''}VT.clr=v.clr}
      if(VT.gmOn!==!!v.gmOn){VT.gmOn=!!v.gmOn;refresh()}const pm=v.pm!==false;if(VT.pm!==pm){VT.pm=pm;bTokAll()}});
    listen(R.child('who'),'value',s=>{VT.who=Object.values(s.val()||{});refresh()});
    const q=R.child('log').limitToLast(60);let ready=false;
    listen(q,'value',()=>{ready=true});listen(q,'child_added',s=>{const e=s.val();if(e&&e.id)addRoll(e,false,!ready)});
    listen(R.child('scene'),'value',s=>{const v=s.val(),cur=VT.scene;if(!!cur===!!v&&(!v||cur.id===v.id))return;setScene(v)});
    listen(R.child('music'),'value',s=>{const v=s.val();if(!v){if(VT.music)applyMusic(null);return}const m2=Object.assign({},v);if(m2.b64){m2.buf=b64d(m2.b64);delete m2.b64}const a=VT.music;if(a&&a.on&&m2.on&&a.tid===m2.tid&&a.id===m2.id)return;applyMusic(m2)});
    refresh();toast('Conectado à sala '+code)
  }catch(e){toast('Não foi possível entrar na sala ('+fbErr(e)+')')}}
export function fbLeave(silent){const was=VT.role;
  if(was==='gm'&&R){bc({t:'end'});R.child('meta/gmOn').set(false);SS.removeItem('co-open')}
  else if(was==='player'&&R){R.child('players/'+CID+'/on').set(false);R.child('who/'+CID).remove()}
  unlisten();bDetach();if(was==='gm'&&VT.local)VT.lib=VT.local;VT.libIds=null;VT.hasPw=false;R=null;VT.fb=false;VT.gm=null;VT.want=null;SS.removeItem('co-want');
  VT.role='off';VT.on=false;VT.opening=false;VT.pl={};VT.who=[];
  if(was!=='off')applyMusic(null);refresh();if(!silent&&was!=='off')toast(was==='gm'?'Sala encerrada':'Você saiu da sala')}
export function fbResume(w,o,q){
  if(w&&w.code&&(!q||q.toUpperCase()===w.code)){VT.want=w;VT.role='player';VT.code=w.code;VT.on=false;refresh();setTimeout(()=>fbJoin(true),400)}
  else if(o&&!q)setTimeout(()=>host(o),400)}
