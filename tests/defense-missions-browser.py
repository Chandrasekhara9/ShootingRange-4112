import asyncio
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  page=await b.new_page(viewport={'width':1440,'height':1050});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto('http://localhost:4200',wait_until='domcontentloaded')
  async def click(name):await page.get_by_role('button',name=name,exact=True).click(no_wait_after=True)
  await click('Missions');await click('Defense shooting')
  async def engine():
   await page.wait_for_function('document.querySelector("[data-defense-model]")?.textContent.includes("3D")&&!document.querySelector("[data-defense-model]")?.textContent.includes("Loading")',timeout=90000)
   await page.evaluate('''()=>{let f=document.querySelector('.mission-viewport .three-host');let fiber=f[Object.keys(f).find(k=>k.startsWith('__reactFiber'))];while(fiber){let h=fiber.memoizedState;while(h){if(h.memoizedState?.current?.renderer){window.d=h.memoizedState.current;return;}h=h.next;}fiber=fiber.return;}}''')
   await page.wait_for_function('d.modelReady&&d.combat.enemies.every(x=>x.actor.ready)',timeout=90000)
  await engine()
  assert await page.locator('.mission-levels button:disabled').count()==9
  await page.screenshot(path='/home/user/shooting-range/defense-missions-desktop.png')
  result=await page.evaluate('''()=>{let c=d.combat;let z=c.enemies[0].actor.group.position.z;c.setCover(true);for(let i=0;i<140;i++)c.update(.05,false,'Casual');return {advance:c.enemies[0].actor.group.position.z>z,incoming:c.state.incoming,health:c.state.health};}''')
  assert result['advance'] and result['incoming']>0 and result['health']==100,result
  await page.evaluate('''()=>{let c=d.combat;c.setCover(false);for(let i=0;i<100;i++)c.update(.05,false,'Casual');}''')
  assert await page.evaluate('d.combat.state.health')<100
  await click('Pause');before=await page.evaluate('d.combat.enemies[0].actor.group.position.z')
  await page.wait_for_timeout(300)
  assert before==await page.evaluate('d.combat.enemies[0].actor.group.position.z')
  await click('Resume mission')
  await page.evaluate('''()=>{let c=d.combat;c.state.integrity=25;c.setCover(true);c.enemies[0].actor.group.position.z=d.camera.position.z-1;c.update(.05,false,'Casual');}''')
  await page.get_by_text('Position overrun.',exact=True).wait_for()
  assert await page.evaluate('JSON.parse(localStorage.getItem("range-defense-missions-v1"))')==0
  await click('Retry defense mission');await engine()
  await page.wait_for_function('!d.paused&&!d.combat.state.gameOver')
  for _ in range(3):
   await page.evaluate('''()=>{d.combat.setCover(false);d.scene.updateMatrixWorld(true);let h=d.combat.hitboxes.find(x=>x.userData.zone==='head');let p=h.getWorldPosition(d.camera.position.clone()).project(d.camera);d.pointer.set(p.x,p.y);d.lastShot=0;d.fire();}''')
   await page.wait_for_timeout(150)
   if await page.evaluate('d.combat.state.defeated>=1'):break
  await page.wait_for_function('d.combat.state.defeated===1')
  for level in range(10):
   await engine()
   await page.evaluate('''goal=>{let c=d.combat;c.setCover(true);while(c.state.defeated<goal){let h=c.hitboxes[0];if(h)c.hit(h,1000);else {c.update(3,false,'Casual');} if(c.state.gameOver)throw Error('Unexpected game over');}}''',3+level*2)
   await page.get_by_text('DEFENSE COMPLETE',exact=True).wait_for()
   assert await page.evaluate('JSON.parse(localStorage.getItem("range-defense-missions-v1"))')==level+1
   if level<9:await click('Next defense mission')
  await page.get_by_text('Defense campaign complete.',exact=True).wait_for()
  await click('Target shooting')
  assert await page.locator('.mission-levels button:disabled').count()==9
  await click('Defense shooting');await engine()
  assert await page.locator('.mission-levels button:disabled').count()==0
  await page.set_viewport_size({'width':390,'height':844})
  assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  await page.screenshot(path='/home/user/shooting-range/defense-missions-mobile.png')
  await page.reload(wait_until='domcontentloaded');await click('Missions');await click('Defense shooting');await engine()
  assert await page.locator('.mission-levels button:disabled').count()==0
  assert not errors,errors
  print('PASS: both mission choices, incoming fire/cover/damage, advancing attackers, breach failure/retry, actual headshot, 10 defense goals/unlocks, independent saved progress and mobile')
  await b.close()
asyncio.run(asyncio.wait_for(main(),300))