// 浏览器走查(在流水线里运行,不在本地运行):用测试数据走完主要流程,逐页截图,页面报错或卡住就失败。
// 用法:BASE=http://127.0.0.1:8080/ CHROMIUM=/usr/bin/chromium node tests/e2e/smoke.mjs
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE || 'http://127.0.0.1:8080/';
const OUT = process.env.SHOTS || 'e2e-shots';
const PIN = '2468'; // 走查专用的测试密码,只存在于这次运行的临时浏览器里
mkdirSync(OUT, { recursive: true });

const errors = [];
const log = (...a) => console.log('·', ...a);
let shotN = 0;

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--no-sandbox', '--lang=zh-CN'] });

// 应用只在每天 7:00-21:00 开放:选一个此刻是中午的时区,保证任何时间运行都能进入地图
function middayZone() {
  let off = (12 - new Date().getUTCHours() + 24) % 24;
  if (off > 12) off -= 24;
  return off >= 0 ? `Etc/GMT-${off}` : `Etc/GMT+${-off}`;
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
    await page.waitForTimeout(150);
  };

  // ---------- 首次进入 ----------
  await page.goto(BASE);
  await page.waitForSelector('#pin1');
  await shot('家长确认');
  await page.fill('#pin1', PIN);
  await page.fill('#pin2', PIN);
  await page.check('#agree');
  await click('[data-act="next"]');
  await page.waitForSelector('[data-act="grade"]');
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
  // 关掉声音:无头浏览器里没有真正的朗读,流程不必等待
  await click('[data-act="voice"]');
  await shot('闯关地图');
  for (const r of ['chn', 'eng', 'poem', 'math']) {
    await click(`[data-act="region"][data-r="${r}"]`);
  }

  // ---------- 一关完整战斗 ----------
  async function fight(maxSteps = 80) {
    for (let i = 0; i < maxSteps; i++) {
      if (await page.locator('.result-hero').count()) return true;
      const go = page.locator('.why [data-act="go"]');
      if (await go.count()) {
        await go.first().click();
        continue;
      }
      const why = page.locator('.why [data-act="w1"]');
      if (await why.count()) {
        await why.first().click();
        await page.waitForTimeout(200);
        continue;
      }
      const opt = page.locator('.opt:not([disabled])');
      if (await opt.count()) {
        await opt.first().click();
        await page.waitForTimeout(300);
        continue;
      }
      const key = page.locator('.key');
      if (await key.count()) {
        await page.locator('.key[data-k="1"]').click();
        await page.locator('[data-act="ok"]').click();
        await page.waitForTimeout(300);
        continue;
      }
      await page.waitForTimeout(400);
    }
    return false;
  }
  await click('[data-act="stage"]');
  await page.waitForSelector('.qcard .stem', { timeout: 15000 });
  await shot('战斗');
  if (!(await fight())) errors.push(`[${label}] 第一关在限定步数内没有结束`);
  await shot('结算');
  await click('[data-act="home"]');
  await page.waitForSelector('.hub');

  // ---------- 名册、商城、聊天 ----------
  await click('[data-act="nav"][data-to="wrongbook"]');
  await page.waitForSelector('.kpis');
  await shot('逃跑名册');
  if (await page.locator('[data-act="fight"]').count()) {
    await click('[data-act="fight"]');
    await page.waitForSelector('.qcard .stem', { timeout: 15000 });
    if (!(await fight(30))) errors.push(`[${label}] 名册回访没有结束`);
    await shot('名册回访结算');
    await click('[data-act="home"]');
  }
  await click('[data-act="nav"][data-to="shop"]');
  await shot('商城');
  for (const t of ['skin', 'home', 'wish', 'weapon']) await click(`[data-act="tab"][data-t="${t}"]`);
  await click('[data-act="nav"][data-to="chat"]');
  await page.fill('#chatin', '我最喜欢恐龙');
  await page.press('#chatin', 'Enter');
  await page.waitForTimeout(300);
  await shot('聊天');

  // ---------- 家长端 ----------
  await click('[data-act="parent"]');
  await page.fill('#pin', PIN);
  await page.press('#pin', 'Enter');
  await page.waitForSelector('.parent');
  for (const t of ['overview', 'report', 'time', 'voice', 'wish', 'memory', 'data']) {
    await click(`[data-act="tab"][data-t="${t}"]`);
    await shot(`家长-${t}`);
  }
  // 添加一个心愿、打开演示模式、切到五年级
  await click('[data-act="tab"][data-t="wish"]');
  await page.fill('#wt', '周末去科技馆');
  await page.fill('#wp', '100');
  await click('[data-act="wishadd"]');
  await click('[data-act="tab"][data-t="time"]');
  await page.check('#fd');
  await click('[data-act="savesw"]');
  await click('[data-act="tab"][data-t="data"]');
  await click('[data-act="grade"][data-g="5"][data-t="上"]');
  await click('[data-act="back"]');
  await page.waitForSelector('.hub');
  await shot('五年级地图');

  // ---------- 五年级:Boss 关(演示模式下已解锁) ----------
  await click('.node.boss [data-act="stage"]');
  await page.waitForSelector('.qcard .stem', { timeout: 15000 });
  await shot('Boss 战');
  if (!(await fight(120))) errors.push(`[${label}] Boss 关在限定步数内没有结束`);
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
