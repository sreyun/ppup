// 学习与战斗引擎:掌握度、选题、调难、伤害、奖励、错题回访、商城。
// 全部是对存档对象的纯逻辑操作,不碰界面和浏览器接口,可在 Node 中单元测试。
// 数值来自策划案,标注“建议值”的待上线后按数据校准。
import { courseOf, isGenerated, findQuestion, questionsOf, gradeOfKp, subjectOfKp, subjectsOfStage } from './content/index.js';
import { generateQuestion } from './content/mathgen.js';
import { randInt, shuffle, clamp, dayKey, DAY, HOUR, newSeed } from './util.js';

export const SAVE_VERSION = 1;

// ---------------- 职业(5 大特色职业 + 性别/形象自由选择) ----------------
export const CLASSES = {
  sword: {
    id: 'sword',
    name: '星剑士',
    hero: '红缨',
    heroGirl: '红缨',
    heroBoy: '星辰',
    defaultGender: 'girl',
    style: '稳扎稳打,喜欢连对',
    passive: '连击:每连对一题伤害 +10%,最高 +50%;答错时连击减半而不清零',
    skill: { id: 'chase', name: '追光斩', cost: 50, desc: '下一题答对,连击层数直接 +2' },
  },
  shield: {
    id: 'shield',
    name: '盾卫骑士',
    hero: '石磊',
    heroGirl: '晨曦',
    heroBoy: '石磊',
    defaultGender: 'boy',
    style: '刚入门、容易紧张',
    passive: '护盾:开局自带 1 层护盾,抵消一次掉血;每连对 5 题回 1 层',
    skill: { id: 'guard', name: '坚守', cost: 40, desc: '本题答错也不掉血(但要听完讲解)' },
  },
  medic: {
    id: 'medic',
    name: '灵药师',
    hero: '苏叶',
    heroGirl: '苏叶',
    heroBoy: '青岚',
    defaultGender: 'girl',
    style: '细心,愿意订正',
    passive: '订正:提示后答对仍造成 80% 伤害(其他职业 50%);赶走逃跑的怪时回血',
    skill: { id: 'review', name: '复盘', cost: 40, desc: '回复 1 颗心' },
  },
  mage: {
    id: 'mage',
    name: '星象法师',
    hero: '星瑶',
    heroGirl: '星瑶',
    heroBoy: '凌霄',
    defaultGender: 'girl',
    style: '爱钻研难题、数学思维拔尖',
    passive: '洞察:答对 4-5 星难题伤害 +25%;每连对 3 题额外 +10 灵感',
    skill: { id: 'insight', name: '星语洞察', cost: 40, desc: '下一题伤害 +20% 并自动排除 1 个错项' },
  },
  bard: {
    id: 'bard',
    name: '诗韵乐师',
    hero: '清音',
    heroGirl: '清音',
    heroBoy: '墨竹',
    defaultGender: 'girl',
    style: '喜爱语文、古诗词与课外阅读',
    passive: '雅韵:语文/英语/古诗词伤害 +20%;首次答错连击不减半',
    skill: { id: 'harmony', name: '妙音和鸣', cost: 45, desc: '回复 1 颗心并立即获得 +15 灵感' },
  },
};

// 6 套可自由定制的英雄光环主题色
export const HERO_AURA_PRESETS = [
  { id: 'gold', name: '星光金', color: '#ffd43b' },
  { id: 'sky', name: '苍穹蓝', color: '#38bdf8' },
  { id: 'violet', name: '秘境紫', color: '#a78bfa' },
  { id: 'emerald', name: '翡翠绿', color: '#34d399' },
  { id: 'crimson', name: '烈焰红', color: '#fb7185' },
  { id: 'amber', name: '晨曦橙', color: '#fb923c' },
];

export function heroGender(save) {
  const p = (save && save.profile) || {};
  if (p.gender === 'boy' || p.gender === 'girl') return p.gender;
  const cls = CLASSES[p.classId] || CLASSES.sword;
  return cls.defaultGender || 'girl';
}

export function heroNameOf(save) {
  const p = (save && save.profile) || {};
  const custom = String(p.customHeroName || '').trim().slice(0, 12);
  if (custom) return custom;
  const cls = CLASSES[p.classId] || CLASSES.sword;
  return heroGender(save) === 'boy' ? cls.heroBoy || cls.hero : cls.heroGirl || cls.hero;
}

export function heroAuraColor(save) {
  const c = save && save.profile && save.profile.auraColor;
  if (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)) return c;
  return HERO_AURA_PRESETS[0].color;
}

export function setHeroGender(save, gender) {
  if (!save || !save.profile) return false;
  if (gender !== 'boy' && gender !== 'girl') return false;
  save.profile.gender = gender;
  return true;
}

export function updateHeroProfile(save, { nickname, customHeroName, gender, auraColor } = {}) {
  if (!save || !save.profile) return false;
  if (typeof nickname === 'string') {
    const clean = nickname.replace(/[<>&"'`]/g, '').trim().slice(0, 12);
    if (clean) save.profile.nickname = clean;
  }
  if (typeof customHeroName === 'string') {
    save.profile.customHeroName = customHeroName.replace(/[<>&"'`]/g, '').trim().slice(0, 12);
  }
  if (gender === 'boy' || gender === 'girl') {
    save.profile.gender = gender;
  }
  if (typeof auraColor === 'string' && /^#[0-9a-f]{6}$/i.test(auraColor)) {
    save.profile.auraColor = auraColor;
  }
  return true;
}

// 每日可免费切换一次职业(策划案约定:职业只改变“怎么赢”,不改变强弱)
export function canSwitchClass(save, now) {
  if (!save || !save.profile) return false;
  return save.profile.lastClassSwitchDay !== dayKey(now);
}

export function switchClass(save, classId, now) {
  if (!CLASSES[classId]) throw new Error('未知职业');
  if (save.profile.classId === classId) return false;
  if (!canSwitchClass(save, now)) throw new Error('今天已经换过一次职业啦,明天可以再免费换');
  save.profile.classId = classId;
  save.profile.lastClassSwitchDay = dayKey(now);
  return true;
}

// 育儿专家推荐的「过程表扬」亲子加油纸条预设(表扬努力、策略与坚持,而非空洞夸聪明)
export const PARENT_NOTE_PRESETS = [
  '看到你遇到难题没有放弃,肯一步步动脑筋想办法,真为你骄傲!',
  '今天坚持打卡闯关啦,专注认真的样子最棒,爸爸妈妈一直陪着你!',
  '做错题也没关系,敢于再试一次、把错题怪赶走就是最大的进步!',
  '你的课外阅读越来越细心了,晚上讲一个今天读到的有趣故事给我们听吧!',
];

export function setParentNote(save, { from = '爸爸妈妈', text = '' }, now) {
  const clean = String(text || '').trim().slice(0, 80);
  if (!clean) {
    save.parentNote = null;
    return null;
  }
  const who = String(from || '爸爸妈妈').trim().slice(0, 10) || '爸爸妈妈';
  save.parentNote = { from: who, text: clean, at: now, ackAt: 0 };
  return save.parentNote;
}

export function ackParentNote(save, now) {
  if (!save.parentNote) return false;
  save.parentNote.ackAt = now;
  return true;
}

// ---------------- 存档 ----------------
export function createSave({ grade, term = '上', nickname, classId, gender, customHeroName = '', auraColor = '', favorite, pinHash, now }) {
  const cls = CLASSES[classId] || CLASSES.sword;
  const g = gender === 'boy' || gender === 'girl' ? gender : cls.defaultGender || 'girl';
  const cleanNick = String(nickname || '').replace(/[<>&"'`]/g, '').trim().slice(0, 12) || '勇敢的小鹿';
  const cleanHero = String(customHeroName || '').replace(/[<>&"'`]/g, '').trim().slice(0, 12);
  const cleanAura = typeof auraColor === 'string' && /^#[0-9a-f]{6}$/i.test(auraColor) ? auraColor : HERO_AURA_PRESETS[0].color;
  return {
    version: SAVE_VERSION,
    createdAt: now,
    updatedAt: now,
    parent: { pinHash, consentAt: now },
    settings: { sessionMinutes: grade <= 2 ? 15 : 25, dailyMinutes: grade <= 2 ? 30 : 45, eyeBreakMinutes: 15, windowStart: 7, windowEnd: 21, voice: true, sfx: true, voiceChat: true, aiTutor: false, demoDue: false },
    profile: { nickname: cleanNick, grade, term, classId: cls.id, gender: g, customHeroName: cleanHero, auraColor: cleanAura },
    hero: { level: 1, exp: 0 },
    wallet: { gold: 0, tickets: 0 },
    ledger: [],
    daily: null,
    mastery: {},
    answered: {},
    wrongBook: {},
    stages: {},
    inventory: [],
    equipped: { weapon: null, skin: 'default' },
    companion: { bond: 1, bondPts: 0, usedLines: {}, memory: { favorite: favorite || '', facts: [], lastSummary: null }, album: [], tips: [] },
    dialogueLog: [],
  };
}

// ---------------- 掌握度 ----------------
export function masteryState(score) {
  if (score >= 80) return 'mastered';
  if (score >= 40) return 'practicing';
  return 'new';
}

export const MASTERY_LABEL = { new: '生疏', practicing: '练习中', mastered: '已掌握', solid: '牢固' };

export function getMastery(save, kp) {
  return save.mastery[kp] || { score: 0, last: 0, solid: false };
}

// 掌握度规则:一次答对 +8(1-3 星)/+12(4-5 星),提示后答对 +3,两次都错 -6。
export function masteryDelta({ correct, attemptNo, difficulty }) {
  if (correct && attemptNo === 1) return difficulty >= 4 ? 12 : 8;
  if (correct) return 3;
  return -6;
}

export function applyMastery(save, kp, outcome, now) {
  const m = { ...getMastery(save, kp) };
  const before = m.score;
  // 已掌握的知识点间隔 7 天后仍一次答对,升为“牢固”
  if (outcome.correct && outcome.attemptNo === 1 && m.score >= 80 && m.last && now - m.last >= 7 * DAY) m.solid = true;
  m.score = clamp(m.score + masteryDelta(outcome), 0, 100);
  if (m.score < 80) m.solid = false;
  m.last = now;
  save.mastery[kp] = m;
  return { before, after: m.score };
}

// 超过 14 天没练习,每周 -3,最低降到 60(只影响已练到 60 以上的知识点)
export function decayMastery(save, now) {
  for (const kp of Object.keys(save.mastery)) {
    const m = save.mastery[kp];
    if (!m.last || m.score <= 60) continue;
    const idle = now - m.last;
    if (idle <= 14 * DAY) continue;
    const weeks = Math.floor((idle - 14 * DAY) / (7 * DAY)) + 1;
    const appliedWeeks = m.decayWeeks || 0;
    if (weeks > appliedWeeks) {
      m.score = Math.max(60, m.score - 3 * (weeks - appliedWeeks));
      m.decayWeeks = weeks;
    }
  }
}

// ---------------- 选题与调难 ----------------
// 难度由三部分决定:
//   1. 关卡阶梯:同一课程里越靠后的关卡起点越高(每过一关都更难,Boss 是全区最难),激发好胜心;
//   2. 掌握度修正:生疏的知识点降一点,已掌握的升一点;
//   3. 本关偏移:连对 3 题升一星,连错 2 题降一星。
export function baseDifficulty(score) {
  if (score < 40) return 1;
  if (score < 60) return 2;
  if (score < 80) return 3;
  return 4;
}

// 掌握度对难度的修正(单位:星)
export function masteryAdjust(score) {
  if (score < 40) return -0.6;
  if (score < 60) return -0.2;
  if (score < 80) return 0.2;
  return 0.6;
}

// 关卡在课程里的序号(0 起)与总关卡数
export function stageOrder(save, stage) {
  const course = courseOf(save);
  let order = 0;
  let total = 0;
  for (const r of course.REGIONS) {
    for (const s of r.stages) {
      if (s.id === stage.id) order = total;
      total += 1;
    }
  }
  return { order, total };
}

// 关卡阶梯难度:第一关 1 星,最后一关 4.5 星;随着学生累计通关越来越多,自动叠加动态难度加成,Boss 关再加一档
export const LADDER_MIN = 1;
export const LADDER_MAX = 4.5;
export const BOSS_LADDER_BONUS = 0.75;
export function ladderDifficulty(save, stage) {
  const { order, total } = stageOrder(save, stage);
  const cleared = Object.values((save && save.stages) || {}).filter((x) => x && x.stars > 0).length;
  const progressBonus = Math.min(1.25, cleared * 0.08);
  const base = (total <= 1 ? LADDER_MIN : LADDER_MIN + (order / (total - 1)) * (LADDER_MAX - LADDER_MIN)) + progressBonus;
  return stage && stage.boss ? Math.min(5, base + BOSS_LADDER_BONUS) : Math.min(5, base);
}

export function targetDifficulty(score, offset, ladder = null) {
  if (ladder === null || ladder === undefined) return clamp(baseDifficulty(score) + offset, 1, 5);
  return clamp(Math.round(ladder + masteryAdjust(score) + offset), 1, 5);
}

export function nextOffset(offset, run) {
  // run: { streakRight, streakWrong }
  if (run.streakRight > 0 && run.streakRight % 3 === 0) return clamp(offset + 1, -2, 2);
  if (run.streakWrong >= 2) return clamp(offset - 1, -2, 2);
  return offset;
}

export function isWrongDue(entry, save, now) {
  if (entry.defeatedAt) return false;
  return save.settings.demoDue || entry.due <= now;
}

// onlyCurrent 为真时只看当前课程(年级 + 学期)的错题
export function dueWrongs(save, now, onlyCurrent) {
  const kps = onlyCurrent ? new Set(courseOf(save).KNOWLEDGE_POINTS.map((k) => k.id)) : null;
  return Object.values(save.wrongBook)
    .filter((w) => isWrongDue(w, save, now) && (!kps || kps.has(w.kp)))
    .sort((a, b) => a.due - b.due);
}

// 一关的题目计划:60% 本关新知识点,25% “练习中”的旧知识点,15% 到期的错题回访。
// 复习题和错题回访只从本关所属学科里取:英语关不会混进语文或数学题。
export function buildPlan(save, stage, rng, now, length) {
  const subjects = subjectsOfStage(stage);
  const inSubject = (kp) => !subjects.size || subjects.has(subjectOfKp(kp));
  const kps = courseOf(save).KNOWLEDGE_POINTS.map((k) => k.id);
  const practicing = kps.filter((k) => !stage.kps.includes(k) && inSubject(k) && save.mastery[k] && masteryState(save.mastery[k].score) === 'practicing');
  const wrongs = dueWrongs(save, now, true).filter((w) => inSubject(w.kp));
  const nReview = practicing.length ? Math.round(length * 0.25) : 0;
  const nWrong = Math.min(wrongs.length, Math.round(length * 0.15));
  const nNew = length - nReview - nWrong;
  const slots = [];
  for (let i = 0; i < nNew; i++) slots.push({ source: 'new', kp: stage.kps[i % stage.kps.length] });
  for (let i = 0; i < nReview; i++) slots.push({ source: 'review', kp: practicing[randInt(rng, 0, practicing.length - 1)] });
  for (let i = 0; i < nWrong; i++) slots.push({ source: 'wrong', kp: wrongs[i].kp, wrongKey: wrongs[i].key });
  // 前两题固定为本关新内容,便于导师开场讲解;其余打乱
  const head = slots.slice(0, 2);
  return head.concat(shuffle(rng, slots.slice(2)));
}

// 把手写选择/多选题的选项打乱,并同步调整答案下标与错因标注
export function prepareQuestion(q, rng) {
  if ((q.type !== 'choice' && q.type !== 'multi') || q.generated) return { ...q };
  const order = shuffle(
    rng,
    q.options.map((_, i) => i),
  );
  const mis = {};
  order.forEach((orig, idx) => {
    if (q.mis && q.mis[orig]) mis[idx] = q.mis[orig];
  });
  const out = { ...q, options: order.map((i) => q.options[i]), mis };
  if (q.type === 'multi') {
    const set = new Set(q.answers || []);
    out.answers = order
      .map((orig, idx) => (set.has(orig) ? idx : -1))
      .filter((idx) => idx >= 0)
      .sort((a, b) => a - b);
    return out;
  }
  out.answer = order.indexOf(q.answer);
  return out;
}

// 跨局短期已出题队列(按 save 隔离,避免多子女串扰及重进关卡撞到同一道开场题)
const recentBySave = new WeakMap();
const RECENT_MAX = 60;
function recentListOf(save) {
  if (!save || typeof save !== 'object') return [];
  let arr = recentBySave.get(save);
  if (!arr) {
    arr = [];
    recentBySave.set(save, arr);
  }
  return arr;
}
function markServed(save, id) {
  if (!id || id.startsWith('gen:') || !save || typeof save !== 'object') return;
  const arr = recentListOf(save);
  const idx = arr.indexOf(id);
  if (idx >= 0) arr.splice(idx, 1);
  arr.push(id);
  if (arr.length > RECENT_MAX) arr.shift();
}

function pickFromBand(save, cand, difficulty, rng) {
  const near = cand.filter((x) => Math.abs(x.difficulty - difficulty) <= 1);
  const pool = near.length >= 2 ? near : cand;
  const picked = pool[Math.floor(rng() * pool.length)];
  markServed(save, picked.id);
  return prepareQuestion(picked, rng);
}

// 从题库里取一道题:同知识点、难度相近区间内真随机抽取,避开本关已出、本会话刚出过以及 24 小时内答过的题。
// 知识点既有出题器又有手写题时两者交替:出题器管计算与变式,手写题管概念与易错点。
export function pickQuestion(save, kp, difficulty, usedIds, rng, now, avoidId) {
  const grade = gradeOfKp(kp) || save.profile.grade;
  const recent = recentListOf(save);
  const hand = isGenerated(kp) ? questionsOf(kp) : null;
  if (hand && hand.length && rng() < 0.45) {
    const fresh = hand.filter(
      (x) => !usedIds.has(x.id) && !usedIds.has(x.stem) && !recent.includes(x.id) && !(save.answered[x.id] && now - save.answered[x.id] < 24 * HOUR),
    );
    if (fresh.length) return pickFromBand(save, fresh, difficulty, rng);
  }
  if (isGenerated(kp)) {
    for (let i = 0; i < 20; i++) {
      const seed = newSeedFrom(rng);
      const qq = generateQuestion(kp, difficulty, seed, grade);
      if (!usedIds.has(qq.stem) && qq.id !== avoidId) return qq;
    }
    return generateQuestion(kp, difficulty, newSeedFrom(rng), grade);
  }
  const all = questionsOf(kp);
  const pool = all.filter((x) => x.id !== avoidId).length ? all.filter((x) => x.id !== avoidId) : all;
  if (!pool.length) throw new Error(`知识点没有题目:${kp}`);
  const notUsed = pool.filter((x) => !usedIds.has(x.id) && !usedIds.has(x.stem));
  const freshStrict = notUsed.filter((x) => !recent.includes(x.id) && !(save.answered[x.id] && now - save.answered[x.id] < 24 * HOUR));
  const freshNotRecent = notUsed.filter((x) => !recent.includes(x.id));
  const cand = freshStrict.length ? freshStrict : freshNotRecent.length ? freshNotRecent : notUsed.length ? notUsed : pool;
  return pickFromBand(save, cand, difficulty, rng);
}

function newSeedFrom(rng) {
  return Math.floor(rng() * 2147483646) + 1;
}

// 一个知识点在本关还有没有没用过的题(生成题随时能出新题,永远算有)
export function hasFreshQuestion(kp, usedIds) {
  if (isGenerated(kp)) return true;
  return questionsOf(kp).some((q) => !usedIds.has(q.id) && !usedIds.has(q.stem));
}
// 本关的题用完了,换一个同学科、还有新题的知识点来出题,而不是把同一道题再出一遍。
// 先看本关知识点,再看向同一学科的旧知识点;都找不到才返回 null(由调用方退回重复出题)。
export function freshKpFor(save, stage, usedIds, rng) {
  const subjects = subjectsOfStage(stage);
  const inSubject = (kp) => !subjects.size || subjects.has(subjectOfKp(kp));
  const own = (stage.kps || []).filter((k) => hasFreshQuestion(k, usedIds));
  if (own.length) return own[randInt(rng, 0, own.length - 1)];
  const others = courseOf(save)
    .KNOWLEDGE_POINTS.map((k) => k.id)
    .filter((k) => !(stage.kps || []).includes(k) && inSubject(k) && hasFreshQuestion(k, usedIds));
  if (!others.length) return null;
  return others[randInt(rng, 0, others.length - 1)];
}

// 重现错题本里记录的那道题(生成题按种子重现;手写题按编号)
export function questionById(save, id, rng) {
  if (id.startsWith('gen:')) {
    const [, kp, d, seed] = id.split(':');
    return generateQuestion(kp, Number(d), Number(seed), gradeOfKp(kp) || save.profile.grade);
  }
  const found = findQuestion(id);
  return found ? prepareQuestion(found, rng) : null;
}

// 判定作答
export function checkAnswer(q, given) {
  if (q.type === 'choice') return Number(given) === q.answer;
  if (q.type === 'multi') {
    const picked = (Array.isArray(given) ? given : String(given).split(','))
      .map((x) => Number(x))
      .filter((x) => Number.isInteger(x));
    const uniq = [...new Set(picked)].sort((a, b) => a - b);
    const right = [...new Set(q.answers || [])].sort((a, b) => a - b);
    return uniq.length > 0 && uniq.length === right.length && uniq.every((v, i) => v === right[i]);
  }
  return normalizeNumber(given) === normalizeNumber(q.answer);
}

function normalizeNumber(s) {
  const n = Number(String(s).trim());
  return Number.isFinite(n) ? String(Math.round(n * 10000) / 10000) : String(s).trim();
}

// 选错时对应的错因,供导师一级提示使用
export function misconceptionFor(q, given) {
  if (q.type === 'choice') return (q.mis && q.mis[Number(given)]) || null;
  if (q.type === 'multi') {
    const arr = (Array.isArray(given) ? given : String(given).split(','))
      .map((x) => Number(x))
      .filter((x) => Number.isInteger(x))
      .sort((a, b) => a - b);
    return (q.mis && q.mis[arr.join(',')]) || null;
  }
  return (q.misByValue && q.misByValue[normalizeNumber(given)]) || null;
}

// ---------------- 战斗 ----------------
// 每关的目标题量:以前是「3 只 20 血的怪」,实测一关只有 5-6 题,Boss 关甚至只有 4 题,练习量不够。
// 现在改成「先定题量,再反推怪物血量」:孩子等级、武器变强后怪物也跟着变强,每关题量稳定。
export const STAGE_LENGTH = {
  low: { normal: 10, boss: 16 }, // 1-2 年级
  high: { normal: 12, boss: 20 }, // 3-5 年级
};
// Boss 战里弱点题伤害翻倍,平均下来每次答对的伤害比普通关高一些
export const BOSS_WEAK_FACTOR = 1.4;
// 旧版固定血量,保留给测试与老数据对照
export const MONSTER_HP = { normal: 20, boss: 90 };
export const BASE_HEARTS = 4;

export function weaponBonus(save) {
  const w = save.equipped.weapon && ITEMS.find((i) => i.id === save.equipped.weapon);
  return w ? w.atk : 0;
}

export function heroAttack(save) {
  return 10 + Math.floor((save.hero.level - 1) / 2) + weaponBonus(save);
}

// 一关要做多少题
export function stageTarget(save, isBoss) {
  const band = (save.profile && save.profile.grade) <= 2 ? 'low' : 'high';
  return STAGE_LENGTH[band][isBoss ? 'boss' : 'normal'];
}

// 关卡变长后,能掉心的机会也变多:生命值随题量增加,保证基础水平的孩子也打得完
export function heartsFor(target) {
  return BASE_HEARTS + Math.max(0, Math.round((target - 6) / 5));
}

// 一次答对的平均伤害:按 3 星难度、剑士的平均连击加成估算
export function expectedDamage(save) {
  const cls = save.profile && save.profile.classId;
  return Math.max(1, Math.round(heroAttack(save) * 1.2 * (cls === 'sword' ? 1.15 : 1)));
}

// 孩子最近的一次答对率(样本太少时按中等水平估)
export function recentFirstTryRate(save, now) {
  const h = (save && save.history) || {};
  const keys = Object.keys(h).sort().slice(-14);
  let answered = 0;
  let firstTry = 0;
  for (const k of keys) {
    answered += h[k].answered || 0;
    firstTry += h[k].firstTry || 0;
  }
  if (answered < 12) return 0.7;
  return clamp(firstTry / answered, 0.35, 0.95);
}

// 平均每道题能打出多少伤害:一次答对打满,提示后答对打折(按 75% 能订正成功估),两次都错不掉血。
// 用它把「目标题量」换算成怪物血量,这样无论孩子水平高低,每关题量都稳定在目标值附近。
export function expectedDamagePerQuestion(save, now) {
  const cls = save.profile && save.profile.classId;
  const p = recentFirstTryRate(save, now);
  const assist = cls === 'medic' ? 0.8 : 0.5;
  const per = p + (1 - p) * 0.75 * assist;
  return Math.max(1, Math.round(expectedDamage(save) * per));
}

// 由目标题量反推怪物血量:count 只怪平分总血量
export function monsterHp(save, { boss = false, count = 1, target, now = Date.now() } = {}) {
  const hits = expectedDamagePerQuestion(save, now) * (target || stageTarget(save, boss)) * (boss ? BOSS_WEAK_FACTOR : 1);
  return Math.max(1, Math.round(hits / Math.max(1, count)));
}

// 伤害 = 攻击 × 职业倍率 × 难度系数;提示后答对按职业给 50% 或 80%
export function calcDamage(save, { attemptNo, difficulty, combo }) {
  const cls = save.profile.classId;
  let mult = 1 + 0.1 * (difficulty - 1);
  if (cls === 'sword') mult *= 1 + Math.min(0.5, 0.1 * combo);
  if (attemptNo > 1) mult *= cls === 'medic' ? 0.8 : 0.5;
  return Math.max(1, Math.round(heroAttack(save) * mult));
}

// 星级:通关 1 星;一次答对率 ≥ 80% 得 2 星;再满足“没用求助技能”或“打败了 Boss”得 3 星
export function calcStars({ cleared, firstTryRate, usedHelp, isBoss }) {
  if (!cleared) return 0;
  let s = 1;
  if (firstTryRate >= 0.8) s = 2;
  if (s === 2 && (!usedHelp || isBoss)) s = 3;
  return s;
}

// ---------------- 经济 ----------------
export const DAILY_GOLD_CAP = 100;
export const GOAL_GOLD_REWARD = 8;
export const DAILY_GOLD_ESTIMATE = 60;

export function ensureDaily(save, now) {
  const day = dayKey(now);
  if (save.daily && save.daily.day === day) return save.daily;
  save.daily = {
    day,
    goldEarned: 0,
    minutes: 0,
    correct: 0,
    stagesCleared: 0,
    defeated: 0,
    threeStars: 0,
    voiceAnswers: 0,
    maxCombo: 0,
    goals: makeGoals(save, now),
    goalRewarded: [],
    chosenGoal: null,
  };
  return save.daily;
}

// 今日三个小目标:系统给两个,孩子自己选一个
export const CHOOSABLE_GOALS = [
  { id: 'correct15', text: '答对 15 道题', stat: 'correct', target: 15 },
  { id: 'star3', text: '拿到一个三星', stat: 'threeStars', target: 1 },
  { id: 'voice1', text: '用语音答对一道题', stat: 'voiceAnswers', target: 1 },
  { id: 'combo5', text: '连续答对 5 题', stat: 'maxCombo', target: 5 },
];

function makeGoals(save, now) {
  const goals = [{ id: 'stages2', text: '通关 2 个关卡', stat: 'stagesCleared', target: 2 }];
  if (dueWrongs(save, now, true).length) goals.push({ id: 'defeat1', text: '赶走 1 只逃跑的怪', stat: 'defeated', target: 1 });
  else goals.push({ id: 'correct10', text: '答对 10 道题', stat: 'correct', target: 10 });
  return goals;
}

export function chooseGoal(save, goalId) {
  const g = CHOOSABLE_GOALS.find((x) => x.id === goalId);
  if (!g || save.daily.chosenGoal) return false;
  save.daily.chosenGoal = goalId;
  save.daily.goals.push({ ...g, chosen: true });
  return true;
}

export function goalProgress(save, goal) {
  return Math.min(goal.target, save.daily[goal.stat] || 0);
}

// 检查目标完成:每个 8 金币,三个全部完成再得 1 张星愿券
export function settleGoals(save, now) {
  const done = [];
  for (const g of save.daily.goals) {
    if (save.daily.goalRewarded.includes(g.id)) continue;
    if (goalProgress(save, g) >= g.target) {
      save.daily.goalRewarded.push(g.id);
      addGold(save, GOAL_GOLD_REWARD, `完成目标:${g.text}`, now);
      done.push(g);
    }
  }
  if (done.length && save.daily.goals.length >= 3 && save.daily.goals.every((g) => save.daily.goalRewarded.includes(g.id))) {
    addCurrency(save, 'tickets', 1, '今日三个小目标全部完成', now);
  }
  return done;
}

// 加金币:每日上限 100,超过后按 10% 发放;单次有效奖励保底 +1 金币,绝不出现“答对却得 0 金币”的挫败感。返回实际到账数。
export function addGold(save, amount, reason, now) {
  ensureDaily(save, now);
  const amt = Math.max(0, Math.floor(Number(amount) || 0));
  if (amt <= 0) return 0;
  const room = Math.max(0, DAILY_GOLD_CAP - save.daily.goldEarned);
  const full = Math.min(room, amt);
  const reduced = Math.floor((amt - full) * 0.1);
  const got = Math.max(1, full + reduced);
  save.daily.goldEarned += got;
  addCurrency(save, 'gold', got, reason, now);
  return got;
}

// 所有资源变动都写入流水,余额只能通过流水改变
export function addCurrency(save, cur, delta, reason, now) {
  if (cur === 'gold' && save.wallet.gold + delta < 0) throw new Error('金币不足');
  save.wallet[cur] = (save.wallet[cur] || 0) + delta;
  save.ledger.push({ t: now, cur, delta, reason, balance: save.wallet[cur] });
  if (save.ledger.length > 500) save.ledger.splice(0, save.ledger.length - 500);
}

// 精打细算金币体系:普通题一次答对 +1,高难题(4-5星)一次答对 +2,提示后答对 +1
export function goldForAnswer({ attemptNo, difficulty }) {
  return attemptNo === 1 ? (difficulty >= 4 ? 2 : 1) : 1;
}

export function expForAnswer({ attemptNo, difficulty }) {
  const full = 10 + 2 * (difficulty - 1);
  return attemptNo === 1 ? full : Math.floor(full / 2);
}

export function expToNext(level) {
  return 60 + 20 * level;
}

export const MAX_LEVEL = 50;

export function addExp(save, exp) {
  let ups = 0;
  save.hero.exp += exp;
  while (save.hero.level < MAX_LEVEL && save.hero.exp >= expToNext(save.hero.level)) {
    save.hero.exp -= expToNext(save.hero.level);
    save.hero.level += 1;
    ups += 1;
  }
  return ups;
}

// ---------------- 错题本(逃跑名册) ----------------
// 错题在第 1、3、7、14 天以变式题回访,连续两次回访答对才算永久击败。
export const REVIEW_DAYS = [1, 3, 7, 14];

export function addWrong(save, q, cause, now) {
  const key = q.id;
  const prev = save.wrongBook[key];
  save.wrongBook[key] = {
    key,
    qid: q.id,
    kp: q.kp,
    difficulty: q.difficulty,
    stem: q.stem,
    cause: cause || '',
    step: 0,
    streak: 0,
    due: now + REVIEW_DAYS[0] * DAY,
    added: prev ? prev.added : now,
    times: prev ? prev.times + 1 : 1,
    defeatedAt: null,
  };
  return save.wrongBook[key];
}

// 回访结果。返回 'defeated'(永久击败)、'progress'(前进一步)或 'reset'(再练)
export function reviewWrong(save, key, correct, now) {
  const w = save.wrongBook[key];
  if (!w) return null;
  if (!correct) {
    w.streak = 0;
    w.step = 0;
    w.due = now + REVIEW_DAYS[0] * DAY;
    return 'reset';
  }
  w.streak += 1;
  w.step = Math.min(w.step + 1, REVIEW_DAYS.length - 1);
  if (w.streak >= 2) {
    w.defeatedAt = now;
    return 'defeated';
  }
  w.due = now + REVIEW_DAYS[w.step] * DAY;
  return 'progress';
}

// 回访用变式题:同知识点、同难度,但不是原题
export function variantFor(save, entry, rng, now) {
  return pickQuestion(save, entry.kp, entry.difficulty, new Set(), rng, now, entry.qid);
}

// ---------------- 商城(32 件精选学习激励收藏品:10 武器 · 10 皮肤 · 12 家园装饰) ----------------
// 深度联动玩法:武器带专属斩击光效与学科区域共鸣(+15% 伤害);皮肤实时改变英雄外观与光环;家园装饰装扮星光小屋并带来轻度学习经验加成(最高 +20%)
export const ITEMS = [
  // 武器(10 件:按阶梯渐进成长,攻击 +1 至 +6,含专属战斗特效色与学科共鸣)
  { id: 'w_wood', kind: 'weapon', name: '木质练习剑', rarity: '普通', price: 80, atk: 1, color: '#a16207', fxColor: '#f59f00', fxName: '晨木微光斩', regionAffinity: null, shape: 'sword', icon: 'sword', desc: '攻击 +1 · 新手守护者的第一把木剑' },
  { id: 'w_bamboo', kind: 'weapon', name: '青竹书卷剑', rarity: '普通', price: 120, atk: 1, color: '#15803d', fxColor: '#40c057', fxName: '翠竹清风斩', regionAffinity: 'chn', shape: 'bamboo', icon: 'leaf', desc: '攻击 +1 · 墨香林共鸣(+15% 语文伤害)' },
  { id: 'w_iron', kind: 'weapon', name: '精钢细剑', rarity: '精良', price: 240, atk: 2, color: '#475569', fxColor: '#94a3b8', fxName: '银辉破空斩', regionAffinity: null, shape: 'rapier', icon: 'sword', desc: '攻击 +2 · 剑身清亮,全科通用稳扎稳打' },
  { id: 'w_compass', kind: 'weapon', name: '齿轮星盘刃', rarity: '精良', price: 320, atk: 2, color: '#b45309', fxColor: '#fbbf24', fxName: '黄金齿轮星芒', regionAffinity: 'math', shape: 'compass', icon: 'target', desc: '攻击 +2 · 数塔城共鸣(+15% 数学伤害)' },
  { id: 'w_coral', kind: 'weapon', name: '彩虹珊瑚杖', rarity: '精良', price: 420, atk: 3, color: '#0284c7', fxColor: '#38bdf8', fxName: '碧海彩虹流光', regionAffinity: 'eng', shape: 'staff', icon: 'sparkle', desc: '攻击 +3 · 彩虹港共鸣(+15% 英语伤害)' },
  { id: 'w_star', kind: 'weapon', name: '星辉长剑', rarity: '稀有', price: 600, atk: 3, color: '#3b5bdb', fxColor: '#748ffc', fxName: '璀璨星辉剑气', regionAffinity: null, shape: 'greatsword', icon: 'star', desc: '攻击 +3 · 挥动时洒下点点星尘' },
  { id: 'w_moon', kind: 'weapon', name: '诗仙明月笔', rarity: '稀有', price: 750, atk: 4, color: '#6366f1', fxColor: '#a5b4fc', fxName: '月华水墨弧光', regionAffinity: 'poem', shape: 'brush', icon: 'scroll', desc: '攻击 +4 · 诗仙阁共鸣(+15% 古诗伤害)' },
  { id: 'w_aurora', kind: 'weapon', name: '极光破晓刃', rarity: '史诗', price: 1100, atk: 4, color: '#7c3aed', fxColor: '#c084fc', fxName: '苍穹极光裂空', regionAffinity: 'ext', shape: 'aurora', icon: 'bolt', desc: '攻击 +4 · 试炼塔共鸣(+15% 拓展伤害)' },
  { id: 'w_prism', kind: 'weapon', name: '智慧棱镜圣杖', rarity: '史诗', price: 1500, atk: 5, color: '#0891b2', fxColor: '#22d3ee', fxName: '五科星光折射', regionAffinity: 'math', shape: 'prism', icon: 'eye', desc: '攻击 +5 · 数塔城共鸣(+15% 数学伤害)' },
  { id: 'w_cosmos', kind: 'weapon', name: '苍穹星河神剑', rarity: '传说', price: 2200, atk: 6, color: '#c026d3', fxColor: '#e879f9', fxName: '银河星瀑终极斩', regionAffinity: 'ext', shape: 'cosmos', icon: 'crown', desc: '攻击 +6 · 试炼塔共鸣(+15% 拓展伤害) · 传说神兵' },

  // 皮肤(10 件:实时改变英雄立绘光环、战斗披风与战甲主色调,不影响强弱)
  { id: 's_blue', kind: 'skin', name: '海蓝披风', rarity: '普通', price: 180, color: '#2f6fd1', accent: '#74c0fc', desc: '外观装扮 · 清爽的蔚蓝星海披风与蓝光特效' },
  { id: 's_green', kind: 'skin', name: '森林斗篷', rarity: '普通', price: 180, color: '#2f9e6e', accent: '#8ce99a', desc: '外观装扮 · 带着竹林清香的翡翠斗篷' },
  { id: 's_sakura', kind: 'skin', name: '桃夭诗韵衫', rarity: '普通', price: 220, color: '#e6678c', accent: '#fcc2d7', desc: '外观装扮 · 诗仙阁落英缤纷的春风礼衫' },
  { id: 's_amber', kind: 'skin', name: '齿轮学徒袍', rarity: '精良', price: 320, color: '#d97706', accent: '#fde68a', desc: '外观装扮 · 数塔城暖金绒边学者披风' },
  { id: 's_sky', kind: 'skin', name: '彩虹航海服', rarity: '精良', price: 360, color: '#0284c7', accent: '#bae6fd', desc: '外观装扮 · 彩虹港乘风破浪的阳光水手装' },
  { id: 's_violet', kind: 'skin', name: '紫藤星象袍', rarity: '稀有', price: 520, color: '#7c3aed', accent: '#ddd6fe', desc: '外观装扮 · 缀满星辰暗纹的优雅观星袍' },
  { id: 's_crimson', kind: 'skin', name: '烈焰少年甲', rarity: '稀有', price: 580, color: '#dc2626', accent: '#fecaca', desc: '外观装扮 · 热烈勇敢的绯红星纹轻甲' },
  { id: 's_gold', kind: 'skin', name: '晨曦金甲', rarity: '史诗', price: 800, color: '#c9a227', accent: '#fef08a', desc: '外观装扮 · 沐浴晨光的荣耀鎏金礼甲' },
  { id: 's_moonlight', kind: 'skin', name: '广寒月华袍', rarity: '史诗', price: 960, color: '#4f46e5', accent: '#c7d2fe', desc: '外观装扮 · 银月轻纱流转的诗意华服' },
  { id: 's_galaxy', kind: 'skin', name: '璀璨星河礼装', rarity: '传说', price: 1400, color: '#9333ea', accent: '#f5d0fe', desc: '外观装扮 · 凝聚满天星光的传说礼装' },

  // 家园装饰(12 件:装扮星光小屋 + 与学习内容深度联动的成长经验加成)
  { id: 'h_lamp', kind: 'home', name: '星光小夜灯', rarity: '普通', price: 60, color: '#f59f00', icon: 'sparkle', zone: '书房', perk: { expBonus: 0.02, subject: 'all', label: '全科经验 +2% · 点亮小屋柔光' }, desc: '暖黄柔光伴你安心阅读(全科经验 +2%)' },
  { id: 'h_plant', kind: 'home', name: '窗台多肉盆栽', rarity: '普通', price: 90, color: '#2f9e6e', icon: 'leaf', zone: '自然', perk: { expBonus: 0.02, subject: 'all', label: '全科经验 +2% · 护眼绿意氛围' }, desc: '学习间隙看看绿植,眼睛更舒服(全科经验 +2%)' },
  { id: 'h_globe', kind: 'home', name: '奇趣地球仪', rarity: '普通', price: 120, color: '#228be6', icon: 'map', zone: '书房', perk: { expBonus: 0.05, subject: 'eng', label: '英语经验 +5%' }, desc: '发现世界五大洲的奥秘(英语经验 +5%)' },
  { id: 'h_shelf', kind: 'home', name: '图鉴书架', rarity: '普通', price: 160, color: '#b45309', icon: 'book', zone: '书房', perk: { expBonus: 0.05, subject: 'chn', label: '语文与课外阅读经验 +5%' }, desc: '放满童话、科普与诗词绘本(语文/阅读经验 +5%)' },
  { id: 'h_clock', kind: 'home', name: '齿轮咕咕钟', rarity: '精良', price: 220, color: '#d97706', icon: 'clock', zone: '书房', perk: { expBonus: 0.05, subject: 'math', label: '数学经验 +5%' }, desc: '整点提醒远眺护眼休息(数学经验 +5%)' },
  { id: 'h_tea', kind: 'home', name: '墨香青瓷茶具', rarity: '精良', price: 260, color: '#0d9488', icon: 'scroll', zone: '书房', perk: { expBonus: 0.05, subject: 'poem', label: '古诗词经验 +5%' }, desc: '淡淡茶香伴着琅琅书声(古诗词经验 +5%)' },
  { id: 'h_fish', kind: 'home', name: '彩虹微光鱼缸', rarity: '精良', price: 320, color: '#0284c7', icon: 'star', zone: '自然', perk: { expBonus: 0.03, subject: 'all', label: '全科经验 +3%' }, desc: '发光小鱼悠闲吐着泡泡(全科经验 +3%)' },
  { id: 'h_telescope', kind: 'home', name: '星空天文望远镜', rarity: '稀有', price: 450, color: '#4f46e5', icon: 'eye', zone: '观星', perk: { expBonus: 0.06, subject: 'math', label: '数学与思维拔尖经验 +6%' }, desc: '推开窗数清银河星座(数学经验 +6%)' },
  { id: 'h_piano', kind: 'home', name: '森林木质小钢琴', rarity: '稀有', price: 560, color: '#9a3412', icon: 'speaker', zone: '自然', perk: { expBonus: 0.06, subject: 'poem', label: '古诗词与语文经验 +6%' }, desc: '通关后弹一曲胜利旋律(古诗经验 +6%)' },
  { id: 'h_cat', kind: 'home', name: '呼噜星光小橘猫', rarity: '史诗', price: 780, color: '#ea580c', icon: 'heart', zone: '萌宠', perk: { expBonus: 0.05, subject: 'all', label: '全科经验 +5% · 小屋萌宠陪伴' }, desc: '蜷在书桌旁呼噜陪你写题(全科经验 +5%)' },
  { id: 'h_planet', kind: 'home', name: '悬浮太阳系星盘', rarity: '史诗', price: 980, color: '#7c3aed', icon: 'target', zone: '观星', perk: { expBonus: 0.08, subject: 'math', label: '数学与探究经验 +8%' }, desc: '八大行星在书桌上方公转(数学经验 +8%)' },
  { id: 'h_tree', kind: 'home', name: '许愿萤火古树', rarity: '传说', price: 1500, color: '#16a34a', icon: 'trophy', zone: '自然', perk: { expBonus: 0.08, subject: 'all', label: '全科经验 +8% · 传说萤火奇景' }, desc: '满树萤火点亮星光小屋(全科经验 +8%)' },
];

export function equippedWeapon(save) {
  if (!save || !save.equipped || !save.equipped.weapon) return null;
  return ITEMS.find((i) => i.id === save.equipped.weapon && i.kind === 'weapon') || null;
}

export function weaponAffinityMatch(save, regionId) {
  const w = equippedWeapon(save);
  if (!w || !w.regionAffinity || !regionId) return null;
  return w.regionAffinity === regionId ? w : null;
}

export function homeExpMultiplier(save, subject = 'all') {
  if (!save || !Array.isArray(save.inventory)) return 1;
  const owned = new Set(save.inventory.filter((x) => x && !x.returned).map((x) => x.itemId));
  let bonus = 0;
  for (const it of ITEMS) {
    if (it.kind !== 'home' || !it.perk || !owned.has(it.id)) continue;
    if (it.perk.subject === 'all' || it.perk.subject === subject) bonus += it.perk.expBonus || 0;
  }
  return 1 + Math.min(0.2, Number(bonus.toFixed(2)));
}

export function homeSummary(save) {
  const owned = new Set(((save && save.inventory) || []).filter((x) => x && !x.returned).map((x) => x.itemId));
  const items = ITEMS.filter((i) => i.kind === 'home' && owned.has(i.id));
  const allExpPct = Math.round((homeExpMultiplier(save, 'all') - 1) * 100);
  return { items, count: items.length, total: ITEMS.filter((i) => i.kind === 'home').length, allExpPct };
}

export function buyItem(save, itemId, now) {
  const item = ITEMS.find((i) => i.id === itemId);
  if (!item) throw new Error('没有这件商品');
  if (save.inventory.some((x) => x.itemId === itemId && !x.returned)) throw new Error('已经拥有了');
  if (save.wallet.gold < item.price) throw new Error('金币不足');
  addCurrency(save, 'gold', -item.price, `购买:${item.name}`, now);
  const inst = { instanceId: `${itemId}-${now}`, itemId, boughtAt: now, used: false, returned: false };
  save.inventory.push(inst);
  return inst;
}

// 购买后 24 小时内、没有使用过的商品可以原价退回
export function canReturn(inst, now) {
  return !inst.returned && !inst.used && now - inst.boughtAt < 24 * HOUR;
}

export function returnItem(save, instanceId, now) {
  const inst = save.inventory.find((x) => x.instanceId === instanceId);
  if (!inst || !canReturn(inst, now)) throw new Error('这件商品不能退回');
  const item = ITEMS.find((i) => i.id === inst.itemId);
  inst.returned = true;
  addCurrency(save, 'gold', item.price, `退回:${item.name}`, now);
}

export function equipItem(save, instanceId) {
  const inst = save.inventory.find((x) => x.instanceId === instanceId && !x.returned);
  if (!inst) throw new Error('没有这件物品');
  const item = ITEMS.find((i) => i.id === inst.itemId);
  inst.used = true;
  if (item.kind === 'weapon') save.equipped.weapon = item.id;
  if (item.kind === 'skin') save.equipped.skin = item.id;
  return item;
}

// 心愿单进度:还差多少金币、大约再学几天(按每天约 60 金币估算)
export function wishProgress(save, price) {
  const lack = Math.max(0, price - save.wallet.gold);
  return { lack, days: Math.ceil(lack / DAILY_GOLD_ESTIMATE) };
}

// ---------------- 学习记录(连续天数、按天统计) ----------------
// 老存档没有这些字段,用到时再补上
function ensureHistory(save) {
  if (!save.history) save.history = {};
  if (!save.streak) save.streak = { days: 0, last: '' };
  return save.history;
}

export function dayRecord(save, now) {
  const h = ensureHistory(save);
  const d = dayKey(now);
  if (!h[d]) h[d] = { minutes: 0, answered: 0, firstTry: 0, correct: 0, stages: 0 };
  // 只保留最近 60 天
  const keys = Object.keys(h).sort();
  while (keys.length > 60) delete h[keys.shift()];
  return h[d];
}

// 当天第一次有效学习时更新连续天数:昨天学过 +1,否则从 1 开始
export function touchStreak(save, now) {
  ensureHistory(save);
  const today = dayKey(now);
  const s = save.streak;
  if (s.last === today) return s.days;
  const yesterday = dayKey(now - DAY);
  s.days = s.last === yesterday ? s.days + 1 : 1;
  s.last = today;
  return s.days;
}

export function recordAnswer(save, { correct, attemptNo }, now) {
  const r = dayRecord(save, now);
  if (attemptNo === 1) r.answered += 1;
  if (correct) r.correct += 1;
  if (correct && attemptNo === 1) r.firstTry += 1;
  touchStreak(save, now);
}

export function addMinutes(save, minutes, now) {
  dayRecord(save, now).minutes += minutes;
}

// 最近 n 天的记录,从早到晚
export function recentDays(save, now, n) {
  ensureHistory(save);
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = dayKey(now - i * DAY);
    const r = save.history[d] || { minutes: 0, answered: 0, firstTry: 0, correct: 0, stages: 0 };
    out.push({ day: d, ...r });
  }
  return out;
}

// 区域进度:已得星数 / 满星数,以及区域内知识点的平均掌握度
export function regionProgress(save, region) {
  let stars = 0;
  for (const st of region.stages) stars += (save.stages[st.id] && save.stages[st.id].stars) || 0;
  const kps = [...new Set(region.stages.flatMap((s) => s.kps))];
  const avg = kps.length ? Math.round(kps.reduce((a, k) => a + getMastery(save, k).score, 0) / kps.length) : 0;
  const cleared = region.stages.filter((st) => save.stages[st.id] && save.stages[st.id].stars > 0).length;
  return { stars, maxStars: region.stages.length * 3, mastery: avg, cleared, total: region.stages.length };
}

// ---------------- 统计(家长端) ----------------
export function masteryReport(save) {
  return courseOf(save).KNOWLEDGE_POINTS.map((k) => {
    const m = getMastery(save, k.id);
    const st = m.solid ? 'solid' : masteryState(m.score);
    return { ...k, score: m.score, state: st, label: MASTERY_LABEL[st], last: m.last };
  });
}

export function weakestKps(save, n) {
  return masteryReport(save)
    .filter((k) => k.last)
    .sort((a, b) => a.score - b.score)
    .slice(0, n);
}

export { newSeed };
