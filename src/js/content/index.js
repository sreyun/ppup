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
import { EXPAND_LOW } from './expand_low.js';
import { EXPAND_MID } from './expand_mid.js';
import { EXPAND_HIGH } from './expand_high.js';
import { MATH_TOP_BY_COURSE } from './math_top.js';
import { READING_EXT_BY_COURSE } from './reading_ext.js';
import { MULTI_BY_COURSE } from './multi.js';
import { ENRICH_KPS_BY_COURSE, ENRICH_QS_BY_COURSE } from './enrich_epx.js';
import { FUTURE_G6_QUESTIONS } from './future_g6.js';
import { g6, g6b, g7, g7b } from './g6_g7.js';
import { g8, g8b, g9, g9b, FUTURE_HS1_QUESTIONS } from './g8_g9.js';
import { ENRICH_G6_G9_KPS, ENRICH_G6_G9_QS } from './enrich_g6_g9.js';

const EXPAND_BY_COURSE = { ...EXPAND_LOW, ...EXPAND_MID, ...EXPAND_HIGH };
const ALL_ENRICH_KPS = { ...ENRICH_KPS_BY_COURSE, ...ENRICH_G6_G9_KPS };
const ALL_ENRICH_QS = { ...ENRICH_QS_BY_COURSE, ...ENRICH_G6_G9_QS };
const CN_GRADE = { 1: '一年级', 2: '二年级', 3: '三年级', 4: '四年级', 5: '五年级', 6: '六年级', 7: '七年级', 8: '八年级', 9: '九年级' };

// 为每册自动构建第 5 大区域「星光试炼塔 · 综合拓展」(10 关:从基础思维跃迁到未来年级跨级先修,最终迎战塔顶 Boss)
function buildExtRegion(key, grade, kps) {
  const bySub = (sub) => kps.filter((k) => k.subject === sub).map((k) => k.id);
  const mathKps = bySub('math');
  const chnKps = bySub('chn');
  const engKps = bySub('eng');
  const poemKps = bySub('poem');
  const bossNames = {
    1: '星光启蒙守塔灵',
    2: '星轨迷宫机关师',
    3: '星象智慧领航者',
    4: '苍穹秘境大祭司',
    5: '星光秘境终极试炼官',
    6: '初阶星穹守护长老',
    7: '几何星轨大炼金师',
    8: '函数裂隙星耀统领',
    9: '苍穹巅峰终极星皇',
  };
  const extPool = [
    ['星尘思考怪', '逻辑迷雾灵', '拓展守门兽'],
    ['词海探索兽', '语境变色怪', '双语领航灵'],
    ['飞花韵脚灵', '水墨诗魂兽', '月下吟诗怪'],
    ['全科机关兽', '星图守卫灵', '秘境试炼官'],
    ['速算闪电灵', '数阵守护兽', '机关魔方怪'],
    ['百科书卷精', '博学猫头鹰', '典籍守护灵'],
    ['时空数塔灵', '高阶算力兽', '先修守关将'],
    ['时空书卷灵', '跨级航海兽', '双语星象官'],
    ['星穹先锋兽', '未来试炼灵', '银河守塔者'],
  ];
  return {
    id: 'ext',
    name: '星光试炼塔',
    subject: '综合拓展',
    color: '#7c3aed',
    chapter: '数学拔尖、双语阅读、飞花诗词与未来年级跨级试炼',
    stages: [
      { id: `${key}-ext-1`, name: '思维跃迁', kps: [`${key}.math.think`, ...mathKps.slice(0, 2)].filter(Boolean), monsters: extPool[0] },
      { id: `${key}-ext-2`, name: '双语探究', kps: [`${key}.eng.dialog`, `${key}.eng.read`, `${key}.chn.extread`].filter(Boolean), monsters: extPool[1] },
      { id: `${key}-ext-3`, name: '诗词飞花', kps: [`${key}.poem.apprec`, `${key}.poem.famous`, ...poemKps.slice(0, 1)].filter(Boolean), monsters: extPool[2] },
      { id: `${key}-ext-4`, name: '跨科秘境', kps: [`${key}.math.think`, `${key}.chn.extread`, `${key}.eng.read`, `${key}.poem.apprec`].filter(Boolean), monsters: extPool[3] },
      { id: `${key}-ext-5`, name: '极速推理', kps: [`${key}.math.think`, ...mathKps.slice(1, 3)].filter(Boolean), monsters: extPool[4] },
      { id: `${key}-ext-6`, name: '百科博览', kps: [`${key}.chn.extread`, ...chnKps.slice(0, 2), `${key}.eng.read`].filter(Boolean), monsters: extPool[5] },
      { id: `${key}-ext-7`, name: '跨级数学先修', kps: [`${key}.math.advance`, `${key}.math.think`].filter(Boolean), monsters: extPool[6] },
      { id: `${key}-ext-8`, name: '跨级双语先修', kps: [`${key}.chn.advance`, `${key}.eng.advance`].filter(Boolean), monsters: extPool[7] },
      { id: `${key}-ext-9`, name: '跨级巅峰预演', kps: [`${key}.math.advance`, `${key}.chn.advance`, `${key}.eng.advance`, `${key}.poem.advance`].filter(Boolean), monsters: extPool[8] },
      {
        id: `${key}-ext-boss`,
        name: '星光试炼 · 塔顶终极决战',
        kps: [`${key}.math.think`, `${key}.chn.extread`, `${key}.math.advance`, `${key}.eng.advance`, `${key}.poem.advance`].filter(Boolean),
        boss: bossNames[grade] || '星光试炼之主',
      },
    ],
  };
}

// 在各学科区域扩充至 10-12 关(含综合巩固关 + 未来年级先修试炼关,均位于 Boss 关之前)
function injectEnrichmentStages(key, regions, allKps) {
  const bySub = (sub) => allKps.filter((k) => k.subject === sub && !k.id.endsWith('.advance')).map((k) => k.id);
  return regions.map((r) => {
    const stages = r.stages.map((st) => ({ ...st, kps: st.kps ? st.kps.slice() : [] }));
    const bossIdx = stages.findIndex((st) => st.boss);
    const insertAt = bossIdx >= 0 ? bossIdx : stages.length;
    const extras = [];
    if (r.id === 'math') {
      const mKps = bySub('math');
      extras.push(
        { id: `${key}-math-think`, name: '数学思维拔尖', kps: [`${key}.math.think`], monsters: ['巧算机关灵', '逻辑迷宫兽', '奥数守关将'] },
        { id: `${key}-math-mix`, name: '数塔综合演练', kps: mKps.slice(0, 4), monsters: ['齿轮连算怪', '数理守护灵', '机关大统领'] },
        { id: `${key}-math-advance`, name: '未来先修 · 数学探索', kps: [`${key}.math.advance`], monsters: ['时空数塔灵', '跨级机关兽', '未来算力师'] },
      );
    } else if (r.id === 'chn') {
      const cKps = bySub('chn');
      extras.push(
        { id: `${key}-chn-extread`, name: '课外阅读拓展', kps: [`${key}.chn.extread`], monsters: ['百科书卷精', '智谋故事灵', '博学猫头鹰'] },
        { id: `${key}-chn-mix1`, name: '词句综合工坊', kps: cKps.slice(0, 3), monsters: ['妙笔灵狐', '词海花灵', '文韵书童'] },
        { id: `${key}-chn-mix2`, name: '思维精读坊', kps: [`${key}.chn.extread`, ...cKps.slice(-2)], monsters: ['精读卷轴灵', '书香鹿灵', '文心守卫'] },
        { id: `${key}-chn-advance`, name: '未来先修 · 语文探索', kps: [`${key}.chn.advance`], monsters: ['时空墨灵', '跨级书卷兽', '未来文曲星'] },
      );
    } else if (r.id === 'eng') {
      const eKps = bySub('eng');
      extras.push(
        { id: `${key}-eng-dialog`, name: '情景对话湾', kps: [`${key}.eng.dialog`], monsters: ['礼貌鹦鹉灵', '口语海鸥怪', '对话灯塔兽'] },
        { id: `${key}-eng-read`, name: '英语故事岛', kps: [`${key}.eng.read`], monsters: ['绘本海豚灵', '故事帆船怪', '阅读航海兽'] },
        { id: `${key}-eng-vocab`, name: '词汇大闯关', kps: eKps.slice(0, 2), monsters: ['词卡海星', '拼写水母', '星港领航员'] },
        { id: `${key}-eng-mix1`, name: '句型进阶港', kps: [eKps[eKps.length - 1], `${key}.eng.dialog`].filter(Boolean), monsters: ['语序螃蟹', '句型章鱼', '彩虹舵手'] },
        { id: `${key}-eng-mix2`, name: '双语实战营', kps: [`${key}.eng.dialog`, `${key}.eng.read`], monsters: ['航海翻译官', '海风信使', '星港守望者'] },
        { id: `${key}-eng-advance`, name: '未来先修 · 英语探索', kps: [`${key}.eng.advance`], monsters: ['时空航海灵', '跨级灯塔兽', '未来领航长'] },
      );
    } else if (r.id === 'poem') {
      const pKps = bySub('poem');
      extras.push(
        { id: `${key}-poem-apprec`, name: '诗画意象轩', kps: [`${key}.poem.apprec`], monsters: ['画意水墨灵', '四季赏景兽', '诗心仙鹤灵'] },
        { id: `${key}-poem-famous`, name: '名句飞花台', kps: [`${key}.poem.famous`], monsters: ['飞花令使者', '韵律古琴灵', '名句守阁兽'] },
        { id: `${key}-poem-mix1`, name: '诗韵巩固阁', kps: pKps.slice(0, 2), monsters: ['平仄书灵', '竹影墨客', '吟诵玉兔'] },
        { id: `${key}-poem-mix2`, name: '诗词对决台', kps: [`${key}.poem.apprec`, `${key}.poem.famous`], monsters: ['对句剑灵', '折扇才子', '月下琴灵'] },
        { id: `${key}-poem-mix3`, name: '诗海漫游廊', kps: [...pKps.slice(0, 2), `${key}.poem.famous`], monsters: ['沧海诗仙', '云鹤书灵', '星河词客'] },
        { id: `${key}-poem-advance`, name: '未来先修 · 诗词探索', kps: [`${key}.poem.advance`], monsters: ['时空诗魂', '跨级玉鹤', '未来词宗'] },
      );
    }
    if (extras.length) {
      stages.splice(insertAt, 0, ...extras);
    }
    return { ...r, stages };
  });
}

// 保证同一册内所有关卡的怪物名与 Boss 名全局不重复(赋予独特的元素/星曜前缀),并保留每关独特的性格风格
const UNIQUE_MONSTER_PREFIXES = ['赤焰', '霜华', '翠灵', '雷纹', '星砂', '流云', '墨韵', '绯光', '苍穹', '琥珀', '幽月', '晨曦'];
function ensureUniqueMonsters(regions) {
  const seenMob = new Set();
  const seenBoss = new Set();
  let pi = 0;
  return regions.map((r) => ({
    ...r,
    stages: r.stages.map((st, sIdx) => {
      const next = { ...st };
      if (next.boss) {
        let bName = next.boss;
        if (seenBoss.has(bName)) {
          bName = `${UNIQUE_MONSTER_PREFIXES[pi++ % UNIQUE_MONSTER_PREFIXES.length]}·${bName}`;
        }
        seenBoss.add(bName);
        next.boss = bName;
      }
      if (Array.isArray(next.monsters)) {
        next.monsters = next.monsters.map((m) => {
          let name = m;
          let guard = 0;
          while (seenMob.has(name) && guard < 12) {
            const p = UNIQUE_MONSTER_PREFIXES[(pi++ + sIdx) % UNIQUE_MONSTER_PREFIXES.length];
            name = `${p}${m}`;
            guard += 1;
          }
          seenMob.add(name);
          return name;
        });
      }
      return next;
    }),
  }));
}

function buildCourseRaw(key, grade, term, mod) {
  const kps = [
    ...(mod.KNOWLEDGE_POINTS || []),
    { id: `${key}.math.think`, subject: 'math', name: '数学思维拔尖' },
    { id: `${key}.chn.extread`, subject: 'chn', name: '课外拓展阅读' },
    ...(ALL_ENRICH_KPS[key] || []),
    { id: `${key}.math.advance`, subject: 'math', name: '未来先修 · 数学探索' },
    { id: `${key}.chn.advance`, subject: 'chn', name: '未来先修 · 语文探索' },
    { id: `${key}.eng.advance`, subject: 'eng', name: '未来先修 · 英语探索' },
    { id: `${key}.poem.advance`, subject: 'poem', name: '未来先修 · 诗词探索' },
  ];
  const questions = [
    ...(mod.QUESTIONS || []),
    ...(EXT_ALL_BY_COURSE[key] || []),
    ...(EXPAND_BY_COURSE[key] || []),
    ...(MATH_TOP_BY_COURSE[key] || []),
    ...(READING_EXT_BY_COURSE[key] || []),
    ...(MULTI_BY_COURSE[key] || []),
    ...(ALL_ENRICH_QS[key] || []),
    ...(key === 'g5b' ? FUTURE_G6_QUESTIONS : []),
    ...(key === 'g9b' ? FUTURE_HS1_QUESTIONS : []),
  ];
  const regions = ensureUniqueMonsters([...injectEnrichmentStages(key, mod.REGIONS || [], kps), buildExtRegion(key, grade, kps)]);
  return {
    key,
    grade,
    term,
    label: CN_GRADE[grade],
    termLabel: term === '下' ? '下学期' : '上学期',
    fullLabel: `${CN_GRADE[grade]}${term === '下' ? '下' : '上'}`,
    band: grade <= 2 ? 'low' : 'high',
    ...mod,
    KNOWLEDGE_POINTS: kps,
    REGIONS: regions,
    QUESTIONS: questions,
  };
}

export const COURSES = {
  g1: buildCourseRaw('g1', 1, '上', g1),
  g1b: buildCourseRaw('g1b', 1, '下', g1b),
  g2: buildCourseRaw('g2', 2, '上', { ...g2, QUESTIONS: [...g2.QUESTIONS, ...G2_EXT] }),
  g2b: buildCourseRaw('g2b', 2, '下', g2b),
  g3: buildCourseRaw('g3', 3, '上', g3),
  g3b: buildCourseRaw('g3b', 3, '下', g3b),
  g4: buildCourseRaw('g4', 4, '上', g4),
  g4b: buildCourseRaw('g4b', 4, '下', g4b),
  g5: buildCourseRaw('g5', 5, '上', { ...g5, QUESTIONS: [...g5.QUESTIONS, ...G5_EXT] }),
  g5b: buildCourseRaw('g5b', 5, '下', g5b),
  g6: buildCourseRaw('g6', 6, '上', g6),
  g6b: buildCourseRaw('g6b', 6, '下', g6b),
  g7: buildCourseRaw('g7', 7, '上', g7),
  g7b: buildCourseRaw('g7b', 7, '下', g7b),
  g8: buildCourseRaw('g8', 8, '上', g8),
  g8b: buildCourseRaw('g8b', 8, '下', g8b),
  g9: buildCourseRaw('g9', 9, '上', g9),
  g9b: buildCourseRaw('g9b', 9, '下', g9b),
};

// 为 g1..g9 每册注入来自「下一学期/下一年级」的未来先修探索题(每学科 8 题,全局编号与题干均唯一;g5b 与 g9b 已有专属跨学段先修题)
const PROGRESSION_ORDER = ['g1', 'g1b', 'g2', 'g2b', 'g3', 'g3b', 'g4', 'g4b', 'g5', 'g5b', 'g6', 'g6b', 'g7', 'g7b', 'g8', 'g8b', 'g9', 'g9b'];
for (let i = 0; i < PROGRESSION_ORDER.length - 1; i++) {
  const curKey = PROGRESSION_ORDER[i];
  if (curKey === 'g5b') continue;
  const nextKey = PROGRESSION_ORDER[i + 1];
  const cur = COURSES[curKey];
  const next = COURSES[nextKey];
  const nextKpSub = new Map(next.KNOWLEDGE_POINTS.map((k) => [k.id, k.subject]));
  for (const sub of ['math', 'chn', 'eng', 'poem']) {
    const tag = sub === 'eng' ? `[${next.fullLabel} Preview] ` : `[${next.fullLabel}先修] `;
    const cands = next.QUESTIONS.filter((q) => nextKpSub.get(q.kp) === sub && q.type === 'choice' && !q.kp.endsWith('.advance'));
    const picked = cands.slice(0, 8);
    picked.forEach((q, idx) => {
      cur.QUESTIONS.push({
        ...q,
        id: `${curKey}f${sub[0]}${String(idx + 1).padStart(2, '0')}`,
        kp: `${curKey}.${sub}.advance`,
        difficulty: Math.min(5, Math.max(4, q.difficulty || 4)),
        stem: `${tag}${q.stem}`,
        ext: true,
      });
    });
  }
}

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
