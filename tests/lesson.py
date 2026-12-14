from pathlib import Path
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'index.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--no-sandbox'])
    for width in (390,1280):
        page=browser.new_page(viewport={'width':width,'height':850})
        errors=[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.goto(url)
        page.set_default_timeout(3000)
        click=lambda name:page.locator('#'+name).click()
        for i,answer in enumerate([1,2,0,1,2,0,1]):
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            buttons=page.locator('.active .quiz button')
            buttons.nth((answer+1)%3).click()
            assert 'Try again' in page.locator('.active .quiz output').inner_text()
            buttons.nth(answer).click()
            if i==2:
                click('seed')
                assert page.locator('#add').is_disabled()
                click('query')
                assert 'Tea (3), Coffee (2)' in page.inner_text('#result')
                page.reload()
                click('add')
                click('query')
                assert page.inner_text('#result').endswith('Coffee (2)')
                assert '13' in page.inner_text('tbody')
            if i==3:
                page.select_option('#key','p2')
                assert 'Shard B' in page.inner_text('#route')
                for name in ['stale','strong','heal']:click(name)
            if i==4:
                click('commit')
                assert '12' in page.inner_text('#transfer')
                click('rollback')
                assert '13' in page.inner_text('#transfer')
            for field in page.locator('.active textarea').all():field.fill('Test response')
            if i<6:click('next')
        assert '7 / 7' in page.inner_text('#count')
        with page.expect_download() as download:click('download')
        report=download.value.path().read_text()
        assert all(x in report for x in ['Activities complete','"stock":13','Test response','Isolated local read = 3'])
        page.on('dialog',lambda d:d.accept())
        click('clear')
        page.wait_for_function("document.querySelector('progress').value===0")
        assert not errors,errors
        print(width,'passed')
        page.close()
    browser.close()
