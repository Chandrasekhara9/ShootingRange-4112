import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Original surface artwork: no external texture pack or license assumptions.
function concrete(color: string, repeatX: number, repeatY: number) {
  const canvas = document.createElement("canvas"); canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d")!; ctx.fillStyle = color; ctx.fillRect(0, 0, 1024, 1024);
  let seed = 9381;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 80000; i++) {
    const v = random() > .5 ? 230 : 22;
    ctx.fillStyle = `rgba(${v},${v},${v},${random() * .09})`;
    ctx.fillRect(random() * 1024, random() * 1024, 1 + random() * 4, 1 + random() * 3);
  }
  for (let i = 0; i < 70; i++) {
    ctx.fillStyle = "rgba(28,31,31,.025)"; ctx.beginPath();
    ctx.ellipse(random()*1024, random()*1024, 10+random()*100, 4+random()*35, random()*3, 0, Math.PI*2); ctx.fill();
  }
  const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = texture.wrapT = T.RepeatWrapping; texture.repeat.set(repeatX, repeatY); texture.anisotropy = 8;
  return texture;
}

export function enhanceIndoorRange(scene: T.Scene) {
  const floor = concrete("#656968", 8, 100), wall = concrete("#777c7b", 80, 3);
  scene.traverse(object => {
    if (object instanceof T.HemisphereLight) { object.intensity = .7; object.color.set("#d4e3ee"); object.groundColor.set("#36393b"); }
    if (object instanceof T.AmbientLight) object.intensity = .22;
    if (object instanceof T.DirectionalLight) {
      object.intensity = 1.15; object.color.set("#e7eef4"); object.position.set(5, 8, 5);
      object.target.position.set(0, 0, -18); scene.add(object.target);
      object.castShadow = true; object.shadow.mapSize.set(2048, 2048); object.shadow.bias = -.0004;
      Object.assign(object.shadow.camera, {left:-12,right:12,top:25,bottom:-15,near:.1,far:65});
    }
    if (object instanceof T.Mesh && object.geometry instanceof T.BoxGeometry) {
      const p = object.geometry.parameters, material = object.material as T.MeshStandardMaterial;
      object.receiveShadow = true;
      if (p.depth > 300 && p.height < 1) { material.map = floor; material.color.set("#ffffff"); material.roughness = .88; material.metalness = .03; }
      else if (p.depth > 300 && p.height > 5) { material.map = wall; material.color.set("#ffffff"); material.roughness = .97; }
      else if (p.width > 15 && object.position.y > 5.8) material.color.set("#252b30");
      else if (object.position.z > 1 && p.height > 2) { material.color.set("#242b31"); object.castShadow = true; }
    }
  });
  const detailMeshes:T.Mesh[]=[];
  const materials=new Map<string,T.MeshStandardMaterial>();
  const box = (x:number,y:number,z:number,w:number,h:number,d:number,color:string,metal=.1) => {
    const key=`${color}:${metal}`;
    if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,metalness:metal,roughness:metal>.5?.35:.86}));
    const mesh = new T.Mesh(new T.BoxGeometry(w,h,d),materials.get(key)!);
    mesh.position.set(x,y,z); mesh.receiveShadow=true; mesh.castShadow=z>-35; scene.add(mesh); detailMeshes.push(mesh); return mesh;
  };
  // Full-length steel carrier tracks with rails and moving-target suspension hardware.
  for (const x of [-3.15,0,3.15]) {
    box(x,5.56,-145,.16,.13,304,"#9aabad",.8);
    box(x,5.49,-145,.055,.025,304,"#1e242a",.6);
  }
  // Expansion joints, acoustic wall absorbers and ceiling ventilation baffles.
  for (let z=0;z>-80;z-=4) {
    box(0,.003,z,15,.005,.014,"#323839");
    for(const x of [-7.79,7.79]) {
      box(x,2.25,z-1,.13,2.5,2.8,"#343b41");
      for(let n=0;n<6;n++)box(x+Math.sign(-x)*.075,2.25,z-2.2+n*.43,.025,2.38,.022,"#20272c");
      box(x, .32, z-1, .14,.64,2.8,"#4b5358");
    }
    if(z%8===0) {
      box(0,5.97,z-2,7,.055,1.1,"#1e252a");
      for(let n=0;n<8;n++)box(0,5.91,z-2.45+n*.13,6.7,.07,.035,"#40494d",.5);
    }
  }
  for(const z of [-3,-15,-27,-39,-55]) {
    const light=new T.SpotLight("#edf4fc",z>-30?28:20,24,Math.PI*.39,.75,1.5);
    light.position.set(0,5.45,z);light.target.position.set(0,0,z-1);scene.add(light,light.target);
  }
  // Rubber firing mat, metal bench edge, padded partition edges and safety stripes.
  box(0,.011,2.3,2.3,.016,1.45,"#232c31");
  box(0,.8,2.64,2.4,.025,.68,"#899799",.7);
  for(const x of [-2.65,2.65]) {
    box(x,1.7,1.54,.14,3.35,.14,"#1c2429");
    box(x-Math.sign(x)*.08,1.7,1.455,.06,3.35,.035,"#d5a84f");
  }
  const sign = (text:string,x:number,y:number,z:number,w:number) => {
    const c=document.createElement("canvas");c.width=1024;c.height=256;const ctx=c.getContext("2d")!;
    ctx.fillStyle="#1f292f";ctx.fillRect(0,0,1024,256);ctx.strokeStyle="#cba858";ctx.lineWidth=12;ctx.strokeRect(6,6,1012,244);
    ctx.fillStyle="#e7e9df";ctx.font="bold 95px monospace";ctx.textAlign="center";ctx.fillText(text,512,162);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
    const mesh=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshStandardMaterial({map,roughness:.9}));mesh.position.set(x,y,z);scene.add(mesh);
  };
  sign("03 / LIVE RANGE",-4.9,4.1,-5,2.2);sign("TARGET LINE",4.9,4.1,-25,2.5);
  const batches=new Map<string,T.Mesh[]>();
  for(const mesh of detailMeshes){const key=`${(mesh.material as T.Material).uuid}:${mesh.castShadow}`;const list=batches.get(key)||[];list.push(mesh);batches.set(key,list);}
  for(const meshes of batches.values()){
    const geometries=meshes.map(mesh=>{mesh.updateMatrix();return mesh.geometry.clone().applyMatrix4(mesh.matrix);});
    const geometry=mergeGeometries(geometries);geometries.forEach(g=>g.dispose());
    if(geometry){const batch=new T.Mesh(geometry,meshes[0]!.material);batch.castShadow=meshes[0]!.castShadow;batch.receiveShadow=true;scene.add(batch);for(const mesh of meshes){mesh.geometry.dispose();mesh.removeFromParent();}}
  }
}