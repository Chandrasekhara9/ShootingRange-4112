import * as T from "three";
import type { Weapon, Loadout } from "./weapons";

export function makeWeapon(w: Weapon, l: Loadout) {
  const group = new T.Group();
  const metal = new T.MeshStandardMaterial({ color: "#33393b", metalness: 0.75, roughness: 0.4 });
  const body = new T.MeshStandardMaterial({ color: w.color, metalness: 0.4, roughness: 0.7 });
  const dark = new T.MeshStandardMaterial({ color: "#1c2021", metalness: 0.25, roughness: 0.7 });
  const accent = new T.MeshStandardMaterial({ color: "#cc8349", metalness: 0.6, roughness: 0.35 });
  const box = (
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    c: number,
    material = metal,
  ) => {
    const m = new T.Mesh(new T.BoxGeometry(a, b, c), material);
    m.position.set(x, y, z);
    group.add(m);
    return m;
  };
  const tube = (x: number, y: number, z: number, radius: number, len: number, material = metal) => {
    const m = new T.Mesh(new T.CylinderGeometry(radius, radius, len, 12), material);
    m.rotation.x = Math.PI / 2;
    m.position.set(x, y, z);
    group.add(m);
    return m;
  };
  const v = w.variant;
  if ((w.kind === "Bow" || w.kind === "Crossbow")) {
    if (w.kind === "Bow") {
      const curve = new T.CatmullRomCurve3([
        new T.Vector3(0, -0.7, 0.05),
        new T.Vector3(0, -0.4, -0.22),
        new T.Vector3(0, 0, -0.3),
        new T.Vector3(0, 0.4, -0.22),
        new T.Vector3(0, 0.7, 0.05),
      ]);
      group.add(
        new T.Mesh(
          new T.TubeGeometry(curve, 24, 0.03 + v * 0.006, 8, false),
          v === 2 ? accent : body,
        ),
      );
      const string = new T.BufferGeometry().setFromPoints([
        new T.Vector3(0, -0.7, 0.05),
        new T.Vector3(0, 0, 0.13),
        new T.Vector3(0, 0.7, 0.05),
      ]);
      group.add(new T.Line(string, new T.LineBasicMaterial({ color: "#dad6c2" })));
      tube(0, 0, -0.35, 0.008, 0.9, accent);
      box(0, 0, -0.23, 0.07, 0.23, 0.08, dark);
      if (v === 1)
        for (const y of [-0.68, 0.68]) {
          const wheel = new T.Mesh(new T.TorusGeometry(0.085, 0.012, 8, 16), metal);
          wheel.position.set(0, y, 0.04);
          group.add(wheel);
        }
    } else {
      box(0, 0, -0.2, 0.13, 0.12, 0.7, body);
      box(0, -0.1, 0.17, 0.09, 0.23, 0.17, dark);
      box(0, -0.05, 0.45, 0.15, 0.12, 0.4, body);
      const limb = box(0, 0.01, -0.6, 0.85, 0.06, 0.1, body);
      limb.rotation.y = 0.16;
      tube(0, 0.08, -0.35, 0.01, 0.8, accent);
      if (v === 4) box(0, 0.2, -0.15, 0.13, 0.2, 0.33, dark);
    }
    return group;
  }
  const pistol = w.category === "Pistols";
  const shotgun = w.category === "Shotguns";
  const sniper = w.kind === "Sniper rifle" || w.kind === "Marksman rifle";
  const mg = w.category === "Machine guns";
  const smg = w.category === "SMGs";
  const len = pistol
    ? 0.35 + v * 0.025
    : smg
      ? 0.65 + v * 0.012
      : sniper
        ? 1.05 + v * 0.04
        : 0.85 + v * 0.015;
  box(0, 0, 0, pistol ? 0.1 : 0.14, pistol ? 0.12 : 0.16, pistol ? 0.38 : 0.48, body);
  box(0, 0.085, -0.02, 0.085, 0.035, pistol ? 0.3 : 0.45, metal);
  const handle = box(0, -0.16, 0.11, 0.09, 0.27, 0.12, dark);
  handle.rotation.x = -0.25;
  tube(0, 0.018, -len / 2, 0.028, len - 0.12, metal);
  box(0, 0.11, -len + 0.17, 0.045, 0.055, 0.06, metal);
  box(0, 0.11, 0.14, 0.055, 0.035, 0.08, metal);
  if (!pistol) {
    box(0, 0, -0.36, 0.13, 0.14, 0.3 + (v % 3) * 0.05, body);
    for (let i = 0; i < 6; i++) box(0, 0.09, -0.24 - i * 0.04, 0.15, 0.026, 0.014, dark);
    box(0, -0.03, 0.38, 0.07, 0.08, 0.36, metal);
    box(0, -0.07, 0.57, 0.13, 0.22, 0.17, body);
    const mag = box(
      0,
      -0.2,
      smg ? -0.08 : -0.13,
      mg ? 0.22 : 0.09,
      mg ? 0.22 : 0.29,
      mg ? 0.27 : 0.15,
      dark,
    );
    mag.rotation.x = 0.13 + v * 0.013;
    if (shotgun) {
      tube(0, -0.065, -0.49, 0.038, 0.55, dark);
      if (v === 2 || v === 9) tube(0.06, 0.02, -0.48, 0.028, 0.75, metal);
    }
    if (sniper) tube(0, 0, -0.72, 0.035, 0.6);
    if (mg) {
      box(0.12, -0.12, -0.12, 0.16, 0.17, 0.25, body);
      for (let i = 0; i < 5; i++) box(0.13 + i * 0.025, 0, -0.12, 0.018, 0.06, 0.055, accent);
    }
    if (w.name.includes("Bullpup") || w.name.includes("FAMAS"))
      box(0, -0.14, 0.33, 0.1, 0.24, 0.14, dark);
  } else if (w.name === "M500") {
    const drum = tube(0, -0.025, -0.025, 0.1, 0.13, metal);
    drum.rotation.z = Math.PI / 2;
  }
  if (l.optic !== "Iron sights") {
    box(0, 0.15, -0.04, 0.07, 0.06, 0.13, metal);
    if (l.optic.includes("scope")) {
      tube(0, 0.22, -0.06, 0.057, 0.27, dark);
      const glass = new T.Mesh(
        new T.CircleGeometry(0.048, 20),
        new T.MeshBasicMaterial({ color: "#567d77" }),
      );
      glass.position.set(0, 0.22, 0.078);
      group.add(glass);
    } else {
      box(0, 0.22, -0.04, 0.12, 0.13, 0.05, dark);
      box(
        0,
        0.225,
        -0.009,
        0.077,
        0.075,
        0.008,
        new T.MeshStandardMaterial({ color: "#699c9c", transparent: true, opacity: 0.5 }),
      );
    }
  }
  if (l.grip !== "None") {
    const grip = box(0, -0.19, -0.38, 0.065, 0.23, 0.08, dark);
    grip.rotation.x = l.grip === "Angled grip" ? -0.55 : 0;
    if (l.grip === "Bipod")
      for (const x of [-0.08, 0.08]) box(x, -0.23, -0.45, 0.025, 0.3, 0.03, metal);
  }
  if (l.muzzle === "Suppressor") tube(0, 0.018, -len + 0.015, 0.06, 0.28, dark);
  else if (l.muzzle === "Compensator") tube(0, 0.018, -len + 0.06, 0.042, 0.09, metal);
  return group;
}

export function targetTexture(type: string, number: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1280;
  const c = canvas.getContext("2d")!;
  c.scale(2, 2);
  if (type === "Mission board") {
    c.fillStyle = "#e6e0cd"; c.fillRect(0, 0, 512, 640);
    for (let ring = 10; ring >= 1; ring--) {
      c.beginPath(); c.arc(256, 320, ring * 20.48, 0, Math.PI * 2);
      c.fillStyle = ring === 1 ? "#e52e35" : ring % 2 ? "#ddd5bf" : "#333b37";
      c.fill(); c.strokeStyle = "#a69f89"; c.lineWidth = 1; c.stroke();
      c.fillStyle = ring === 1 || ring % 2 === 0 ? "#fff6dd" : "#252d29";
      c.font = "bold 12px monospace"; c.textAlign = "center";
      c.fillText(String(11 - ring), 256 + (ring - .5) * 20.48, 324);
    }
    c.fillStyle = "#333b37"; c.font = "bold 20px monospace";
    c.fillText("MISSION / PRECISION BOARD", 256, 48);
    c.font = "16px monospace"; c.fillText("RED = 10  /  OUTSIDE = 0", 256, 597);
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace; texture.anisotropy = 8;
    return texture;
  }
  c.fillStyle = "#c7c2aa";
  c.fillRect(0, 0, 512, 640);
  c.strokeStyle = "#aaa68e";
  c.lineWidth = 1;
  for (let i = 0; i < 640; i += 24) {
    c.beginPath();
    c.moveTo(0, i);
    c.lineTo(512, i);
    c.stroke();
  }
  if (type === "Silhouette") {
    c.fillStyle = "#30332f";
    c.beginPath();
    c.arc(256, 170, 65, 0, Math.PI * 2);
    c.fill();
    c.fillRect(150, 245, 212, 270);
    c.beginPath();
    c.ellipse(256, 250, 106, 60, 0, 0, Math.PI * 2);
    c.fill();
  }
  for (let r = 185; r >= 18; r -= 28) {
    c.beginPath();
    c.arc(256, 310, r, 0, Math.PI * 2);
    c.lineWidth = 4;
    c.strokeStyle = type === "Silhouette" ? "#a7ad9f" : "#202526";
    c.stroke();
  }
  c.fillStyle = "#d96932";
  c.beginPath();
  c.arc(256, 310, 24, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#393e35";
  c.font = "bold 20px monospace";
  c.fillText("SR / PRECISION SERIES", 32, 45);
  c.font = "16px monospace";
  c.fillText(`TARGET 0${number}                 10 RING`, 32, 601);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
