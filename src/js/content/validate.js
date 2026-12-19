// 内容校验器:把“学科不能串、题目不能重复、题目不能低质、结构必须完整”写成可执行的规则。
// 纯函数,浏览器与 Node 都能跑;npm run verify 会调用它,新增题目一旦违反规则会直接失败。
import { COURSES, COURSE_KEYS } from './index.js';
import { GENERATORS } from './mathgen.js';

// 每关目标题量,和 engine.js 里的 STAGE_LENGTH 保持一致
const STAGE_LENGTH = { low: { normal: 10, boss: 16 }, high: { normal: 12, boss: 20 } };

const SUBJECT_OF_REGION = { 数学: 'math', 语文: 'chn', 英语: 'eng', 古诗词: 'poem', 综合拓展: 'ext' };
const LATIN = /[A-Za-z]/;
const CN_SUBJECT_WORDS = /(拼音|声调|韵母|声母|偏旁|部首|反义词|近义词|量词|古诗|诗句|下一句|上一句|默写|背诵|成语|修辞|比喻|拟人|夸张|排比|标点|病句|多音字|笔画|文言|关联词|寓言|课文)/;
const PURE_ARITHMETIC = /^\s*[A-Za-z]*\s*\d+\s*[+\-×÷*/]\s*\d+\s*=\s*\?/;
const BLANK_MARK = /\(\s*\)|（\s*）|___/;

const norm = (s) => String(s).replace(/\s+/g, '').toLowerCase();

function optionSet(q) {
  return (q.options || []).map(norm);
}

// 逐条规则检查,返回 { errors, warnings, stats }
export function auditContent({ courses = COURSES, keys = COURSE_KEYS, generators = GENERATORS } = {}) {
  const errors = [];
  const warnings = [];
  const stats = { courses: 0, kps: 0, questions: 0, stages: 0, bySubject: {}, byType: {}, byDifficulty: {} };
  const push = (list, code, where, detail) => list.push({ code, where, detail });

  const kpIndex = {};
  const idOwner = new Map();
  const stemSig = new Map();
  const stemOwner = new Map();

  for (const key of keys) {
    const c = courses[key];
    if (!c) {
      push(errors, 'course-missing', key, '课程不存在');
      continue;
    }
    stats.courses += 1;
    const kpIds = new Set(c.KNOWLEDGE_POINTS.map((k) => k.id));
    for (const k of c.KNOWLEDGE_POINTS) {
      stats.kps += 1;
      stats.bySubject[k.subject] = (stats.bySubject[k.subject] || 0) + 1;
      if (!k.subject) push(errors, 'kp-no-subject', k.id, '知识点缺少学科');
      if (idOwner.has(k.id)) push(errors, 'kp-id-dup', k.id, `与 ${idOwner.get(k.id)} 重复`);
      idOwner.set(k.id, key);
      kpIndex[k.id] = { ...k, course: key };
      if (!k.id.startsWith(`${key}.`)) push(errors, 'kp-id-prefix', k.id, `知识点编号应以 ${key}. 开头`);
    }

    for (const q of c.QUESTIONS) {
      stats.questions += 1;
      stats.byType[q.type] = (stats.byType[q.type] || 0) + 1;
      stats.byDifficulty[q.difficulty] = (stats.byDifficulty[q.difficulty] || 0) + 1;
      if (idOwner.has(q.id)) push(errors, 'q-id-dup', q.id, `与 ${idOwner.get(q.id)} 重复`);
      idOwner.set(q.id, key);

      // —— 结构 ——
      const kp = kpIndex[q.kp];
      if (!kp) push(errors, 'q-kp-missing', q.id, `知识点不存在:${q.kp}`);
      else if (kp.course !== key) push(errors, 'q-kp-course', q.id, `知识点属于 ${kp.course},题目却挂在 ${key}`);
      if (!(q.difficulty >= 1 && q.difficulty <= 5)) push(errors, 'q-difficulty', q.id, `难度越界:${q.difficulty}`);
      if (!Array.isArray(q.hints) || q.hints.length !== 3) push(errors, 'q-hints', q.id, `提示应为三级,实际 ${q.hints ? q.hints.length : 0} 条`);
      else if (q.hints.some((h) => !h || String(h).trim().length < 2)) push(errors, 'q-hints-empty', q.id, '存在空提示');
      if (q.type === 'choice' || q.type === 'multi') {
        const opts = q.options || [];
        if (opts.length !== 4) push(errors, 'q-options', q.id, `选项应为 4 个,实际 ${opts.length}`);
        if (opts.some((o) => !String(o).trim())) push(errors, 'q-option-empty', q.id, '存在空选项');
        if (new Set(opts.map((o) => String(o).trim())).size !== opts.length) push(errors, 'q-option-dup', q.id, `选项重复:${JSON.stringify(opts)}`);
        // 只差大小写的选项:题目在考大小写时是允许的,否则算重复
        const caseSensitive = /(大写|小写|uppercase|lowercase|capital)/i.test(String(q.stem || ''));
        if (!caseSensitive && new Set(optionSet(q)).size !== opts.length) push(errors, 'q-option-dup', q.id, `选项只有大小写不同:${JSON.stringify(opts)}`);
        if (q.type === 'choice') {
          if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= opts.length) push(errors, 'q-answer', q.id, `答案下标非法:${q.answer}`);
        } else {
          const a = q.answers || [];
          if (a.length < 2) push(errors, 'multi-answers', q.id, '多选题至少 2 个正确答案');
          if (a.length >= opts.length) push(errors, 'multi-all', q.id, '多选题不能全选');
          if (new Set(a).size !== a.length) push(errors, 'multi-dup', q.id, '多选题答案下标重复');
          if (a.some((i) => !Number.isInteger(i) || i < 0 || i >= opts.length)) push(errors, 'multi-index', q.id, '多选题答案下标越界');
        }
      } else if (q.type === 'input') {
        if (q.answer === undefined || q.answer === null || String(q.answer).trim() === '') push(errors, 'q-answer', q.id, '填空题缺少答案');
      } else push(errors, 'q-type', q.id, `未知题型:${q.type}`);

      // —— 学科一致性 ——
      if (kp) {
        const stem = String(q.stem || '');
        const optsText = (q.options || []).join(' ');
        const hasLatin = LATIN.test(stem) || LATIN.test(optsText);
        if (kp.subject === 'eng') {
          if (!hasLatin) push(errors, 'eng-no-english', q.id, `英语知识点下的题目没有任何英文:${stem}`);
          if (!LATIN.test(stem) && CN_SUBJECT_WORDS.test(stem)) push(errors, 'eng-has-chn-question', q.id, `英语知识点下混入语文题:${stem}`);
          if (PURE_ARITHMETIC.test(stem)) {
            push(errors, 'eng-has-math-question', q.id, `英语知识点下混入数学算式题:${stem}`);
          }
        } else if (kp.subject === 'math') {
          if (q.lang === 'en') push(errors, 'math-lang-en', q.id, `数学知识点下的题目标记为英文:${stem}`);
        } else {
          if (q.lang === 'en') push(errors, 'chn-lang-en', q.id, `语文/古诗知识点下的题目标记为英文:${stem}`);
          const latinCount = (stem.match(/[A-Za-z]/g) || []).length;
          if (latinCount > 12) push(warnings, 'chn-latin-heavy', q.id, `语文题含大量拉丁字母:${stem}`);
        }
      }

      // —— 重复 ——
      const sig = `${norm(q.stem)}||${optionSet(q).join('|')}`;
      if (stemSig.has(sig)) push(errors, 'q-dup-exact', q.id, `与 ${stemSig.get(sig)} 完全重复`);
      else stemSig.set(sig, q.id);
      const sKey = norm(q.stem);
      if (stemOwner.has(sKey)) push(warnings, 'q-dup-stem', q.id, `与 ${stemOwner.get(sKey)} 题干相同`);
      else stemOwner.set(sKey, q.id);

      // —— 低质 ——
      const stemText = String(q.stem || '');
      if (stemText.trim().length < 4) push(errors, 'q-stem-short', q.id, `题干过短:${q.stem}`);
      if (q.type === 'choice' && q.options && q.options[q.answer] !== undefined) {
        const ans = String(q.options[q.answer]).trim();
        const others = q.options.filter((_, i) => i !== q.answer).map((o) => String(o).trim());
        const othersInStem = others.some((o) => o.length >= 2 && stemText.includes(o));
        const numeric = /^[\d./]+$/.test(ans);
        const asToken = numeric ? new RegExp(`(?<![\\d.])${ans.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\d.])`).test(stemText) : stemText.includes(ans);
        if (ans.length >= 2 && !BLANK_MARK.test(stemText) && asToken && !othersInStem) {
          push(warnings, 'q-answer-in-stem', q.id, `答案“${ans}”直接出现在题干里,没有干扰项可比`);
        }
      }
      if (q.type === 'choice' && q.hints && q.hints[2] && q.options && q.options[q.answer] !== undefined) {
        const ans = String(q.options[q.answer]).trim();
        const core = ans.replace(/[(（][^)）]*[)）]/g, '').trim();
        const hint2 = String(q.hints[2]);
        const parts = ans.split(/…+|\.{2,}/).map((t) => t.trim()).filter(Boolean);
        const windows = [];
        for (let i = 0; i + 4 <= ans.length; i++) windows.push(ans.slice(i, i + 4));
        const ok =
          [ans, core, ...(ans.match(/[(（]([^)）]*)[)）]/g) || []).map((m) => m.slice(1, -1))].some((t) => t && hint2.includes(t)) ||
          (parts.length > 1 && parts.every((p) => hint2.includes(p))) ||
          /选第|第一|第二|第三|第四/.test(hint2) ||
          (ans.length >= 6 && windows.some((w) => hint2.includes(w)));
        if (!ok && !/[=＝]/.test(hint2)) {
          push(warnings, 'q-hint-no-answer', q.id, `第三级提示没有点明答案“${ans}”`);
        }
      }
      // 知识点主题与题目内容明显不一致(如修辞知识点里放词语题)
      if (kp) {
        const name = String(kp.name || '');
        const s = stemText;
        if (/修辞/.test(name) && /(意思是什么|指的是什么|哪个字|错别字|近义词|反义词)/.test(s) && !/(修辞|比喻|拟人|夸张|排比|反问|设问|对偶)/.test(s)) {
          push(warnings, 'kp-topic-mismatch', q.id, `修辞知识点里出现了词语题:${s}`);
        }
        if (/成语/.test(name) && /(修辞手法|用了什么修辞)/.test(s)) {
          push(warnings, 'kp-topic-mismatch', q.id, `成语知识点里出现了修辞题:${s}`);
        }
      }
    }

    // —— 关卡与区域 ——
    const used = new Set();
    for (const r of c.REGIONS) {
      const regionSubject = SUBJECT_OF_REGION[r.subject];
      if (!regionSubject) push(errors, 'region-subject', `${key}/${r.id}`, `未知区域学科:${r.subject}`);
      for (const st of r.stages) {
        stats.stages += 1;
        for (const kp of st.kps) {
          used.add(kp);
          const info = kpIndex[kp];
          if (!info) push(errors, 'stage-kp-missing', `${key}/${st.id}`, `引用了不存在的知识点:${kp}`);
          else {
            if (info.course !== key) push(errors, 'stage-kp-course', `${key}/${st.id}`, `引用了其他课程的知识点:${kp}`);
            if (regionSubject && regionSubject !== 'ext' && info.subject !== regionSubject) {
              push(errors, 'stage-subject-mismatch', `${key}/${r.id}/${st.id}`, `${r.subject}区域的关卡包含 ${info.subject} 知识点 ${kp}(${info.name})`);
            }
          }
        }
        if (!st.boss && (!st.monsters || st.monsters.length !== 3)) push(errors, 'stage-monsters', `${key}/${st.id}`, '普通关应有 3 只怪物');
        if (st.boss && !st.kps.length) push(errors, 'stage-boss-nokp', `${key}/${st.id}`, 'Boss 关缺少知识点');
      }
      if (!r.stages.some((s) => s.boss)) push(errors, 'region-no-boss', `${key}/${r.id}`, '区域缺少 Boss 关');
    }

    // —— 覆盖 ——
    for (const k of c.KNOWLEDGE_POINTS) {
      if (!used.has(k.id)) push(errors, 'kp-unreachable', k.id, '知识点没有被任何关卡引用');
      const own = c.QUESTIONS.filter((q) => q.kp === k.id);
      const n = own.length;
      const gen = k.id in generators;
      if (!n && !gen) push(errors, 'kp-no-question', k.id, '既没有手写题也没有出题器');
      if (!gen && n < 6) push(errors, 'kp-thin', k.id, `手写题只有 ${n} 道,不足 6 道`);
      if (gen && k.subject !== 'math') push(errors, 'gen-subject', k.id, '出题器只能挂在数学知识点上');
      // 难度阶梯要能真的升上去:知识点必须有 4-5 星的题(手写题或出题器)
      if (!gen && !own.some((q) => q.difficulty >= 4)) push(warnings, 'kp-no-hard', k.id, '没有 4-5 星题,难度阶梯升不上去');
    }
    if (!c.QUESTIONS.some((q) => q.difficulty >= 4)) push(errors, 'course-no-hard', key, '缺少思维提升/综合题(难度 4-5)');
    if (c.QUESTIONS.filter((q) => q.type === 'multi').length < 2) push(errors, 'course-multi-few', key, '综合探究多选题不足 2 道');

    // —— 每关题量够不够 ——
    // 关卡变长以后(普通关 10-12 题、Boss 关 16-20 题),本关知识点加上同学科的旧知识点
    // 必须能出够不重复的题,否则同一道题会在一关里反复出现。
    const band = c.grade <= 2 ? 'low' : 'high';
    for (const r of c.REGIONS) {
      const subjectKps = c.KNOWLEDGE_POINTS.filter((k) => k.subject === SUBJECT_OF_REGION[r.subject]).map((k) => k.id);
      for (const st of r.stages) {
        const need = st.boss ? STAGE_LENGTH[band].boss : STAGE_LENGTH[band].normal;
        const supply = new Set();
        let generated = false;
        for (const kp of [...new Set([...st.kps, ...subjectKps])]) {
          if (kp in generators) generated = true;
          for (const q of c.QUESTIONS) if (q.kp === kp) supply.add(q.id);
        }
        if (!generated && supply.size < need) {
          push(warnings, 'stage-thin', `${key}/${st.id}`, `这一关最多只能出 ${supply.size} 道不重复的题,少于目标题量 ${need}`);
        }
      }
    }
  }

  for (const g of Object.keys(generators)) {
    if (!kpIndex[g]) push(errors, 'gen-orphan', g, '出题器没有对应的知识点');
  }

  return { errors, warnings, stats };
}

// 供命令行与测试使用:有错误时返回非零
export function auditSummary(result) {
  const byCode = {};
  for (const e of [...result.errors, ...result.warnings]) byCode[e.code] = (byCode[e.code] || 0) + 1;
  return byCode;
}
