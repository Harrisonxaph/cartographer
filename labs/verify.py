"""Run from the repository root with one or more case numbers."""
import json
import shutil
import sys
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def verify(engine, cases):
    opts = {'executable_path': shutil.which('chromium')} if engine.name=='chromium' else {}
    browser=engine.launch(**opts)
    server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    root=f'http://127.0.0.1:{server.server_port}/'
    page=browser.new_page(reduced_motion="reduce",has_touch=True)
    page.set_default_timeout(15000)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(root)
    page.evaluate("async () => {await navigator.serviceWorker.ready}")
    page.reload()
    assert page.evaluate('Boolean(navigator.serviceWorker.controller)')
    server.shutdown()
    server.server_close()
    for n in cases:
        page.goto(root+'lab.html?case='+str(n))
        loc=page.locator
        page.wait_for_function("document.querySelector('#result').textContent.length > 0")
        assert not errors,errors
        for width in [375,390,430,768,820,1024,1440]:
            page.set_viewport_size(dict(width=width,height=950))
            page.wait_for_timeout(65)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (n,width)
            assert loc('canvas').first.bounding_box()['width']>100
            assert loc('canvas').first.bounding_box()['y']<840
            if width in [375,1440]:
                page.screenshot(path=f'/tmp/{engine.name}-{n}-{width}.png')
        if n==12:
            c=loc('canvas').first
            c.focus()
            before=c.evaluate('c=>c.toDataURL()')
            c.press('ArrowRight')
            page.wait_for_timeout(200)
            assert c.evaluate('c=>c.toDataURL()')!=before
            c.press('Shift+ArrowUp')
            c.press('Home')
            page.wait_for_timeout(200)
            assert c.evaluate('c=>c.toDataURL()')==before
        if loc('#select option').count()>1:
            loc('#select').select_option(index=1)
            assert loc('#select').input_value()=='1'
        loc('#reset').tap()
        if loc('#forward').is_visible():
            loc('#forward').click()
            assert not loc('#prev').is_disabled()
            loc('#prev').click()
        loc('#next').click()
        assert 'STEP 1' in loc('#step').inner_text()
        loc('#back').click()
        loc('#task').select_option(index=1)
        loc('#check').click()
        assert 'Line' in loc('#feedback').inner_text()
        loc('#hint').click()
        assert loc('#solution').is_disabled()
        loc('#hint').click()
        loc('#solution').click()
        loc('#answer').fill(loc('#help').inner_text())
        loc('#check').click()
        assert 'Correct' in loc('#feedback').inner_text()
        with page.expect_download() as downloaded:
            loc('#save').click()
        path=downloaded.value.path()
        assert json.loads(path.read_text())['attempts'][-1]['assisted']
        loc('#load').set_input_files(path)
        page.wait_for_function("document.querySelector('#message').textContent.includes('restored')")
        page.reload()
        page.wait_for_function("document.querySelector('#summary').textContent.includes('assisted')")
        if n>=14:
            requests=[]
            page.on('request',lambda r: requests.append(r.url))
            loc('#extra summary').click()
            def upload(content):
                loc('#file').set_input_files(dict(name='test.csv',mimeType='text/csv',buffer=content))
            upload(b'label,x,y,z\nprivateMarker,1,2,4\nB,2,3,6\nC,8,2,1')
            loc('#extra').get_by_text('Local csv',exact=False).wait_for()
            loc('#fields input').last.uncheck()
            loc('#param-map').select_option('PCA')
            assert 'privateMarker' in loc('#info').inner_text()
            assert 'privateMarker' not in page.evaluate('JSON.stringify(localStorage)')
            upload(b'x,y\n,1\n2,3\n4,5')
            loc('#extra').get_by_text('retained',exact=False).wait_for()
            assert 'privateMarker' in loc('#info').inner_text()
            if n==15:
                assert loc('#finish').is_disabled()
                loc('#capture').click()
                for key,value in [('metric','Manhattan'),('scale','Standard'),('map','First axes'),('k','3')]:
                    loc('#baseline').click()
                    el=loc('#param-'+key)
                    if key=='k':
                        el.fill(value)
                        el.press('Tab')
                    else:
                        el.select_option(value)
                    loc('#capture').click()
                assert loc('#finish').is_enabled(),loc('#needs').inner_text()
                for el in loc('#report textarea').all():
                    el.fill('Synthetic test response')
                for el in loc('#report select').all():
                    el.select_option('2')
                with page.expect_download() as report:
                    loc('#finish').click()
                result=json.loads(report.value.path().read_text())
                assert len(result['records'])==5 and len(result['selfReview'])==4
            loc('#remove').click()
            assert 'privateMarker' not in loc('body').text_content()
            if n==15: assert not loc("#report-code").input_value()
            assert not requests,requests
        assert not errors,errors
        print(engine.name,n,'offline, layouts, interaction and progress passed',flush=True)
    browser.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        for name in ['chromium','webkit']:
            verify(getattr(pw,name),list(map(int,sys.argv[1:])))
