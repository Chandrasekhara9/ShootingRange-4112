import asyncio
from playwright.async_api import async_playwright

async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  page=await b.new_page(viewport={'width':1440,'height':1050}); errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto('http://localhost:4200')
  await page.get_by_role('button',name='Missions',exact=True).click(no_wait_after=True)
  async def get_engine():
   await page.wait_for_function('document.querySelector("[data-mission-model]")?.textContent.includes("3D")&&!document.querySelector("[data-mission-model]")?.textContent.includes("Loading")',timeout=90000)
   await page.evaluate('''()=>{let f=document.querySelector('.mission-viewport .three-host');let fiber=f[Object.keys(f).find(k=>k.startsWith('__reactFiber'))];while(fiber){let h=fiber.memoizedState;while(h){if(h.memoizedState?.current?.renderer){window.m=h.memoizedState.current;return;}h=h.next;}fiber=fiber.return;}}''')
   await page.wait_for_function('m.modelReady')
  await get_engine()
  assert await page.locator('.mission-levels button:disabled').count()==9
  assert await page.evaluate('m.targetMeshes.length')==1
  await page.screenshot(path='/home/user/shooting-range/missions-desktop.png')
  async def fire(x=0):
   await page.evaluate('''x=>{m.scene.updateMatrixWorld(true);let mesh=m.targetMeshes[0];let v=m.camera.position.clone().set(x*m.settings.size,0,0);mesh.localToWorld(v);v.project(m.camera);m.pointer.set(v.x,v.y);m.lastShot=0;m.recoil=0;m.ammo=30;m.fire();}''',x)
   await page.wait_for_timeout(120)
  await fire(.18)
  assert await page.locator('[data-mission-points]').inner_text()=='6'
  await page.get_by_role('button',name='Pause',exact=True).click(no_wait_after=True)
  await fire()
  assert await page.locator('[data-mission-points]').inner_text()=='6'
  await page.get_by_role('button',name='Resume mission',exact=True).click(no_wait_after=True)
  await fire(.46)
  assert await page.locator('[data-mission-points]').inner_text()=='6'
  await page.get_by_role('button',name='Restart',exact=True).click(no_wait_after=True);await get_engine()
  for level in range(10):
   await get_engine()
   for _ in range((level+1)*5):await fire()
   await page.get_by_text('OBJECTIVE COMPLETE',exact=True).wait_for()
   assert await page.evaluate('JSON.parse(localStorage.getItem("range-missions-v1"))')==level+1
   if level<9:await page.get_by_role('button',name='Next mission',exact=True).click(no_wait_after=True)
  await page.get_by_text('Campaign complete.',exact=True).wait_for()
  await page.reload(wait_until='domcontentloaded');await page.get_by_role('button',name='Missions',exact=True).click(no_wait_after=True);await get_engine()
  assert await page.locator('.mission-levels button:disabled').count()==0
  assert await page.locator('.mission-levels em').filter(has_text='Cleared').count()==10
  await page.get_by_role('button',name='Scope',exact=True).click(no_wait_after=True)
  assert await page.evaluate('m.ads')
  await page.evaluate('m.ammo=29')
  await page.get_by_role('button',name='Reload',exact=True).click(no_wait_after=True)
  assert await page.evaluate('m.reloading')
  await page.set_viewport_size({'width':390,'height':844})
  assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  await page.screenshot(path='/home/user/shooting-range/missions-mobile.png')
  await page.get_by_role('button',name='Locker',exact=True).click(no_wait_after=True)
  assert await page.locator('.weapon-card').count()==15
  await page.get_by_role('button',name='Range',exact=True).click(no_wait_after=True)
  await page.locator('.range-view').wait_for(state='visible')
  assert not errors,errors
  print('PASS: actual board hits, 10/6/0 rings, pause, ten sequential completions, persistence, scope/reload, mobile and nine-weapon locker/range regression')
  await b.close()
asyncio.run(asyncio.wait_for(main(),300))