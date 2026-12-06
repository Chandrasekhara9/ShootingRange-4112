import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { targetTexture } from "./models";
import { effectiveStats, type Weapon, type RangeSettings, type Loadout } from "./weapons";
import { RangeAudio } from "./audio";
import { assetsFor, modelLabel } from "./assets";
import { loadAssetModel, disposeModel } from "./asset-models";
import { CombatArena, type CombatState } from "./combat";
import { enhanceIndoorRange } from "./indoor-details";
import { ShotEffects, weaponMuzzle } from "./shot-effects";
import { missionScore } from "./missions";

type Callbacks = {
  combat: (state: CombatState) => void;
  hurt: () => void;
  model: (status: string) => void;
  ammo: (n: number, reloading: boolean) => void;
  shot: () => void;
  hit: (score: number, x: number, y: number) => void;
  aim: (x: number, y: number) => void;
  zoom: (ads: boolean) => void;
};
export class RangeEngine {
  renderer: T.WebGLRenderer;
  scene = new T.Scene();
  camera = new T.PerspectiveCamera(52, 1, 0.05, 400);
  targets = new T.Group();
  view = new T.Group();
  marks = new T.Group();
  targetMeshes: T.Mesh[] = [];
  holes: T.Mesh[] = [];
  audio = new RangeAudio();
  combat: CombatArena;
  private strafe = 0;
  private playerX = 0;
  private previousFrame = performance.now();
  private lastShadowUpdate = 0;
  weapon: Weapon;
  loadout: Loadout;
  settings: RangeSettings;
  ammo = 30;
  reloading = false;
  paused = false;
  ads = false;
  scopeLatched = false;
  effects = new ShotEffects();
  private muzzleLocal = new T.Vector3(0, .02, -.9);
  pointer = new T.Vector2(0, 0);
  private holding = false;
  private yaw = 0;
  private pitch = 0;
  private recoil = 0;
  private lastShot = 0;
  private equipVersion = 0;
  private modelReady = false;
  private disposed = false;
  private frame = 0;
  private inspectUntil = 0;
  private reloadTimer?: ReturnType<typeof setTimeout>;
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private resize: ResizeObserver;
  private cleanups: (() => void)[] = [];
  private start = performance.now();
  private flash = new T.Mesh(
    new T.SphereGeometry(0.035, 8, 6),
    new T.MeshBasicMaterial({ color: "#ffb962" }),
  );

  constructor(
    private host: HTMLDivElement,
    w: Weapon,
    l: Loadout,
    s: RangeSettings,
    private cb: Callbacks,
  ) {
    this.weapon = w;
    this.loadout = l;
    this.settings = s;
    this.renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = T.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.outputColorSpace = T.SRGBColorSpace;
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    const pmrem = new T.PMREMGenerator(this.renderer);
    const environment = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(environment).texture;
    this.scene.environmentIntensity = 0.7;
    environment.dispose();
    pmrem.dispose();
    this.renderer.domElement.setAttribute(
      "aria-label",
      "Interactive 3D shooting range. Click to fire, R to reload.",
    );
    this.host.appendChild(this.renderer.domElement);
    this.camera.position.set(0, 1.8, 3);
    this.scene.add(this.camera);
    this.scene.add(this.targets, this.marks, this.effects.group);
    this.combat = new CombatArena(this.camera, cb.combat, cb.hurt);
    this.scene.add(this.combat.group);
    this.camera.add(this.view);
    this.flash.visible = false;
    this.camera.add(this.flash);
    this.flash.position.set(0.2, -0.16, -0.85);
    this.buildRoom();
    enhanceIndoorRange(this.scene);
    this.configure(s);
    this.equip(w, l);
    this.resize = new ResizeObserver(() => {
      const { width, height } = host.getBoundingClientRect();
      if (width === 0 || height === 0) return;
      this.renderer.setSize(width, height);
      this.camera.aspect = width / Math.max(1, height);
      this.camera.updateProjectionMatrix();
      this.view.scale.setScalar(this.camera.aspect < 1 ? 0.39 : 0.52);
    });
    this.resize.observe(host);
    this.events();
    this.animate();
  }
  private box(
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    color: string,
    emissive = false,
  ) {
    const m = new T.Mesh(
      new T.BoxGeometry(a, b, c),
      new T.MeshStandardMaterial({
        color,
        metalness: emissive ? 0 : 0.15,
        roughness: 0.85,
        emissive: emissive ? color : "#000000",
        emissiveIntensity: emissive ? 2 : 0,
      }),
    );
    m.position.set(x, y, z);
    this.scene.add(m);
    return m;
  }
  private buildRoom() {
    this.scene.add(new T.HemisphereLight("#c8d8db", "#3b3529", 1.7));
    this.scene.add(new T.AmbientLight("#c5cfbf", 0.8));
    const light = new T.DirectionalLight("#fff0d4", 2.4);
    light.position.set(2, 9, 3);
    this.scene.add(light);
    this.box(0, -0.16, -145, 16, 0.3, 310, "#66685e");
    this.box(-8, 3, -145, 0.25, 6, 310, "#404941");
    this.box(8, 3, -145, 0.25, 6, 310, "#404941");
    this.box(0, 6, -145, 16, 0.2, 310, "#363c38");
    for (let z = 0; z > -310; z -= 10) {
      this.box(0, 5.8, z, 16, 0.3, 0.25, "#242a28");
      for (const x of [-5, 0, 5]) {
        this.box(x, 5.62, z + 0.4, 2.4, 0.045, 0.16, "#fff0cf", true);
        this.box(x, 5.54, z + 0.4, 2.7, 0.09, 0.28, "#292f2c");
      }
      for (const x of [-7.84, 7.84]) {
        this.box(x, 2.6, z, 0.2, 5.2, 0.4, "#252d28");
        this.box(x, 1.2, z, 0.03, 0.05, 3, "#cc8245", true);
      }
      const mat = new T.LineBasicMaterial({ color: "#73756b" });
      const geom = new T.BufferGeometry().setFromPoints([
        new T.Vector3(-8, 0.006, z),
        new T.Vector3(8, 0.006, z),
      ]);
      this.scene.add(new T.Line(geom, mat));
    }
    for (const x of [-5.3, -2.65, 2.65, 5.3]) {
      this.box(x, 0.01, -145, 0.03, 0.01, 300, "#b5ae85");
      this.box(x, 1.85, 2.6, 0.1, 3.7, 2, "#252b28");
      this.box(x, 1.8, 1.57, 0.12, 3.6, 0.08, "#8e947e");
      this.box(x - 0.28, 0.72, 2, 0.48, 0.1, 1.2, "#a9ac95");
    }
    // Nearfield workstation and lane safety line.
    this.box(0, 0.76, 2.7, 2.4, 0.08, 0.65, "#52594e");
    this.box(0, 0.36, 2.8, 2.25, 0.7, 0.09, "#2d342f");
    this.box(0, 0.005, 1.8, 15, 0.015, 0.075, "#e2a464");
    this.box(0, 2.8, -305, 16, 5.6, 0.2, "#242a25");
    for (const x of [-6, -3, 0, 3, 6]) this.box(x, 3.1, -304.8, 2.3, 4.8, 0.09, "#424a3f");
    // Distance milestones down the lane.
    for (const z of [10, 25, 50, 100, 200, 300]) {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 64;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#ccb797";
      ctx.font = "bold 42px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${z} M`, 128, 46);
      const sign = new T.Mesh(
        new T.PlaneGeometry(1.6, 0.4),
        new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true }),
      );
      sign.position.set(-6.7, 0.35, 3 - z);
      this.scene.add(sign);
    }
  }
  private disposeGroup(g: T.Group) {
    disposeModel(g);
    g.traverse((o) => {
      if (o instanceof T.Line) {
        o.geometry.dispose();
        const materials = Array.isArray(o.material) ? o.material : [o.material];
        materials.forEach((m) => m.dispose());
      }
    });
    g.clear();
  }
  configure(s: RangeSettings) {
    if(this.settings.aimMode !== s.aimMode){this.yaw=0;this.pitch=0;}
    this.settings = s;
    this.renderer.shadowMap.needsUpdate = true;
    const combatMode = s.mode === "Combat waves";
    const live = !combatMode && s.target === "Live commandos";
    if (s.aimMode === "Pointer follow" && document.pointerLockElement === this.renderer.domElement) void document.exitPointerLock();
    this.pointer.set(0,0); this.cb.aim(50,50);
    this.combat.configure(combatMode || live, live ? "Realistic" : s.combatStyle === "Stylized" ? "Stylized" : "Realistic", live, s.liveMotion === "Moving", s.distance);
    this.targets.visible = !combatMode && !live;
    if (!combatMode) { this.playerX = 0; this.strafe = 0; this.camera.position.set(0, 1.8, 3); }
    this.audio.volume = s.volume;
    const colors: Record<string, string> = {
      Indoor: "#424b43",
      Daylight: "#9dada9",
      Dusk: "#534c46",
      Night: "#171f25",
    };
    this.scene.background = new T.Color(colors[s.lighting] || colors.Indoor);
    this.scene.fog = new T.Fog(
      colors[s.lighting] || colors.Indoor,
      35,
      s.lighting === "Night" ? 130 : 350,
    );
    this.renderer.toneMappingExposure =
      s.lighting === "Night" ? 0.65 : s.lighting === "Dusk" ? 0.95 : 1.25;
    this.clearTargets();
    this.disposeGroup(this.targets);
    this.targetMeshes = [];
    const count = s.target === "Mission board" ? 1 : s.target === "Multiple targets" || s.mode === "Steel plates" ? 5 : 3;
    for (let i = 0; i < count; i++) {
      const g = new T.Group();
      const x = (i - (count - 1) / 2) * (s.mode === "Steel plates" ? 1.6 : 3.15);
      g.position.set(x, 2.25, 3 - s.distance);
      const steel = s.mode === "Steel plates" || s.target === "Steel plate";
      const mesh = steel
        ? new T.Mesh(
            new T.CircleGeometry(s.size * 0.32, 32),
            new T.MeshStandardMaterial({
              color: "#a0a89b",
              metalness: 0.7,
              roughness: 0.45,
              side: T.DoubleSide,
            }),
          )
        : new T.Mesh(
            new T.PlaneGeometry(s.size, s.size * 1.25),
            new T.MeshStandardMaterial({ map: targetTexture(s.target, i + 1), side: T.DoubleSide }),
          );
      mesh.userData = { index: i, centerX: x, steel, hitUntil: 0, baseY: 2.25 };
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      g.add(mesh);
      const backing = new T.Mesh(
        new T.BoxGeometry(s.size + 0.1, s.size * 1.25 + 0.1, 0.06),
        new T.MeshStandardMaterial({ color: "#41493d" }),
      );
      backing.position.z = -0.05;
      if (!steel) g.add(backing);
      const post = new T.Mesh(
        new T.BoxGeometry(0.06, 2.8, 0.06),
        new T.MeshStandardMaterial({ color: "#697062" }),
      );
      post.position.set(0, 2.7, -0.1);
      g.add(post);
      const rail = new T.Mesh(
        new T.BoxGeometry(0.5, 0.09, 0.25),
        new T.MeshStandardMaterial({ color: "#333b34" }),
      );
      rail.position.y = 3.3;
      g.add(rail);
      this.targets.add(g);
      this.targetMeshes.push(mesh);
    }
  }
  equip(w: Weapon, l: Loadout) {
    clearTimeout(this.reloadTimer);
    this.reloading = false;
    this.weapon = w;
    this.loadout = l;
    this.ammo = w.magazine;
    this.lastShot = 0;
    this.recoil = 0;
    this.setADS(false);
    this.holding = false;
    this.disposeGroup(this.view);
    this.modelReady = false;
    this.view.scale.setScalar(this.camera.aspect < 1 ? 0.39 : 0.52);
    this.view.position.set(0.34, -0.31, -0.67);
    this.view.rotation.set(0.08, -0.12, -0.025, "YXZ");
    this.cb.ammo(this.ammo, false);
    const version = ++this.equipVersion;
    const asset = assetsFor(w).model;
    this.cb.model(asset ? "Loading downloaded 3D…" : modelLabel(w));
    if (asset) void loadAssetModel(asset, w, l).then(model => {
      if (this.disposed || version !== this.equipVersion) { disposeModel(model); return; }
      this.disposeGroup(this.view);
      this.muzzleLocal.copy(weaponMuzzle(model));
      this.view.add(model);
      this.modelReady = true;
      this.cb.model(modelLabel(w));
    }).catch(() => {
      if (!this.disposed && version === this.equipVersion)
        this.cb.model("3D model failed to load · re-equip to retry");
    });
  }
  setPaused(value: boolean) {
    this.paused = value;
    this.holding = false;
    this.strafe = 0;
    this.combat.setCover(false);
    if (value && document.pointerLockElement === this.renderer.domElement)
      void document.exitPointerLock();
  }
  setADS(value: boolean) {
    this.ads = value || this.scopeLatched;
    this.cb.zoom(this.ads);
  }
  toggleScope() {
    this.scopeLatched = !this.scopeLatched;
    this.setADS(this.scopeLatched);
    this.pointer.set(0, 0); this.cb.aim(50, 50);
  }
  lock() {
    const result = this.renderer.domElement.requestPointerLock?.();
    if (result) void result.catch(() => {});
  }
  inspect() {
    this.inspectUntil = performance.now() + 1800;
  }
  dodge(direction: number) {
    if (this.combat.active && !this.paused && !this.combat.state.gameOver)
      this.playerX = T.MathUtils.clamp(this.playerX + direction * 1.2, -2, 2);
  }
  setCover(value: boolean) {
    if (this.combat.active && !this.paused && !this.combat.state.gameOver) this.combat.setCover(value);
  }
  restartCombat() {
    this.clearTargets(); this.playerX = 0; this.strafe = 0;
    this.camera.position.set(0, 1.8, 3); this.yaw = 0; this.pitch = 0;
    this.combat.restart(); this.equip(this.weapon, this.loadout);
  }
  reload() {
    if (this.reloading || this.ammo === this.weapon.magazine || this.paused) return;
    this.reloading = true;
    this.cb.ammo(this.ammo, true);
    this.audio.click(true);
    this.reloadTimer = setTimeout(() => {
      this.ammo = this.weapon.magazine;
      this.reloading = false;
      this.audio.click(true);
      this.cb.ammo(this.ammo, false);
    }, this.weapon.reload * 1000);
  }
  clearTargets() {
    this.effects.clear();
    this.timers.forEach(clearTimeout);
    this.timers.clear();
    this.flash.visible = false;
    for (const hole of this.holes) {
      hole.removeFromParent();
      hole.geometry.dispose();
      (hole.material as T.Material).dispose();
    }
    this.disposeGroup(this.marks);
    this.holes = [];
    for (const mesh of this.targetMeshes) mesh.userData.hitUntil = 0;
  }
  private later(fn: () => void, ms: number) {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      fn();
    }, ms);
    this.timers.add(timer);
  }
  fire() {
    const now = performance.now();
    if (!this.modelReady) return;
    if (this.paused || this.reloading || (this.combat.active && (this.combat.state.gameOver || this.combat.state.cover)) || now - this.lastShot < 60000 / this.weapon.rpm) return;
    this.lastShot = now;
    if (this.ammo <= 0) {
      this.audio.click();
      this.reload();
      return;
    }
    this.ammo--;
    this.cb.ammo(this.ammo, false);
    this.cb.shot();
    this.audio.shot(this.weapon, this.loadout.muzzle === "Suppressor");
    this.flash.visible = false;
    this.later(() => (this.flash.visible = false), 45);
    const stats = effectiveStats(this.weapon, this.loadout);
    const ray = new T.Raycaster();
    const spread =
      (this.settings.difficulty === "Expert" ? 1.5 : 1) *
      (100 - stats.accuracy) *
      0.00045 *
      (this.ads ? 0.25 : 1) *
      (this.settings.difficulty === "Casual" ? 0.5 : 1);
    const p = this.pointer.clone();
    p.x += (Math.random() - 0.5) * spread;
    p.y += (Math.random() - 0.5) * spread;
    ray.setFromCamera(p, this.camera);
    const distance = this.combat.active && !this.combat.passive ? 12 : this.settings.distance;
    const flight = distance / stats.velocity;
    if (this.settings.difficulty !== "Casual") {
      ray.ray.direction.y -= (4.905 * flight * flight) / distance;
      ray.ray.direction.x +=
        (this.settings.wind * this.settings.direction * flight * 0.025) / distance;
      ray.ray.direction.normalize();
    }
    this.scene.updateMatrixWorld(true);
    const intersect = ray.intersectObjects(this.combat.active ? this.combat.hitboxes : this.targetMeshes.filter((m) => m.parent?.visible))[0];
    const muzzle = this.view.localToWorld(this.muzzleLocal.clone());
    const receiver = this.view.localToWorld(new T.Vector3(.1, -.02, .05));
    const destination = intersect?.point.clone() || ray.ray.at(distance, new T.Vector3());
    this.effects.emit(muzzle, receiver, destination, !["Bow", "Crossbow"].includes(this.weapon.kind), this.loadout.muzzle === "Suppressor", this.weapon.kind === "Launcher");
    if (intersect && this.combat.active) {
      const mesh = intersect.object;
      const point = intersect.point.clone(); const projected = point.clone().project(this.camera);
      this.later(() => {
        if (this.combat.active && this.combat.hit(mesh, stats.damage)) {
          this.audio.impact(intersect.distance, false, point.x);
          this.cb.hit(mesh.userData.zone === "head" ? 10 : 6, (projected.x + 1) * 50, (1 - projected.y) * 50);
        }
      }, intersect.distance / stats.velocity * 1000);
    } else if (intersect) {
      const mesh = intersect.object as T.Mesh;
      const local = mesh.worldToLocal(intersect.point.clone());
      const radius = Math.hypot(local.x, local.y) / this.settings.size;
      const score = this.settings.target === "Mission board" ? missionScore(radius) : radius < 0.05 ? 10 : Math.max(1, 10 - Math.floor(radius * 17));
      const point = intersect.point.clone();
      const projected = point.clone().project(this.camera);
      this.later(() => {
        if (this.settings.mode === "Steel plates" || this.settings.mode === "Pop-up targets")
          mesh.userData.hitUntil = performance.now() + 1500;
        const hole = new T.Mesh(
          new T.CircleGeometry(this.settings.size * 0.012, 10),
          new T.MeshBasicMaterial({ color: "#242821", side: T.DoubleSide }),
        );
        hole.position.copy(local);
        hole.position.z = 0.009;
        mesh.add(hole);
        this.holes.push(hole);
        if (this.holes.length > 80) {
          const old = this.holes.shift()!;
          old.removeFromParent();
          old.geometry.dispose();
          (old.material as T.Material).dispose();
        }
        this.audio.impact(this.settings.distance, mesh.userData.steel, point.x);
        this.cb.hit(score, (projected.x + 1) * 50, (1 - projected.y) * 50);
      }, flight * 1000);
    }
    this.recoil = Math.min(0.1, this.recoil + stats.recoil * 0.00045);
    if ((this.weapon.kind === "Bow" || this.weapon.kind === "Crossbow") && this.ammo === 0) this.later(() => this.reload(), 280);
  }
  private events() {
    const canvas = this.renderer.domElement;
    const on = (el: EventTarget, event: string, fn: EventListener) => {
      el.addEventListener(event, fn);
      this.cleanups.push(() => el.removeEventListener(event, fn));
    };
    on(canvas, "mousemove", ((e: MouseEvent) => {
      if (this.settings.aimMode === "Camera look" || document.pointerLockElement === canvas) {
        this.yaw = Math.max(-0.55, Math.min(0.55, this.yaw - e.movementX * 0.0014));
        this.pitch = Math.max(-0.3, Math.min(0.3, this.pitch - e.movementY * 0.0014));
        this.pointer.set(0, 0);
        this.cb.aim(50, 50);
      } else {
        const r = canvas.getBoundingClientRect();
        this.pointer.set(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          -((e.clientY - r.top) / r.height) * 2 + 1,
        );
        this.cb.aim(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
      }
    }) as EventListener);
    on(canvas, "mousedown", ((e: MouseEvent) => {
      if (e.button === 2) this.setADS(true);
      if (e.button === 0) {
        this.holding = true;
        this.fire();
      }
    }) as EventListener);
    on(window, "mouseup", (() => {
      this.holding = false;
      this.setADS(false);
    }) as EventListener);
    on(canvas, "contextmenu", ((e: Event) => e.preventDefault()) as EventListener);
    let touchX=0,touchY=0;
    on(canvas, "touchstart", ((e: TouchEvent) => {
      e.preventDefault();
      const t = e.touches[0]!;
      touchX=t.clientX;touchY=t.clientY;
      const r = canvas.getBoundingClientRect();
      this.pointer.set(
        ((t.clientX - r.left) / r.width) * 2 - 1,
        -((t.clientY - r.top) / r.height) * 2 + 1,
      );
      this.cb.aim(((t.clientX - r.left) / r.width) * 100, ((t.clientY - r.top) / r.height) * 100);
      if(this.settings.aimMode === "Camera look"){this.pointer.set(0,0);this.cb.aim(50,50);}
      this.fire();
    }) as EventListener);
    on(canvas,"touchmove",((e:TouchEvent)=>{
      e.preventDefault();const t=e.touches[0];if(!t)return;
      if(this.settings.aimMode === "Camera look"){
        this.yaw=T.MathUtils.clamp(this.yaw-(t.clientX-touchX)*.0025,-.55,.55);
        this.pitch=T.MathUtils.clamp(this.pitch-(t.clientY-touchY)*.0025,-.3,.3);
        this.pointer.set(0,0);this.cb.aim(50,50);
      }else{const r=canvas.getBoundingClientRect();this.pointer.set((t.clientX-r.left)/r.width*2-1,1-(t.clientY-r.top)/r.height*2);this.cb.aim((this.pointer.x+1)*50,(1-this.pointer.y)*50);}
      touchX=t.clientX;touchY=t.clientY;
    }) as EventListener);
    on(window, "keydown", ((e: KeyboardEvent) => {
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (e.shiftKey && e.code === "KeyL" && !e.repeat && !this.paused && !target?.matches("input,select,textarea")) {
        e.preventDefault(); this.toggleScope(); return;
      }
      if (target?.matches("input,select,textarea,button") || this.paused) return;
      if (e.code === "Space") {
        e.preventDefault();
        this.holding = true;
        this.fire();
      }
      if (e.code === "KeyR") this.reload();
      if (e.code === "KeyI") this.inspect();
      if (e.code === "KeyZ" && !e.repeat) this.toggleScope();
      if (this.combat.active && ["KeyA", "KeyD", "KeyC"].includes(e.code)) {
        e.preventDefault();
        if (e.code === "KeyC") this.setCover(true);
        else this.strafe = e.code === "KeyA" ? -1 : 1;
      }
    }) as EventListener);
    on(window, "keyup", ((e: KeyboardEvent) => {
      if (e.code === "Space") this.holding = false;
      if (e.code === "KeyA" || e.code === "KeyD") this.strafe = 0;
      if (e.code === "KeyC") this.setCover(false);
    }) as EventListener);
    on(window, "blur", (() => {
      this.holding = false;
      this.setADS(false);
      this.strafe = 0; this.combat.setCover(false);
    }) as EventListener);
  }
  private animate = () => {
    this.frame = requestAnimationFrame(this.animate);
    const now = performance.now();
    const t = (now - this.start) / 1000;
    const dt = Math.min(.25, (now - this.previousFrame) / 1000); this.previousFrame = now;
    if (this.paused || this.host.clientWidth === 0 || this.host.clientHeight === 0) return;
    if ((this.combat.active || ["Moving target", "Pop-up targets", "Steel plates"].includes(this.settings.mode) || this.settings.target === "Moving target") && now - this.lastShadowUpdate > 160) {
      this.renderer.shadowMap.needsUpdate = true; this.lastShadowUpdate = now;
    }
    if (this.combat.active && !this.paused && !this.combat.state.gameOver) {
      this.playerX = T.MathUtils.clamp(this.playerX + this.strafe * dt * 3, -2, 2);
      this.camera.position.x += (this.playerX - this.camera.position.x) * .2;
      this.camera.position.y += ((this.combat.state.cover ? 1.05 : 1.8) - this.camera.position.y) * .2;
    }
    this.combat.update(dt, this.paused, this.settings.difficulty);
    if (!this.paused) this.effects.update(Math.min(dt, .04));
    if (this.holding && this.weapon.automatic) this.fire();
    this.recoil *= 0.85;
    this.camera.rotation.set(this.pitch + this.recoil * 0.15, this.yaw, 0, "YXZ");
    const optic = parseInt(this.loadout.optic) || 2;
    const targetFov = this.ads ? 52 / (this.loadout.optic === "Iron sights" ? 1.65 : optic) : 52;
    this.camera.fov += (targetFov - this.camera.fov) * 0.14;
    this.camera.updateProjectionMatrix();
    this.view.position.x += ((this.ads ? 0.02 : this.camera.aspect < 1 ? 0.14 : 0.34) - this.view.position.x) * 0.15;
    this.view.position.y =
      -0.31 -
      this.recoil * 1.2 -
      (this.reloading ? Math.sin(((now % 1000) / 1000) * Math.PI) * 0.25 : 0);
    const aimRay = new T.Raycaster();
    aimRay.setFromCamera(this.pointer, this.camera);
    const aimPoint = aimRay.ray.at(this.combat.active && !this.combat.passive ? 12 : this.settings.distance, new T.Vector3());
    const localAim = this.camera.worldToLocal(aimPoint).sub(this.view.position).normalize();
    const aimPitch = Math.atan2(localAim.y, Math.hypot(localAim.x,localAim.z));
    const aimYaw = Math.atan2(-localAim.x,-localAim.z);
    this.view.rotation.x += (aimPitch + this.recoil - this.view.rotation.x) * .25;
    this.view.rotation.y += (aimYaw - this.view.rotation.y) * .25;
    this.view.rotation.z =
      now < this.inspectUntil
        ? Math.sin(((this.inspectUntil - now) / 1800) * Math.PI) * 0.75
        : -0.025;
    for (const mesh of this.targetMeshes) {
      const parent = mesh.parent!;
      if (
        !this.paused &&
        (this.settings.mode === "Moving target" || this.settings.target === "Moving target")
      )
        parent.position.x = mesh.userData.centerX + Math.sin(t * 1.2 + mesh.userData.index) * 1.15;
      const hit = mesh.userData.hitUntil > now;
      if (this.settings.mode === "Pop-up targets")
        parent.visible = !hit && Math.sin(t * 1.4 + mesh.userData.index * 2) > -0.35;
      else parent.visible = true;
      parent.rotation.x = hit && this.settings.mode === "Steel plates" ? -Math.PI / 2 : 0;
    }
    this.renderer.render(this.scene, this.camera);
  };
  dispose() {
    this.disposed = true;
    ++this.equipVersion;
    cancelAnimationFrame(this.frame);
    clearTimeout(this.reloadTimer);
    this.timers.forEach(clearTimeout);
    this.resize.disconnect();
    this.cleanups.forEach((f) => f());
    this.audio.dispose();
    this.combat.dispose();
    this.effects.dispose();
    this.scene.environment?.dispose();
    this.disposeGroup(this.scene as unknown as T.Group);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
