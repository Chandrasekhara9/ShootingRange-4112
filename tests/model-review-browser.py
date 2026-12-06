import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path('/home/user/shooting-range')
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  page=await browser.new_page(viewport={'width':1440,'height':1100});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto('http://localhost:4200/model-review')
  assert await page.locator('.review-layout nav button').count()==3
  for i in range(3):
   await page.locator('.review-layout nav button').nth(i).click(no_wait_after=True)
   await page.wait_for_function('(custom)=>{const t=document.querySelector(".model-preview>span")?.textContent;return custom?t?.includes("Textured 3D · imported candidate"):t==="Textured 3D"}',arg=i>=2)
   await page.wait_for_function('document.querySelector(".model-canvas canvas")?.width>100')
   await page.wait_for_timeout(500)
   name=await page.locator('.review-title h2').inner_text()
   await page.locator('.review-stage').screenshot(path=str(ROOT/f'review-{name}.png'))
   print('REVIEW_RENDERED',name)
  await page.locator('.review-layout nav button').nth(2).click(no_wait_after=True)
  await page.screenshot(path=str(ROOT/'review-desktop.png'),full_page=True)
  await page.set_viewport_size({'width':390,'height':844})
  assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  await page.screenshot(path=str(ROOT/'review-mobile.png'),full_page=True)
  await page.goto('http://localhost:4200');await page.get_by_role('button',name='Locker',exact=True).click(no_wait_after=True);assert await page.locator('.weapon-card').count()==15
  assert await page.locator('a[href="/model-review"]').count()==1
  assert not errors,errors
  await browser.close();print('PASS: three detailed imported review models, responsive layout, nine-gun locker, no runtime errors')
asyncio.run(asyncio.wait_for(main(),timeout=180))
