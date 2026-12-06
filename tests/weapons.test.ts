import { afterEach, describe, expect, test } from "bun:test";
import {
  categories,
  weapons,
  defaultLoadout,
  defaultSettings,
  effectiveStats,
  optionsFor,
  validateLoadout,
  readSave,
} from "../packages/web/src/web/game/weapons";
import {assetsFor} from "../packages/web/src/web/game/assets";

describe("curated textured roster", () => {
  test("exact requested category distribution and unique identifiers", () => {
    expect(weapons).toHaveLength(15);
    expect(new Set(weapons.map((w) => w.id)).size).toBe(15);
    expect(categories.map((c) => weapons.filter((w) => w.category === c).length)).toEqual([
      5, 2, 2, 1, 1, 3, 1,
    ]);
  });
  test("all weapon configurations have valid and distinct handling stats", () => {
    const signatures = weapons.map((w) =>
      [w.damage, w.rpm, w.magazine, w.reload, w.velocity].join("/"),
    );
    expect(new Set(signatures).size).toBe(15);
    for (const w of weapons) {
      expect(w.magazine).toBeGreaterThan(0);
      expect(w.rpm).toBeGreaterThan(0);
      expect(w.velocity).toBeGreaterThan(0);
      expect(w.reload).toBeGreaterThan(0);
      expect(w.accuracy).toBeLessThanOrEqual(100);
    }
  });
  test("only licensed textured models and preserved rifle IDs", () => {
    for(const w of weapons){expect(assetsFor(w).model?.detail).toBe("Textured");expect(["CC0 1.0","CC BY 4.0","CC BY 3.0"]).toContain(assetsFor(w).model?.license);}
    expect(weapons.find(w=>w.name==="AK47")!.id).toBe("ak47-14");
    expect(weapons.find(w=>w.name==="M4A1")!.id).toBe("m4a1-15");
    expect(weapons.some(w=>["Bow","Vector","M500","M249"].includes(w.name))).toBe(false);
    expect(new Set(weapons.map(w=>assetsFor(w).model!.path)).size).toBe(weapons.length);
    const previousIds={"Silent Nail Gun":"silent-nail-gun-04","Hunting Rifle":"hunting-rifle-11","Lee Enfield":"lee-enfield-12","Six-shot Revolver":"six-shot-revolver-03"};
    for(const [name,id] of Object.entries(previousIds))expect(weapons.find(w=>w.name===name)!.id).toBe(id);
  });
});
describe("attachment compatibility", () => {
  test("unsupported optics fall back safely", () => {
    for (const w of weapons.filter((w) => w.kind === "Pistol")) {
      expect(optionsFor(w).optic).not.toContain("8× scope");
      expect(
        validateLoadout(w, { optic: "8× scope", grip: "Bipod", muzzle: "Invalid" }),
      ).toEqual(defaultLoadout);
    }
  });
  test("pistols reject underbarrel grips", () => {
    for (const w of weapons.filter((w) => w.category === "Pistols")) {
      expect(validateLoadout(w, { ...defaultLoadout, grip: "Vertical grip" }).grip).toBe("None");
    }
  });
  test("attachments change mechanical stats", () => {
    const w = weapons.find(w=>w.name==="AK47")!;
    expect(effectiveStats(w, { ...defaultLoadout, grip: "Vertical grip" }).recoil).toBeLessThan(
      w.recoil,
    );
    expect(effectiveStats(w, { ...defaultLoadout, muzzle: "Suppressor" }).velocity).toBeLessThan(
      w.velocity,
    );
    expect(effectiveStats(w, { ...defaultLoadout, muzzle: "Compensator" }).recoil).toBeLessThan(
      w.recoil,
    );
  });
});
describe("local save validation", () => {
  const original = globalThis.localStorage;
  afterEach(() =>
    Object.defineProperty(globalThis, "localStorage", { value: original, configurable: true }),
  );
  const mock = (text: string) =>
    Object.defineProperty(globalThis, "localStorage", {
      value: { getItem: () => text },
      configurable: true,
    });
  test("malformed JSON safely falls back", () => {
    mock("broken");
    expect(readSave().settings).toEqual(defaultSettings);
    expect(readSave().stats.shots).toBe(0);
  });
  test("settings are clamped and invalid enums rejected", () => {
    mock(
      JSON.stringify({
        settings: {
          distance: 999,
          size: -5,
          wind: 300,
          volume: 8,
          lighting: "Invalid",
          mode: "Unknown",
        },
        weaponId: "missing",
      }),
    );
    const save = readSave();
    expect(save.settings.distance).toBe(300);
    expect(save.settings.size).toBe(0.5);
    expect(save.settings.wind).toBe(15);
    expect(save.settings.volume).toBe(1);
    expect(save.settings.lighting).toBe("Indoor");
    expect(save.settings.mode).toBe("Free practice");
    expect(save.weaponId).toBe("ak47-14");
  });
  test("stats and saved attachments are validated", () => {
    const bow = weapons[0]!;
    mock(
      JSON.stringify({
        weaponId: bow.id,
        stats: { shots: 3, hits: 99, bullseyes: 20, score: -3 },
        loadouts: { [bow.id]: { optic: "Bow sight", grip: "Bipod", muzzle: "Suppressor" } },
      }),
    );
    const save = readSave();
    expect(save.stats.hits).toBe(3);
    expect(save.stats.bullseyes).toBe(3);
    expect(save.stats.score).toBe(0);
    expect(save.loadouts[bow.id]).toEqual({ optic: "Iron sights", grip: "None", muzzle: "Suppressor" });
    expect(save.weaponId).toBe(bow.id);
  });
  test("combat mode and both styles persist; unknown styles are rejected", () => {
    for (const combatStyle of ["Realistic", "Stylized"]) {
      mock(JSON.stringify({ settings: { mode: "Combat waves", combatStyle } }));
      expect(readSave().settings.mode).toBe("Combat waves");
      expect(readSave().settings.combatStyle).toBe(combatStyle);
    }
    mock(JSON.stringify({ settings: { combatStyle: "Unknown" } }));
    expect(readSave().settings.combatStyle).toBe("Realistic");
  });
  test("both aiming modes and passive target settings persist",()=>{
    for(const aimMode of ["Pointer follow","Camera look"]) for(const liveMotion of ["Stationary","Moving"]){
      mock(JSON.stringify({settings:{target:"Live commandos",aimMode,liveMotion}}));
      const saved=readSave().settings;expect(saved.target).toBe("Live commandos");expect(saved.aimMode).toBe(aimMode);expect(saved.liveMotion).toBe(liveMotion);
    }
    mock(JSON.stringify({settings:{aimMode:"invalid",liveMotion:"invalid"}}));
    expect(readSave().settings.aimMode).toBe("Pointer follow");expect(readSave().settings.liveMotion).toBe("Moving");
  });
  test("retired weapons and loadouts are removed without resetting stats",()=>{
    mock(JSON.stringify({weaponId:"compact-pistol-03",stats:{shots:17,hits:8,score:123},loadouts:{"compact-pistol-03":defaultLoadout,"bow-50":defaultLoadout,"ak47-14":defaultLoadout}}));
    const save=readSave();expect(save.weaponId).toBe("ak47-14");expect(save.stats.score).toBe(123);expect(Object.keys(save.loadouts)).toEqual(["ak47-14"]);
  });
});
