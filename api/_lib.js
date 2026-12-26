// Shared by the pages that carry chain figures in their HTML. The underscore keeps Vercel from serving this file.
import {readFile} from 'node:fs/promises';
import {CFG} from '../public/cfg.js';
import {plots} from '../public/read.js';
const RPC=[CFG.walletRpc,'https://robinhood-rpc.publicnode.com'];
export const json=async p=>{const r=await fetch('https://api.morpho.org'+p,{signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error('list '+r.status);return r.json()};
export const rpc=async(method,params)=>{for(const u of RPC)try{const r=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(4000)}),j=await r.json();if(j.result)return j.result}catch{}throw Error('no answer')};
// If the chain does not answer, the page goes out as it is and fills in by itself in the browser.
export const page=(shell,fill,opts,read=()=>plots(CFG,json,rpc,opts))=>async(q,s)=>{const html=await shell;let out=html,keep=20;try{const l=await read();if(l.length||l.rows?.length){out=fill(html,l);keep=120}}catch(e){console.error('figures:',e.message)}
 s.setHeader('content-type','text/html; charset=utf-8');s.setHeader('cache-control',`public, max-age=0, s-maxage=${keep}, stale-while-revalidate=${keep===120?3600:20}`);s.statusCode=200;s.end(out)};
export const shell=url=>readFile(url,'utf8');
