// 服务端接口测试:注册登录、存档同步与冲突、令牌失效、自由提问的安全过滤与额度、静态文件。
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startServer } from '../server/index.mjs';
import { screenQuestion, cleanAnswer, aiConfig, askTutor } from '../server/tutor.mjs';
import { signToken, verifyToken, normalizeUsername, passwordProblem } from '../server/auth.mjs';

let srv;
let dir;
let base;

before(async () => {
  dir = await mkdtemp(join(tmpdir(), 'ppup-test-'));
  srv = await startServer({ dataDir: dir, env: { AI_PROVIDER: 'mock', AI_DAILY_LIMIT: '3', VERSION: 'test123', RATE_REGISTER: '100', RATE_LOGIN: '100' } });
  base = `http://127.0.0.1:${srv.port}`;
});

after(async () => {
  await srv.close();
  await rm(dir, { recursive: true, force: true });
});

async function api(method, path, body, token) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
}

const SAVE = (n) => ({ version: 1, profile: { nickname: '勇敢的小鹿', grade: 2, term: '上' }, settings: {}, wallet: { gold: n } });

test('配置接口:报告账号与自由提问是否开通', async () => {
  const r = await api('GET', '/api/config');
  assert.equal(r.status, 200);
  assert.equal(r.data.accounts, true);
  assert.equal(r.data.ai, true);
  assert.equal(r.data.version, 'test123');
});

test('注册:校验账号、密码与监护人同意,重复注册被拒', async () => {
  assert.equal((await api('POST', '/api/account/register', { username: 'a', password: 'abc12345', consent: true })).status, 400);
  assert.equal((await api('POST', '/api/account/register', { username: 'mama01', password: '12345678', consent: true })).status, 400);
  assert.equal((await api('POST', '/api/account/register', { username: 'mama01', password: 'abc12345' })).status, 400);
  const ok = await api('POST', '/api/account/register', { username: 'Mama01', password: 'abc12345', consent: true });
  assert.equal(ok.status, 200);
  assert.ok(ok.data.token);
  assert.equal(ok.data.account.username, 'mama01');
  assert.equal((await api('POST', '/api/account/register', { username: 'mama01', password: 'abc12345', consent: true })).status, 409);
});

test('登录:密码错误 401,正确返回令牌', async () => {
  assert.equal((await api('POST', '/api/account/login', { username: 'mama01', password: 'wrong123' })).status, 401);
  assert.equal((await api('POST', '/api/account/login', { username: 'nobody', password: 'wrong123' })).status, 401);
  const r = await api('POST', '/api/account/login', { username: 'MAMA01', password: 'abc12345' });
  assert.equal(r.status, 200);
  assert.ok(r.data.token);
});

test('存档:未登录 401;上传、下载、基于旧版本上传冲突 409、强制覆盖', async () => {
  assert.equal((await api('GET', '/api/save')).status, 401);
  const { data } = await api('POST', '/api/account/login', { username: 'mama01', password: 'abc12345' });
  const t = data.token;
  const empty = await api('GET', '/api/save', null, t);
  assert.equal(empty.data.save, null);
  assert.equal(empty.data.rev, 0);
  assert.equal((await api('PUT', '/api/save', { save: { nope: 1 }, baseRev: 0 }, t)).status, 400);
  const up = await api('PUT', '/api/save', { save: SAVE(10), baseRev: 0 }, t);
  assert.equal(up.status, 200);
  assert.equal(up.data.rev, 1);
  const down = await api('GET', '/api/save', null, t);
  assert.equal(down.data.save.wallet.gold, 10);
  const stale = await api('PUT', '/api/save', { save: SAVE(5), baseRev: 0 }, t);
  assert.equal(stale.status, 409);
  assert.equal(stale.data.rev, 1);
  const forced = await api('PUT', '/api/save', { save: SAVE(5), baseRev: 0, force: true }, t);
  assert.equal(forced.data.rev, 2);
});

test('改密码后旧令牌失效', async () => {
  await api('POST', '/api/account/register', { username: 'baba02', password: 'abc12345', consent: true });
  const { data } = await api('POST', '/api/account/login', { username: 'baba02', password: 'abc12345' });
  const old = data.token;
  const ch = await api('POST', '/api/account/password', { old: 'abc12345', password: 'xyz98765' }, old);
  assert.equal(ch.status, 200);
  assert.equal((await api('GET', '/api/account', null, old)).status, 401);
  assert.equal((await api('GET', '/api/account', null, ch.data.token)).status, 200);
});

test('自由提问:安全过滤、正常回答、每日额度', async () => {
  await api('POST', '/api/account/register', { username: 'nainai03', password: 'abc12345', consent: true });
  const { data } = await api('POST', '/api/account/login', { username: 'nainai03', password: 'abc12345' });
  const t = data.token;
  assert.equal((await api('POST', '/api/tutor/ask', { question: '为什么天是蓝的' })).status, 401);
  // 家长没打开开关时拒绝
  assert.equal((await api('POST', '/api/tutor/ask', { question: '为什么天是蓝的', grade: 2 }, t)).status, 403);
  await api('PUT', '/api/save', { save: { ...SAVE(1), settings: { aiTutor: true } }, baseRev: 0 }, t);
  const pi = await api('POST', '/api/tutor/ask', { question: '我家住在幸福小区5号楼', grade: 2 }, t);
  assert.equal(pi.data.blocked, true);
  assert.equal(pi.data.reason, 'personal');
  const sad = await api('POST', '/api/tutor/ask', { question: '有人欺负我', grade: 2 }, t);
  assert.equal(sad.data.flag, 'distress');
  for (let i = 0; i < 3; i++) {
    const r = await api('POST', '/api/tutor/ask', { question: `为什么月亮会变${i}`, grade: 2, subject: 'chn' }, t);
    assert.equal(r.status, 200, JSON.stringify(r.data));
    assert.ok(r.data.answer.length > 5);
    assert.equal(r.data.left, 2 - i);
  }
  const over = await api('POST', '/api/tutor/ask', { question: '再问一个', grade: 2 }, t);
  assert.equal(over.status, 429);
});

test('登录限流:同一账号短时间内尝试太多次返回 429', async () => {
  const d2 = await mkdtemp(join(tmpdir(), 'ppup-rl-'));
  const s2 = await startServer({ dataDir: d2, env: { RATE_LOGIN: '2', RATE_REGISTER: '1' } });
  const b2 = `http://127.0.0.1:${s2.port}`;
  const post = (p, body) => fetch(b2 + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  assert.equal((await post('/api/account/register', { username: 'rl01', password: 'abc12345', consent: true })).status, 200);
  assert.equal((await post('/api/account/register', { username: 'rl02', password: 'abc12345', consent: true })).status, 429);
  for (let i = 0; i < 2; i++) assert.equal((await post('/api/account/login', { username: 'rl01', password: 'bad12345' })).status, 401);
  assert.equal((await post('/api/account/login', { username: 'rl01', password: 'abc12345' })).status, 429);
  const cfg = await (await fetch(`${b2}/api/config`)).json();
  assert.equal(cfg.ai, false);
  await s2.close();
  await rm(d2, { recursive: true, force: true });
});

test('家长关闭自由提问后接口拒绝', async () => {
  await api('POST', '/api/account/register', { username: 'yeye04', password: 'abc12345', consent: true });
  const { data } = await api('POST', '/api/account/login', { username: 'yeye04', password: 'abc12345' });
  await api('PUT', '/api/save', { save: { ...SAVE(1), settings: { aiTutor: false } }, baseRev: 0 }, data.token);
  assert.equal((await api('POST', '/api/tutor/ask', { question: '为什么', grade: 2 }, data.token)).status, 403);
});

test('删除账号需要密码,删除后不能再登录', async () => {
  await api('POST', '/api/account/register', { username: 'del05', password: 'abc12345', consent: true });
  const { data } = await api('POST', '/api/account/login', { username: 'del05', password: 'abc12345' });
  assert.equal((await api('POST', '/api/account/delete', { password: 'nope1234' }, data.token)).status, 401);
  assert.equal((await api('POST', '/api/account/delete', { password: 'abc12345' }, data.token)).status, 200);
  assert.equal((await api('POST', '/api/account/login', { username: 'del05', password: 'abc12345' })).status, 401);
});

test('静态文件:首页、脚本、版本号;越界路径回到首页', async () => {
  const home = await fetch(`${base}/`);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /星光秘境/);
  const js = await fetch(`${base}/src/js/main.js`);
  assert.equal(js.status, 200);
  assert.match(js.headers.get('content-type'), /javascript/);
  assert.equal((await fetch(`${base}/src/js/nope.js`)).status, 404);
  assert.equal((await (await fetch(`${base}/version.txt`)).text()).trim(), 'test123');
  const evil = await fetch(`${base}/server/auth.mjs`);
  assert.match(await evil.text(), /<!DOCTYPE html>/i);
  assert.equal((await fetch(`${base}/api/nope`)).status, 404);
});

test('静态文件:带 ETag,重复请求命中 304,支持 gzip 且内容一致', async () => {
  // 注意:Node 自带 fetch 默认会带 accept-encoding 并自动解压,所以要显式指定编码
  const first = await fetch(`${base}/src/js/main.js`, { headers: { 'accept-encoding': 'identity' } });
  const etag = first.headers.get('etag');
  assert.ok(etag, '应返回 ETag');
  assert.match(first.headers.get('cache-control') || '', /no-cache/);
  assert.equal(first.headers.get('content-encoding'), null);
  const again = await fetch(`${base}/src/js/main.js`, { headers: { 'if-none-match': etag, 'accept-encoding': 'identity' } });
  assert.equal(again.status, 304);
  assert.equal(await again.text(), '');
  const gz = await fetch(`${base}/src/js/main.js`, { headers: { 'accept-encoding': 'gzip' } });
  assert.equal(gz.status, 200);
  assert.equal(gz.headers.get('content-encoding'), 'gzip');
  assert.match(gz.headers.get('vary') || '', /accept-encoding/);
  const plain = await first.text();
  const zipped = await gz.text();
  assert.equal(zipped, plain, '解压后的内容应与未压缩一致');
  // 304 不应带响应体,HEAD 也不带
  const head = await fetch(`${base}/src/js/main.js`, { method: 'HEAD', headers: { 'accept-encoding': 'identity' } });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
});

test('存档下载:大响应按需 gzip,小响应不压缩', async () => {
  await api('POST', '/api/account/register', { username: 'gz06', password: 'abc12345', consent: true });
  const { data } = await api('POST', '/api/account/login', { username: 'gz06', password: 'abc12345' });
  const big = { ...SAVE(1), history: Array.from({ length: 400 }, (_, i) => ({ day: `2026-01-${i}`, right: 20, total: 25 })) };
  await api('PUT', '/api/save', { save: big, baseRev: 0 }, data.token);
  const res = await fetch(`${base}/api/save`, { headers: { authorization: `Bearer ${data.token}`, 'accept-encoding': 'gzip' } });
  assert.equal(res.headers.get('content-encoding'), 'gzip');
  const body = await res.json();
  assert.equal(body.save.history.length, 400);
  const small = await fetch(`${base}/api/config`, { headers: { 'accept-encoding': 'gzip' } });
  assert.equal(small.headers.get('content-encoding'), null);
});

test('工具函数:令牌签名与过期、账号与密码规则、问题过滤、回答清理', () => {
  const tok = signToken('s'.repeat(32), { fid: 'abc', pv: 0 }, 1000);
  assert.equal(verifyToken('s'.repeat(32), tok, 2000).fid, 'abc');
  assert.equal(verifyToken('t'.repeat(32), tok, 2000), null);
  assert.equal(verifyToken('s'.repeat(32), tok, 1000 + 31 * 86400000), null);
  assert.equal(normalizeUsername(' 13800000000 '), '13800000000');
  assert.equal(normalizeUsername('a b'), null);
  assert.ok(passwordProblem('abcdefgh'));
  assert.equal(passwordProblem('abcd1234'), null);
  assert.equal(screenQuestion('').ok, false);
  assert.equal(screenQuestion('我的电话是13812345678').reason, 'personal');
  assert.equal(screenQuestion('三角形的面积怎么算').ok, true);
  assert.equal(cleanAnswer('**加粗** 看 https://x.com 这里'), '加粗 看  这里');
  assert.ok(cleanAnswer('长'.repeat(400)).length <= 221);
  assert.equal(aiConfig({}), null);
  assert.equal(aiConfig({ AI_API_KEY: 'k' }).provider, 'gemini');
  assert.equal(aiConfig({ AI_PROVIDER: 'openai', AI_API_KEY: 'k' }), null);
  assert.equal(aiConfig({ AI_PROVIDER: 'openai', AI_API_KEY: 'k', AI_BASE_URL: 'https://x/v1/' }).baseUrl, 'https://x/v1');
});

test('大模型调用:按接口格式解析回答', async () => {
  const gem = async (url, opt) => {
    assert.match(url, /\/interactions$/);
    const body = JSON.parse(opt.body);
    assert.equal(body.store, false);
    assert.match(body.system_instruction, /墨老师/);
    return { ok: true, json: async () => ({ steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text: '先想想**底**和高。' }] }] }) };
  };
  assert.equal(await askTutor(aiConfig({ AI_API_KEY: 'k' }), { question: '面积', grade: 5 }, gem), '先想想底和高。');
  const oa = async (url) => {
    assert.match(url, /\/chat\/completions$/);
    return { ok: true, json: async () => ({ choices: [{ message: { content: '试试凑十法。' } }] }) };
  };
  assert.equal(await askTutor(aiConfig({ AI_PROVIDER: 'openai', AI_API_KEY: 'k', AI_BASE_URL: 'https://x/v1' }), { question: '9+5', grade: 1 }, oa), '试试凑十法。');
  const bad = async () => ({ ok: false, status: 500 });
  await assert.rejects(askTutor(aiConfig({ AI_API_KEY: 'k' }), { question: 'x', grade: 1 }, bad));
});
