// Dependency-free ABI, hashing and Morpho maths. All amounts are BigInt.
const M64=(1n<<64n)-1n,RC=[],ROT=[],PI=[];
{let r=1n;for(let i=0;i<24;i++){let c=0n;for(let j=0;j<7;j++){if(r&1n)c|=1n<<((1n<<BigInt(j))-1n);r=r&0x80n?((r<<1n)^0x171n):r<<1n}RC.push(c)}
 let x=1,y=0;for(let t=0;t<24;t++){ROT.push(BigInt(((t+1)*(t+2)/2)%64));[x,y]=[y,(2*x+3*y)%5];PI.push(x+5*y)}}
const rl=(v,n)=>n?((v<<n)|(v>>(64n-n)))&M64:v;
function f(a){for(let k=0;k<24;k++){const c=[0,1,2,3,4].map(x=>a[x]^a[x+5]^a[x+10]^a[x+15]^a[x+20]);for(let x=0;x<5;x++){const d=c[(x+4)%5]^rl(c[(x+1)%5],1n);for(let y=0;y<25;y+=5)a[x+y]^=d}
 let t=a[1];for(let i=0;i<24;i++){const j=PI[i],b=a[j];a[j]=rl(t,ROT[i]);t=b}
 for(let y=0;y<25;y+=5){const b=a.slice(y,y+5);for(let x=0;x<5;x++)a[y+x]=b[x]^((~b[(x+1)%5]&M64)&b[(x+2)%5])}a[0]^=RC[k]}}
export const hexToBytes=h=>Uint8Array.from((h.replace(/^0x/,'').match(/../g)||[]).map(x=>parseInt(x,16)));
export function keccak(input){const m=typeof input==='string'?new TextEncoder().encode(input):input,n=(Math.floor(m.length/136)+1)*136,p=new Uint8Array(n);p.set(m);p[m.length]^=1;p[n-1]^=0x80;const a=Array(25).fill(0n);
 for(let o=0;o<n;o+=136){for(let i=0;i<17;i++){let v=0n;for(let j=7;j>=0;j--)v=(v<<8n)|BigInt(p[o+i*8+j]);a[i]^=v}f(a)}
 let s='0x';for(let i=0;i<4;i++)for(let j=0n;j<8n;j++)s+=Number((a[i]>>(8n*j))&255n).toString(16).padStart(2,'0');return s}
export const word=v=>{const b=typeof v==='string'?BigInt(v):BigInt(v);if(b<0n||b>>256n)throw Error('value out of range');return b.toString(16).padStart(64,'0')};
const P='(address,address,address,address,uint256)',ST='(uint128,uint128,uint128,uint128,uint128,uint128)';
export const SIG={supply:`supply(${P},uint256,uint256,address,bytes)`,withdraw:`withdraw(${P},uint256,uint256,address,address)`,borrow:`borrow(${P},uint256,uint256,address,address)`,repay:`repay(${P},uint256,uint256,address,bytes)`,supplyCollateral:`supplyCollateral(${P},uint256,address,bytes)`,withdrawCollateral:`withdrawCollateral(${P},uint256,address,address)`,market:'market(bytes32)',position:'position(bytes32,address)',rate:`borrowRateView(${P},${ST})`,price:'price()',symbol:'symbol()',name:'name()',decimals:'decimals()',balanceOf:'balanceOf(address)',allowance:'allowance(address,address)',approve:'approve(address,uint256)',uiMultiplier:'uiMultiplier()',aggregate3:'aggregate3((address,bool,bytes)[])'};
export const SEL=Object.fromEntries(Object.entries(SIG).map(([k,s])=>[k,keccak(s).slice(0,10)]));
export const call=(name,...w)=>SEL[name]+w.map(word).join('');
export const params=m=>[m.loan,m.collateral,m.oracle,m.irm,m.lltv];
export const marketId=m=>keccak(hexToBytes(params(m).map(word).join('')));
export const encode={
 supply:(m,assets,who)=>call('supply',...params(m),assets,0n,who,0x120n,0n),
 withdraw:(m,assets,shares,who)=>call('withdraw',...params(m),assets,shares,who,who),
 borrow:(m,assets,who)=>call('borrow',...params(m),assets,0n,who,who),
 repay:(m,assets,shares,who)=>call('repay',...params(m),assets,shares,who,0x120n,0n),
 supplyCollateral:(m,assets,who)=>call('supplyCollateral',...params(m),assets,who,0x100n,0n),
 withdrawCollateral:(m,assets,who)=>call('withdrawCollateral',...params(m),assets,who,who)};
export function multicall(calls){let tail='',off=calls.length*32,heads='';for(const c of calls){const d=c.data.slice(2),pad=d.padEnd(Math.ceil(d.length/64)*64,'0'),e=word(c.to)+word(1n)+word(0x60n)+word(d.length/2)+pad;heads+=word(off);off+=e.length/2;tail+=e}return SEL.aggregate3+word(0x20n)+word(calls.length)+heads+tail}
export function unmulti(hex){const h=hex.slice(2),n=o=>Number(BigInt('0x'+h.slice(o*2,o*2+64))),base=n(0)+32,len=n(base-32);return Array.from({length:len},(_,i)=>{const o=base+n(base+i*32),ok=n(o)===1,b=o+n(o+32),l=n(b);return{ok:ok&&l>0,data:'0x'+h.slice((b+32)*2,(b+32+l)*2)}})}
export const words=h=>(h.slice(2).match(/.{64}/g)||[]).map(x=>BigInt('0x'+x));
export function text(h){try{const b=hexToBytes(h);if(b.length===32)return new TextDecoder().decode(b).replace(/\0+$/,'');const l=Number(words(h)[1]);return new TextDecoder().decode(b.slice(64,64+l))}catch{return''}}
export const WAD=10n**18n,ORACLE=10n**36n,YEAR=31536000n,VS=1000000n;
const up=(a,b)=>(a+b-1n)/b;
export const toDown=(s,A,S)=>s*(A+1n)/(S+VS),toUp=(s,A,S)=>up(s*(A+1n),S+VS);
// Same third-order Taylor accrual Morpho uses; the fee portion is credited as shares.
export function accrue(st,rate,now){const dt=now>st.last?now-st.last:0n;if(!dt||!st.borrow)return{...st};const x=rate*dt,x2=x*x/(2n*WAD),i=st.borrow*(x+x2+x2*x/(3n*WAD))/WAD,supply=st.supply+i,fee=i*st.fee/WAD;return{...st,supply,borrow:st.borrow+i,supplyShares:st.supplyShares+(fee?fee*(st.supplyShares+VS)/(supply-fee+1n):0n)}}
export const apy=rate=>Math.expm1(Number(rate*YEAR)/1e18);
export const maxDebt=(coll,price,lltv)=>coll*price/ORACLE*lltv/WAD;
export const needed=(debt,price,lltv)=>price&&debt?up(up(debt*WAD,lltv)*ORACLE,price):0n;
export function parse(s,d){s=String(s).trim();if(!/^\d*\.?\d*$/.test(s)||!/\d/.test(s))throw Error('Enter a valid number');const[a,b='']=s.split('.');if(b.length>d)throw Error(`Use at most ${d} decimals`);return BigInt((a||'0')+b.padEnd(d,'0'))}
export function fmt(v,d,p=4){const n=v<0n;if(n)v=-v;const s=v.toString().padStart(d+1,'0'),i=s.slice(0,s.length-d),fr=s.slice(s.length-d).slice(0,p).replace(/0+$/,'');const o=i.replace(/\B(?=(\d{3})+$)/g,',')+(fr?'.'+fr:'');return(n?'-':'')+(v&&!/[1-9]/.test(o)?'<0.'+'0'.repeat(p-1)+'1':o)}
export const plain=(v,d)=>{const s=v.toString().padStart(d+1,'0');return d?(s.slice(0,-d)+'.'+s.slice(-d)).replace(/\.?0+$/,''):s};
