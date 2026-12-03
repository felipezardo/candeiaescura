/**
 * Quadro da cena: estado, sincronização com a nuvem, ajuste de tamanho e desenho de traços.
 */
import { $ } from '../../core/dom.js';
import { fogResize } from './fog/render.js';
import { fogReset } from './fog/state.js';
import { fogAttach } from './fog/sync.js';
import { bBw, bTok, bTokAll } from './tokens.js';
import { bTools } from './toolbar.js';
import { R } from '../firebase.js';
import { VT } from '../state.js';

export const B={sid:null,strokes:{},tokens:{},ts:7,mode:'move',color:'#e0b45f',w:4,cur:null,mine:[],offs:[],drag:null,erasing:false,sig:'',ro:null};
export const COLS=['#e0b45f','#f2f2f2','#d24a3a','#4a9fe0','#5cc16b','#a05ce0'];
export const bGM=()=>VT.role==='gm'&&VT.fb&&!!R;
export const bRef=p=>R.child('boards/'+B.sid+(p?'/'+p:''));
export const bAr=()=>{const f=$('#fit');return f&&f.clientWidth?f.clientHeight/f.clientWidth:1};
export const bPt=e=>{const f=$('#fit');if(!f)return{x:0,y:0};const r=f.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))}};
export function bDetach(){B.offs.forEach(f=>{try{f()}catch(e){}});B.offs=[];B.sid=null;B.strokes={};B.tokens={};B.cur=null;B.mine=[];B.drag=null;fogReset()}
export function bAttach(sid){bDetach();if(!VT.fb||!R||!sid){bMount();return}B.sid=sid;
  const on=(ref,ev,fn)=>{ref.on(ev,fn);B.offs.push(()=>ref.off(ev,fn))};
  const parse=v=>({c:v.c||'#fff',w:v.w||4,pts:String(v.p||'').split(',').filter(Boolean).map(n=>n/10000)});
  const st=bRef('strokes');
  ['child_added','child_changed'].forEach(ev=>on(st,ev,s=>{if(B.cur&&B.cur.id===s.key)return;B.strokes[s.key]=parse(s.val()||{});bDrawSoon()}));
  on(st,'child_removed',s=>{delete B.strokes[s.key];bDrawSoon()});
  const tk=bRef('tokens');
  ['child_added','child_changed'].forEach(ev=>on(tk,ev,s=>{if(B.drag&&B.drag.id===s.key)return;B.tokens[s.key]=s.val();bTok(s.key)}));
  on(tk,'child_removed',s=>{delete B.tokens[s.key];bTok(s.key)});
  on(bRef('ts'),'value',s=>{if(typeof s.val()==='number'){B.ts=s.val();bTokAll()}});
  fogAttach(on);
  bMount()}
let raf=0;
const bDrawSoon=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;bDraw()})};
function bFit(){const st=$('#stage'),f=$('#fit'),im=f&&f.querySelector('img');if(!st||!f||!im||!im.naturalWidth)return;
  const k=Math.min(st.clientWidth/im.naturalWidth,st.clientHeight/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k;
  f.style.width=w+'px';f.style.height=h+'px';
  const cv=$('#bcv');if(cv){const d=Math.min(2,window.devicePixelRatio||1)*1.5;cv.width=Math.max(2,Math.round(w*d));cv.height=Math.max(2,Math.round(h*d))}fogResize(w,h);bBw();bDraw()}
export function bDraw(){const cv=$('#bcv');if(!cv)return;const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);g.lineCap='round';g.lineJoin='round';
  Object.values(B.strokes).forEach(s=>{const p=s.pts;if(p.length<2)return;g.strokeStyle=s.c;g.lineWidth=Math.max(1,s.w/1000*cv.width);g.beginPath();g.moveTo(p[0]*cv.width,p[1]*cv.height);if(p.length===2)g.lineTo(p[0]*cv.width+.1,p[1]*cv.height);for(let i=2;i<p.length;i+=2)g.lineTo(p[i]*cv.width,p[i+1]*cv.height);g.stroke()})}
export function bMount(){const im=$('#fit img');if(im&&!(im.complete&&im.naturalWidth))im.onload=bFit;bFit();bTokAll();bDraw();
  const st=$('#stage');if(B.ro)B.ro.disconnect();if(st&&'ResizeObserver' in window){B.ro=B.ro||new ResizeObserver(()=>bFit());B.ro.observe(st)}
  const t=$('#btb');if(t)delete t.dataset.sig;bTools()}
