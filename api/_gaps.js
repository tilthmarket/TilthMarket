// How far each stock has moved over past weekends, from the price feeds' own history, and where it trades now on Uniswap.
import {CFG} from '../public/cfg.js';
import * as C from '../public/chain.js';
import {plots} from '../public/read.js';
import {json,rpc} from './_lib.js';
const sel=s=>C.keccak(s).slice(0,10),LATEST=sel('latestRoundData()'),ROUND=sel('getRoundData(uint80)'),POOL=sel('getPool(address,address,uint24)'),SLOT=sel('slot0()'),H=3600,D=24*H,MASK=(1n<<64n)-1n;
const many=async c=>{const p=[];for(let i=0;i<c.length;i+=150)p.push(rpc('eth_call',[{to:CFG.multicall,data:C.multicall(c.slice(i,i+150))},'latest']).then(C.unmulti));return(await Promise.all(p)).flat()};
// Saturdays at noon UTC, when every feed rests. The move is measured to Monday 15:00 UTC, just after the opening bell.
export const weekends=(from,now)=>{const o=[];for(let t=Math.floor(from/D)*D+12*H;t+51*H<now;t+=D)if(new Date(t*1000).getUTCDay()===6&&t>from)o.push(t);return o};
export function range(m){const n=m.length;if(n<8)return null;const s=[...m].map(Math.abs).sort((a,b)=>a-b),rms=Math.sqrt(m.reduce((a,x)=>a+Math.log1p(x)**2,0)/n);return{n,band:Math.expm1((1.96+2.5/n)*rms*Math.sqrt(1+1/n)),typical:s[n>>1],worst:Math.min(...m),best:Math.max(...m)}}
async function read(){const all=(await plots(CFG,json,rpc,{feeds:true})).filter(m=>m.feeds.length).sort((a,b)=>b.supply>a.supply?1:-1),l=all.filter((m,i)=>all.findIndex(x=>x.sym===m.sym)===i),now=Math.floor(Date.now()/1000),q=await many(l.flatMap(m=>[{to:m.feeds[0].address,data:LATEST},{to:m.feeds[0].address,data:C.SEL.decimals}])),jobs=[];
 l.forEach((m,i)=>{const w=C.words(q[i*2].data);m.dec=10**Number(BigInt(q[i*2+1].data));m.price=Number(w[1])/m.dec;m.updated=Number(w[3]);m.phase=w[0]>>64n;m.last=Number(w[0]&MASK)});
 const at=(m,k)=>({to:m.feeds[0].address,data:ROUND+C.word(m.phase<<64n|BigInt(k))}),first=await many(l.map(m=>at(m,1)));
 l.forEach((m,i)=>{if(!first[i].ok)return;for(const t of weekends(Number(C.words(first[i].data)[3]),now))for(const[end,x]of[[0,t],[1,t+51*H]])jobs.push({m,t,end,x,lo:1,hi:m.last})});
 // Every search halves its rounds at the same time, so the whole history takes a dozen calls.
 while(jobs.some(j=>j.lo<j.hi)){const a=jobs.filter(j=>j.lo<j.hi),r=await many(a.map(j=>(j.mid=j.lo+j.hi+1>>1,at(j.m,j.mid))));a.forEach((j,i)=>{const t=r[i].ok?Number(C.words(r[i].data)[3]):0;if(t&&t<=j.x)j.lo=j.mid;else j.hi=j.mid-1})}
 const v=await many(jobs.map(j=>at(j.m,j.lo)));jobs.forEach((j,i)=>j.p=v[i].ok?Number(C.words(v[i].data)[1]):0);
 const FEES=[500,3000,10000],pools=await many(l.flatMap(m=>FEES.map(f=>({to:CFG.uniswap,data:POOL+C.word(m.collateral)+C.word(CFG.usdg)+C.word(f)})))),ps=l.flatMap((m,i)=>FEES.map((f,k)=>({m,a:pools[i*3+k].ok?'0x'+pools[i*3+k].data.slice(-40):''})).filter(p=>/[1-9a-f]/i.test(p.a.slice(2)))),pr=await many(ps.flatMap(p=>[{to:CFG.usdg,data:C.call('balanceOf',p.a)},{to:p.a,data:SLOT}]));
 ps.forEach((p,i)=>{if(!pr[i*2].ok||!pr[i*2+1].ok)return;p.depth=Number(BigInt(pr[i*2].data))/1e6;const s=Number(C.words(pr[i*2+1].data)[0])/2**96;p.price=BigInt(CFG.usdg)<BigInt(p.m.collateral)?1e12/(s*s):s*s*1e12});
 const rows=l.map(m=>{const mv=[];for(const j of jobs)if(j.m===m&&!j.end&&j.p){const k=jobs.find(x=>x.m===m&&x.end&&x.t===j.t),d=k.p/j.p-1;if(k.lo!==j.lo&&Math.abs(d)<.5)mv.push(d)}
  const b=ps.filter(p=>p.m===m&&p.depth>=5000&&Number.isFinite(p.price)&&Math.abs(p.price/m.price-1)<.5).sort((x,y)=>y.depth-x.depth)[0];return{sym:m.sym,name:m.name,token:m.collateral,price:m.price,updated:m.updated,trading:b?.price??null,depth:b?.depth??null,pool:b?.a??null,...(range(mv)||{n:mv.length,band:null})}});
 return{at:now,rows}}
let hold=null,till=0;export function gaps(){if(Date.now()>till||!hold){till=Date.now()+600000;hold=read();hold.catch(()=>{till=0})}return hold}
