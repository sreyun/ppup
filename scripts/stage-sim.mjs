// 关卡长度模拟:用和真实战斗完全相同的规则,模拟不同水平的孩子打完每一关,
// 统计「每关实际做多少题」。用来回答“题是不是太少”,也用来验证调整后的数值。
// 用法:node scripts/stage-sim.mjs [年级] [学期]   或   npm run sim
import * as E from '../src/js/engine.js';
import * as C from '../src/js/combat.js';
import { COURSES, COURSE_KEYS, courseKey, findStage, isGenerated, questionsOf } from '../src/js/content/index.js';

// 可复现的随机数
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 三种水平:一次答对率 / 提示后答对率
const LEVELS = {
  熟练: { first: 0.9, second: 0.9 },
  普通: { first: 0.7, second: 0.75 },
  吃力: { first: 0.45, second: 0.6 },
};

function answerOf(q) {
  if (q.type === 'multi') return q.answers;
  if (q.type === 'choice') return q.answer;
  return q.answerText ?? q.answer;
}

// 打完一关,返回这一关做了多少题
export function playStage(save, stageId, level, rng, now) {
  const b = C.createBattle({ save, stageId, now, rng });
  let guard = 0;
  let diffSum = 0;
  while (guard++ < 400) {
    const outcome = C.battleOutcome(b);
    if (outcome !== 'ongoing') break;
    const q = C.nextQuestion(b, save, rng, now);
    if (!q) break;
    diffSum += q.difficulty || 0;
    const first = rng() < level.first;
    if (first) {
      C.resolveCorrect(b, save, { now });
    } else {
      C.resolveFirstWrong(b, save);
      if (rng() < level.second) C.resolveCorrect(b, save, { now });
      else C.resolveSecondWrong(b, save, { now });
    }
    C.advanceMonster(b);
  }
  // 和真实结算一样,把这一关的答题数、一次答对数记进当天记录(下一关的血量会参考它)
  const day = E.dayRecord(save, now);
  day.answered += b.asked;
  day.firstTry += b.firstTry;
  day.correct += b.correctCount;
  if (C.battleOutcome(b) === 'won') {
    const rec = save.stages[stageId] || { stars: 0, clears: 0, fails: 0 };
    rec.clears += 1;
    rec.fails = 0;
    save.stages[stageId] = rec;
  } else {
    const rec = save.stages[stageId] || { stars: 0, clears: 0, fails: 0 };
    rec.fails = (rec.fails || 0) + 1;
    save.stages[stageId] = rec;
  }
  return { asked: b.asked, outcome: C.battleOutcome(b), stats: C.battleStats(b), planLength: b.plan.length, avgDifficulty: b.asked ? diffSum / b.asked : 0 };
}

// 一个年级学期里,各关的题量分布
export function simulateCourse(key, { seed = 20261219, rounds = 3 } = {}) {
  const course = COURSES[key];
  const out = { key, label: course.fullLabel, stages: [], byLevel: {} };
  for (const [name, level] of Object.entries(LEVELS)) {
    const rows = [];
    for (let r = 0; r < rounds; r++) {
      const rng = mulberry32(seed + r * 977);
      // 每个水平都从零练起:按顺序打,前面积累的掌握度、等级、错题都会影响后面的关
      const save = E.createSave({ grade: course.grade, term: course.term, nickname: '测试', classId: 'sword', favorite: '', pinHash: 'x', now: 1 });
      E.ensureDaily(save, 1);
      let t = 1;
      for (const region of course.REGIONS) {
        for (const st of region.stages) {
          t += 60000;
          const res = playStage(save, st.id, level, rng, t);
          rows.push({ id: st.id, boss: !!st.boss, asked: res.asked, outcome: res.outcome, plan: res.planLength, diff: res.avgDifficulty });
        }
      }
    }
    out.byLevel[name] = rows;
  }
  return out;
}

function summarize(rows) {
  const normal = rows.filter((r) => !r.boss);
  const boss = rows.filter((r) => r.boss);
  const avg = (a, f = (r) => r.asked) => (a.length ? a.reduce((s, r) => s + f(r), 0) / a.length : 0);
  const min = (a) => (a.length ? Math.min(...a.map((r) => r.asked)) : 0);
  const max = (a) => (a.length ? Math.max(...a.map((r) => r.asked)) : 0);
  const won = rows.filter((r) => r.outcome === 'won').length;
  return {
    normalAvg: avg(normal),
    normalMin: min(normal),
    normalMax: max(normal),
    bossAvg: avg(boss),
    bossMin: min(boss),
    bossMax: max(boss),
    normalDiff: avg(normal, (r) => r.diff),
    bossDiff: avg(boss, (r) => r.diff),
    winRate: rows.length ? won / rows.length : 0,
  };
}

if (process.argv[1] && process.argv[1].endsWith('stage-sim.mjs')) {
  const only = process.argv[2] ? [courseKey(Number(process.argv[2]), process.argv[3] || '上')] : COURSE_KEYS;
  for (const key of only) {
    const res = simulateCourse(key);
    console.log(`\n== ${res.label}(${key}) ==`);
    for (const [name, rows] of Object.entries(res.byLevel)) {
      const s = summarize(rows);
      console.log(
        `  ${name}: 普通关 平均 ${s.normalAvg.toFixed(1)} 题(最少 ${s.normalMin},最多 ${s.normalMax}),平均难度 ${s.normalDiff.toFixed(2)} 星;Boss 平均 ${s.bossAvg.toFixed(1)} 题(最少 ${s.bossMin},最多 ${s.bossMax}),平均难度 ${s.bossDiff.toFixed(2)} 星;通关率 ${(s.winRate * 100).toFixed(0)}%`,
      );
    }
    // 难度是否逐关递增:按关卡顺序看平均难度
    const rows = res.byLevel['普通'];
    const seen = new Map();
    for (const r of rows) {
      const cur = seen.get(r.id) || { n: 0, sum: 0 };
      cur.n += 1;
      cur.sum += r.diff;
      seen.set(r.id, cur);
    }
    const seq = [...seen.entries()].map(([id, v]) => ({ id, diff: v.sum / v.n }));
    const rising = seq.filter((s, i) => i > 0 && s.diff > seq[i - 1].diff).length;
    console.log(`  难度走势:首关 ${seq[0].diff.toFixed(2)} 星 → 末关 ${seq[seq.length - 1].diff.toFixed(2)} 星,逐关上升 ${rising}/${seq.length - 1} 次`);
  }
}

export { LEVELS, mulberry32, summarize };
