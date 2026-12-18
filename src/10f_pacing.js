// 2026-12-18 user: "경험치가 너무 빨리 오른다" -- pacing pass (planner spec A).
// Target: end of main story around Lv 24-26. EXP_SCALE is the one calibration knob.
const EXP_SCALE = 1.0;
Object.assign(ENEMIES.treant, { exp: 250 });
Object.assign(ENEMIES.crystal, { exp: 900 });
Object.assign(ENEMIES.forgekeeper, { exp: 800 });
Object.assign(ENEMIES.giant, { exp: 1900 });
Object.assign(ENEMIES.sirin, { exp: 2600 });
Object.assign(ENEMIES.kael, { exp: 1500 });
Object.assign(ENEMIES.heart, { exp: 1500 });
Object.assign(MAP_LV, { plains: [1, 4], forest: [4, 7], ashpath: [8, 10], mines1: [7, 10], mines2: [10, 13], forge1: [12, 15], forge2: [12, 15],
  snow1: [13, 16], snow2: [16, 19], citadel1: [19, 21], citadel2: [21, 23], throne: [23, 25], frostvale: [25, 28], lair: [30, 34] });
