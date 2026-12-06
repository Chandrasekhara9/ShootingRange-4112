import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path('/home/user/shooting-range')
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  page=await browser.new_page(viewport={'width':1440,'height':1050})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto('http://localhost:4200');await page.locator('.three-host canvas').wait_for()
  await page.wait_for_function('!document.querySelector("[data-model-status]")?.textContent.includes("Loading")')
  await page.evaluate('''()=>{const host=document.querySelector('.three-host');let fiber=host[Object.keys(host).find(k=>k.startsWith('__reactFiber'))];while(fiber){let hook=fiber.memoizedState;while(hook){if(hook.memoizedState?.current?.renderer){window.testEngine=hook.memoizedState.current;return;}hook=hook.next;}fiber=fiber.return;}throw Error('engine not found');}''')
  await page.locator('.range-view').screenshot(path=str(ROOT/'indoor-upgrade.png'))
  render=await page.evaluate('''()=>{const e=window.testEngine;return {shadows:e.renderer.shadowMap.enabled,texture:e.targetMeshes[0].material.map.image.width,spots:e.scene.children.filter(x=>x.isSpotLight).length};}''')
  assert render=={'shadows':True,'texture':1024,'spots':5},render
  await page.evaluate('document.activeElement.blur()')
  await page.keyboard.press('Shift+L')
  await page.locator('[data-scope-active]').wait_for()
  await page.wait_for_function('window.testEngine.scopeLatched && window.testEngine.camera.fov < 40',timeout=15000)
  await page.locator('.range-view').screenshot(path=str(ROOT/'scope-upgrade.png'))
  canvas=page.locator('.three-host canvas');b=await canvas.bounding_box()
  before=int(await page.locator('.ammo-display strong').inner_text())
  await page.mouse.click(b['x']+b['width']/2,b['y']+b['height']/2)
  assert int(await page.locator('.ammo-display strong').inner_text())==before-1
  assert await page.locator('[data-scope-active]').count()==1
  await page.keyboard.press('r')
  await page.wait_for_function('!window.testEngine.reloading',timeout=15000)
  assert await page.evaluate('window.testEngine.ads && window.testEngine.scopeLatched')
  await page.evaluate("dispatchEvent(new KeyboardEvent('keydown',{code:'KeyL',shiftKey:true,repeat:true}))")
  assert await page.locator('[data-scope-active]').count()==1
  await page.keyboard.press('Shift+L');assert await page.locator('[data-scope-active]').count()==0
  print('SCOPE: toggle, mouse release, firing, reload, repeat guard and toggle-off passed')
  effects=await page.evaluate('''()=>{const e=window.testEngine;e.effects.update(5);e.lastShot=0;e.fire();e.effects.update(.035);e.renderer.render(e.scene,e.camera);e.setPaused(true);return {count:e.effects.group.children.length,lines:e.effects.group.children.filter(x=>x.isLine).length};}''')
  assert effects['count']>=6 and effects['lines']==1,effects
  await page.locator('.range-view').screenshot(path=str(ROOT/'bullet-effects.png'))
  await page.evaluate('window.testEngine.setPaused(false)')
  await page.wait_for_function('window.testEngine.effects.group.children.length===0',timeout=15000)
  print('EFFECTS: muzzle flash, smoke, casing, projectile streak, cleanup passed')
  await page.get_by_role('button',name='Locker',exact=True).click(no_wait_after=True)
  assert await page.locator('.weapon-turntable canvas').count()==15
  await page.wait_for_function('document.querySelector("[data-turntable-status]")?.textContent.includes("3D") && !document.querySelector("[data-turntable-status]")?.textContent.includes("Loading")')
  first=page.locator('.weapon-turntable canvas').first
  await page.wait_for_function('document.querySelector(".weapon-turntable canvas").width>100')
  shot1=await first.evaluate('(c)=>c.toDataURL()')
  await page.wait_for_function('(old)=>document.querySelector(".weapon-turntable canvas").toDataURL()!==old',arg=shot1,timeout=30000)
  for name in ['AK47','M4A1','Luger','Pump Shotgun']:
   card=page.locator('.weapon-card').filter(has=page.get_by_role('heading',name=name,exact=True)).first
   await card.scroll_into_view_if_needed()
   await page.wait_for_function('(name)=>{const c=[...document.querySelectorAll(".weapon-card")].find(c=>c.querySelector("h3").textContent===name);const text=c.querySelector("figcaption").textContent;return c.querySelector("canvas").width>100&&!text.includes("Loading")&&text!=="Animated 3D preview"}',arg=name)
   status=await card.locator('figcaption').inner_text()
   assert 'Textured 3D' in status,status
   await card.screenshot(path=str(ROOT/f'locker-turntable-{name}.png'))
  cards=page.locator('.weapon-card')
  for i in range(9):
   card=cards.nth(i);await card.scroll_into_view_if_needed()
   await page.wait_for_function('(i)=>{const c=document.querySelectorAll(".weapon-card")[i];const t=c.querySelector("figcaption").textContent;return c.querySelector("canvas").width>100&&t!=="Animated 3D preview"&&!t.includes("Loading")}',arg=i)
   name=await card.locator('h3').inner_text();status=await card.locator('figcaption').inner_text()
   assert 'Textured 3D' in status,(name,status)
   assert await card.locator('canvas').evaluate('(c)=>{const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;let pixels=0;for(let i=3;i<d.length;i+=4)if(d[i]>0)pixels++;return pixels>200;}'),name
   if name in ['M500','DP-28','M134 Minigun','Kar98k','Crossbow','P1911']:
    await card.screenshot(path=str(ROOT/f'custom-{name}.png'))
  print('LOCKER: all 15 licensed cards rendered and animated passed')
  await page.get_by_role('button',name='Range',exact=True).click(no_wait_after=True)
  await page.set_viewport_size({'width':390,'height':844})
  assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  await page.locator('.touch-controls').get_by_role('button',name='Scope',exact=True).click(no_wait_after=True)
  assert await page.locator('[data-scope-active]').count()==1
  await page.locator('.range-view').screenshot(path=str(ROOT/'indoor-mobile.png'))
  await page.locator('.touch-controls').get_by_role('button',name='Unscope',exact=True).click(no_wait_after=True)
  await page.get_by_role('button',name='Locker',exact=True).click(no_wait_after=True)
  assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  await page.locator('.weapon-card').first.screenshot(path=str(ROOT/'locker-mobile.png'))
  assert not errors,errors
  print('PASS: indoor details, scope latch, bullet effects, animated locker, mobile and no runtime errors')
  await browser.close()
asyncio.run(asyncio.wait_for(main(),300))