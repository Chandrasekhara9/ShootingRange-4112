export const missionGoals = Array.from({length:10}, (_, i) => (i + 1) * 50);
export const defenseGoals = Array.from({length:10}, (_, i) => 3 + i * 2);
export const defenseSaveKey = "range-defense-missions-v1";
export const missionSaveKey = "range-missions-v1";
// Board coordinates are normalized by width; each ring is 0.04 wide.
export function missionScore(radius: number) {
  if (!Number.isFinite(radius) || radius < 0 || radius > .4) return 0;
  return Math.max(1, 10 - Math.floor(radius / .04));
}
export function readMissionProgress(key = missionSaveKey): number {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "0");
    return Number.isInteger(value) && value >= 0 && value <= 10 ? value : 0;
  } catch { return 0; }
}