// 服务端接口测试:注册登录、存档同步与冲突、令牌失效、自由提问的安全过滤与额度、静态文件。
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startServer } from '../server/index.mjs';
import { screenQuestion, cleanAnswer, aiConfig, askTutor } from '../server/tutor.mjs';
import { signToken, verifyToken, normalizeUsername, passwordProblem, encryptSecret, decryptSecret } from '../server/auth.mjs';
import { normalizeBaseUrl, normalizeConfigInput, publicConfig, runtimeConfig, activeCustomConfig, listModels, testConnection, ModelError, isPrivateIp, assertSafeUrl } from '../server/modelconfig.mjs';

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

// ================= 自定义模型配置 =================

const MC_BASE = { name: '我的模型', protocol: 'openai', model: 'gpt-4o-mini', baseUrl: 'https://api.example.com/v1', apiKey: 'sk-test-12345678' };

const mkRes = (status, payload, { raw } = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  text: async () => (raw !== undefined ? raw : JSON.stringify(payload)),
  json: async () => {
    if (raw !== undefined) throw new Error('not json');
    return payload;
  },
});

test('模型配置校验:接口地址规整与非法格式', () => {
  assert.equal(normalizeBaseUrl('openai', 'https://api.example.com').baseUrl, 'https://api.example.com/v1');
  assert.equal(normalizeBaseUrl('openai', 'https://api.example.com/v1//').baseUrl, 'https://api.example.com/v1');
  assert.equal(normalizeBaseUrl('openai', 'https://example.com/compatible-mode/v1').baseUrl, 'https://example.com/compatible-mode/v1');
  assert.equal(normalizeBaseUrl('openai', 'https://example.com/custom').baseUrl, 'https://example.com/custom');
  assert.equal(normalizeBaseUrl('anthropic', 'https://api.anthropic.com').baseUrl, 'https://api.anthropic.com/v1');
  assert.equal(normalizeBaseUrl('anthropic', 'https://proxy.example.com/api').baseUrl, 'https://proxy.example.com/api/v1');
  assert.equal(normalizeBaseUrl('http', 'http://127.0.0.1:8080/v1').baseUrl, 'http://127.0.0.1:8080/v1');
  for (const bad of ['', '   ', 'api.example.com', 'ftp://x.com', 'https://x.com/v1?key=1', 'https://x.com/v1#a', 'https://user:pass@x.com/v1', 'https://x .com/v1', `https://x.com/${'a'.repeat(300)}`]) {
    assert.equal(normalizeBaseUrl('openai', bad).ok, false, `应判为非法地址:${JSON.stringify(bad).slice(0, 40)}`);
  }
  assert.equal(normalizeBaseUrl('openai', 'ftp://x.com').error.code, 'bad_url');
});

test('模型配置校验:必填项、格式、范围、重复标识与编辑保留密钥', () => {
  const ok = normalizeConfigInput(MC_BASE, {});
  assert.equal(ok.ok, true);
  assert.equal(ok.config.baseUrl, 'https://api.example.com/v1');
  assert.equal(ok.config.connection.timeoutMs, 20000);
  assert.equal(ok.config.connection.retries, 0);
  assert.equal(ok.config.params.temperature, 0.4);
  assert.equal(ok.config.params.maxTokens, 400);
  assert.equal(ok.config.params.topP, 1);
  assert.match(ok.config.id, /^mc_[a-f0-9]{16}$/);

  const code = (body, opts) => {
    const r = normalizeConfigInput(body, opts);
    return r.ok ? 'ok' : r.error.code;
  };
  assert.equal(code(null), 'bad_config');
  assert.equal(code({ ...MC_BASE, name: '' }), 'bad_name');
  assert.equal(code({ ...MC_BASE, name: 'a'.repeat(31) }), 'bad_name');
  assert.equal(code({ ...MC_BASE, name: '坏\u0001名字' }), 'bad_name');
  assert.equal(code({ ...MC_BASE, protocol: 'gemini' }), 'bad_protocol');
  assert.equal(code({ ...MC_BASE, model: '' }), 'bad_model');
  assert.equal(code({ ...MC_BASE, model: 'gpt 4' }), 'bad_model');
  assert.equal(code({ ...MC_BASE, baseUrl: '' }), 'bad_url');
  assert.equal(code({ ...MC_BASE, baseUrl: 'nope' }), 'bad_url');
  assert.equal(code({ ...MC_BASE, apiKey: '' }), 'bad_key');
  assert.equal(code({ ...MC_BASE, apiKey: 'sk bad key' }), 'bad_key');
  assert.equal(code({ ...MC_BASE, connection: { timeoutMs: 100 } }), 'bad_timeout');
  assert.equal(code({ ...MC_BASE, connection: { timeoutMs: 20000.5 } }), 'bad_timeout');
  assert.equal(code({ ...MC_BASE, connection: { retries: 4 } }), 'bad_retries');
  assert.equal(code({ ...MC_BASE, connection: { headers: { Authorization: 'x' } } }), 'bad_headers');
  assert.equal(code({ ...MC_BASE, connection: { headers: { 'bad name': 'x' } } }), 'bad_headers');
  assert.equal(code({ ...MC_BASE, connection: { headers: { 'X-A': 'a\r\nb' } } }), 'bad_headers');
  assert.equal(code({ ...MC_BASE, connection: { headers: { 'X-Ok': '1' } } }), 'ok');
  assert.equal(code({ ...MC_BASE, params: { temperature: 2.5 } }), 'bad_param');
  assert.equal(code({ ...MC_BASE, params: { maxTokens: 10 } }), 'bad_param');
  assert.equal(code({ ...MC_BASE, params: { topP: 1.2 } }), 'bad_param');

  const saved = ok.config;
  // 同名(忽略大小写)拒绝
  assert.equal(code({ ...MC_BASE, name: '我的模型', model: 'gpt-4o' }, { existingList: [saved] }), 'duplicate_name');
  // 显示名称查重忽略大小写
  assert.equal(code({ ...MC_BASE, name: 'my model', model: 'other-model' }, { existingList: [{ ...saved, name: 'My Model' }] }), 'duplicate_name');
  // 同「协议 + 地址 + 模型」拒绝
  assert.equal(code({ ...MC_BASE, name: '另一个名字' }, { existingList: [saved] }), 'duplicate_model');
  assert.equal(code({ ...MC_BASE, name: '另一个名字', model: 'gpt-4o' }, { existingList: [saved] }), 'ok');
  // 编辑自身不算重复;密钥留空沿用旧值;创建时间保留
  const edited = normalizeConfigInput({ ...MC_BASE, name: '改名了', apiKey: '' }, { existing: saved, existingList: [saved] });
  assert.equal(edited.ok, true);
  assert.equal(edited.config.id, saved.id);
  assert.equal(edited.config.apiKey, MC_BASE.apiKey);
  assert.equal(edited.config.createdAt, saved.createdAt);
  assert.equal(edited.config.name, '改名了');
  // 编辑时换了新密钥
  const rotated = normalizeConfigInput({ ...MC_BASE, apiKey: 'sk-new-key-9999' }, { existing: saved, existingList: [saved] });
  assert.equal(rotated.config.apiKey, 'sk-new-key-9999');
});

test('模型配置:脱敏视图、运行时兜底与当前选中配置解析', () => {
  const saved = normalizeConfigInput({ ...MC_BASE, connection: { timeoutMs: 15000, retries: 1, headers: { 'X-Tenant': 't1' } }, params: { temperature: 0.2, maxTokens: 300, topP: 0.9 } }, {}).config;
  const view = publicConfig(saved);
  assert.equal('apiKey' in view, false);
  assert.equal(JSON.stringify(view).includes(MC_BASE.apiKey), false);
  assert.equal(view.hasKey, true);
  assert.equal(view.keyHint, '••••5678');
  assert.equal(view.connection.timeoutMs, 15000);
  assert.equal(view.connection.headers['X-Tenant'], 't1');
  assert.equal(view.params.topP, 0.9);

  const rt = runtimeConfig(saved);
  assert.equal(rt.ok, true);
  assert.equal(rt.cfg.provider, 'openai');
  assert.equal(rt.cfg.key, MC_BASE.apiKey);
  assert.equal(rt.cfg.timeoutMs, 15000);
  assert.equal(runtimeConfig(null).ok, false);
  assert.equal(runtimeConfig({ ...saved, baseUrl: 'ftp://bad' }).ok, false);
  assert.equal(runtimeConfig({ ...saved, apiKey: '' }).ok, false);

  assert.equal(activeCustomConfig({}).code, 'none');
  assert.equal(activeCustomConfig({ activeModelConfigId: 'mc_x', modelConfigs: [] }).code, 'not_found');
  assert.equal(activeCustomConfig({ activeModelConfigId: 'mc_x', modelConfigs: [{ ...saved, id: 'mc_x', baseUrl: 'bad url' }] }).code, 'bad_url');
  const act = activeCustomConfig({ activeModelConfigId: saved.id, modelConfigs: [saved] });
  assert.equal(act.ok, true);
  assert.equal(act.id, saved.id);
  assert.equal(act.cfg.model, 'gpt-4o-mini');
});

test('模型配置:加载模型列表与连接测试(OpenAI / Anthropic 协议及各类错误)', async () => {
  const oa = runtimeConfig(normalizeConfigInput(MC_BASE, {}).config).cfg;
  let seen = null;
  const fakeModels = async (url, opt) => {
    seen = { url, opt };
    return mkRes(200, { data: [{ id: 'gpt-4o-mini' }, { id: 'gpt-4o', display_name: 'GPT-4o' }, 'gpt-4o-mini'] });
  };
  const list = await listModels(oa, fakeModels);
  assert.equal(seen.url, 'https://api.example.com/v1/models');
  assert.equal(seen.opt.method, 'GET');
  assert.equal(seen.opt.headers.authorization, `Bearer ${MC_BASE.apiKey}`);
  assert.deepEqual(list.map((m) => m.id), ['gpt-4o', 'gpt-4o-mini']);
  assert.equal(list[0].name, 'GPT-4o');

  const anKey = 'sk-ant-test-0001';
  const an = runtimeConfig(normalizeConfigInput({ ...MC_BASE, name: 'Claude', protocol: 'anthropic', model: 'claude-3-5-sonnet-20241022', baseUrl: 'https://api.anthropic.com', apiKey: anKey }, {}).config).cfg;
  assert.equal(an.baseUrl, 'https://api.anthropic.com/v1');
  const fakeAn = async (url, opt) => {
    seen = { url, opt };
    return mkRes(200, { models: [{ id: 'claude-3-5-sonnet-20241022', display_name: 'Claude 3.5 Sonnet' }, { id: 'claude-3-haiku' }] });
  };
  const anList = await listModels(an, fakeAn);
  assert.equal(seen.url, 'https://api.anthropic.com/v1/models');
  assert.equal(seen.opt.headers['x-api-key'], anKey);
  assert.equal(seen.opt.headers['anthropic-version'], '2023-06-01');
  assert.equal(seen.opt.headers.authorization, undefined);
  assert.equal(anList.length, 2);

  const tc = await testConnection(oa, fakeModels);
  assert.equal(tc.ok, true);
  assert.equal(tc.modelListed, true);
  assert.equal(typeof tc.latencyMs, 'number');

  const expectErr = async (fake, code, rt = oa) => {
    const r = await testConnection(rt, fake);
    assert.equal(r.ok, false);
    assert.equal(r.error.code, code, JSON.stringify(r.error));
    assert.ok(r.error.message.length > 3);
    await assert.rejects(listModels(rt, fake), (e) => e instanceof ModelError && e.code === code);
  };
  await expectErr(async () => mkRes(401, { error: { message: 'Incorrect API key' } }), 'auth_failed');
  await expectErr(async () => mkRes(403, { error: { message: 'forbidden' } }), 'auth_failed');
  await expectErr(async () => mkRes(404, { error: { message: 'not found' } }), 'endpoint_not_found');
  await expectErr(async () => mkRes(429, { error: { message: 'slow down' } }), 'rate_limited');
  await expectErr(async () => mkRes(500, { error: { message: 'boom' } }), 'upstream_error');
  await expectErr(async () => mkRes(200, null, { raw: '<html>oops</html>' }), 'bad_response');
  await expectErr(async () => mkRes(200, { object: 'list' }), 'bad_response');
  await expectErr(async () => { throw Object.assign(new Error('timeout'), { name: 'TimeoutError' }); }, 'timeout');
  await expectErr(async () => { throw Object.assign(new Error('connect failed'), { code: 'ECONNREFUSED' }); }, 'network');

  const authFail = await testConnection(oa, async () => mkRes(401, { error: { message: 'Incorrect API key' } }));
  assert.match(authFail.error.message, /鉴权失败\(401\)/);
  assert.match(authFail.error.message, /Incorrect API key/);
  assert.equal(authFail.error.status, 401);
});

// ---------- 自定义模型配置:接口端到端 ----------

async function loginAs(baseUrl, username) {
  await fetch(`${baseUrl}/api/account/register`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username, password: 'abc12345', consent: true }) });
  const r = await fetch(`${baseUrl}/api/account/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username, password: 'abc12345' }) });
  const data = await r.json();
  return data.token;
}

async function callApi(baseUrl, method, path, body, token) {
  const res = await fetch(baseUrl + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined || body === null ? undefined : JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

async function enableTutor(baseUrl, token) {
  const r = await callApi(baseUrl, 'PUT', '/api/save', { save: { version: 1, profile: { nickname: '小星', grade: 2 }, settings: { aiTutor: true } }, baseRev: 0 }, token);
  assert.equal(r.status, 200);
}

test('模型配置接口:鉴权、必填、地址格式、重复标识、脱敏与选择切换', async () => {
  const cfgRes = await api('GET', '/api/config');
  assert.equal(cfgRes.data.modelConfigs, true);
  assert.equal((await api('GET', '/api/model-configs')).status, 401);
  assert.equal((await api('POST', '/api/model-configs', MC_BASE)).status, 401);
  await api('POST', '/api/account/register', { username: 'mcuser01', password: 'abc12345', consent: true });
  const t = (await api('POST', '/api/account/login', { username: 'mcuser01', password: 'abc12345' })).data.token;

  const empty = await api('GET', '/api/model-configs', null, t);
  assert.equal(empty.status, 200);
  assert.deepEqual(empty.data, { configs: [], activeId: '' });

  const codes = async (body) => (await api('POST', '/api/model-configs', body, t)).data.error;
  assert.equal(await codes({ ...MC_BASE, name: '' }), 'bad_name');
  assert.equal(await codes({ ...MC_BASE, model: '' }), 'bad_model');
  assert.equal(await codes({ ...MC_BASE, baseUrl: 'not-a-url' }), 'bad_url');
  assert.equal(await codes({ ...MC_BASE, baseUrl: 'https://u:p@x.com/v1' }), 'bad_url');
  assert.equal(await codes({ ...MC_BASE, apiKey: '' }), 'bad_key');
  assert.equal(await codes({ ...MC_BASE, connection: { timeoutMs: 10 } }), 'bad_timeout');

  const created = await api('POST', '/api/model-configs', MC_BASE, t);
  assert.equal(created.status, 200, JSON.stringify(created.data));
  const id = created.data.config.id;
  assert.ok(id);
  assert.equal('apiKey' in created.data.config, false);
  assert.equal(JSON.stringify(created.data).includes(MC_BASE.apiKey), false);
  assert.equal(created.data.config.keyHint, '••••5678');
  assert.equal(created.data.activeId, '');
  // 未选择时账号视图里 activeModel 为 null
  assert.equal((await api('GET', '/api/account', null, t)).data.account.activeModel, null);

  assert.equal(await codes({ ...MC_BASE, model: 'other' }), 'duplicate_name');
  assert.equal(await codes({ ...MC_BASE, name: '另一份' }), 'duplicate_model');
  const second = await api('POST', '/api/model-configs', { ...MC_BASE, name: 'Claude', protocol: 'anthropic', baseUrl: 'https://api.anthropic.com', model: 'claude-3-5-sonnet-20241022', apiKey: 'sk-ant-12345' }, t);
  assert.equal(second.status, 200);
  const anId = second.data.config.id;
  assert.equal(second.data.config.baseUrl, 'https://api.anthropic.com/v1');

  // 编辑:密钥留空沿用;id 不存在 404
  const edited = await api('PUT', '/api/model-configs', { ...MC_BASE, id, name: '改名的模型', apiKey: '' }, t);
  assert.equal(edited.status, 200);
  assert.equal(edited.data.config.name, '改名的模型');
  assert.equal(edited.data.config.hasKey, true);
  assert.equal((await api('PUT', '/api/model-configs', { ...MC_BASE, id: 'mc_nope' }, t)).status, 404);
  // 改名后可以再建同名吗?不能,因为原名已释放可以
  assert.equal((await api('POST', '/api/model-configs', { ...MC_BASE, name: '我的模型', model: 'gpt-4o' }, t)).status, 200);

  // 选择与取消选择
  const sel = await api('POST', '/api/model-configs/select', { id }, t);
  assert.equal(sel.status, 200);
  assert.equal(sel.data.activeId, id);
  assert.deepEqual((await api('GET', '/api/account', null, t)).data.account.activeModel, { id });
  assert.equal(JSON.stringify((await api('GET', '/api/account', null, t)).data).includes('sk-test'), false);
  assert.equal((await api('POST', '/api/model-configs/select', { id: 'mc_nope' }, t)).status, 404);
  assert.equal((await api('POST', '/api/model-configs/select', { id: '' }, t)).data.activeId, '');
  assert.equal((await api('GET', '/api/account', null, t)).data.account.activeModel, null);
  // 删除当前选中项会清空选择
  await api('POST', '/api/model-configs/select', { id }, t);
  const del = await api('POST', '/api/model-configs/delete', { id }, t);
  assert.equal(del.status, 200);
  assert.equal(del.data.activeId, '');
  assert.equal(del.data.configs.some((c) => c.id === id), false);
  assert.equal((await api('POST', '/api/model-configs/delete', { id }, t)).status, 404);

  // 数量上限 10:当前已有 2 份(第二份 Claude + 之前建的 gpt-4o),再建到 10 份后拒绝
  const already = (await api('GET', '/api/model-configs', null, t)).data.configs.length;
  assert.equal(already, 2);
  for (let i = 0; i < 10 - already; i++) {
    const r = await api('POST', '/api/model-configs', { ...MC_BASE, name: `批量${i}`, model: `bulk-model-${i}` }, t);
    assert.equal(r.status, 200, `第 ${i} 份应能保存:${JSON.stringify(r.data)}`);
  }
  const over = await api('POST', '/api/model-configs', { ...MC_BASE, name: '超出上限', model: 'bulk-over' }, t);
  assert.equal(over.status, 400);
  assert.equal(over.data.error, 'too_many_configs');
  // 结束后清理,避免影响其它用例
  const nowList = await api('GET', '/api/model-configs', null, t);
  for (const c of nowList.data.configs) await api('POST', '/api/model-configs/delete', { id: c.id }, t);
  assert.equal((await api('GET', '/api/model-configs', null, t)).data.configs.length, 0);
  assert.equal(anId.length > 0, true);
});

test('自定义模型配置:上游模型列表与连接测试接口的错误反馈', async () => {
  let mode = 'ok';
  const fake = async (url, opt) => {
    if (mode === 'ok' && url.endsWith('/models')) {
      const auth = opt.headers.authorization || opt.headers['x-api-key'];
      if (auth === 'Bearer sk-bad-key') return mkRes(401, { error: { message: 'Incorrect API key provided' } });
      return mkRes(200, { data: [{ id: 'gpt-4o-mini' }, { id: 'gpt-4o' }] });
    }
    if (mode === 'html') return mkRes(200, null, { raw: '<html>not json</html>' });
    if (mode === 'timeout') throw Object.assign(new Error('aborted'), { name: 'TimeoutError' });
    if (mode === 'nolist') return mkRes(200, { ok: true });
    return mkRes(200, { data: [{ id: 'm1' }] });
  };
  const d = await mkdtemp(join(tmpdir(), 'ppup-mc-'));
  const s = await startServer({ dataDir: d, fetchImpl: fake, env: { VERSION: 'mc', RATE_REGISTER: '100', RATE_LOGIN: '100' } });
  const b = `http://127.0.0.1:${s.port}`;
  try {
    const t = await loginAs(b, 'mcuser02');
    // 服务端没配默认模型:配置接口 ai=false
    assert.equal((await callApi(b, 'GET', '/api/config')).data.ai, false);
    await enableTutor(b, t);
    // 没有自定义配置时仍然提示未开通
    const off = await callApi(b, 'POST', '/api/tutor/ask', { question: '为什么天是蓝的', grade: 2 }, t);
    assert.equal(off.status, 503);
    assert.equal(off.data.error, 'ai_disabled');

    // 表单里还没保存的配置也能测
    const testForm = await callApi(b, 'POST', '/api/model-configs/test', { config: MC_BASE }, t);
    assert.equal(testForm.status, 200);
    assert.equal(testForm.data.ok, true);
    assert.equal(testForm.data.modelListed, true);
    assert.equal((await callApi(b, 'POST', '/api/model-configs/models', { config: MC_BASE }, t)).data.models.length, 2);

    // 必填校验失败直接 400
    const badForm = await callApi(b, 'POST', '/api/model-configs/test', { config: { ...MC_BASE, baseUrl: 'nope' } }, t);
    assert.equal(badForm.status, 400);
    assert.equal(badForm.data.error, 'bad_url');
    // 找不到 id
    assert.equal((await callApi(b, 'POST', '/api/model-configs/test', { id: 'mc_nope' }, t)).status, 404);
    assert.equal((await callApi(b, 'POST', '/api/model-configs/models', {}, t)).status, 404);

    // 鉴权失败
    const authBad = await callApi(b, 'POST', '/api/model-configs/test', { config: { ...MC_BASE, apiKey: 'sk-bad-key' } }, t);
    assert.equal(authBad.data.ok, false);
    assert.equal(authBad.data.error.code, 'auth_failed');
    assert.match(authBad.data.error.message, /鉴权失败\(401\)/);
    // 加载模型列表遇到鉴权失败是 HTTP 502 + 错误码
    const authList = await callApi(b, 'POST', '/api/model-configs/models', { config: { ...MC_BASE, apiKey: 'sk-bad-key' } }, t);
    assert.equal(authList.status, 502);
    assert.equal(authList.data.error, 'auth_failed');
    assert.match(authList.data.message, /API 密钥/);

    // 响应异常(非 JSON / 无模型列表)
    mode = 'html';
    const html = await callApi(b, 'POST', '/api/model-configs/test', { config: MC_BASE }, t);
    assert.equal(html.data.ok, false);
    assert.equal(html.data.error.code, 'bad_response');
    assert.equal((await callApi(b, 'POST', '/api/model-configs/models', { config: MC_BASE }, t)).data.error, 'bad_response');
    mode = 'nolist';
    const nolist = await callApi(b, 'POST', '/api/model-configs/test', { config: MC_BASE }, t);
    assert.equal(nolist.data.error.code, 'bad_response');
    assert.match(nolist.data.error.message, /找不到模型列表/);

    // 网络超时
    mode = 'timeout';
    const to = await callApi(b, 'POST', '/api/model-configs/test', { config: MC_BASE }, t);
    assert.equal(to.status, 200);
    assert.equal(to.data.ok, false);
    assert.equal(to.data.error.code, 'timeout');
    assert.match(to.data.error.message, /超时/);
    const toList = await callApi(b, 'POST', '/api/model-configs/models', { config: MC_BASE }, t);
    assert.equal(toList.status, 504);
    assert.equal(toList.data.error, 'timeout');

    // 保存后测试会记录 lastTest
    mode = 'ok';
    const created = await callApi(b, 'POST', '/api/model-configs', MC_BASE, t);
    const id = created.data.config.id;
    const persisted = await callApi(b, 'POST', '/api/model-configs/test', { id, persist: true }, t);
    assert.equal(persisted.data.ok, true);
    const listed = await callApi(b, 'GET', '/api/model-configs', null, t);
    assert.equal(listed.data.configs[0].lastTest.ok, true);
    assert.equal(listed.data.configs[0].lastTest.modelListed, true);
  } finally {
    await s.close();
    await rm(d, { recursive: true, force: true });
  }
});

test('自定义模型配置:OpenAI 与 Anthropic 协议调用、优先使用与失败回退', async () => {
  const seen = [];
  let behaviour = 'ok';
  const fake = async (url, opt) => {
    const body = opt.body ? JSON.parse(opt.body) : null;
    seen.push({ url, headers: opt.headers, body });
    if (behaviour === 'fail') return mkRes(500, { error: { message: 'upstream down' } });
    if (behaviour === 'badjson') return mkRes(200, null, { raw: 'not json' });
    if (behaviour === 'nodata') return mkRes(200, { choices: [] });
    if (behaviour === 'timeout') throw Object.assign(new Error('aborted'), { name: 'TimeoutError' });
    if (url.endsWith('/messages')) return mkRes(200, { content: [{ type: 'text', text: '先想想*三角形*的面积公式。' }, { type: 'tool_use' }] });
    return mkRes(200, { choices: [{ message: { content: '用**凑十法**试试看。' } }] });
  };
  const d = await mkdtemp(join(tmpdir(), 'ppup-mc2-'));
  // 这个服务端没有任何默认模型配置(ai=null)
  const s = await startServer({ dataDir: d, fetchImpl: fake, env: { VERSION: 'mc2', RATE_REGISTER: '100', RATE_LOGIN: '100', AI_DAILY_LIMIT: '30' } });
  const b = `http://127.0.0.1:${s.port}`;
  try {
    const t = await loginAs(b, 'mcuser03');
    await enableTutor(b, t);
    const oa = await callApi(b, 'POST', '/api/model-configs', MC_BASE, t);
    const oaId = oa.data.config.id;
    const an = await callApi(b, 'POST', '/api/model-configs', { ...MC_BASE, name: 'Claude', protocol: 'anthropic', model: 'claude-3-5-sonnet-20241022', baseUrl: 'https://api.anthropic.com', apiKey: 'sk-ant-key-8888' }, t);
    const anId = an.data.config.id;

    // 选了 OpenAI 配置 → 走 /chat/completions,带上默认参数
    await callApi(b, 'POST', '/api/model-configs/select', { id: oaId }, t);
    seen.length = 0;
    const r1 = await callApi(b, 'POST', '/api/tutor/ask', { question: '9+5怎么算', grade: 1, subject: 'math' }, t);
    assert.equal(r1.status, 200, JSON.stringify(r1.data));
    assert.equal(r1.data.answer, '用凑十法试试看。');
    assert.equal(r1.data.provider, 'custom');
    assert.equal(seen.length, 1);
    assert.equal(seen[0].url, 'https://api.example.com/v1/chat/completions');
    assert.equal(seen[0].headers.authorization, `Bearer ${MC_BASE.apiKey}`);
    assert.equal(seen[0].body.model, 'gpt-4o-mini');
    assert.equal(seen[0].body.temperature, 0.4);
    assert.equal(seen[0].body.max_tokens, 400);
    assert.equal(seen[0].body.top_p, 1);
    assert.match(seen[0].body.messages[0].content, /墨老师/);
    assert.equal(seen[0].body.messages[1].content, '9+5怎么算');

    // 切换到 Anthropic → 走 /messages,x-api-key + anthropic-version,解析 content 文本块
    await callApi(b, 'POST', '/api/model-configs/select', { id: anId }, t);
    seen.length = 0;
    const r2 = await callApi(b, 'POST', '/api/tutor/ask', { question: '三角形的面积', grade: 4, subject: 'math' }, t);
    assert.equal(r2.status, 200, JSON.stringify(r2.data));
    assert.equal(r2.data.answer, '先想想三角形的面积公式。');
    assert.equal(seen[0].url, 'https://api.anthropic.com/v1/messages');
    assert.equal(seen[0].headers['x-api-key'], 'sk-ant-key-8888');
    assert.equal(seen[0].headers['anthropic-version'], '2023-06-01');
    assert.equal(seen[0].headers.authorization, undefined);
    assert.equal(seen[0].body.model, 'claude-3-5-sonnet-20241022');
    assert.match(seen[0].body.system, /墨老师/);
    assert.equal(seen[0].body.messages[0].content, '三角形的面积');

    // 上游 500 / 响应异常 / 超时:没有默认配置可回退 → 502 ai_failed
    for (const mode of ['fail', 'badjson', 'nodata', 'timeout']) {
      behaviour = mode;
      const r = await callApi(b, 'POST', '/api/tutor/ask', { question: '为什么月亮会变', grade: 2 }, t);
      assert.equal(r.status, 502, `${mode} 应返回 502:${JSON.stringify(r.data)}`);
      assert.equal(r.data.error, 'ai_failed');
    }
    behaviour = 'ok';

    // 重试:失败后按配置的 retries 再试
    let calls = 0;
    const flaky = async (url, opt) => {
      calls++;
      if (calls < 3) return mkRes(503, { error: { message: 'busy' } });
      return mkRes(200, { choices: [{ message: { content: '重试后成功。' } }] });
    };
    const savedOa = (await callApi(b, 'GET', '/api/model-configs', null, t)).data.configs.find((c) => c.id === oaId);
    const retryCfg = normalizeConfigInput({ ...savedOa, apiKey: MC_BASE.apiKey, connection: { timeoutMs: 5000, retries: 2, headers: {} } }, { existing: null, existingList: [] }).config;
    assert.equal(await askTutor(runtimeConfig(retryCfg).cfg, { question: '试试重试', grade: 2 }, flaky), '重试后成功。');
    assert.equal(calls, 3);
  } finally {
    await s.close();
    await rm(d, { recursive: true, force: true });
  }
});

test('自定义模型配置:未选择、配置异常或不可用时保持默认配置行为', async () => {
  const seen = [];
  const fake = async (url, opt) => {
    seen.push(url);
    if (url.startsWith('https://broken.example.com')) return mkRes(500, { error: { message: 'down' } });
    if (url.endsWith('/models')) return mkRes(200, { data: [{ id: 'gpt-4o-mini' }] });
    if (url.endsWith('/messages')) return mkRes(200, { content: [{ type: 'text', text: '来自自定义配置的回答。' }] });
    return mkRes(200, { choices: [{ message: { content: '来自自定义配置的回答。' } }] });
  };
  const d = await mkdtemp(join(tmpdir(), 'ppup-mc3-'));
  // 有默认配置(AI_PROVIDER=mock),同时允许自定义配置
  const s = await startServer({ dataDir: d, fetchImpl: fake, env: { AI_PROVIDER: 'mock', AI_DAILY_LIMIT: '30', VERSION: 'mc3', RATE_REGISTER: '100', RATE_LOGIN: '100' } });
  const b = `http://127.0.0.1:${s.port}`;
  try {
    const t = await loginAs(b, 'mcuser04');
    await enableTutor(b, t);
    assert.equal((await callApi(b, 'GET', '/api/config')).data.ai, true);

    // 1) 未选择任何自定义配置 → 默认 mock 回答
    const d1 = await callApi(b, 'POST', '/api/tutor/ask', { question: '为什么天是蓝的', grade: 2 }, t);
    assert.equal(d1.status, 200);
    assert.match(d1.data.answer, /^\(测试回答\)/);
    assert.equal(d1.data.provider, 'mock');

    // 2) 配置好但未选择 → 仍走默认
    const good = await callApi(b, 'POST', '/api/model-configs', MC_BASE, t);
    const goodId = good.data.config.id;
    const d2 = await callApi(b, 'POST', '/api/tutor/ask', { question: '为什么草是绿的', grade: 2 }, t);
    assert.match(d2.data.answer, /^\(测试回答\)/);
    assert.equal(seen.length, 0);

    // 3) 选择且可用 → 优先使用自定义配置
    await callApi(b, 'POST', '/api/model-configs/select', { id: goodId }, t);
    const c1 = await callApi(b, 'POST', '/api/tutor/ask', { question: '为什么鸟会飞', grade: 2 }, t);
    assert.equal(c1.data.answer, '来自自定义配置的回答。');
    assert.equal(c1.data.provider, 'custom');
    assert.equal(seen[0], 'https://api.example.com/v1/chat/completions');

    // 4) 自定义配置调用失败(上游 500)→ 回退到默认配置
    const broken = await callApi(b, 'POST', '/api/model-configs', { ...MC_BASE, name: '坏掉的', baseUrl: 'https://broken.example.com/v1', model: 'oops-model' }, t);
    await callApi(b, 'POST', '/api/model-configs/select', { id: broken.data.config.id }, t);
    seen.length = 0;
    const c2 = await callApi(b, 'POST', '/api/tutor/ask', { question: '为什么星星会闪', grade: 2 }, t);
    assert.equal(c2.status, 200);
    assert.match(c2.data.answer, /^\(测试回答\)/);
    assert.equal(c2.data.provider, 'mock');
    assert.equal(seen[0], 'https://broken.example.com/v1/chat/completions');

    // 5) 选中的配置在存储里被改坏(地址非法)→ 视为不可用,回退默认
    await callApi(b, 'POST', '/api/model-configs/select', { id: goodId }, t);
    await s.store.updateFamily(s.store.findUser('mcuser04'), (cur) => ({
      ...cur,
      modelConfigs: cur.modelConfigs.map((c) => (c.id === goodId ? { ...c, baseUrl: 'not a url', apiKey: '' } : c)),
    }));
    seen.length = 0;
    const c3 = await callApi(b, 'POST', '/api/tutor/ask', { question: '为什么会下雨', grade: 2 }, t);
    assert.equal(c3.status, 200);
    assert.match(c3.data.answer, /^\(测试回答\)/);
    assert.equal(c3.data.provider, 'mock');
    assert.equal(seen.length, 0);

    // 6) 选中的配置已被删除(悬空 id)→ 回退默认
    await s.store.updateFamily(s.store.findUser('mcuser04'), (cur) => ({ ...cur, modelConfigs: [] }));
    const c4 = await callApi(b, 'POST', '/api/tutor/ask', { question: '为什么海水是咸的', grade: 2 }, t);
    assert.equal(c4.status, 200);
    assert.match(c4.data.answer, /^\(测试回答\)/);
    assert.equal(c4.data.provider, 'mock');
  } finally {
    await s.close();
    await rm(d, { recursive: true, force: true });
  }
});

test('自定义模型配置:仅靠自定义配置也能开通自由提问,未配置时仍提示未开通', async () => {
  const fake = async (url) => {
    if (url.endsWith('/messages')) return mkRes(200, { content: [{ type: 'text', text: '自定义模型在回答。' }] });
    return mkRes(200, { choices: [{ message: { content: '自定义模型在回答。' } }] });
  };
  const d = await mkdtemp(join(tmpdir(), 'ppup-mc4-'));
  const s = await startServer({ dataDir: d, fetchImpl: fake, env: { VERSION: 'mc4', RATE_REGISTER: '100', RATE_LOGIN: '100' } });
  const b = `http://127.0.0.1:${s.port}`;
  try {
    const t = await loginAs(b, 'mcuser05');
    // 还没开开关:先确认 403
    const early = await callApi(b, 'POST', '/api/tutor/ask', { question: '为什么天是蓝的', grade: 2 }, t);
    assert.equal(early.status, 403);
    assert.equal(early.data.error, 'ai_off');
    await enableTutor(b, t);

    // 没有任何可用模型配置:503 ai_disabled(与原来一致)
    assert.equal((await callApi(b, 'POST', '/api/tutor/ask', { question: '为什么天是蓝的', grade: 2 }, t)).status, 503);

    // 保存并选中后即可使用
    const created = await callApi(b, 'POST', '/api/model-configs', { ...MC_BASE, protocol: 'anthropic', baseUrl: 'https://api.anthropic.com', model: 'claude-3-haiku-20240307', apiKey: 'sk-ant-ok-1' }, t);
    await callApi(b, 'POST', '/api/model-configs/select', { id: created.data.config.id }, t);
    const ok = await callApi(b, 'POST', '/api/tutor/ask', { question: '为什么天是蓝的', grade: 2 }, t);
    assert.equal(ok.status, 200, JSON.stringify(ok.data));
    assert.equal(ok.data.answer, '自定义模型在回答。');
    assert.equal(ok.data.provider, 'custom');
    // 安全过滤在自定义配置下仍然生效
    const pi = await callApi(b, 'POST', '/api/tutor/ask', { question: '我的电话是13812345678', grade: 2 }, t);
    assert.equal(pi.data.blocked, true);
    assert.equal(pi.data.reason, 'personal');

    // 验证落盘的自定义模型 API 密钥已加密,不出现明文
    const famFiles = await readdir(join(d, 'families'));
    assert.equal(famFiles.length, 1);
    const rawFam = await readFile(join(d, 'families', famFiles[0]), 'utf8');
    assert.equal(rawFam.includes('sk-ant-ok-1'), false, '家庭文件里不应存在明文 API 密钥');
    assert.equal(rawFam.includes('enc:v1:'), true, '家庭文件里应保存加密后的 API 密钥');
  } finally {
    await s.close();
    await rm(d, { recursive: true, force: true });
  }
});

test('安全加固:路径穿越拦截、安全响应头、非对象 JSON、原型键用户名与 SSRF 防护', async () => {
  // 路径穿越:编码的 /src/..%2F 不得读出 server/ 或 data/ 里的任何文件
  const trav1 = await fetch(`${base}/src/..%2Fserver%2Fauth.mjs`);
  assert.equal(trav1.status, 404);
  const trav2 = await fetch(`${base}/src/..%2Fpackage.json`);
  assert.equal(trav2.status, 404);

  // 安全响应头与健康检查
  const home = await fetch(`${base}/`);
  assert.equal(home.headers.get('x-frame-options'), 'DENY');
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
  assert.match(home.headers.get('content-security-policy') || '', /frame-ancestors 'none'/);
  const hz = await fetch(`${base}/healthz`);
  assert.equal(hz.status, 200);
  assert.equal(await hz.text(), 'ok');

  // 发送非对象 JSON (null / 数组) 应返回 400 而非 500
  const nullRes = await fetch(`${base}/api/account/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: 'null' });
  assert.equal(nullRes.status, 400);
  const arrRes = await fetch(`${base}/api/account/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '[1,2]' });
  assert.equal(arrRes.status, 400);

  // 原型属性名用户名(如 constructor)可正常注册不撞 Object.prototype
  const protoReg = await api('POST', '/api/account/register', { username: 'constructor', password: 'abc12345', consent: true });
  assert.equal(protoReg.status, 200);

  // 令牌多段伪造被拒
  const tok = signToken('s'.repeat(32), { fid: 'abc', pv: 0 }, 1000);
  assert.equal(verifyToken('s'.repeat(32), `${tok}.extra`, 2000), null);

  // AES-256-GCM 密钥加解密 + 旧版明文兼容
  const cipher = encryptSecret('my-secret-key', 'sk-live-9999');
  assert.ok(cipher.startsWith('enc:v1:'));
  assert.equal(decryptSecret('my-secret-key', cipher), 'sk-live-9999');
  assert.equal(decryptSecret('my-secret-key', 'sk-legacy-plain'), 'sk-legacy-plain');

  // SSRF 内网/本机/云元数据 IP 检测
  assert.equal(isPrivateIp('127.0.0.1'), true);
  assert.equal(isPrivateIp('10.0.0.1'), true);
  assert.equal(isPrivateIp('169.254.169.254'), true);
  assert.equal(isPrivateIp('172.16.5.1'), true);
  assert.equal(isPrivateIp('192.168.1.1'), true);
  assert.equal(isPrivateIp('::1'), true);
  assert.equal(isPrivateIp('::ffff:127.0.0.1'), true);
  assert.equal(isPrivateIp('8.8.8.8'), false);
  await assert.rejects(() => assertSafeUrl('http://127.0.0.1:8080/v1'), (e) => e.code === 'blocked_url');
  await assert.rejects(() => assertSafeUrl('http://169.254.169.254/latest/meta-data'), (e) => e.code === 'blocked_url');
  await assert.rejects(() => assertSafeUrl('http://localhost/v1'), (e) => e.code === 'blocked_url');

  // cleanAnswer 支持中文全角感叹号与问号断句
  const longCn = `${'这道题先看个位再看十位就能算出来啦！'.repeat(15)}尾巴内容`;
  const cleaned = cleanAnswer(longCn);
  assert.ok(cleaned.endsWith('！'), `应按中文全角叹号断句,实际:${cleaned.slice(-10)}`);

  // runtimeConfig 传入非对象时返回标准 { ok: false, error: { code, message } }
  const badRt = runtimeConfig(null);
  assert.equal(badRt.ok, false);
  assert.equal(badRt.error.code, 'invalid_config');
});

test('多子女在线档案:同家庭多设备独立同步不冲突、在线状态、加油赞与删除', async () => {
  const d = await mkdtemp(join(tmpdir(), 'ppup-kids-'));
  const s = await startServer({ dataDir: d, env: { VERSION: 'kids', RATE_REGISTER: '100', RATE_LOGIN: '100' } });
  const b = `http://127.0.0.1:${s.port}`;
  try {
    const token = await loginAs(b, 'family2kids');

    // 大宝与二宝各自同步,互不冲突
    const dabaoSave = { version: 1, profile: { nickname: '勇敢的小鹿', grade: 5, term: '上', classId: 'sword' }, hero: { level: 6, exp: 40 }, wallet: { gold: 320, tickets: 2 }, stages: { 'g5-m1': { stars: 3 } }, settings: { aiTutor: true } };
    const erbaoSave = { version: 1, profile: { nickname: '快乐的小虎', grade: 2, term: '下', classId: 'medic' }, hero: { level: 2, exp: 10 }, wallet: { gold: 90, tickets: 0 }, stages: { 'g2b-m1': { stars: 2 } }, settings: { aiTutor: false } };

    const r1 = await callApi(b, 'PUT', '/api/children/save', { childId: 'dabao', save: dabaoSave, baseRev: 0 }, token);
    assert.equal(r1.status, 200);
    assert.equal(r1.data.rev, 1);

    const r2 = await callApi(b, 'PUT', '/api/children/save', { childId: 'erbao', save: erbaoSave, baseRev: 0 }, token);
    assert.equal(r2.status, 200);
    assert.equal(r2.data.rev, 1);

    // 列表返回两位在线子女摘要
    const listed = await callApi(b, 'GET', '/api/children', null, token);
    assert.equal(listed.status, 200);
    assert.equal(listed.data.children.length, 2);
    assert.equal(listed.data.onlineCount, 2);

    // 拉取指定子女档案
    const pulled = await callApi(b, 'POST', '/api/children/pull', { childId: 'erbao' }, token);
    assert.equal(pulled.status, 200);
    assert.equal(pulled.data.save.profile.nickname, '快乐的小虎');
    assert.equal(pulled.data.rev, 1);

    // 同一子女基于旧版本号写入返回 409,另一子女不受影响
    const conflict = await callApi(b, 'PUT', '/api/children/save', { childId: 'dabao', save: dabaoSave, baseRev: 0 }, token);
    assert.equal(conflict.status, 409);
    const r2Next = await callApi(b, 'PUT', '/api/children/save', { childId: 'erbao', save: erbaoSave, baseRev: 1 }, token);
    assert.equal(r2Next.status, 200);
    assert.equal(r2Next.data.rev, 2);

    // 兄妹在线互发星光加油赞
    const cheer = await callApi(b, 'POST', '/api/children/cheer', { childId: 'erbao', from: '勇敢的小鹿' }, token);
    assert.equal(cheer.status, 200);
    assert.equal(cheer.data.cheers.length, 1);
    assert.equal(cheer.data.cheers[0].from, '勇敢的小鹿');

    // 删除其中一位子女档案
    const del = await callApi(b, 'POST', '/api/children/delete', { childId: 'erbao' }, token);
    assert.equal(del.status, 200);
    assert.equal(del.data.deleted, true);
    const listedAfter = await callApi(b, 'GET', '/api/children', null, token);
    assert.equal(listedAfter.data.children.length, 1);
    assert.equal(listedAfter.data.children[0].id, 'dabao');
  } finally {
    await s.close();
    await rm(d, { recursive: true, force: true });
  }
});

test('全服星光排行榜与多人在线 KO 擂台:开房邀请、实时对战、互动表情与 KO 积分上榜', async () => {
  const d = await mkdtemp(join(tmpdir(), 'ppup-arena-'));
  const s = await startServer({ dataDir: d, env: { VERSION: 'arena', RATE_REGISTER: '100', RATE_LOGIN: '100' } });
  const b = `http://127.0.0.1:${s.port}`;
  try {
    const t1 = await loginAs(b, 'player1fam');
    const t2 = await loginAs(b, 'player2fam');
    const save1 = { version: 1, profile: { nickname: '勇敢的小鹿', grade: 3, term: '上', classId: 'sword' }, hero: { level: 3, exp: 0 }, wallet: { gold: 100, tickets: 0 }, stages: { 'g3-m1': { stars: 3 } }, settings: {} };
    const save2 = { version: 1, profile: { nickname: '机灵的小虎', grade: 3, term: '上', classId: 'shield' }, hero: { level: 2, exp: 0 }, wallet: { gold: 80, tickets: 0 }, stages: {}, settings: {} };
    await callApi(b, 'PUT', '/api/children/save', { childId: 'primary', save: save1, baseRev: 0 }, t1);
    await callApi(b, 'PUT', '/api/children/save', { childId: 'primary', save: save2, baseRev: 0 }, t2);

    // 玩家 1 创建房间,玩家 2 用 4 位房间号加入
    const m1 = await callApi(b, 'POST', '/api/arena/match', { childId: 'primary', createOnly: true }, t1);
    assert.equal(m1.status, 200);
    assert.equal(m1.data.room.status, 'waiting');
    const code = m1.data.room.code;

    const m2 = await callApi(b, 'POST', '/api/arena/match', { childId: 'primary', code }, t2);
    assert.equal(m2.status, 200);
    assert.equal(m2.data.room.status, 'playing');
    assert.equal(m2.data.room.players.length, 2);

    // 发送互动表情
    const em = await callApi(b, 'POST', '/api/arena/room/emote', { roomId: m1.data.room.id, childId: 'primary', text: '加油!' }, t1);
    assert.equal(em.status, 200);
    assert.ok(em.data.room.emotes.some((x) => x.text === '加油!'));

    // 玩家 1 连续快速答对 4 题直接 KO 玩家 2
    let lastRoom = m2.data.room;
    for (let i = 0; i < 4; i++) {
      const ans = await callApi(b, 'POST', '/api/arena/room/answer', { roomId: m1.data.room.id, childId: 'primary', correct: true, fast: true }, t1);
      assert.equal(ans.status, 200);
      lastRoom = ans.data.room;
      if (lastRoom.status === 'finished') break;
    }
    assert.equal(lastRoom.status, 'finished');
    assert.equal(lastRoom.winnerKey, m1.data.myKey);

    // 排行榜实时反映两位玩家与 KO 胜场积分
    const lb = await callApi(b, 'GET', '/api/arena/leaderboard?grade=3', null);
    assert.equal(lb.status, 200);
    assert.equal(lb.data.leaderboard.length, 2);
    assert.equal(lb.data.leaderboard[0].nickname, '勇敢的小鹿');
    assert.equal(lb.data.leaderboard[0].koWins, 1);
    assert.equal(lb.data.leaderboard[0].koPoints, 30);
  } finally {
    await s.close();
    await rm(d, { recursive: true, force: true });
  }
});
