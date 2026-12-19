// 性能探针:量化首屏加载、请求与传输体积、热点函数耗时、战斗帧率与长任务、存档写入成本。
// 用法:npm run perf(需要本机有 Chrome/Chromium;可用 CHROMIUM 指定路径)
// 输出 JSON 报告到 perf-report.json,并在控制台打印关键指标,便于优化前后对比。
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { startServer } from '../server/index.mjs';

const CANDIDATES = [
  process.env.CHROMIUM,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
].filter(Boolean);
const executablePath = CANDIDATES.find((p) => existsSync(p));
if (!executablePath) {
  console.error('找不到 Chrome/Chromium,请用 CHROMIUM 环境变量指定路径');
  process.exit(1);
}

const dataDir = join(tmpdir(), `ppup-perf-${Date.now()}`);
mkdirSync(dataDir, { recursive: true });
const { port, close } = await startServer({ root: process.cwd(), dataDir, port: 0, host: '127.0.0.1', env: { ...process.env, AI_PROVIDER: 'mock', RATE_REGISTER: '200', RATE_LOGIN: '200' } });
const BASE = `http://127.0.0.1:${port}/`;

const browser = await chromium.launch({ executablePath, args: ['--no-sandbox', '--lang=zh-CN'] });
const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, timezoneId: 'Asia/Shanghai', locale: 'zh-CN' });
const page = await context.newPage();

const requests = [];
page.on('response', async (res) => {
  const url = res.url();
  if (!url.startsWith(BASE)) return;
  let size = 0;
  try {
    size = Number(res.headers()['content-length'] || 0) || (await res.body()).length;
  } catch (_) {
    size = 0;
  }
  requests.push({ url: url.slice(BASE.length), status: res.status(), size, type: res.headers()['content-type'] || '', enc: res.headers()['content-encoding'] || '', cache: res.headers()['cache-control'] || '', etag: !!res.headers()['etag'] });
});

// 冷启动:清空缓存与本地存储,量首屏
const t0 = Date.now();
await page.goto(BASE, { waitUntil: 'load' });
await page.waitForSelector('.onboard, .page', { timeout: 15000 });
const coldMs = Date.now() - t0;
const coldRequests = requests.splice(0);

// 建立存档并进入地图
await page.evaluate(async () => {
  const E = await import('/src/js/engine.js');
  const state = await import('/src/js/state.js');
  const save = E.createSave({ grade: 2, term: '上', nickname: '小测', classId: 'sword', favorite: '恐龙', pinHash: 'x', now: Date.now() });
  localStorage.setItem('ppup.save.v1', JSON.stringify(save));
  void state;
});
await page.reload({ waitUntil: 'load' });
await page.waitForSelector('.page.hub', { timeout: 15000 });
const warmMs = Date.now() - t0 - coldMs;
const warmRequests = requests.splice(0);

// 热启动:再刷一次,看缓存命中
const tWarm2 = Date.now();
await page.reload({ waitUntil: 'load' });
await page.waitForSelector('.page.hub', { timeout: 15000 });
const warm2Ms = Date.now() - tWarm2;
const warm2Requests = requests.splice(0);

// 热点函数微基准(直接在页面里 import 模块计时)
const micro = await page.evaluate(async () => {
  const art = await import('/src/js/art.js');
  const ui = await import('/src/js/ui.js');
  const E = await import('/src/js/engine.js');
  const idx = await import('/src/js/content/index.js');
  const util = await import('/src/js/util.js');
  const bench = (fn, n) => {
    const s = performance.now();
    for (let i = 0; i < n; i++) fn(i);
    return Number(((performance.now() - s) / n).toFixed(4));
  };
  const rng = util.makeRng(7);
  const save = E.createSave({ grade: 2, term: '上', nickname: '小测', classId: 'sword', favorite: '恐龙', pinHash: 'x', now: Date.now() });
  // 造一个“用了一学期”的大存档
  for (let i = 0; i < 480; i++) save.ledger.push({ t: Date.now() - i * 1000, cur: 'gold', delta: 3, reason: '答对题目', balance: i });
  for (let i = 0; i < 400; i++) save.dialogueLog.push({ t: Date.now() - i * 1000, role: 'star', text: '对啦!'.repeat(8), source: 'script' });
  for (let i = 0; i < 60; i++) E.dayRecord(save, Date.now() - i * 86400000);
  for (const k of idx.COURSES.g2.KNOWLEDGE_POINTS) save.mastery[k.id] = { score: 55, last: Date.now() - 3 * 86400000, solid: false };
  const stage = idx.COURSES.g2.REGIONS[2].stages[0];
  const out = {};
  out.portrait = bench(() => art.portrait('tutor', 'happy'), 300);
  out.heroArt = bench(() => art.heroArt('sword'), 200);
  out.monsterSvg = bench(() => art.monsterSvg('字母海盗', { boss: false, hpRatio: 0.6, phase: 1 }), 200);
  out.regionScene = bench(() => art.regionScene('eng'), 100);
  out.clockFace = bench(() => art.clockFace(3, 30), 200);
  out.stringifySave = bench(() => JSON.stringify(save), 200);
  out.storeWrite = bench(() => localStorage.setItem('ppup.perf.tmp', JSON.stringify(save)), 100);
  localStorage.removeItem('ppup.perf.tmp');
  // 页面切换耗时:整页重绘 + 事件绑定
  const c = await import('/src/js/ctx.js');
  c.ctx.save = save;
  const hub = await import('/src/js/screens/hub.js');
  void hub;
  const t1 = performance.now();
  for (let i = 0; i < 20; i++) c.go('hub');
  out.mountHub = Number(((performance.now() - t1) / 20).toFixed(3));
  out.hubActNodes = document.querySelectorAll('[data-act]').length;
  const battleMod = await import('/src/js/screens/battle.js');
  void battleMod;
  const t2 = performance.now();
  for (let i = 0; i < 10; i++) c.go('battle', idx.COURSES.g2.REGIONS[2].stages[0].id);
  out.mountBattle = Number(((performance.now() - t2) / 10).toFixed(3));
  out.battleActNodes = document.querySelectorAll('[data-act]').length;
  c.ctx.battle = null;
  c.go('hub');
  out.buildPlan = bench(() => E.buildPlan(save, stage, rng, Date.now(), 10), 300);
  out.dueWrongs = bench(() => E.dueWrongs(save, Date.now(), true), 300);
  out.dayRecord = bench(() => E.dayRecord(save, Date.now()), 300);
  out.masteryReport = bench(() => E.masteryReport(save), 300);
  out.appBar = bench(() => ui.appBar('hub'), 200);
  out.pickQuestion = bench(() => E.pickQuestion(save, 'g2.chn.words', 2, new Set(), rng, Date.now()), 300);
  out.generateQuestion = bench(() => E.pickQuestion(save, 'g2.math.addsub', 3, new Set(), rng, Date.now()), 300);
  out.saveBytes = JSON.stringify(save).length;
  void idx;
  return out;
});

// 进入战斗,量空闲帧率与长任务
await page.evaluate(() => {
  document.querySelector('[data-act="stage"]')?.click();
});
await page.waitForSelector('.battle-wrap', { timeout: 15000 });
const battle = await page.evaluate(async () => {
  const frames = await new Promise((resolve) => {
    let n = 0;
    const start = performance.now();
    const tick = () => {
      n += 1;
      if (performance.now() - start < 3000) requestAnimationFrame(tick);
      else resolve({ fps: Number(((n * 1000) / (performance.now() - start)).toFixed(1)) });
    };
    requestAnimationFrame(tick);
  });
  const paint = performance.getEntriesByType('paint').map((p) => ({ name: p.name, t: Math.round(p.startTime) }));
  const nodes = document.querySelectorAll('*').length;
  const svgNodes = document.querySelectorAll('svg *').length;
  const anim = document.getAnimations().length;
  return { ...frames, paint, nodes, svgNodes, anim };
});

const report = {
  when: new Date().toISOString(),
  coldMs,
  warmMs,
  warm2Ms,
  coldRequests: { count: coldRequests.length, bytes: coldRequests.reduce((a, r) => a + r.size, 0), list: coldRequests },
  warmRequests: { count: warmRequests.length, bytes: warmRequests.reduce((a, r) => a + r.size, 0), cached304: warmRequests.filter((r) => r.status === 304).length },
  warm2Requests: { count: warm2Requests.length, bytes: warm2Requests.reduce((a, r) => a + r.size, 0), cached304: warm2Requests.filter((r) => r.status === 304).length },
  micro,
  battle,
};

writeFileSync('perf-report.json', JSON.stringify(report, null, 2));
console.log('== 性能探针 ==');
console.log(`冷启动首屏 ${coldMs} ms,请求 ${report.coldRequests.count} 个,传输 ${(report.coldRequests.bytes / 1024).toFixed(1)} KB`);
console.log(`二次加载 ${warm2Ms} ms,请求 ${report.warm2Requests.count} 个,传输 ${(report.warm2Requests.bytes / 1024).toFixed(1)} KB,304 命中 ${report.warm2Requests.cached304}`);
console.log('热点函数平均耗时(ms):');
for (const [k, v] of Object.entries(micro)) console.log(`  ${k}: ${v}`);
console.log(`战斗空闲帧率 ${battle.fps} fps,DOM 节点 ${battle.nodes}(其中 SVG ${battle.svgNodes}),活动动画 ${battle.anim}`);
console.log('首屏绘制:', battle.paint);

await browser.close();
await close();
rmSync(dataDir, { recursive: true, force: true });
