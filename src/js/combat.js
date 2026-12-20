// 战斗核心规则(纯逻辑,不操作 DOM,可在 Node 中完整测试):
// 创建对局、按配比出题、判题、伤害/连击/职业被动、Boss 三阶段、怪物逃跑与错题回访、胜负判定。
// 界面层(screens/battle.js)只负责把这里返回的事件演出来。
// 数值来自策划案,标注“建议值”的待上线后按数据校准。
import { findStage, kpName, subjectOfKp, subjectsOfStage } from './content/index.js';
import * as E from './engine.js';
import { HOUR, clamp } from './util.js';

export const RAPID_WINDOW_MS = 1000;
export const RAPID_TRIGGER = 3;
export const BOSS_PHASES = 3;

// Boss 阶段:按剩余血量比例划成三段(用整数比较避免浮点边界误差)
// 1 阶段:只暴露最弱的一个知识点(答对 ×2)
// 2 阶段:露出第二个弱点(两个知识点都 ×2)
// 3 阶段:全力防御,提示后答对只造成 50% 伤害
export function bossPhaseFor(hp, max) {
  if (hp <= 0) return BOSS_PHASES;
  if (hp * 3 > max * 2) return 1;
  if (hp * 3 > max) return 2;
  return 3;
}

export const BOSS_PHASE_INFO = {
  1: { name: '第一阶段 · 试探', hint: 'Boss 露出一个弱点,答对弱点题伤害翻倍' },
  2: { name: '第二阶段 · 进阶', hint: 'Boss 露出第二个弱点,两个知识点都变成弱点' },
  3: { name: '第三阶段 · 挑战', hint: 'Boss 全力防御,一次答对才能打出全额伤害' },
};

// 创建一场战斗。返回的 b 会被后续纯函数原地更新。
export function createBattle({ save, stageId, reviewEntry = null, now, rng }) {
  const info = reviewEntry ? reviewInfo(reviewEntry) : findStage(stageId);
  if (!info) throw new Error(`没有这个关卡:${stageId}`);
  const { stage, region } = info;
  const isBoss = !!stage.boss && !reviewEntry;
  // 每关先定题量,再由题量反推怪物血量:等级、武器变强后题量不会缩水
  const target = E.stageTarget(save, isBoss);
  const bossHp = E.monsterHp(save, { boss: true, count: 1, target, now });
  const normalHp = E.monsterHp(save, { boss: false, count: (stage.monsters || []).length || 1, target, now });
  const monsters = reviewEntry
    ? [{ id: `review:${reviewEntry.key}`, name: '逃跑的怪', hp: 1, max: 1, boss: false, fled: false }]
    : isBoss
      ? [{ id: `boss:${stage.id}`, name: stage.boss, hp: bossHp, max: bossHp, boss: true, fled: false }]
      : stage.monsters.map((n, i) => ({ id: `${stage.id}:${i}`, name: n, hp: normalHp, max: normalHp, boss: false, fled: false }));

  // Boss 的两个弱点:本关知识点里掌握度最低的两个
  const weakAll = isBoss
    ? [...new Set(stage.kps)]
        .map((k) => ({ k, sc: E.getMastery(save, k).score }))
        .sort((a, b) => a.sc - b.sc)
        .slice(0, 2)
        .map((x) => x.k)
    : [];

  const b = {
    stage,
    region,
    isBoss,
    review: reviewEntry || null,
    rng,
    plan: reviewEntry ? [{ source: 'wrong', kp: reviewEntry.kp, wrongKey: reviewEntry.key }] : E.buildPlan(save, stage, rng, now, target),
    target,
    // 难度阶梯:越靠后的关卡起点越高;同一关失败过就先降一档,免得孩子一直卡在太难的题上
    ladder: reviewEntry ? null : E.ladderDifficulty(save, stage),
    idx: 0,
    monsters,
    mIdx: 0,
    hearts: reviewEntry ? E.BASE_HEARTS : E.heartsFor(target),
    maxHearts: reviewEntry ? E.BASE_HEARTS : E.heartsFor(target),
    shield: save.profile.classId === 'shield' ? 1 : 0,
    insp: 0,
    combo: 0,
    maxCombo: 0,
    streakRight: 0,
    streakWrong: 0,
    fastStreak: 0,
    offset: startOffset(save, stage, reviewEntry),
    used: new Set(),
    asked: 0,
    firstTry: 0,
    correctCount: 0,
    assistCount: 0,
    wrongCount: 0,
    firstWrongs: 0,
    heartsLost: 0,
    damageDealt: 0,
    damageTaken: 0,
    helpLeft: 2,
    usedHelp: false,
    gold: 0,
    exp: 0,
    levelUps: 0,
    before: {},
    fled: [],
    weakAll,
    weak: weakAll.slice(0, 1),
    bossPhase: 1,
    guessDone: false,
    voiceFails: 0,
    classSkillOn: null,
    reviewOutcome: null,
    q: null,
    attempt: 1,
    helped: false,
    eliminated: false,
    locked: false,
    viaVoice: false,
    qStart: now,
    guess: null,
    idleTimer: null,
    lastEvents: [],
  };
  for (const k of new Set(reviewEntry ? [reviewEntry.kp] : stage.kps)) b.before[k] = E.getMastery(save, k).score;
  return b;
}

function reviewInfo(entry) {
  return {
    region: { id: 'review', name: '逃跑名册', color: '#8a8270' },
    stage: { id: 'review', name: '老对手回来了', kps: [entry.kp], monsters: ['逃跑的怪'] },
  };
}

// 开局难度偏移:这一关上次没打过,先降一星起步;连续失败两次以上再降一星
function startOffset(save, stage, reviewEntry) {
  if (reviewEntry) return 0;
  const rec = save.stages && save.stages[stage.id];
  const fails = (rec && rec.fails) || 0;
  if (fails >= 2) return -2;
  if (fails >= 1) return -1;
  return 0;
}

// 当前作答算“第一次”还是“提示后”:用过请教/排除,或已经答错过一次
export function attemptNoFor(b) {
  return b.attempt > 1 || b.helped ? Math.max(2, b.attempt) : 1;
}

// 从计划里取下一题,并把本题运行状态重置
export function nextQuestion(b, save, rng, now) {
  if (!b.monsters.some((m) => m.hp > 0 && !m.fled)) return null;
  if (b.idx >= b.plan.length) {
    // 计划答完还没打完(例如 Boss 血厚或前面多只怪逃跑):继续补本关新内容
    for (let i = 0; i < 4; i++) b.plan.push({ source: 'new', kp: b.stage.kps[i % b.stage.kps.length] });
  }
  const slot = b.plan[b.idx++];
  let q;
  let source = slot.source;
  if (slot.source === 'wrong' && save.wrongBook[slot.wrongKey]) {
    q = E.variantFor(save, save.wrongBook[slot.wrongKey], rng, now);
    q.wrongKey = slot.wrongKey;
  } else {
    const kp = slot.kp || b.stage.kps[0];
    const diff = E.targetDifficulty(E.getMastery(save, kp).score, b.offset, b.ladder);
    q = E.pickQuestion(save, kp, diff, b.used, rng, now);
    // 这一关该知识点的题出完了:换一个同学科还有新题的知识点,绝不把同一道题再出一遍
    if (!b.review && (b.used.has(q.id) || b.used.has(q.stem))) {
      const alt = E.freshKpFor(save, b.stage, b.used, rng);
      if (alt) {
        q = E.pickQuestion(save, alt, E.targetDifficulty(E.getMastery(save, alt).score, b.offset, b.ladder), b.used, rng, now);
        source = b.stage.kps.includes(alt) ? 'new' : 'review';
      }
    }
  }
  // 兜底:普通关卡的题目必须属于本关学科,绝不把语文或数学题混进英语关
  if (!b.review) {
    const subjects = subjectsOfStage(b.stage);
    if (subjects.size && !subjects.has(subjectOfKp(q.kp))) {
      const kp = b.stage.kps[0];
      q = E.pickQuestion(save, kp, E.targetDifficulty(E.getMastery(save, kp).score, b.offset, b.ladder), b.used, rng, now);
      source = 'new';
    }
  }
  if (!(q.kp in b.before)) b.before[q.kp] = E.getMastery(save, q.kp).score;
  b.used.add(q.id);
  b.used.add(q.stem);
  Object.assign(b, {
    q,
    source,
    attempt: 1,
    helped: false,
    eliminated: false,
    locked: false,
    viaVoice: false,
    qStart: now,
    guess: null,
    lastEvents: [],
  });
  b.asked += 1;
  return q;
}

// 连点三题都在 1 秒内完成算乱点:这一下不作数,退回重答(不扣血、不给奖励)
export function registerFastAnswer(b, now) {
  const quick = now - b.qStart < RAPID_WINDOW_MS;
  b.fastStreak = quick ? b.fastStreak + 1 : 0;
  return b.fastStreak >= RAPID_TRIGGER;
}

// 伤害预览/计算:职业倍率 × 难度 × 连击 × 弱点 × 武器学科共鸣 × 职业专精 × Boss 三阶段护甲
export function damageFor(save, b, q, attemptNo) {
  const chase = b.classSkillOn === 'chase';
  const insight = b.classSkillOn === 'insight';
  const combo = b.combo + (chase ? 2 : 0);
  let dmg = E.calcDamage(save, { attemptNo, difficulty: q.difficulty, combo });
  const cid = save.profile.classId;
  const regId = b.region ? b.region.id : '';
  if (cid === 'mage' && q.difficulty >= 4) dmg = Math.round(dmg * 1.25);
  if (cid === 'bard' && (regId === 'chn' || regId === 'eng' || regId === 'poem')) dmg = Math.round(dmg * 1.2);
  if (insight) dmg = Math.round(dmg * 1.2);
  const affinity = E.weaponAffinityMatch(save, regId);
  if (affinity) dmg = Math.round(dmg * 1.15);
  const weakHit = !!b.weak.includes(q.kp);
  if (weakHit) dmg *= 2;
  const armored = !!(b.isBoss && b.bossPhase >= 3 && attemptNo > 1);
  if (armored) dmg = Math.round(dmg * 0.5);
  return { dmg: Math.max(1, dmg), weakHit, armored, chase, insight, affinity, combo };
}

function addEvent(events, name) {
  events.push(name);
}

// 答对:结算伤害、连击、职业被动、掌握度、金币经验、错题回访、Boss 阶段切换
// 返回事件名数组,界面据此播放动画和台词
export function resolveCorrect(b, save, { viaVoice = false, counts = true, now } = {}) {
  const q = b.q;
  const s = save;
  const t = now;
  const events = [];
  E.ensureDaily(s, t);
  b.locked = true;
  const attemptNo = attemptNoFor(b);
  const repeat = !!(s.answered[q.id] && t - s.answered[q.id] < 24 * HOUR);
  const hits = damageFor(s, b, q, attemptNo);
  const m = b.monsters[b.mIdx];
  const beforeHp = m.hp;
  m.hp = b.review ? 0 : Math.max(0, m.hp - hits.dmg);
  const dealt = Math.min(beforeHp, hits.dmg);
  b.damageDealt += Math.max(0, dealt);

  // 连击与职业被动:伤害按出招前的连击层数(追光斩会把层数算进去)
  b.streakRight += 1;
  b.streakWrong = 0;
  if (attemptNo === 1) {
    b.combo += 1;
    b.firstTry += 1;
  }
  if (hits.chase) {
    b.combo += 2;
    b.classSkillOn = null;
    addEvent(events, 'chase');
  }
  if (hits.insight) {
    b.classSkillOn = null;
    addEvent(events, 'insight');
  }
  if (hits.affinity) addEvent(events, 'weapon_affinity');
  if (attemptNo > 1) b.assistCount += 1;
  b.correctCount += 1;
  b.maxCombo = Math.max(b.maxCombo, b.combo);
  if (attemptNo === 1) b.offset = E.nextOffset(b.offset, b);
  const mageBonus = s.profile.classId === 'mage' && b.combo > 0 && b.combo % 3 === 0 ? 10 : 0;
  b.insp = Math.min(100, b.insp + 20 + (b.combo > 0 && b.combo % 5 === 0 ? 10 : 0) + mageBonus);
  if (s.profile.classId === 'shield' && b.combo > 0 && b.combo % 5 === 0 && b.shield < 2) {
    b.shield += 1;
    addEvent(events, 'shield_gain');
  }

  // 掌握度与奖励(每道答对的题都有金币与经验反馈;24 小时内重复练习也保底发 1 金币巩固奖励;家园装饰带来轻度学习经验加成)
  let earnedGold = 0;
  let earnedExp = 0;
  if (counts) {
    E.applyMastery(s, q.kp, { correct: true, attemptNo, difficulty: q.difficulty }, t);
    const baseGold = repeat ? 1 : E.goldForAnswer({ attemptNo, difficulty: q.difficulty });
    earnedGold = E.addGold(s, baseGold, repeat ? '复习巩固答对' : '答对题目', t);
    const baseExp = E.expForAnswer({ attemptNo, difficulty: q.difficulty });
    const expMult = E.homeExpMultiplier(s, b.region ? b.region.id : 'all');
    earnedExp = repeat ? Math.max(2, Math.round(baseExp * 0.5 * expMult)) : Math.round(baseExp * expMult);
    b.gold += earnedGold;
    b.exp += earnedExp;
    const ups = E.addExp(s, earnedExp);
    if (ups) {
      b.levelUps += ups;
      addEvent(events, 'level_up');
    }
    s.answered[q.id] = t;
    s.daily.correct += 1;
    s.daily.maxCombo = Math.max(s.daily.maxCombo, b.combo);
    if (viaVoice) s.daily.voiceAnswers += 1;
    addEvent(events, 'reward');
  }

  // 错题回访:到期答对推进一步,连续两次答对永久赶走;没到期只算练习
  if (q.wrongKey) {
    const entry = s.wrongBook[q.wrongKey];
    const due = entry && E.isWrongDue(entry, s, t);
    if (due) {
      const r = E.reviewWrong(s, q.wrongKey, true, t);
      if (r === 'defeated') {
        s.daily.defeated += 1;
        b.gold += E.addGold(s, 3, '永久击败一只逃跑的怪', t);
        if (s.profile.classId === 'medic' && b.hearts < b.maxHearts) {
          b.hearts = Math.min(b.maxHearts, b.hearts + 1);
          addEvent(events, 'heal');
        }
        if (b.review) b.reviewOutcome = 'defeated';
        addEvent(events, 'review_defeated');
      } else {
        if (b.review) b.reviewOutcome = 'progress';
        addEvent(events, 'review_progress');
      }
    } else {
      if (b.review) b.reviewOutcome = 'practice';
      addEvent(events, 'review_early');
    }
  }

  // Boss 跨过血量线时进入下一阶段
  if (m.boss && m.hp > 0) {
    const phase = bossPhaseFor(m.hp, m.max);
    while (b.bossPhase < phase) {
      b.bossPhase += 1;
      b.weak = b.weakAll.slice(0, b.bossPhase >= 2 ? 2 : 1);
      addEvent(events, `boss_phase_${b.bossPhase}`);
      // 关卡变长后,一关里能掉的心的次数也变多:每跨过一个阶段回 1 颗心,让坚持的孩子打得完
      if (b.hearts < b.maxHearts) {
        b.hearts += 1;
        addEvent(events, 'heal');
      }
    }
  }
  if (m.hp <= 0) {
    addEvent(events, 'monster_defeated');
    // 击倒一只怪回 1 颗心(回访关只有一只 1 血怪,不加)
    if (!b.review && !m.boss && b.hearts < b.maxHearts) {
      b.hearts += 1;
      addEvent(events, 'heal');
    }
  }

  if (hits.weakHit) addEvent(events, 'weak_hit');
  if (hits.armored) addEvent(events, 'armored');
  b.lastHit = { ...hits, attemptNo, dealt, gold: earnedGold, exp: earnedExp, given: undefined };
  b.lastEvents = events;
  return events;
}

// 第一次答错:不扣血、不记错题本,进入提示追问;连击/连错与难度即时调整
export function resolveFirstWrong(b, save) {
  if (b.attempt !== 1) return [];
  const events = [];
  b.attempt = 2;
  b.firstWrongs += 1;
  b.streakWrong += 1;
  b.streakRight = 0;
  b.combo = save.profile.classId === 'bard' ? b.combo : save.profile.classId === 'sword' ? Math.floor(b.combo / 2) : 0;
  b.offset = E.nextOffset(b.offset, b);
  b.lastEvents = events;
  return events;
}

// 第二次答错:护盾/坚守/掉血 → 记入错题本或回访重置 → 非 Boss 怪物逃跑
export function resolveSecondWrong(b, save, { given = null, now } = {}) {
  const q = b.q;
  const s = save;
  const t = now;
  const events = [];
  E.ensureDaily(s, t);
  b.locked = true;
  b.streakWrong += 1;
  b.streakRight = 0;
  b.combo = s.profile.classId === 'sword' ? Math.floor(b.combo / 2) : 0;
  b.offset = E.nextOffset(b.offset, b);
  b.wrongCount += 1;

  let block = 'hurt';
  if (b.classSkillOn === 'guard') {
    b.classSkillOn = null;
    block = 'guard';
    addEvent(events, 'guarded');
  } else if (b.shield > 0) {
    b.shield -= 1;
    block = 'shield';
    addEvent(events, 'blocked');
  } else {
    b.hearts = Math.max(0, b.hearts - 1);
    b.heartsLost += 1;
    b.damageTaken += 1;
    addEvent(events, 'hurt');
  }

  const mis = E.misconceptionFor(q, given);
  E.applyMastery(s, q.kp, { correct: false, attemptNo: 2, difficulty: q.difficulty }, t);
  const m = b.monsters[b.mIdx];

  if (q.wrongKey) {
    const entry = s.wrongBook[q.wrongKey];
    const due = entry && E.isWrongDue(entry, s, t);
    if (due) {
      E.reviewWrong(s, q.wrongKey, false, t);
      addEvent(events, 'review_reset');
    } else {
      addEvent(events, 'review_early');
    }
    if (b.review) b.reviewOutcome = 'failed';
  } else {
    E.addWrong(s, q, mis, t);
    addEvent(events, 'recorded');
  }

  if (m.boss) {
    addEvent(events, 'boss_counter');
  } else {
    m.fled = true;
    if (!b.review) b.fled.push({ name: m.name, stem: q.stem, kp: q.kp });
    addEvent(events, 'fled');
  }

  b.lastOutcome = battleOutcome(b);
  b.lastEvents = events;
  return { events, block, mis, monster: m };
}

// 胜负判定:
// - 生命归零:失败
// - 普通关所有怪物都离开:至少打败过一只才算通关;全靠逃跑不算通关
// - Boss 血量归零才算通关
// - 回访关:永久赶走/推进一步/练习完成算完成;再次答错两次算失败
export function battleOutcome(b) {
  if (b.hearts <= 0) return 'lost';
  const remaining = b.monsters.some((m) => m.hp > 0 && !m.fled);
  if (remaining) return 'ongoing';
  if (b.review) return b.reviewOutcome === 'failed' ? 'lost' : 'won';
  return b.monsters.some((m) => m.hp <= 0) ? 'won' : 'lost_all_fled';
}

// 当前怪物离场后切到下一只仍存活的怪
export function advanceMonster(b) {
  const next = b.monsters.findIndex((m) => m.hp > 0 && !m.fled);
  if (next >= 0) b.mIdx = next;
  return next;
}

export function activeMonster(b) {
  return b.monsters[b.mIdx];
}

// 答题统计,用于结算页和测试
export function battleStats(b) {
  const answered = Math.max(0, b.asked);
  const rate = answered ? b.firstTry / answered : 0;
  const accuracy = b.correctCount + b.wrongCount ? b.correctCount / (b.correctCount + b.wrongCount) : 0;
  return {
    asked: b.asked,
    firstTry: b.firstTry,
    firstTryRate: rate,
    accuracy,
    maxCombo: b.maxCombo,
    damageDealt: b.damageDealt,
    damageTaken: b.damageTaken,
    heartsLost: b.heartsLost,
    defeated: b.monsters.filter((m) => m.hp <= 0).length,
    fled: b.monsters.filter((m) => m.fled).length,
  };
}

// 结算描述文案(结算页与测试用)
export function resultReason(b, outcome, { retreated = false, timedOut = false } = {}) {
  if (b.review) {
    if (retreated) return 'retreat';
    if (outcome === 'won') return `review_${b.reviewOutcome || 'practice'}`;
    return b.hearts <= 0 && b.reviewOutcome !== 'failed' ? 'review_hearts' : 'review_failed';
  }
  if (outcome === 'lost_all_fled') return 'all_fled';
  if (b.hearts <= 0) return 'hearts';
  if (outcome === 'won') return timedOut ? 'clear_time' : 'clear';
  return retreated ? 'retreat' : timedOut ? 'time' : 'retreat';
}

export function reviewOutcomeLabel(outcome) {
  return (
    {
      defeated: '永久赶走',
      progress: '打退一步',
      practice: '练习完成',
      failed: '又溜走了',
    }[outcome] || '回访结束'
  );
}

export { kpName };
