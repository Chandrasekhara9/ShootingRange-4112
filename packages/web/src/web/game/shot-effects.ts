import * as T from "three";
export function weaponMuzzle(root:T.Object3D){
  root.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(root),sum=new T.Vector3();let count=0;
  const threshold=bounds.min.z+(bounds.max.z-bounds.min.z)*.025;
  root.traverse(object=>{if(object instanceof T.Mesh){const positions=object.geometry.getAttribute("position");for(let i=0;i<positions.count;i++){const p=new T.Vector3().fromBufferAttribute(positions,i).applyMatrix4(object.matrixWorld);if(p.z<=threshold){sum.add(p);count++;}}}});
  if(count)sum.divideScalar(count);else bounds.getCenter(sum);sum.z=bounds.min.z;return sum;
}
type Particle={mesh:T.Mesh;velocity:T.Vector3;age:number;life:number;kind:"smoke"|"casing"|"flash"};
type Streak={line:T.Line;from:T.Vector3;to:T.Vector3;age:number;life:number};
export class ShotEffects {
  group=new T.Group(); private particles:Particle[]=[];private streaks:Streak[]=[];
  private sphere=new T.SphereGeometry(1,8,6);private brass=new T.CylinderGeometry(.012,.012,.045,8);
  emit(muzzle:T.Vector3,receiver:T.Vector3,destination:T.Vector3,firearm:boolean,suppressed:boolean,launcher:boolean){
    if(firearm){
      if(!suppressed){
        const flash=new T.Mesh(this.sphere,new T.MeshBasicMaterial({color:"#ffdd8d",transparent:true,opacity:.95,depthWrite:false}));
        flash.position.copy(muzzle);flash.scale.set(.045,.045,.12);flash.lookAt(destination);this.add(flash,new T.Vector3(),.065,"flash");
      }
      for(let i=0;i<(suppressed?2:4);i++){
        const smoke=new T.Mesh(this.sphere,new T.MeshBasicMaterial({color:"#b8bfc2",transparent:true,opacity:.18,depthWrite:false}));
        smoke.position.copy(muzzle);smoke.scale.setScalar(.024+i*.012);this.add(smoke,new T.Vector3((Math.random()-.5)*.12,.15+i*.04,-.06),.45+i*.1,"smoke");
      }
      if(!launcher){
        const casing=new T.Mesh(this.brass,new T.MeshStandardMaterial({color:"#d4a342",metalness:.8,roughness:.28}));
        casing.position.copy(receiver);casing.rotation.z=Math.PI/2;this.add(casing,new T.Vector3(1.3+Math.random()*.5,.8+Math.random()*.5,.25),.9,"casing");
      }
    }
    const line=new T.Line(new T.BufferGeometry().setFromPoints([muzzle,muzzle]),new T.LineBasicMaterial({color:firearm?"#ffd69b":"#cbc8b6",transparent:true,opacity:.8,depthWrite:false}));
    this.group.add(line);this.streaks.push({line,from:muzzle.clone(),to:destination.clone(),age:0,life:.16});
    while(this.particles.length>160)this.removeParticle(this.particles[0]!);
  }
  private add(mesh:T.Mesh,velocity:T.Vector3,life:number,kind:Particle["kind"]){this.group.add(mesh);this.particles.push({mesh,velocity,life,kind,age:0});}
  update(dt:number){
    for(const p of this.particles){
      p.age+=dt;if(p.age>=p.life){this.removeParticle(p);continue;}
      p.mesh.position.addScaledVector(p.velocity,dt);
      if(p.kind==="casing"){p.velocity.y-=dt*4.8;p.mesh.rotation.x+=dt*12;p.mesh.rotation.z+=dt*9;}
      else{const mat=p.mesh.material as T.Material;mat.opacity=(p.kind==="flash"?.95:.18)*(1-p.age/p.life);if(p.kind==="smoke")p.mesh.scale.multiplyScalar(1+dt*2.2);}
    }
    for(const s of this.streaks){
      s.age+=dt;const t=Math.min(1,s.age/s.life);
      const front=s.from.clone().lerp(s.to,t),back=s.from.clone().lerp(s.to,Math.max(0,t-.09));
      const attr=s.line.geometry.getAttribute("position") as T.BufferAttribute;attr.setXYZ(0,back.x,back.y,back.z);attr.setXYZ(1,front.x,front.y,front.z);attr.needsUpdate=true;
      if(t===1)this.removeStreak(s);
    }
  }
  private removeParticle(p:Particle){p.mesh.removeFromParent();(p.mesh.material as T.Material).dispose();this.particles=this.particles.filter(x=>x!==p);}
  private removeStreak(s:Streak){s.line.removeFromParent();s.line.geometry.dispose();(s.line.material as T.Material).dispose();this.streaks=this.streaks.filter(x=>x!==s);}
  clear(){for(const p of this.particles)this.removeParticle(p);for(const s of this.streaks)this.removeStreak(s);}
  dispose(){this.clear();this.sphere.dispose();this.brass.dispose();this.group.removeFromParent();}
}