import * as T from "three";
import {RoundedBoxGeometry} from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type {Weapon} from "./weapons";

// Original display geometry: recognizable silhouettes, not manufacturer CAD.
export function makeLockerModel(w:Weapon){
  const g=new T.Group(),n=w.name;
  const finish=(color:string,metalness:number,roughness:number)=>{
    const canvas=document.createElement("canvas");canvas.width=256;canvas.height=256;
    const ctx=canvas.getContext("2d")!;const pixels=ctx.createImageData(256,256);
    let seed=137;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    for(let y=0;y<256;y++)for(let x=0;x<256;x++){
      const v=Math.round(205+random()*35+Math.sin(y*.8)*4);const i=(y*256+x)*4;
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255;
    }
    ctx.putImageData(pixels,0,0);ctx.strokeStyle="rgba(255,255,255,.16)";ctx.lineWidth=.5;
    for(let i=0;i<60;i++){const x=random()*256,y=random()*256;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+random()*20,y+random()*2);ctx.stroke();}
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(2,2);
    const bump=map.clone();bump.colorSpace=T.NoColorSpace;bump.needsUpdate=true;
    return new T.MeshStandardMaterial({color,metalness,roughness,map,bumpMap:bump,bumpScale:metalness>.5?.0006:.0018});
  };
  const steel=finish("#51595e",.88,.3),black=finish("#20272a",.5,.42),rubber=finish("#14191b",.05,.8),silver=finish("#aeb6ba",.9,.25),brass=finish("#bc9455",.75,.3);
  const wood=finish("#764729",.05,.52),tan=finish("#a89973",.15,.65),olive=finish("#616951",.15,.65);
  const wooden=/AKM|Tommy|Thompson|DP-28|Kar98|Win94|S686|S1897|M79/.test(n);
  const skin=wooden?wood:/SCAR|Scar|M1887/.test(n)?tan:/AUG|AWM|Groza/.test(n)?olive:black;
  function box(x:number,y:number,z:number,a:number,b:number,c:number,m=steel){const mesh=new T.Mesh(new RoundedBoxGeometry(a,b,c,2,Math.min(a,b,c)*.12),m);mesh.position.set(x,y,z);g.add(mesh);return mesh;}
  function tube(x:number,y:number,z:number,r:number,len:number,m=steel){const mesh=new T.Mesh(new T.CylinderGeometry(r,r,len,24),m);mesh.rotation.x=Math.PI/2;mesh.position.set(x,y,z);g.add(mesh);return mesh;}
  function link(points:number[][],r:number,m=steel){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));g.add(new T.Mesh(new T.TubeGeometry(curve,32,r,10,false),m));}
  function ring(x:number,y:number,z:number,r:number,m=steel){const mesh=new T.Mesh(new T.TorusGeometry(r,.008,8,24),m);mesh.position.set(x,y,z);g.add(mesh);return mesh;}
  function ribs(z:number,len:number,y:number,count:number,m=rubber){for(let i=0;i<count;i++)box(0,y,z-i*len/count,.115,.015,.012,m);}
  function stock(z:number,classic=false){box(0,-.005,z,.055,.055,.23,steel);box(0,-.055,z+.18,.11,classic?.18:.15,.27,skin);box(0,-.055,z+.32,.12,.19,.025,rubber);if(!classic)box(0,.026,z+.16,.095,.03,.17,rubber);}
  function grip(z:number){const a=box(0,-.16,z,.085,.23,.115,rubber);a.rotation.x=-.25;for(let i=0;i<5;i++)box(.045,-.09-i*.03,z,.005,.008,.08,black);link([[0,-.07,z-.1],[0,-.16,z-.12],[0,-.17,z-.01]],.009,black);box(0,-.095,z-.07,.012,.05,.015,steel);}
  function sights(len:number){box(0,.1,.09,.06,.028,.055,black);box(0,.115,-len+.05,.022,.055,.035,steel);}
  function scope(z:number){tube(0,.19,z,.032,.25,black);tube(0,.19,z-.15,.052,.075,black);tube(0,.19,z+.14,.045,.055,black);ring(0,.19,z+.169,.035,silver);box(0,.1,z-.06,.045,.1,.035,black);box(0,.1,z+.07,.045,.1,.035,black);box(.043,.19,z,.045,.04,.045,steel);}
  const pistol=w.category==="Pistols",shot=w.category==="Shotguns",sniper=/Sniper|Marksman/.test(w.kind),mg=w.category==="Machine guns",smg=w.category==="SMGs";
  if(w.kind==="Bow"||w.kind==="Crossbow"){
    if(w.kind==="Bow"){
      link([[0,-.7,.08],[0,-.48,-.16],[0,0,-.23],[0,.48,-.16],[0,.7,.08]],.025,olive);
      box(0,0,-.22,.055,.22,.075,rubber);
      for(const y of [-.68,.68]){ring(0,y,.055,.075,black);link([[0,y-.065,.055],[0,y+.065,.055]],.009,steel);}
      link([[0,-.7,.08],[0,0,.11],[0,.7,.08]],.003,silver);tube(0,0,-.33,.005,.9,wood);box(0,0,.1,.016,.05,.06,tan);
    }else{
      box(0,0,-.23,.105,.08,.72,black);stock(.27);grip(.12);scope(-.2);
      link([[-.48,0,-.5],[-.27,.01,-.67],[0,0,-.55],[.27,.01,-.67],[.48,0,-.5]],.024,olive);
      link([[-.48,0,-.5],[0,.02,-.11],[.48,0,-.5]],.003,silver);tube(0,.057,-.4,.005,.7,brass);
      for(const x of [-.46,.46]){const wheel=ring(x,0,-.5,.065,black);wheel.rotation.x=Math.PI/2;}
    }
  }else if(pistol){
    const revolver=n==="M500",large=/Deagle|Desert/.test(n),len=revolver?.49:large?.36:.28;
    const mat=large||revolver?silver:steel;
    box(0,0,-.025,.082,.07,.24,mat);grip(.055);
    if(revolver){tube(0,.045,-.21,.032,len,mat);tube(0,.02,-.05,.075,.12,mat);for(let i=0;i<6;i++){const angle=i*Math.PI/3;tube(Math.sin(angle)*.07,.02+Math.cos(angle)*.07,-.05,.007,.09,black);}}
    else{box(0,.065,-.08,.085,.075,len,mat);tube(0,.061,-len/2,.02,len,black);for(let i=0;i<7;i++)box(.044,.068,.03-i*.009,.004,.052,.004,black);box(.045,.058,-.1,.004,.032,.06,black);}
    sights(len/2);box(0,-.27,.075,.094,.016,.1,mat);
  }else if(n==="Gatling"||n==="M134 Minigun"){
    tube(0,0,0,.11,.25,black);for(let i=0;i<6;i++){const a=i*Math.PI/3;tube(Math.cos(a)*.075,Math.sin(a)*.075,-.43,.022,.7,steel);}
    tube(0,0,-.18,.12,.04,black);tube(0,0,-.68,.115,.04,black);box(0,.17,.02,.21,.035,.1,black);box(.14,-.12,.05,.18,.24,.25,olive);grip(.17);
  }else if(n==="M79"){
    box(0,0,0,.1,.12,.2,steel);tube(0,.01,-.32,.046,.47,steel);box(0,-.04,-.23,.09,.065,.29,wood);stock(.18,true);grip(.09);sights(.53);
  }else{
    const bull=/AUG|Groza|DBS/.test(n),ak=/AKM|Beryl/.test(n),bolt=/Kar98|M24|AWM|Win94/.test(n),double=/S686|Sawed/.test(n),compact=/Micro|MP5|MP40|Vector/.test(n);
    const len=sniper?.96:shot?.83:compact?.49:smg?.62:.75;
    box(0,0,0,.105,.12,bull?.52:.32,skin);box(0,.068,-.015,.095,.026,.33,steel);
    tube(0,.023,-len/2,.022,len,steel);tube(0,.023,-len+.02,.03,.065,black);ring(0,.023,-len-.014,.022,steel);
    if(bolt||double){stock(.28,true);box(0,-.045,-.27,.085,.085,.4,skin);}
    else{stock(.28);grip(bull?-.13:.1);box(0,0,-.32,.11,.11,compact?.16:.32,skin);ribs(-.2,.26,.063,10);}
    if(ak){tube(0,.077,-.36,.013,.4,steel);link([[0,-.06,-.07],[0,-.19,-.11],[0,-.32,-.19]],.043,black);}
    else if(!bolt&&!shot){const mag=box(0,-.19,bull?.18:-.075,mg?.18:.07,mg?.22:.26,mg?.2:.105,black);mag.rotation.x=.13;ribs(-.095,.07,-.315,4,steel);}
    if(/Tommy|Thompson|DP-28|PP-19/.test(n)){const drum=tube(0,-.15,-.09,n==="DP-28"?.18:.11,n==="PP-19 Bizon"?.35:.1,black);if(n==="DP-28"){drum.rotation.x=0;drum.position.y=.1;}else if(n!=="PP-19 Bizon")drum.rotation.y=Math.PI/2;}
    if(shot){tube(0,-.037,-.44,.027,len-.1,black);if(double)tube(.047,.023,-len/2,.022,len,steel);if(!/S12K|DBS|MAG/.test(n)){box(0,-.047,-.38,.105,.08,.2,skin);ribs(-.3,.16,-.002,9);}else box(0,-.19,.06,.065,.25,.12,black);}
    if(sniper){scope(-.04);if(!bolt)box(0,-.16,-.06,.075,.15,.14,black);for(const x of [-.065,.065]){const leg=box(x,-.16,-.49,.016,.25,.025,steel);leg.rotation.z=x>0?-.25:.25;}box(.075,.04,.08,.1,.022,.035,steel);}
    if(mg){for(let i=0;i<7;i++)tube(.075+i*.019,-.03,-.06,.009,.045,brass);for(const x of [-.07,.07])box(x,-.17,-.54,.02,.29,.03,steel);}
    if(bull)box(0,.15,-.05,.07,.024,.27,black);sights(len);
    // Visible side hardware, safety lever, ejection port and handguard vents.
    box(.056,.015,-.025,.004,.043,.09,black);box(.059,.005,.09,.014,.022,.05,steel);
    for(let i=0;i<5;i++)box(.057,0,-.22-i*.035,.005,.032,.019,rubber);
    for(const z of [-.12,.1,.22]){const pin=tube(.058,-.025,z,.008,.009,silver);pin.rotation.y=Math.PI/2;}
  }
  // Batch parts by finish: one draw call per material, while retaining curved edges.
  const buckets=new Map<T.Material,T.BufferGeometry[]>();g.updateMatrixWorld(true);
  for(const obj of g.children.slice())if(obj instanceof T.Mesh){const material=obj.material as T.Material;const geometry=(obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone()).applyMatrix4(obj.matrix);const list=buckets.get(material)||[];list.push(geometry);buckets.set(material,list);obj.geometry.dispose();g.remove(obj);}
  for(const [material,geometries] of buckets){const merged=mergeGeometries(geometries);if(merged)g.add(new T.Mesh(merged,material));for(const geometry of geometries)geometry.dispose();}
  for(const material of [steel,black,rubber,silver,brass,wood,tan,olive])if(!buckets.has(material)){material.map?.dispose();material.bumpMap?.dispose();material.dispose();}
  g.userData.customApproximation=true;g.userData.weaponName=n;return g;
}