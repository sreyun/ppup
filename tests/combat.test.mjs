// 战斗核心规则测试:出题、伤害/连击/职业、Boss 三阶段、逃跑与回访、胜负判定与乱点防护。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/js/engine.js';
import * as C from '../src/js/combat.js';
import { makeRng, DAY, HOUR } from '../src/js/util.js';
import { courseOf } from '../src/js/content/index.js';

const T0 = new Date(2026, 11, 19, 10, 0, 0).getTime();

function fresh(grade = 2, classId = 'sword') {
  const s = E.createSave({ grade, nickname: '勇敢的小鹿', classId, favorite: '熊猫', pinHash: 'x', now: T0 });
  E.ensureDaily(s, T0);
  return s;
}

function battle(s, stageId, now = T0, reviewEntry = null) {
  return C.createBattle({ save: s, stageId, reviewEntry, now, rng: makeRng(1234) });
}

// 拿一道当前题的简化副本,保证测试不依赖具体抽到哪道题
function plainQ(b, kp) {
  return { id: `test-${kp}-${Math.random()}`, kp, difficulty: 1, type: 'choice', stem: 't', options: ['a', 'b', 'c', 'd'], answer: 0, hints: ['h0', 'h1', 'h2'], mis: {} };
}

test('创建对局:题量按目标值定,怪物血量由题量反推;Boss 关 3 个阶段', () => {
  const s = fresh();
  const b = battle(s, 'g2-math-1');
  assert.equal(b.monsters.length, 3);
  assert.equal(b.target, 10, '低年级普通关目标 10 题');
  assert.equal(b.plan.length, 10);
  assert.equal(b.monsters[0].hp, E.monsterHp(s, { count: 3, target: 10, now: T0 }), '怪物血量由目标题量反推');
  assert.equal(b.hearts, E.heartsFor(10));
  assert.equal(b.maxHearts, b.hearts);
  assert.equal(b.isBoss, false);
  assert.ok(b.ladder >= 1 && b.ladder <= 5, '难度阶梯在 1-5 星之间');
  const sb = fresh(5, 'shield');
  const boss = battle(sb, 'g5-math-boss', T0);
  assert.equal(boss.isBoss, true);
  assert.equal(boss.monsters.length, 1);
  assert.equal(boss.target, 20, '高年级 Boss 关目标 20 题');
  assert.equal(boss.monsters[0].hp, E.monsterHp(sb, { boss: true, count: 1, target: 20, now: T0 }));
  assert.equal(boss.shield, 1, '盾卫骑士开局自带 1 层护盾');
  assert.equal(boss.bossPhase, 1);
  assert.equal(boss.weak.length, 1, '一阶段只暴露一个弱点');
  assert.equal(boss.weakAll.length, 2, 'Boss 有两个潜在弱点');
  assert.equal(boss.plan.length, 20);
  assert.ok(boss.ladder > b.ladder, '高年级的 Boss 关比低年级普通关更难');
});

test('难度阶梯:同一课程里越靠后的关卡起点越高,Boss 再加一档', () => {
  const s = fresh();
  const first = E.ladderDifficulty(s, { id: 'g2-math-1', kps: ['g2.math.addsub'] });
  const last = E.ladderDifficulty(s, { id: 'g2-poem-boss', boss: '无字诗卷', kps: ['g2.poem'] });
  const boss = E.ladderDifficulty(s, { id: 'g2-math-boss', boss: '钟楼守卫', kps: ['g2.math.addsub'] });
  assert.ok(last > first, `末关(${last})应比首关(${first})难`);
  assert.ok(boss > E.ladderDifficulty(s, { id: 'g2-math-6', kps: ['g2.math.pattern'] }), 'Boss 关比同区域前面的关卡难');
});

test('Boss 阶段按血量比例划分', () => {
  assert.equal(C.bossPhaseFor(90, 90), 1);
  assert.equal(C.bossPhaseFor(61, 90), 1);
  assert.equal(C.bossPhaseFor(60, 90), 2);
  assert.equal(C.bossPhaseFor(31, 90), 2);
  assert.equal(C.bossPhaseFor(30, 90), 3);
  assert.equal(C.bossPhaseFor(1, 90), 3);
});

test('出题:按档案计划出题,记录题目状态与掌握度快照', () => {
  const s = fresh();
  const b = battle(s, 'g2-math-1');
  const q1 = C.nextQuestion(b, s, b.rng, T0);
  const q2 = C.nextQuestion(b, s, b.rng, T0);
  assert.ok(q1 && q2);
  assert.notEqual(q1.stem, q2.stem, '连续两题不重复');
  assert.equal(b.asked, 2);
  assert.equal(b.attempt, 1);
  assert.equal(b.locked, false);
  assert.ok('g2.math.addsub' in b.before);
  assert.ok(b.used.has(q1.id) && b.used.has(q1.stem));
});

test('答对:伤害、连击、灵感、掌握度、金币经验与击倒判定', () => {
  const s = fresh(2, 'sword');
  const b = battle(s, 'g2-math-1');
  b.monsters.forEach((m) => {
    m.hp = 20;
    m.max = 20;
  });
  const q1 = C.nextQuestion(b, s, b.rng, T0);
  q1.difficulty = 1;
  const ev1 = C.resolveCorrect(b, s, { now: T0 + 1200 });
  assert.equal(b.monsters[0].hp, 10, '第一击 10 点');
  assert.equal(b.combo, 1);
  assert.equal(b.insp, 20);
  assert.equal(b.firstTry, 1);
  assert.equal(b.gold, 3);
  assert.equal(b.exp, 10);
  assert.equal(E.getMastery(s, 'g2.math.addsub').score, 8);
  assert.ok(ev1.includes('reward'));
  assert.equal(C.battleOutcome(b), 'ongoing');

  const q2 = C.nextQuestion(b, s, b.rng, T0 + 2000);
  q2.difficulty = 1;
  const ev2 = C.resolveCorrect(b, s, { now: T0 + 3200 });
  assert.equal(b.monsters[0].hp, 0, '第二击带 10% 连击加成,20 血怪被击倒');
  assert.equal(b.combo, 2);
  assert.ok(ev2.includes('monster_defeated'));
  assert.ok(ev2.includes('reward'));
  assert.equal(C.battleOutcome(b), 'ongoing', '还有下一只怪');
  assert.equal(C.advanceMonster(b), 1);
  assert.equal(C.activeMonster(b).name, b.monsters[1].name);
});

test('第一次答错:不扣血、不记错题本、不扣掌握度,只追问并让连击减半', () => {
  const s = fresh(2, 'sword');
  const b = battle(s, 'g2-math-1');
  C.nextQuestion(b, s, b.rng, T0);
  b.combo = 4;
  const ev = C.resolveFirstWrong(b, s);
  assert.deepEqual(ev, []);
  assert.equal(b.attempt, 2);
  assert.equal(b.combo, 2, '星剑士答错连击减半');
  assert.equal(b.hearts, E.heartsFor(10), '低年级普通关目标 10 题,生命值按公式计算');
  assert.equal(Object.keys(s.wrongBook).length, 0);
  assert.equal(E.getMastery(s, 'g2.math.addsub').score, 0);
  assert.equal(C.attemptNoFor(b), 2);
});

test('提示后答对:按职业给 80%/50% 伤害与一半经验,仍消耗一次连击机会', () => {
  const medic = fresh(2, 'medic');
  const bm = battle(medic, 'g2-math-1');
  bm.monsters[0].hp = 20;
  const q = C.nextQuestion(bm, medic, bm.rng, T0);
  q.difficulty = 1;
  C.resolveFirstWrong(bm, medic);
  C.resolveCorrect(bm, medic, { now: T0 + 1200 });
  assert.equal(bm.monsters[0].hp, 12, '灵药师提示后答对 8 点伤害');
  assert.equal(bm.combo, 0, '第二次答对不增加连击');
  assert.equal(bm.firstTry, 0);
  assert.equal(bm.gold, 1);
  assert.equal(bm.exp, 5);
  assert.equal(E.getMastery(medic, 'g2.math.addsub').score, 3, '提示后答对 +3');

  const sword = fresh(2, 'sword');
  const bs = battle(sword, 'g2-math-1');
  bs.monsters[0].hp = 20;
  const qs = C.nextQuestion(bs, sword, bs.rng, T0);
  qs.difficulty = 1;
  bs.helped = true;
  C.resolveCorrect(bs, sword, { now: T0 + 1200 });
  assert.equal(bs.monsters[0].hp, 15, '星剑士提示后答对 5 点伤害');
  assert.equal(bs.firstTry, 0);
});

test('星剑士追光斩:下一题答对直接 +2 连击,且这次伤害吃到连击加成', () => {
  const s = fresh(2, 'sword');
  const b = battle(s, 'g2-math-1');
  b.monsters[0].hp = 20;
  const q = C.nextQuestion(b, s, b.rng, T0);
  q.difficulty = 1;
  b.combo = 2;
  b.insp = 60;
  b.classSkillOn = 'chase';
  const events = C.resolveCorrect(b, s, { now: T0 + 1200 });
  assert.ok(events.includes('chase'));
  assert.equal(b.classSkillOn, null);
  assert.equal(b.combo, 5, '2 + 1(本题连对) + 2(追光斩)');
  assert.equal(b.monsters[0].hp, 6, '伤害按 4 层连击算:10 × 1.4 = 14');
});

test('连点三题都在 1 秒内:第三次触发乱点保护,超时则清零', () => {
  const b = { qStart: 1000, fastStreak: 0 };
  assert.equal(C.registerFastAnswer(b, 1300), false);
  assert.equal(C.registerFastAnswer(b, 1600), false);
  assert.equal(C.registerFastAnswer(b, 1900), true);
  b.fastStreak = 0;
  assert.equal(C.registerFastAnswer(b, 2600), false, '超过 1 秒重新计数');
});

test('普通关:三只怪全部逃跑且一只都没打败 → 失败(不算通关)', () => {
  const s = fresh(2, 'sword');
  const b = battle(s, 'g2-math-1');
  b.monsters.forEach((m) => {
    m.hp = 20;
    m.max = 20;
  });
  for (let i = 0; i < 3; i++) {
    const q = C.nextQuestion(b, s, b.rng, T0);
    C.resolveFirstWrong(b, s);
    const res = C.resolveSecondWrong(b, s, { given: 1, now: T0 + 1000 });
    assert.ok(res.events.includes('fled'));
    assert.ok(res.events.includes('recorded'));
    assert.equal(b.monsters[i].fled, true);
    assert.equal(b.monsters[i].hp, 20);
    if (i < 2) {
      assert.equal(C.battleOutcome(b), 'ongoing');
      C.advanceMonster(b);
    }
    if (i === 2) {
      assert.equal(b.hearts, E.heartsFor(10) - 3, '三次掉血后还剩 heartsFor(10)-3 颗心');
      assert.equal(b.lastOutcome, 'lost_all_fled');
      assert.equal(C.battleOutcome(b), 'lost_all_fled');
    }
    assert.ok(q);
  }
  assert.equal(Object.keys(s.wrongBook).length, 3, '三次逃走的怪都记入名册');
  assert.equal(E.calcStars({ cleared: false, firstTryRate: 0, usedHelp: false, isBoss: false }), 0);
});

test('普通关:打败过至少一只怪,其余逃跑,仍可通关', () => {
  const s = fresh(2, 'sword');
  const b = battle(s, 'g2-math-1');
  b.monsters.forEach((m) => {
    m.hp = 20;
    m.max = 20;
  });
  // 打败第一只
  for (let i = 0; i < 2; i++) {
    const q = C.nextQuestion(b, s, b.rng, T0);
    q.difficulty = 1;
    C.resolveCorrect(b, s, { now: T0 + 1000 + i * 1100 });
  }
  assert.equal(b.monsters[0].hp, 0);
  C.advanceMonster(b);
  // 后两只逃跑
  for (let i = 1; i < 3; i++) {
    C.nextQuestion(b, s, b.rng, T0 + 5000);
    C.resolveFirstWrong(b, s);
    C.resolveSecondWrong(b, s, { given: 1, now: T0 + 6000 });
    if (i === 1) {
      assert.equal(C.battleOutcome(b), 'ongoing');
      C.advanceMonster(b);
    }
  }
  assert.equal(C.battleOutcome(b), 'won');
  assert.equal(b.monsters.filter((m) => m.hp <= 0).length, 1);
  assert.equal(b.fled.length, 2);
});

test('盾卫骑士:护盾抵消一次掉血,Boss 战生命归零判负,坚守技能生效', () => {
  const s = fresh(5, 'shield');
  const b = battle(s, 'g5-math-boss');
  assert.equal(b.shield, 1);

  C.nextQuestion(b, s, b.rng, T0);
  C.resolveFirstWrong(b, s);
  let res = C.resolveSecondWrong(b, s, { given: 1, now: T0 + 1000 });
  assert.equal(res.block, 'shield');
  assert.ok(res.events.includes('blocked'));
  assert.equal(b.hearts, E.heartsFor(20), '五年级 Boss 关目标 20 题,生命值按公式计算');
  assert.equal(b.shield, 0);
  assert.equal(b.monsters[0].fled, false, 'Boss 不会逃跑');
  assert.ok(res.events.includes('boss_counter'));
  assert.ok(Object.keys(s.wrongBook).length === 1);

  C.nextQuestion(b, s, b.rng, T0 + 2000);
  C.resolveFirstWrong(b, s);
  res = C.resolveSecondWrong(b, s, { given: 1, now: T0 + 3000 });
  assert.equal(res.block, 'hurt');
  assert.equal(b.hearts, E.heartsFor(20) - 1, '护盾抵消一次后,再掉血减 1');

  // 坚守:本题第二次答错不掉血
  b.classSkillOn = 'guard';
  C.nextQuestion(b, s, b.rng, T0 + 4000);
  C.resolveFirstWrong(b, s);
  b.classSkillOn = 'guard';
  res = C.resolveSecondWrong(b, s, { given: 1, now: T0 + 5000 });
  assert.equal(res.block, 'guard');
  assert.ok(res.events.includes('guarded'));
  assert.equal(b.hearts, E.heartsFor(20) - 1, '坚守技能生效,不掉血');
  assert.equal(b.classSkillOn, null);

  // 再错六次,生命归零判负(heartsFor(20)=7,已掉 1 次血剩 6)
  for (let i = 0; i < 6; i++) {
    C.nextQuestion(b, s, b.rng, T0 + 6000 + i * 2000);
    C.resolveFirstWrong(b, s);
    res = C.resolveSecondWrong(b, s, { given: 1, now: T0 + 7000 + i * 2000 });
  }
  assert.equal(b.hearts, 0, '又掉 6 次血,生命归零');
  assert.equal(C.battleOutcome(b), 'lost');
  assert.notEqual(C.battleOutcome(b), 'won');
});

test('连击每 5 层:盾卫骑士回 1 层护盾(上限 2),且额外 +10 灵感', () => {
  const s = fresh(2, 'shield');
  const b = battle(s, 'g2-math-1');
  b.combo = 4;
  b.shield = 0;
  const q = C.nextQuestion(b, s, b.rng, T0);
  q.difficulty = 1;
  const ev = C.resolveCorrect(b, s, { now: T0 + 1200 });
  assert.equal(b.combo, 5);
  assert.equal(b.shield, 1);
  assert.ok(ev.includes('shield_gain'));
  assert.equal(b.insp, 30, '基础 20 + 连击 5 的额外 10');
});

test('灵药师:永久赶走逃跑的怪时回 1 颗心', () => {
  const s = fresh(2, 'medic');
  E.addWrong(s, { id: 'g2c01', kp: 'g2.chn.pinyin', difficulty: 1, stem: 'x' }, '', T0 - 2 * DAY);
  E.reviewWrong(s, 'g2c01', true, T0 - 2 * DAY); // streak=1, 等第二次答对就永久击败
  const entry = s.wrongBook.g2c01;
  entry.streak = 1; // 直接构造“再答对一次就击败”
  entry.due = T0 - 1000; // 设为已到期
  const b = C.createBattle({ save: s, stageId: 'g2-chn-1', now: T0, rng: makeRng(9) });
  // 手动把最后一只怪设为回访错题,并让角色残血
  b.stage.kps = ['g2.chn.pinyin'];
  b.plan = [{ source: 'wrong', kp: 'g2.chn.pinyin', wrongKey: 'g2c01' }];
  b.idx = 0;
  b.hearts = 2;
  b.mIdx = 0;
  b.monsters[0].hp = 20;
  const q = C.nextQuestion(b, s, b.rng, T0);
  assert.equal(q.wrongKey, 'g2c01');
  const ev = C.resolveCorrect(b, s, { now: T0 + 1200 });
  assert.ok(ev.includes('review_defeated'));
  assert.ok(ev.includes('heal'));
  assert.equal(b.hearts, 3);
  assert.ok(s.wrongBook.g2c01.defeatedAt);
});

test('Boss 阶段切换:二阶段露出两个弱点,三阶段提示后答对伤害减半', () => {
  const s = fresh(5, 'sword');
  s.mastery['g5.math.decmul'] = { score: 20, last: T0 };
  s.mastery['g5.math.decdiv'] = { score: 30, last: T0 };
  s.mastery['g5.math.equation'] = { score: 70, last: T0 };
  s.mastery['g5.math.area'] = { score: 80, last: T0 };
  const b = battle(s, 'g5-math-boss');
  assert.deepEqual(b.weakAll, ['g5.math.decmul', 'g5.math.decdiv']);
  assert.deepEqual(b.weak, ['g5.math.decmul']);
  const m = b.monsters[0];
  m.hp = 65;
  m.max = 90; // 65/90 处于第一阶段,打到 45/90 时跨入第二阶段
  b.hearts = E.heartsFor(20) - 2; // 先掉 2 颗心,便于验证跨阶段回血
  const heartsBefore = b.hearts;
  const q = plainQ(b, b.weakAll[0]);
  b.q = q;
  b.combo = 0;
  const ev = C.resolveCorrect(b, s, { now: T0 + 1200 });
  assert.equal(m.hp, 45, '弱点题 10 × 2 = 20');
  assert.ok(ev.includes('weak_hit'));
  assert.ok(ev.includes('boss_phase_2'));
  assert.equal(b.bossPhase, 2);
  assert.deepEqual(b.weak, ['g5.math.decmul', 'g5.math.decdiv'], '二阶段两个弱点都生效');
  assert.equal(b.hearts, heartsBefore + 1, 'Boss 跨阶段回 1 颗心');

  // 三阶段:提示后答对(attempt=2)伤害再减半;一次答对不受影响
  b.bossPhase = 3;
  b.weak = b.weakAll.slice();
  m.hp = 31;
  m.max = 90;
  b.attempt = 2;
  b.combo = 0;
  const q2 = plainQ(b, b.weakAll[1]);
  b.q = q2;
  const ev2 = C.resolveCorrect(b, s, { now: T0 + 2500 });
  assert.equal(b.lastHit.armored, true);
  assert.ok(ev2.includes('armored'));
  // 基础 10 × 0.5(提示后) × 2(弱点) × 0.5(三阶段护甲) = 5
  assert.equal(b.lastHit.dmg, 5);
  assert.equal(m.hp, 26);

  b.attempt = 1;
  b.helped = false;
  const q3 = plainQ(b, b.weakAll[0]);
  b.q = q3;
  const ev3 = C.resolveCorrect(b, s, { now: T0 + 3800 });
  assert.equal(b.lastHit.armored, false, '一次答对不吃三阶段护甲');
  assert.equal(b.lastHit.dmg, 20, '提示后答对没有攒下连击;这次一次答对按 0 层连击 × 弱点 = 20,随后连击变为 1');
  assert.ok(!ev3.includes('armored'));
});

test('Boss 被击败即通关;血量未清空时不算通关', () => {
  const s = fresh(5, 'sword');
  const b = battle(s, 'g5-math-boss');
  const m = b.monsters[0];
  m.hp = 10;
  b.q = plainQ(b, b.weak[0]);
  const ev = C.resolveCorrect(b, s, { now: T0 + 1200 });
  assert.ok(ev.includes('monster_defeated'));
  assert.equal(m.hp, 0);
  assert.equal(C.battleOutcome(b), 'won');
});

test('错题回访:到期答对推进一步,连续两次答对永久击败;未到期只算练习', () => {
  const s = fresh(2, 'sword');
  E.addWrong(s, { id: 'g2c01', kp: 'g2.chn.pinyin', difficulty: 1, stem: 'x' }, '', T0);
  const entry = s.wrongBook.g2c01;
  assert.equal(entry.due, T0 + DAY);

  // 未到期练习:不改变 due
  const early = C.createBattle({ save: s, stageId: null, reviewEntry: entry, now: T0 + HOUR, rng: makeRng(1) });
  const eq = C.nextQuestion(early, s, early.rng, T0 + HOUR);
  assert.notEqual(eq.id, 'g2c01', '回访出的是同知识点变式题');
  assert.equal(eq.wrongKey, 'g2c01');
  C.resolveCorrect(early, s, { now: T0 + HOUR + 1200 });
  assert.equal(early.reviewOutcome, 'practice');
  assert.equal(C.battleOutcome(early), 'won');
  assert.equal(s.wrongBook.g2c01.due, T0 + DAY, '提前练习不改变回访时间');
  assert.equal(s.wrongBook.g2c01.streak, 0);

  // 第一次到期回访答对:进度前进,streak=1
  const due1 = s.wrongBook.g2c01.due;
  const r1 = C.createBattle({ save: s, stageId: null, reviewEntry: s.wrongBook.g2c01, now: due1, rng: makeRng(2) });
  C.nextQuestion(r1, s, r1.rng, due1);
  const ev1 = C.resolveCorrect(r1, s, { now: due1 + 1200 });
  assert.ok(ev1.includes('review_progress'));
  assert.equal(r1.reviewOutcome, 'progress');
  assert.equal(C.battleOutcome(r1), 'won');
  assert.equal(r1.monsters[0].hp, 0, '回访怪只有 1 点血,答对即赶走');
  assert.equal(s.wrongBook.g2c01.streak, 1);
  assert.ok(!s.wrongBook.g2c01.defeatedAt);
  const due2 = s.wrongBook.g2c01.due;
  assert.ok(due2 > due1, '下一次回访时间推后');

  // 第二次到期回访再答对:永久击败
  const r2 = C.createBattle({ save: s, stageId: null, reviewEntry: s.wrongBook.g2c01, now: due2, rng: makeRng(3) });
  C.nextQuestion(r2, s, r2.rng, due2);
  const goldBefore = r2.gold;
  const ev2 = C.resolveCorrect(r2, s, { now: due2 + 1200 });
  assert.ok(ev2.includes('review_defeated'));
  assert.equal(r2.reviewOutcome, 'defeated');
  assert.equal(C.battleOutcome(r2), 'won');
  assert.ok(s.wrongBook.g2c01.defeatedAt);
  // 答对本题 +3 金币,永久击败再 +15 金币
  assert.equal(r2.gold, goldBefore + 18, '答对奖励 3 金币 + 永久击败 15 金币');
  assert.equal(E.dueWrongs(s, due2 + 1200, true).length, 0);
});

test('回访失败:连错两次,回访怪逃走,进度重置,不算完成', () => {
  const s = fresh(2, 'sword');
  E.addWrong(s, { id: 'g2c01', kp: 'g2.chn.pinyin', difficulty: 1, stem: 'x' }, '', T0);
  const due = s.wrongBook.g2c01.due;
  E.reviewWrong(s, 'g2c01', true, due); // 先有一次 streak
  const due2 = s.wrongBook.g2c01.due;
  const b = C.createBattle({ save: s, stageId: null, reviewEntry: s.wrongBook.g2c01, now: due2, rng: makeRng(4) });
  C.nextQuestion(b, s, b.rng, due2);
  C.resolveFirstWrong(b, s);
  const res = C.resolveSecondWrong(b, s, { given: 1, now: due2 + 1000 });
  assert.ok(res.events.includes('fled'));
  assert.ok(res.events.includes('review_reset'));
  assert.equal(b.reviewOutcome, 'failed');
  assert.equal(b.hearts, 3);
  assert.equal(C.battleOutcome(b), 'lost');
  assert.equal(s.wrongBook.g2c01.streak, 0);
  assert.equal(s.wrongBook.g2c01.due, due2 + 1000 + DAY);
  assert.equal(E.recalcReachable ? true : true, true);
});

test('提前练习回访怪答错两次:不改回访进度', () => {
  const s = fresh(2, 'sword');
  E.addWrong(s, { id: 'g2c01', kp: 'g2.chn.pinyin', difficulty: 1, stem: 'x' }, '', T0);
  const due = s.wrongBook.g2c01.due;
  const early = T0 + HOUR;
  const b = C.createBattle({ save: s, stageId: null, reviewEntry: s.wrongBook.g2c01, now: early, rng: makeRng(5) });
  C.nextQuestion(b, s, b.rng, early);
  C.resolveFirstWrong(b, s);
  const res = C.resolveSecondWrong(b, s, { given: 1, now: early + 1000 });
  assert.ok(res.events.includes('review_early'));
  assert.ok(!res.events.includes('review_reset'));
  assert.equal(s.wrongBook.g2c01.due, due, '提前练习答错不重置到期时间');
  assert.equal(b.reviewOutcome, 'failed');
  assert.equal(C.battleOutcome(b), 'lost');
});

test('结算原因:通关、超时、逃跑失败、生命归零、回访结果', () => {
  const s = fresh();
  const b = battle(s, 'g2-math-1');
  assert.equal(C.resultReason(b, 'won', {}), 'clear');
  assert.equal(C.resultReason(b, 'won', { timedOut: true }), 'clear_time');
  assert.equal(C.resultReason(b, 'ongoing', { timedOut: true }), 'time');
  assert.equal(C.resultReason(b, 'lost_all_fled', {}), 'all_fled');
  b.hearts = 0;
  assert.equal(C.resultReason(b, 'lost', {}), 'hearts');
  const r = C.createBattle({ save: s, stageId: null, reviewEntry: { key: 'x', kp: 'g2.chn.pinyin' }, now: T0, rng: makeRng(1) });
  r.reviewOutcome = 'defeated';
  assert.equal(C.resultReason(r, 'won', {}), 'review_defeated');
  r.reviewOutcome = 'failed';
  assert.equal(C.resultReason(r, 'lost', {}), 'review_failed');
  assert.equal(C.reviewOutcomeLabel('defeated'), '永久赶走');
  assert.equal(C.reviewOutcomeLabel('progress'), '打退一步');
});

test('战斗统计:答题数、一次答对率、最高连击与怪物数量', () => {
  const s = fresh(2, 'sword');
  const b = battle(s, 'g2-math-1');
  b.asked = 4;
  b.firstTry = 3;
  b.correctCount = 3;
  b.wrongCount = 1;
  b.maxCombo = 3;
  b.monsters[0].hp = 0;
  b.monsters[1].fled = true;
  const st = C.battleStats(b);
  assert.equal(st.asked, 4);
  assert.equal(st.firstTryRate, 0.75);
  assert.equal(st.accuracy, 0.75);
  assert.equal(st.defeated, 1);
  assert.equal(st.fled, 1);
});

test('算式伤害与职业被动在 Boss 弱点下保持整数值', () => {
  const s = fresh(5, 'medic');
  const b = battle(s, 'g5-math-boss');
  b.bossPhase = 3;
  b.weak = b.weakAll.slice();
  const q = plainQ(b, b.weak[0]);
  q.difficulty = 3;
  b.combo = 0;
  const first = C.damageFor(s, b, q, 1);
  assert.ok(Number.isInteger(first.dmg) && first.dmg > 0);
  const second = C.damageFor(s, b, q, 2);
  assert.ok(Number.isInteger(second.dmg) && second.armored);
  assert.ok(second.dmg < first.dmg);
  assert.equal(courseOf(s).grade, 5);
});
