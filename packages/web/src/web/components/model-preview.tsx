import {useEffect,useRef,useState} from "react";
import * as T from "three";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment.js";
import {assetsFor,modelLabel} from "../game/assets";
import type {ModelAsset} from "../game/assets";
import {loadAssetModel,disposeModel} from "../game/asset-models";
import {makeLockerModel} from "../game/locker-models";
import type {Weapon,Loadout} from "../game/weapons";

export function ModelPreview({weapon,loadout,custom=false,assetOverride}:{weapon:Weapon;loadout:Loadout;custom?:boolean;assetOverride?:ModelAsset}) {
  const host=useRef<HTMLDivElement>(null);
  const [status,setStatus]=useState("");
  useEffect(()=>{
    const element=host.current!;
    let dead=false,frame=0;
    const scene=new T.Scene();scene.background=new T.Color("#202726");
    const camera=new T.PerspectiveCamera(35,1,.01,50);camera.position.set(2,.7,1.4);
    const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
    const pmrem=new T.PMREMGenerator(renderer);const environment=new RoomEnvironment();
    scene.environment=pmrem.fromScene(environment).texture;scene.environmentIntensity=1.4;
    environment.dispose();pmrem.dispose();
    renderer.domElement.setAttribute("aria-label",`${weapon.name} rotatable 3D preview`);
    element.appendChild(renderer.domElement);
    scene.add(new T.HemisphereLight(0xffffff,0x343b30,3));
    const light=new T.DirectionalLight(0xffe4cb,3);light.position.set(-2,3,2);scene.add(light);
    const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.enablePan=false;controls.minDistance=.5;controls.maxDistance=5;
    const holder=new T.Group();scene.add(holder);
    const asset=assetOverride||assetsFor(weapon).model;setStatus(custom?"Loading custom preview…":asset?"Loading downloaded 3D…":modelLabel(weapon));
    if(asset||custom) void (custom?Promise.resolve(makeLockerModel(weapon)):loadAssetModel(asset!,weapon,loadout)).then(model=>{
      if(dead){disposeModel(model);return;}
      disposeModel(holder);holder.clear();holder.add(model);setStatus(custom?"Custom textured 3D approximation · approval preview":assetOverride?"Textured 3D · imported candidate":modelLabel(weapon));
      const bounds=new T.Box3().setFromObject(holder);holder.position.sub(bounds.getCenter(new T.Vector3()));
      const size=bounds.getSize(new T.Vector3());
      camera.position.set(2,.7,1.4).normalize().multiplyScalar(Math.max(size.x,size.y,size.z)*2.15);
      controls.target.set(0,0,0);controls.update();
    }).catch(()=>{if(!dead)setStatus("3D model failed to load · reload to retry");});
    const resize=new ResizeObserver(()=>{renderer.setSize(element.clientWidth,element.clientHeight);camera.aspect=element.clientWidth/Math.max(1,element.clientHeight);camera.updateProjectionMatrix();});resize.observe(element);
    const draw=()=>{if(dead)return;frame=requestAnimationFrame(draw);controls.update();renderer.render(scene,camera);};draw();
    return ()=>{dead=true;cancelAnimationFrame(frame);resize.disconnect();controls.dispose();disposeModel(holder);scene.environment?.dispose();renderer.dispose();renderer.domElement.remove();};
  },[weapon,loadout,custom,assetOverride]);
  return <div className="model-preview"><div ref={host} className="model-canvas"/><span>{status}</span><small>Drag to rotate · scroll to zoom</small></div>;
}