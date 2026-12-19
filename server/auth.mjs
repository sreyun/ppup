// 家长账号:密码用 scrypt 加盐哈希;登录凭据是服务端签名的令牌(不在服务端保存会话)。
import { scrypt, randomBytes, timingSafeEqual, createHmac, createHash, createCipheriv, createDecipheriv } from 'node:crypto';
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

// 用户名:手机号、邮箱或 3-64 位字母数字;统一转小写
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
export async function loadSecret(dataDir, env = process.env) {
  if (env && env.APP_SECRET && env.APP_SECRET.length >= 16) return env.APP_SECRET;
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

const ENC_PREFIX = 'enc:v1:';
const deriveAesKey = (secret) => createHash('sha256').update(`ppup-aes-v1:${secret}`).digest();

// 第三方 API 密钥落盘加密(AES-256-GCM);兼容读取旧版明文
export function encryptSecret(secret, plaintext) {
  const text = String(plaintext ?? '');
  if (!text || text.startsWith(ENC_PREFIX)) return text;
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', deriveAesKey(secret), iv);
  const ct = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${ENC_PREFIX}${iv.toString('base64url')}:${tag.toString('base64url')}:${ct.toString('base64url')}`;
}

export function decryptSecret(secret, stored) {
  const text = String(stored ?? '');
  if (!text.startsWith(ENC_PREFIX)) return text;
  const parts = text.slice(ENC_PREFIX.length).split(':');
  if (parts.length !== 3) return '';
  try {
    const iv = Buffer.from(parts[0], 'base64url');
    const tag = Buffer.from(parts[1], 'base64url');
    const ct = Buffer.from(parts[2], 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', deriveAesKey(secret), iv);
    decipher.setAuthTag(tag);
    return Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');
  } catch (_) {
    return '';
  }
}

const b64u = (buf) => Buffer.from(buf).toString('base64url');

// 令牌里带上密码版本号:改密码或删除账号后旧令牌立即失效
export function signToken(secret, { fid, pv }, now = Date.now()) {
  const payload = b64u(JSON.stringify({ fid, pv, exp: now + TOKEN_DAYS * 86400000 }));
  const sig = b64u(createHmac('sha256', secret).update(payload).digest());
  return `${payload}.${sig}`;
}

export function verifyToken(secret, token, now = Date.now()) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const want = createHmac('sha256', secret).update(payload).digest();
  const got = Buffer.from(sig, 'base64url');
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data || typeof data !== 'object' || typeof data.fid !== 'string' || typeof data.exp !== 'number' || data.exp < now) return null;
    return data;
  } catch (_) {
    return null;
  }
}

// 简单的滑动窗口限流(内存里,单进程够用;带定时清理与硬上限防内存涨爆)
export function createLimiter({ max, windowMs, maxKeys = 10000 }) {
  const hits = new Map();
  let lastPrune = 0;
  function prune(now) {
    if (now - lastPrune >= 60000) {
      lastPrune = now;
      for (const [k, v] of hits) {
        if (!v.some((t) => now - t < windowMs)) hits.delete(k);
      }
    }
    while (hits.size > maxKeys) {
      hits.delete(hits.keys().next().value);
    }
  }
  return {
    take(key, now = Date.now()) {
      const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
      if (list.length >= max) {
        hits.delete(key);
        hits.set(key, list);
        if (hits.size > maxKeys) prune(now);
        return false;
      }
      list.push(now);
      hits.delete(key);
      hits.set(key, list);
      if (hits.size > Math.min(5000, maxKeys)) prune(now);
      return true;
    },
  };
}
