import {useEffect,useRef,useState} from "react";
import * as T from "three";
import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment.js";
import {assetsFor,modelLabel} from "../game/assets";
import {loadAssetModel,disposeModel} from "../game/asset-models";
import {defaultLoadout,type Weapon} from "../game/weapons";

type Entry={canvas:HTMLCanvasElement;weapon:Weapon;holder:T.Group;visible:boolean;loaded:boolean;dead:boolean;status:(s:string)=>void;observer:IntersectionObserver;angle:number;distance:number};
// One offscreen WebGL context for the entire locker. Visible cards receive crisp
// 2D copies; offscreen cards neither load models nor spend time rendering.
class GalleryRenderer {
  private renderer=new T.WebGLRenderer({antialias:true,alpha:true});private scene=new T.Scene();
  private camera=new T.PerspectiveCamera(35,2,.01,40);private entries=new Set<Entry>();private frame=0;private last=0;
  constructor(){
    this.renderer.outputColorSpace=T.SRGBColorSpace;this.renderer.toneMapping=T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure=1.2;
    const pmrem=new T.PMREMGenerator(this.renderer),environment=new RoomEnvironment();
    this.scene.environment=pmrem.fromScene(environment).texture;environment.dispose();pmrem.dispose();
    this.scene.environmentIntensity=1.25;this.scene.add(new T.HemisphereLight("#eff6ff","#364047",2));
    const light=new T.DirectionalLight("#fff2df",3);light.position.set(-2,3,4);this.scene.add(light);
    this.camera.position.set(2.7,.65,1.3);this.camera.lookAt(0,0,0);this.draw();
  }
  private fit(entry:Entry,model:T.Group){
    const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3());
    const center=bounds.getCenter(new T.Vector3());model.position.sub(center);
    const scale=1.65/Math.max(size.x,size.y,size.z,.01);
    const normalize=new T.Group();normalize.add(model);normalize.scale.setScalar(scale);
    entry.distance=Math.max(1.95,size.y*scale*1.9);
    disposeModel(entry.holder);entry.holder.clear();entry.holder.add(normalize);
  }
  add(canvas:HTMLCanvasElement,weapon:Weapon,status:(s:string)=>void){
    const holder=new T.Group();holder.visible=false;this.scene.add(holder);
    const entry={} as Entry;
    const observer=new IntersectionObserver(records=>{
      entry.visible=records[0]?.isIntersecting||false;
      if(entry.visible&&!entry.loaded){
        entry.loaded=true;
        const asset=assetsFor(weapon).model;
        status(asset?"Loading licensed 3D…":"3D model unavailable");
        if(asset)void loadAssetModel(asset,weapon,defaultLoadout).then(model=>{
          if(entry.dead){disposeModel(model);return;}this.fit(entry,model);status(modelLabel(weapon));
        }).catch(()=>{if(!entry.dead)status("3D model failed to load · reload to retry");});
      }
    },{rootMargin:"80px"});
    Object.assign(entry,{canvas,weapon,holder,status,observer,visible:false,loaded:false,dead:false,angle:.35,distance:2.5});
    this.entries.add(entry);observer.observe(canvas);return entry;
  }
  remove(entry:Entry){entry.dead=true;entry.observer.disconnect();disposeModel(entry.holder);entry.holder.removeFromParent();this.entries.delete(entry);}
  get size(){return this.entries.size;}
  private draw=()=>{
    this.frame=requestAnimationFrame(this.draw);const now=performance.now();if(now-this.last<50)return;
    const dt=Math.min(.1,(now-this.last)/1000);this.last=now;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    for(const entry of this.entries){
      if(!entry.visible||!entry.loaded||entry.canvas.clientWidth===0)continue;
      const ratio=2,width=Math.round(entry.canvas.clientWidth*ratio),height=Math.round(entry.canvas.clientHeight*ratio);
      if(!width||!height)continue;
      if(entry.canvas.width!==width||entry.canvas.height!==height){entry.canvas.width=width;entry.canvas.height=height;}
      this.renderer.setSize(width,height,false);this.camera.aspect=width/height;this.camera.updateProjectionMatrix();
      this.camera.position.set(2.7,.65,1.3).normalize().multiplyScalar(entry.distance);this.camera.lookAt(0,0,0);
      if(!reduced)entry.angle+=dt*.35;entry.holder.rotation.y=entry.angle;entry.holder.visible=true;
      this.renderer.render(this.scene,this.camera);
      const ctx=entry.canvas.getContext("2d")!;ctx.clearRect(0,0,width,height);ctx.drawImage(this.renderer.domElement,0,0,width,height);
      entry.holder.visible=false;
    }
  };
  dispose(){cancelAnimationFrame(this.frame);for(const entry of this.entries)this.remove(entry);this.scene.environment?.dispose();this.renderer.dispose();this.renderer.forceContextLoss();}
}
let gallery:GalleryRenderer|undefined;
export function WeaponTurntable({weapon}:{weapon:Weapon}){
  const canvas=useRef<HTMLCanvasElement>(null),[status,setStatus]=useState("Animated 3D preview");
  useEffect(()=>{
    let entry:Entry|undefined;
    try{gallery??=new GalleryRenderer();entry=gallery.add(canvas.current!,weapon,setStatus);}
    catch{setStatus("3D preview unavailable · WebGL required");}
    return()=>{if(entry&&gallery)gallery.remove(entry);};
  },[weapon]);
  return <figure className="weapon-turntable"><canvas ref={canvas} aria-label={`${weapon.name} animated 3D preview`}/><figcaption data-turntable-status={status}>{status}</figcaption></figure>;
}
if(import.meta.hot)import.meta.hot.dispose(()=>{gallery?.dispose();gallery=undefined;});