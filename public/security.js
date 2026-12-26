// The page arrives with recent figures; this replaces them with live ones.
import {CFG} from './cfg.js';
import {plots} from './read.js';
import {table,asof,peg} from './sources.js';
const $=i=>document.getElementById(i),json=async p=>{const r=await fetch(CFG.api+p);if(!r.ok)throw Error(r.status);return r.json()};
const rpc=async(method,params)=>{for(const u of CFG.rpc)try{const r=await fetch(u,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(12000)}),j=await r.json();if(j.result)return j.result}catch{}throw Error('no answer')};
plots(CFG,json,rpc,{feeds:true}).then(l=>{if(!l.length)throw Error('empty');$('src').innerHTML=table(l);$('asof').textContent=asof(new Date());$('usdg').textContent=peg(l)}).catch(()=>{if(!$('asof').textContent)$('src').innerHTML='<tbody><tr><td>The price sources could not be read right now. Reload the page to try again.</td></tr></tbody>'});
