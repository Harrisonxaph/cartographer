"""Exercise the cached comparison page after shutting down its origin."""
import json


def verify_similarity(page, engine):
    page.click('a[href="similarity.html"]')
    loc, click = page.locator, page.click
    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width, height=900))
        for mode in ['raw', 'unit']:
            click('#'+mode)
            page.wait_for_timeout(80)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
            field = loc('#field').bounding_box()
            assert field['y'] + field['height'] < 900
            radius = min(field['width']-108, field['height']-72)/2
            for pin, x, y in [('#a', 3, 0), ('#b', 3, 4)]:
                scale = radius/(6 if mode=='raw' else (x*x+y*y)**0.5)
                tip = loc(pin).bounding_box()
                assert abs(tip['x']+22-field['x']-field['width']/2-x*scale)<1
                assert abs(tip['y']+22-field['y']-field['height']/2+y*scale)<1
            assert loc('#score').inner_text()=='0.6'
            assert loc('#gap').inner_text()=='4 m'
            page.screenshot(path=f'/tmp/{engine}-similarity-{mode}-{width}.png')
    click('#raw')
    loc('#a').press('ArrowRight')
    assert loc('#gap').inner_text()=='≈ 4.123 m'
    assert loc('#score').inner_text()=='0.6'
    click('#reset')
    tip=loc('#b').bounding_box()
    page.mouse.move(tip['x']+22,tip['y']+22)
    page.mouse.down()
    page.mouse.move(tip['x']+22-radius/2,tip['y']+22,steps=4)
    page.mouse.up()
    assert loc('#score').inner_text()=='0'
    for i, expected in enumerate(['1','0','-1','Undefined']):
        loc('#presets button').nth(i).click()
        assert loc('#score').inner_text()==expected
    click('#unit')
    assert loc('#b').is_hidden() and loc('#angle').inner_text()=='Undefined'
    loc('#example').select_option(index=3)
    for _ in range(9):
        click('#next')
    assert loc('#memory').inner_text().endswith('None')
    click('#reset')
    inputs=loc('#passes input')
    inputs.first.fill('7')
    assert loc('#error').inner_text()
    inputs.first.fill('0')
    assert loc('#score').inner_text()=='Undefined'
    assert loc('#presets button').first.is_disabled()
    click('#reset')
    for i, count in enumerate([6,7,6,10]):
        loc('#example').select_option(index=i)
        for _ in range(count):
            click('#next')
        assert loc('#memory').inner_text().endswith(['9','[1, 0]','9','0.6'][i])
        click('#back')
        assert loc('#memory').inner_text().endswith('—')
    loc('#task').select_option(index=3)
    click('#check')
    assert 'Line 4' in loc('#feedback').inner_text()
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
    loc('#presets button').nth(2).click()
    saved['p'][0][0]=42
    loc('#load').set_input_files(dict(name='bad.json',mimeType='application/json',
                                      buffer=json.dumps(saved).encode()))
    page.wait_for_function("document.querySelector('#message').textContent.includes('Invalid')")
    assert loc('#score').inner_text()=='-1'
    loc('#load').set_input_files(path)
    page.wait_for_function("document.querySelector('#message').textContent.includes('restored')")
    page.reload()
    assert loc('#score').inner_text()=='0.6'
    assert 'assisted' in loc('#summary').inner_text()
    assert page.evaluate("!!localStorage.getItem('cartographer-vector-v1')")
    print(engine, 'similarity OK',flush=True)
