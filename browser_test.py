from scaling_browser import verify_scaling
from similarity_browser import verify_similarity
from vector_browser import verify_vectors, verify_pinch
from distance_browser import verify_distance
from playwright.sync_api import sync_playwright
import json
from pathlib import Path
import shutil
import sys
import threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

def verify(engine):
    opts = {'executable_path':shutil.which('chromium')} if engine.name=='chromium' else {}
    browser=engine.launch(**opts)
    page=browser.new_page(reduced_motion="reduce")
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(4000)
    server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    page.goto(f'http://127.0.0.1:{server.server_port}/')
    loc=page.locator
    click=page.click
    for width in [375,390,430,768,820,1024,1440]:
        page.set_viewport_size(dict(width=width,height=900))
        for mode in ['one','two']:
            click('#'+mode)
            page.wait_for_timeout(100)
            assert not errors,errors
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
            box=loc('#sky').bounding_box()
            assert box['y']+box['height']<900
            pt=loc('.active').bounding_box()
            assert abs(pt['x']+22-box['x']-(box['width']/2+4))<1
            y=box['height']*.56 if mode=='one' else box['height']-48-55*(box['height']-92)/60
            assert abs(pt['y']+22-box['y']-y)<1
            page.screenshot(path=f'/tmp/{engine.name}-{width}-{mode}.png')
    assert loc('.active').evaluate("e=>getComputedStyle(e).transitionDuration")=='0s'
    assert page.get_by_role('button',name='Indie 30 kg, 55 cm').count()==1
    print('20 synchronous edits in ms',page.evaluate('''() => {
      let start=performance.now(),w=document.querySelector('#weight')
      for(let i=11;i<=30;i++){w.value=i;w.dispatchEvent(new Event('input'));document.body.offsetHeight}
      return performance.now()-start
    }'''))
    print(engine.name,'layout OK',flush=True)
    page.set_viewport_size(dict(width=375,height=812))
    page.evaluate('window.scrollTo(0,0)')
    click('#one')
    click('#first')
    click('#next')
    click('#next')
    assert 'int = 30' in loc('#memory').inner_text()
    click('#return')
    click('#advance')
    page.select_option('#animal','2')
    assert '[5, 25]' in loc('#representation').inner_text()
    page.select_option('#animal','0')
    page.set_viewport_size(dict(width=1440,height=900))
    page.evaluate('window.scrollTo(0,0)')
    loc('#weight').fill('61')
    assert loc('#error').inner_text()
    loc('#weight').fill('0')
    loc('#height').fill('60')
    assert '[0, 60]' in loc('#representation').inner_text()
    click('#reset')
    loc('.active').press('ArrowRight')
    assert loc('#weight').input_value()=='31'
    click('#data summary:first-child',strict=False)
    click('#swap')
    assert '[55, 31]' in loc('#representation').inner_text()
    click('#reset')
    click('#data > summary')
    pt=loc('.active').bounding_box()
    page.mouse.move(pt['x']+22,pt['y']+22)
    page.mouse.down()
    page.mouse.move(box['x']+42,box['y']+box['height']-48,steps=6)
    page.mouse.up()
    assert '[0, 0]' in loc('#representation').inner_text()
    click('#reset')
    assert '[30, 55]' in loc('#representation').inner_text()
    click('#play')
    click('#play')
    click('#restart')
    for _ in range(9): click('#next')
    assert '30\n55' in loc('#memory').inner_text()
    click('#back')
    assert '30\n55' not in loc('#memory').inner_text()
    page.select_option('#task','2')
    click('#check')
    assert 'Line 2' in loc('#feedback').inner_text()
    assert loc('#solution').is_disabled()
    click('#hint')
    assert loc('#solution').is_disabled()
    click('#hint')
    click('#solution')
    loc('#answer').fill(loc('#help').inner_text())
    click('#check')
    with page.expect_download() as download: click('#save')
    path=download.value.path()
    state=json.loads(path.read_text())
    assert state['attempts'][-1]['assisted'] and state['attempts'][-1]['ok']
    assert state['rows'][1:]==[[32,57],[5,25],[2,20],[20,50]]
    loc('#load').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{}'})
    page.wait_for_function("document.querySelector('#message').textContent.includes('Invalid')")
    click('#one')
    loc('#load').set_input_files(path)
    page.wait_for_function("document.querySelector('#message').textContent.includes('restored')")
    page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
    page.reload()
    assert loc('#task').input_value()=='2'
    assert page.evaluate('!!navigator.serviceWorker.controller')
    touch=browser.new_page(viewport={'width':375,'height':812},has_touch=True,is_mobile=True)
    touch.goto(page.url.split('#')[0])
    touch.tap('#two')
    touch.tap('.dot:nth-of-type(5)')
    assert 'border_collie' in touch.locator('#representation').inner_text()
    touch.set_viewport_size(dict(width=812,height=375))
    touch.tap('#one')
    assert touch.evaluate('document.documentElement.scrollWidth<=innerWidth')
    touch.goto(page.url.split("#")[0]+"distance.html")
    touch.tap("#grid")
    assert touch.locator("#grid").get_attribute("aria-pressed")=="true"
    touch.goto(page.url.split("#")[0]+"vector.html")
    touch.tap("#space")
    touch.tap("#turn")
    assert "[3, 1, 2]" in touch.locator("#position").inner_text()
    if engine.name=="chromium":
        verify_pinch(touch)
    touch.goto(page.url.split("#")[0]+"similarity.html")
    touch.tap("#unit")
    assert touch.locator("#unit").get_attribute("aria-pressed")=="true"
    touch.goto(page.url.split("#")[0]+"scaling.html")
    touch.tap("#methods button:nth-child(2)")
    assert touch.locator("#winner0").inner_text()=="Tie"
    touch.close()
    server.shutdown()
    server.server_close()
    if engine.name=='chromium':
        page.context.set_offline(True)
    page.reload()
    click('#one')
    assert loc('#representation').inner_text()=='weight = 30'
    verify_distance(page,engine.name)
    verify_vectors(page,engine.name)
    verify_similarity(page,engine.name)
    verify_scaling(page,engine.name)
    assert not errors,errors
    print(engine.name,'interaction and offline OK')
    browser.close()

with sync_playwright() as pw:
    for name in sys.argv[1:] or ['chromium','webkit']:
        verify(getattr(pw,name))
