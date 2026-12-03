/**
 * Trilha sonora (áudio e YouTube) e mini player.
 */
import { $ } from '../core/dom.js';
import { VT } from './state.js';

export const aud=new Audio();
aud.loop=true;
const yp=(f,a)=>{const i=$('#vt-yt iframe');if(i&&i.contentWindow)i.contentWindow.postMessage(JSON.stringify({event:'command',func:f,args:a||[]}),'*')};
export const vol=()=>{aud.volume=VT.vol;aud.muted=VT.mute;yp('setVolume',[Math.round(VT.vol*100)]);yp(VT.mute?'mute':'unMute')};
export function mini(){const el=$('#vt-mini'),m=VT.music;el.hidden=!(m&&m.on);if(el.hidden)return;el.classList.toggle('min',VT.min);el.querySelector('.mn').textContent=VT.min?'♪':'–';el.querySelector('.t').textContent='♪ '+(m.title||'Trilha');el.querySelector('input').value=VT.vol*100;el.querySelector('.mu').textContent=VT.mute?'Ativar som':'Silenciar';el.querySelector('.go').hidden=!VT.blocked}
export function applyMusic(m){VT.music=m;aud.pause();if(aud.src&&aud.src.startsWith('blob:'))URL.revokeObjectURL(aud.src);aud.removeAttribute('src');$('#vt-yt').innerHTML='';VT.blocked=false;
  if(m&&m.on){if(m.kind==='yt'){$('#vt-yt').innerHTML=`<iframe width="160" height="90" allow="autoplay" src="https://www.youtube.com/embed/${encodeURIComponent(m.id)}?autoplay=1&loop=1&playlist=${encodeURIComponent(m.id)}&controls=0&enablejsapi=1&playsinline=1"></iframe>`;$('#vt-yt iframe').onload=vol}
  else{aud.src=m.kind==='file'?URL.createObjectURL(new Blob([m.buf],{type:m.mime||'audio/mpeg'})):m.src;vol();aud.play().catch(()=>{VT.blocked=true;mini()})}}
  mini()}
