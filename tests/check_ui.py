"""Offline regression and optional README captures using existing Chrome and Playwright."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
base=Path(__file__).resolve().parents[1]
url=(base/'index.html').as_uri()
capture='--screenshots' in sys.argv
full='--full' in sys.argv
with sync_playwright() as p:
    browser=p.chromium.launch(channel='chrome')
    issues=[]
    for w,h in [(1440,960),(390,844),(320,750)]:
        page=browser.new_page(viewport={'width':w,'height':h},reduced_motion='reduce')
        page.set_default_timeout(5000)
        page.on('pageerror',lambda e:issues.append((w,'page',str(e))))
        page.on('requestfailed',lambda r:issues.append((w,'resource',r.url)))
        page.on('request',lambda r:issues.append((w,'external',r.url)) if r.url.startswith('http') else None)
        page.goto(url)
        page.wait_for_selector('.chapter')
        def click(k): page.locator('[data-do="'+k+'"]:visible').first.click()
        def goto(route):
            page.evaluate("r=>{if(location.hash.slice(1)!==r){history.replaceState(null,'','#'+r);dispatchEvent(new Event('hashchange'))}}",route)
        def snap(name):
            if not capture: return
            page.evaluate('document.fonts.ready')
            page.mouse.move(0,0)
            page.screenshot(path=base/'docs'/(name+'.png'))
        if w==1440:snap('home')
        if w==390:snap('mobile')
        click('list')
        assert page.locator('.list .chapter').count()==10
        click('grid')
        page.locator('.hero .primary').click()
        page.wait_for_selector('.gloss')
        click('star')
        click('finish')
        page.locator('details.ds-note summary').last.click()
        page.locator('#note-content').fill('test $x^2$')
        page.wait_for_selector('#note-preview .katex')
        page.reload()
        assert page.locator('#note-content').input_value()=='test $x^2$'
        page.keyboard.press('Control+k')
        page.locator('#kw').fill('AVL')
        assert page.locator('#results a').count()>=3
        page.locator('#kw').fill('三叉链表')
        page.locator('#kw').press('Enter')
        page.wait_for_selector('.gloss .focused')
        assert '三叉链表' in page.locator('.gloss .focused').inner_text()
        goto('quiz/6')
        page.locator('.ds-index').first.click()
        page.wait_for_selector('.ds-opts')
        ans=page.evaluate('tests.find(x=>x.id===location.hash.split("/")[1]).correct')
        page.locator('.ds-opts button').nth((ans+1)%4).click()
        assert page.locator('.ds-feedback.miss').count()==1
        goto('quiz/0/wrong')
        assert page.locator('.ds-index').count()==1
        page.locator('.ds-index').first.click()
        page.locator('.ds-opts button').nth(ans).click()
        assert page.locator('.ds-feedback.miss').count()==0
        goto('quiz/0/wrong')
        assert page.locator('.ds-index').count()==0
        for chapter in [0,1,10]:
            goto('drill/'+str(chapter))
            assert page.locator('.ds-test').count()==10
            click('drill-submit')
            assert not page.locator('.ds-score').count()
            page.evaluate("""()=>{for(const row of document.querySelectorAll('.ds-test')){
              const idx=tests.find(t=>t.id===row.id.slice(6)).correct;
              row.querySelectorAll('button')[idx].click();
            }}""")
            click('drill-submit')
            assert page.locator('.ds-score strong').inner_text()=='100'
        goto('lab/stack')
        page.locator('#lab-seed').fill('4 12 7 35')
        page.locator('#lab-edit button').first.click()
        click('next')
        assert page.locator('#stat').inner_text().startswith('top = 1')
        assert '4' in page.locator('#picture').inner_text()
        click('zoom');click('zoom-next')
        assert page.locator('.zoom-scroll svg').count()==1
        click('close')
        click('prev')
        click('play')
        page.wait_for_function("document.querySelector('#seek').value==='2'")
        click('play')
        goto('lab/tree/1')
        for _ in range(4): click('next')
        assert 'D → B → E → A' in page.locator('#stat').inner_text()
        if w==390:snap('traversal')
        goto('lab/shortest')
        for _ in range(7):click('next')
        if w==1440:snap('graph')
        goto('drill/6')
        if w==1440:
            page.evaluate("""()=>{for(const row of document.querySelectorAll('.ds-test')){
                const idx=tests.find(t=>t.id===row.id.slice(6)).correct;
                row.querySelectorAll('button')[idx].click();
            }}""")
            click('drill-submit')
            snap('drill')
        goto('c/queue')
        click('core')
        assert 'int main(' not in page.locator('.src code').text_content()
        click('core')
        assert 'int main(' in page.locator('.src code').text_content()
        with page.expect_download() as dl:click('download')
        assert dl.value.suggested_filename=='queue.c'
        assert dl.value.path().read_text(encoding='utf8').strip()==page.locator('.src code').text_content().strip()
        click('theme')
        if w==1440:snap('code')
        click('theme')
        goto('learn/6.2')
        page.wait_for_selector('.katex')
        if w==1440:snap('lesson')
        task=page.evaluate('work.find(t=>t.id==="7-6")?.id||work.find(t=>traceView(t.id))?.id||work[0]?.id||null')
        if task:
            goto('task/'+task)
            click('hint')
            assert page.locator('#steps>.ds-step:visible').count()==1
            if w==1440:
                trace=page.locator('[data-book-trace]')
                if trace.count():
                    for _ in range(4):
                        next_step=trace.locator('button').last
                        if next_step.is_enabled():next_step.click()
                    trace.evaluate("e=>window.scrollTo(0,window.scrollY+e.getBoundingClientRect().top-95)")
                snap('exercise')
            click('full')
            assert page.locator('.ds-answer:visible').count()==1
            click('full')
            assert page.locator('#steps>*:visible').count()==0
        routes=page.evaluate("""full=>['home','labs','work','terms','quiz','review','review/10','review/0/miss','code','mine','quiz/8','lab/runs','lab/adj/1','question/c6','learn/1.5','c/avl',...(!full?[]:[
            ...lessons.map(x=>'learn/'+x.id),...templates.map(x=>'c/'+x.id),...labs.flatMap(x=>x.modes.map((_,i)=>'lab/'+x.id+'/'+i)),
            ...tests.map(x=>'question/'+x.id),...work.map(x=>'task/'+x.id)])]""",full)
        for r in routes:
            goto(r)
            issue=page.evaluate("""()=>{
              if(document.querySelector('.katex-error'))return [...document.querySelectorAll('.katex-error')].map(x=>x.title).join(';');
              if(document.body.scrollWidth>innerWidth+1)return 'overflow '+document.body.scrollWidth;
              if(!document.querySelector('#content').innerText)return 'empty';
              if(location.hash.startsWith('#question/'))document.querySelector('.ds-opts button').click();
              if(location.hash.startsWith('#task/')){
                const id=location.hash.slice(6);
                const has=traceView(id)||traceView(id.split('-').slice(0,2).join('-'));
                if(Boolean(has)!==Boolean(document.querySelector('[data-book-trace]')))return 'trace mismatch';
                document.querySelector('[data-do=full]').click();
              }
              if(document.querySelector('.katex-error'))return [...document.querySelectorAll('.katex-error')].map(x=>x.title).join(';');
              if(document.body.scrollWidth>innerWidth+1)return 'after action overflow '+document.body.scrollWidth;
              const article=document.querySelector('article')?.cloneNode(true);
              if(article){
                article.querySelectorAll('.katex,pre,code,textarea,details,svg').forEach(e=>e.remove());
                const leftover=article.textContent.match(/.{0,20}(?:[$]|⟦ds).{0,25}/g);
                if(leftover)return 'unrendered '+leftover.slice(0,3).join(' ');
              }
              return '';
            }""")
            if issue:issues.append((w,r,issue))
        page.evaluate("""()=>{
          const traces=[...new Set(work.map(t=>traceView(t.id)?t.id:t.id.split('-').slice(0,2).join('-')).filter(id=>traceView(id)))];
          if(traces.length<10)throw Error('unexpected trace count');
          for(const id of traces){
            document.querySelector('#content').innerHTML='<article>'+traceView(id)+'</article>';
            let last=()=>document.querySelector('[data-book-trace] button:last-child');
            if(!last())throw Error('missing trace '+id);
            let f=0;
            while(!last().disabled){
              last().click();
              if(/undefined|NaN/.test(document.querySelector('[data-book-trace]').innerHTML))throw Error('bad frame '+id);
              if(document.body.scrollWidth>innerWidth+1)throw Error('overflow '+id);
              if(++f>200)throw Error('frame loop '+id);
            }
          }
        }""")
        page.close()
        print(w,len(routes),'pages checked',flush=True)
    browser.close()
    assert not issues,(len(issues),issues[:50])
    print('OK')
