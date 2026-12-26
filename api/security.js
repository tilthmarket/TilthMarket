// The security page with its price-source table already in it.
import {page,shell} from './_lib.js';
import {table,asof,peg} from '../public/sources.js';
export const fill=(html,l,at=new Date())=>html.replace(/(id="src">)[^]*?(<\/table>)/,(_,a,b)=>a+table(l)+b).replace('id="asof"></p>',()=>`id="asof">${asof(at)}</p>`).replace('id="usdg"></p>',()=>`id="usdg">${peg(l)}</p>`);
export default page(shell(new URL('../shell/security.html',import.meta.url)),fill,{feeds:true});
