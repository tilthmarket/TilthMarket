// WalletConnect: a QR code on computers, a link into the wallet app on phones.
import {CFG} from './config.js';
const $=i=>document.getElementById(i),phone=/Android|iPhone|iPad/i.test(navigator.userAgent),APPS=[['MetaMask','https://metamask.app.link'],['Trust Wallet','https://link.trustwallet.com']];
let ready=null;
export const usable=!!CFG.walletConnect;
export function load(){return ready||=import('./wc.js').then(async m=>{const p=await m.make({projectId:CFG.walletConnect,optionalChains:[CFG.chainId,1],rpcMap:{[CFG.chainId]:location.origin+CFG.rpc[0],1:'https://ethereum-rpc.publicnode.com'},optionalMethods:['eth_sendTransaction','eth_accounts','eth_requestAccounts','wallet_switchEthereumChain','wallet_addEthereumChain'],optionalEvents:['accountsChanged','chainChanged'],metadata:{name:'Tilth',description:'Lend USDG or borrow it against stock tokens',url:location.origin,icons:[location.origin+'/icon.png']}});p.on('display_uri',u=>show(m,u));return p}).catch(e=>{ready=null;throw e})}
function show(m,uri){const e=encodeURIComponent(uri),{n,d}=m.qr(uri);
 $('wq').innerHTML=(phone?`<p>Choose your wallet app, then approve there and come back to this page.</p><div class="row">${APPS.map(([t,h])=>`<a class="b" data-app="${t}" href="${h}/wc?uri=${e}">${t}</a>`).join('')}<a class="b g" href="${uri}">Other wallet</a></div>`:`<svg viewBox="-3 -3 ${n+6} ${n+6}" role="img" aria-label="QR code to connect a wallet" shape-rendering="crispEdges"><path d="${d}"/></svg><p>Scan this with the wallet app on your phone, then approve there.</p>`)+'<button type="button" class="b g" id="wcp">Copy connection code</button>';$('wq').hidden=false;$('cmsg').textContent='';
 // The WalletConnect library reads this to bring the same app forward for each request.
 $('wq').onclick=async x=>{const a=APPS.find(a=>a[0]===x.target.dataset.app);if(a)try{localStorage.setItem('WALLETCONNECT_DEEPLINK_CHOICE',JSON.stringify({name:a[0],href:a[1]}))}catch{}if(x.target.id==='wcp')try{await navigator.clipboard.writeText(uri);x.target.textContent='Copied'}catch{x.target.textContent='Copying is blocked here'}}}
export const clear=()=>{$('wq').hidden=true;$('wq').innerHTML=''};
