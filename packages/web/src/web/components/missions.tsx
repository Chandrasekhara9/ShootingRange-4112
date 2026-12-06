import { useEffect, useRef, useState } from "react";
import { RangeEngine } from "../game/engine";
import { defaultSettings, type Weapon, type Loadout } from "../game/weapons";
import { missionGoals, missionSaveKey, readMissionProgress } from "../game/missions";
import "./missions.css";
import { DefenseMissions } from "./defense-missions";

type Props={weapon:Weapon;loadout:Loadout;volume:number};
export function Missions(props:Props) {
  const [mode,setMode]=useState("target");
  return <><div className="mission-mode-options" aria-label="Mission type"><button aria-pressed={mode==="target"} onClick={()=>setMode("target")}>Target shooting</button><button aria-pressed={mode==="defense"} onClick={()=>setMode("defense")}>Defense shooting</button></div>{mode==="target"?<TargetMissions {...props}/>:<DefenseMissions {...props}/>}</>;
}

function TargetMissions({weapon, loadout, volume}: {weapon:Weapon; loadout:Loadout; volume:number}) {
  const [completed, setCompleted] = useState(readMissionProgress);
  const [level, setLevel] = useState(() => Math.min(readMissionProgress(), 9));
  const [attempt, setAttempt] = useState(0);
  const [points, setPoints] = useState(0);
  const [shots, setShots] = useState(0);
  const [ammo, setAmmo] = useState(weapon.magazine);
  const [reloading, setReloading] = useState(false);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const [ads, setAds] = useState(false);
  const [aim, setAim] = useState({x:50,y:50});
  const [lastHit, setLastHit] = useState<number|null>(null);
  const [status, setStatus] = useState("Loading 3D weapon…");
  const [error, setError] = useState("");
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<RangeEngine|null>(null);
  const total = useRef(0);
  const active = useRef(true);
  const goal = missionGoals[level]!;
  useEffect(() => {
    try { localStorage.setItem(missionSaveKey, JSON.stringify(completed)); }
    catch { setError("Progress could not be saved. Browser storage is unavailable."); }
  }, [completed]);
  useEffect(() => {
    total.current = 0; active.current = true;
    setPoints(0); setShots(0); setDone(false); setPaused(false); setLastHit(null);
    let alive = true;
    try {
      const instance = new RangeEngine(host.current!, weapon, loadout, {
        ...defaultSettings, distance:15, size:3.5, target:"Mission board", volume,
      }, {
        combat:()=>{}, hurt:()=>{}, model:setStatus,
        ammo:(n,r)=>{setAmmo(n);setReloading(r);}, aim:(x,y)=>setAim({x,y}), zoom:setAds,
        shot:()=>{if(alive && active.current) setShots(s=>s+1);},
        hit:(score)=>{
          if(!alive || !active.current) return;
          total.current += score; setPoints(total.current); setLastHit(score);
          if(total.current >= goal) {
            active.current = false; instance.setPaused(true); setDone(true);
            setCompleted(c=>Math.max(c, level+1));
          }
        },
      });
      engine.current = instance;
      return () => {alive=false; instance.dispose();engine.current=null;};
    } catch(e) {setError(e instanceof Error ? e.message : "Unable to load mission board.");}
    // Each attempt gets a fresh board. Loadout changes are applied separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, attempt]);
  useEffect(()=>{engine.current?.equip(weapon,loadout);},[weapon,loadout]);
  useEffect(()=>{if(engine.current) engine.current.audio.volume=volume;},[volume]);
  useEffect(()=>{active.current=!paused&&!done;engine.current?.setPaused(paused||done);},[paused,done]);
  useEffect(()=>{
    const key=(e:KeyboardEvent)=>{if(e.code==="Escape"&&!done)setPaused(p=>!p);};
    window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);
  },[done]);
  function start(index:number) {if(index>completed)return;setLevel(index);setAttempt(a=>a+1);}
  return <section className="missions">
    <div className="mission-summary"><div><span className="mission-eyebrow">PRECISION CAMPAIGN</span><h2>Ten missions. One red center.</h2><p>Red scores 10. Each ring outward scores one less. Outside the rings scores 0. Unlimited shots; reload as needed.</p></div><strong>{completed}<small> / 10 completed</small></strong></div>
    {error && <p role="alert">{error}</p>}
    <div className="mission-layout">
      <div className="mission-board-panel">
        <div className="mission-toolbar"><b>MISSION {String(level+1).padStart(2,"0")}</b><span>{weapon.name} · 15 m</span><button onClick={()=>setPaused(p=>!p)} disabled={done}>{paused?"Resume":"Pause"}</button><button onClick={()=>start(level)}>Restart</button></div>
        <div className="mission-progress"><div><b data-mission-points>{points}</b> / {goal} points <span>{shots} shots</span></div><progress value={Math.min(points,goal)} max={goal}/></div>
        <div className="mission-viewport">
          <div ref={host} className="three-host"/>
          {!ads && <div className="crosshair" style={{left:`${aim.x}%`,top:`${aim.y}%`}}><i/><i/><i/><i/><b/></div>}
          {ads && <div className="scope-lens"><span>Z TO EXIT SCOPE</span><i/><i/></div>}
          <div className="mission-ammo">{reloading?"RELOADING":`${ammo} / ${weapon.magazine}`}<small data-mission-model>{status}</small></div>
          {lastHit!==null && <div className="mission-hit" key={`${shots}-${lastHit}`}>+{lastHit}{lastHit===10?" BULLSEYE":""}</div>}
          {(paused||done) && <div className="mission-overlay"><span className="mission-eyebrow">{done?"OBJECTIVE COMPLETE":"SESSION PAUSED"}</span><h2>{done?(level===9?"Campaign complete.":"Mission cleared."):"Take a breath."}</h2><p>{points} / {goal} points · {shots} shots</p>{done ? <><button className="primary-button" onClick={()=>start(level===9?0:level+1)}>{level===9?"Replay campaign":"Next mission"}</button><button onClick={()=>start(level)}>Replay mission</button></> : <button className="primary-button" onClick={()=>setPaused(false)}>Resume mission</button>}</div>}
        </div>
        <div className="mission-controls"><button onClick={()=>engine.current?.toggleScope()} disabled={done||paused}>{ads?"Unscope":"Scope"}</button><button className="primary-button" onClick={()=>engine.current?.fire()} disabled={done||paused}>Fire</button><button onClick={()=>engine.current?.reload()} disabled={done||paused}>Reload</button><span>Click / Space: fire · R: reload · Z: scope</span></div>
        <div className="mission-scoring"><b>RED 10</b><span>9 → 8 → 7 → 6 → 5 → 4 → 3 → 2 → 1</span><span>Outside: 0</span></div>
      </div>
      <aside className="mission-levels"><h3>Mission board</h3><p>Complete each objective to unlock the next.</p>{missionGoals.map((required,i)=><button key={i} disabled={i>completed} aria-current={i===level?"step":undefined} className={i===level?"active":""} onClick={()=>start(i)}><span className="mission-number">{String(i+1).padStart(2,"0")}</span><span><b>Mission {i+1}</b><small>{required} points required</small></span><em>{i<completed?"Cleared":i>completed?"Locked":"Ready"}</em></button>)}<small>Completed missions save on this device. Current attempt resets when you leave.</small></aside>
    </div>
  </section>;
}