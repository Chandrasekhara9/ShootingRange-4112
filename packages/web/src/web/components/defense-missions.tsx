import {useEffect,useRef,useState} from "react";
import * as T from "three";
import {RangeEngine} from "../game/engine";
import {initialCombat} from "../game/combat";
import {defaultSettings,type Weapon,type Loadout} from "../game/weapons";
import {defenseGoals,defenseSaveKey,readMissionProgress} from "../game/missions";

export function DefenseMissions({weapon,loadout,volume}:{weapon:Weapon;loadout:Loadout;volume:number}) {
  const [completed,setCompleted]=useState(()=>readMissionProgress(defenseSaveKey));
  const [level,setLevel]=useState(()=>Math.min(readMissionProgress(defenseSaveKey),9));
  const [attempt,setAttempt]=useState(0);
  const [combat,setCombat]=useState({...initialCombat});
  const [done,setDone]=useState(false);
  const [paused,setPaused]=useState(false);
  const [ammo,setAmmo]=useState(weapon.magazine);
  const [reloading,setReloading]=useState(false);
  const [ads,setAds]=useState(false);
  const [aim,setAim]=useState({x:50,y:50});
  const [status,setStatus]=useState("Loading 3D weapon…");
  const [error,setError]=useState("");
  const host=useRef<HTMLDivElement>(null);
  const engine=useRef<RangeEngine|null>(null);
  const finished=useRef(false);
  const goal=defenseGoals[level]!;
  useEffect(()=>{try{localStorage.setItem(defenseSaveKey,JSON.stringify(completed));}catch{setError("Browser storage unavailable. Defense progress cannot be saved.");}},[completed]);
  useEffect(()=>{
    finished.current=false;setDone(false);setPaused(false);setCombat({...initialCombat});
    let alive=true;
    try {
      const e=new RangeEngine(host.current!,weapon,loadout,{...defaultSettings,mode:"Combat waves",combatStyle:"Realistic",volume},{
        combat:s=>{
          if(!alive)return;setCombat(s);
          if(!finished.current && !s.gameOver && s.defeated>=goal){
            finished.current=true;setDone(true);setCompleted(c=>Math.max(c,level+1));
            engine.current?.setPaused(true);
          }
        },hurt:()=>{},model:setStatus,ammo:(n,r)=>{setAmmo(n);setReloading(r);},
        shot:()=>{},hit:()=>{},aim:(x,y)=>setAim({x,y}),zoom:setAds,
      });
      e.combat.defense=true;e.combat.defenseLevel=level;engine.current=e;
      const boundary=new T.Mesh(new T.BoxGeometry(14,.025,.12),new T.MeshBasicMaterial({color:"#ef7938"}));
      boundary.position.set(0,.035,e.camera.position.z-2);e.scene.add(boundary);
      return()=>{alive=false;e.dispose();engine.current=null;};
    }catch(e){setError(e instanceof Error?e.message:"Defense arena unavailable.");}
    // Fresh arena per mission attempt, preserving independent progression.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[level,attempt]);
  useEffect(()=>{engine.current?.equip(weapon,loadout);},[weapon,loadout]);
  useEffect(()=>{if(engine.current)engine.current.audio.volume=volume;},[volume]);
  useEffect(()=>{engine.current?.setPaused(paused||done||combat.gameOver);},[paused,done,combat.gameOver]);
  useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.code==="Escape"&&!done&&!combat.gameOver)setPaused(p=>!p);};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);},[done,combat.gameOver]);
  function start(i:number){if(i>completed)return;setLevel(i);setAttempt(a=>a+1);}
  const blocked=paused||done||combat.gameOver;
  return <section className="missions defense-missions">
    <div className="mission-summary"><div><span className="mission-eyebrow">DEFENSE CAMPAIGN · BOTH THREATS</span><h2>Survive. Hold the position.</h2><p>Enemies fire at you and advance toward your position. Defeat {goal} attackers while keeping yourself and the position alive. Each breach costs 25 integrity.</p></div><strong>{completed}<small> / 10 completed</small></strong></div>
    {error&&<p role="alert">{error}</p>}
    <div className="mission-layout"><div className="mission-board-panel">
      <div className="mission-toolbar"><b>DEFENSE {String(level+1).padStart(2,"0")}</b><span>{weapon.name}</span><button disabled={done||combat.gameOver} onClick={()=>setPaused(p=>!p)}>{paused?"Resume":"Pause"}</button><button onClick={()=>start(level)}>Restart</button></div>
      <div className="mission-progress"><div><b data-defense-defeated>{combat.defeated}</b> / {goal} attackers defeated <span>Wave {combat.wave}</span></div><progress value={Math.min(combat.defeated,goal)} max={goal}/></div>
      <div className="defense-vitals"><span>YOUR HEALTH <b data-defense-health>{combat.health}</b></span><span>POSITION <b data-defense-integrity>{combat.integrity}%</b></span><span>BREACHES <b>{combat.breaches}</b></span></div>
      <div className="mission-viewport">
        <div ref={host} className="three-host"/>
        {!ads&&<div className="crosshair" style={{left:`${aim.x}%`,top:`${aim.y}%`}}><i/><i/><i/><i/><b/></div>}
        {ads&&<div className="scope-lens"><span>Z TO EXIT SCOPE</span><i/><i/></div>}
        <div className="defense-status">{combat.cover?"IN COVER · release C to fire":"HOLD C FOR COVER · A / D TO MOVE"}<small>{combat.assetStatus}</small></div>
        <div className="mission-ammo">{reloading?"RELOADING":`${ammo} / ${weapon.magazine}`}<small data-defense-model>{status}</small></div>
        {blocked&&<div className="mission-overlay"><span className="mission-eyebrow">{done?"DEFENSE COMPLETE":combat.gameOver?"MISSION FAILED":"SESSION PAUSED"}</span><h2>{done?(level===9?"Defense campaign complete.":"Position secured."):combat.gameOver?(combat.integrity===0?"Position overrun.":"You were defeated."):"Take a breath."}</h2><p>{combat.defeated} / {goal} defeated · {combat.health} health · {combat.integrity}% integrity</p>{done?<><button className="primary-button" onClick={()=>start(level===9?0:level+1)}>{level===9?"Replay defense campaign":"Next defense mission"}</button><button onClick={()=>start(level)}>Replay mission</button></>:combat.gameOver?<button className="primary-button" onClick={()=>start(level)}>Retry defense mission</button>:<button className="primary-button" onClick={()=>setPaused(false)}>Resume mission</button>}</div>}
      </div>
      <div className="mission-controls"><button disabled={blocked} onClick={()=>engine.current?.dodge(-1)}>Dodge left</button><button disabled={blocked} aria-pressed={combat.cover} onClick={()=>engine.current?.setCover(!combat.cover)}>{combat.cover?"Leave cover":"Take cover"}</button><button disabled={blocked} onClick={()=>engine.current?.dodge(1)}>Dodge right</button><button disabled={blocked} onClick={()=>engine.current?.toggleScope()}>{ads?"Unscope":"Scope"}</button><button disabled={blocked} className="primary-button" onClick={()=>engine.current?.fire()}>Fire</button><button disabled={blocked} onClick={()=>engine.current?.reload()}>Reload</button></div>
      <div className="mission-scoring"><b>STOP THE ADVANCE</b><span>Cover blocks incoming fire, not breaches.</span></div>
    </div><aside className="mission-levels"><h3>Defense missions</h3><p>More attackers and faster advances each level.</p>{defenseGoals.map((required,i)=><button key={i} disabled={i>completed} aria-current={i===level?"step":undefined} className={i===level?"active":""} onClick={()=>start(i)}><span className="mission-number">{String(i+1).padStart(2,"0")}</span><span><b>Defense {i+1}</b><small>Defeat {required} attackers</small></span><em>{i<completed?"Cleared":i>completed?"Locked":"Ready"}</em></button>)}<small>Defense progress saves separately from Target shooting. Leaving resets the current attempt.</small></aside></div>
  </section>;
}