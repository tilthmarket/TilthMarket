// Earn at its own address: the app with the vaults already in it, and a title and preview of its own.
import {page,shell} from './_lib.js';
import {fill as home,fund} from './home.js';
import {all} from './_words.js';
const T='Earn | Tilth',D='Deposit USDG in a vault on Robinhood Chain. See what each one returned, and how much can be withdrawn now.';
export const own=h=>h.replace(/<title>[^<]*/,'<title>'+T).replace(/(name="description" content=")[^"]*/,'$1'+D).replace(/(og:title" content=")[^"]*/,'$1'+T).replace(/(og:description" content=")[^"]*/,'$1'+D).replace(/(rel="canonical" href="|og:url" content=")([^"]*)\/"/g,'$1$2/earn"').replace('id="v-home"','id="v-home" hidden').replace('id="v-earn" hidden','id="v-earn"');
export const fill=(h,l,at)=>{const o=home(h,l,at);return l.vaults?.length?o.replace('id="vaults"></div>',()=>`id="vaults">${fund(l.vaults)}</div>`):o};
export default page(shell(new URL('../shell/index.html',import.meta.url)).then(own),fill,null,all);
