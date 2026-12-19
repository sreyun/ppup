// 星光秘境服务端:提供静态页面,以及二期的家长账号、存档同步、墨老师自由提问接口。
// 只用 Node 自带模块。用法:node server/index.mjs(环境变量见 docs/服务端.md)
import { createServer as createHttpServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { gzip, gzipSync } from 'node:zlib';
import { promisify } from 'node:util';
import { createStore } from './store.mjs';
import { hashPassword, verifyPassword, normalizeUsername, passwordProblem, loadSecret, signToken, verifyToken, createLimiter, encryptSecret, decryptSecret } from './auth.mjs';
import { aiConfig, screenQuestion, askTutor } from './tutor.mjs';
import { MAX_CONFIGS, ModelError, normalizeConfigInput, publicConfig, runtimeConfig, activeCustomConfig, listModels, testConnection } from './modelconfig.mjs';

const gzipAsync = promisify(gzip);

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
const DEFAULT_BODY = 64 * 1024;
const MAX_SAVE_BODY = 2 * 1024 * 1024;
const STATIC_CACHE_MAX = 300;
const CSP_HEADER = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'self'";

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
function isMounted(dir, env = process.env) {
  if (env.DATA_PERSISTENT) return env.DATA_PERSISTENT === '1';
  try {
    const target = resolve(dir);
    return readFileSync('/proc/self/mountinfo', 'utf8')
      .split('\n')
      .some((l) => {
        const mp = l.split(' ')[4];
        return mp && mp !== '/' && (target === mp || target.startsWith(`${mp}/`));
      });
  } catch (_) {
    return false;
  }
}

export async function startServer({ root, dataDir, port = 0, host = '127.0.0.1', env = process.env, fetchImpl = fetch, now = () => Date.now() } = {}) {
  root = resolve(root || join(dirname(fileURLToPath(import.meta.url)), '..'));
  const srcRoot = resolve(root, 'src') + sep;
  dataDir = resolve(dataDir || env.DATA_DIR || join(root, 'data'));
  const store = createStore(dataDir);
  await store.init();
  const secret = await loadSecret(dataDir, env);
  const ai = aiConfig(env);
  const aiDaily = Number(env.AI_DAILY_LIMIT || 30);
  const persistent = isMounted(dataDir, env);
  const trustProxy = env.TRUST_PROXY === '1';
  const allowPrivateModelUrls = env.ALLOW_PRIVATE_MODEL_URLS === '1';
  let version = env.VERSION || '';
  try {
    version = version || (await readFile(join(root, 'version.txt'), 'utf8')).trim();
  } catch (_) {
    version = version || 'dev';
  }

  const rateLogin = Number(env.RATE_LOGIN || 10);
  const limits = {
    register: createLimiter({ max: Number(env.RATE_REGISTER || 5), windowMs: 3600000 }),
    login: createLimiter({ max: rateLogin, windowMs: 600000 }),
    loginIp: createLimiter({ max: Number(env.RATE_LOGIN_IP || Math.max(rateLogin * 3, 30)), windowMs: 600000 }),
    accountSec: createLimiter({ max: Number(env.RATE_ACCOUNT_SEC || 10), windowMs: 600000 }),
    tutor: createLimiter({ max: 6, windowMs: 60000 }),
    write: createLimiter({ max: 60, windowMs: 60000 }),
    modelProbe: createLimiter({ max: Number(env.RATE_MODEL_PROBE || 20), windowMs: 60000 }),
  };

  function clientIp(req) {
    if (trustProxy) {
      const realIp = String(req.headers['x-real-ip'] || '').trim();
      if (realIp) return realIp;
      const xffParts = String(req.headers['x-forwarded-for'] || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (xffParts.length) return xffParts[xffParts.length - 1];
    }
    return req.socket.remoteAddress || '?';
  }

  async function readBody(req, maxBytes = DEFAULT_BODY) {
    const cl = Number(req.headers['content-length']);
    if (Number.isFinite(cl) && cl > maxBytes) throw new HttpError(413, 'too_large', '数据太大了');
    const chunks = [];
    let size = 0;
    for await (const c of req) {
      size += c.length;
      if (size > maxBytes) throw new HttpError(413, 'too_large', '数据太大了');
      chunks.push(c);
    }
    if (!size) return {};
    let parsed;
    try {
      parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch (_) {
      throw new HttpError(400, 'bad_json', '请求格式不对');
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new HttpError(400, 'bad_json', '请求格式不对');
    return parsed;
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

  // 家庭记录里的自定义模型密钥落盘加密,内存中按需解密供校验/脱敏/调用
  const decryptCfg = (c) => (c && typeof c === 'object' ? { ...c, apiKey: decryptSecret(secret, c.apiKey) } : c);
  const encryptCfg = (c) => (c && typeof c === 'object' ? { ...c, apiKey: encryptSecret(secret, c.apiKey) } : c);
  const decryptedConfigs = (fam) => (Array.isArray(fam && fam.modelConfigs) ? fam.modelConfigs : []).filter(Boolean).map(decryptCfg);
  const decryptedFam = (fam) => (fam ? { ...fam, modelConfigs: decryptedConfigs(fam) } : fam);

  const accountView = (fam) => {
    const cm = activeCustomConfig(decryptedFam(fam));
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
  const modelView = (fam) => ({
    configs: decryptedConfigs(fam).map(publicConfig),
    activeId: (fam && fam.activeModelConfigId) || '',
  });
  const modelUpstream = (e) => {
    if (e instanceof ModelError) {
      const st = e.code === 'timeout' ? 504 : e.code === 'blocked_url' || e.code === 'bad_url' ? 400 : 502;
      return new HttpError(st, e.code, e.message);
    }
    return e;
  };
  // 加载模型列表 / 连接测试时,既支持已保存的配置(id),也支持表单里还没保存的配置(config)
  function runtimeFromBody(b, fam) {
    const list = decryptedConfigs(fam);
    if (b.config && typeof b.config === 'object' && !Array.isArray(b.config)) {
      const src = b.config;
      const existing = src.id ? list.find((c) => c && c.id === src.id) || null : null;
      const res = normalizeConfigInput(src, { existing, existingList: [] });
      if (!res.ok) throw new HttpError(400, res.error.code, res.error.message);
      const rt = runtimeConfig(res.config);
      if (!rt.ok) throw new HttpError(400, rt.error.code, rt.error.message);
      return { ...rt.cfg, allowPrivate: allowPrivateModelUrls };
    }
    const id = b.id || fam.activeModelConfigId;
    if (!id) throw new HttpError(404, 'config_not_found', '还没有选择自定义模型配置');
    const found = list.find((c) => c && c.id === id);
    if (!found) throw new HttpError(404, 'config_not_found', '找不到这份模型配置,可能已经被删除');
    const rt = runtimeConfig(found);
    if (!rt.ok) throw new HttpError(400, rt.error.code, rt.error.message);
    return { ...rt.cfg, allowPrivate: allowPrivateModelUrls };
  }

  function validSave(s) {
    return s && typeof s === 'object' && !Array.isArray(s) && typeof s.version === 'number' && s.profile && typeof s.profile === 'object';
  }

  const routes = {
    'GET /api/config': async () => ({ accounts: true, ai: !!ai, aiDaily, modelConfigs: true, persistent, version }),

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
      const ip = clientIp(req);
      const t = now();
      if (!limits.loginIp.take(ip, t)) throw new HttpError(429, 'rate_limited', '尝试次数太多了,请 10 分钟后再试');
      const b = await readBody(req);
      const username = normalizeUsername(b.username);
      if (!limits.login.take(`${ip}|${username}`, t)) throw new HttpError(429, 'rate_limited', '尝试次数太多了,请 10 分钟后再试');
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
      if (!limits.accountSec.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '操作太频繁了,请稍后再试');
      const b = await readBody(req);
      if (!(await verifyPassword(String(b.old || ''), fam.passHash))) throw new HttpError(401, 'bad_login', '原密码不对');
      const pp = passwordProblem(b.password);
      if (pp) throw new HttpError(400, 'bad_password', pp);
      const passHash = await hashPassword(b.password);
      const next = await store.updateFamily(fam.id, (cur) => ({ ...cur, passHash, pv: (cur.pv || 0) + 1 }));
      if (!next) throw new HttpError(401, 'unauthorized', '账号已不存在');
      return { token: issue(next) };
    },

    'POST /api/account/delete': async (req) => {
      const fam = await auth(req);
      if (!limits.accountSec.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '操作太频繁了,请稍后再试');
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
      const b = await readBody(req, MAX_SAVE_BODY);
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
      if (!next) throw new HttpError(401, 'unauthorized', '账号已不存在');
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
      const custom = activeCustomConfig(decryptedFam(fam));
      if (!ai && !custom.ok) throw new HttpError(503, 'ai_disabled', '墨老师的自由提问还没有开通');
      const today = dayKey(now());
      let quotaHit = false;
      let nextCount = 0;
      const reserved = await store.updateFamily(fam.id, (cur) => {
        const curUsed = cur.aiUsage && cur.aiUsage.day === today ? cur.aiUsage.count : 0;
        if (curUsed >= aiDaily) {
          quotaHit = true;
          return null;
        }
        nextCount = curUsed + 1;
        return { ...cur, aiUsage: { day: today, count: nextCount } };
      });
      if (!reserved) throw new HttpError(401, 'unauthorized', '账号已不存在');
      if (quotaHit) throw new HttpError(429, 'ai_quota', `今天已经问了 ${aiDaily} 个问题啦,明天再来问吧`);
      const refundQuota = () =>
        store
          .updateFamily(fam.id, (cur) => {
            if (!cur.aiUsage || cur.aiUsage.day !== today || cur.aiUsage.count <= 0) return null;
            return { ...cur, aiUsage: { day: today, count: cur.aiUsage.count - 1 } };
          })
          .catch(() => {});
      const payload = { question: screened.question, grade: Number(b.grade) || 0, subject: b.subject, nickname: String(b.nickname || '').slice(0, 12) };
      let answer = null;
      let usedProvider = '';
      if (custom.ok) {
        try {
          answer = await askTutor({ ...custom.cfg, allowPrivate: allowPrivateModelUrls }, payload, fetchImpl);
          usedProvider = 'custom';
        } catch (e) {
          console.error('custom tutor error:', e.message);
          if (!ai) {
            await refundQuota();
            throw new HttpError(502, 'ai_failed', '墨老师暂时没想好,过一会儿再问吧');
          }
        }
      }
      if (answer === null) {
        if (!ai) {
          await refundQuota();
          throw new HttpError(502, 'ai_failed', '墨老师暂时没想好,过一会儿再问吧');
        }
        try {
          answer = await askTutor({ ...ai, allowPrivate: true }, payload, fetchImpl);
          usedProvider = ai.provider;
        } catch (e) {
          console.error('tutor error:', e.message);
          await refundQuota();
          throw new HttpError(502, 'ai_failed', '墨老师暂时没想好,过一会儿再问吧');
        }
      }
      return { answer, left: Math.max(0, aiDaily - nextCount), provider: usedProvider };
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
      let created = null;
      let err = null;
      const next = await store.updateFamily(fam.id, (cur) => {
        const curList = decryptedConfigs(cur);
        if (curList.length >= MAX_CONFIGS) {
          err = new HttpError(400, 'too_many_configs', `最多保存 ${MAX_CONFIGS} 份模型配置,请先删除不用的`);
          return null;
        }
        const res = normalizeConfigInput(b, { existing: null, existingList: curList });
        if (!res.ok) {
          err = new HttpError(400, res.error.code, res.error.message);
          return null;
        }
        created = res.config;
        const rawList = Array.isArray(cur.modelConfigs) ? cur.modelConfigs.filter(Boolean) : [];
        return { ...cur, modelConfigs: [...rawList, encryptCfg(res.config)] };
      });
      if (err) throw err;
      if (!next) throw new HttpError(401, 'unauthorized', '账号已不存在');
      return { config: publicConfig(created), ...modelView(next) };
    },

    // 编辑保存(密钥留空则沿用已保存的密钥)
    'PUT /api/model-configs': async (req) => {
      const fam = await auth(req);
      if (!limits.write.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '操作太频繁了,请稍后再试');
      const b = await readBody(req);
      const id = String(b.id || '');
      let saved = null;
      let err = null;
      const next = await store.updateFamily(fam.id, (cur) => {
        const curList = decryptedConfigs(cur);
        const existing = curList.find((c) => c && c.id === id);
        if (!existing) {
          err = new HttpError(404, 'config_not_found', '找不到这份模型配置,可能已经被删除');
          return null;
        }
        const res = normalizeConfigInput(b, { existing, existingList: curList });
        if (!res.ok) {
          err = new HttpError(400, res.error.code, res.error.message);
          return null;
        }
        saved = res.config;
        const rawList = Array.isArray(cur.modelConfigs) ? cur.modelConfigs.filter(Boolean) : [];
        return { ...cur, modelConfigs: rawList.map((c) => (c && c.id === id ? encryptCfg(res.config) : c)) };
      });
      if (err) throw err;
      if (!next) throw new HttpError(401, 'unauthorized', '账号已不存在');
      return { config: publicConfig(saved), ...modelView(next) };
    },

    // 删除配置;删的是当前选中项时清空选择,回到默认配置行为
    'POST /api/model-configs/delete': async (req) => {
      const fam = await auth(req);
      if (!limits.write.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '操作太频繁了,请稍后再试');
      const b = await readBody(req);
      const id = String(b.id || '');
      let err = null;
      const next = await store.updateFamily(fam.id, (cur) => {
        const curList = Array.isArray(cur.modelConfigs) ? cur.modelConfigs.filter(Boolean) : [];
        if (!curList.some((c) => c && c.id === id)) {
          err = new HttpError(404, 'config_not_found', '找不到这份模型配置,可能已经被删除');
          return null;
        }
        return {
          ...cur,
          modelConfigs: curList.filter((c) => c && c.id !== id),
          activeModelConfigId: cur.activeModelConfigId === id ? '' : cur.activeModelConfigId || '',
        };
      });
      if (err) throw err;
      if (!next) throw new HttpError(401, 'unauthorized', '账号已不存在');
      return modelView(next);
    },

    // 选择/取消选择一个配置作为当前使用的模型
    'POST /api/model-configs/select': async (req) => {
      const fam = await auth(req);
      if (!limits.write.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '操作太频繁了,请稍后再试');
      const b = await readBody(req);
      const id = String(b.id || '');
      let err = null;
      const next = await store.updateFamily(fam.id, (cur) => {
        const curList = Array.isArray(cur.modelConfigs) ? cur.modelConfigs.filter(Boolean) : [];
        if (id && !curList.some((c) => c && c.id === id)) {
          err = new HttpError(404, 'config_not_found', '找不到这份模型配置,可能已经被删除');
          return null;
        }
        return { ...cur, activeModelConfigId: id };
      });
      if (err) throw err;
      if (!next) throw new HttpError(401, 'unauthorized', '账号已不存在');
      return modelView(next);
    },

    // 加载当前权限内可用的模型列表
    'POST /api/model-configs/models': async (req) => {
      const fam = await auth(req);
      if (!limits.modelProbe.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '检测太频繁了,请稍后再试');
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
      if (!limits.modelProbe.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '检测太频繁了,请稍后再试');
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
    if (pathname.includes('\0') || pathname.includes('\\')) throw new HttpError(400, 'bad_path', '地址不对');
    let p = pathname;
    if (p === '/' || p === '') p = '/index.html';
    let file;
    let isAsset = false;
    if (p === '/index.html' || p === '/version.txt' || p === '/favicon.ico') {
      file = join(root, p.slice(1));
      isAsset = p === '/favicon.ico';
    } else if (p.startsWith('/src/')) {
      const candidate = resolve(root, `.${p}`);
      if (!candidate.startsWith(srcRoot)) {
        res.writeHead(404, { 'content-type': TYPES['.txt'], 'x-content-type-options': 'nosniff' });
        return res.end('not found');
      }
      file = candidate;
      isAsset = true;
    } else {
      file = join(root, 'index.html');
    }
    let entry;
    try {
      entry = await loadStatic(file);
    } catch (_) {
      if (p === '/version.txt') {
        res.writeHead(200, { 'content-type': TYPES['.txt'], 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
        return res.end(`${version}\n`);
      }
      if (isAsset) {
        res.writeHead(404, { 'content-type': TYPES['.txt'], 'x-content-type-options': 'nosniff' });
        return res.end('not found');
      }
      try {
        entry = await loadStatic(join(root, 'index.html'));
      } catch (e2) {
        res.writeHead(404, { 'content-type': TYPES['.txt'], 'x-content-type-options': 'nosniff' });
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
      'x-frame-options': 'DENY',
      'referrer-policy': 'same-origin',
      'permissions-policy': 'camera=(), microphone=(self), geolocation=()',
    };
    if (entry.type.startsWith('text/html')) headers['content-security-policy'] = CSP_HEADER;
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

  // 接口响应:体积大的(主要是存档下载)按需异步 gzip,小响应不压,省 CPU 且不阻塞事件循环
  async function sendJson(req, res, status, payload) {
    const body = Buffer.from(JSON.stringify(payload));
    const headers = {
      'content-type': TYPES['.json'],
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'same-origin',
    };
    if (body.length >= COMPRESS_MIN && acceptsGzip(req)) {
      const compressed = await gzipAsync(body, { level: 6 });
      headers['content-encoding'] = 'gzip';
      headers.vary = 'accept-encoding';
      headers['content-length'] = compressed.length;
      res.writeHead(status, headers);
      return res.end(compressed);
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
        res.writeHead(200, { 'content-type': TYPES['.txt'], 'cache-control': 'no-store' });
        return res.end('ok');
      }
      if (pathname.startsWith('/api/')) {
        const handler = routes[`${req.method} ${pathname}`];
        if (!handler) throw new HttpError(404, 'not_found', '没有这个接口');
        const out = await handler(req);
        return await sendJson(req, res, 200, out);
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'method', '不支持');
      return await serveStatic(req, res, pathname);
    } catch (e) {
      const status = e.status || 500;
      if (status >= 500 && e.code !== 'ai_failed' && e.code !== 'ai_disabled') console.error(e);
      if (!res.headersSent) return await sendJson(req, res, status, { error: e.code || 'server_error', message: e.status ? e.message : '服务器出错了', ...(e.extra || {}) });
      res.end();
    }
  });

  server.requestTimeout = 30000;
  server.headersTimeout = 15000;
  server.keepAliveTimeout = 15000;

  await new Promise((ok) => server.listen(port, host, ok));
  const addr = server.address();
  return {
    server,
    port: addr.port,
    store,
    dataDir,
    close: async () => {
      await new Promise((ok) => server.close(ok));
      await store.flush();
    },
  };
}

// 直接运行时启动
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || process.argv[2] || 8080);
  const host = process.env.HOST || '0.0.0.0';
  let running = null;
  let stopping = false;
  startServer({ port, host })
    .then((s) => {
      running = s;
      const ai = aiConfig();
      console.log(`星光秘境服务已启动:http://${host}:${s.port}/ 数据目录 ${s.dataDir} 自由提问 ${ai ? `${ai.provider}/${ai.model}` : '未开通'}`);
    })
    .catch((e) => {
      console.error('服务启动失败:', e);
      process.exit(1);
    });
  const stop = () => {
    if (stopping) return;
    stopping = true;
    const force = setTimeout(() => process.exit(1), 10000);
    force.unref();
    (running ? running.close() : Promise.resolve()).finally(() => process.exit(0));
  };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}
