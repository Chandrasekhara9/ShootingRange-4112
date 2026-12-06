export type Category = "Pistols" | "Assault rifles" | "SMGs" | "Machine guns" | "Shotguns" | "Sniper rifles" | "Special weapons";
export const categories: Category[] = ["Pistols", "Assault rifles", "SMGs", "Machine guns", "Shotguns", "Sniper rifles", "Special weapons"];
export type WeaponKind = "Pistol" | "Assault rifle" | "SMG" | "Machine gun" | "Shotgun" | "Sniper rifle" | "Marksman rifle" | "Launcher" | "Crossbow" | "Bow" | "Flamethrower";
export type Weapon = {
  id: string; name: string; category: Category; kind: WeaponKind; slot: number; variant: number;
  caliber: string; description: string; damage: number; range: number; rpm: number;
  magazine: number; magazineLayout?: { count: number; roundsEach: number }; reload: number; recoil: number; accuracy: number; handling: number;
  ads: number; velocity: number; weight: number; automatic: boolean; color: string;
  rarity: string; unlockLevel: number; penetration: number;
};
const names: Record<Category, string[]> = {
  Pistols: ["Luger", "Makarov", "Six-shot Revolver", "Silent Nail Gun", "Beretta 92"],
  "Assault rifles": ["AK47", "M4A1"],
  SMGs: ["Grease Gun M3", "Suomi KP"],
  "Machine guns": ["Double-barreled Machine Gun"],
  Shotguns: ["Pump Shotgun"],
  "Sniper rifles": ["Scoped Rifle", "Hunting Rifle", "Lee Enfield"],
  "Special weapons": ["Flamethrower"],
};
const kinds: Record<Category, WeaponKind> = {Pistols:"Pistol", "Assault rifles":"Assault rifle", SMGs:"SMG", "Machine guns":"Machine gun", Shotguns:"Shotgun", "Sniper rifles":"Sniper rifle", "Special weapons":"Bow"};
// Prototype balancing, not manufacturer specifications. Aliases remain separate requested slots.
const base: Record<Category, [number,number,number,number,number,number,number,number,string]> = {
  Pistols:[32,50,340,15,1.5,28,82,360,"9 × 19 mm"],
  "Assault rifles":[42,200,720,30,2.3,44,88,850,"5.56 × 45 mm"],
  SMGs:[26,90,900,30,1.8,32,79,420,"9 × 19 mm"],
  "Machine guns":[54,250,700,100,5.5,68,81,820,"7.62 × 51 mm"],
  Shotguns:[95,40,95,8,3.1,72,58,380,"12 gauge"],
  "Sniper rifles":[110,300,48,5,3.2,78,99,980,"7.62 × 51 mm"],
  "Special weapons":[85,60,38,1,1.1,12,86,75,"Field arrows"],
};
const doubleMagazine = { count: 2, roundsEach: 200 } as const;
const specs: Record<string, {caliber:string; magazine:number}> = {
  "Beretta 92":{caliber:"9 × 19 mm / simulated",magazine:15}, "Double-barreled Machine Gun":{caliber:"6.5 mm / simulated",magazine:doubleMagazine.count * doubleMagazine.roundsEach}, "Flamethrower":{caliber:"Fuel / simulated",magazine:30},
  "Silent Nail Gun":{caliber:"Nails / simulated",magazine:5}, "Hunting Rifle":{caliber:"Rifle cartridge / simulated",magazine:6}, "Lee Enfield":{caliber:".303 / simulated",magazine:10},
  "Six-shot Revolver":{caliber:".357 / simulated",magazine:6},
  Luger:{caliber:"9 × 19 mm",magazine:8}, Makarov:{caliber:"9 × 18 mm",magazine:8}, "Grease Gun M3":{caliber:".45 ACP",magazine:30}, "Suomi KP":{caliber:"9 × 19 mm",magazine:71}, "Pump Shotgun":{caliber:"12 gauge / simulated",magazine:6}, "Scoped Rifle":{caliber:"7.62 mm / simulated",magazine:5},
  P92:{caliber:"9 × 19 mm",magazine:15}, P1911:{caliber:".45 ACP",magazine:7}, Deagle:{caliber:".50 AE",magazine:7}, M500:{caliber:".500 S&W",magazine:5}, "Desert Eagle":{caliber:".50 AE",magazine:7},
  AKM:{caliber:"7.62 × 39 mm",magazine:30}, Groza:{caliber:"7.62 × 39 mm",magazine:30}, "Beryl M762":{caliber:"7.62 × 39 mm",magazine:30}, AK47:{caliber:"7.62 × 39 mm",magazine:30},
  UMP45:{caliber:".45 ACP",magazine:25}, UMP:{caliber:".45 ACP",magazine:25}, Vector:{caliber:".45 ACP",magazine:25}, "Tommy Gun":{caliber:".45 ACP",magazine:50}, Thompson:{caliber:".45 ACP",magazine:30}, "PP-19 Bizon":{caliber:"9 × 18 mm",magazine:64},
  "DP-28":{caliber:"7.62 × 54 mm R",magazine:47}, M249:{caliber:"5.56 × 45 mm",magazine:100}, Gatling:{caliber:"7.62 × 51 mm",magazine:200}, "M134 Minigun":{caliber:"7.62 × 51 mm",magazine:200},
  S686:{caliber:"12 gauge",magazine:2}, S1897:{caliber:"12 gauge",magazine:5}, S12K:{caliber:"12 gauge",magazine:5}, "Sawed-Off":{caliber:"12 gauge",magazine:2}, DBS:{caliber:"12 gauge",magazine:14}, M1014:{caliber:"12 gauge",magazine:7}, SPAS12:{caliber:"12 gauge",magazine:8}, M1887:{caliber:"12 gauge",magazine:5}, "MAG-7":{caliber:"12 gauge short",magazine:5}, KSG:{caliber:"12 gauge",magazine:14},
  Kar98k:{caliber:"7.92 × 57 mm",magazine:5}, AWM:{caliber:".338 Lapua",magazine:5}, Win94:{caliber:".30-30 Winchester",magazine:8}, M82B:{caliber:".50 BMG",magazine:10}, Crossbow:{caliber:"Field bolts",magazine:1}, M79:{caliber:"40 mm",magazine:1}, Woodpecker:{caliber:"7.62 mm / simulated",magazine:12}, Bow:{caliber:"Field arrows",magazine:1},
};
let slot=0;
export const weapons: Weapon[] = categories.flatMap(category => names[category].map((name,i) => {
  const kind: WeaponKind = name === "Flamethrower" ? "Flamethrower" : category === "Special weapons" ? (["Crossbow","Launcher","Marksman rifle","Sniper rifle","Bow"] as WeaponKind[])[i]! : kinds[category];
  const b = base[kind === "Marksman rifle" || kind === "Sniper rifle" ? "Sniper rifles" : category];
  const bow = kind === "Bow" || kind === "Crossbow";
  const automatic = ["Assault rifle","SMG","Machine gun","Flamethrower"].includes(kind) && name !== "M16A4";
  const step = ((i*7)%11)-5;
  const number=++slot;
  return {
    id:({"Luger": "luger-01", "Makarov": "makarov-02", "Six-shot Revolver": "six-shot-revolver-03", "Silent Nail Gun": "silent-nail-gun-04", "AK47": "ak47-14", "M4A1": "m4a1-15", "Grease Gun M3": "grease-gun-m3-05", "Suomi KP": "suomi-kp-06", "Pump Shotgun": "pump-shotgun-07", "Scoped Rifle": "scoped-rifle-08", "Hunting Rifle": "hunting-rifle-11", "Lee Enfield": "lee-enfield-12", "Beretta 92": "beretta-92-05", "Double-barreled Machine Gun": "double-barreled-machine-gun-10", "Flamethrower": "flamethrower-15"} as Record<string,string>)[name] || (name === "AK47" ? "ak47-14" : name === "M4A1" ? "m4a1-15" : name.toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-"+String(number).padStart(2,"0")),
    name,category,kind,slot:number,variant:i,
    caliber:specs[name]?.caliber || b[8],
    description:`${kind}. Licensed textured 3D model. Stats are balanced for this sandbox, not real-world specifications.${name === "Pump Shotgun" || name === "Scoped Rifle" || name === "Six-shot Revolver" || ["Silent Nail Gun","Flare Gun","Scorpion-inspired SMG","Hunting Rifle","Flamethrower","Double-barreled Machine Gun"].includes(name) ? " Generic source model; no exact manufacturer identity claimed." : ""}`,
    damage:b[0]+step*2,range:Math.min(300,b[1]+i*4),rpm:name === "Flamethrower" ? 300 : name === "M79" ? 30 : Math.max(25,b[2]+step*(automatic?28:4)),
    magazine:specs[name]?.magazine || b[3],
    ...(name === "Double-barreled Machine Gun" ? { magazineLayout: doubleMagazine } : {}),
    reload:+(b[4]+i*.07).toFixed(2),
    recoil:b[5]+step,accuracy:Math.min(99,b[6]+i%5),handling:Math.max(24,100-b[5]+step),
    ads:kind === "Sniper rifle" ? .45 : .18+i*.015, velocity:name === "M79" ? 76 : b[7]+i*(bow?5:12),
    weight:+(category === "Pistols" ? .7+i*.15 : category === "Machine guns" ? 7+i*2.5 : 2.3+i*.22).toFixed(1),
    automatic,color:["#8e937c","#868b8d","#af9677","#7c8588","#a1a095"][i%5]!,rarity:"Slot "+String(number).padStart(2,"0"),unlockLevel:i+1,penetration:kind === "Sniper rifle" ? 85 : bow ? 15 : 35+i*3,
  };
}));
export type Loadout = { optic: string; grip: string; muzzle: string };
export const defaultLoadout: Loadout = { optic: "Iron sights", grip: "None", muzzle: "Standard" };
export function optionsFor(w: Weapon) {
  const bow = w.kind === "Bow" || w.kind === "Crossbow";
  if (w.kind === "Launcher" || w.kind === "Flamethrower") return { optic: ["Iron sights"], grip: ["None"], muzzle: ["Standard"] };
  return {
    optic: bow
      ? ["Iron sights", "Bow sight", "2× scope"]
      : [
          "Iron sights",
          "Red dot",
          "Holographic",
          "2× scope",
          "4× scope",
          ...(w.kind === "Sniper rifle" || w.kind === "Marksman rifle" || w.category === "Assault rifles"
            ? ["6× scope", "8× scope"]
            : []),
        ],
    grip: bow
      ? ["None", "Stabilizer"]
      : w.category === "Pistols"
        ? ["None"]
        : ["None", "Vertical grip", "Angled grip", "Stubby grip", "Bipod"],
    muzzle: bow ? ["Standard", "Broadhead"] : ["Standard", "Suppressor", "Compensator"],
  };
}
export function validateLoadout(w: Weapon, l: Loadout): Loadout {
  const opts = optionsFor(w);
  return Object.fromEntries(
    Object.entries(defaultLoadout).map(([key, fallback]) => [
      key,
      opts[key as keyof Loadout].includes(l[key as keyof Loadout])
        ? l[key as keyof Loadout]
        : fallback,
    ]),
  ) as Loadout;
}
export function effectiveStats(w: Weapon, l: Loadout) {
  return {
    ...w,
    recoil: Math.max(
      5,
      w.recoil -
        (l.grip !== "None" ? 12 : 0) -
        (l.muzzle === "Compensator" ? 10 : 0) -
        (l.muzzle === "Suppressor" ? 4 : 0),
    ),
    accuracy: Math.min(
      99,
      w.accuracy + (l.optic !== "Iron sights" ? 4 : 0) + (l.grip === "Bipod" ? 4 : 0),
    ),
    handling: w.handling - (l.muzzle === "Suppressor" ? 8 : 0) - (l.grip === "Bipod" ? 10 : 0),
    velocity: w.velocity * (l.muzzle === "Suppressor" ? 0.94 : 1),
    damage: w.damage + (l.muzzle === "Broadhead" ? 12 : 0),
  };
}
export type RangeSettings = {
  distance: number;
  size: number;
  target: string;
  mode: string;
  combatStyle: string;
  aimMode: string;
  liveMotion: string;
  wind: number;
  direction: number;
  lighting: string;
  difficulty: string;
  volume: number;
};
export const defaultSettings: RangeSettings = {
  distance: 25,
  size: 2.6,
  target: "Paper bullseye",
  mode: "Free practice",
  combatStyle: "Realistic",
  aimMode: "Pointer follow",
  liveMotion: "Moving",
  wind: 0,
  direction: 1,
  lighting: "Indoor",
  difficulty: "Casual",
  volume: 0.45,
};
export type Stats = {
  shots: number;
  hits: number;
  score: number;
  bullseyes: number;
  sessions: number;
  best: number;
};
export const emptyStats: Stats = {
  shots: 0,
  hits: 0,
  score: 0,
  bullseyes: 0,
  sessions: 0,
  best: 0,
};
export function readSave() {
  try {
    const raw = JSON.parse(localStorage.getItem("range-save-v1") || "{}");
    const settings = { ...defaultSettings, ...raw.settings } as RangeSettings;
    settings.distance = Math.min(300, Math.max(5, Number(settings.distance) || 25));
    settings.size = Math.min(5, Math.max(0.5, Number(settings.size) || 2.6));
    settings.volume = Math.min(1, Math.max(0, Number(settings.volume) || 0));
    settings.wind = Math.min(15, Math.max(0, Number(settings.wind) || 0));
    settings.direction = Number(settings.direction) < 0 ? -1 : 1;
    const enums = {
      aimMode: ["Pointer follow", "Camera look"],
      liveMotion: ["Stationary", "Moving"],
      target: ["Live commandos", "Paper bullseye", "Silhouette", "Steel plate", "Moving target", "Multiple targets"],
      mode: ["Free practice", "Moving target", "Pop-up targets", "Steel plates", "Timed challenge", "Combat waves"],
      combatStyle: ["Realistic", "Stylized"],
      lighting: ["Indoor", "Daylight", "Dusk", "Night"],
      difficulty: ["Casual", "Realistic", "Expert"],
    };
    for (const key of Object.keys(enums) as (keyof typeof enums)[]) {
      if (!enums[key].includes(settings[key])) settings[key] = defaultSettings[key];
    }
    const stats = Object.fromEntries(
      Object.keys(emptyStats).map((key) => {
        const n = Number(raw.stats?.[key]);
        return [key, Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0];
      }),
    ) as Stats;
    stats.hits = Math.min(stats.hits, stats.shots);
    stats.bullseyes = Math.min(stats.bullseyes, stats.hits);
    const loadouts: Record<string, Loadout> = {};
    for (const w of weapons)
      if (raw.loadouts?.[w.id]) loadouts[w.id] = validateLoadout(w, raw.loadouts[w.id]);
    return {
      settings,
      stats,
      loadouts,
      weaponId: weapons.some((w) => w.id === raw.weaponId) ? raw.weaponId : weapons.find(w=>w.name === "AK47")!.id,
    };
  } catch {
    return {
      settings: defaultSettings,
      stats: emptyStats,
      loadouts: {} as Record<string, Loadout>,
      weaponId: weapons.find(w=>w.name === "AK47")!.id,
    };
  }
}
