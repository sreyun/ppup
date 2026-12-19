// 按“课程”(年级 + 学期)汇总内容。课程键:g2 = 二年级上学期,g2b = 二年级下学期。
// 知识点、关卡、题目编号在全部课程里唯一,所以按编号查找时不需要知道是哪个课程。
import * as g1 from './g1.js';
import * as g1b from './g1b.js';
import * as g2 from './g2.js';
import * as g2b from './g2b.js';
import * as g3 from './g3.js';
import * as g3b from './g3b.js';
import * as g4 from './g4.js';
import * as g4b from './g4b.js';
import * as g5 from './g5.js';
import * as g5b from './g5b.js';
import { GENERATORS } from './mathgen.js';
import { G2_EXT, G5_EXT } from './extends.js';
import { EXT_ALL_BY_COURSE } from './extends_all.js';
import { MULTI_BY_COURSE } from './multi.js';

const CN_GRADE = { 1: '一年级', 2: '二年级', 3: '三年级', 4: '四年级', 5: '五年级' };

function course(key, grade, term, mod) {
  const questions = [...(mod.QUESTIONS || []), ...(EXT_ALL_BY_COURSE[key] || []), ...(MULTI_BY_COURSE[key] || [])];
  return {
    key,
    grade,
    term,
    label: CN_GRADE[grade],
    termLabel: term === '下' ? '下学期' : '上学期',
    fullLabel: `${CN_GRADE[grade]}${term === '下' ? '下' : '上'}`,
    band: grade <= 2 ? 'low' : 'high',
    ...mod,
    QUESTIONS: questions,
  };
}

export const COURSES = {
  g1: course('g1', 1, '上', g1),
  g1b: course('g1b', 1, '下', g1b),
  g2: course('g2', 2, '上', { ...g2, QUESTIONS: [...g2.QUESTIONS, ...G2_EXT] }),
  g2b: course('g2b', 2, '下', g2b),
  g3: course('g3', 3, '上', g3),
  g3b: course('g3b', 3, '下', g3b),
  g4: course('g4', 4, '上', g4),
  g4b: course('g4b', 4, '下', g4b),
  g5: course('g5', 5, '上', { ...g5, QUESTIONS: [...g5.QUESTIONS, ...G5_EXT] }),
  g5b: course('g5b', 5, '下', g5b),
};

// 按年级、学期排好的课程键
export const COURSE_KEYS = Object.keys(COURSES).sort((a, b) => COURSES[a].grade - COURSES[b].grade || COURSES[a].term.localeCompare(COURSES[b].term));

// 开放的年级(去重、升序)
export const SUPPORTED_GRADES = [...new Set(COURSE_KEYS.map((k) => COURSES[k].grade))];

export function courseKey(grade, term = '上') {
  return term === '下' ? `g${grade}b` : `g${grade}`;
}

export function hasCourse(grade, term = '上') {
  return courseKey(grade, term) in COURSES;
}

// 某个年级开放的学期
export function termsOf(grade) {
  return ['上', '下'].filter((t) => hasCourse(grade, t));
}

// 上海小学:9 月到次年 1 月是上学期,2 月到 8 月是下学期
export function termByDate(date = new Date()) {
  const m = date.getMonth() + 1;
  return m >= 2 && m <= 8 ? '下' : '上';
}

export function gradeContent(grade, term = '上') {
  const c = COURSES[courseKey(grade, term)];
  if (!c) throw new Error(`暂不支持该年级:${grade}${term}`);
  return c;
}

// 存档对应的课程;学期缺失或该学期还没开放时退回上学期
export function courseOf(save) {
  const p = save.profile || save;
  const term = p.term === '下' && hasCourse(p.grade, '下') ? '下' : '上';
  return gradeContent(p.grade, term);
}

// ---------- 全局索引 ----------
const KP_INDEX = {};
const STAGE_INDEX = {};
const QUESTION_INDEX = {};
const KP_QUESTIONS = {};
for (const key of COURSE_KEYS) {
  const c = COURSES[key];
  for (const k of c.KNOWLEDGE_POINTS) KP_INDEX[k.id] = { ...k, course: key };
  for (const r of c.REGIONS) r.stages.forEach((s, index) => (STAGE_INDEX[s.id] = { region: r, stage: s, index, course: key }));
  for (const q of c.QUESTIONS) {
    QUESTION_INDEX[q.id] = q;
    (KP_QUESTIONS[q.kp] ||= []).push(q);
  }
}

// 某个知识点的全部手写题
export function questionsOf(kp) {
  return KP_QUESTIONS[kp] || [];
}

// 知识点所属年级(生成题据此决定用选择题还是数字键盘)
export function gradeOfKp(kp) {
  return Number(String(kp).slice(1, 2)) || 0;
}

export function isGenerated(kp) {
  return kp in GENERATORS;
}

export function kpInfo(kp) {
  return KP_INDEX[kp] || null;
}

// 知识点所属学科(math / chn / eng / poem);查不到时返回 null
export function subjectOfKp(kp) {
  const found = KP_INDEX[kp];
  return found ? found.subject : null;
}

// 一关涉及的学科集合。出题时用它保证“英语关只出英语题”,不会串进语文或数学。
export function subjectsOfStage(stage) {
  const set = new Set();
  for (const k of (stage && stage.kps) || []) {
    const s = subjectOfKp(k);
    if (s) set.add(s);
  }
  return set;
}

export const SUBJECT_LABEL = { math: '数学', chn: '语文', eng: '英语', poem: '古诗词' };

export function kpName(kp) {
  const found = KP_INDEX[kp];
  return found ? found.name : kp;
}

export function findStage(stageId) {
  return STAGE_INDEX[stageId] || null;
}

export function findQuestion(id) {
  return QUESTION_INDEX[id] || null;
}
