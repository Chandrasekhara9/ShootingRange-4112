import * as T from "three";
import {GLTFLoader} from "three/examples/jsm/loaders/GLTFLoader.js";
import {loadAssetModel} from "./asset-models";
import {assetsFor} from "./assets";
import {weapons,defaultLoadout} from "./weapons";
import {disposeModel} from "./asset-models";
export type CombatStyle="Realistic"|"Stylized";
export const characterCredit={author:"orange-juice-games; maintained by BoQsc",source:"https://github.com/BoQsc/Godot-3D-Male-Base-Mesh",license:"CC0 1.0",licenseUrl:"https://creativecommons.org/publicdomain/zero/1.0/",changes:"Black fabric and face materials, original rifle-hold pose and animation, normalized and converted for this sandbox. Realistic proportions, not photorealistic."};
export type Actor={group:T.Group;visual:T.Group;weapon:T.Group;head:T.Mesh;body:T.Mesh;healthBar:T.Group;healthFill:T.Mesh;legs:T.Group[];mixer?:T.AnimationMixer;ready:boolean;disposed:boolean};
const fabric=()=>new T.MeshStandardMaterial({color:"#141c22",roughness:.85});
export function makeActor(style:CombatStyle,onStatus:(status:string)=>void):Actor {
  const group=new T.Group(),visual=new T.Group();group.add(visual);
  const black=fabric(),armor=new T.MeshStandardMaterial({color:"#1d272d",roughness:.72,metalness:.15});
  const skin=new T.MeshStandardMaterial({color:"#ad8061",roughness:.85});
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,mat=black,parent:T.Group=visual)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);parent.add(m);return m;};
  const ellipsoid=(x:number,y:number,z:number,a:number,b:number,c:number,mat=black)=>{const m=new T.Mesh(new T.SphereGeometry(1,16,12),mat);m.scale.set(a,b,c);m.position.set(x,y,z);visual.add(m);return m;};
  const legs:T.Group[]=[];
  const figure=new T.Group();visual.add(figure);
  box(0,1.23,0,.5,.61,.28,black,figure);box(0,.86,0,.43,.2,.28,black,figure);
  const face=ellipsoid(0,1.73,.01,.165,.22,.16,skin);figure.add(face);
  for(const x of [-.14,.14]) {
    const leg=new T.Group();leg.position.set(x,.88,0);figure.add(leg);legs.push(leg);
    box(0,-.2,0,.16,.38,.19,black,leg);box(0,-.59,.02,.14,.39,.17,black,leg);box(0,-.82,.07,.2,.14,.31,armor,leg);
  }
  const limb=(a:T.Vector3,b:T.Vector3,r:number)=>{const m=new T.Mesh(new T.CapsuleGeometry(r,a.distanceTo(b),6,10),black);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());figure.add(m);};
  for(const side of [-1,1]) {
    const shoulder=new T.Vector3(side*.29,1.46,0),elbow=new T.Vector3(side*.31,1.25,.22),hand=new T.Vector3(side===1?.09:-.08,1.38,side===1?.29:.55);
    limb(shoulder,elbow,.08);limb(elbow,hand,.065);box(hand.x,hand.y,hand.z,.1,.11,.12,black,figure);
  }
  // Original protective outfit and accessories, shared by both visual styles.
  box(0,1.26,.17,.43,.4,.075,armor);
  for(const x of [-.17,.17])box(x,1.3,.205,.05,.34,.035,black);
  for(const x of [-.14,0,.14])box(x,1.22,.24,.1,.16,.055,black);
  ellipsoid(0,1.84,0,.19,.15,.19,black);box(0,1.78,.16,.28,.085,.035,armor);
  const visor=new T.MeshStandardMaterial({color:"#5a7c80",metalness:.7,roughness:.25});box(0,1.78,.184,.25,.056,.008,visor);
  const weapon=new T.Group();weapon.scale.setScalar(.68);weapon.rotation.y=Math.PI;weapon.position.set(.05,1.39,.32);visual.add(weapon);
  const proxy=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
  const head=new T.Mesh(new T.SphereGeometry(.2,12,8),proxy);head.position.set(0,1.77,0);head.userData.zone="head";
  const body=new T.Mesh(new T.BoxGeometry(.59,1.18,.43),proxy);body.position.y=.9;body.userData.zone="body";group.add(head,body);
  const healthBar=new T.Group();healthBar.position.y=2.12;group.add(healthBar);
  const back=new T.Mesh(new T.PlaneGeometry(.65,.075),new T.MeshBasicMaterial({color:"#18211b",side:T.DoubleSide}));healthBar.add(back);
  const healthFill=new T.Mesh(new T.PlaneGeometry(.6,.045),new T.MeshBasicMaterial({color:"#e6a15f",side:T.DoubleSide}));healthFill.position.z=.003;healthBar.add(healthFill);
  const actor:Actor={group,visual,weapon,head,body,healthBar,healthFill,legs,ready:style==="Stylized",disposed:false};
  const rifle=weapons.find(w=>w.name==="M4A1")!;
  void loadAssetModel(assetsFor(rifle).model!,rifle,defaultLoadout).then(model=>{
    if(actor.disposed){disposeModel(model);return;}
    weapon.add(model);
  }).catch(()=>{if(!actor.disposed)onStatus("Rifle model unavailable · reload to retry");});
  if(style==="Realistic") {
    onStatus("Loading licensed human rig…");
    void new GLTFLoader().loadAsync("/models/combat/human-black.glb").then(gltf=>{
      if(actor.disposed){disposeModel(gltf.scene);return;}
      figure.removeFromParent();disposeModel(figure);legs.length=0;
      const model=gltf.scene;
      model.updateMatrixWorld(true);
      const bounds=new T.Box3().setFromObject(model),center=bounds.getCenter(new T.Vector3());
      model.position.x-=center.x;model.position.z-=center.z;model.position.y-=bounds.min.y;
      visual.add(model);
      const mixer=new T.AnimationMixer(model);actor.mixer=mixer;
      const walk=gltf.animations.find(c=>c.name.includes("Walk"))||gltf.animations[0];
      if(walk)mixer.clipAction(walk).play();
      actor.ready=true;onStatus("Licensed human rig · realistic proportions");
    }).catch(()=>{if(!actor.disposed)onStatus("Human rig unavailable · stylized fallback");});
  } else onStatus("Original stylized animated opponents");
  return actor;
}
export function disposeActor(actor:Actor) {actor.disposed=true;actor.mixer?.stopAllAction();disposeModel(actor.group);actor.group.removeFromParent();}