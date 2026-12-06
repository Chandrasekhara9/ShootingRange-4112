import { useEffect, useRef, useState } from "react";
import {
  Crosshair,
  Boxes,
  SlidersHorizontal,
  ChartNoAxesCombined,
  Settings2,
  HelpCircle,
  ChevronRight,
  ChevronDown,
  ArrowUpRight,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Pause,
  Play,
  Target,
  Wind,
  Sun,
  Shield,
  Search,
  Check,
  X,
  MousePointer2,
  Wrench,
  MoveRight,
  HardDrive,
  CircleDot,
  Trophy,
  Download,
} from "lucide-react";
import { RangeEngine } from "../game/engine";
import {
  categories,
  weapons,
  defaultLoadout,
  optionsFor,
  effectiveStats,
  readSave,
  emptyStats,
  type Weapon,
  type RangeSettings,
  type Loadout,
  type Stats,
} from "../game/weapons";
import { WeaponArt } from "../components/weapon-art";
import { ModelPreview } from "../components/model-preview";
import { AssetCredits } from "../components/asset-credits";
import { modelLabel } from "../game/assets";
import { initialCombat } from "../game/combat";
import { characterCredit } from "../game/combat-actors";
import { WeaponTurntable } from "../components/weapon-turntable";
import { Missions } from "../components/missions";

const initial = readSave();
const initialWeapon = weapons.find((w) => w.id === initial.weaponId)!;
const initialLoadout = initial.loadouts[initial.weaponId] || defaultLoadout;
const modes = [
  "Free practice",
  "Moving target",
  "Pop-up targets",
  "Steel plates",
  "Timed challenge",
  "Combat waves",
];
const navItems = [
  { name: "Range", icon: Crosshair },
  { name: "Missions", icon: Trophy },
  { name: "Locker", icon: Boxes },
  { name: "Workbench", icon: SlidersHorizontal },
  { name: "Statistics", icon: ChartNoAxesCombined },
  { name: "Settings", icon: Settings2 },
];
function StatBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="stat-bar">
      <span>{label}</span>
      <div>
        <i style={{ width: `${Math.min(100, value)}%` }} />
      </div>
      <b>{Math.round(value)}</b>
    </div>
  );
}
function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="eyebrow">{children}</div>;
}

export default function RangePage() {
  const [page, setPage] = useState("Range");
  const [settings, setSettings] = useState<RangeSettings>(initial.settings);
  const [weaponId, setWeaponId] = useState(initial.weaponId);
  const [loadouts, setLoadouts] = useState<Record<string, Loadout>>(initial.loadouts);
  const [stats, setStats] = useState<Stats>(initial.stats);
  const [session, setSession] = useState({ ...emptyStats });
  const [ammo, setAmmo] = useState(30);
  const [reloading, setReloading] = useState(false);
  const [paused, setPaused] = useState(false);
  const [aim, setAim] = useState({ x: 50, y: 50 });
  const [ads, setAds] = useState(false);
  const [hit, setHit] = useState<{ score: number; x: number; y: number; key: number } | null>(null);
  const [help, setHelp] = useState(false);
  const [filter, setFilter] = useState("All weapons");
  const [search, setSearch] = useState("");
  const [saveError, setSaveError] = useState(false);
  const [notice, setNotice] = useState("");
  const [remaining, setRemaining] = useState(60);
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<RangeEngine | null>(null);
  const [engineError, setEngineError] = useState("");
  const [modelStatus, setModelStatus] = useState("");
  const [combat, setCombat] = useState({ ...initialCombat });
  const [hurt, setHurt] = useState(0);
  const weapon = weapons.find((w) => w.id === weaponId)!;
  const loadout = loadouts[weaponId] || defaultLoadout;
  const effective = effectiveStats(weapon, loadout);
  const currentPage = useRef(page);
  currentPage.current = page;
  const accuracy = session.shots ? Math.round((session.hits / session.shots) * 100) : 0;
  const level = 1 + Math.floor(stats.score / 250);
  const challenge = settings.mode === "Timed challenge";
  const combatMode = settings.mode === "Combat waves";

  useEffect(() => {
    if (!host.current) return;
    try {
      const game = new RangeEngine(host.current, initialWeapon, initialLoadout, initial.settings, {
        combat: setCombat,
        hurt: () => setHurt(performance.now()),
        model: setModelStatus,
        ammo: (n, r) => {
          setAmmo(n);
          setReloading(r);
        },
        shot: () => {
          setSession((s) => ({ ...s, shots: s.shots + 1 }));
          setStats((s) => ({ ...s, shots: s.shots + 1 }));
        },
        hit: (score, x, y) => {
          setSession((s) => ({
            ...s,
            hits: s.hits + 1,
            score: s.score + score,
            bullseyes: s.bullseyes + (score === 10 ? 1 : 0),
          }));
          setStats((s) => ({
            ...s,
            hits: s.hits + 1,
            score: s.score + score,
            bullseyes: s.bullseyes + (score === 10 ? 1 : 0),
          }));
          setHit({ score, x, y, key: performance.now() });
        },
        aim: (x, y) => setAim({ x, y }),
        zoom: setAds,
      });
      engine.current = game;
      return () => {
        game.dispose();
        engine.current = null;
      };
    } catch (e) {
      setEngineError(
        `3D rendering could not start: ${e instanceof Error ? e.message : "WebGL unavailable"}`,
      );
    }
  }, []);
  useEffect(() => {
    engine.current?.configure(settings);
  }, [settings]);
  useEffect(() => {
    engine.current?.equip(weapon, loadout);
  }, [weapon, loadout]);
  useEffect(() => {
    engine.current?.setPaused(paused || page !== "Range" || help);
  }, [paused, page, help]);
  useEffect(() => {
    try {
      localStorage.setItem(
        "range-save-v1",
        JSON.stringify({ settings, weaponId, loadouts, stats }),
      );
      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [settings, weaponId, loadouts, stats]);
  useEffect(() => {
    if (!hit) return;
    const t = setTimeout(() => setHit(null), 900);
    return () => clearTimeout(t);
  }, [hit]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 2800);
    return () => clearTimeout(t);
  }, [notice]);
  useEffect(() => {
    if (!challenge || paused || page !== "Range" || help || remaining === 0) return;
    const t = setInterval(() => setRemaining((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(t);
  }, [challenge, paused, page, help, remaining]);
  useEffect(() => {
    if (challenge && remaining === 0) {
      setPaused(true);
      setStats((s) => ({ ...s, best: Math.max(s.best, session.score) }));
      setNotice("Challenge complete. Start a new session to try again.");
    }
  }, [remaining, challenge, session.score]);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (e.code === "Escape") {
        if (help) setHelp(false);
        else if (page === "Range") setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [page, help]);
  const change = <K extends keyof RangeSettings>(key: K, value: RangeSettings[K]) =>
    setSettings((s) => ({ ...s, [key]: value }));
  const attach = (key: keyof Loadout, value: string) =>
    setLoadouts((s) => ({ ...s, [weaponId]: { ...loadout, [key]: value } }));
  const choose = (w: Weapon) => {
    setWeaponId(w.id);
    setNotice(`${w.name} equipped`);
  };
  const reset = () => {
    setStats((s) => ({ ...s, sessions: s.sessions + 1, best: Math.max(s.best, session.score) }));
    setSession({ ...emptyStats });
    setRemaining(60);
    setPaused(false);
    engine.current?.clearTargets();
    engine.current?.equip(weapon, loadout);
    if (combatMode || settings.target === "Live commandos") engine.current?.restartCombat();
    setNotice(combatMode ? "Combat restarted. Wave one ready." : "Fresh targets. New session ready.");
  };
  const changeMode = (mode: string) => {
    change("mode", mode);
    setRemaining(60);
    setPaused(false);
    engine.current?.clearTargets();
  };
  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else
      void document
        .querySelector(".range-view")
        ?.requestFullscreen()
        .catch(() => setNotice("Fullscreen is unavailable in this preview."));
  };
  const opts = optionsFor(weapon);
  const visible = weapons.filter(
    (w) =>
      (filter === "All weapons" || w.category === filter) &&
      w.name.toLowerCase().includes(search.toLowerCase()),
  );

  const combatControls = (
    <aside className="range-controls panel combat-controls">
      <div className="panel-heading"><span><Shield size={16} /> Combat configuration</span><span className="live-dot" /></div>
      <div className="controls-body">
        <div className="control-block">
          <div className="field-label">OPPONENT STYLE</div>
          <div className="segmented">{["Realistic", "Stylized"].map(style => <button key={style} className={settings.combatStyle === style ? "active" : ""} onClick={() => change("combatStyle", style)}>{style}</button>)}</div>
          <p className="hint">{settings.combatStyle === "Realistic" ? "Licensed low-poly human rig with realistic proportions, black tactical outfit and original animation. Not photorealistic." : "Original articulated, stylized characters in black tactical outfits."}</p>
          <small className="combat-asset" data-character-status={combat.assetStatus}>{combat.assetStatus}</small>
        </div>
        <div className="control-block">
          <label className="field-label" htmlFor="combat-difficulty">COMBAT DIFFICULTY</label>
          <select id="combat-difficulty" value={settings.difficulty} onChange={e => change("difficulty", e.target.value)}>{["Casual", "Realistic", "Expert"].map(x => <option key={x}>{x}</option>)}</select>
          <p className="hint">Incoming tracers aim at your last position. Move before they arrive. Higher difficulty increases incoming damage.</p>
        </div>
        <div className="control-block combat-summary"><span>WAVE <b>{combat.wave}</b></span><span>ACTIVE <b>{combat.remaining}</b></span><span>DEFEATED <b>{combat.defeated}</b></span></div>
        <div className="combat-actions">
          <button onClick={() => engine.current?.dodge(-1)}>← Dodge</button>
          <button onClick={() => engine.current?.dodge(1)}>Dodge →</button>
          <button className={combat.cover ? "active" : ""} onClick={() => engine.current?.setCover(!combat.cover)}><Shield size={14} /> {combat.cover ? "Leave cover" : "Take cover"}</button>
        </div>
        <p className="hint"><b>A / D</b> move · <b>Hold C</b> cover. Cover blocks return fire, but you cannot shoot while covered. Defeat every opponent to advance.</p>
        <button className="secondary-button" onClick={reset}><RotateCcw size={15} /> Restart combat</button>
      </div>
    </aside>
  );
  const rangeControls = (
    <aside className="range-controls panel">
      <div className="panel-heading">
        <span>
          <Settings2 size={16} /> Range configuration
        </span>
        <span className="live-dot" />
      </div>
      <div className="controls-body">
        <div className="control-block">
          <div className="field-label">
            <Target size={14} /> TARGET DISTANCE <span className="unit">METERS</span>
          </div>
          <div className="distance-value">
            <strong>{settings.distance}</strong>
            <span>m</span>
            <span className="distance-tag">
              {settings.distance <= 50
                ? "SHORT RANGE"
                : settings.distance <= 150
                  ? "MID RANGE"
                  : "LONG RANGE"}
            </span>
          </div>
          <input
            aria-label="Target distance"
            type="range"
            min="5"
            max="300"
            value={settings.distance}
            onChange={(e) => change("distance", +e.target.value)}
          />
          <div className="range-limits">
            <span>5 m</span>
            <span>300 m</span>
          </div>
          <div className="preset-row">
            {[10, 25, 50, 100, 300].map((n) => (
              <button
                key={n}
                className={settings.distance === n ? "active" : ""}
                onClick={() => change("distance", n)}
              >
                {n}m
              </button>
            ))}
          </div>
        </div>
        <div className="control-block">
          <label className="field-label" htmlFor="target-type">
            <CircleDot size={14} /> TARGET TYPE
          </label>
          <div className="select-wrap">
            <select
              id="target-type"
              value={settings.target}
              onChange={(e) => change("target", e.target.value)}
            >
              {[
                "Live commandos",
                "Paper bullseye",
                "Silhouette",
                "Steel plate",
                "Moving target",
                "Multiple targets",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <ChevronDown size={14} />
          </div>
          {settings.target === "Live commandos" && <div className="control-block">
            <label className="field-label" htmlFor="live-motion">LIVE TARGET MOVEMENT</label>
            <select id="live-motion" value={settings.liveMotion} onChange={e=>change("liveMotion",e.target.value)}>{["Stationary","Moving"].map(x=><option key={x}>{x}</option>)}</select>
            <p className="hint">Black commandos holding rifles. Passive targets only—they never shoot at you. Cleared groups respawn.</p>
            <small data-character-status={combat.assetStatus}>{combat.assetStatus}</small>
            <div className="combat-summary">ACTIVE {combat.remaining} · TARGETS HIT {combat.defeated} · NO RETURN FIRE</div>
          </div>}
          <div className="sub-label">Target size</div>
          <div className="segmented">
            {[
              ["Small", 1.3],
              ["Medium", 2.6],
              ["Large", 3.8],
            ].map(([name, n]) => (
              <button
                key={name}
                className={settings.size === n ? "active" : ""}
                onClick={() => change("size", n as number)}
              >
                {name}
              </button>
            ))}
          </div>
          <details className="custom-size">
            <summary>
              Custom size <span>{settings.size.toFixed(1)} m wide</span>
            </summary>
            <input
              aria-label="Custom target width"
              type="range"
              min="0.5"
              max="5"
              step="0.1"
              value={settings.size}
              onChange={(e) => change("size", +e.target.value)}
            />
          </details>
        </div>
        <div className="control-block">
          <div className="field-label">
            <Wind size={14} /> WIND CONDITIONS{" "}
            <span className="value-label">
              {settings.wind === 0 ? "OFF" : `${settings.wind} m/s`}
            </span>
          </div>
          <input
            aria-label="Wind strength"
            type="range"
            min="0"
            max="15"
            value={settings.wind}
            onChange={(e) => change("wind", +e.target.value)}
          />
          <div className="range-limits">
            <span>Calm</span>
            <button
              className="text-button"
              onClick={() => change("direction", settings.direction * -1)}
            >
              {settings.direction > 0 ? "Left → right" : "Right → left"}
            </button>
          </div>
        </div>
        <div className="control-block">
          <label className="field-label" htmlFor="aim-mode">AIM CONTROL</label>
          <select id="aim-mode" value={settings.aimMode} onChange={e=>change("aimMode",e.target.value)}>{["Pointer follow","Camera look"].map(x=><option key={x}>{x}</option>)}</select>
          <p className="hint">{settings.aimMode === "Pointer follow" ? "Move the pointer: crosshair and gun follow the same aim point." : "Move across the range to turn the camera and gun together. Crosshair stays centered."}</p>
        </div>
        <div className="control-block compact">
          <label className="field-label" htmlFor="lighting">
            <Sun size={14} /> ENVIRONMENT
          </label>
          <div className="select-wrap">
            <select
              id="lighting"
              value={settings.lighting}
              onChange={(e) => change("lighting", e.target.value)}
            >
              {["Indoor", "Daylight", "Dusk", "Night"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
            <ChevronDown size={14} />
          </div>
        </div>
        <div className="control-block last">
          <div className="field-label">
            <Shield size={14} /> DIFFICULTY
          </div>
          <div className="segmented">
            {["Casual", "Realistic", "Expert"].map((x) => (
              <button
                key={x}
                className={settings.difficulty === x ? "active" : ""}
                onClick={() => change("difficulty", x)}
              >
                {x}
              </button>
            ))}
          </div>
          <p className="hint">
            {settings.difficulty === "Casual"
              ? "Reduced spread. No bullet drop or wind drift."
              : "Projectile travel, bullet drop and wind drift enabled."}
          </p>
        </div>
      </div>
      <div className="panel-foot">
        <span className="live-dot" /> Changes apply instantly
      </div>
    </aside>
  );

  return (
    <div className="app-shell">
      <nav className="sidebar">
        <button
          className="brand-mark"
          aria-label="Shooting Range home"
          onClick={() => setPage("Range")}
        >
          <Crosshair size={28} />
        </button>
        <div className="nav-list">
          {navItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => setPage(name)}
              className={page === name ? "nav-item selected" : "nav-item"}
              title={name}
            >
              <Icon size={21} />
              <span>
                {name === "Statistics" ? "Stats" : name === "Workbench" ? "Loadout" : name}
              </span>
            </button>
          ))}
        </div>
        <button className="nav-item help-nav" onClick={() => setHelp(true)}>
          <HelpCircle size={21} />
          <span>Help</span>
        </button>
        <div className="sidebar-bottom">
          SR<span>01</span>
        </div>
      </nav>
      <div className="workspace">
        <header className="app-header">
          <div className="wordmark">
            SHOOTING<span>RANGE</span>
            <i> / </i>
            <small>THE PRECISION SANDBOX</small>
          </div>
          <div className="header-right">
            <span className="prototype-tag">PROTOTYPE</span>
            <span className="header-divider" />
            <div className="user-avatar">G</div>
            <div className="user-details">
              <b>Guest operator</b>
              <span>
                <span className="live-dot" /> Local progress
              </span>
            </div>
            <button
              className="icon-button"
              aria-label="Account information"
              onClick={() =>
                setNotice(
                  "Guest mode: saves stay in this browser. Google accounts are not included in this prototype.",
                )
              }
            >
              <ChevronDown size={15} />
            </button>
          </div>
        </header>
        <main>
          <div className="page-heading">
            <div>
              <div className="breadcrumb">
                TRAINING GROUNDS <ChevronRight size={12} /> {page.toUpperCase()}
              </div>
              <h1>
                {page === "Range"
                  ? "Make every shot count."
                  : page === "Missions" ? "Rise through the missions."
                  : page === "Locker"
                    ? "Your weapon locker."
                    : page === "Workbench"
                      ? "Fine-tune your loadout."
                      : page === "Statistics"
                        ? "Track your precision."
                        : "Your range. Your rules."}
              </h1>
              <p>
                {page === "Range"
                  ? "Pick your weapon. Set your distance. Find your focus."
                  : page === "Missions" ? "Ten increasing objectives. Aim for red. Unlock your next level."
                  : page === "Locker"
                    ? `${weapons.length} detailed textured 3D weapons.`
                    : page === "Workbench"
                      ? "Purpose-built attachments. Meaningful changes. No incompatible combinations."
                      : page === "Statistics"
                        ? "Every shot is a chance to improve. All progress is saved on this device."
                        : "Customize your session and make the range work for you."}
              </p>
            </div>
            <div className="heading-actions">
              <a href="/model-review" style={{color:"#fa8a45",fontSize:12}}>Preview new 3D models</a>
              <div className="level-card">
                <Shield size={18} />
                <div>
                  <span>OPERATOR LEVEL</span>
                  <b>{String(level).padStart(2, "0")}</b>
                </div>
                <div className="level-progress">
                  <i style={{ width: `${(stats.score % 250) / 2.5}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: page === "Range" ? "block" : "none" }}>
            <div className="range-topline">
              <div className="range-title">
                <span className="live-dot" />
                <b>ALPHA RANGE</b>
                <span className="divider" />
                <span>Lane 03</span>
                <span className="lane-tag">INDOOR / 300M</span>
              </div>
              <div className="mode-switch">
                <span>MODE</span>
                <div className="select-wrap">
                  <select
                    aria-label="Training mode"
                    value={settings.mode}
                    onChange={(e) => changeMode(e.target.value)}
                  >
                    {modes.map((m) => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                  <ChevronDown size={13} />
                </div>
              </div>
            </div>
            <div className="range-grid">
              <section className="game-panel">
                <div className="range-view">
                  <div ref={host} className="three-host" />
                  <div className="viewport-shade" />
                  {ads && <div className="scope-lens" data-scope-active="true"><span>{loadout.optic === "Iron sights" ? "1.65× SIGHT" : loadout.optic.toUpperCase()} · SHIFT+L TO EXIT</span><i/><i/></div>}
                  {combatMode && <>
                    {hurt > 0 && <div key={hurt} className="damage-vignette" />}
                    <div className="combat-hud" data-health={combat.health} data-wave={combat.wave} data-defeated={combat.defeated}>
                      <div><Shield size={14} /><b>{combat.health}</b><span>HEALTH</span><i><em style={{width: `${combat.health}%`}} /></i></div>
                      <small>WAVE {combat.wave} · {combat.remaining} ACTIVE {combat.cover ? "· IN COVER" : ""}</small>
                    </div>
                    {combat.intermission && !combat.gameOver && <div className="wave-clear">WAVE CLEAR <small>Next wave incoming</small></div>}
                    {combat.gameOver && <div className="paused-overlay combat-game-over"><Shield size={30} /><h2>Combat complete.</h2><p>Wave {combat.wave} · {combat.defeated} opponents defeated · {session.score} points</p><button className="primary-button" onClick={reset}><RotateCcw size={15} /> Restart combat</button></div>}
                  </>}
                  <div className="range-status">
                    <span className="live-dot" />
                    {paused
                      ? "SESSION PAUSED"
                      : challenge
                        ? `CHALLENGE / ${remaining}s`
                        : combatMode ? "COMBAT IS LIVE" : "RANGE IS LIVE"}
                    <span>●</span>
                    {combatMode ? "VIRTUAL OPPONENTS" : `${settings.distance} METERS`}
                  </div>
                  <div className="viewport-tools">
                    <button className={ads ? "scope-active" : ""} aria-label={ads ? "Disable scope" : "Enable scope"} aria-pressed={ads} title="Shift+L — scope toggle" onClick={() => engine.current?.toggleScope()}><Crosshair size={16}/></button>
                    <button
                      aria-label={settings.volume ? "Mute sound" : "Enable sound"}
                      onClick={() => change("volume", settings.volume ? 0 : 0.45)}
                    >
                      {settings.volume ? <Volume2 size={16} /> : <VolumeX size={16} />}
                    </button>
                    <button aria-label="Fullscreen range" onClick={fullscreen}>
                      <Maximize2 size={16} />
                    </button>
                  </div>
                  <div
                    className={"crosshair " + (hit ? "confirmed" : "")}
                    style={{ left: `${aim.x}%`, top: `${aim.y}%` }}
                  >
                    <i />
                    <i />
                    <i />
                    <i />
                    <b />
                  </div>
                  {hit && (
                    <div
                      key={hit.key}
                      className="hit-popup"
                      style={{ left: `${hit.x}%`, top: `${hit.y}%` }}
                    >
                      +{hit.score}
                      <span>{combatMode ? hit.score === 10 ? "HEAD HIT" : "HIT" : hit.score === 10 ? "BULLSEYE" : "ON TARGET"}</span>
                    </div>
                  )}
                  <div className="range-compass">
                    <span>W</span>
                    <i />
                    <i />
                    <i />
                    <b>N</b>
                    <i />
                    <i />
                    <i />
                    <span>E</span>
                  </div>
                  <div className="range-hud">
                    <div className="equipped-label">
                      <span>NOW EQUIPPED</span>
                      <strong>{weapon.name}</strong>
                      <small>
                        {weapon.caliber} <i> / </i> {weapon.automatic ? "AUTO" : "SEMI / SINGLE"}
                      </small>
                      <small className="model-status" data-model-status={modelStatus}>{modelStatus}</small>
                    </div>
                    <div className="ammo-display">
                      <div>
                        <strong>{String(ammo).padStart(2, "0")}</strong>
                        <span>/ {weapon.magazine}</span>
                      </div>
                      <small>
                        {reloading
                          ? "RELOADING…"
                          : ammo === 0
                            ? "MAGAZINE EMPTY"
                            : ads
                              ? "AIMING DOWN SIGHTS"
                              : "ROUNDS REMAINING"}
                      </small>
                      <div className="ammo-ticks">
                        {Array.from({ length: Math.min(20, weapon.magazine) }, (_, i) => (
                          <i
                            key={i}
                            className={
                              i < (ammo / weapon.magazine) * Math.min(20, weapon.magazine)
                                ? "filled"
                                : ""
                            }
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  {paused && (
                    <div className="paused-overlay">
                      <Pause size={30} />
                      <h2>
                        {remaining === 0 && challenge ? "Challenge complete" : "Take a breath."}
                      </h2>
                      <p>
                        {remaining === 0 && challenge
                          ? `You scored ${session.score} points with ${accuracy}% accuracy.`
                          : "Your range session is paused."}
                      </p>
                      <button
                        className="primary-button"
                        onClick={() => (remaining === 0 ? reset() : setPaused(false))}
                      >
                        <Play size={15} />
                        {remaining === 0 ? "New challenge" : "Resume session"}
                      </button>
                    </div>
                  )}
                  {engineError && (
                    <div className="paused-overlay">
                      <h2>WebGL unavailable</h2>
                      <p>{engineError}</p>
                      <p>Try a browser with hardware acceleration enabled.</p>
                    </div>
                  )}
                  <div className="viewport-corner tl" />
                  <div className="viewport-corner br" />
                </div>
                <div className="game-toolbar">
                  <div className="key-hints">
                    <span>
                      <kbd>LMB</kbd> Fire
                    </span>
                    <span>
                      <kbd>SHIFT+L</kbd> Scope
                    </span>
                    <span>
                      <kbd>R</kbd> Reload
                    </span>
                    <span>
                      <kbd>I</kbd> Inspect
                    </span>
                  </div>
                  <div className="toolbar-actions">
                    <button
                      onClick={() => engine.current?.lock()}
                      title="Mouse-look mode; Escape releases the mouse"
                    >
                      <MousePointer2 size={14} />
                      <span>Mouse lock</span>
                    </button>
                    <span className="divider" />
                    <button
                      onClick={() => setPaused((p) => !p)}
                      aria-label={paused ? "Resume session" : "Pause session"}
                    >
                      {paused ? <Play size={15} /> : <Pause size={15} />}
                    </button>
                  </div>
                </div>
                <div className="session-strip">
                  <div>
                    <SectionLabel>SESSION SCORE</SectionLabel>
                    <strong>
                      {String(session.score).padStart(3, "0")}
                      <span>pts</span>
                    </strong>
                  </div>
                  <div>
                    <SectionLabel>ACCURACY</SectionLabel>
                    <strong>
                      {accuracy}
                      <span>%</span>
                    </strong>
                    <div className="mini-progress">
                      <i style={{ width: `${accuracy}%` }} />
                    </div>
                  </div>
                  <div>
                    <SectionLabel>SHOTS FIRED</SectionLabel>
                    <strong>
                      {String(session.shots).padStart(2, "0")}
                      <small>{session.hits} on target</small>
                    </strong>
                  </div>
                  <div>
                    <SectionLabel>BULLSEYES</SectionLabel>
                    <strong>
                      {String(session.bullseyes).padStart(2, "0")}
                      <Target size={19} />
                    </strong>
                  </div>
                  <button
                    className="reset-session"
                    onClick={reset}
                    title="Clear targets and start a new session"
                  >
                    <RotateCcw size={16} />
                    <span>New session</span>
                  </button>
                </div>
              </section>
              {combatMode ? combatControls : rangeControls}
            </div>
            <section className="loadout-strip panel">
              <div className="loadout-intro">
                <SectionLabel>ACTIVE LOADOUT</SectionLabel>
                <div>
                  <span className="category-dot" />
                  {weapon.category.toUpperCase()}
                </div>
                <h3>{weapon.name}</h3>
                <button className="text-button orange" onClick={() => setPage("Locker")}>
                  Change weapon <MoveRight size={15} />
                </button>
              </div>
              <div className="loadout-art">
                <WeaponArt weapon={weapon} />
              </div>
              <div className="attachment-summary">
                {[
                  { key: "optic", label: "OPTIC", icon: Crosshair },
                  { key: "grip", label: "UNDERBARREL", icon: SlidersHorizontal },
                  { key: "muzzle", label: "MUZZLE", icon: Wrench },
                ].map(({ key, label, icon: Icon }) => (
                  <button key={key} onClick={() => setPage("Workbench")}>
                    <span>
                      <Icon size={15} />
                      {label}
                    </span>
                    <b>{loadout[key as keyof Loadout]}</b>
                  </button>
                ))}
              </div>
              <button className="workbench-button" onClick={() => setPage("Workbench")}>
                <SlidersHorizontal size={17} />
                <span>Open workbench</span>
                <ArrowUpRight size={16} />
              </button>
            </section>
            <div className="bottom-note">
              <span>
                <HardDrive size={13} />
                {saveError
                  ? "Local storage unavailable — progress is not being saved."
                  : "Loadouts and progress saved locally."}
              </span>
              <span>
                {weapons.length} WEAPONS <i> / </i> {categories.length} CATEGORIES <i> / </i> TEXTURED 3D
              </span>
            </div>
            <div className="touch-controls">
              {combatMode && <div className="touch-combat"><button onClick={() => engine.current?.dodge(-1)}>← Dodge</button><button onClick={() => engine.current?.setCover(!combat.cover)}>{combat.cover ? "Uncover" : "Cover"}</button><button onClick={() => engine.current?.dodge(1)}>Dodge →</button></div>}
              <button aria-pressed={ads} onClick={() => engine.current?.toggleScope()}>
                <Crosshair size={17} /> {ads ? "Unscope" : "Scope"}
              </button>
              <button className="primary-button" onClick={() => engine.current?.fire()}>
                <Target size={18} /> Fire
              </button>
              <button onClick={() => engine.current?.reload()}>
                <RotateCcw size={17} /> Reload
              </button>
            </div>
          </div>

          {page === "Missions" && <Missions weapon={weapon} loadout={loadout} volume={settings.volume} />}

          {page === "Locker" && (
            <>
              <div className="locker-toolbar">
                <div className="category-filters">
                  {["All weapons", ...categories].map((c) => (
                    <button
                      key={c}
                      className={filter === c ? "active" : ""}
                      onClick={() => setFilter(c)}
                    >
                      {c}
                      <span>
                        {c === "All weapons" ? weapons.length : weapons.filter((w) => w.category === c).length}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="search-field">
                  <Search size={16} />
                  <input
                    placeholder="Search weapons…"
                    aria-label="Search weapons"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>
              <div className="locker-grid">
                {visible.map((w) => (
                  <article
                    key={w.id}
                    className={"weapon-card panel " + (weaponId === w.id ? "equipped" : "")}
                  >
                    <div className="weapon-card-top">
                      <span>{w.category.toUpperCase()}</span>
                      {weaponId === w.id ? (
                        <b>
                          <Check size={12} /> EQUIPPED
                        </b>
                      ) : (
                        <small>{w.rarity}</small>
                      )}
                    </div>
                    <WeaponTurntable weapon={w} />
                    <h3>{w.name}</h3>
                    <div className="card-asset-status">{modelLabel(w)}</div>
                    <p>
                      {w.caliber}
                      <span>{w.automatic ? "AUTO" : "SINGLE"}</span>
                    </p>
                    <div className="weapon-stat-pair">
                      <span>
                        Damage <b>{w.damage}</b>
                      </span>
                      <span>
                        Capacity <b>{w.magazine}</b>
                        {w.magazineLayout && <small>{w.magazineLayout.count} × {w.magazineLayout.roundsEach}</small>}
                      </span>
                      <span>
                        RPM <b>{w.rpm}</b>
                      </span>
                    </div>
                    <button
                      className={weaponId === w.id ? "secondary-button" : "primary-button"}
                      onClick={() => choose(w)}
                    >
                      {weaponId === w.id ? <Check size={14} /> : <Crosshair size={14} />}{" "}
                      {weaponId === w.id ? "Equipped" : "Equip weapon"}
                    </button>
                  </article>
                ))}
              </div>
              {!visible.length && <div className="empty-state">No weapons match your search.</div>}
              <div className="bottom-note">
                <span>
                  {weapons.length} licensed detailed textured 3D imports. No low-poly weapon substitutes. Generic and inspired source models are labeled; gameplay is simulated.
                </span>
                <a
                  className="text-button orange"
                  href="/data/weapons.json"
                  download="weapon-balance-sheet.json"
                >
                  <Download size={13} /> Weapon balance sheet
                </a>
                <button className="text-button orange" onClick={() => setPage("Range")}>
                  Back to range <MoveRight size={15} />
                </button>
              </div>
            </>
          )}

          {page === "Workbench" && (
            <div className="workbench-grid">
              <div className="panel weapon-preview">
                <div className="panel-heading">
                  <span>WEAPON WORKBENCH</span>
                  <span>{weapon.rarity}</span>
                </div>
                <div className="preview-grid">
                  <ModelPreview weapon={weapon} loadout={loadout} />
                  <WeaponArt weapon={weapon} large />
                  <div className="preview-name">
                    <SectionLabel>{weapon.category.toUpperCase()}</SectionLabel>
                    <h2>{weapon.name}</h2>
                    <p>{weapon.description}</p>
                    {weapon.magazineLayout && <p>{weapon.magazine} simulated rounds · {weapon.magazineLayout.count} × {weapon.magazineLayout.roundsEach}</p>}
                  </div>
                </div>
                <div className="weapon-details">
                  <span>
                    CALIBER <b>{weapon.caliber}</b>
                  </span>
                  <span>
                    WEIGHT <b>{weapon.weight} kg</b>
                  </span>
                  <span>
                    VELOCITY <b>{Math.round(effective.velocity)} m/s</b>
                  </span>
                  <span>
                    RELOAD <b>{weapon.reload}s</b>
                  </span>
                </div>
                <div className="stat-bars">
                  <StatBar label="Damage" value={effective.damage} />
                  <StatBar label="Accuracy" value={effective.accuracy} />
                  <StatBar label="Recoil control" value={100 - effective.recoil} />
                  <StatBar label="Handling" value={effective.handling} />
                </div>
                <div className="workbench-footer">
                  <button className="secondary-button" onClick={() => setPage("Locker")}>
                    <Boxes size={15} /> Change weapon
                  </button>
                  <button className="primary-button" onClick={() => setPage("Range")}>
                    <Play size={15} /> Test on range
                  </button>
                </div>
              </div>
              <div className="panel attachment-panel">
                <div className="panel-heading">
                  <span>
                    <SlidersHorizontal size={16} /> Attachments
                  </span>
                  <span>AUTO-SAVED</span>
                </div>
                {(["optic", "grip", "muzzle"] as const).map((key) => (
                  <div className="attachment-block" key={key}>
                    <SectionLabel>
                      {key === "grip" ? "UNDERBARREL / SUPPORT" : key.toUpperCase()}
                    </SectionLabel>
                    <div className="attachment-options">
                      {opts[key].map((option) => (
                        <button
                          key={option}
                          className={loadout[key] === option ? "active" : ""}
                          onClick={() => attach(key, option)}
                        >
                          {option}
                          {loadout[key] === option && <Check size={15} />}
                        </button>
                      ))}
                    </div>
                    <p className="hint">
                      {key === "optic"
                        ? "Optics improve accuracy and change aiming magnification."
                        : key === "grip"
                          ? "Support reduces recoil. A bipod trades handling for stability."
                          : weapon.kind === "Bow" || weapon.kind === "Crossbow"
                            ? "Broadheads increase damage. Suppressors are not compatible."
                            : "Suppressors soften sound and reduce velocity. Compensators reduce recoil."}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === "Statistics" && (
            <>
              <div className="stats-overview">
                {[
                  { label: "TOTAL SCORE", value: stats.score, icon: Trophy },
                  {
                    label: "LIFETIME ACCURACY",
                    value: `${stats.shots ? Math.round((stats.hits / stats.shots) * 100) : 0}%`,
                    icon: Target,
                  },
                  { label: "TOTAL SHOTS", value: stats.shots, icon: Crosshair },
                  { label: "BULLSEYES", value: stats.bullseyes, icon: CircleDot },
                ].map(({ label, value, icon: Icon }) => (
                  <div className="panel big-stat" key={label}>
                    <Icon size={24} />
                    <SectionLabel>{label}</SectionLabel>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
              <div className="stats-lower">
                <div className="panel progression-panel">
                  <SectionLabel>OPERATOR PROGRESSION</SectionLabel>
                  <h2>Level {level}</h2>
                  <p>{stats.score % 250} / 250 XP to your next level</p>
                  <div className="progress-track">
                    <i style={{ width: `${(stats.score % 250) / 2.5}%` }} />
                  </div>
                  <div className="achievement">
                    <Shield size={30} />
                    <div>
                      <h3>
                        {stats.bullseyes >= 10 ? "Sharpshooter" : "Precision takes practice."}
                      </h3>
                      <p>
                        {stats.bullseyes >= 10
                          ? "Ten bullseyes earned. Keep the streak going."
                          : `${stats.bullseyes} / 10 bullseyes for the Sharpshooter medal.`}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="panel session-history">
                  <SectionLabel>PERSONAL RECORDS</SectionLabel>
                  <div>
                    <span>Best completed session</span>
                    <b>{stats.best} pts</b>
                  </div>
                  <div>
                    <span>Sessions completed</span>
                    <b>{stats.sessions}</b>
                  </div>
                  <div>
                    <span>Hits on target</span>
                    <b>{stats.hits}</b>
                  </div>
                  <p className="hint">
                    Complete a session with “New session” to record your best. No online leaderboard
                    in guest mode.
                  </p>
                  <button className="primary-button" onClick={() => setPage("Range")}>
                    Keep training <MoveRight size={15} />
                  </button>
                </div>
              </div>
            </>
          )}

          {page === "Settings" && (
            <>
            <div className="settings-grid">
              {rangeControls}
              <div className="panel general-settings">
                <div className="panel-heading">
                  <span>
                    <Volume2 size={16} /> Sound & experience
                  </span>
                </div>
                <div className="settings-body">
                  <div className="field-label">
                    MASTER VOLUME{" "}
                    <span className="value-label">{Math.round(settings.volume * 100)}%</span>
                  </div>
                  <input
                    aria-label="Master volume"
                    type="range"
                    min="0"
                    max="1"
                    step=".01"
                    value={settings.volume}
                    onChange={(e) => change("volume", +e.target.value)}
                  />
                  <p className="hint">
                    Original synthesized weapon reports and distance-attenuated target impacts.
                    Suppressors change tone and volume.
                  </p>
                  <div className="setting-info">
                    <HardDrive size={20} />
                    <div>
                      <h3>Guest progress</h3>
                      <p>
                        Your stats, loadouts and preferences are stored in this browser. Google
                        sign-in and cloud synchronization are not part of this prototype.
                      </p>
                    </div>
                  </div>
                  <button
                    className="secondary-button"
                    onClick={() => {
                      const blob = new Blob(
                        [
                          JSON.stringify(
                            { version: 1, stats, settings, loadouts, weaponId },
                            null,
                            2,
                          ),
                        ],
                        { type: "application/json" },
                      );
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "shooting-range-save.json";
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    <Download size={15} /> Export local save
                  </button>
                  <div className="setting-info">
                    <HelpCircle size={20} />
                    <div>
                      <h3>Made for practice</h3>
                      <p>
                        A training sandbox with licensed 3D assets and clearly labeled procedural fallbacks. No real-world
                        weapon instruction, multiplayer or paid unlocks.
                      </p>
                    </div>
                  </div>
                  <button className="secondary-button" onClick={() => setHelp(true)}>
                    View controls & tutorial <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
            </div>
            <AssetCredits />
            <div className="panel character-credits"><h3>Virtual character assets</h3><p>Realistic-proportioned base: {characterCredit.author}. <a href={characterCredit.source} target="_blank" rel="noreferrer">Source repository</a> · <a href={characterCredit.licenseUrl} target="_blank" rel="noreferrer">{characterCredit.license}</a>.</p><p>{characterCredit.changes} Stylized characters, armor, combat animation are original procedural work. Opponent rifles use the licensed M4A1 model. All opponents are fictional virtual characters. Rendering uses Three.js.</p></div>
            </>
          )}
        </main>
        <footer>
          <span>
            SHOOTING RANGE <b>v0.2</b>
          </span>
          <span>
            <span className="live-dot" /> SYSTEMS ONLINE <i> / </i> LOCAL GUEST SESSION
          </span>
          <button onClick={() => setHelp(true)}>
            Controls & help <ArrowUpRight size={12} />
          </button>
        </footer>
      </div>
      {notice && (
        <output className="toast" aria-live="polite">
          <Check size={16} />
          {notice}
        </output>
      )}
      {help && (
        <div className="modal-backdrop">
          <dialog open className="help-modal panel" aria-modal="true" aria-label="Range controls">
            <button
              className="close-modal icon-button"
              aria-label="Close help"
              onClick={() => setHelp(false)}
            >
              <X size={20} />
            </button>
            <Crosshair size={30} className="orange" />
            <h2>Welcome to the range.</h2>
            <p>
              All {weapons.length} textured weapons are available. Choose one in the locker, customize it in the
              workbench, and take your shot.
            </p>
            <div className="help-rows">
              {[
                ["Mouse / touch", "Move over a target and click or tap to fire."],
                ["Hold LMB / Space", "Automatic weapons fire continuously."],
                ["Shift + L / Z", "Toggle your scope. It stays active through firing, reloading and mouse release until toggled again."],
                ["RMB", "Hold to aim temporarily when the scope toggle is off."],
                ["R", "Reload your current weapon."],
                ["A / D · C", "Combat: move left/right; hold C for cover. You cannot fire from cover."],
                ["Combat waves", "Choose Realistic or Stylized opponents. Defeat each wave; dodge incoming tracers or take cover. Restart restores health."],
                ["I", "Inspect the equipped 3D model. Rotate it freely in the workbench."],
                ["Mouse lock", "Optional first-person mouse-look. Escape releases it."],
                ["Escape", "Pause or resume the session."],
              ].map(([k, v]) => (
                <div key={k}>
                  <kbd>{k}</kbd>
                  <span>{v}</span>
                </div>
              ))}
            </div>
            <p className="hint">
              Casual mode removes wind drift and bullet drop. Realistic and Expert enable projectile
              travel and ballistics. Mobile: tap targets to shoot or use the Fire / Scope / Reload
              buttons. Scope is a persistent toggle; tap it again to exit. Visible streaks, muzzle smoke and brass ejection are visual game effects.
            </p>
            <button
              className="primary-button"
              onClick={() => {
                setHelp(false);
                setPage("Range");
              }}
            >
              Enter the range <MoveRight size={16} />
            </button>
          </dialog>
        </div>
      )}
    </div>
  );
}
