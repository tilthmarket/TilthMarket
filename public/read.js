// Reads every listed plot in a few calls. Shared by the security page and by api/home.js.
import * as C from './chain.js';
const same=(a,b)=>a?.toLowerCase()===b?.toLowerCase(),ZERO=/^0x0*$/,sel=s=>C.keccak(s+'()').slice(0,10);
export async function plots(cfg,getJson,rpc,{feeds=false}={}){
 const many=async c=>c.length?C.unmulti(await rpc('eth_call',[{to:cfg.multicall,data:C.multicall(c)},'latest'])):[];
 let cur='',all=[];for(let i=0;i<10;i++){const j=await getJson(`/v0/blue/markets?chain_id=${cfg.chainId}&listed=true&limit=100${cur?'&cursor='+encodeURIComponent(cur):''}`);all.push(...j.data);cur=j.cursor;if(!cur)break}
 const ok=all.map(x=>({id:x.market_id,loan:x.loan_token,collateral:x.collateral_token,oracle:x.oracle_address,irm:x.irm_address,lltv:BigInt(x.lltv_wad)})).filter(m=>same(m.loan,cfg.usdg)&&same(m.irm,cfg.irm)&&same(C.marketId(m),m.id));
 const a=await many(ok.flatMap(m=>[...['symbol','name','uiMultiplier'].map(k=>({to:m.collateral,data:C.SEL[k]})),{to:cfg.morpho,data:C.call('market',m.id)}])),now=BigInt(Math.floor(Date.now()/1000));
 const l=ok.map((m,i)=>{const[s,n,u,k]=a.slice(i*4,i*4+4);return{...m,sym:C.text(s.data),name:C.text(n.data).replace(/\s*•\s*Robinhood Token$/,''),stock:u.ok&&s.ok&&k.ok,raw:k.data}}).filter(m=>m.stock);
 const r=await many(l.map(m=>({to:cfg.irm,data:C.SEL.rate+C.params(m).map(C.word).join('')+m.raw.slice(2)})));
 l.forEach((m,i)=>{const[s,ss,b,bs,last,fee]=C.words(m.raw),rate=r[i].ok?BigInt(r[i].data):0n,st=C.accrue({supply:s,supplyShares:ss,borrow:b,borrowShares:bs,last,fee},rate,now);m.supply=st.supply;m.borrow=st.borrow;m.free=st.supply-st.borrow;m.util=st.supply?Number(st.borrow)/Number(st.supply):0;m.pays=C.apy(rate)*m.util*(1-Number(fee)/1e18)});
 if(feeds){const f=await many(l.flatMap(m=>['BASE_FEED_1','BASE_FEED_2','QUOTE_FEED_1'].map(k=>({to:m.oracle,data:sel(k)})))),addr=x=>x.ok&&x.data.length===66&&!ZERO.test(x.data)?'0x'+x.data.slice(-40):null;
  l.forEach((m,i)=>{const[x,y,q]=f.slice(i*3,i*3+3);m.known=x.ok&&q.ok;m.quote=addr(q);m.feeds=[addr(x),addr(y)].filter(Boolean).map(address=>({address}))});
  const flat=l.flatMap(m=>m.feeds),d=await many(flat.flatMap(x=>['description','latestRoundData'].map(k=>({to:x.address,data:sel(k)}))));
  flat.forEach((x,i)=>{const[n,t]=d.slice(i*2,i*2+2);x.name=n.ok?C.text(n.data):'';x.updated=t.ok?Number(C.words(t.data)[3]):0})}
 return l}
