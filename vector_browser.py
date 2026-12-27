"""Case 003 regression checks on the cached site."""
import json


def verify_vectors(page, engine):
    page.click('a[href="vector.html"]')
    loc, click = page.locator, page.click
    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width,height=900))
        for mode in ['flat','space']:
            click('#'+mode)
            page.wait_for_timeout(80)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
            area = loc('#scene').bounding_box()
            assert area['y']+area['height'] < 900
            for name in ['home','turn','finish']:
                pin=loc('#'+name).bounding_box()
                assert area['x'] <= pin['x'] < area['x']+area['width']-43
                assert area['y'] <= pin['y'] < area['y']+area['height']-43
            expected='[2, 4]' if mode=='flat' else '[2, 4, 3]'
            assert expected in loc('#position').inner_text()
            page.screenshot(path=f'/tmp/{engine}-vector-{mode}-{width}.png')
    scene=loc('#scene')
    before=loc('#finish').bounding_box()
    scene.press('ArrowLeft')
    scene.press('Shift+ArrowUp')
    scene.press('+')
    click('#lens')
    page.wait_for_function("document.querySelector('#cameraStatus').textContent.includes('Perspective')")
    assert loc('#finish').bounding_box()!=before
    click('#turn')
    assert '[3, 1, 2]' in loc('#position').inner_text()
    click('#restore')
    scene.scroll_into_view_if_needed()
    area=scene.bounding_box()
    page.mouse.move(area['x']+70,area['y']+120)
    page.mouse.down()
    page.mouse.move(area['x']+130,area['y']+100,steps=4)
    page.mouse.up()
    page.wait_for_timeout(100)
    assert 'horizontal 78°' in loc('#cameraStatus').inner_text(), loc('#cameraStatus').inner_text()
    scene.press('Home')
    page.wait_for_timeout(100)
    assert abs(loc('#finish').bounding_box()['x']-before['x'])<1
    click('#finish')
    click('#cancel')
    assert '[0, 0, 0]' in loc('#position').inner_text()
    assert '0 m' in loc('#length').inner_text()
    click('#reset')
    height=loc('#moves input').nth(2)
    height.fill('5')
    assert loc('#error').inner_text()
    height.fill('-2')
    assert '[2, 4, -1]' in loc('#position').inner_text()
    click('#flat')
    click('#space')
    assert height.input_value()=='-2'
    click('#reset')
    loc('#example').select_option(index=1)
    for _ in range(6):
        click('#next')
    assert 'move · list = [2]' in loc('#memory').inner_text()
    click('#back')
    assert 'move · list = []' in loc('#memory').inner_text()
    loc('#speed').select_option('400')
    click('#play')
    page.wait_for_function("document.querySelector('#next').disabled",timeout=7000)
    assert loc('#memory').inner_text().endswith('[2, 4, 3]')
    loc('#task').select_option(index=2)
    click('#check')
    assert 'Line 2' in loc('#feedback').inner_text()
    click('#hint')
    assert loc('#solution').is_disabled()
    click('#hint')
    click('#solution')
    loc('#answer').fill(loc('#help').inner_text())
    click('#check')
    with page.expect_download() as downloaded:
        click('#save')
    path=downloaded.value.path()
    saved=json.loads(path.read_text())
    assert saved['attempts'][-1]['assisted'] and saved['attempts'][-1]['ok']
    click('#flat')
    loc('#load').set_input_files(path)
    page.wait_for_function("document.querySelector('#message').textContent.includes('restored')")
    page.reload()
    assert loc('#space').get_attribute('aria-pressed')=='true'
    page.evaluate("document.querySelector('#world').replaceChildren();window.dispatchEvent(new Event('pageshow'))")
    page.wait_for_function("document.querySelector('#world path')!==null")
    assert 'assisted' in loc('#summary').inner_text()
    assert page.evaluate("!!localStorage.getItem('cartographer-distance-v1')")
    print(engine, 'vectors OK',flush=True)


def verify_pinch(page):
    """Two simulated touch contacts in Chromium's emulated mobile viewport."""
    page.set_viewport_size(dict(width=390, height=844))
    scene = page.locator('#scene')
    scene.scroll_into_view_if_needed()
    box = scene.bounding_box()
    x, y = box['x'] + box['width']/2, box['y'] + box['height']/2
    client = page.context.new_cdp_session(page)
    for action, positions in [('touchStart', [-50, 50]), ('touchMove', [-60, 100]),
                              ('touchEnd', [])]:
        client.send('Input.dispatchTouchEvent', dict(type=action, touchPoints=[
            dict(x=x+offset, y=y, id=i+1) for i, offset in enumerate(positions)
        ]))
    page.wait_for_function("document.querySelector('#cameraStatus').textContent.includes('160%')",timeout=3000)
    assert abs(page.locator('#home').bounding_box()['x'] + 22 - x - 20) < 2
    client.detach()
