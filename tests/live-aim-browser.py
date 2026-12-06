import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path('/home/user/shooting-range')
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  page=await b.new_page(viewport={'width':1440,'height':1050});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto('http://localhost:4200');await page.locator('.three-host canvas').wait_for()
  await page.wait_for_function('document.querySelector("[data-model-status]")?.textContent.includes("3D")&&!document.querySelector("[data-model-status]")?.textContent.includes("Loading")')
  await page.evaluate('''()=>{let f=document.querySelector('.three-host');let fiber=f[Object.keys(f).find(k=>k.startsWith('__reactFiber'))];while(fiber){let h=fiber.memoizedState;while(h){if(h.memoizedState?.current?.renderer){window.e=h.memoizedState.current;return;}h=h.next;}fiber=fiber.return;}}''')
  canvas=page.locator('.three-host canvas');r=await canvas.bounding_box()
  await page.mouse.move(r['x']+r['width']*.75,r['y']+r['height']*.3)
  await page.wait_for_function('e.pointer.x>.4&&e.view.rotation.y<-.1')
  await page.wait_for_timeout(2500)
  alignment=await page.evaluate('''async()=>{const T=await import('/node_modules/.vite/deps/three.js');const ray=new T.Raycaster();ray.setFromCamera(e.pointer,e.camera);const target=e.camera.worldToLocal(ray.ray.at(e.settings.distance,new T.Vector3())).sub(e.view.position).normalize();return new T.Vector3(0,0,-1).applyQuaternion(e.view.quaternion).dot(target);}''')
  assert alignment>.99,alignment
  await page.locator('.range-view').screenshot(path=str(ROOT/'aim-pointer-follow.png'))
  print('POINTER_FOLLOW_ALIGNED',alignment)
  await page.get_by_label('AIM CONTROL',exact=True).select_option('Camera look')
  await page.mouse.move(r['x']+r['width']*.45,r['y']+r['height']*.55,steps=4)
  await page.wait_for_function('Math.abs(e.camera.rotation.y)>.05&&e.pointer.length()===0')
  await page.locator('.range-view').screenshot(path=str(ROOT/'aim-camera-look.png'))
  print('CAMERA_LOOK_CENTERED')
  await page.get_by_label('AIM CONTROL',exact=True).select_option('Pointer follow')
  await page.get_by_label('TARGET TYPE',exact=True).select_option('Live commandos')
  await page.get_by_label('LIVE TARGET MOVEMENT',exact=True).select_option('Stationary')
  await page.wait_for_function('e.combat.enemies.length===3&&e.combat.enemies.every(x=>x.actor.ready&&x.actor.weapon.children.length>0)',timeout=90000)
  await page.locator('.range-view').screenshot(path=str(ROOT/'live-commandos-stationary.png'))
  result=await page.evaluate('''()=>{const c=e.combat;const before=c.enemies.map(x=>x.actor.group.position.toArray());for(let i=0;i<600;i++)c.update(.05,false,'Expert');return {same:JSON.stringify(before)===JSON.stringify(c.enemies.map(x=>x.actor.group.position.toArray())),health:c.state.health,incoming:c.state.incoming,passive:c.passive,targetsHidden:!e.targets.visible};}''')
  assert result=={'same':True,'health':100,'incoming':0,'passive':True,'targetsHidden':True},result
  await page.evaluate('''()=>{e.combat.restart();e.scene.updateMatrixWorld(true);const head=e.combat.hitboxes.find(x=>x.userData.zone==='head');const p=head.getWorldPosition(e.camera.position.clone()).project(e.camera);e.pointer.set(p.x,p.y);e.lastShot=0;e.fire();}''')
  await page.wait_for_function('e.combat.enemies[0].health<65',timeout=15000)
  await page.evaluate('e.lastShot=0;e.fire()')
  await page.wait_for_function('e.combat.state.defeated===1',timeout=15000)
  print('STATIONARY_PASSIVE_AND_SHOOTABLE',result)
  await page.get_by_label('LIVE TARGET MOVEMENT',exact=True).select_option('Moving')
  await page.wait_for_function('e.combat.moving&&e.combat.enemies.every(x=>x.actor.ready&&x.actor.weapon.children.length>0)',timeout=90000)
  result=await page.evaluate('''()=>{const c=e.combat,x=c.enemies[0].actor.group.position.x;for(let i=0;i<600;i++)c.update(.05,false,'Expert');return {moved:c.enemies[0].actor.group.position.x!==x,health:c.state.health,incoming:c.state.incoming};}''')
  assert result=={'moved':True,'health':100,'incoming':0},result
  await page.locator('.range-view').screenshot(path=str(ROOT/'live-commandos-moving.png'))
  print('MOVING_PASSIVE',result)
  await page.reload();await page.wait_for_function('document.querySelector("#target-type")?.value==="Live commandos"')
  assert await page.get_by_label('LIVE TARGET MOVEMENT',exact=True).input_value()=='Moving'
  await page.set_viewport_size({'width':390,'height':844});assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  await page.locator('.range-view').screenshot(path=str(ROOT/'live-commandos-mobile.png'))
  await page.get_by_label('TARGET TYPE',exact=True).select_option('Paper bullseye')
  await page.wait_for_function('document.querySelector("#target-type")?.value==="Paper bullseye"')
  assert not errors,errors
  print('PASS: both aim modes, stationary/moving passive licensed rifle-holding commandos, no incoming fire, actual hits, saved settings and mobile')
  await b.close()
asyncio.run(asyncio.wait_for(main(),240))