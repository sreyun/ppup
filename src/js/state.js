// 存档:一期 MVP 保存在浏览器本地(localStorage),不上传任何数据。二期接入服务端后改为服务端为准。
import { SAVE_VERSION, decayMastery, ensureDaily } from './engine.js';
import { HOUR } from './util.js';

const KEY = 'ppup.save.v1';
const CHILDREN_KEY = 'ppup.children.v1';
const ACTIVE_KEY = 'ppup.activeChild.v1';
const FLUSH_MS = 400;
let pendingSave = null;
let flushTimer = null;

function readChildrenStore() {
  try {
    const raw = localStorage.getItem(CHILDREN_KEY);
    const obj = raw ? JSON.parse(raw) : null;
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) return obj;
  } catch (_) {}
  return {};
}

function writeChildrenStore(map) {
  try {
    localStorage.setItem(CHILDREN_KEY, JSON.stringify(map));
  } catch (_) {}
}

export function getActiveChildId() {
  try {
    return localStorage.getItem(ACTIVE_KEY) || 'primary';
  } catch (_) {
    return 'primary';
  }
}

function setActiveChildIdRaw(id) {
  try {
    localStorage.setItem(ACTIVE_KEY, id);
  } catch (_) {}
}

export function newChildId() {
  return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function ensureMigrated() {
  const map = readChildrenStore();
  if (Object.keys(map).length > 0) return map;
  try {
    const legacyRaw = localStorage.getItem(KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      if (legacy && legacy.version === SAVE_VERSION) {
        map.primary = legacy;
        writeChildrenStore(map);
        setActiveChildIdRaw('primary');
      }
    }
  } catch (_) {}
  return map;
}

function writeNow(save) {
  try {
    const id = (save && save.childId) || getActiveChildId() || 'primary';
    if (save && !save.childId) save.childId = id;
    localStorage.setItem(KEY, JSON.stringify(save));
    const map = readChildrenStore();
    map[id] = save;
    writeChildrenStore(map);
    setActiveChildIdRaw(id);
  } catch (_) {
    /* 存储已满或被禁用时忽略,下次再存 */
  }
}

// 存档越用越大(实测约 75 KB),每次变动都同步序列化 + 写 localStorage 会拖慢答题。
// 改成短防抖:400 毫秒内的多次改动合并成一次写入;页面隐藏、关闭前立即落盘,不会丢进度。
export function persist(save) {
  pendingSave = save;
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    const s = pendingSave;
    pendingSave = null;
    if (s) writeNow(s);
  }, FLUSH_MS);
}

export function flushSave() {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  const s = pendingSave;
  pendingSave = null;
  if (s) writeNow(s);
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  window.addEventListener('pagehide', flushSave);
  window.addEventListener('beforeunload', flushSave);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushSave();
  });
}

export function loadSave(now) {
  try {
    const map = ensureMigrated();
    const activeId = getActiveChildId();
    const s = map[activeId] || Object.values(map)[0] || null;
    if (!s || s.version !== SAVE_VERSION) return null;
    const resolvedId = map[activeId] ? activeId : Object.keys(map)[0];
    s.childId = s.childId || resolvedId;
    setActiveChildIdRaw(s.childId);
    pruneAnswered(s, now);
    decayMastery(s, now);
    normalizeSave(s);
    ensureDaily(s, now);
    return s;
  } catch (_) {
    return null;
  }
}

export function listChildren() {
  const map = ensureMigrated();
  return Object.entries(map)
    .filter(([, s]) => s && s.version === SAVE_VERSION && s.profile)
    .map(([id, s]) => childSummary(s, id))
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export function childSummary(s, id) {
  const p = (s && s.profile) || {};
  const h = (s && s.hero) || {};
  const w = (s && s.wallet) || {};
  const d = (s && s.daily) || {};
  const stars = Object.values((s && s.stages) || {}).reduce((acc, x) => acc + ((x && Number(x.stars)) || 0), 0);
  const stagesCleared = Object.values((s && s.stages) || {}).filter((x) => x && x.stars > 0).length;
  return {
    id: id || (s && s.childId) || 'primary',
    nickname: p.nickname || '小守护者',
    grade: Number(p.grade) || 1,
    term: p.term || '上',
    classId: p.classId || 'sword',
    gender: p.gender || '',
    level: Number(h.level) || 1,
    gold: Number(w.gold) || 0,
    stars,
    stagesCleared,
    todayCorrect: Number(d.correct) || 0,
    todayMinutes: Math.round(Number(d.minutes) || 0),
    streak: (s && s.streak && Number(s.streak.days)) || 0,
    updatedAt: (s && s.updatedAt) || 0,
  };
}

export function setActiveChild(childId, now) {
  flushSave();
  const map = ensureMigrated();
  const s = map[childId];
  if (!s || s.version !== SAVE_VERSION) return null;
  s.childId = childId;
  setActiveChildIdRaw(childId);
  pruneAnswered(s, now);
  decayMastery(s, now);
  normalizeSave(s);
  ensureDaily(s, now);
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch (_) {}
  return s;
}

export function upsertChild(save, childId) {
  flushSave();
  const id = childId || save.childId || newChildId();
  save.childId = id;
  normalizeSave(save);
  const map = ensureMigrated();
  map[id] = save;
  writeChildrenStore(map);
  setActiveChildIdRaw(id);
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch (_) {}
  return id;
}

export function removeChild(childId) {
  flushSave();
  const map = ensureMigrated();
  delete map[childId];
  writeChildrenStore(map);
  const keys = Object.keys(map);
  if (keys.length) {
    setActiveChildIdRaw(keys[0]);
    try {
      localStorage.setItem(KEY, JSON.stringify(map[keys[0]]));
    } catch (_) {}
  } else {
    localStorage.removeItem(KEY);
    localStorage.removeItem(ACTIVE_KEY);
  }
  return keys[0] || null;
}

// 兼容早期版本存档:补齐后来新增的设置与字段,避免旧存档打开后缺字段报错
export function normalizeSave(s) {
  if (!s || typeof s !== 'object') return s;
  s.settings = s.settings || {};
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    if (s.settings[k] === undefined || s.settings[k] === null) s.settings[k] = v;
  }
  s.settings.eyeBreakMinutes = Math.max(2, Math.min(60, Math.round(Number(s.settings.eyeBreakMinutes) || 15)));
  s.settings.sessionMinutes = Math.max(5, Math.min(180, Math.round(Number(s.settings.sessionMinutes) || 15)));
  s.settings.dailyMinutes = Math.max(s.settings.sessionMinutes, Math.min(360, Math.round(Number(s.settings.dailyMinutes) || 30)));
  s.profile = s.profile || {};
  s.profile.term = s.profile.term || '上';
  if (typeof s.updatedAt !== 'number') s.updatedAt = s.createdAt || Date.now();
  s.wallet = s.wallet || { gold: 0, tickets: 0 };
  if (typeof s.wallet.tickets !== 'number') s.wallet.tickets = 0;
  s.inventory = s.inventory || [];
  s.equipped = s.equipped || { weapon: null, skin: 'default' };
  s.dialogueLog = s.dialogueLog || [];
  s.answered = s.answered || {};
  s.mastery = s.mastery || {};
  s.wrongBook = s.wrongBook || {};
  s.stages = s.stages || {};
  s.ledger = s.ledger || [];
  s.wishes = s.wishes || [];
  s.attention = s.attention || [];
  s.companion = s.companion || {};
  s.companion.memory = s.companion.memory || { favorite: '', facts: [], lastSummary: null };
  s.companion.memory.facts = s.companion.memory.facts || [];
  s.companion.usedLines = s.companion.usedLines || {};
  s.companion.album = s.companion.album || [];
  s.companion.tips = s.companion.tips || [];
  return s;
}

const DEFAULT_SETTINGS = {
  sessionMinutes: 15,
  dailyMinutes: 30,
  eyeBreakMinutes: 15,
  windowStart: 7,
  windowEnd: 21,
  voice: true,
  sfx: true,
  voiceChat: true,
  aiTutor: false,
  demoDue: false,
};

// 云端同步下载的存档先做校验与补全,再替换本地
export function validateCloudSave(data) {
  if (!data || typeof data !== 'object' || data.version !== SAVE_VERSION) return null;
  if (!data.profile || typeof data.profile.grade !== 'number') return null;
  return normalizeSave(data);
}

export function wipeSave() {
  pendingSave = null;
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  localStorage.removeItem(KEY);
  localStorage.removeItem(CHILDREN_KEY);
  localStorage.removeItem(ACTIVE_KEY);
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
