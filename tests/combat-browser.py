import asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path('/home/user/shooting-range')
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  page=await browser.new_page(viewport={'width':1440,'height':1050})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto('http://localhost:4200');await page.locator('.three-host canvas').wait_for()
  await page.get_by_label('Training mode').select_option('Combat waves')
  await page.get_by_role('button',name='Realistic',exact=True).click()
  await page.wait_for_function('document.querySelector("[data-character-status]")?.textContent.includes("Licensed human")',timeout=90000)
  await page.locator('.range-view').screenshot(path=str(ROOT/'combat-realistic.png'))
  print('REALISTIC_RENDERED')
  await page.wait_for_function('Number(document.querySelector("[data-health]").dataset.health)<100',timeout=30000)
  print('RETURN_FIRE_DAMAGE',await page.locator('[data-health]').get_attribute('data-health'))
  await page.get_by_role('button',name='Take cover',exact=True).click()
  health=await page.locator('[data-health]').get_attribute('data-health')
  await page.wait_for_timeout(4500)
  assert await page.locator('[data-health]').get_attribute('data-health')==health
  print('COVER_BLOCKS_DAMAGE')
  await page.get_by_role('button',name='Pause session',exact=True).click()
  health=await page.locator('[data-health]').get_attribute('data-health')
  await page.wait_for_timeout(1500)
  assert await page.locator('[data-health]').get_attribute('data-health')==health
  await page.locator('.game-toolbar').get_by_role('button',name='Resume session',exact=True).click()
  await page.locator('.combat-controls').get_by_role('button',name='Restart combat',exact=True).click()
  assert await page.locator('[data-health]').get_attribute('data-health')=='100'
  await page.get_by_role('button',name='Stylized',exact=True).click()
  await page.locator('.range-view').screenshot(path=str(ROOT/'combat-stylized.png'))
  print('STYLIZED_RENDERED')
  await page.evaluate('''()=>{
   const host=document.querySelector('.three-host');
   let fiber=host[Object.keys(host).find(k=>k.startsWith('__reactFiber'))];
   while(fiber){let hook=fiber.memoizedState;while(hook){if(hook.memoizedState?.current?.combat){window.testEngine=hook.memoizedState.current;return;}hook=hook.next;}fiber=fiber.return;}
   throw new Error('Test engine ref not found');
  }''')
  await page.locator('.three-host canvas').scroll_into_view_if_needed()
  for i in range(3):
   coords=await page.evaluate('''()=>{const e=window.testEngine;const box=e.combat.hitboxes.find(b=>b.userData.zone==='head');e.scene.updateMatrixWorld(true);const p=box.getWorldPosition(e.camera.position.clone()).project(e.camera);const r=e.renderer.domElement.getBoundingClientRect();return {x:r.x+(p.x+1)*r.width/2,y:r.y+(1-p.y)*r.height/2};}''')
   await page.mouse.click(coords['x'],coords['y'])
   await page.wait_for_timeout(180)
  await page.wait_for_function('Number(document.querySelector("[data-defeated]").dataset.defeated)>0')
  print('UI_ENEMY_HIT_AND_DEFEATED')
  # Incoming shot is aimed at a snapshot; dodge changes current position before impact.
  dodged=await page.evaluate('''()=>{const e=window.testEngine;e.restartCombat();const enemy=e.combat.enemies[0];e.combat.fire(enemy,'Expert');e.dodge(1);return true;}''')
  await page.wait_for_timeout(1000)
  assert dodged and await page.locator('[data-health]').get_attribute('data-health')=='100'
  print('UI_DODGE_AVOIDS_SHOT')
  await page.evaluate("()=>{const e=window.testEngine;e.restartCombat();for(let i=0;i<3000&&!e.combat.state.gameOver;i++)e.combat.update(.05,false,'Expert');}")
  await page.locator('.combat-game-over').wait_for()
  await page.locator('.combat-game-over').get_by_role('button',name='Restart combat',exact=True).click()
  assert await page.locator('[data-health]').get_attribute('data-health')=='100'
  print('UI_GAME_OVER_AND_RESTART')
  # Deterministic simulation checks through the same live gameplay module.
  result=await page.evaluate('''async()=>{
   const T=await import('/node_modules/.vite/deps/three.js');
   const {CombatArena}=await import('/src/web/game/combat.ts');
   const camera=new T.PerspectiveCamera();camera.position.set(0,1.8,3);
   const arena=new CombatArena(camera,()=>{},()=>{});arena.configure(true,'Stylized');
   let checks={spawn:arena.hitboxes.length===6};
   const x=arena.enemies[0].actor.group.position.x;arena.update(.5,false,'Casual');checks.moving=arena.enemies[0].actor.group.position.x!==x;
   const frozen=arena.enemies[0].actor.group.position.x;arena.update(5,true,'Casual');checks.pause=arena.enemies[0].actor.group.position.x===frozen;
   for(const box of [...arena.hitboxes])arena.hit(box,100);
   checks.defeated=arena.state.defeated===3&&arena.state.intermission;
   arena.update(3,false,'Casual');checks.wave=arena.state.wave===2&&arena.state.remaining===4;
   arena.restart();for(let i=0;i<300;i++)arena.update(.05,false,'Expert');checks.damage=arena.state.health<100;
   arena.restart();arena.setCover(true);for(let i=0;i<300;i++)arena.update(.05,false,'Expert');checks.cover=arena.state.health===100;
   arena.restart();for(let i=0;i<3000&&!arena.state.gameOver;i++)arena.update(.05,false,'Expert');checks.gameOver=arena.state.gameOver&&arena.state.health===0;
   arena.restart();checks.restart=arena.state.health===100&&arena.state.wave===1&&arena.state.defeated===0;
   arena.dispose();return checks;
  }''')
  assert all(result.values()),result;print('SIMULATION',result)
  await page.get_by_label('Training mode').select_option('Free practice')
  assert await page.get_by_label('Target distance').count()==1
  canvas=page.locator('.three-host canvas');await canvas.scroll_into_view_if_needed();b=await canvas.bounding_box()
  ammo=int(await page.locator('.ammo-display strong').inner_text())
  await page.mouse.click(b['x']+b['width']/2,b['y']+b['height']/2)
  await page.wait_for_function('(n)=>Number(document.querySelector(".ammo-display strong").textContent)===n',arg=ammo-1)
  await page.wait_for_function('document.querySelector(".hit-popup")!==null')
  print('PRACTICE_STILL_SCORES')
  await page.get_by_label('Training mode').select_option('Combat waves')
  await page.set_viewport_size({'width':390,'height':844})
  await page.locator('.range-view').screenshot(path=str(ROOT/'combat-mobile.png'))
  assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert await page.locator('.touch-combat').is_visible()
  await page.locator('.touch-combat').get_by_role('button',name='Cover',exact=True).click()
  assert 'IN COVER' in await page.locator('.combat-hud').inner_text()
  assert not errors,errors
  print('PASS: real/stylized, return fire, cover, pause, waves, restart, practice, mobile; no runtime errors')
  await browser.close()
asyncio.run(asyncio.wait_for(main(),300))