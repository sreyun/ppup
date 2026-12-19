// 家长账号:密码用 scrypt 加盐哈希;登录凭据是服务端签名的令牌(不在服务端保存会话)。
import { scrypt, randomBytes, timingSafeEqual, createHmac } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const KEYLEN = 32;
export const TOKEN_DAYS = 30;

function scryptAsync(password, salt) {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEYLEN, { N: 16384, r: 8, p: 1 }, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scryptAsync(password, salt);
  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`;
}

export async function verifyPassword(password, stored) {
  const [kind, saltB64, keyB64] = String(stored || '').split('$');
  if (kind !== 'scrypt' || !saltB64 || !keyB64) return false;
  const key = await scryptAsync(password, Buffer.from(saltB64, 'base64'));
  const want = Buffer.from(keyB64, 'base64');
  return want.length === key.length && timingSafeEqual(want, key);
}

// 用户名:手机号、邮箱或 3-32 位字母数字;统一转小写
export function normalizeUsername(u) {
  const s = String(u || '').trim().toLowerCase();
  if (!/^[a-z0-9_.@+-]{3,64}$/.test(s)) return null;
  return s;
}

export function passwordProblem(p) {
  const s = String(p || '');
  if (s.length < 8) return '密码至少 8 位';
  if (s.length > 128) return '密码太长了';
  if (!/[a-zA-Z]/.test(s) || !/\d/.test(s)) return '密码需要同时包含字母和数字';
  return null;
}

// 签名密钥:优先用环境变量 APP_SECRET,否则在数据目录生成一次并保存
export async function loadSecret(dataDir) {
  if (process.env.APP_SECRET && process.env.APP_SECRET.length >= 16) return process.env.APP_SECRET;
  const file = join(dataDir, 'secret.key');
  try {
    const s = (await readFile(file, 'utf8')).trim();
    if (s.length >= 32) return s;
  } catch (_) {
    /* 第一次启动 */
  }
  const s = randomBytes(32).toString('hex');
  await writeFile(file, s, { encoding: 'utf8', mode: 0o600 });
  return s;
}

const b64u = (buf) => Buffer.from(buf).toString('base64url');

// 令牌里带上密码版本号:改密码或删除账号后旧令牌立即失效
export function signToken(secret, { fid, pv }, now = Date.now()) {
  const payload = b64u(JSON.stringify({ fid, pv, exp: now + TOKEN_DAYS * 86400000 }));
  const sig = b64u(createHmac('sha256', secret).update(payload).digest());
  return `${payload}.${sig}`;
}

export function verifyToken(secret, token, now = Date.now()) {
  const [payload, sig] = String(token || '').split('.');
  if (!payload || !sig) return null;
  const want = createHmac('sha256', secret).update(payload).digest();
  const got = Buffer.from(sig, 'base64url');
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.exp || data.exp < now) return null;
    return data;
  } catch (_) {
    return null;
  }
}

// 简单的滑动窗口限流(内存里,单进程够用)
export function createLimiter({ max, windowMs }) {
  const hits = new Map();
  return {
    take(key, now = Date.now()) {
      const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
      if (list.length >= max) {
        hits.set(key, list);
        return false;
      }
      list.push(now);
      hits.set(key, list);
      if (hits.size > 5000) for (const k of hits.keys()) if (!hits.get(k).some((t) => now - t < windowMs)) hits.delete(k);
      return true;
    },
  };
}
