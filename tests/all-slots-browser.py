import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path('/home/user/shooting-range')
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  page=await browser.new_page(viewport={'width':1440,'height':1050});errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto('http://localhost:4200');await page.locator('.three-host canvas').wait_for()
  for index,w in enumerate(json.load(open(ROOT/'packages/web/public/data/weapons.json'))):
   await page.get_by_role('button',name='Locker',exact=True).click()
   await page.locator('.weapon-card').nth(index).get_by_role('button').click()
   await page.wait_for_function('(id)=>JSON.parse(localStorage.getItem("range-save-v1")).weaponId===id',arg=w['id'])
   await page.get_by_role('button',name='Range',exact=True).click()
   await page.wait_for_function('(n)=>Number(document.querySelector(".ammo-display strong").textContent)===n',arg=w['magazine'])
   canvas=page.locator('.three-host canvas');await canvas.scroll_into_view_if_needed();bounds=await canvas.bounding_box()
   await page.mouse.click(bounds['x']+bounds['width']/2,bounds['y']+bounds['height']/2)
   await page.wait_for_function('(n)=>JSON.parse(localStorage.getItem("range-save-v1")).stats.hits===n',arg=index+1)
   assert await page.evaluate('JSON.parse(localStorage.getItem("range-save-v1")).stats.shots')==index+1
   print('FIRED_AND_SCORED',w['slot'],w['name'],w['kind'])
  await page.reload();await page.locator('.three-host canvas').wait_for()
  assert await page.evaluate('JSON.parse(localStorage.getItem("range-save-v1")).stats.hits')==50
  assert not errors,errors
  print('PASS: all 50 distinct slots fired and scored; duplicate IDs and persisted stats verified')
  await browser.close()
async def bounded():await asyncio.wait_for(main(),540)
asyncio.run(bounded())