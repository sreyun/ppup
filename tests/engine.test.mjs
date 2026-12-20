// 引擎规则测试:掌握度、选题配比、调难、伤害、星级、金币上限、错题回访、商城。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/js/engine.js';
import { makeRng, DAY, HOUR } from '../src/js/util.js';
import { findStage } from '../src/js/content/index.js';

const T0 = new Date(2026, 11, 18, 16, 0, 0).getTime();

function fresh(grade = 2, classId = 'sword') {
  const s = E.createSave({ grade, nickname: '勇敢的小鹿', classId, favorite: '熊猫', pinHash: 'x', now: T0 });
  E.ensureDaily(s, T0);
  return s;
}

test('掌握度:一次答对 +8 / 难题 +12,提示后答对 +3,两次都错 -6,范围 0-100', () => {
  const s = fresh();
  E.applyMastery(s, 'g2.math.addsub', { correct: true, attemptNo: 1, difficulty: 2 }, T0);
  assert.equal(E.getMastery(s, 'g2.math.addsub').score, 8);
  E.applyMastery(s, 'g2.math.addsub', { correct: true, attemptNo: 1, difficulty: 4 }, T0);
  assert.equal(E.getMastery(s, 'g2.math.addsub').score, 20);
  E.applyMastery(s, 'g2.math.addsub', { correct: true, attemptNo: 2, difficulty: 4 }, T0);
  assert.equal(E.getMastery(s, 'g2.math.addsub').score, 23);
  E.applyMastery(s, 'g2.math.addsub', { correct: false, attemptNo: 2, difficulty: 4 }, T0);
  assert.equal(E.getMastery(s, 'g2.math.addsub').score, 17);
  for (let i = 0; i < 20; i++) E.applyMastery(s, 'g2.math.addsub', { correct: true, attemptNo: 1, difficulty: 5 }, T0);
  assert.equal(E.getMastery(s, 'g2.math.addsub').score, 100);
  assert.equal(E.masteryState(39), 'new');
  assert.equal(E.masteryState(40), 'practicing');
  assert.equal(E.masteryState(80), 'mastered');
});

test('掌握度:已掌握且间隔 7 天后仍一次答对,升为牢固', () => {
  const s = fresh();
  s.mastery['g2.poem'] = { score: 85, last: T0 };
  E.applyMastery(s, 'g2.poem', { correct: true, attemptNo: 1, difficulty: 3 }, T0 + 8 * DAY);
  assert.equal(E.getMastery(s, 'g2.poem').solid, true);
});

test('掌握度:超过 14 天未练习每周 -3,最低 60', () => {
  const s = fresh();
  s.mastery['g2.poem'] = { score: 90, last: T0 };
  E.decayMastery(s, T0 + 15 * DAY);
  assert.equal(s.mastery['g2.poem'].score, 87);
  E.decayMastery(s, T0 + 15 * DAY);
  assert.equal(s.mastery['g2.poem'].score, 87, '同一周不重复扣');
  E.decayMastery(s, T0 + 200 * DAY);
  assert.equal(s.mastery['g2.poem'].score, 60);
});

test('调难:连对 3 题升一星,连错 2 题降一星,范围 1-5', () => {
  assert.equal(E.nextOffset(0, { streakRight: 3, streakWrong: 0 }), 1);
  assert.equal(E.nextOffset(0, { streakRight: 2, streakWrong: 0 }), 0);
  assert.equal(E.nextOffset(0, { streakRight: 0, streakWrong: 2 }), -1);
  assert.equal(E.targetDifficulty(90, 2), 5);
  assert.equal(E.targetDifficulty(0, -2), 1);
  assert.equal(E.targetDifficulty(50, 0), 2);
});

test('选题配比:有旧知识点和到期错题时,约 60/25/15', () => {
  const s = fresh();
  s.mastery['g2.math.time'] = { score: 50, last: T0 };
  s.mastery['g2.math.length'] = { score: 60, last: T0 };
  const fake = { id: 'g2w01', kp: 'g2.math.time', difficulty: 1, stem: 'x' };
  E.addWrong(s, fake, '', T0 - 2 * DAY);
  E.addWrong(s, { ...fake, id: 'g2w02' }, '', T0 - 2 * DAY);
  const { stage } = findStage('g2-math-1');
  const plan = E.buildPlan(s, stage, makeRng(1), T0, 20);
  const count = (src) => plan.filter((p) => p.source === src).length;
  assert.equal(plan.length, 20);
  assert.equal(count('review'), 5);
  assert.equal(count('wrong'), 2, '到期错题只有 2 道');
  assert.equal(count('new'), 13);
  assert.equal(plan[0].source, 'new');
  assert.equal(plan[1].source, 'new');
});

test('选题配比:新玩家只出本关内容', () => {
  const s = fresh();
  const { stage } = findStage('g2-chn-1');
  const plan = E.buildPlan(s, stage, makeRng(2), T0, 10);
  assert.ok(plan.every((p) => p.source === 'new' && p.kp === 'g2.chn.pinyin'));
});

test('取题:手写题打乱选项后答案仍正确,错因下标同步', () => {
  const s = fresh();
  for (let i = 0; i < 50; i++) {
    const q = E.pickQuestion(s, 'g2.chn.pinyin', 1, new Set(), makeRng(i + 1), T0);
    assert.ok(E.checkAnswer(q, q.type === 'multi' ? q.answers : q.answer));
    if (q.id === 'g2c01') {
      assert.equal(q.options[q.answer], '海');
      const iMei = q.options.indexOf('每');
      assert.equal(E.misconceptionFor(q, iMei), '“每”读 měi,没有三点水');
    }
  }
});

test('取题:避开本关已出的题', () => {
  const s = fresh();
  const used = new Set();
  const seen = new Set();
  for (let i = 0; i < 8; i++) {
    const q = E.pickQuestion(s, 'g2.chn.pinyin', 2, used, makeRng(100 + i), T0);
    used.add(q.id);
    seen.add(q.id);
  }
  assert.equal(seen.size, 8, '8 道拼音题应各不相同');
});

test('判定:填空题按数值比较', () => {
  const q = { type: 'input', answer: '2.5', misByValue: { 25: '小数点没点上' } };
  assert.ok(E.checkAnswer(q, '2.50'));
  assert.ok(!E.checkAnswer(q, '25'));
  assert.equal(E.misconceptionFor(q, '25'), '小数点没点上');
});

test('伤害:难度、连击、提示后答对、职业差异', () => {
  const sword = fresh(2, 'sword');
  const medic = fresh(2, 'medic');
  assert.equal(E.calcDamage(sword, { attemptNo: 1, difficulty: 1, combo: 0 }), 10);
  assert.equal(E.calcDamage(sword, { attemptNo: 1, difficulty: 1, combo: 5 }), 15);
  assert.equal(E.calcDamage(sword, { attemptNo: 1, difficulty: 1, combo: 9 }), 15, '连击加成最高 50%');
  assert.equal(E.calcDamage(sword, { attemptNo: 2, difficulty: 1, combo: 0 }), 5);
  assert.equal(E.calcDamage(medic, { attemptNo: 2, difficulty: 1, combo: 0 }), 8);
  assert.equal(E.calcDamage(medic, { attemptNo: 1, difficulty: 3, combo: 0 }), 12);
});

test('星级', () => {
  assert.equal(E.calcStars({ cleared: false, firstTryRate: 1, usedHelp: false }), 0);
  assert.equal(E.calcStars({ cleared: true, firstTryRate: 0.5, usedHelp: false }), 1);
  assert.equal(E.calcStars({ cleared: true, firstTryRate: 0.8, usedHelp: true }), 2);
  assert.equal(E.calcStars({ cleared: true, firstTryRate: 0.9, usedHelp: false }), 3);
  assert.equal(E.calcStars({ cleared: true, firstTryRate: 0.9, usedHelp: true, isBoss: true }), 3);
});

test('金币:每日 100 上限,超出按 10%,全部记入流水', () => {
  const s = fresh();
  assert.equal(E.addGold(s, 80, 'a', T0), 80);
  assert.equal(E.addGold(s, 40, 'b', T0), 22);
  assert.equal(s.wallet.gold, 102);
  assert.equal(s.ledger.reduce((a, l) => a + l.delta, 0), 102);
  assert.equal(E.addGold(s, 50, 'c', T0 + DAY), 50, '第二天重新计算上限');
});

test('经验与升级', () => {
  const s = fresh();
  assert.equal(E.expForAnswer({ attemptNo: 1, difficulty: 3 }), 14);
  assert.equal(E.expForAnswer({ attemptNo: 2, difficulty: 3 }), 7);
  const ups = E.addExp(s, 80 + 100 + 5);
  assert.equal(ups, 2);
  assert.equal(s.hero.level, 3);
  assert.equal(s.hero.exp, 5);
});

test('每日目标:完成后发金币,三个都完成再发星愿券', () => {
  const s = fresh();
  assert.equal(s.daily.goals.length, 2);
  assert.ok(E.chooseGoal(s, 'correct15'));
  assert.ok(!E.chooseGoal(s, 'star3'), '第三个目标只能选一次');
  s.daily.stagesCleared = 2;
  s.daily.correct = 15;
  const done = E.settleGoals(s, T0);
  assert.equal(done.length, 3);
  assert.equal(s.wallet.gold, E.GOAL_GOLD_REWARD * 3);
  assert.equal(s.wallet.tickets, 1);
  assert.equal(E.settleGoals(s, T0).length, 0, '不重复发放');
});

test('错题回访:第 1/3/7/14 天,连续两次答对才永久击败,答错重置', () => {
  const s = fresh();
  const q = { id: 'g2c01', kp: 'g2.chn.pinyin', difficulty: 1, stem: 'x' };
  const w = E.addWrong(s, q, '原因', T0);
  assert.equal(w.due, T0 + DAY);
  assert.equal(E.dueWrongs(s, T0, true).length, 0);
  assert.equal(E.dueWrongs(s, T0 + DAY, true).length, 1);
  assert.equal(E.reviewWrong(s, 'g2c01', true, T0 + DAY), 'progress');
  assert.equal(s.wrongBook.g2c01.due, T0 + DAY + 3 * DAY);
  assert.equal(E.reviewWrong(s, 'g2c01', false, T0 + 4 * DAY), 'reset');
  assert.equal(s.wrongBook.g2c01.streak, 0);
  assert.equal(E.reviewWrong(s, 'g2c01', true, T0 + 5 * DAY), 'progress');
  assert.equal(E.reviewWrong(s, 'g2c01', true, T0 + 8 * DAY), 'defeated');
  assert.equal(E.dueWrongs(s, T0 + 100 * DAY, true).length, 0);
});

test('错题回访:演示模式下立即到期;变式题不是原题', () => {
  const s = fresh();
  E.addWrong(s, { id: 'g2c01', kp: 'g2.chn.pinyin', difficulty: 1, stem: 'x' }, '', T0);
  s.settings.demoDue = true;
  assert.equal(E.dueWrongs(s, T0, true).length, 1);
  for (let i = 0; i < 20; i++) assert.notEqual(E.variantFor(s, s.wrongBook.g2c01, makeRng(i + 1), T0).id, 'g2c01');
});

test('商城:购买扣金币、不能重复买、24 小时内未使用可退回、装备武器加攻击', () => {
  const s = fresh();
  assert.throws(() => E.buyItem(s, 'w_wood', T0), /金币不足/);
  E.addCurrency(s, 'gold', 1000, 'test', T0);
  const inst = E.buyItem(s, 'w_wood', T0);
  assert.equal(s.wallet.gold, 920);
  assert.throws(() => E.buyItem(s, 'w_wood', T0), /已经拥有/);
  assert.ok(E.canReturn(inst, T0 + 23 * HOUR));
  assert.ok(!E.canReturn(inst, T0 + 25 * HOUR));
  E.returnItem(s, inst.instanceId, T0 + HOUR);
  assert.equal(s.wallet.gold, 1000);
  const inst2 = E.buyItem(s, 'w_iron', T0);
  E.equipItem(s, inst2.instanceId);
  assert.equal(E.heroAttack(s), 12);
  assert.throws(() => E.returnItem(s, inst2.instanceId, T0 + HOUR), /不能退回/, '用过的不能退');
  assert.throws(() => E.addCurrency(s, 'gold', -999999, 'x', T0), /金币不足/);
});

test('心愿单进度', () => {
  const s = fresh();
  assert.deepEqual(E.wishProgress(s, 180), { lack: 180, days: 3 });
});

test('学习记录:连续天数、按天统计、最近 7 天', () => {
  const s = fresh();
  E.recordAnswer(s, { correct: true, attemptNo: 1 }, T0);
  E.recordAnswer(s, { correct: false, attemptNo: 1 }, T0);
  E.recordAnswer(s, { correct: true, attemptNo: 2 }, T0);
  const r = E.dayRecord(s, T0);
  assert.equal(r.answered, 2);
  assert.equal(r.firstTry, 1);
  assert.equal(r.correct, 2);
  assert.equal(s.streak.days, 1);
  E.recordAnswer(s, { correct: true, attemptNo: 1 }, T0 + DAY);
  assert.equal(s.streak.days, 2, '第二天接着学,连续 2 天');
  E.recordAnswer(s, { correct: true, attemptNo: 1 }, T0 + 4 * DAY);
  assert.equal(s.streak.days, 1, '中间断了,从 1 重新算');
  E.addMinutes(s, 12, T0);
  const week = E.recentDays(s, T0 + DAY, 7);
  assert.equal(week.length, 7);
  assert.equal(week[5].minutes, 12);
});

test('多选题:判题要求选出全部正确项,少选、多选、错选都不算对', () => {
  const q = { type: 'multi', options: ['A', 'B', 'C', 'D'], answers: [0, 2] };
  assert.equal(E.checkAnswer(q, [0, 2]), true);
  assert.equal(E.checkAnswer(q, [2, 0]), true, '顺序不影响判题');
  assert.equal(E.checkAnswer(q, [0]), false, '少选');
  assert.equal(E.checkAnswer(q, [0, 1, 2]), false, '多选');
  assert.equal(E.checkAnswer(q, [0, 3]), false, '错选');
  assert.equal(E.checkAnswer(q, []), false, '空选');
});

test('多选题:选项打乱后正确项下标同步更新', () => {
  const q = { type: 'multi', options: ['甲', '乙', '丙', '丁'], answers: [1, 2], mis: {} };
  for (let seed = 1; seed <= 30; seed++) {
    const p = E.prepareQuestion(q, makeRng(seed));
    assert.equal(p.type, 'multi');
    assert.equal(p.answers.length, 2);
    assert.deepEqual(p.answers.map((i) => p.options[i]).sort(), ['乙', '丙'].sort());
    assert.equal(E.checkAnswer(p, p.answers), true);
  }
});

test('区域进度:星数、通关数、平均掌握度', () => {
  const s = fresh();
  const { region } = findStage('g2-math-1');
  s.stages['g2-math-1'] = { stars: 3, clears: 1 };
  s.stages['g2-math-2'] = { stars: 1, clears: 1 };
  const p = E.regionProgress(s, region);
  assert.equal(p.stars, 4);
  assert.equal(p.cleared, 2);
  assert.equal(p.maxStars, region.stages.length * 3);
});

test('学科隔离:英语关的复习题和错题回访只出英语知识点', () => {
  const s = fresh();
  // 语文、数学、古诗都有“练习中”的知识点和到期错题
  for (const kp of ['g2.chn.words', 'g2.chn.pinyin', 'g2.math.time', 'g2.math.length', 'g2.poem']) {
    s.mastery[kp] = { score: 55, last: T0 };
    E.addWrong(s, { id: `w-${kp}`, kp, difficulty: 2, stem: 'x' }, '', T0 - 2 * DAY);
  }
  s.mastery['g2.eng.sentence'] = { score: 55, last: T0 };
  E.addWrong(s, { id: 'w-eng', kp: 'g2.eng.sentence', difficulty: 2, stem: 'x' }, '', T0 - 2 * DAY);
  const { stage } = findStage('g2-eng-1');
  const plan = E.buildPlan(s, stage, makeRng(3), T0, 20);
  assert.ok(plan.length === 20);
  for (const slot of plan) {
    assert.ok(slot.kp.startsWith('g2.eng.'), `英语关出现了非英语知识点:${slot.kp}(${slot.source})`);
  }
  assert.ok(plan.some((p) => p.source === 'review'), '同学科有练习中的知识点时应安排复习');
  assert.ok(plan.some((p) => p.source === 'wrong'), '同学科有到期错题时应安排回访');
});

test('学科隔离:语文关不会混进数学或英语题', () => {
  const s = fresh();
  for (const kp of ['g2.math.time', 'g2.eng.words', 'g2.poem']) {
    s.mastery[kp] = { score: 55, last: T0 };
    E.addWrong(s, { id: `w2-${kp}`, kp, difficulty: 2, stem: 'x' }, '', T0 - 2 * DAY);
  }
  const { stage } = findStage('g2-chn-1');
  const plan = E.buildPlan(s, stage, makeRng(5), T0, 16);
  for (const slot of plan) assert.ok(slot.kp.startsWith('g2.chn.'), `语文关出现了其他学科:${slot.kp}`);
});

test('每日免费切换职业:每天限换一次,次日可再换', () => {
  const s = fresh();
  assert.equal(E.canSwitchClass(s, T0), true);
  assert.equal(E.switchClass(s, 'sword', T0), false, '切换到当前职业不消耗次数');
  assert.equal(E.canSwitchClass(s, T0), true);
  assert.equal(E.switchClass(s, 'shield', T0), true);
  assert.equal(s.profile.classId, 'shield');
  assert.equal(E.canSwitchClass(s, T0), false);
  assert.throws(() => E.switchClass(s, 'medic', T0), /今天已经换过/);
  assert.equal(E.canSwitchClass(s, T0 + DAY), true, '次日可再次免费切换');
  assert.equal(E.switchClass(s, 'medic', T0 + DAY), true);
  assert.equal(s.profile.classId, 'medic');
});

test('亲子加油纸条:家长留言、孩子回抱抱与清空', () => {
  const s = fresh();
  assert.ok(E.PARENT_NOTE_PRESETS.length >= 4);
  const note = E.setParentNote(s, { from: '妈妈', text: '看到你遇到难题没有放弃,真棒!' }, T0);
  assert.equal(note.from, '妈妈');
  assert.equal(note.ackAt, 0);
  assert.equal(E.ackParentNote(s, T0 + 1000), true);
  assert.equal(s.parentNote.ackAt, T0 + 1000);
  assert.equal(E.setParentNote(s, { text: '   ' }, T0 + 2000), null);
  assert.equal(s.parentNote, null);
});

test('商城图鉴:32 件收藏编号唯一,武器/皮肤/家园分布完整且定价合理', () => {
  assert.equal(E.ITEMS.length, 32);
  const ids = new Set(E.ITEMS.map((i) => i.id));
  assert.equal(ids.size, E.ITEMS.length);
  assert.equal(E.ITEMS.filter((i) => i.kind === 'weapon').length, 10);
  assert.equal(E.ITEMS.filter((i) => i.kind === 'skin').length, 10);
  assert.equal(E.ITEMS.filter((i) => i.kind === 'home').length, 12);
  for (const i of E.ITEMS) {
    assert.ok(i.price > 0 && i.name && i.rarity && i.desc);
  }
});

test('5 大职业与性别切换、武器学科共鸣、家园经验加成联动', () => {
  const s = fresh();
  assert.equal(Object.keys(E.CLASSES).length, 5);
  assert.equal(E.setHeroGender(s, 'boy'), true);
  assert.equal(E.heroGender(s), 'boy');
  assert.equal(E.heroNameOf(s), '星辰');

  // 购买并装备数塔城共鸣武器「齿轮星盘刃」
  E.addCurrency(s, 'gold', 1000, 'test', T0);
  const inst = E.buyItem(s, 'w_compass', T0);
  E.equipItem(s, inst.instanceId);
  assert.ok(E.weaponAffinityMatch(s, 'math'));
  assert.equal(E.weaponAffinityMatch(s, 'chn'), null);

  // 购买家园装饰获得经验加成(最高 +20%)
  E.buyItem(s, 'h_lamp', T0);
  E.buyItem(s, 'h_shelf', T0);
  assert.ok(E.homeExpMultiplier(s, 'chn') > 1.05);
  assert.equal(E.homeSummary(s).count, 2);
});
