// The main figures as plain sentences. Some readers drop tables, buttons or anything a script draws, and these survive all three.
import {CFG} from '../public/cfg.js';
import {plots} from '../public/read.js';
import {limit,usd} from '../public/sources.js';
import {json,rpc} from './_lib.js';
import {gaps} from './_gaps.js';
import {vaults} from './_vaults.js';
export const price=v=>'$'+v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),cash=v=>v<1000000000n?price(Number(v)/1e6):'$'+(Number(v)/1e6).toLocaleString('en-US',{notation:'compact',maximumFractionDigits:1}),pc=(v,d=2)=>(v*100).toFixed(d)+'%';
export const fees=x=>`${x.fee?`${+(x.fee*100).toFixed(1)}% of the interest`:'No performance fee'}${x.yearly?`, plus ${+(x.yearly*100).toFixed(2)}% a year`:''}`;
// Written so that it holds on any day: the range covers one weekend, not the weekdays before it.
export const open=r=>r.band?`Over a weekend, ${r.sym} usually stays within ${(r.band*100).toFixed(1)}% of its last price. From ${price(r.price)}, that is ${price(r.price/(1+r.band))} to ${price(r.price*(1+r.band))}. Its biggest fall over ${r.n} past weekends was ${Math.abs(Math.min(0,r.worst)*100).toFixed(1)}%.`:`${r.sym} has only ${r.n} weekends on record, too few for a range.`;
export const supplied=(l,t)=>`At ${t}, lenders had supplied ${cash(l.reduce((a,m)=>a+m.supply,0n))} to ${l.length} plots, and ${cash(l.reduce((a,m)=>a+m.borrow,0n))} of it was out on loan.`;
export const returns=v=>{const a=v.filter(x=>x.apy!==null).map(x=>`${x.name} ${pc(x.apy)}`);return a.length?`Returns over the last 30 days, as a yearly rate after fees: ${a.join(', ')}.`:''};
// Vaults and weekend figures are extras: if one is slow or fails, the page goes out without it.
const extra=(p,ms)=>Promise.race([p.catch(e=>{console.error('extra:',e.message);return null}),new Promise(r=>setTimeout(r,ms,null))]);
export async function all(){const[l,v,g]=await Promise.all([plots(CFG,json,rpc),extra(vaults(),4000),extra(gaps(),6000)]);return Object.assign(l,{vaults:v,gaps:g})}
export const text=(l,t)=>`Tilth, figures as text
Read from Robinhood Chain and Morpho at ${t}. This page is made on the server and needs no scripts.

WHAT TILTH IS
An independent website for lending USDG, or borrowing it against stock tokens, through Morpho on Robinhood Chain. It has no lending contracts of its own, pays no incentives and charges no fee. It does not offer shorting or insurance against price gaps. Its own code has not been audited. Loans stop at 85% of a plot's limit.

PLOTS
${supplied(l,t)}
${[...l].sort((a,b)=>b.supply>a.supply?1:-1).map(m=>`${m.sym}, limit ${limit(m)}: ${usd(m.supply)} supplied, ${usd(m.free)} available, ${pc(m.util,0)} on loan, lenders earn ${pc(m.pays)} a year.`).join('\n')}

VAULTS (EARN)
${l.vaults?.length?l.vaults.map(x=>`${x.name}: ${x.apy===null?'return not available':`${pc(x.apy)} a year over the last 30 days`}, ${cash(x.total)} deposited, ${x.free===null?'withdrawable amount not available':`${cash(x.free)} can be withdrawn now${x.free*20n<x.total?', which is very little, so a withdrawal may have to wait':''}`}. Fees: ${fees(x).toLowerCase()}.${x.made===null?'':` $10,000 put in 30 days ago is now ${price(x.made)}.`}`).join('\n'):'Not available right now.'}

WEEKEND RANGES
${l.gaps?.rows?.length?`Each range covers one weekend, from the last feed price to Monday's open. It should hold about 95 weekends in 100, if future ones resemble the past. Moves on weekdays are not included.\n${l.gaps.rows.map(r=>`${open(r)}${r.trading?` Trading on chain at ${price(r.trading)}.`:''}`).join('\n')}`:'Not available right now.'}

PAGES
https://www.tilthmarket.xyz/ (markets, guide)
https://www.tilthmarket.xyz/earn
https://www.tilthmarket.xyz/weekend
https://www.tilthmarket.xyz/security
`;
