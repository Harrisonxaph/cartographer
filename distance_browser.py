"""Browser assertions shared by both engine runs in browser_test.py."""
import json


def verify_distance(page, engine):
    page.click('.case-link')
    loc, click = page.locator, page.click
    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width, height=900))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
        area = loc('#map').bounding_box()
        assert area['y'] + area['height'] < 900
        for marker, x, y in [('#a',90,132),('#b',180,12)]:
            pin = loc(marker).bounding_box()
            assert abs(pin['x']+22-area['x']-x*area['width']/360)<1
            assert abs(pin['y']+22-area['y']-y*area['width']/360)<1
        page.screenshot(path=f'/tmp/{engine}-distance-{width}.png')
    assert loc('#annotations').text_content().replace('\n','')=='3 m4 m5 m'
    assert loc('#e').inner_text()=='5 m' and loc('#m').inner_text()=='7 m'
    click('#swap')
    assert '-3 m' in loc('#diff').inner_text() and '-4 m' in loc('#diff').inner_text()
    click('#reset')
    loc('#a').press('ArrowRight')
    assert loc('#m').inner_text()=='6 m'
    box = loc('#a').bounding_box()
    page.mouse.move(box['x']+22, box['y']+22)
    page.mouse.down()
    page.mouse.move(box['x']+22+area['width']/6,box['y']+22-area['width']/3,steps=5)
    page.mouse.up()
    assert loc('#e').inner_text()=='0 m'
    inputs=loc('#coords input')
    inputs.nth(1).fill('8')
    assert loc('#error').inner_text()
    inputs.nth(1).fill('0')
    click('#grid')
    assert loc('#m').inner_text()=='7 m' and loc('#e').inner_text()=='7 m'
    click('#reset')
    for i, count in enumerate([5,4,6,5]):
        loc('#example').select_option(index=i)
        for _ in range(count):
            click('#next')
        assert loc('#memory').inner_text().endswith('7' if i==1 else '5.0')
        click('#back')
        assert loc('#memory').inner_text().endswith('—')
    loc('#task').select_option(index=2)
    click('#check')
    assert 'Line 3' in loc('#feedback').inner_text()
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
    click('#swap')
    loc('#load').set_input_files(path)
    page.wait_for_function("document.querySelector('#message').textContent.includes('restored')")
    page.reload()
    assert inputs.first.input_value()=='2'
    assert 'assisted' in loc('#summary').inner_text()
    print(engine, 'distance OK', flush=True)
