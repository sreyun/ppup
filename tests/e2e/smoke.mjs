// 浏览器走查(在流水线里运行):用测试数据走完主要流程,逐页截图,页面报错或卡住就失败。
// 走查会尽量算出数学题的正确答案来通关(等待 1 秒以上,避免触发乱点防护),并验证云同步与自由提问。
// 用法:BASE=http://127.0.0.1:8080/ CHROMIUM=/usr/bin/chromium node tests/e2e/smoke.mjs
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE || 'http://127.0.0.1:8080/';
const OUT = process.env.SHOTS || 'e2e-shots';
const PIN = '2468'; // 走查专用测试密码,只存在于本次运行的临时浏览器里
mkdirSync(OUT, { recursive: true });

const errors = [];
const log = (...a) => console.log('·', ...a);
let shotN = 0;

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--lang=zh-CN', '--autoplay-policy=no-user-gesture-required'] });

// 应用只在每天 7:00-21:00 开放:选一个此刻是中午的时区,保证任何时间运行都能进入地图
function middayZone() {
  let off = (12 - new Date().getUTCHours() + 24) % 24;
  if (off > 12) off -= 24;
  return off >= 0 ? `Etc/GMT-${off}` : `Etc/GMT+${-off}`;
}

// 在页面里读题并算出答案(只覆盖走查会用到的题型;算不出时退回第一个选项)
function solveDom() {
  const q = document.querySelector('#qbox');
  if (!q) return null;
  const stemEl = q.querySelector('.stem');
  if (!stemEl) return null;
  const stem = stemEl.textContent.trim();
  const round = (v) => Math.round(v * 10000) / 10000;
  const toNum = (t) => {
    const n = parseFloat(String(t).replace(/[\s,，]/g, ''));
    return Number.isFinite(n) ? n : null;
  };
  const calc = (expr) => {
    const e = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/[^\d.+\-*/() ]/g, '');
    if (!/\d/.test(e)) return null;
    try {
      const v = Function(`"use strict";return (${e});`)();
      return Number.isFinite(v) ? round(v) : null;
    } catch (_) {
      return null;
    }
  };
  const solve = (raw) => {
    const s = raw.replace(/\s+/g, '').replace(/×/g, '*').replace(/÷/g, '/');
    let m = s.match(/^([\d.+\-*/()]+)=\?$/);
    if (m) return calc(m[1]);
    m = s.match(/^\(\)\+([\d.]+)=([\d.]+),/);
    if (m) return round(Number(m[2]) - Number(m[1]));
    m = s.match(/^([\d.]+)-\(\)=([\d.]+),/);
    if (m) return round(Number(m[1]) - Number(m[2]));
    m = s.match(/^解方程:x\+([\d.]+)=([\d.]+),x=\?$/);
    if (m) return round(Number(m[2]) - Number(m[1]));
    m = s.match(/^解方程:([\d.]+)x=([\d.]+),x=\?$/);
    if (m) return round(Number(m[2]) / Number(m[1]));
    m = s.match(/^解方程:([\d.]+)x\+([\d.]+)=([\d.]+),x=\?$/);
    if (m) return round((Number(m[3]) - Number(m[2])) / Number(m[1]));
    m = s.match(/^解方程:([\d.]+)x-([\d.]+)=([\d.]+),x=\?$/);
    if (m) return round((Number(m[3]) + Number(m[2])) / Number(m[1]));
    m = s.match(/^解方程:([\d.]+)\(x\+([\d.]+)\)=([\d.]+),x=\?$/);
    if (m) return round(Number(m[3]) / Number(m[1]) - Number(m[2]));
    m = raw.match(/平行四边形的底是\s*([\d.]+)\s*厘米[,，]高是\s*([\d.]+)\s*厘米/);
    if (m) return round(Number(m[1]) * Number(m[2]));
    m = raw.match(/三角形的底是\s*([\d.]+)\s*米[,，]高是\s*([\d.]+)\s*米/);
    if (m) return round((Number(m[1]) * Number(m[2])) / 2);
    m = raw.match(/梯形的上底是\s*([\d.]+)\s*分米[,，]下底是\s*([\d.]+)\s*分米[,，]高是\s*([\d.]+)\s*分米/);
    if (m) return round(((Number(m[1]) + Number(m[2])) * Number(m[3])) / 2);
    m = raw.match(/有\s*(\d+)[^。]*?送给同学\s*(\d+)[^。]*?还剩/);
    if (m) return Number(m[1]) - Number(m[2]);
    return null;
  };
  const val = solve(stem);
  if (q.querySelector('.multi-actions')) {
    // 综合探究多选题:按题干查找正确选项文本(选项在出题时已被打乱)
    const answers = {
      '下面哪些词语搭配是正确的?选出所有正确的。': ['一只小鸟', '一头大象', '一朵白云'],
      '下面哪些诗句出自李白的《静夜思》?选出所有正确的。': ['床前明月光', '疑是地上霜', '举头望明月'],
      '下面哪些字带有“氵”(三点水),大多和水有关?选出所有正确的。': ['江', '河', '湖'],
      '下面哪些是一组反义词?选出所有正确的。': ['大——小', '上——下', '早——晚'],
      '下面哪些字是整体认读音节?选出所有正确的。': ['知(zhī)', '雨(yǔ)', '云(yún)'],
      'Which words are colours? Choose all the correct answers.': ['red', 'blue', 'green'],
      '下面哪些词语里“行”读 xíng?选出所有正确的。': ['行走', '人行道', '旅行'],
      '下面哪些词语是描写春天的?选出所有正确的。': ['春暖花开', '鸟语花香', '柳绿花红'],
      '下面哪些词语里“假”读 jià?选出所有正确的。': ['放假', '假期', '假日'],
      '下面哪些句子用了比喻的修辞手法?选出所有正确的。': ['月亮像一条弯弯的小船。', '秋风吹过,落叶像一只只蝴蝶飞舞。', '这片草地像一块绿色的地毯。'],
      '下面哪些成语出自中国古代寓言故事?选出所有正确的。': ['守株待兔', '掩耳盗铃', '刻舟求剑'],
      '下面哪些关联词用来表示转折关系?选出所有正确的。': ['虽然……但是……', '尽管……还是……', '……可是……'],
      '下面哪些词语里“降”读 jiàng?选出所有正确的。': ['降落', '降温', '下降'],
      '下面哪些成语和“专心致志”意思相近?选出所有正确的。': ['全神贯注', '聚精会神', '一心一意'],
      '读说明文或记叙文时,下面哪些阅读方法有助于抓准文章主要内容?选出所有正确的。': ['找每段的中心句或关键句', '把起因、经过、结果连起来概括', '圈画反复出现的关键词'],
      '下面哪些词语可以用来形容人物的好品质?选出所有正确的。': ['拾金不昧', '乐于助人', '坚持不懈'],
      'Which sentences are correct? Choose all the correct answers.': ['She goes to school by bus.', 'They go to school by bus.', 'Tom goes to school by bus.'],
      '下面哪些句子把事物当作人来写?选出所有正确的。': ['小草从泥土里探出头来。', '春风轻轻地抚摸着大地。', '鸟儿在枝头唱着欢快的歌。'],
      'Which habits are good for our health? Choose all the correct answers.': ['Drink enough water every day.', 'Do exercise every day.'],
      '下面哪些故事出自《西游记》?选出所有正确的。': ['三打白骨精', '大闹天宫', '三借芭蕉扇'],
      'Which words are colours? Choose all the correct answers.': ['red', 'blue', 'green'],
      'Pick all the colour words below. Choose all the correct answers.': ['yellow', 'purple', 'orange'],
      '下面哪些汉字是按照“先外后内再封口”的笔顺写的?选出所有正确的。': ['回', '国', '园'],
      'Which words are animals? Choose all the correct answers.': ['duck', 'frog', 'tiger'],
      '下面哪些古诗描写了夏天的荷花或池塘?选出所有正确的。': ['《池上》', '《小池》', '《江南》'],
      '下面哪些词语是 AABB 式叠词?选出所有正确的。': ['高高兴兴', '开开心心', '明明白白'],
      '下面哪些诗句出自唐代诗人李白的作品?选出所有正确的。': ['床前明月光', '飞流直下三千尺', '桃花潭水深千尺'],
      'Which words describe the weather? Choose all the correct answers.': ['sunny', 'rainy', 'windy'],
      '下面哪些诗句描写了春天的柳树或春风?选出所有正确的。': ['碧玉妆成一树高', '拂堤杨柳醉春烟', '两个黄鹂鸣翠柳'],
      'Which places can you find in a school? Choose all the correct answers.': ['classroom', 'library', 'playground'],
      '下面哪些古诗描写了秋天的景色?选出所有正确的。': ['《山行》', '《赠刘景文》', '《夜书所见》'],
      'Which sentences are in the present continuous tense (现在进行时)? Choose all the correct answers.': ['She is reading a book.', 'They are playing football.', 'I am drawing a picture.'],
      '下面哪些古诗与中国传统节日有关?选出所有正确的。': ['《元日》', '《清明》', '《九月九日忆山东兄弟》'],
      'Which words are jobs (职业)? Choose all the correct answers.': ['pilot', 'firefighter', 'postman'],
      '下面哪些诗句蕴含着深刻的人生哲理?选出所有正确的。': ['不识庐山真面目,只缘身在此山中', '梅须逊雪三分白,雪却输梅一段香', '欲穷千里目,更上一层楼'],
      'Which verb pairs (原形 → 过去式) are correct? Choose all the correct answers.': ['go → went', 'buy → bought', 'take → took'],
      '下面哪些古诗描写了乡村田园风光?选出所有正确的。': ['《宿新市徐公店》', '《四时田园杂兴(其二十五)》', '《清平乐·村居》'],
      '下面哪些人物出自《水浒传》?选出所有正确的。': ['宋江', '林冲', '武松'],
      '下面哪些诗句抒发了深沉的爱国情怀?选出所有正确的。': ['王师北定中原日,家祭无忘告乃翁', '我劝天公重抖擞,不拘一格降人材', '暖风熏得游人醉,直把杭州作汴州'],
      'Which sentences talk about the future (将来)? Choose all the correct answers.': ['We will visit the museum tomorrow.', 'She is going to learn swimming next week.', 'It will be sunny this Sunday.'],
      '下面哪些诗句描绘了古代儿童天真可爱的形象?选出所有正确的。': ['童孙未解供耕织,也傍桑阴学种瓜', '稚子金盆脱晓冰,彩丝穿取当银钲', '牧童归去横牛背,短笛无腔信口吹'],
    };
    const want = answers[stem];
    const all = [...q.querySelectorAll('.opt')].map((b, i) => ({ i, text: (b.querySelector('.opt-text') || b).textContent.trim() }));
    let indices = want ? all.filter((o) => want.includes(o.text)).map((o) => o.i) : [];
    const solved = !!want && indices.length === want.length;
    if (!indices.length) indices = [0, 1];
    return { kind: 'multi', indices, solved };
  }
  const opts = [...q.querySelectorAll('.opt')].map((b, i) => ({ i, text: (b.querySelector('.opt-text') || b).textContent, ok: !b.disabled && !b.classList.contains('gone') })).filter((o) => o.ok);
  if (opts.length) {
    if (val !== null) {
      const hit = opts.find((o) => {
        const n = toNum(o.text);
        return n !== null && Math.abs(n - val) < 1e-4;
      });
      if (hit) return { kind: 'choice', index: hit.i, solved: true };
    }
    return { kind: 'choice', index: opts[0].i, solved: false };
  }
  if (q.querySelector('.key:not([disabled])')) {
    return { kind: 'input', value: val === null ? '1' : String(val), solved: val !== null };
  }
  return null;
}

async function run(viewport, label) {
  const ctx = await browser.newContext({ viewport, locale: 'zh-CN', timezoneId: middayZone() });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`[${label}] 页面异常:${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`[${label}] 控制台错误:${m.text()}`);
  });
  const shot = async (name) => {
    shotN += 1;
    await page.screenshot({ path: `${OUT}/${String(shotN).padStart(2, '0')}-${label}-${name}.png`, fullPage: true });
  };
  const click = async (sel) => {
    await page.locator(sel).first().click();
    await page.waitForTimeout(160);
  };
  const tag = `${label === '电脑' ? 'pc' : 'mb'}${Date.now().toString(36).slice(-5)}${Math.floor(Math.random() * 90 + 10)}`;

  async function fight(maxSteps = 200) {
    let misses = 0;
    const missed = [];
    for (let i = 0; i < maxSteps; i++) {
      if (await page.locator('.result-hero').count()) {
        if (missed.length) log(`  未解出示例:${missed.join(' | ')}`);
        return { outcome: await page.locator('.result-hero').first().getAttribute('data-outcome'), misses };
      }
      if (!(await page.locator('.battle-wrap').count())) {
        await page.waitForTimeout(200);
        continue;
      }
      const go = page.locator('.why [data-act="go"]');
      if (await go.count()) {
        await go.first().click();
        await page.waitForTimeout(380);
        continue;
      }
      const why = page.locator('.why [data-act="w1"]');
      if (await why.count()) {
        await why.first().click();
        await page.waitForTimeout(320);
        continue;
      }
      const act = await page.evaluate(solveDom);
      if (act) {
        // 1 秒内连续作答会被当成乱点退回;走查里每题停 1.1 秒再答,模拟正常读题节奏
        await page.waitForTimeout(1120);
        const a = (await page.evaluate(solveDom)) || act;
        if (!a.solved) {
          misses += 1;
          if (missed.length < 4) missed.push((await page.locator('#qbox .stem').first().textContent()) || '');
        }
        if (a.kind === 'choice') {
          const loc = page.locator(`#qbox .opt[data-i="${a.index}"]`);
          if ((await loc.count()) && (await loc.isEnabled())) await loc.click();
        } else if (a.kind === 'multi') {
          for (const idx of a.indices) {
            const loc = page.locator(`#qbox .opt[data-i="${idx}"]`);
            if ((await loc.count()) && (await loc.isEnabled())) await loc.click();
          }
          const ok = page.locator('#qbox [data-act="multi-ok"]');
          if ((await ok.count()) && (await ok.isEnabled())) await ok.click();
        } else {
          for (const ch of String(a.value)) {
            const key = page.locator(`#qbox .key[data-k="${ch}"]`);
            if (await key.count()) await key.click();
          }
          const ok = page.locator('#qbox [data-act="ok"]');
          if ((await ok.count()) && (await ok.isEnabled())) await ok.click();
        }
        await page.waitForTimeout(380);
        continue;
      }
      await page.waitForTimeout(220);
    }
    if (missed.length) log(`  未解出示例:${missed.join(' | ')}`);
    return { outcome: null, misses };
  }

  // ---------- 首次进入 ----------
  await page.goto(BASE);
  await page.waitForSelector('#pin1');
  await shot('家长确认');
  await page.fill('#pin1', PIN);
  await page.fill('#pin2', PIN);
  await page.check('#agree');
  await click('[data-act="next"]');
  await page.waitForSelector('[data-act="grade"]');
  // 五个年级都要出现
  for (const g of [1, 2, 3, 4, 5]) {
    if (!(await page.locator(`[data-act="grade"][data-g="${g}"]`).count())) errors.push(`[${label}] 选年级缺少 ${g} 年级`);
  }
  await shot('选年级');
  await click('[data-act="grade"][data-g="2"][data-t="上"]');
  await page.waitForSelector('.meet');
  await shot('认识伙伴');
  await click('[data-act="next"]');
  await shot('起名字');
  await click('[data-act="next"]');
  await click('[data-act="fav"]');
  await page.waitForSelector('.class-card');
  await shot('选职业');
  await click('[data-act="cls"][data-c="sword"]');
  await page.waitForSelector('.hub');
  // 关掉语音朗读:无头浏览器里没有真正的朗读,流程不必等待
  await click('[data-act="voice"]');
  await shot('闯关地图');
  for (const r of ['chn', 'eng', 'poem', 'math']) await click(`[data-act="region"][data-r="${r}"]`);

  // ---------- 二年级上:一关完整战斗(尽量答对,验证胜利、星数与动画可完成) ----------
  await click('.node.next [data-act="stage"]');
  await page.waitForSelector('.qcard .stem', { timeout: 15000 });
  await shot('战斗');
  let res = await fight();
  log(`[${label}] 二年级第一关:${res.outcome},未解出 ${res.misses} 题`);
  if (res.outcome !== 'win') errors.push(`[${label}] 二年级第一关没有获胜(${res.outcome})`);
  await page.waitForTimeout(700);
  await shot('通关结算');
  await click('[data-act="home"]');
  await page.waitForSelector('.hub');

  // ---------- 名册、商城、聊天 ----------
  await click('[data-act="nav"][data-to="wrongbook"]');
  await page.waitForSelector('.kpis');
  await shot('逃跑名册');
  await click('[data-act="nav"][data-to="shop"]');
  await shot('商城');
  for (const t of ['skin', 'home', 'wish', 'weapon']) await click(`[data-act="tab"][data-t="${t}"]`);
  await click('[data-act="nav"][data-to="chat"]');
  await page.fill('#chatin', '我最喜欢恐龙');
  await page.press('#chatin', 'Enter');
  await page.waitForTimeout(350);
  await shot('聊天');

  // ---------- 家长端与二期云端能力 ----------
  await click('[data-act="parent"]');
  await page.fill('#pin', PIN);
  await page.press('#pin', 'Enter');
  await page.waitForSelector('.parent');
  for (const t of ['overview', 'report', 'time', 'voice', 'wish', 'memory', 'data']) {
    await click(`[data-act="tab"][data-t="${t}"]`);
    await shot(`家长-${t}`);
  }
  await click('[data-act="tab"][data-t="cloud"]');
  const hasCloud = await page.locator('[data-act="cloudmode"]').count();
  if (!hasCloud) {
    errors.push(`[${label}] 云端服务未连接,账号页没有出现登录/注册入口`);
  } else {
    await shot('家长-云端未登录');
    await click('[data-act="cloudmode"][data-m="register"]');
    await page.fill('#cu', `e2e_${tag}`);
    await page.fill('#cp', 'Test12345');
    await page.check('#cconsent');
    await click('form[data-act="cregister"] button[type="submit"]');
    await page.waitForSelector('.cloud-head', { timeout: 15000 });
    await click('[data-act="cpush"]');
    await page.waitForFunction(() => document.querySelector('.notice')?.textContent.includes('上传'), null, { timeout: 10000 });
    await shot('家长-云端已登录');
    // 打开自由提问开关并保存(已登录会自动上传存档到云端)
    await click('[data-act="tab"][data-t="time"]');
    await page.check('#fa');
    await click('[data-act="savesw"]');
    await page.waitForTimeout(700);
    await shot('家长-功能开关');
    // 自定义模型配置页:新建一份配置、加载模型(接口不可达时给出清晰错误)、保存并选中
    await click('[data-act="tab"][data-t="model"]');
    await page.waitForSelector('[data-act="mcnew"]');
    await shot('家长-模型配置');
    await click('[data-act="mcnew"]');
    await page.waitForSelector('form[data-act="mcsave"]');
    const setField = async (field, value) => {
      await page.fill(`[data-field="${field}"]`, String(value));
    };
    await setField('name', '走查模型');
    await setField('baseUrl', 'https://api.example.com/v1');
    await setField('apiKey', 'sk-e2e-12345678');
    await setField('model', 'gpt-4o-mini');
    await shot('家长-模型配置表单');
    // 填一个不可达地址测连接测试的错误反馈(不阻塞流程太久)
    await setField('timeoutMs', '3000');
    await click('[data-act="mctestform"]');
    await page.waitForSelector('.mcfg-test', { timeout: 15000 });
    await shot('家长-模型配置测试反馈');
    await setField('baseUrl', 'https://api.openai.com/v1');
    await setField('timeoutMs', '20000');
    // 保存
    await click('form[data-act="mcsave"] button[type="submit"]');
    await page.waitForSelector('.mcfg', { timeout: 15000 });
    await click('[data-act="mcselect"]');
    await page.waitForSelector('.mcfg.on', { timeout: 15000 });
    await shot('家长-模型配置已选中');
    const modelNotice = await page.locator('.notice').textContent();
    log(`[${label}] 模型配置完成:${modelNotice.trim()}`);
    // 取消选择,后续自由提问继续用服务端的 mock 默认配置,不因走查造假的密钥拖慢流程
    await click('[data-act="mcunselect"]');
    await page.waitForFunction(() => !document.querySelector('.mcfg.on'), null, { timeout: 15000 });
  }
  await click('[data-act="tab"][data-t="data"]');
  await click('[data-act="grade"][data-g="5"][data-t="上"]');
  await click('[data-act="tab"][data-t="time"]');
  await page.check('#fd');
  await click('[data-act="savesw"]');
  await page.waitForTimeout(700);
  await click('[data-act="back"]');
  await page.waitForSelector('.hub');
  await shot('五年级地图');

  // ---------- 问墨老师(自由提问) ----------
  if (await page.locator('.cta-ai').count()) {
    await click('.cta-ai');
    await page.waitForSelector('.tutor-page');
    await shot('问墨老师');
    await page.fill('#tutorIn', '为什么月亮会变形状?');
    await page.press('#tutorIn', 'Enter');
    await page.waitForFunction(() => document.querySelectorAll('#tutorLog .msg.tutor:not(.typing)').length >= 2, null, { timeout: 10000 });
    await shot('问墨老师-回答');
    const quota = await page.locator('#tutorQuota').textContent();
    log(`[${label}] 自由提问完成:${quota.trim()}`);
    await click('[data-act="home"]');
    await page.waitForSelector('.hub');
  } else {
    errors.push(`[${label}] 打开自由提问并同步后,地图没有出现“问墨老师”入口`);
  }

  // ---------- 五年级:Boss 战(演示模式下已解锁,验证三阶段与胜利) ----------
  await click('.node.boss [data-act="stage"]');
  await page.waitForSelector('.qcard .stem', { timeout: 15000 });
  await shot('Boss 战');
  res = await fight(260);
  log(`[${label}] 五年级 Boss 战:${res.outcome},未解出 ${res.misses} 题`);
  if (res.outcome !== 'win') errors.push(`[${label}] 五年级 Boss 战没有通关(${res.outcome})`);
  await page.waitForTimeout(700);
  await shot('Boss 结算');
  await ctx.close();
}

try {
  await run({ width: 1280, height: 860 }, '电脑');
  await run({ width: 390, height: 844 }, '手机');
} catch (e) {
  errors.push(`走查中断:${e.message}`);
} finally {
  await browser.close();
}

log(`截图 ${shotN} 张,保存在 ${OUT}/`);
if (errors.length) {
  console.error(`发现 ${errors.length} 个问题:`);
  for (const e of errors) console.error('  ✗', e);
  process.exit(1);
}
log('走查通过:没有页面异常和控制台错误');
