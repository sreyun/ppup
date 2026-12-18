// 按年级汇总内容
import * as g2 from './g2.js';
import * as g5 from './g5.js';
import { GENERATORS } from './mathgen.js';

export const GRADES = {
  2: { grade: 2, label: '二年级', band: 'low', ...g2 },
  5: { grade: 5, label: '五年级', band: 'high', ...g5 },
};

export const SUPPORTED_GRADES = [2, 5];

export function gradeContent(grade) {
  const c = GRADES[grade];
  if (!c) throw new Error(`暂不支持该年级:${grade}`);
  return c;
}

export function isGenerated(kp) {
  return kp in GENERATORS;
}

export function kpName(grade, kp) {
  const found = gradeContent(grade).KNOWLEDGE_POINTS.find((k) => k.id === kp);
  return found ? found.name : kp;
}

export function findStage(grade, stageId) {
  for (const r of gradeContent(grade).REGIONS) {
    const idx = r.stages.findIndex((s) => s.id === stageId);
    if (idx >= 0) return { region: r, stage: r.stages[idx], index: idx };
  }
  return null;
}
