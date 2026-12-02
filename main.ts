import{mkdirSync,readdirSync,readFileSync,writeFileSync}from"node:fs";
const I=process.env.MAKEFUN_INPUT_DIR??"/input",O=process.env.MAKEFUN_OUTPUT_DIR??"/output";
const D={e:"#DIV/0!"},V={e:"#VALUE!"},R={e:"#REF!"},N={e:"#NAME?"},A={e:"#N/A"},U={e:"#NUM!"},C={e:"#CIRC!"};
const isE=v=>v&&v.e!==void 0;
const TK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const rc=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(s){
let T=[],g,j=0;TK.lastIndex=0;
while(TK.lastIndex<s.length&&(g=TK.exec(s)))T.push(g);
const op=v=>T[j]?.[5]===v;
const bin=(nx,os)=>()=>{let a=nx();while(T[j]&&os.includes(T[j][5]))a=['b',T[j++][5],a,nx()];return a};
const prim=()=>{const t=T[j++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q=p]=t[3].replace(/\$/g,'').split(':').map(rc);return p===q?['r',p[0],p[1]]:['g',Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]}
if(t[4]){const w=t[4].toUpperCase();if(op('(')){const a=[];for(j++;!op(')');op(',')&&j++)a.push(cmp());j++;return['f',w,a]}return['l',{TRUE:true,FALSE:false}[w]??N]}
const e=cmp();j++;return e};
const un=()=>op('-')||op('+')?['n',T[j++][5],un()]:prim();
const pct=()=>{let a=un();for(;op('%');j++)a=['p',a];return a};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp()}
function workbook(txt){
const G=[],L=[];
for(const line of txt.split('\n')){
if(!line)continue;
const t=line.indexOf('\t'),ref=line.slice(0,t),s=line.slice(t+1),[c,r]=rc(ref),x={};
if(s[0]==='='){x.ast=parse(s.slice(1));L.push([ref,c,r])}
else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d*\.?\d+$/.test(s)?+s:s;
G[r*32+c]=x}
const Q=G.filter(x=>x&&x.ast);const dp=new Map();
for(const f of Q){const S=new Set();const wk=n=>{if(!Array.isArray(n))return;const k=n[0];if(k==='r'||k==='g'){const x=n[1],y=n[2],z=n[3]??n[1],w=n[4]??n[2];for(let r=y;r<=w;r++)for(let col=x;col<=z;col++){const g=G[r*32+col];if(g&&g.ast)S.add(g)}return}for(const x of n)wk(x)};wk(f.ast);dp.set(f,[...S])}
const cy=new Set();
for(const f of Q){const seen=new Set([f]),st=[...dp.get(f)];while(st.length){const x=st.pop();if(x===f){cy.add(f);break}if(!seen.has(x)){seen.add(x);st.push(...dp.get(x))}}}
const get=(c,r)=>{const x=G[r*32+c];if(!x)return null;if(!x.ast)return x.v;if(cy.has(x))return C;if(x.v===undefined)x.v=ev(x.ast)??0;return x.v};
const fn=x=>isFinite(x)?x:U;
const NP=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toN=v=>{if(typeof v==='number')return v;if(v===null)return 0;if(isE(v))return v;if(typeof v==='boolean')return v?1:0;const g=NP.exec(v);if(!g)return V;return g[2]==='%'?+g[1]/100:+g[1]};
const toT=v=>{if(typeof v==='string')return v;if(v===null)return'';
if(isE(v))return v;if(typeof v==='boolean')return v?'TRUE':'FALSE';return''+(+v.toPrecision(15))};
const toB=v=>{if(typeof v==='boolean')return v;if(isE(v))return v;if(v===null)return false;
if(typeof v==='number')return v!==0;return{TRUE:true,FALSE:false}[v.toUpperCase()]??V};
const rk=v=>typeof v==='number'?0
:typeof v==='string'?1:2;
const ord=(a,b)=>{if(a===null)a=[0,'',false][rk(b)];if(b===null)b=[0,'',false][rk(a)];const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){const p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0}return a<b?-1:a>b?1:0};
const rect=n=>n[0]==='g'?[n[1],n[2],n[3],n[4]]
:n[0]==='r'?[n[1],n[2],n[1],n[2]]:null;
const cells=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const tab=n=>{const q=rect(n);return q?{v:cells(q),w:q[2]-q[0]+1,h:q[3]-q[1]+1}:null};
const nums=a=>{const o=[];for(const n of a){const q=rect(n);if(q){for(const v of cells(q)){if(isE(v))return v;if(typeof v==='number')o.push(v)}}else{const v=toN(ev(n));if(isE(v))return v;o.push(v)}}return o};
const look=(v,l,t)=>{let g=-1;const r=rk(v);for(let k=0;k<l.length;k++){const x=l[k];if(x===null||isE(x)||rk(x)!==r)continue;const o=ord(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)g=k;else break}return g};
const num=x=>{const u=toN(ev(x));return isE(u)?u:Math.trunc(u)};
const side=(a,l)=>{const u=toT(ev(a[0]));if(isE(u))return u;const m=a.length===2?num(a[1]):1;if(isE(m))return m;if(m<0)return V;return l?u.slice(0,m):m===0?'':u.slice(-m)};
const part=(a,k)=>{let m=toN(ev(a[0]));if(isE(m))return m;m|=0;if(m<61||m>2958465)return U;const e=new Date((m-25569)*86400000);return[e.getUTCFullYear(),e.getUTCMonth()+1,e.getUTCDate()][k]};
const F={SUM:a=>{const x=nums(a);return isE(x)?x:fn(x.reduce((s,v)=>s+v,0))},
AVERAGE:a=>{const x=nums(a);if(isE(x))return x;return x.length?fn(x.reduce((s,v)=>s+v,0)/x.length):D},
MIN:a=>{const z=nums(a);return isE(z)?z:z.length?Math.min(...z):0},
MAX:a=>{const z=nums(a);return isE(z)?z:z.length?Math.max(...z):0},
COUNT:a=>{let n=0;for(const x of a){const q=rect(x);if(q){for(const v of cells(q))if(typeof v==='number')n++}else{const v=ev(x);if(v!==null&&!isE(toN(v)))n++}}return n},
IF:a=>{const d=toB(ev(a[0]));if(isE(d))return d;return d?ev(a[1]):a.length===3?ev(a[2]):false},
VLOOKUP:a=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return A;const t=tab(a[1]);if(!t)return V;
const c=num(a[2]);if(isE(c))return c;const ap=a.length===4?toB(ev(a[3])):true;if(isE(ap))return ap;if(c<1)return V;if(c>t.w)return R;const k=look(v,t.v.filter((_,i)=>i%t.w===0),ap?1:0);if(k<0)return A;return t.v[k*t.w+c-1]},
INDEX:a=>{const t=tab(a[0]);if(!t)return V;let r=num(a[1]);if(isE(r))return r;let c=1;
if(a.length===3){c=num(a[2]);if(isE(c))return c}else if(t.h===1&&t.w>1){c=r;r=1}if(r<1||c<1)return V;if(r>t.h||c>t.w)return R;return t.v[(r-1)*t.w+c-1]},
MATCH:a=>{const v=ev(a[0]);if(isE(v))return v;if(v===null)return A;const t=tab(a[1]);if(!t)return V;let m=1;if(a.length===3){m=num(a[2]);if(isE(m))return m;m=Math.sign(m)}if(t.h!==1&&t.w!==1)return A;const vals=t.v;const k=look(v,vals,m);return k<0?A:k+1},
CONCAT:a=>{let s='';for(const x of a){const q=rect(x);for(const v of q?cells(q):[ev(x)]){const t=toT(v);if(isE(t))return t;s+=t}}return s},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{const u=toT(ev(a[0]));return isE(u)?u:u.length},
DATE:a=>{const y=num(a[0]),m=num(a[1]),d=num(a[2]);if(isE(y))return y;if(isE(m))return m;if(isE(d))return d;
if(y<1900||y>9999)return U;const s=Date.UTC(y,m-1,d)/86400000+25569;return s<61||s>2958465?U:s},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function ev(e){
if(!e)return V;
const k=e[0];
if(k==='l')return e[1];
if(k==='r')return get(e[1],e[2]);
if(k==='g')return V;
if(k==='f'){const h=F[e[1]];return h===undefined?N:h(e[2])}
if(k==='n'){const u=ev(e[2]);if(e[1]==='+')return u;const y=toN(u);return isE(y)?y:-y}
if(k==='p'){const y=toN(ev(e[1]));return isE(y)?y:y/100}
const r=bin(e[1],ev(e[2]),ev(e[3]));return r}
function bin(o,x,y){
if(o==='&'){const s=toT(x);if(isE(s))return s;const t=toT(y);return isE(t)?t:s+t}
if(o==='='||o==='<>'||o==='<'||o==='>'||o==='<='||o==='>='){if(isE(x))return x;if(isE(y))return y;const c=ord(x,y);return o==='='?c===0:o==='<>'?c!==0:o==='<'?c<0:o==='>'?c>0:o==='<='?c<=0:c>=0}
const u=toN(x);if(isE(u))return u;const w=toN(y);if(isE(w))return w;
if(o==='^'){if(u===0&&w===0)return U;if(u===0&&w<0)return D;const p=Math.pow(u,w);return Number.isNaN(p)?U:fn(p)}
if(o==='/')return w===0?D:fn(u/w);
return fn(o==='+'?u+w:o==='-'?u-w:u*w)}
const fmt=u=>isE(u)?u.e:typeof u==='boolean'?(u?'TRUE':'FALSE'):typeof u==='string'?JSON.stringify(u):u===null?'0':''+u;
return L.map(([ref,c,r])=>`${ref}\t${fmt(get(c,r))}\n`).join('')}
for(const d of readdirSync(I)){mkdirSync(O+'/'+d,{recursive:true});writeFileSync(O+'/'+d+'/values.txt',workbook(readFileSync(I+'/'+d+'/workbook.txt','utf8')))}
