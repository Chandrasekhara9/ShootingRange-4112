import * as T from "three";
import {makeActor,disposeActor,type Actor,type CombatStyle} from "./combat-actors";
export type CombatState={health:number;integrity:number;breaches:number;wave:number;defeated:number;remaining:number;incoming:number;cover:boolean;gameOver:boolean;intermission:boolean;assetStatus:string};
export const initialCombat:CombatState={health:100,integrity:100,breaches:0,wave:1,defeated:0,remaining:3,incoming:0,cover:false,gameOver:false,intermission:false,assetStatus:""};
type Enemy={actor:Actor;health:number;index:number;baseX:number;baseZ:number;nextShot:number;flash:T.Mesh;flashUntil:number;hitUntil:number;downAt:number};
type Tracer={line:T.Line;from:T.Vector3;to:T.Vector3;elapsed:number;duration:number};
export class CombatArena {
  group=new T.Group();state={...initialCombat};enemies:Enemy[]=[];active=false;style:CombatStyle="Realistic";
  passive=false;moving=true;distance=11;defense=false;defenseLevel=0;
  private tracers:Tracer[]=[];private time=0;private nextWave=0;private lastEmit=0;private disposed=false;
  constructor(private camera:T.Camera,private changed:(state:CombatState)=>void,private impact:()=>void) {}
  private emit(){this.changed({...this.state});}
  configure(active:boolean,style:CombatStyle,passive=false,moving=true,distance=11) {
    if(this.active===active&&this.style===style&&this.passive===passive&&this.moving===moving&&this.distance===distance)return;
    this.active=active;this.style=style;this.passive=passive;this.moving=moving;this.distance=distance;
    this.group.visible=active;
    if(active)this.restart();else this.clear();
  }
  restart(){this.clear();this.time=0;this.lastEmit=0;this.state={...initialCombat,assetStatus:this.style==="Realistic"?"Loading licensed human rig…":"Original stylized animated opponents"};this.spawn();this.emit();}
  private spawn(){
    this.state.intermission=false;
    const count=Math.min(7,this.state.wave+2);this.state.remaining=count;
    for(let i=0;i<count;i++){
      const actor=makeActor(this.style,status=>{if(!this.disposed&&this.active){this.state.assetStatus=status;this.emit();}});
      const baseX=(i-(count-1)/2)*1.65,baseZ=(this.passive?3-this.distance:-8)-(i%2)*2.5;
      actor.group.position.set(baseX,0,baseZ);this.group.add(actor.group);
      const flash=new T.Mesh(new T.SphereGeometry(.07,8,6),new T.MeshBasicMaterial({color:"#ffb662"}));flash.position.set(.05,1.4,.94);flash.visible=false;actor.group.add(flash);
      this.enemies.push({actor,health:65,index:i,baseX,baseZ,nextShot:this.time+4+i*.8,flash,flashUntil:0,hitUntil:0,downAt:0});
    }
    this.emit();
  }
  setCover(value:boolean){this.state.cover=value;this.emit();}
  get hitboxes(){return this.enemies.filter(e=>e.health>0).flatMap(e=>[e.actor.head,e.actor.body]);}
  hit(mesh:T.Object3D,damage:number){
    const enemy=this.enemies.find(e=>e.actor.head===mesh||e.actor.body===mesh);
    if(!enemy||enemy.health<=0||this.state.gameOver)return false;
    const head=mesh.userData.zone==="head";
    enemy.health=Math.max(0,enemy.health-damage*(head?2:1));enemy.hitUntil=this.time+.16;
    enemy.actor.healthFill.scale.x=enemy.health/65;
    enemy.actor.healthFill.position.x=-(1-enemy.health/65)*.3;
    if(enemy.health===0){
      enemy.downAt=this.time;enemy.flash.visible=false;enemy.actor.healthBar.visible=false;
      this.state.defeated++;this.state.remaining--;
      if(this.state.remaining===0){this.state.intermission=true;this.nextWave=this.time+2.5;}
    }
    this.emit();return true;
  }
  private fire(enemy:Enemy,difficulty:string){
    if(this.passive)return;
    enemy.flash.visible=true;enemy.flashUntil=this.time+.09;
    const from=enemy.actor.group.localToWorld(new T.Vector3(.05,1.4,.94));
    const to=this.camera.position.clone();to.x+=Math.sin(enemy.index*2+this.state.wave)*.15;
    const line=new T.Line(new T.BufferGeometry().setFromPoints([from,from.clone()]),new T.LineBasicMaterial({color:"#ffb870",transparent:true,opacity:.8}));
    this.group.add(line);this.tracers.push({line,from,to,elapsed:0,duration:difficulty==="Expert"?.35:.65});
    this.state.incoming++;this.emit();
  }
  update(dt:number,paused:boolean,difficulty:string){
    if(!this.active||paused||this.state.gameOver)return;
    this.time+=dt;
    for(const enemy of this.enemies){
      const {actor}=enemy;
      if(enemy.health===0){
        const fall=Math.min(1,(this.time-enemy.downAt)/.5);actor.visual.rotation.x=-fall*Math.PI/2;actor.visual.position.y=-fall*.12;
        actor.group.visible=this.time-enemy.downAt<1.2;continue;
      }
      actor.group.position.x=enemy.baseX+(this.moving?Math.sin(this.time*.7+enemy.index*2)*.65:0);
      if(this.defense) {
        actor.group.position.z += dt * (.23 + this.defenseLevel * .025);
        if(actor.group.position.z >= this.camera.position.z - 2) {
          enemy.health=0;enemy.downAt=this.time;actor.healthBar.visible=false;
          this.state.breaches++;this.state.integrity=Math.max(0,this.state.integrity-25);
          this.state.remaining--;this.state.gameOver=this.state.integrity===0;
          if(this.state.remaining===0){this.state.intermission=true;this.nextWave=this.time+2.5;}
          this.emit();if(this.state.gameOver)return;continue;
        }
      } else actor.group.position.z=enemy.baseZ+(this.moving?Math.sin(this.time*.4+enemy.index)*.45:0);
      actor.group.rotation.y=Math.atan2(this.camera.position.x-actor.group.position.x,this.camera.position.z-actor.group.position.z);
      actor.visual.position.y=Math.abs(Math.sin(this.time*4+enemy.index))*.015;
      actor.weapon.position.z=.32+(enemy.flashUntil>this.time?-.055:0);
      actor.healthBar.quaternion.copy(this.camera.quaternion).premultiply(actor.group.quaternion.clone().invert());
      actor.mixer?.update(this.moving?dt*.7:0);
      actor.legs.forEach((leg,i)=>leg.rotation.x=this.moving?Math.sin(this.time*4+enemy.index+i*Math.PI)*.2:0);
      const hit=this.time<enemy.hitUntil;actor.visual.scale.setScalar(hit?.97:1);
      enemy.flash.visible=this.time<enemy.flashUntil;
      if(!this.passive&&this.time>=enemy.nextShot){this.fire(enemy,difficulty);enemy.nextShot=this.time+Math.max(1.4,3.7-this.state.wave*.12)+(enemy.index%3)*.3;}
    }
    for(const shot of this.tracers){
      shot.elapsed+=dt;const progress=Math.min(1,shot.elapsed/shot.duration);
      const front=shot.from.clone().lerp(shot.to,progress),back=shot.from.clone().lerp(shot.to,Math.max(0,progress-.16));
      const attr=shot.line.geometry.getAttribute("position") as T.BufferAttribute;attr.setXYZ(0,back.x,back.y,back.z);attr.setXYZ(1,front.x,front.y,front.z);attr.needsUpdate=true;
      if(progress===1){
        if(!this.state.cover&&this.camera.position.distanceTo(shot.to)<.6){this.state.health=Math.max(0,this.state.health-(difficulty==="Expert"?12:difficulty==="Realistic"?9:6));this.impact();}
        this.state.gameOver=this.state.health===0||this.state.integrity===0;this.removeTracer(shot);this.emit();
      }
    }
    if(this.state.intermission&&this.time>=this.nextWave){this.clearEnemies();this.state.wave++;this.spawn();}
    if(this.time-this.lastEmit>.25){this.lastEmit=this.time;this.emit();}
  }
  private removeTracer(shot:Tracer){shot.line.removeFromParent();shot.line.geometry.dispose();(shot.line.material as T.Material).dispose();this.tracers=this.tracers.filter(s=>s!==shot);}
  private clearEnemies(){for(const e of this.enemies)disposeActor(e.actor);this.enemies=[];}
  private clear(){this.clearEnemies();for(const shot of this.tracers)this.removeTracer(shot);this.nextWave=0;}
  dispose(){this.disposed=true;this.clear();this.group.removeFromParent();}
}