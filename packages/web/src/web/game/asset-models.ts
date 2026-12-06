import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { ModelAsset } from "./assets";
import type { Weapon, Loadout } from "./weapons";

export function disposeModel(object:T.Object3D) {
  const textures=new Set<T.Texture>();
  const materials=new Set<T.Material>();
  const geometries=new Set<T.BufferGeometry>();
  object.traverse(o=>{
    if (o instanceof T.Mesh) {
      geometries.add(o.geometry);
      for (const material of Array.isArray(o.material)?o.material:[o.material]) {
        materials.add(material);
        for (const value of Object.values(material)) if(value instanceof T.Texture) textures.add(value);
      }
    }
  });
  textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());
}
export async function loadAssetModel(asset:ModelAsset,w:Weapon,l:Loadout) {
  const gltf=await new GLTFLoader().loadAsync(asset.path);
  const model=gltf.scene;
  if(asset.detail === "Low-poly") model.traverse(o=>{
    if(o instanceof T.Mesh) for(const material of Array.isArray(o.material)?o.material:[o.material]) {
      if(material instanceof T.MeshStandardMaterial) {
        material.color.r=Math.max(.085,material.color.r);
        material.color.g=Math.max(.095,material.color.g);
        material.color.b=Math.max(.09,material.color.b);
        material.metalness=.3;material.roughness=.6;
      }
    }
  });
  model.rotation.y+=asset.rotateY;
  model.updateMatrixWorld(true);
  const bounds=new T.Box3().setFromObject(model);
  const center=bounds.getCenter(new T.Vector3());
  const size=bounds.getSize(new T.Vector3());
  const scale=(w.kind==="Pistol"?.62:1.65)/Math.max(size.z,.01);
  const wrapper=new T.Group();
  model.position.sub(center);
  wrapper.add(model);
  wrapper.scale.setScalar(scale);
  const group=new T.Group();
  group.add(wrapper);
  group.position.z=-.24;
  // Range attachments are original schematic additions; the downloaded base mesh stays intact.
  const metal=new T.MeshStandardMaterial({color:"#252b2c",metalness:.5,roughness:.5});
  const addBox=(x:number,y:number,z:number,a:number,b:number,c:number)=>{
    const mesh=new T.Mesh(new T.BoxGeometry(a,b,c),metal);mesh.position.set(x,y,z);group.add(mesh);return mesh;
  };
  const top=size.y*scale/2;
  if(l.optic!=="Iron sights") {
    addBox(0,top+.035,0,.08,.06,.18);
    if(l.optic.includes("scope")) {
      const mesh=new T.Mesh(new T.CylinderGeometry(.052,.052,.27,20),metal);
      mesh.rotation.x=Math.PI/2;mesh.position.set(0,top+.11,0);group.add(mesh);
    } else addBox(0,top+.11,0,.1,.12,.04);
  }
  if(l.grip!=="None") addBox(0,-.23,-.37,.07,.22,.08);
  if(l.muzzle!=="Standard") {
    const mesh=new T.Mesh(new T.CylinderGeometry(.045,.045,l.muzzle==="Suppressor"?.23:.08,16),metal);
    mesh.rotation.x=Math.PI/2;mesh.position.z=-.85;mesh.position.y=top*.55;group.add(mesh);
  }
  group.userData.downloaded=true;
  return group;
}