// The USDG vaults Morpho lists, read on the server. Same checks as public/earn.js: made by Morpho's factory, holding USDG.
import {CFG} from '../public/cfg.js';
import * as C from '../public/chain.js';
import {json,rpc} from './_lib.js';
const sel=s=>C.keccak(s).slice(0,10),UNIT=10n**24n,CALLS={real:sel('isVaultV2(address)'),asset:sel('asset()'),total:sel('totalAssets()'),value:sel('convertToAssets(uint256)')+C.word(UNIT)};
export async function vaults(){const v=(await json(`/v0/vaults-v2?chain_ids=${CFG.chainId}&limit=100`)).data.filter(x=>x.asset_address?.toLowerCase()===CFG.usdg.toLowerCase());if(!v.length)return[];
 const r=C.unmulti(await rpc('eth_call',[{to:CFG.multicall,data:C.multicall(v.flatMap(({vault_address:a})=>[{to:CFG.vaults,data:CALLS.real+C.word(a)},{to:a,data:CALLS.asset},{to:a,data:CALLS.total},{to:a,data:CALLS.value}]))},'latest']));
 const l=v.map((x,i)=>({x,c:r.slice(i*4,i*4+4)})).filter(({c})=>c.every(y=>y.ok)&&BigInt(c[0].data)===1n&&BigInt(c[1].data)===BigInt(CFG.usdg));
 return(await Promise.all(l.map(async({x,c})=>{const k=`vaults-v2/${CFG.chainId}:${x.vault_address}/`,get=p=>json(p).then(j=>j.data).catch(()=>null),[s,y,h]=await Promise.all([get(`/v1/${k}state`),get(`/v1/${k}apy-averages?lookback=thirty_days`),get(`/v0/${k}state/history?lookback=thirty_days`)]),a=(h||[]).filter(p=>p.timestamp>0&&Number(p.share_price_ray)>0).sort((p,q)=>p.timestamp-q.timestamp)[0];
  return{name:x.name,fee:Number(x.performance_fee_wad||0)/1e18,yearly:Number(x.management_fee_wad||0)*31536000/1e18,total:BigInt(c[2].data),free:s?BigInt(s.withdrawable_assets):null,apy:y?.apy??null,since:a?.timestamp??null,made:a?10000*Number(BigInt(c[3].data))/1e12/(Number(a.share_price_ray)/1e27):null}}))).sort((a,b)=>b.total>a.total?1:-1)}
