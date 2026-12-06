import asyncio
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True,args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  page=await browser.new_page(viewport={'width':1000,'height':900})
  await page.goto('http://localhost:4200')
  result=await page.evaluate('''async()=>{
   const T=await import('/node_modules/.vite/deps/three.js');const {makeActor}=await import('/src/web/game/combat-actors.ts');
   const actor=makeActor('Realistic',s=>window.actorStatus=s);
   await new Promise((resolve,reject)=>{const check=()=>{if(actor.ready)resolve();else if(window.actorStatus.includes('unavailable'))reject(new Error(window.actorStatus));else requestAnimationFrame(check);};check();});
   const scene=new T.Scene();scene.background=new T.Color('#5b655d');scene.add(actor.group);scene.add(new T.HemisphereLight('#ffffff','#666655',3));const light=new T.DirectionalLight('#fff1dd',3);light.position.set(2,4,4);scene.add(light);
   const camera=new T.PerspectiveCamera(36,1000/900,.01,100);camera.position.set(2.7,1.7,3);camera.lookAt(0,1.1,0);
   const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(1000,900);renderer.toneMapping=T.ACESFilmicToneMapping;
   const host=document.createElement('div');host.id='actor-inspector';host.style='position:fixed;inset:0;z-index:1000';host.appendChild(renderer.domElement);document.body.appendChild(host);
   actor.mixer.update(.25);renderer.render(scene,camera);
   return {status:window.actorStatus,animations:actor.mixer._actions.map(a=>a._clip.name),height:new T.Box3().setFromObject(actor.visual).getSize(new T.Vector3()).y};
  }''')
  print(result)
  await page.locator('#actor-inspector').screenshot(path='/home/user/shooting-range/actor-side.png')
  await browser.close()
asyncio.run(asyncio.wait_for(main(),45))