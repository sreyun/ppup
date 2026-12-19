// 内容题库的紧凑构造器:
// bankQ 按知识点规则自动补全三级提示,让新课程题目可以一行一题地维护;
// poemSet 从同一知识点的若干首古诗自动生成“接句题”,干扰项取自同组诗句,保证选项不重复。

export function tinyQ(id, kp, d, stem, answer, wrongs, rule, why, extra = {}) {
  const opts = [answer, ...wrongs];
  const hints = [extra.dir || rule, why, extra.last || `所以,正确答案是“${answer}”。`];
  const q = { id, kp, difficulty: d, type: 'choice', stem, options: opts, answer: 0, hints, mis: extra.mis || {} };
  if (extra.passage) {
    q.passage = extra.passage;
    // 英语阅读:先读中文题干,再用英文读短文;中文阅读:短文和题目一起读
    q.read = extra.read || (extra.lang === 'en' ? stem : `${extra.passage} ${stem}`);
    if (extra.lang === 'en' && !extra.speak) q.speak = extra.passage;
  } else if (extra.read) q.read = extra.read;
  if (extra.lang) q.lang = extra.lang;
  if (extra.speak) q.speak = extra.speak;
  if (extra.figure) q.figure = extra.figure;
  if (extra.ext) q.ext = true;
  return q;
}

export function bankQ(idPrefix, kp, rule) {
  let n = 0;
  return (d, stem, answer, wrongs, why, extra = {}) => {
    n += 1;
    const id = `${idPrefix}${String(n).padStart(2, '0')}`;
    return tinyQ(id, kp, d, stem, answer, wrongs, rule, why, extra);
  };
}

export function poemSet({ prefix, kp, rule, poems, pool, diffs = [1, 2, 2, 3, 3, 4] }) {
  const all = pool && pool.length >= 4 ? pool : poems.flatMap((p) => p.lines);
  const out = [];
  let k = 0;
  for (const p of poems) {
    for (let i = 0; i < p.lines.length - 1; i++) {
      const front = p.lines[i];
      const back = p.lines[i + 1];
      const near = p.lines.slice(Math.max(0, i - 1), Math.min(p.lines.length, i + 3));
      const wrongs = [];
      for (let s = 0; s < all.length * 2 && wrongs.length < 3; s++) {
        const cand = all[(k * 3 + s * 2 + 3) % all.length];
        if (cand !== back && cand !== front && !near.includes(cand) && !wrongs.includes(cand)) wrongs.push(cand);
      }
      for (const cand of all) {
        if (wrongs.length >= 3) break;
        if (cand !== back && cand !== front && !wrongs.includes(cand)) wrongs.push(cand);
      }
      const idx = k++;
      out.push({
        id: `${prefix}${String(idx + 1).padStart(2, '0')}`,
        kp,
        difficulty: diffs[Math.min(diffs.length - 1, idx)],
        type: 'choice',
        stem: `《${p.title}》(${p.author}):${front},(    )。`,
        options: [back, ...wrongs.slice(0, 3)],
        answer: 0,
        shuffle: true,
        hints: [p.dir || rule, p.hint || `下一句紧接上一句的意思往下写,读起来要押韵、画面连贯。`, `《${p.title}》(${p.author}):“${front},${back}。”`],
        mis: {},
        poem: { title: p.title, author: p.author },
      });
    }
  }
  return out;
}

// 课程编排辅助:把一个区域的关卡按“基础 → 巩固 → 综合 → Boss”生成,保证编号唯一、Boss 在最后。
export function region(id, name, subject, color, chapter, kps, stageDefs) {
  return {
    id,
    name,
    subject,
    color,
    chapter,
    stages: stageDefs.map(([sid, sname, skps, monsters, boss]) => ({ id: sid, name: sname, kps: skps, ...(boss ? { boss } : { monsters }) })),
  };
}
