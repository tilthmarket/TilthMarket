// Tilth's own token icons: one symbol per line of business, not company logos.
// Files you have permission to use can replace them through the map in config.js.
const T={
NVDA:['#b8f26b','#168a6b','<rect x="14" y="14" width="16" height="16" rx="3"/><path d="M18 9v5M26 9v5M18 30v5M26 30v5M9 18h5M9 26h5M30 18h5M30 26h5M19 22h6"/>'],
AAPL:['#dfe9f5','#7189b8','<rect x="14.5" y="8.5" width="15" height="27" rx="3.5"/><path d="M20 12.5h4M19.5 31h5"/>'],
TSLA:['#ff9a8b','#d1285f','<rect x="8.5" y="14" width="24" height="16" rx="3.5"/><path d="M35.5 19.5v5M22 16.5l-4.5 6h6l-4 5"/>'],
MSFT:['#8fdcff','#2463c4','<path d="M16 14l-7 8 7 8M28 14l7 8-7 8M24.5 11.5l-5 21"/>'],
GOOGL:['#ffe08a','#e07a35','<circle cx="20" cy="20" r="8.5"/><path d="M26.5 26.5l7 7M16.5 20h7"/>'],
AMZN:['#ffcf96','#b5632c','<path d="M10 16l12-6 12 6v13l-12 6-12-6zM10 16l12 6 12-6M22 22v13"/>'],
META:['#b9b4ff','#5a48c9','<path transform="translate(3)" d="M10 12h18a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H18l-6 5v-5h-2a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3zM14 19h.1M19 19h.1M24 19h.1"/>'],
SPCX:['#c8d4ff','#39458f','<path d="M22 8c5 4 6 10 5 17H17c-1-7 0-13 5-17zM17 20l-5 6v4l5-3M27 20l5 6v4l-5-3M20 30v5M24 30v4"/><circle cx="22" cy="17" r="2"/>'],
QQQ:['#86f0dd','#0f7f98','<path d="M10 33h24M13 33v-7M19 33v-12M25 33v-16M31 33V11"/>'],
SPY:['#f0f79a','#4f9a4a','<path d="M22 9a13 13 0 1 0 13 13H22z"/><path d="M27 7.5A12 12 0 0 1 36.5 17H27z"/>'],
USO:['#ffb27a','#6d2b4c','<path d="M22 8c6 8 9 12 9 17a9 9 0 0 1-18 0c0-5 3-9 9-17zM17.5 26a4.5 4.5 0 0 0 4.5 4"/>']};
const any=s=>[`hsl(${[...s].reduce((a,c)=>a*31+c.charCodeAt(0)>>>0,7)%360} 75% 80%)`,'#1a6b70','<path d="M22 35V20M22 24c-1-6-6-8-12-7 1 6 6 9 12 7zM22 20c1-6 6-8 12-7-1 6-6 9-12 7z"/>'];
let files={},n=0;
export function icon(s){const w=document.createElement('span');w.className='tk';w.setAttribute('aria-hidden','true');if(files[s]){const i=new Image;i.alt='';i.src=files[s];i.onerror=()=>w.replaceWith(draw(s));w.append(i);return w}w.replaceChildren(...draw(s).childNodes);return w}
function draw(s){const[a,b,p]=T[s]||any(s),i='tk'+ ++n,w=document.createElement('span');w.className='tk';w.innerHTML=`<svg viewBox="0 0 44 44"><defs><linearGradient id="${i}" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="44" height="44" rx="13" fill="url(#${i})"/><path d="M0 31Q22 41 44 31V31A13 13 0 0 1 31 44H13A13 13 0 0 1 0 31Z" fill="#fff" opacity=".17"/><rect x=".75" y=".75" width="42.5" height="42.5" rx="12.3" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/><g fill="none" stroke="#04211f" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${p}</g></svg>`;return w}
export function tokens(map={}){files=map;
 const paint=()=>{document.querySelectorAll('.plot .mg').forEach(m=>{if(m.dataset.t)return;const s=m.parentElement.querySelector('b').textContent;m.dataset.t=s;m.replaceChildren(icon(s))});
  document.querySelectorAll('#fi b,.pos strong,#tick b').forEach(b=>{if(b.querySelector('.tk'))return;const s=b.textContent.trim().split(' ')[0];if(s)b.prepend(icon(s))});
  document.querySelectorAll('#l-amt,#bals span').forEach(b=>{if(b.querySelector('.tk'))return;const x=b.textContent,s=x.match(/\((\S+)\)/)?.[1]||x.trim().split(' ')[0];if(files[s]||T[s])b.prepend(icon(s))})};
 const st=document.createElement('style');st.textContent='.tk{display:inline-block;width:44px;height:44px;flex:none}.tk svg,.tk img{display:block;width:100%;height:100%;border-radius:30%}.mg{background:none!important;filter:none!important;box-shadow:0 8px 20px -8px #000!important;border-radius:13px!important}#fi b{display:flex!important;align-items:center;gap:12px;margin-block:6px}.pos strong{display:inline-flex;align-items:center;gap:10px}.pos .tk{width:30px;height:30px}#tick b{display:inline-flex;align-items:center;gap:8px;vertical-align:middle}#tick .tk{width:22px;height:22px}#l-amt,#bals span{display:inline-flex;align-items:center;gap:7px}#l-amt .tk,#bals .tk{width:20px;height:20px}';document.head.append(st);
 const mo=new MutationObserver(paint);for(const i of['plots','fi','pf','tick','l-amt','bals'])mo.observe(document.getElementById(i),{childList:true});paint();}
