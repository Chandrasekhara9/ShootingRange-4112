import {expect,test} from "bun:test";
import {missionGoals, missionScore} from "../packages/web/src/web/game/missions";
test("ten increasing mission objectives",()=>{
  expect(missionGoals).toEqual([50,100,150,200,250,300,350,400,450,500]);
});
test("red ten, decreasing concentric rings, outside zero",()=>{
  expect(missionScore(0)).toBe(10);
  expect(missionScore(.0399)).toBe(10);
  for(let ring=0;ring<10;ring++)expect(missionScore((ring+.5)*.04)).toBe(10-ring);
  expect(missionScore(.401)).toBe(0);
  expect(missionScore(NaN)).toBe(0);
});