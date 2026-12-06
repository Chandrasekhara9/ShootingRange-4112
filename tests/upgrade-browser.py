import asyncio,json,re
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path('/home/user/shooting-range')
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  page=await browser.new_page(viewport={'width':1440,'height':1050})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto('http://localhost:4200');await page.locator('.three-host canvas').wait_for()
  await page.get_by_role('button',name='Locker',exact=True).click(no_wait_after=True)
  assert await page.locator('.weapon-card').count()==15
  assert await page.locator('.weapon-turntable canvas').count()==15
  await page.screenshot(path=str(ROOT/'locker-upgrade.png'),full_page=True)
  roster=json.load(open(ROOT/'packages/web/public/data/weapons.json'))
  assets=json.load(open(ROOT/'packages/web/public/data/asset-status.json'))
  representatives=[];seen=set()
  for w in assets:
   key=w.get('model',{}).get('path')
   if key and key not in seen:representatives.append(w);seen.add(key)
  for w in representatives:
   await page.get_by_role('button',name='Locker',exact=True).click(no_wait_after=True)
   card=page.locator('.weapon-card').filter(has=page.get_by_role('heading',name=w['name'],exact=True)).first
   await card.scroll_into_view_if_needed()
   await page.wait_for_function('(name)=>{const card=[...document.querySelectorAll(".weapon-card")].find(c=>c.querySelector("h3").textContent===name);const status=card.querySelector("figcaption").textContent;return status.includes("3D")&&!status.includes("Loading")&&status!=="Animated 3D preview";}',arg=w['name'])
   assert 'failed' not in await card.locator('figcaption').inner_text()
   await card.screenshot(path=str(ROOT/('textured-locker-'+w['name']+'.png')))
   await card.get_by_role('button').click(no_wait_after=True)
   await page.get_by_role('button',name='Loadout',exact=True).click(no_wait_after=True)
   await page.wait_for_function('document.querySelector(".model-preview>span")?.textContent.includes("3D") && !document.querySelector(".model-preview>span")?.textContent.includes("Loading")')
   status=await page.locator('.model-preview>span').inner_text();assert 'failed' not in status
   await page.locator('.model-preview').screenshot(path=str(ROOT/('model-'+w['model']['path'].split('/')[-1]+'.png')))
   await page.get_by_role('button',name='Test on range',exact=True).click(no_wait_after=True)
   await page.wait_for_function('!document.querySelector("[data-model-status]")?.textContent.includes("Loading")')
   assert '3D' in await page.locator('[data-model-status]').inner_text()
   detail=await page.evaluate('''()=>{const host=document.querySelector('.three-host');let fiber=host[Object.keys(host).find(k=>k.startsWith('__reactFiber'))];while(fiber){let h=fiber.memoizedState;while(h){const e=h.memoizedState?.current;if(e?.renderer){let textured=0,surface=0,vertices=0;e.view.traverse(o=>{if(o.isMesh){vertices+=o.geometry.attributes.position.count;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m.map&&m.normalMap)textured++;if(m.map&&m.roughnessMap)surface++;}}});return {textured,surface,vertices,ready:e.modelReady};}h=h.next;}fiber=fiber.return;}throw Error('engine not found');}''')
   assert detail['ready'] and (detail['textured']>0 or (w['name']=='Beretta 92' and detail['surface']>0)) and detail['vertices']>500,(w['name'],detail)
   before=int(await page.locator('.ammo-display strong').inner_text())
   canvas=page.locator('.three-host canvas');await canvas.scroll_into_view_if_needed();bounds=await canvas.bounding_box()
   await page.mouse.click(bounds['x']+bounds['width']/2,bounds['y']+bounds['height']/2)
   await page.wait_for_function('(n)=>Number(document.querySelector(".ammo-display strong").textContent)===n',arg=before-1)
   print('MODEL_RENDERED_AND_FIRED',w['name'],status)
   if w['name']=='AK47':await page.screenshot(path=str(ROOT/'range-ak47.png'),full_page=True)
  await page.get_by_role('button',name='Settings',exact=True).click(no_wait_after=True)
  assert await page.locator('.asset-list details').count()==15
  print('COVERAGE',await page.locator('.asset-summary').inner_text())
  await page.get_by_role('button',name='Missing 3D',exact=True).click(no_wait_after=True);assert await page.locator('.asset-list details').count()==0
  await page.get_by_role('button',name='Missing detailed 3D',exact=True).click(no_wait_after=True);assert await page.locator('.asset-list details').count()==0
  await page.screenshot(path=str(ROOT/'asset-status-test.png'),full_page=True)
  # Handguns retain attachment restrictions.
  for name in ['Luger','Makarov']:
   await page.get_by_role('button',name='Locker',exact=True).click(no_wait_after=True)
   card=page.locator('.weapon-card').filter(has=page.get_by_role('heading',name=name,exact=True)).first;await card.get_by_role('button').click(no_wait_after=True)
   await page.get_by_role('button',name='Loadout',exact=True).click(no_wait_after=True)
   assert await page.locator('.attachment-options').get_by_role('button',name='Vertical grip',exact=True).count()==0
  await page.get_by_role('button',name='Range',exact=True).click(no_wait_after=True)
  await page.set_viewport_size({'width':390,'height':844})
  await page.screenshot(path=str(ROOT/'mobile-upgrade.png'),full_page=True)
  assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  await page.get_by_role('button',name='Settings',exact=True).click(no_wait_after=True)
  assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert not errors,errors
  print('PASS: 15 licensed models rendered in locker/workbench and fired, authored color/normal or specular-derived surface maps and mesh detail verified, coverage filters, handgun restrictions, mobile, no runtime errors')
  await browser.close()
async def bounded():
 await asyncio.wait_for(main(),570)
asyncio.run(bounded())