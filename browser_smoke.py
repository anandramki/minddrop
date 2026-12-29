from playwright.sync_api import sync_playwright
import subprocess, time, pathlib, os
server=subprocess.Popen(['python','-m','http.server','8766','--directory',str(pathlib.Path(__file__).resolve().parent)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(.5)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
  ctx=browser.new_context(viewport={'width':390,'height':844},permissions=['microphone'],accept_downloads=True)
  page=ctx.new_page(); errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto('http://localhost:8766');page.get_by_role('heading',name='Clear your mind.').wait_for()
  page.locator('#dump').fill('I need to follow up with the client about the proposal. I wonder if we could build a new sales strategy. I must renew the car insurance.')
  page.get_by_role('button',name='Drop thought').click(); page.wait_for_function("document.querySelectorAll('.thought').length===3")
  page.locator('#bottom-nav').get_by_role('button',name='Thoughts').click(); page.locator('#search').fill('insurance'); assert page.locator('#results .thought').count()==1
  page.locator('#results .thought').click(); page.locator('#resolve').click(); page.wait_for_timeout(200)
  page.locator('#bottom-nav').get_by_role('button',name='Insights').click(); assert '3 thought(s)' in page.locator('#view').inner_text()
  page.locator('#bottom-nav').get_by_role('button',name='Ask').click();page.locator('#question').fill('sales strategy');page.get_by_role('button',name='Search my thoughts').click();assert page.locator('#answer .thought').count()>0
  page.locator('#ask-ai').click();page.get_by_role('button',name='Use ChatGPT').click();assert 'sales strategy' in page.locator('#ai-prompt').input_value();page.locator('[data-close]').click()
  page.locator('#settings-button').click();page.locator('#theme').select_option('dark');assert page.locator('html').get_attribute('data-theme')=='dark'
  with page.expect_download() as d:page.locator('#backup').click()
  backup=d.value.path();assert pathlib.Path(backup).stat().st_size>100
  page.on('dialog',lambda d:d.dismiss() if 'live transcription' in d.message else d.accept());page.locator('#delete-all').click();page.wait_for_timeout(250)
  page.locator('#restore-file').set_input_files(backup);page.wait_for_function("document.querySelector('#toast').textContent==='Backup restored'")
  page.locator('#bottom-nav').get_by_role('button',name='Capture').click();page.locator('#record').click();page.wait_for_function("document.querySelector('#record').classList.contains('recording')");page.wait_for_timeout(1200);page.locator('#record').click();page.wait_for_function("document.querySelector('#toast').textContent.includes('Audio saved')")
  page.reload();page.wait_for_selector('.thought');assert 'Voice drop' in page.locator('#view').inner_text()
  page.wait_for_function("navigator.serviceWorker.controller!==null")
  ctx.set_offline(True);page.reload();page.wait_for_selector('.thought');assert 'Voice drop' in page.locator('#view').inner_text()
  page.locator('#dump').fill('Offline thought');page.get_by_role('button',name='Drop thought').click();page.wait_for_function("document.querySelector('.thought').textContent.includes('Offline thought')")
  page.screenshot(path='/tmp/minddrop-mobile.png');assert not errors,errors
  print('PASS: capture, splitting, classification, search, resolve, insights, AI prompt, theme, backup/restore, audio, reload, offline capture; no page errors.')
finally: server.terminate()
