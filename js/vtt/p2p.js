/**
 * Conexão P2P (PeerJS), usada quando o Firebase não está configurado.
 */
import { $ } from '../core/dom.js';
import { toast } from '../core/toast.js';
import { C } from '../sheet/state.js';
import { kaAudio, kaOn, keepAlive, wake } from './keepalive.js';
import { applyMusic } from './music.js';
import { addRoll } from './rolls.js';
import { setScene } from './scene.js';
import { bc } from './session.js';
import { CID, LS, PFX, SS, VT, idb, newCode, putRoom, snap } from './state.js';
import { refresh, upd, who } from './views.js';

const noPeer=()=>typeof Peer==='undefined'&&(toast('A biblioteca de conexão não carregou (é preciso internet)'),true);
let rt=0;
const saveRoom=()=>{if(VT.role!=='gm')return;clearTimeout(rt);rt=setTimeout(()=>{const o={pl:{},log:VT.log.slice(-60),scene:VT.scene&&VT.scene.id};Object.entries(VT.pl).forEach(([k,v])=>{o.pl[k]={name:v.name,char:v.char}});idb('readwrite',s=>s.put(o,'room-'+VT.code)).catch(()=>{})},1500)};
export function p2pHost(code){if(noPeer())return;if(VT.peer||VT.opening||VT.role!=='off')return toast('Você já está em uma sala');
  const fresh=!code;code=code||newCode();VT.code=code;VT.opening=true;VT.reopen=!fresh;if(fresh){VT.pl={};VT.log=[]}refresh();
  (fresh?Promise.resolve(null):idb('readonly',s=>s.get('room-'+code)).catch(()=>null)).then(r=>{
    if(r){VT.pl={};Object.entries(r.pl||{}).forEach(([k,v])=>{VT.pl[k]={name:v.name,char:v.char,on:false}});VT.log=r.log||[];const im=r.scene&&VT.lib.imgs.find(x=>x.id===r.scene);if(im)VT.scene={id:im.id,src:im.src,title:im.title}}
    openPeer(code,0)})}
function openPeer(code,n){const p=new Peer(PFX+code);VT.peer=p;
  p.on('open',()=>{VT.role='gm';VT.opening=false;VT.on=true;putRoom(code);SS.setItem('co-open',code);wake(true);keepAlive(true);refresh();toast((VT.reopen||n)?'Sala reaberta: '+code:'Sala criada: '+code)});
  p.on('connection',c=>{c.on('data',d=>gmData(c,d));c.on('close',()=>gone(c));c.on('error',()=>gone(c))});
  p.on('disconnected',()=>{if(VT.peer===p)setTimeout(()=>{if(VT.peer===p&&!p.destroyed){try{p.reconnect()}catch(e){}}},1500)});
  p.on('close',()=>{if(VT.peer===p&&!VT.ending){VT.peer=null;setTimeout(()=>{if(VT.role==='gm'||VT.opening)openPeer(code,n+1)},2000)}});
  p.on('error',e=>{
    if(e.type==='unavailable-id'){VT.peer=null;try{p.destroy()}catch(x){}
      if(!VT.reopen&&n===0){const c2=newCode();VT.code=c2;setTimeout(()=>openPeer(c2,0),200);return}
      if(n<40){VT.opening=true;refresh();setTimeout(()=>{if(VT.opening||VT.role==='gm')openPeer(code,n+1)},3000)}
      else{VT.opening=false;VT.role='off';refresh();toast('Não foi possível reabrir a sala '+code+'. Tente novamente em instantes.')}}
    else if(['network','server-error','socket-error','socket-closed'].includes(e.type)){/* o evento 'disconnected' retoma sozinho */}
    else toast('Erro de rede: '+e.type)})}
function gmData(c,d){if(!d||!d.t)return;
  if(d.t==='hi'){const id=c._cid=d.cid||c.peer,old=VT.pl[id];
    if(old&&old.conn&&old.conn!==c){const oc=old.conn;VT.conns=VT.conns.filter(x=>x!==oc);try{oc.close()}catch(e){}}
    Object.keys(VT.pl).forEach(k=>{if(k!==id&&!VT.pl[k].on&&VT.pl[k].name===d.name)delete VT.pl[k]});
    if(!VT.conns.includes(c))VT.conns.push(c);VT.pl[id]={name:d.name,char:d.char,on:true,conn:c,seen:Date.now()};
    c.send({t:'init',scene:VT.scene,music:VT.music,log:VT.log});who();upd(id);saveRoom();return}
  const id=c._cid,p=id&&VT.pl[id];if(!p)return;p.seen=Date.now();
  if(d.t==='sheet'){p.char=d.char;upd(id);saveRoom()}
  else if(d.t==='roll'){addRoll(d.e,false);bc({t:'roll',e:d.e});saveRoom()}}
function gone(c){VT.conns=VT.conns.filter(x=>x!==c);const p=c._cid&&VT.pl[c._cid];if(p&&p.conn===c){p.on=false;upd(c._cid)}who()}
const dropPeer=()=>{const p=VT.peer;VT.gm=null;VT.peer=null;try{p&&p.destroy()}catch(e){}};
export function p2pJoin(){const code=($('#vt-code').value||'').trim().toUpperCase(),name=($('#vt-name').value||'').trim()||'Jogador';if(!code)return toast('Digite o código da sala');if(noPeer())return;if(VT.role==='gm')return toast('Encerre a sua sala antes de entrar em outra');
  VT.want={code,name};VT.wasIn=false;VT.att=0;SS.setItem('co-want',JSON.stringify(VT.want));LS.setItem('co-name',name);tryJoin()}
function sched(){if(!VT.want||VT.timer)return;if(VT.att>40){toast('Não foi possível reconectar à sala');p2pLeave(true);return}
  const d=Math.min(15000,1500*2**Math.min(VT.att,4));VT.att++;VT.timer=setTimeout(()=>{VT.timer=0;if(VT.want&&!VT.on)tryJoin()},d)}
export function tryJoin(){const w=VT.want;if(!w||VT.joining||VT.on||noPeer())return;VT.joining=true;dropPeer();
  const p=new Peer();VT.peer=p;let done=false;
  const fail=why=>{if(done)return;done=true;clearTimeout(to);VT.joining=false;dropPeer();
    if(!VT.wasIn){VT.want=null;SS.removeItem('co-want');toast(why);refresh();return}
    VT.on=false;refresh();sched()};
  const to=setTimeout(()=>fail('Não consegui conectar. Confira o código e a internet.'),12000);
  p.on('open',()=>{const c=p.connect(PFX+w.code,{reliable:true});VT.gm=c;
    c.on('open',()=>{if(done)return;done=true;clearTimeout(to);VT.joining=false;VT.on=true;VT.wasIn=true;VT.att=0;VT.role='player';VT.code=w.code;VT.lastMsg=Date.now();
      const ch=C();VT.last=ch?JSON.stringify(snap(ch)):'';c.send({t:'hi',cid:CID,name:w.name,char:ch?snap(ch):null});refresh();toast('Conectado à sala '+w.code)});
    c.on('data',d=>{VT.lastMsg=Date.now();playerData(d)});
    c.on('close',()=>{if(VT.gm===c&&VT.on){VT.on=false;VT.gm=null;refresh();sched()}});
    c.on('error',()=>{})});
  p.on('error',e=>fail(e.type==='peer-unavailable'?(VT.wasIn?'Mestre ausente':'Sala não encontrada. Confira o código.'):'Erro de rede: '+e.type))}
function playerData(d){if(!d||!d.t)return;
  if(d.t==='init'){setScene(d.scene);(d.log||[]).forEach(e=>addRoll(e,false,true));const a=VT.music,b=d.music;if(!(a&&b&&a.on&&b.on&&a.tid===b.tid&&a.id===b.id))applyMusic(b)}
  else if(d.t==='ping'){if(VT.gm&&VT.gm.open)VT.gm.send({t:'pong'})}
  else if(d.t==='scene')setScene(d.s);else if(d.t==='music')applyMusic(d.m);else if(d.t==='roll')addRoll(d.e,false);
  else if(d.t==='clearlog'){VT.log=[];const r=$('#rolls');if(r)r.innerHTML=''}
  else if(d.t==='who'){VT.who=d.n;refresh()}
  else if(d.t==='end'){toast('O mestre encerrou a sala');p2pLeave(true)}
  else if(d.t==='kick'){toast('Você foi removido da sala pelo mestre');p2pLeave(true)}}
export function p2pLeave(silent){const was=VT.role;
  if(was==='gm'){VT.ending=true;bc({t:'end'});SS.removeItem('co-open');const p=VT.peer,cs=VT.conns.slice();VT.peer=null;wake(false);keepAlive(false);setTimeout(()=>{cs.forEach(c=>{try{c.close()}catch(e){}});try{p&&p.destroy()}catch(e){}VT.ending=false},500)}
  else{VT.want=null;SS.removeItem('co-want');clearTimeout(VT.timer);VT.timer=0;dropPeer()}
  VT.conns=[];VT.role='off';VT.on=false;VT.wasIn=false;VT.joining=false;VT.opening=false;VT.pl={};VT.who=[];
  if(was!=='off')applyMusic(null);refresh();if(!silent&&was!=='off')toast(was==='gm'?'Sala encerrada':'Você saiu da sala')}
const ensure=f=>{if(VT.fb)return;if(!f&&document.visibilityState!=='visible')return;
  if(VT.role==='gm'){wake(true);if(kaOn&&kaAudio.paused)keepAlive(true);const p=VT.peer;if(p&&p.disconnected&&!p.destroyed){try{p.reconnect()}catch(e){}}else if(!p&&!VT.ending)openPeer(VT.code,1)}
  else if(VT.want&&!VT.on)tryJoin()};

/** Registra os ouvintes de eventos deste módulo. */
export function initP2p() {
  setInterval(()=>{const n=Date.now();if(VT.fb)return;
    if(VT.role==='gm'){bc({t:'ping'});Object.values(VT.pl).forEach(p=>{if(p.on&&p.conn&&n-(p.seen||0)>35000){const c=p.conn;try{c.close()}catch(e){}gone(c)}})}
    else if(VT.role==='player'&&VT.on&&n-VT.lastMsg>30000){VT.on=false;dropPeer();refresh();sched()}},8000);
  setInterval(()=>{if(VT.role!=='player'||!VT.on||!VT.gm||!VT.gm.open)return;const c=C();if(!c)return;const j=JSON.stringify(snap(c));if(j!==VT.last){VT.last=j;VT.gm.send({t:'sheet',char:JSON.parse(j)})}},2000);
  document.addEventListener('visibilitychange',()=>ensure());
  addEventListener('online',()=>ensure(1));
}
