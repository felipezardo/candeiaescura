/**
 * Estado das fichas (persistido em localStorage) e fábricas de personagem/círculo.
 */

export const S={chars:[],cur:null,circ:null};
try{Object.assign(S,JSON.parse(localStorage.getItem('co-ficha')||'{}'))}catch(e){}
export const save=()=>{try{localStorage.setItem('co-ficha',JSON.stringify(S))}catch(e){}};
export const mk=()=>({id:Date.now().toString(36),name:'',pron:'',circle:'',style:'',trig:'',quest:'',role:'',spec:'',dr:{Vigor:{cur:3,max:3,r:[0,0,0]},Astúcia:{cur:3,max:3,r:[0,0,0]},Intuição:{cur:3,max:3,r:[0,0,0]}},ac:{},gold:{},mk:{c:0,m:0,s:0},sc:['','',''],scx:[false,false,false],rel:Array(8).fill(''),eq:[],eqc:'',notes:'',ab:{},ks:[]});
const mkC=()=>({name:'',mem:'',tone:'',hq:'',il:0,gd:3,ab:{},rs:{Curar:{cur:0,max:0},Renovar:{cur:0,max:0},Treinar:{cur:0,max:0}},gear:Array(6).fill('')});
S.circ=S.circ||mkC();
export const C=()=>S.chars.find(x=>x.id===S.cur);
export const gp=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
export const sp=(o,p,v)=>{const k=p.split('.');let t=o;for(let i=0;i<k.length-1;i++)t=t[k[i]]==null?(t[k[i]]={}):t[k[i]];t[k[k.length-1]]=v};
