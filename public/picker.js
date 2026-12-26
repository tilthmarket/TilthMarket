// Tilth's own pick list. The hidden <select> stays the source of truth, so the rest of the app only listens for "change".
import {icon} from './tokens.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const chev='<svg class="cv" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8l5 5 5-5"/></svg>';
let dlg,now=null,open=new Set(),by='free';
function rows(){const q=dlg.querySelector('input').value.trim().toLowerCase(),v=now.sel.value,l=dlg.querySelector('.pkl');
 dlg.querySelectorAll('[data-by]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.by===by));
 if(!now.groups){l.innerHTML=[...now.sel.options].map(o=>`<button type="button" class="pkr one" data-pick="${esc(o.value)}" aria-current="${o.value===v}"><b>${esc(o.text)}</b></button>`).join('');return}
 const g=now.groups().filter(x=>(x.sym+' '+x.name).toLowerCase().includes(q)).sort((a,b)=>b.items[0][by]-a.items[0][by]);
 const right=m=>`<span class="pkv"><b>${m.rate}</b><small class="${m.low?'low':''}">${m.left}</small></span>`;
 l.innerHTML=g.map(x=>{const[m,...more]=x.items,on=open.has(x.sym);return`<div class="pkg"><button type="button" class="pkr" data-pick="${m.id}" aria-current="${m.id===v}"><span class="pki" data-sym="${esc(x.sym)}"></span><span class="pkn"><b>${esc(x.sym)}</b><small>${esc(x.name)}</small></span>${right(m)}</button>${more.length?`<button type="button" class="pkm" data-more="${esc(x.sym)}" aria-expanded="${on}">${on?'Hide':'Show'} ${more.length} smaller market${more.length>1?'s':''}</button>`:''}${on?more.map(s=>`<button type="button" class="pkr sub" data-pick="${s.id}" aria-current="${s.id===v}"><span class="pkn"><b>Limit ${s.limit}</b><small>Price source ${s.source}</small></span>${right(s)}</button>`).join(''):''}</div>`}).join('')||'<p class="s">No stock matches. Try another ticker.</p>';
 l.querySelectorAll('.pki').forEach(i=>i.replaceWith(icon(i.dataset.sym)))}
function build(){dlg=document.createElement('dialog');dlg.id='pk';dlg.setAttribute('aria-labelledby','pkt');
 dlg.innerHTML='<div class="pkh"><h3 id="pkt"></h3><button type="button" class="pkx" aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button></div><div class="pkf"><input type="search" aria-label="Find a stock" placeholder="Name or ticker"><div class="pkb2"><button type="button" data-by="free">Most available</button><button type="button" data-by="best">Best rate</button></div></div><div class="pkl n"></div>';
 document.body.append(dlg);
 dlg.querySelector('input').oninput=rows;
 dlg.onclick=e=>{const t=e.target,p=t.closest('[data-pick]'),m=t.closest('[data-more]'),b=t.closest('[data-by]');
  if(t===dlg||t.closest('.pkx'))return dlg.close();
  if(b){by=b.dataset.by;return rows()}
  if(m){const k=m.dataset.more;open.has(k)?open.delete(k):open.add(k);rows();return dlg.querySelector(`[data-more="${CSS.escape(k)}"]`)?.focus()}
  if(p){const s=now.sel;dlg.close();s.value=p.dataset.pick;s.dispatchEvent(new Event('change',{bubbles:true}));now.face()}}}
export function picker(sel,title,groups){if(!dlg)build();
 const wrap=sel.closest('label'),box=document.createElement('div'),cap=document.createElement('span'),btn=document.createElement('button');
 box.className='pkw';cap.className='pkc';cap.textContent=wrap.firstChild.textContent.trim();btn.type='button';btn.className='pkb';btn.dataset.for=sel.id;btn.setAttribute('aria-haspopup','dialog');
 wrap.replaceWith(box);sel.hidden=true;box.append(cap,btn,sel);
 const it={sel,groups,face(){let x,m;for(const g of groups?.()||[])for(const i of g.items)if(i.id===sel.value)x=g,m=i;
  const key=groups?m&&[m.id,m.rate,m.what].join():sel.value;if(key===btn.dataset.key&&key)return;btn.dataset.key=key||'';
  btn.innerHTML=groups?(m?`<span class="pki"></span><span class="pkn"><b>${esc(x.sym)}</b><small>Limit ${m.limit}${x.items.length>1&&x.items[0]!==m?', smaller market':''}</small></span><span class="pkv"><b>${m.rate}</b><small>${m.what}</small></span>`:'<span class="pkn"><b>Waiting for live data</b></span>')+chev:`<span class="pkn"><b>${esc(sel.selectedOptions[0]?.text||'')}</b></span>`+chev;
  btn.disabled=!!groups&&!m;if(m)btn.querySelector('.pki').replaceWith(icon(x.sym))}};
 btn.onclick=()=>{now=it;open=new Set((groups?.()||[]).filter(g=>g.items.slice(1).some(i=>i.id===sel.value)).map(g=>g.sym));dlg.querySelector('#pkt').textContent=title;dlg.querySelector('.pkf').hidden=!groups;dlg.querySelector('input').value='';rows();dlg.showModal();dlg.querySelector('.pkx').focus({preventScroll:true});dlg.querySelector('.pkl').scrollTop=0;dlg.querySelector('[aria-current=true]')?.scrollIntoView({block:'center'})};
 it.face();return it}
