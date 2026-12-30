// One footer for every page. Fill these in when they exist; empty ones stay honest instead of linking nowhere.
const X='https://x.com/tilthmarket';
const GITHUB='https://github.com/tilthmarket/TilthMarket';
const EMAIL='tilthmarket@gmail.com';
const ext=(h,t)=>`<a href="${h}" target="_blank" rel="noopener">${t}</a>`;
document.getElementById('ft').innerHTML=`<div class="w ftg"><div><a class="logo" href="/#top"><svg class="mark" viewBox="0 0 48 48" aria-hidden="true"><path class="sun" d="M13 16A11 11 0 0 1 35 16Q24 20.5 13 16Z"/><path class="t1" d="M4 21Q24 31 44 21"/><path class="t2" d="M11.5 32Q24 38 36.5 32"/><path class="t3" d="M19 42Q24 44 29 42"/></svg>Tilth</a><p class="note">An independent interface to Morpho on Robinhood Chain. Not affiliated with Robinhood or Morpho.</p></div>
<nav aria-label="Product"><h2>Product</h2><a href="/#markets">Markets</a><a href="/#app">Borrow and lend</a><a href="/earn">Earn</a><a href="/weekend">Weekend desk</a><a href="/#guide">Guide</a><a href="/#risks">Risks</a><a href="/security">Security</a></nav>
<nav aria-label="Resources"><h2>Resources</h2>${ext('https://docs.morpho.org','Morpho docs')}${ext('https://docs.robinhood.com/chain','Robinhood Chain docs')}${ext('https://robinhoodchain.blockscout.com/address/0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010','Morpho contract')}<a href="/figures.txt">Figures as text</a></nav>
<nav aria-label="Support"><h2>Support</h2>${EMAIL?`<a href="mailto:${EMAIL}">Email</a>`:''}${X?ext(X,'Twitter'):'<span>Twitter</span>'}${GITHUB?ext(GITHUB,'GitHub'):'<span title="Coming soon">GitHub</span>'}</nav>
<nav aria-label="Legal"><span>© ${new Date().getFullYear()} Tilth</span><a href="/terms">Terms</a><a href="/privacy">Privacy</a></nav></div>`;
const c=document.getElementById('contact');if(c&&(X||EMAIL))c.innerHTML=[EMAIL&&`Write to <a href="mailto:${EMAIL}">${EMAIL}</a>.`,X&&`You can ${EMAIL?'also ':''}reach Tilth <a href="${X}" target="_blank" rel="noopener">on X</a>.`].filter(Boolean).join(' ');
// The market table arrives late and pushes sections down, so a link to a section is settled again, unless the visitor has moved.
let moved=false;for(const t of['wheel','touchstart','keydown','pointerdown'])addEventListener(t,()=>{moved=true},{once:true,passive:true});
addEventListener('tilth',()=>{const e=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(e&&!moved)requestAnimationFrame(()=>e.scrollIntoView({behavior:'instant'}))},{once:true});
