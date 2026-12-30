# Drives the real UI with a mocked chain and wallet: python3 test/ui.py
import json,sys,os
from playwright.sync_api import sync_playwright as P
W=lambda *v:''.join(f'{int(x):064x}' for x in v)
USDG='0x5fc5360D0400a0Fd4f2af552ADD042D716F1d168';IRM='0x2BD3d5965B26B51814AC95127B2b80dD6CcC0fa1';ME='0x'+'ab'*20
L=[('0x66306c087add8907752320b309934abcc354d21626de8115c79df49d9c214edc','0xd0601CE157Db5bdC3162BbaC2a2C8aF5320D9EEC','0xC5b8A6C5fDF14f9744dB1C8595f49E42Ce23031a',625),('0xeb1739b2a69dd22a4285d366a06698a01018b37c24d2994fefe19cc72f313613','0x117cc2133c37B721F49dE2A7a74833232B3B4C0C','0xae67AE490E82F186F34977Cb6ed117b2585ECf6F',770),('0x95312f02c1dae8407b2c80468a5657a9bd19c45ac277f1a61aa52c11444c5314','0xd0601CE157Db5bdC3162BbaC2a2C8aF5320D9EEC','0x418dA8bE2D981f152fd9Fc64ED42BE2Cdea52c5A',625)]
api=[dict(market_id=i,loan_token=USDG,collateral_token=c,oracle_address=o,irm_address=IRM,lltv_wad=str(l*10**15)) for i,c,o,l in L]
api.append({**api[0],'oracle_address':'0x'+'66'*20}) # tampered: must be dropped
import time,re
CFGJS=open(os.path.dirname(os.path.abspath(__file__))+'/../public/cfg.js').read();WCID=re.search(r"walletConnect: '[^']*'",CFGJS)[0]
VA='0x'+'ca'*20;VB='0x'+'cb'*20;GAPS=dict(at=1798275600,rows=[dict(sym='NVDA',name='NVIDIA',token=L[0][1],price=141,updated=1798200000,trading=140.8,depth=247000,pool='0x'+'aa'*20,n=26,band=.062,typical=.018,worst=-.081,best=.074),dict(sym='SPY',name='S&P 500',token=L[1][1],price=743,updated=1798200000,trading=None,depth=None,pool=None,n=5,band=None)])
def morpho(route):
    u=route.request.url;T=int(time.time())//86400*86400
    if 'vaults-v2?' in u:return route.fulfill(json=dict(data=[dict(vault_address=a,asset_address=USDG,name=n,performance_fee_wad=f,management_fee_wad='158548959') for a,n,f in((VA,'Alpha <b>USDG</b>',str(10**17)),(VB,'Fake USDG',None))],cursor=None))
    if '/apy-averages' in u:return route.fulfill(json=dict(data=dict(apy=.0335)))
    if '/vaults-v2/' in u and '/history' in u:return route.fulfill(json=dict(data=[dict(timestamp=T-(30-i)*86400,share_price_ray=str(int((1.015+.0001*i)*1e27))) for i in range(31)]))
    if '/vaults-v2/' in u:return route.fulfill(json=dict(data=dict(withdrawable_assets=str(S.get('free',400*10**6)))))
    if '/apy/history' in u:return route.fulfill(json=dict(data=[dict(timestamp=T-(30-i)*86400,supply_apy=.03+.0004*i,borrow_apy=.036+.0003*i) for i in range(31)]))
    if '/state/history' in u:return route.fulfill(json=dict(data=[dict(timestamp=T-(30-i)*86400,total_supply_assets=str(int((180+(i*7)%90)*1e9)),total_borrow_assets=str(int((150+(i*7)%80)*1e9))) for i in range(31)]))
    if '/performance' in u:return route.fulfill(json=dict(data=dict(supply_net_earnings_assets='12340000',borrow_net_cost_assets='4560000')))
    route.fulfill(json=dict(data=api,cursor=None))
S=dict(supply=1000000*10**6,borrow=600000*10**6,coll=10*10**18,debt=300*10**6,sup=500*10**6,allow=0,sent=[],fail=False)
def st(s):h=s.encode().hex();return W(32,len(s))+h.ljust(64,'0')
def one(to,d):
    k=d[:8];to=to.lower();i=0 if to in(L[0][1].lower(),L[0][2].lower(),L[2][2].lower()) else 1
    if k=='5c60e39a':return W(S['supply'],S['supply']*10**6,S['borrow'],S['borrow']*10**6,9999999999,0)
    if k=='93c52062':
        z=int(d[8:72],16)==int(L[0][0],16);return W(S['sup']*10**6,S['debt']*10**6,S['coll']) if z else W(0,0,0)
    if k=='a035b1fe':return W([141,743][i]*10**24)
    if k=='8c00bf6b':assert len(d)==8+11*64;return W(1500000000)
    if k=='95d89b41':return st(['NVDA','SPY'][i])
    if k=='06fdde03':return st(['NVIDIA <b>x</b>','S&P 500'][i])
    if k=='313ce567':return W(18)
    if k=='a60bf13d':return W(10**18)
    if k=='70a08231' and to not in(VA,VB):return W(2000*10**6 if to==USDG.lower() else 3*10**18)
    if k=='dd62ed3e':return W(S['allow'])
    if to in(VA,VB) and k=='70a08231':return W(500*10**18)
    if k=='01e1d114':return W(S.get('total',5000*10**6))
    if k=='07a2d13a':return W(1018000*10**6)
    if k=='38d52e0f':return W(int(USDG,16))
    if to=='0x0fbad98595b0186da120e41f77c102beb49f803c':return W(int(int(d[8:72],16)==int(VA,16)))
    if k=='f50a4718':return W(0x77)
    if k in('dc53858c','56095e11'):return W(0)
    if k=='7284e416':return st('NVDA / USD')
    if k=='feaf968c':return W(1,14100000000,1798200000,1798200000,1)
    raise Exception(k)
def multi(d):
    h=d[10:];n=lambda o:int(h[o*2:o*2+64],16);c=n(32);r=[]
    for j in range(c):
        b=64+n(64+j*32);to='0x'+h[b*2+24:b*2+64];q=b+n(b+64);ln=n(q);r.append(one(to,h[(q+32)*2:(q+32+ln)*2]))
    head='';tail='';off=c*32
    for x in r:head+=W(off);e=W(1,64,len(x)//2)+x.ljust(-(-len(x)//64)*64,'0');tail+=e;off+=len(e)//2
    return '0x'+W(32,c)+head+tail
def rpc(route):
    b=json.loads(route.request.post_data);m=b['method'];p=b['params']
    if m=='eth_call':
        if p[0]['data'].startswith('0x82ad56cb'):res=multi(p[0]['data'])
        elif S['fail']:return route.fulfill(json=dict(id=1,error=dict(code=3,message='insufficient collateral')))
        else:res='0x'
    elif m=='eth_getBalance':res=hex(5*10**16)
    else:res=dict(status='0x1')
    route.fulfill(json=dict(id=1,result=res))
WAL="""window.ethereum={chain:'0x1',request:async({method,params})=>{if(method==='eth_chainId')return ethereum.chain;if(method==='wallet_switchEthereumChain'){ethereum.chain=params[0].chainId;return null}if(method==='eth_sendTransaction'){await window.sent(JSON.stringify(params[0]));return '0x'+'11'.repeat(32)}return ['%s']},on(){}}"""%ME
def send(j):
    t=json.loads(j);S['sent'].append(t)
    if t['data'].startswith('0x095ea7b3'):S['allow']=int(t['data'][74:],16)
with P() as p:
    b=p.chromium.launch()
    for w,ht in((1280,900),(390,844)):
        S.update(sent=[],allow=0,fail=False);g=b.new_page(viewport=dict(width=w,height=ht),reduced_motion='reduce');errs=[];g.on('pageerror',lambda e:errs.append(str(e)));g.expose_function('sent',send);g.add_init_script(WAL)
        g.route('**/rpc',rpc);g.route('**/gaps.json',lambda r:r.fulfill(json=GAPS));g.route('**/morpho/**',morpho);g.route('**fonts.g**',lambda r:r.abort())
        g.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:4173');g.wait_for_selector('.plot')
        assert g.locator('.plot').count()==2;g.click('.more');assert g.locator('.plot').count()==3;g.click('.more');assert g.locator('.plot').count()==2;assert g.locator('#field g').count()==2
        g.wait_for_timeout(600);O=os.environ.get('SHOT');O and g.screenshot(path=f'{O}/a{w}.png');O and g.screenshot(path=f'{O}/f{w}.png',full_page=True)
        O and (g.locator('#markets').scroll_into_view_if_needed(),g.wait_for_timeout(700),g.locator('#markets').screenshot(path=f'{O}/b{w}.png'))
        g.wait_for_selector('#h-vaults .vr');assert g.locator('#h-vaults .vr').count()==1 and '<b>' in g.inner_text('#h-vaults') and 'plus 0.5% a year' in g.inner_text('#h-vaults');O and g.locator('#vault-list').screenshot(path=f'{O}/v{w}.png')
        g.evaluate("location.hash='app'");g.click('#wal');assert g.locator('#wl button').first.is_disabled();g.check('#elig');g.click('#wl button >> nth=0');g.wait_for_selector('#pf .pos');assert g.evaluate('ethereum.chain')=='0x1237'
        def pick(i):g.click('[data-for=a-m]');g.wait_for_selector('#pk[open]');g.click(f'#pk [data-pick="{i}"]');assert g.input_value('#a-m')==i
        def act(k):g.click('[data-mode=%s]'%('lend' if k in('supply','withdraw') else 'borrow'));g.click(f'[data-k={k}]')
        pick(L[0][0]);g.click('[data-for=a-m]');assert g.locator('#pk .pkr').count()==2;g.click('#pk [data-more]');assert g.locator('#pk .pkr').count()==3;g.fill('#pk input','spy');assert g.locator('#pk .pkr').count()==1;O and (g.fill('#pk input',''),g.wait_for_timeout(500),g.screenshot(path=f'{O}/p{w}.png'));g.click('#pk .pkx')
        def do(k,a=None):
            act(k);(g.fill('#amt',a) if a else g.click('#mx'));g.click('#go');g.wait_for_selector('#rv[open]')
            g.click('#ok');g.wait_for_selector('#msg a',timeout=9000);x=S['sent'][:];S['sent'].clear();return x
        g.wait_for_function("document.getElementById('sum').textContent.includes('12.34')");assert g.locator('#hist .hg path').count()==2 and g.locator('#need').is_hidden() and g.locator('#warn').is_hidden()
        x=do('supply','100');assert len(x)==2 and int(x[0]['data'][74:],16)==100*10**6 and x[1]['data'].startswith('0xa99aad89') and x[1]['to']=='0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010';S['allow']=0
        x=do('borrow','50');assert len(x)==1 and x[0]['data'].startswith('0x50d8cd4b') and int(x[0]['data'][-64:],16)==int(ME,16)
        x=do('repay');q=x[1]['data'][10:];assert int(q[320:384],16)==0 and int(q[384:448],16)>=S['debt']*10**6 and S['allow']==300300001,(q,S['allow']);S['allow']=0
        x=do('withdraw');q=x[0]['data'][10:];assert int(q[320:384],16)==0 and int(q[384:448],16)==S['sup']*10**6
        x=do('supplyCollateral','1.5');assert int(x[0]['data'][74:],16)==15*10**17 and x[1]['data'].startswith('0x238d6579')
        x=do('withdrawCollateral','1');assert x[0]['data'].startswith('0x8720316d')
        assert g.locator('#act a').count()==7,g.inner_text('#act')
        act('supply');g.click('[data-p="50"]');assert g.input_value('#amt')=='1000'
        act('borrow');g.fill('#stress','70');assert 'could be liquidated' in g.inner_text('#say'),g.inner_text('#say');g.fill('#stress','0');g.fill('#amt','600');assert g.locator('#go').is_disabled() and 'safety' in g.inner_text('#msg')
        g.fill('#amt','200');O and (g.wait_for_timeout(700),g.screenshot(path=f'{O}/c{w}.png',full_page=True))
        pick(L[1][0]);g.fill('#amt','5');assert 'Pledge shares first' in g.inner_text('#msg');pick(L[0][0]);g.fill('#amt','200')
        S.update(debt=850*10**6);g.click('#v-app #wal') if 0 else g.evaluate("document.getElementById('re').click()");g.wait_for_selector('#warn:not([hidden])');assert 'price fall' in g.inner_text('#warn');O and g.screenshot(path=f'{O}/w{w}.png',full_page=True);S.update(debt=300*10**6);g.evaluate("document.getElementById('re').click()");g.wait_for_selector('#warn',state='hidden')
        g.fill('#amt','');assert 'Weekend check passed' in g.inner_text('#wk'),g.inner_text('#wk')
        S.update(debt=830*10**6);g.evaluate("document.getElementById('re').click()");g.wait_for_function("document.getElementById('wk').textContent.includes('too close')") if 0 else None
        g.click('[data-k=supplyCollateral]');g.wait_for_function("document.getElementById('wk').textContent.includes('too close')");O and g.screenshot(path=f'{O}/k{w}.png',full_page=True)
        fix=float(g.get_attribute('[data-fix=repay]','data-v'));assert abs(fix-(830-1410*.625*(1-.081)*.995))<.01,fix;g.click('[data-fix=supplyCollateral]');assert g.locator('#go').is_enabled() and 'passed' in g.inner_text('#wk'),g.inner_text('#wk')
        S.update(debt=300*10**6);g.evaluate("document.getElementById('re').click()");g.wait_for_selector('#warn',state='hidden');g.click('[data-k=borrow]');g.fill('#amt','200')
        g.evaluate("location.hash='earn'");g.wait_for_selector('#e-pn:not([hidden])');assert 'Max 2,000' in g.inner_text('#e-mx') and '$509.00' in g.inner_text('#e-bal') and '10,02' in g.inner_text('#e-proof') and 'fits the record' in g.inner_text('#e-proof'),g.inner_text('#e-pn')
        g.fill('#e-amt','25');assert g.locator('#e-warn').is_hidden();g.fill('#e-amt','500');assert 'more than the $400.00' in g.inner_text('#e-warn')
        S.update(sent=[],allow=0);g.fill('#e-amt','25');O and (g.wait_for_timeout(300),g.screenshot(path=f'{O}/m{w}.png',full_page=True));g.click('#e-go');g.wait_for_selector('#rv[open]');g.click('#ok');g.wait_for_selector('#e-msg a',timeout=9000);x=S['sent'][:];S['sent'].clear()
        assert len(x)==2 and x[0]['to'].lower()==USDG.lower() and x[0]['data'][:10]=='0x095ea7b3' and int(x[0]['data'][10:74],16)==int(VA,16) and int(x[0]['data'][74:],16)==25*10**6 and x[1]['to']==VA and x[1]['data']=='0x6e553f65'+W(25*10**6,int(ME,16)),x
        g.click('[data-e=withdraw]');g.fill('#e-amt','450');assert 'rest once borrowers' in g.inner_text('#e-warn');assert 'Only $400.00' in g.inner_text('#e-msg') and g.locator('#e-go').is_disabled();g.click('#e-mx');g.click('#e-go');g.wait_for_selector('#rv[open]');g.click('#ok');g.wait_for_selector('#e-msg a',timeout=9000);x=S['sent'][:];S['sent'].clear();assert len(x)==1 and x[0]['data']=='0xb460af94'+W(400*10**6,int(ME,16),int(ME,16)),x
        S.update(free=155*10**6,total=98400*10**6);g.evaluate("document.getElementById('re').click()");g.click('[data-e=deposit]');g.wait_for_function("document.getElementById('e-warn').textContent.includes('98.4K')");assert 'Only $155.00 of $98.4K' in g.inner_text('#e-warn') and 'of deposits' in g.inner_text('#vaults') and g.evaluate('document.documentElement.scrollWidth')==w;S['allow']=10**12;g.fill('#e-amt','25');O and (g.wait_for_timeout(900),g.screenshot(path=f'{O}/thin{w}.png',full_page=True));g.click('#e-go');g.wait_for_selector('#rv[open]');assert 'You may have to wait' in g.inner_text('#rv');O and (g.wait_for_timeout(400),g.screenshot(path=f'{O}/thinrv{w}.png'));g.keyboard.press('Escape');S.pop('free');S.pop('total')
        assert g.url.endswith('/earn') and g.title()=='Earn | Tilth' and g.get_attribute('header nav a[aria-current]','href')=='/earn';g.click('header .b');assert g.url.endswith('/#app') and g.locator('#v-app').is_visible() and 'Disconnect' in g.inner_text('#wal') and not g.title().startswith('Earn');g.go_back();assert g.locator('#v-earn').is_visible();g.click('header nav a >> nth=0');assert g.url.endswith('/#markets') and g.locator('#v-home').is_visible();g.evaluate("location.hash='app'");S['allow']=0
        S['fail']=True;g.click('#go');g.wait_for_selector('#rv[open]');O and g.screenshot(path=f'{O}/d{w}.png');g.click('#ok');g.wait_for_function("document.getElementById('msg').textContent.includes('nothing was sent')");assert not S['sent']
        assert g.evaluate('document.documentElement.scrollWidth')==w and not errs,errs
        g.evaluate("location.hash='guide'");O and (g.wait_for_timeout(300),g.screenshot(path=f'{O}/e{w}.png',full_page=True));g.add_init_script("window.ethereum&&(ethereum.chain='0x1237')");g.reload();g.wait_for_function("document.getElementById('wal').textContent.includes('Disconnect')");print(w,'ok')
    x=b.new_context(viewport=dict(width=360,height=740),user_agent='Mozilla/5.0 (Linux; Android 15) Chrome/140 Mobile');g=x.new_page()
    g.route('**/cfg.js',lambda r:r.fulfill(body=CFGJS.replace(WCID,"walletConnect: ''"),content_type='text/javascript'));g.route('**/rpc',rpc);g.route('**/gaps.json',lambda r:r.fulfill(json=GAPS));g.route('**/morpho/**',morpho);g.route('**fonts.g**',lambda r:r.abort())
    g.goto('http://localhost:4173/#app');g.wait_for_selector('[data-for=a-m]:not([disabled])');g.wait_for_timeout(2500);O=os.environ.get('SHOT');O and g.screenshot(path=f'{O}/h.png');g.click('#wal');assert g.get_attribute('#wl a','href')=='https://link.metamask.io/dapp/localhost:4173';assert g.locator('#elig').is_hidden();assert g.evaluate('document.documentElement.scrollWidth')==360;g.wait_for_timeout(500);O and g.screenshot(path=f'{O}/i.png');print('phone without wallet ok')
    # Backup route, cached market list and country limit.
    g=b.new_page(viewport=dict(width=1280,height=900));g.add_init_script(WAL);g.route('**/rpc',lambda r:r.fulfill(status=503));g.route('**/rpc2',rpc);g.route('**/morpho/**',morpho);g.route('**/region',lambda r:r.fulfill(json=dict(limited=True)));g.route('**fonts.g**',lambda r:r.abort())
    g.goto('http://localhost:4173/#app');g.wait_for_selector('[data-for=a-m]:not([disabled])');g.click('#wal');assert g.locator('#elig').is_hidden() and g.locator('#lm').is_visible();g.click('#wl button >> nth=0');g.wait_for_selector('#pf .pos');g.click('#pf .pos button')
    g.fill('#amt','5');assert 'not available' in g.inner_text('#msg') and g.locator('#go').is_disabled();g.click('[data-k=withdraw]');g.fill('#amt','5');assert g.locator('#go').is_enabled(),g.inner_text('#msg')
    g.unroute('**/morpho/**');g.route('**/morpho/**',lambda r:r.fulfill(status=500));g.reload();g.wait_for_selector('[data-for=a-m]:not([disabled])')
    for u in('terms','privacy'):g.goto('http://localhost:4173/'+u);g.wait_for_selector('[aria-label=Support] a')
    g.route('**/morpho/**',morpho);g.goto('http://localhost:4173/security');g.wait_for_selector('#src thead');assert g.locator('#src tbody tr').count()==3 and 'NVDA / USD' in g.inner_text('#src') and 'Every plot counts' in g.inner_text('#usdg')
    r=g.goto('http://localhost:4173/nope');assert r.status==404 and 'Nothing planted' in g.content();print('backup, limits, pages ok');g.close()
    # WalletConnect with a stand-in library: QR code, approval, resume and disconnect.
    STUB="""export const qr=t=>({n:21,d:'M0 0h7v7h-7z'});export async function make(o){const h={},p={session:sessionStorage.s?{}:null,chain:sessionStorage.s?4663:1,on(e,f){h[e]=f},async connect(){h.display_uri('wc:test@2?relay-protocol=irn');await new Promise(r=>window.approve=r);p.session={};sessionStorage.s=1},async disconnect(){p.session=null;delete sessionStorage.s},async request({method,params}){if(method==='eth_chainId')return p.chain;if(method==='wallet_switchEthereumChain'){p.chain=Number(params[0].chainId);return null}return ['%s']}};window.opts=o;return p}"""%ME
    for ua,ph in((None,0),('Mozilla/5.0 (Linux; Android 15) Chrome/140 Mobile',1)):
        x=b.new_context(viewport=dict(width=390 if ph else 1280,height=844),**(dict(user_agent=ua) if ua else {}));g=x.new_page();errs=[];g.on('pageerror',lambda e:errs.append(str(e)))
        g.route('**/rpc',rpc);g.route('**/gaps.json',lambda r:r.fulfill(json=GAPS));g.route('**/morpho/**',morpho);g.route('**fonts.g**',lambda r:r.abort());g.route('**/wc.js',lambda r:r.fulfill(body=STUB,content_type='text/javascript'));g.route('**/cfg.js',lambda r:r.fulfill(body=open(os.path.dirname(os.path.abspath(__file__))+'/../public/cfg.js').read().replace(WCID,"walletConnect: 'x'"),content_type='text/javascript'))
        g.goto('http://localhost:4173/#app');g.wait_for_selector('[data-for=a-m]:not([disabled])');g.click('#wal');g.check('#elig');g.click('text=WalletConnect >> nth=-1');g.wait_for_selector('#wq a' if ph else '#wq svg');O and g.screenshot(path=f'{O}/wc{ph}.png')
        if ph:assert g.get_attribute('#wq a','href')=='https://metamask.app.link/wc?uri=wc%3Atest%402%3Frelay-protocol%3Dirn'
        g.click('#cw [data-close]');g.evaluate('approve()');g.wait_for_timeout(200);assert 'Connect wallet' in g.inner_text('#wal') and not g.evaluate('sessionStorage.s')
        g.click('#wal');g.check('#elig') if not g.is_checked('#elig') else None;g.click('#wl [data-w=wc]');g.wait_for_selector('#wq:not([hidden])');g.evaluate('approve()');g.wait_for_selector('#pf .pos');assert g.locator('#cw').is_hidden()
        g.reload();g.wait_for_selector('#pf .pos');g.click('#wal');assert 'Connect wallet' in g.inner_text('#wal') and not g.evaluate('sessionStorage.s') and not errs,errs;x.close()
    print('walletconnect ok')
    b.close()
