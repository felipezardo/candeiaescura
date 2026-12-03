/**
 * Mantém a aba do mestre ativa em segundo plano (modo P2P).
 */
import { LS, VT } from './state.js';
import { refresh } from './views.js';

let wl=null;
export const wake=async on=>{try{if(on&&'wakeLock' in navigator&&document.visibilityState==='visible'&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}else if(!on&&wl){await wl.release();wl=null}}catch(e){}};
export const kaAudio=new Audio();
kaAudio.loop=true;
kaAudio.volume=.02;
(()=>{const n=16000,b=new DataView(new ArrayBuffer(44+n*2)),w=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');b.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,16000,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,'data');b.setUint32(40,n*2,true);for(let i=0;i<n;i++)b.setInt16(44+i*2,i%50===0?2:0,true);kaAudio.src=URL.createObjectURL(new Blob([b],{type:'audio/wav'}))})();
export let kaOn=false,kaLock=false;
export const keepAlive=on=>{kaOn=on&&LS.getItem('co-ka')!=='0';
  if(kaOn){kaAudio.play().then(()=>{VT.kaBlocked=false;refresh()}).catch(()=>{VT.kaBlocked=true;refresh()});
    try{navigator.mediaSession.metadata=new MediaMetadata({title:'Sala de RPG ativa',artist:'Candela Obscura'});navigator.mediaSession.playbackState='playing';navigator.mediaSession.setActionHandler('pause',()=>{kaAudio.play()})}catch(e){}
    if(!kaLock&&navigator.locks){kaLock=true;navigator.locks.request('co-sala',()=>new Promise(res=>{VT.kaRel=res})).then(()=>{kaLock=false}).catch(()=>{kaLock=false})}}
  else{kaAudio.pause();VT.kaBlocked=false;if(VT.kaRel){VT.kaRel();VT.kaRel=null}try{navigator.mediaSession.playbackState='none'}catch(e){}}
  refresh()};
