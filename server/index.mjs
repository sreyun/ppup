// 星光秘境服务端:提供静态页面,以及二期的家长账号、存档同步、墨老师自由提问接口。
// 只用 Node 自带模块。用法:node server/index.mjs(环境变量见 docs/服务端.md)
import { createServer as createHttpServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, normalize, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { createStore } from './store.mjs';
import { hashPassword, verifyPassword, normalizeUsername, passwordProblem, loadSecret, signToken, verifyToken, createLimiter } from './auth.mjs';
import { aiConfig, screenQuestion, askTutor } from './tutor.mjs';
import {
  MAX_CONFIGS,
  NAME_MAX,
  TIMEOUT_MIN,
  TIMEOUT_MAX,
  RETRIES_MAX,
  TEMP_MAX,
  MAX_TOKENS_MIN,
  MAX_TOKENS_MAX,
  PROTOCOLS,
  ModelError,
  normalizeConfigInput,
  publicConfig,
  runtimeConfig,
  activeCustomConfig,
  listModels,
  testConnection,
} from './modelconfig.mjs';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};
// 这些类型压缩收益明显(纯文本),其余(图片等)已经压过就不再压
const COMPRESSIBLE = new Set(['.html', '.js', '.mjs', '.css', '.txt', '.json', '.svg']);
const COMPRESS_MIN = 512;
const MAX_BODY = 2 * 1024 * 1024;
const STATIC_CACHE_MAX = 300;

const acceptsGzip = (req) => /\bgzip\b/i.test(String(req.headers['accept-encoding'] || ''));

class HttpError extends Error {
  constructor(status, code, message) {
    super(message || code);
    this.status = status;
    this.code = code;
  }
}

function dayKey(t) {
  // 按上海时间算“今天”
  return new Date(t + 8 * 3600000).toISOString().slice(0, 10);
}

// 数据目录是否单独挂载(容器重建后数据还在)
function isMounted(dir) {
  if (process.env.DATA_PERSISTENT) return process.env.DATA_PERSISTENT === '1';
  try {
    const target = resolve(dir);
    return readFileSync('/proc/self/mountinfo', 'utf8')
      .split('\n')
      .some((l) => l.split(' ')[4] === target);
  } catch (_) {
    return false;
  }
}

export async function startServer({ root, dataDir, port = 0, host = '127.0.0.1', env = process.env, fetchImpl = fetch, now = () => Date.now() } = {}) {
  root = resolve(root || join(dirname(fileURLToPath(import.meta.url)), '..'));
  dataDir = resolve(dataDir || env.DATA_DIR || join(root, 'data'));
  const store = createStore(dataDir);
  await store.init();
  const secret = await loadSecret(dataDir);
  const ai = aiConfig(env);
  const aiDaily = Number(env.AI_DAILY_LIMIT || 30);
  const persistent = isMounted(dataDir);
  let version = env.VERSION || '';
  try {
    version = version || (await readFile(join(root, 'version.txt'), 'utf8')).trim();
  } catch (_) {
    version = version || 'dev';
  }

  const limits = {
    register: createLimiter({ max: Number(env.RATE_REGISTER || 5), windowMs: 3600000 }),
    login: createLimiter({ max: Number(env.RATE_LOGIN || 10), windowMs: 600000 }),
    tutor: createLimiter({ max: 6, windowMs: 60000 }),
    write: createLimiter({ max: 60, windowMs: 60000 }),
  };

  function clientIp(req) {
    const xff = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    return xff || req.socket.remoteAddress || '?';
  }

  async function readBody(req) {
    const chunks = [];
    let size = 0;
    for await (const c of req) {
      size += c.length;
      if (size > MAX_BODY) throw new HttpError(413, 'too_large', '数据太大了');
      chunks.push(c);
    }
    if (!size) return {};
    try {
      return JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch (_) {
      throw new HttpError(400, 'bad_json', '请求格式不对');
    }
  }

  async function auth(req) {
    const h = String(req.headers.authorization || '');
    const tok = h.startsWith('Bearer ') ? h.slice(7) : '';
    const data = verifyToken(secret, tok, now());
    if (!data) throw new HttpError(401, 'unauthorized', '请先登录家长账号');
    const fam = await store.getFamily(data.fid);
    if (!fam || (fam.pv || 0) !== (data.pv || 0)) throw new HttpError(401, 'unauthorized', '登录已失效,请重新登录');
    return fam;
  }

  const issue = (fam) => signToken(secret, { fid: fam.id, pv: fam.pv || 0 }, now());
  const accountView = (fam) => {
    const cm = activeCustomConfig(fam);
    return {
      username: fam.username,
      createdAt: fam.createdAt,
      rev: fam.rev,
      saveUpdatedAt: fam.saveUpdatedAt,
      hasSave: !!fam.save,
      // 当前选中的自定义模型配置(只回编号,不泄露任何字段);未选择或不可用时为 null
      activeModel: cm.ok ? { id: cm.id } : null,
    };
  };

  // ---------- 自定义模型配置辅助 ----------
  const MODEL_LIMITS = {
    maxConfigs: MAX_CONFIGS,
    nameMax: NAME_MAX,
    timeoutMin: TIMEOUT_MIN,
    timeoutMax: TIMEOUT_MAX,
    retriesMax: RETRIES_MAX,
    tempMax: TEMP_MAX,
    maxTokensMin: MAX_TOKENS_MIN,
    maxTokensMax: MAX_TOKENS_MAX,
    protocols: PROTOCOLS,
  };
  const modelView = (fam) => ({
    configs: (Array.isArray(fam.modelConfigs) ? fam.modelConfigs : []).filter(Boolean).map(publicConfig),
    activeId: fam.activeModelConfigId || '',
  });
  const modelUpstream = (e) => {
    if (e instanceof ModelError) return new HttpError(e.code === 'timeout' ? 504 : 502, e.code, e.message);
    return e;
  };
  // 加载模型列表 / 连接测试时,既支持已保存的配置(id),也支持表单里还没保存的配置(config)
  function runtimeFromBody(b, fam) {
    const list = Array.isArray(fam.modelConfigs) ? fam.modelConfigs : [];
    if (b.config && typeof b.config === 'object' && !Array.isArray(b.config)) {
      const src = b.config;
      const existing = src.id ? list.find((c) => c && c.id === src.id) || null : null;
      const res = normalizeConfigInput(src, { existing, existingList: [] });
      if (!res.ok) throw new HttpError(400, res.error.code, res.error.message);
      const rt = runtimeConfig(res.config);
      if (!rt.ok) throw new HttpError(400, rt.error.code, rt.error.message);
      return rt.cfg;
    }
    const id = b.id || fam.activeModelConfigId;
    if (!id) throw new HttpError(404, 'config_not_found', '还没有选择自定义模型配置');
    const found = list.find((c) => c && c.id === id);
    if (!found) throw new HttpError(404, 'config_not_found', '找不到这份模型配置,可能已经被删除');
    const rt = runtimeConfig(found);
    if (!rt.ok) throw new HttpError(400, rt.error.code, rt.error.message);
    return rt.cfg;
  }

  function validSave(s) {
    return s && typeof s === 'object' && !Array.isArray(s) && typeof s.version === 'number' && s.profile && typeof s.profile === 'object';
  }

  const routes = {
    'GET /api/config': async () => ({ accounts: true, ai: !!ai, aiDaily: ai ? aiDaily : 0, modelConfigs: true, persistent, version }),

    'POST /api/account/register': async (req) => {
      if (!limits.register.take(clientIp(req), now())) throw new HttpError(429, 'rate_limited', '注册太频繁了,请稍后再试');
      const b = await readBody(req);
      const username = normalizeUsername(b.username);
      if (!username) throw new HttpError(400, 'bad_username', '账号请用手机号、邮箱或 3 位以上的字母数字');
      const pp = passwordProblem(b.password);
      if (pp) throw new HttpError(400, 'bad_password', pp);
      if (b.consent !== true) throw new HttpError(400, 'need_consent', '请先确认您是孩子的监护人并同意隐私说明');
      const fam = await store.createFamily(username, { passHash: await hashPassword(b.password), pv: 0, consentAt: now() });
      if (!fam) throw new HttpError(409, 'exists', '这个账号已经注册过了,请直接登录');
      return { token: issue(fam), account: accountView(fam) };
    },

    'POST /api/account/login': async (req) => {
      const b = await readBody(req);
      const username = normalizeUsername(b.username);
      if (!limits.login.take(`${clientIp(req)}|${username}`, now())) throw new HttpError(429, 'rate_limited', '尝试次数太多了,请 10 分钟后再试');
      const id = username && store.findUser(username);
      const fam = id && (await store.getFamily(id));
      // 账号不存在时也做一次哈希,避免靠响应时间猜账号
      const ok = fam ? await verifyPassword(String(b.password || ''), fam.passHash) : (await hashPassword('x'), false);
      if (!ok) throw new HttpError(401, 'bad_login', '账号或密码不对');
      return { token: issue(fam), account: accountView(fam) };
    },

    'GET /api/account': async (req) => ({ account: accountView(await auth(req)) }),

    'POST /api/account/password': async (req) => {
      const fam = await auth(req);
      const b = await readBody(req);
      if (!(await verifyPassword(String(b.old || ''), fam.passHash))) throw new HttpError(401, 'bad_login', '原密码不对');
      const pp = passwordProblem(b.password);
      if (pp) throw new HttpError(400, 'bad_password', pp);
      const passHash = await hashPassword(b.password);
      const next = await store.updateFamily(fam.id, (cur) => ({ ...cur, passHash, pv: (cur.pv || 0) + 1 }));
      return { token: issue(next) };
    },

    'POST /api/account/delete': async (req) => {
      const fam = await auth(req);
      const b = await readBody(req);
      if (!(await verifyPassword(String(b.password || ''), fam.passHash))) throw new HttpError(401, 'bad_login', '密码不对');
      await store.deleteFamily(fam.id);
      return { deleted: true };
    },

    'GET /api/save': async (req) => {
      const fam = await auth(req);
      return { save: fam.save, rev: fam.rev, updatedAt: fam.saveUpdatedAt };
    },

    'PUT /api/save': async (req) => {
      const fam = await auth(req);
      if (!limits.write.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '同步太频繁了');
      const b = await readBody(req);
      if (!validSave(b.save)) throw new HttpError(400, 'bad_save', '存档格式不对');
      let conflict = null;
      const next = await store.updateFamily(fam.id, (cur) => {
        if (!b.force && Number(b.baseRev) !== cur.rev) {
          conflict = cur;
          return null;
        }
        return { ...cur, save: b.save, rev: cur.rev + 1, saveUpdatedAt: now() };
      });
      if (conflict) throw Object.assign(new HttpError(409, 'conflict', '云端有更新的进度'), { extra: { rev: conflict.rev, updatedAt: conflict.saveUpdatedAt } });
      return { rev: next.rev, updatedAt: next.saveUpdatedAt };
    },

    'POST /api/tutor/ask': async (req) => {
      const fam = await auth(req);
      if (!limits.tutor.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '问得太快啦,先想一想再问吧');
      const b = await readBody(req);
      const settings = (fam.save && fam.save.settings) || {};
      if (settings.aiTutor !== true) throw new HttpError(403, 'ai_off', '家长还没有打开自由提问');
      const screened = screenQuestion(b.question);
      if (!screened.ok) return { blocked: true, reason: screened.reason, flag: screened.flag || null, answer: screened.reply };
      // 优先使用当前选中的自定义配置;未选择、配置异常或调用失败时回退到默认配置
      const custom = activeCustomConfig(fam);
      if (!ai && !custom.ok) throw new HttpError(503, 'ai_disabled', '墨老师的自由提问还没有开通');
      const today = dayKey(now());
      const used = fam.aiUsage && fam.aiUsage.day === today ? fam.aiUsage.count : 0;
      if (used >= aiDaily) throw new HttpError(429, 'ai_quota', `今天已经问了 ${aiDaily} 个问题啦,明天再来问吧`);
      await store.updateFamily(fam.id, (cur) => ({ ...cur, aiUsage: { day: today, count: used + 1 } }));
      const payload = { question: screened.question, grade: Number(b.grade) || 0, subject: b.subject, nickname: String(b.nickname || '').slice(0, 12) };
      let answer = null;
      let usedProvider = '';
      if (custom.ok) {
        try {
          answer = await askTutor(custom.cfg, payload, fetchImpl);
          usedProvider = 'custom';
        } catch (e) {
          console.error('custom tutor error:', e.message);
          if (!ai) throw new HttpError(502, 'ai_failed', '墨老师暂时没想好,过一会儿再问吧');
        }
      }
      if (answer === null) {
        if (!ai) throw new HttpError(502, 'ai_failed', '墨老师暂时没想好,过一会儿再问吧');
        try {
          answer = await askTutor(ai, payload, fetchImpl);
          usedProvider = ai.provider;
        } catch (e) {
          console.error('tutor error:', e.message);
          throw new HttpError(502, 'ai_failed', '墨老师暂时没想好,过一会儿再问吧');
        }
      }
      return { answer, left: Math.max(0, aiDaily - used - 1), provider: usedProvider };
    },

    // 列出当前账号的自定义模型配置(密钥已脱敏)
    'GET /api/model-configs': async (req) => {
      const fam = await auth(req);
      return modelView(fam);
    },

    // 新建配置
    'POST /api/model-configs': async (req) => {
      const fam = await auth(req);
      if (!limits.write.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '操作太频繁了,请稍后再试');
      const b = await readBody(req);
      const list = Array.isArray(fam.modelConfigs) ? fam.modelConfigs.filter(Boolean) : [];
      if (list.length >= MAX_CONFIGS) throw new HttpError(400, 'too_many_configs', `最多保存 ${MAX_CONFIGS} 份模型配置,请先删除不用的`);
      const res = normalizeConfigInput(b, { existing: null, existingList: list });
      if (!res.ok) throw new HttpError(400, res.error.code, res.error.message);
      const next = await store.updateFamily(fam.id, (cur) => {
        const curList = Array.isArray(cur.modelConfigs) ? cur.modelConfigs.filter(Boolean) : [];
        return { ...cur, modelConfigs: [...curList, res.config] };
      });
      return { config: publicConfig(res.config), ...modelView(next) };
    },

    // 编辑保存(密钥留空则沿用已保存的密钥)
    'PUT /api/model-configs': async (req) => {
      const fam = await auth(req);
      if (!limits.write.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '操作太频繁了,请稍后再试');
      const b = await readBody(req);
      const id = String(b.id || '');
      const list = Array.isArray(fam.modelConfigs) ? fam.modelConfigs.filter(Boolean) : [];
      const existing = list.find((c) => c && c.id === id);
      if (!existing) throw new HttpError(404, 'config_not_found', '找不到这份模型配置,可能已经被删除');
      const res = normalizeConfigInput(b, { existing, existingList: list });
      if (!res.ok) throw new HttpError(400, res.error.code, res.error.message);
      const next = await store.updateFamily(fam.id, (cur) => {
        const curList = Array.isArray(cur.modelConfigs) ? cur.modelConfigs.filter(Boolean) : [];
        if (!curList.some((c) => c && c.id === id)) return null;
        return { ...cur, modelConfigs: curList.map((c) => (c && c.id === id ? res.config : c)) };
      });
      return { config: publicConfig(res.config), ...modelView(next) };
    },

    // 删除配置;删的是当前选中项时清空选择,回到默认配置行为
    'POST /api/model-configs/delete': async (req) => {
      const fam = await auth(req);
      if (!limits.write.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '操作太频繁了,请稍后再试');
      const b = await readBody(req);
      const id = String(b.id || '');
      const list = Array.isArray(fam.modelConfigs) ? fam.modelConfigs.filter(Boolean) : [];
      if (!list.some((c) => c && c.id === id)) throw new HttpError(404, 'config_not_found', '找不到这份模型配置,可能已经被删除');
      const next = await store.updateFamily(fam.id, (cur) => {
        const curList = Array.isArray(cur.modelConfigs) ? cur.modelConfigs.filter(Boolean) : [];
        return {
          ...cur,
          modelConfigs: curList.filter((c) => c && c.id !== id),
          activeModelConfigId: cur.activeModelConfigId === id ? '' : cur.activeModelConfigId || '',
        };
      });
      return modelView(next);
    },

    // 选择/取消选择一个配置作为当前使用的模型
    'POST /api/model-configs/select': async (req) => {
      const fam = await auth(req);
      if (!limits.write.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '操作太频繁了,请稍后再试');
      const b = await readBody(req);
      const id = String(b.id || '');
      if (id) {
        const list = Array.isArray(fam.modelConfigs) ? fam.modelConfigs.filter(Boolean) : [];
        if (!list.some((c) => c && c.id === id)) throw new HttpError(404, 'config_not_found', '找不到这份模型配置,可能已经被删除');
      }
      const next = await store.updateFamily(fam.id, (cur) => {
        const curList = Array.isArray(cur.modelConfigs) ? cur.modelConfigs.filter(Boolean) : [];
        if (id && !curList.some((c) => c && c.id === id)) return null;
        return { ...cur, activeModelConfigId: id };
      });
      return modelView(next);
    },

    // 加载当前权限内可用的模型列表
    'POST /api/model-configs/models': async (req) => {
      const fam = await auth(req);
      const b = await readBody(req);
      const rt = runtimeFromBody(b, fam);
      try {
        const models = await listModels(rt, fetchImpl);
        return { models, modelListed: models.some((m) => m.id === rt.model) };
      } catch (e) {
        throw modelUpstream(e);
      }
    },

    // 连接测试:返回延迟、模型列表和可读的失败原因;通过时记住测试结果
    'POST /api/model-configs/test': async (req) => {
      const fam = await auth(req);
      const b = await readBody(req);
      const rt = runtimeFromBody(b, fam);
      const out = await testConnection(rt, fetchImpl);
      if (b.persist) {
        const origId = b.id || (b.config && b.config.id) || '';
        if (origId) {
          await store.updateFamily(fam.id, (cur) => {
            const list = Array.isArray(cur.modelConfigs) ? cur.modelConfigs.filter(Boolean) : [];
            if (!list.some((c) => c && c.id === origId)) return null;
            return {
              ...cur,
              modelConfigs: list.map((c) =>
                c && c.id === origId
                  ? {
                      ...c,
                      lastTest: out.ok
                        ? { ok: true, at: now(), latencyMs: out.latencyMs, modelListed: !!out.modelListed }
                        : { ok: false, at: now(), code: out.error.code, message: out.error.message },
                    }
                  : c,
              ),
            };
          });
        }
      }
      return out;
    },
  };

  // 静态文件缓存:按「路径 + mtime + 大小」判断新鲜度,命中就不再读盘。
  // 同时预存 ETag 与 gzip 版本,省掉每次请求的读盘、哈希和压缩。
  const staticCache = new Map();

  async function loadStatic(file) {
    const st = await stat(file);
    if (!st.isFile()) throw new Error('not file');
    const hit = staticCache.get(file);
    if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) return hit;
    const raw = await readFile(file);
    const ext = extname(file);
    const entry = {
      mtimeMs: st.mtimeMs,
      size: st.size,
      type: TYPES[ext] || 'application/octet-stream',
      etag: `"${createHash('sha1').update(raw).digest('base64url')}"`,
      raw,
      gzip: COMPRESSIBLE.has(ext) && raw.length >= COMPRESS_MIN ? gzipSync(raw, { level: 6 }) : null,
    };
    if (staticCache.size >= STATIC_CACHE_MAX && !staticCache.has(file)) staticCache.delete(staticCache.keys().next().value);
    staticCache.set(file, entry);
    return entry;
  }

  async function serveStatic(req, res, pathname) {
    let p = pathname;
    if (p === '/' || p === '') p = '/index.html';
    const allowed = p === '/index.html' || p === '/version.txt' || p === '/favicon.ico' || p.startsWith('/src/');
    let file = allowed ? normalize(join(root, p)) : join(root, 'index.html');
    if (!file.startsWith(root)) file = join(root, 'index.html');
    let entry;
    try {
      entry = await loadStatic(file);
    } catch (_) {
      if (p === '/version.txt') {
        res.writeHead(200, { 'content-type': TYPES['.txt'], 'cache-control': 'no-store' });
        return res.end(`${version}\n`);
      }
      if (p.startsWith('/src/') || p === '/favicon.ico') {
        res.writeHead(404, { 'content-type': TYPES['.txt'] });
        return res.end('not found');
      }
      try {
        entry = await loadStatic(join(root, 'index.html'));
      } catch (e2) {
        res.writeHead(404, { 'content-type': TYPES['.txt'] });
        return res.end('not found');
      }
    }
    const cache = p === '/version.txt' ? 'no-store' : 'no-cache';
    const headers = {
      'content-type': entry.type,
      'cache-control': cache,
      etag: entry.etag,
      vary: 'accept-encoding',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'same-origin',
    };
    // 条件请求:内容没变就回 304,省掉整个响应体
    const inm = String(req.headers['if-none-match'] || '');
    if (inm && inm.split(',').some((t) => t.trim() === entry.etag || t.trim() === `W/${entry.etag}` || t.trim() === '*')) {
      res.writeHead(304, headers);
      return res.end();
    }
    const useGzip = entry.gzip && acceptsGzip(req);
    const body = useGzip ? entry.gzip : entry.raw;
    if (useGzip) headers['content-encoding'] = 'gzip';
    headers['content-length'] = body.length;
    res.writeHead(200, headers);
    if (req.method === 'HEAD') return res.end();
    return res.end(body);
  }

  // 接口响应:体积大的(主要是存档下载)按需 gzip,小响应不压,省 CPU
  function sendJson(req, res, status, payload) {
    const body = Buffer.from(JSON.stringify(payload));
    const headers = { 'content-type': TYPES['.json'], 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
    if (body.length >= COMPRESS_MIN && acceptsGzip(req)) {
      headers['content-encoding'] = 'gzip';
      headers.vary = 'accept-encoding';
      res.writeHead(status, headers);
      return res.end(gzipSync(body, { level: 6 }));
    }
    headers['content-length'] = body.length;
    res.writeHead(status, headers);
    return res.end(body);
  }

  const server = createHttpServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://x');
      let pathname;
      try {
        pathname = decodeURIComponent(url.pathname);
      } catch (_) {
        throw new HttpError(400, 'bad_path', '地址不对');
      }
      if (pathname === '/healthz') {
        res.writeHead(200, { 'content-type': TYPES['.txt'] });
        return res.end('ok');
      }
      if (pathname.startsWith('/api/')) {
        const handler = routes[`${req.method} ${pathname}`];
        if (!handler) throw new HttpError(404, 'not_found', '没有这个接口');
        const out = await handler(req);
        return sendJson(req, res, 200, out);
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'method', '不支持');
      return await serveStatic(req, res, pathname);
    } catch (e) {
      const status = e.status || 500;
      if (status >= 500 && e.code !== 'ai_failed' && e.code !== 'ai_disabled') console.error(e);
      if (!res.headersSent) return sendJson(req, res, status, { error: e.code || 'server_error', message: e.status ? e.message : '服务器出错了', ...(e.extra || {}) });
      res.end();
    }
  });

  await new Promise((ok) => server.listen(port, host, ok));
  const addr = server.address();
  return { server, port: addr.port, store, dataDir, close: () => new Promise((ok) => server.close(ok)) };
}

// 直接运行时启动
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || process.argv[2] || 8080);
  const host = process.env.HOST || '0.0.0.0';
  startServer({ port, host }).then(({ port: p, dataDir }) => {
    const ai = aiConfig();
    console.log(`星光秘境服务已启动:http://${host}:${p}/ 数据目录 ${dataDir} 自由提问 ${ai ? `${ai.provider}/${ai.model}` : '未开通'}`);
  });
  const stop = () => process.exit(0);
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}
