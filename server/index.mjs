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
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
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
    arena: createLimiter({ max: 120, windowMs: 60000 }),
    leaderboard: createLimiter({ max: 30, windowMs: 60000 }),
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
    if (!s || typeof s !== 'object' || Array.isArray(s) || typeof s.version !== 'number' || !s.profile || typeof s.profile !== 'object') return false;
    if (s.profile.nickname !== undefined && (typeof s.profile.nickname !== 'string' || s.profile.nickname.length > 48)) return false;
    return true;
  }

  // ---------- 多子女在线档案辅助 ----------
  const MAX_CHILDREN = 6;
  const ONLINE_WINDOW_MS = 5 * 60 * 1000;
  const validChildId = (id) => /^[a-zA-Z0-9_-]{1,32}$/.test(String(id || ''));

  // ---------- 全服在线排行榜 & 多人实时 KO 擂台 ----------
  const arenaRooms = new Map();
  const ARENA_EMOTES = ['加油!', '接招吧!', '你好厉害!', '一起进步!', '差点就赢了!', '握手言和!'];
  const ARENA_ROOM_TTL = 15 * 60 * 1000;
  const MAX_ARENA_ROOMS = 500;
  const LEADERBOARD_TTL = 15 * 1000;
  const leaderboardCache = new Map(); // grade -> { at, list }

  function invalidateLeaderboard() {
    leaderboardCache.clear();
  }

  function pruneArenaRooms(t) {
    for (const [id, r] of arenaRooms) {
      if (t - (r.updatedAt || r.createdAt) > ARENA_ROOM_TTL) arenaRooms.delete(id);
    }
    while (arenaRooms.size >= MAX_ARENA_ROOMS) {
      const oldest = arenaRooms.keys().next().value;
      if (!oldest) break;
      arenaRooms.delete(oldest);
    }
  }

  function makeRoomCode() {
    const used = new Set([...arenaRooms.values()].filter((r) => r.status === 'waiting').map((r) => r.code));
    for (let i = 0; i < 40; i++) {
      const code = String(1000 + Math.floor(Math.random() * 9000));
      if (!used.has(code)) return code;
    }
    for (let n = 1000; n <= 9999; n++) {
      const code = String(n);
      if (!used.has(code)) return code;
    }
    throw new HttpError(503, 'arena_full', '擂台房间太火爆了,请稍后再试');
  }

  function arenaPlayerView(p) {
    return {
      key: p.key,
      nickname: p.nickname,
      grade: p.grade,
      classId: p.classId,
      level: p.level,
      hp: p.hp,
      maxHp: 100,
      score: p.score,
      combo: p.combo,
      idx: p.idx,
      finished: !!p.finished,
      isBot: !!p.isBot,
    };
  }

  function arenaRoomView(r) {
    return {
      id: r.id,
      code: r.code,
      grade: r.grade,
      status: r.status,
      seed: r.seed,
      totalQuestions: r.totalQuestions,
      winnerKey: r.winnerKey || '',
      players: r.players.map(arenaPlayerView),
      emotes: r.emotes.slice(-12),
      updatedAt: r.updatedAt,
    };
  }

  function settleArenaRoom(r) {
    if (r.status !== 'playing') return;
    const [a, b] = r.players;
    if (!a || !b) return;
    const koA = a.hp <= 0;
    const koB = b.hp <= 0;
    const bothDone = a.finished && b.finished;
    if (!koA && !koB && !bothDone) return;
    r.status = 'finished';
    if (koA && !koB) r.winnerKey = b.key;
    else if (koB && !koA) r.winnerKey = a.key;
    else if (a.hp !== b.hp) r.winnerKey = a.hp > b.hp ? a.key : b.key;
    else if (a.score !== b.score) r.winnerKey = a.score > b.score ? a.key : b.key;
    else r.winnerKey = 'draw';
  }

  async function buildLeaderboard(gradeFilter, t) {
    const key = gradeFilter || 0;
    const hit = leaderboardCache.get(key);
    if (hit && t - hit.at < LEADERBOARD_TTL) return hit.list;
    const ids = await store.listFamilyIds();
    const rows = [];
    for (const fid of ids) {
      const fam = await store.getFamily(fid);
      if (!fam) continue;
      const map = childrenMap(fam);
      for (const entry of Object.values(map)) {
        const sum = childSummary(entry, t);
        if (gradeFilter && sum.grade !== gradeFilter) continue;
        const ko = entry.ko || { wins: 0, matches: 0, points: 0 };
        const rankScore = sum.stars * 10 + sum.level * 25 + (ko.points || 0) + sum.streak * 15;
        rows.push({
          playerKey: `${fid.slice(0, 8)}:${sum.id}`,
          nickname: sum.nickname,
          grade: sum.grade,
          term: sum.term,
          classId: sum.classId,
          level: sum.level,
          stars: sum.stars,
          streak: sum.streak,
          todayCorrect: sum.todayCorrect,
          online: sum.online,
          koWins: ko.wins || 0,
          koMatches: ko.matches || 0,
          koPoints: ko.points || 0,
          rankScore,
          cheers: sum.cheers.length,
        });
      }
    }
    rows.sort((a, b) => b.rankScore - a.rankScore || b.koWins - a.koWins || b.stars - a.stars);
    const list = rows.slice(0, 50).map((r, i) => ({ rank: i + 1, ...r }));
    leaderboardCache.set(key, { at: t, list });
    return list;
  }

  function childrenMap(fam) {
    const map = {};
    if (fam && fam.children && typeof fam.children === 'object' && !Array.isArray(fam.children)) {
      for (const [k, v] of Object.entries(fam.children)) {
        if (validChildId(k) && v && v.save) map[k] = v;
      }
    }
    // 兼容旧单子女存档:未建多子女映射时自动视为主子女 primary
    if (Object.keys(map).length === 0 && fam && fam.save) {
      map.primary = { id: 'primary', rev: fam.rev || 1, updatedAt: fam.saveUpdatedAt || fam.createdAt || 0, onlineAt: fam.saveUpdatedAt || 0, cheers: [], save: fam.save };
    }
    return map;
  }

  function childSummary(entry, t) {
    const s = entry.save || {};
    const p = s.profile || {};
    const h = s.hero || {};
    const w = s.wallet || {};
    const d = s.daily || {};
    const today = dayKey(t);
    const sameDay = d.day === today;
    const stagesCleared = Object.values(s.stages || {}).filter((x) => x && x.stars > 0).length;
    const totalStars = Object.values(s.stages || {}).reduce((acc, x) => acc + ((x && Number(x.stars)) || 0), 0);
    return {
      id: entry.id,
      nickname: String(p.nickname || '小守护者').trim().slice(0, 16) || '小守护者',
      grade: Number(p.grade) || 1,
      term: String(p.term || '上'),
      classId: String(p.classId || 'sword'),
      level: Number(h.level) || 1,
      gold: Number(w.gold) || 0,
      stars: totalStars,
      stagesCleared,
      todayCorrect: sameDay ? Number(d.correct) || 0 : 0,
      todayMinutes: sameDay ? Math.round(Number(d.minutes) || 0) : 0,
      streak: (s.streak && Number(s.streak.days)) || 0,
      rev: Number(entry.rev) || 0,
      updatedAt: Number(entry.updatedAt) || 0,
      online: !!(entry.onlineAt && t - entry.onlineAt <= ONLINE_WINDOW_MS),
      cheers: Array.isArray(entry.cheers) ? entry.cheers.slice(-10) : [],
    };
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
      invalidateLeaderboard();
      return { rev: next.rev, updatedAt: next.saveUpdatedAt };
    },

    // ---------- 多子女在线档案与家庭共学 ----------
    'GET /api/children': async (req) => {
      const fam = await auth(req);
      const t = now();
      const map = childrenMap(fam);
      const list = Object.values(map)
        .map((e) => childSummary(e, t))
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      return { children: list, maxChildren: MAX_CHILDREN, onlineCount: list.filter((c) => c.online).length };
    },

    'POST /api/children/pull': async (req) => {
      const fam = await auth(req);
      const b = await readBody(req);
      const cid = String(b.childId || 'primary');
      if (!validChildId(cid)) throw new HttpError(400, 'bad_child_id', '孩子编号格式不对');
      const map = childrenMap(fam);
      const entry = map[cid];
      if (!entry) throw new HttpError(404, 'child_not_found', '云端找不到这位孩子的档案');
      return { childId: cid, save: entry.save, rev: entry.rev, updatedAt: entry.updatedAt, cheers: entry.cheers || [] };
    },

    'PUT /api/children/save': async (req) => {
      const fam = await auth(req);
      if (!limits.write.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '同步太频繁了');
      const b = await readBody(req, MAX_SAVE_BODY);
      const cid = String(b.childId || 'primary');
      if (!validChildId(cid)) throw new HttpError(400, 'bad_child_id', '孩子编号格式不对');
      if (!validSave(b.save)) throw new HttpError(400, 'bad_save', '存档格式不对');
      let conflict = null;
      let err = null;
      const t = now();
      const next = await store.updateFamily(fam.id, (cur) => {
        const map = childrenMap(cur);
        const existing = map[cid];
        if (!existing && Object.keys(map).length >= MAX_CHILDREN) {
          err = new HttpError(400, 'too_many_children', `一个家庭账号最多支持 ${MAX_CHILDREN} 位孩子档案`);
          return null;
        }
        const curRev = existing ? existing.rev : 0;
        if (!b.force && b.baseRev !== undefined && Number(b.baseRev) !== curRev) {
          conflict = existing;
          return null;
        }
        const updated = {
          id: cid,
          rev: curRev + 1,
          updatedAt: t,
          onlineAt: t,
          cheers: existing && Array.isArray(existing.cheers) ? existing.cheers : [],
          ...(existing && existing.ko ? { ko: existing.ko } : {}),
          save: b.save,
        };
        const nextMap = { ...map, [cid]: updated };
        // 保持与单子女 /api/save 的兼容:主档案或首位孩子同步回 fam.save
        const syncRoot = cid === 'primary' || !cur.save;
        return {
          ...cur,
          children: nextMap,
          ...(syncRoot ? { save: b.save, rev: (cur.rev || 0) + 1, saveUpdatedAt: t } : {}),
        };
      });
      if (err) throw err;
      if (conflict) throw Object.assign(new HttpError(409, 'conflict', '云端有这位孩子更新的进度'), { extra: { rev: conflict.rev, updatedAt: conflict.updatedAt } });
      if (!next) throw new HttpError(401, 'unauthorized', '账号已不存在');
      const saved = next.children[cid];
      invalidateLeaderboard();
      return { childId: cid, rev: saved.rev, updatedAt: saved.updatedAt, summary: childSummary(saved, t) };
    },

    'POST /api/children/delete': async (req) => {
      const fam = await auth(req);
      if (!limits.write.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '操作太频繁了');
      const b = await readBody(req);
      const cid = String(b.childId || '');
      if (!validChildId(cid)) throw new HttpError(400, 'bad_child_id', '孩子编号格式不对');
      let notFound = false;
      const next = await store.updateFamily(fam.id, (cur) => {
        const map = childrenMap(cur);
        if (!map[cid]) {
          notFound = true;
          return null;
        }
        const nextMap = { ...map };
        delete nextMap[cid];
        const remaining = Object.values(nextMap);
        return {
          ...cur,
          children: nextMap,
          save: remaining.length ? remaining[0].save : null,
          rev: (cur.rev || 0) + 1,
          saveUpdatedAt: remaining.length ? remaining[0].updatedAt : 0,
        };
      });
      if (notFound) throw new HttpError(404, 'child_not_found', '找不到这位孩子的档案');
      if (!next) throw new HttpError(401, 'unauthorized', '账号已不存在');
      invalidateLeaderboard();
      return { deleted: true, childId: cid };
    },

    'POST /api/children/cheer': async (req) => {
      const fam = await auth(req);
      if (!limits.write.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '点赞太快啦,休息一下');
      const b = await readBody(req);
      const cid = String(b.childId || '');
      if (!validChildId(cid)) throw new HttpError(400, 'bad_child_id', '孩子编号格式不对');
      const from = String(b.from || '家人').trim().slice(0, 12) || '家人';
      let notFound = false;
      const t = now();
      const next = await store.updateFamily(fam.id, (cur) => {
        const map = childrenMap(cur);
        if (!map[cid]) {
          notFound = true;
          return null;
        }
        const prev = map[cid];
        const cheers = [...(Array.isArray(prev.cheers) ? prev.cheers : []), { from, at: t }].slice(-20);
        return { ...cur, children: { ...map, [cid]: { ...prev, cheers } } };
      });
      if (notFound) throw new HttpError(404, 'child_not_found', '找不到这位孩子的档案');
      if (!next) throw new HttpError(401, 'unauthorized', '账号已不存在');
      return { childId: cid, cheers: next.children[cid].cheers };
    },

    // ---------- 全服在线排行榜 & 多人实时 KO 擂台接口 ----------
    'GET /api/arena/leaderboard': async (req) => {
      if (!limits.leaderboard.take(clientIp(req), now())) throw new HttpError(429, 'rate_limited', '刷新太频繁啦,稍等一下再看榜单');
      const u = new URL(req.url, 'http://x');
      const g = Number(u.searchParams.get('grade')) || 0;
      const list = await buildLeaderboard(g >= 1 && g <= 5 ? g : 0, now());
      return { leaderboard: list, grade: g, onlinePlayers: list.filter((x) => x.online).length };
    },

    'POST /api/arena/match': async (req) => {
      const fam = await auth(req);
      const t = now();
      if (!limits.arena.take(fam.id, t)) throw new HttpError(429, 'rate_limited', '操作太快啦,稍等片刻');
      pruneArenaRooms(t);
      const b = await readBody(req);
      const cid = String(b.childId || 'primary');
      if (!validChildId(cid)) throw new HttpError(400, 'bad_child_id', '孩子编号格式不对');
      const map = childrenMap(fam);
      const entry = map[cid];
      const sum = entry ? childSummary(entry, t) : { id: cid, nickname: String(b.nickname || '小守护者').slice(0, 12), grade: Number(b.grade) || 3, classId: String(b.classId || 'sword'), level: 1 };
      const playerKey = `${fam.id.slice(0, 8)}:${cid}`;
      const me = { key: playerKey, fid: fam.id, childId: cid, nickname: sum.nickname, grade: sum.grade, classId: sum.classId, level: sum.level, hp: 100, score: 0, combo: 0, idx: 0, finished: false, isBot: false };

      // 1. 按房间号加入好友房间
      const code = String(b.code || '').trim();
      if (code) {
        const room = [...arenaRooms.values()].find((r) => r.code === code && r.status === 'waiting');
        if (!room) throw new HttpError(404, 'room_not_found', '找不到这个房间号,或者房间已经开战啦');
        if (room.players.some((p) => p.key === playerKey)) return { room: arenaRoomView(room), myKey: playerKey };
        room.players.push(me);
        room.status = 'playing';
        room.updatedAt = t;
        room.emotes.push({ from: me.nickname, text: '加入擂台,准备迎战!', at: t });
        return { room: arenaRoomView(room), myKey: playerKey };
      }

      // 2. 自动匹配同年级正在等待的真人玩家(非仅开房模式)
      if (!b.createOnly) {
        const waiting = [...arenaRooms.values()].find(
          (r) => r.status === 'waiting' && r.players.length === 1 && r.players[0].key !== playerKey && Math.abs(r.grade - sum.grade) <= 1,
        );
        if (waiting) {
          waiting.players.push(me);
          waiting.status = 'playing';
          waiting.updatedAt = t;
          waiting.emotes.push({ from: me.nickname, text: '匹配成功,一起切磋吧!', at: t });
          return { room: arenaRoomView(waiting), myKey: playerKey };
        }
      }

      // 3. 创建新房间(可立即开战影子对手,或发 4 位房间号邀请好友/兄妹加入)
      const roomId = `r_${t.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
      const room = {
        id: roomId,
        code: makeRoomCode(),
        grade: sum.grade,
        status: b.instantBot ? 'playing' : 'waiting',
        createdAt: t,
        updatedAt: t,
        seed: Math.floor(Math.random() * 1e9),
        totalQuestions: 5,
        winnerKey: '',
        players: [me],
        emotes: [{ from: me.nickname, text: '登上星光擂台!', at: t }],
      };
      if (b.instantBot) {
        const bots = [
          { nickname: '闪亮的星影', classId: 'sword' },
          { nickname: '机灵的小海豚', classId: 'shield' },
          { nickname: '认真的小猫头鹰', classId: 'medic' },
        ];
        const pick = bots[Math.floor(Math.random() * bots.length)];
        room.players.push({
          key: `bot:${roomId}`,
          fid: '',
          childId: '',
          nickname: pick.nickname,
          grade: sum.grade,
          classId: pick.classId,
          level: Math.max(1, sum.level),
          hp: 100,
          score: 0,
          combo: 0,
          idx: 0,
          finished: false,
          isBot: true,
        });
      }
      arenaRooms.set(roomId, room);
      return { room: arenaRoomView(room), myKey: playerKey };
    },

    'POST /api/arena/room/state': async (req) => {
      const fam = await auth(req);
      const t = now();
      if (!limits.arena.take(fam.id, t)) throw new HttpError(429, 'rate_limited', '请求太频繁');
      pruneArenaRooms(t);
      const b = await readBody(req);
      const room = arenaRooms.get(String(b.roomId || ''));
      if (!room) throw new HttpError(404, 'room_not_found', '擂台房间已结束');
      if (!room.players.some((p) => p.fid === fam.id)) throw new HttpError(403, 'not_in_room', '你不在这个擂台里');
      return { room: arenaRoomView(room) };
    },

    'POST /api/arena/room/start-bot': async (req) => {
      const fam = await auth(req);
      const t = now();
      const b = await readBody(req);
      const room = arenaRooms.get(String(b.roomId || ''));
      if (!room) throw new HttpError(404, 'room_not_found', '擂台房间已结束');
      if (room.status === 'waiting' && room.players.length === 1) {
        const host = room.players[0];
        if (host.fid !== fam.id) throw new HttpError(403, 'forbidden', '只有房主可以开启影子对手');
        room.players.push({
          key: `bot:${room.id}`,
          fid: '',
          childId: '',
          nickname: '闪亮的星影',
          grade: room.grade,
          classId: host.classId === 'sword' ? 'shield' : 'sword',
          level: host.level,
          hp: 100,
          score: 0,
          combo: 0,
          idx: 0,
          finished: false,
          isBot: true,
        });
        room.status = 'playing';
        room.updatedAt = t;
        room.emotes.push({ from: '闪亮的星影', text: '我来陪你切磋,接招吧!', at: t });
      }
      return { room: arenaRoomView(room) };
    },

    'POST /api/arena/room/answer': async (req) => {
      const fam = await auth(req);
      const t = now();
      if (!limits.arena.take(fam.id, t)) throw new HttpError(429, 'rate_limited', '提交太快啦');
      const b = await readBody(req);
      const room = arenaRooms.get(String(b.roomId || ''));
      if (!room) throw new HttpError(404, 'room_not_found', '擂台房间已结束');
      const cid = String(b.childId || 'primary');
      const me = room.players.find((p) => p.fid === fam.id && p.childId === cid);
      const foe = me ? room.players.find((p) => p !== me) : null;
      if (!me || !foe) throw new HttpError(403, 'not_in_room', '你不在这个擂台里');
      if (room.status !== 'playing') return { room: arenaRoomView(room), dmg: 0, botDmg: 0 };

      const correct = !!b.correct;
      const fast = !!b.fast;
      let dmg = 0;
      let botDmg = 0;
      me.idx = Math.min(room.totalQuestions, me.idx + 1);
      if (correct) {
        me.combo += 1;
        dmg = 22 + (fast ? 6 : 0) + Math.min(12, (me.combo - 1) * 4);
        me.score += dmg;
        foe.hp = Math.max(0, foe.hp - dmg);
      } else {
        me.combo = 0;
        me.hp = Math.max(0, me.hp - 12);
      }
      if (me.idx >= room.totalQuestions) me.finished = true;

      // 如果是影子对手,同步结算这一回合对手的作答表现
      if (foe.isBot && foe.hp > 0 && me.hp > 0) {
        foe.idx = Math.min(room.totalQuestions, foe.idx + 1);
        const botHit = ((room.seed + foe.idx * 37) % 10) < 7;
        if (botHit) {
          foe.combo += 1;
          botDmg = 18 + Math.min(8, (foe.combo - 1) * 4);
          foe.score += botDmg;
          me.hp = Math.max(0, me.hp - botDmg);
        } else {
          foe.combo = 0;
        }
        if (foe.idx >= room.totalQuestions) foe.finished = true;
      }

      room.updatedAt = t;
      settleArenaRoom(room);

      // 对局结束时自动把 KO 战绩记入双方家庭档案,实时刷新全服排名
      if (room.status === 'finished' && !room.recorded) {
        room.recorded = true;
        try {
          for (const p of room.players) {
            if (p.isBot || !p.fid) continue;
            const won = room.winnerKey === p.key;
            const draw = room.winnerKey === 'draw';
            const addPts = won ? 30 : draw ? 15 : 8;
            await store.updateFamily(p.fid, (cur) => {
              const m = childrenMap(cur);
              const curEntry = m[p.childId];
              if (!curEntry) return null;
              const prevKo = curEntry.ko || { wins: 0, matches: 0, points: 0 };
              const nextKo = { wins: prevKo.wins + (won ? 1 : 0), matches: prevKo.matches + 1, points: prevKo.points + addPts };
              return { ...cur, children: { ...m, [p.childId]: { ...curEntry, onlineAt: t, ko: nextKo } } };
            });
          }
          invalidateLeaderboard();
        } catch (err) {
          room.recorded = false;
          throw err;
        }
      }
      return { room: arenaRoomView(room), dmg, botDmg };
    },

    'POST /api/arena/room/emote': async (req) => {
      const fam = await auth(req);
      const t = now();
      if (!limits.arena.take(fam.id, t)) throw new HttpError(429, 'rate_limited', '表情发太快啦');
      const b = await readBody(req);
      const room = arenaRooms.get(String(b.roomId || ''));
      if (!room) throw new HttpError(404, 'room_not_found', '擂台房间已结束');
      const cid = String(b.childId || 'primary');
      const me = room.players.find((p) => p.fid === fam.id && p.childId === cid);
      if (!me) throw new HttpError(403, 'not_in_room', '你不在这个擂台里');
      const text = ARENA_EMOTES.includes(b.text) ? b.text : ARENA_EMOTES[0];
      room.emotes.push({ from: me.nickname, text, at: t });
      if (room.emotes.length > 20) room.emotes.splice(0, room.emotes.length - 20);
      room.updatedAt = t;
      return { room: arenaRoomView(room) };
    },

    'POST /api/tutor/ask': async (req) => {
      const fam = await auth(req);
      if (!limits.tutor.take(fam.id, now())) throw new HttpError(429, 'rate_limited', '问得太快啦,先想一想再问吧');
      const b = await readBody(req);
      const settings = (fam.save && fam.save.settings) || {};
      const anyChildAi = Object.values(childrenMap(fam)).some((c) => c && c.save && c.save.settings && c.save.settings.aiTutor === true);
      if (settings.aiTutor !== true && !anyChildAi) throw new HttpError(403, 'ai_off', '家长还没有打开自由提问');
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
      const payload = {
        question: screened.question,
        grade: Number(b.grade) || 0,
        subject: b.subject,
        nickname: String(b.nickname || '').slice(0, 12),
        role: b.role === 'star' ? 'star' : 'tutor',
        favorite: String(b.favorite || '').slice(0, 20),
        history: Array.isArray(b.history) ? b.history.slice(-6) : [],
      };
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

  const staticInflight = new Map();
  async function loadStatic(file) {
    const st = await stat(file);
    if (!st.isFile()) throw new Error('not file');
    const hit = staticCache.get(file);
    if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) return hit;
    if (staticInflight.has(file)) return staticInflight.get(file);
    const job = (async () => {
      const raw = await readFile(file);
      const ext = extname(file);
      const entry = {
        mtimeMs: st.mtimeMs,
        size: st.size,
        type: TYPES[ext] || 'application/octet-stream',
        etag: `"${createHash('sha1').update(raw).digest('base64url')}"`,
        raw,
        gzip: COMPRESSIBLE.has(ext) && raw.length >= COMPRESS_MIN ? await gzipAsync(raw, { level: 6 }) : null,
      };
      if (staticCache.size >= STATIC_CACHE_MAX && !staticCache.has(file)) staticCache.delete(staticCache.keys().next().value);
      staticCache.set(file, entry);
      return entry;
    })();
    staticInflight.set(file, job);
    try {
      return await job;
    } finally {
      staticInflight.delete(file);
    }
  }

  async function serveStatic(req, res, pathname) {
    if (pathname.includes('\0') || pathname.includes('\\')) throw new HttpError(400, 'bad_path', '地址不对');
    let p = pathname;
    if (p === '/' || p === '') p = '/index.html';
    let file;
    let isAsset = false;
    if (p === '/index.html' || p === '/version.txt' || p === '/favicon.ico' || p === '/manifest.webmanifest' || p === '/sw.js') {
      file = join(root, p.slice(1));
      isAsset = p !== '/index.html' && p !== '/version.txt';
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
    const cache = p === '/version.txt'
      ? 'no-store'
      : p.startsWith('/src/vendor/') || p.startsWith('/src/assets/')
        ? 'public, max-age=86400'
        : 'no-cache';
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
