// 存档:一期 MVP 保存在浏览器本地(localStorage),不上传任何数据。二期接入服务端后改为服务端为准。
import { SAVE_VERSION, decayMastery, ensureDaily } from './engine.js';
import { HOUR } from './util.js';

const KEY = 'ppup.save.v1';

export function loadSave(now) {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || s.version !== SAVE_VERSION) return null;
    pruneAnswered(s, now);
    decayMastery(s, now);
    ensureDaily(s, now);
    return s;
  } catch (_) {
    return null;
  }
}

export function persist(save) {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch (_) {
    /* 存储已满或被禁用时忽略,下次再存 */
  }
}

export function wipeSave() {
  localStorage.removeItem(KEY);
}

// 只保留 48 小时内的作答时间,用于“24 小时内重复答对不再发奖励”
function pruneAnswered(s, now) {
  for (const k of Object.keys(s.answered)) if (now - s.answered[k] > 48 * HOUR) delete s.answered[k];
}

// 家长密码只存哈希
export async function hashPin(pin) {
  const data = new TextEncoder().encode(`ppup-parent:${pin}`);
  if (!(globalThis.crypto && crypto.subtle)) {
    // 非安全上下文(如直接打开本地文件)没有 subtle,退回简单哈希
    let h = 5381;
    for (const b of data) h = ((h * 33) ^ b) >>> 0;
    return `djb2:${h.toString(16)}`;
  }
  const buf = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
