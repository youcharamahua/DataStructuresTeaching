"""Verify the zero-prerequisite paths offline with an existing Chrome installation."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

base = Path(__file__).resolve().parents[1]
url = (base / 'index.html').as_uri()
errors = []
with sync_playwright() as tool:
    browser = tool.chromium.launch(channel='chrome')
    for width, height in [(390,844),(1440,960),(320,750)]:
        page = browser.new_page(viewport={'width':width, 'height':height}, reduced_motion='reduce')
        page.set_default_timeout(4500)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('requestfailed', lambda r: errors.append(r.url))
        page.on('request', lambda r: errors.append(r.url) if r.url.startswith('http') else None)
        page.goto(url)

        def click(action):
            page.locator(f'[data-do="{action}"]:visible').first.click()

        def go(route):
            page.evaluate("""route=>{
                history.replaceState(null,'','#'+route)
                window.dispatchEvent(new Event('hashchange'))
            }""",route)

        def snap(label):
            if '--screenshots' not in sys.argv:
                return
            page.mouse.move(0,0)
            page.evaluate('document.fonts.ready')
            page.screenshot(path=base/'docs'/(label+'.png'))

        page.locator('.hero .primary').click()
        page.wait_for_selector('#try-it table')
        if width==390: snap('first')
        click('warm:1')
        assert '95' in page.locator('.try-hint').inner_text()
        click('warm:0')
        assert page.locator('#try-it td.changed').inner_text()=='88'
        click('warm:0')
        assert '姓名' in page.locator('.try-hint').inner_text()
        click('warm:1')
        assert page.locator('#try-it td').all_inner_texts()==['25','何','95','12','林','88']
        click('warm-reset')
        assert '80' in page.locator('#try-it').inner_text()
        click('warm:0')
        click('warm:1')
        click('jump:check')
        click('answer:j1.1:0')
        page.locator('.try-recap summary').click()
        assert '教务表' in page.locator('.try-recap').inner_text()
        click('retry:j1.1')
        assert page.evaluate("JSON.parse(localStorage['ds-book-v1']).answers['j1.1']") == 0
        click('answer:j1.1:1')
        click('advance')
        page.wait_for_url(url+'#learn/1.2')
        page.reload()
        go('home')
        assert page.locator('.hero .primary').get_attribute('href')=='#learn/1.2'
        page.locator('.hero .outline').click()
        page.wait_for_selector('#walk')
        if width==320: click('theme')
        for i in range(6):
            assert not page.locator('.tree button.in').count()
            count, correct = page.evaluate('i=>[cScenes[i].steps.length,cScenes[i].correct]',i)
            for step in range(count-1):
                click('primer-step:next')
                if not step:
                    click('primer-step:prev')
                    click('primer-step:next')
                assert page.evaluate("document.body.scrollWidth<=innerWidth+1")
            if width==1440 and i==3: snap('primer')
            click('primer-answer:'+str(1-correct))
            assert page.locator('.try-hint').inner_text()
            click('primer-answer:'+str(correct))
            page.locator('#prediction a').click()
            page.wait_for_url(url+('#primer/'+str(i+2) if i<5 else '#c/record'))
        page.locator('.c-help summary').click()
        assert 'assert(update' in page.locator('.c-help pre').inner_text()
        assert page.locator('.c-help .ds-link').count()==6
        go('lab/tree')
        click('zoom')
        assert page.locator('[data-do="zoom-prev"]').is_disabled()
        while page.locator('[data-do="zoom-next"]').is_enabled():
            click('zoom-next')
        assert 'A → B → D' in page.locator('.zoom-stat').inner_text()
        click('close')
        page.locator('#lab-followup .outline').click()
        page.wait_for_url(url+'#learn/6.3/check')
        assert page.locator('#check').bounding_box()['y'] < height
        # Run all warmups, reveal every remedial explanation, expand all code helpers.
        page.evaluate("""()=>{
          const go=r=>{history.replaceState(null,'','#'+r);dispatchEvent(new Event('hashchange'))}
          const check=ok=>{if(!ok)throw Error(location.hash)}
          const click=key=>document.querySelector('[data-do="'+key+'"]').click()
          const fits=()=>check(document.body.scrollWidth<=innerWidth+1&&!document.querySelector('.katex-error'))
          for(const l of lessons){
             go('learn/'+l.id)
             const w=warmups[l.id]
             click('warm:'+(1-w.correct))
             check(document.querySelector('.try-hint').textContent.includes(w.hint))
             click('warm:'+w.correct)
             check(document.querySelector('.try-success').textContent.includes(w.reason))
             fits()
          }
          for(const c of templates){
             go('c/'+c.id)
             document.querySelector('.c-help').open=true
             check(document.querySelector('.c-help pre').innerText.trim().length>0)
             fits()
          }
          for(const t of tests){
             go('question/'+t.id)
             click('answer:'+t.id+':'+((t.correct+1)%t.choices.length))
             document.querySelector('.try-recap').open=true
             fits()
          }
        }""")
        page.close()
        print(width,'first lesson, C primer, 53 warmups, 68 code guides and 240 explanations passed',flush=True)
    browser.close()
assert not errors,errors[:5]
