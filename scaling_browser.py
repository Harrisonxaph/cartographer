"""Case 005 controls and visual assertions on the offline site."""
import json


def verify_scaling(page, engine):
    page.click('a[href="scaling.html"]')
    loc, click = page.locator, page.click
    methods = loc('#methods button')
    bars = loc('.track i')
    def results():
        return [loc('#winner'+str(i)).inner_text() for i in range(2)]

    for width in [375, 390, 430, 768, 820, 1024, 1440]:
        page.set_viewport_size(dict(width=width, height=900))
        for mode in [0, 1]:
            methods.nth(mode).click()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
            chart = loc('#charts').bounding_box()
            assert chart['y']+chart['height'] < 900
            assert results() == (['Nearest A', 'Nearest B'] if not mode else ['Tie', 'Tie'])
            for i, fraction in enumerate([.5, 1, 1, .02] if not mode else [1]*4):
                length = bars.nth(i).bounding_box()['width']
                full = loc('.track').nth(i).bounding_box()['width']
                assert abs(length-full*fraction)<1
            page.screenshot(path=f'/tmp/{engine}-scaling-{mode}-{width}.png')
    methods.nth(2).click()
    assert results()==['Tie','Tie']
    assert '2.1213' in loc('#charts').inner_text()
    click('#advanced summary')
    click('#outlier')
    methods.nth(1).click()
    assert results()==['Nearest A','Nearest A']
    assert '0.05' in loc('#charts').inner_text()
    click('#reset')
    for _ in range(6):
        loc('#weight').press('ArrowRight')
    assert results()==['Tie','Nearest B']
    click('#reset')
    click('#constant')
    methods.nth(1).click()
    assert 'constant column' in loc('#minMath').inner_text()
    loc('#example').select_option(index=1)
    for _ in range(7):
        click('#next')
    assert loc('#memory').inner_text().endswith('0')
    click('#reset')
    inputs=loc('#docks input')
    inputs.first.fill('7')
    assert loc('#error').inner_text()
    inputs.first.fill('0')
    inputs.last.fill('0')
    assert results()==['Tie','Tie']
    assert bars.first.bounding_box()['width']==0
    assert 'Shared positions' in loc('#overlap').inner_text()
    click('#reset')
    for i, count in enumerate([6,8,17,6]):
        loc('#example').select_option(index=i)
        for _ in range(count):
            click('#next')
        assert loc('#memory').inner_text().endswith(['100','1','47.1405','1'][i])
        click('#back')
        assert loc('#memory').inner_text().endswith('—')
    loc('#task').select_option(index=3)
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
    methods.nth(1).click()
    saved['p']['weight']=-5
    loc('#load').set_input_files(dict(name='bad.json',mimeType='application/json',
                                      buffer=json.dumps(saved).encode()))
    page.wait_for_function("document.querySelector('#message').textContent.includes('Invalid')")
    assert results()==['Tie','Tie']
    loc('#load').set_input_files(path)
    page.wait_for_function("document.querySelector('#message').textContent.includes('restored')")
    page.reload()
    assert results()==['Nearest A','Nearest B']
    assert 'assisted' in loc('#summary').inner_text()
    assert page.evaluate("!!localStorage.getItem('cartographer-similarity-v1')")
    print(engine, 'scaling OK',flush=True)
