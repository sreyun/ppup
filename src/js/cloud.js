// 云端能力客户端(二期服务端):
// - 家长账号注册/登录/改密/注销(令牌存本机 localStorage,密码不落地)
// - 存档上传/下载(带版本冲突检测,不会静默覆盖云端或本机)
// - 墨老师自由提问(需要服务端配置了 AI 且家长在云端存档里打开开关)
// 全部请求失败都转成带 code 的中文错误;服务端不可用时页面自动退回单机模式。
const TOKEN_KEY = 'ppup.cloud.token';
const META_KEY = 'ppup.cloud.meta';

const hasStorage = typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function';

function readStorage(key) {
  try {
    return hasStorage ? localStorage.getItem(key) : null;
  } catch (_) {
    return null;
  }
}
function writeStorage(key, val) {
  try {
    if (!hasStorage) return;
    if (val === null || val === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, val);
  } catch (_) {
    /* 隐私模式或存储已满时只保留在内存里 */
  }
}

let config = { accounts: false, ai: false, aiDaily: 0, modelConfigs: false, persistent: false, version: '' };
let configLoaded = false;
let token = readStorage(TOKEN_KEY) || '';
let account = null;
let meta = {};
try {
  meta = JSON.parse(readStorage(META_KEY) || '{}') || {};
} catch (_) {
  meta = {};
}
function saveMeta() {
  writeStorage(META_KEY, JSON.stringify(meta));
}

function setToken(t) {
  token = t || '';
  writeStorage(TOKEN_KEY, token || null);
  if (!token) {
    account = null;
    meta = {};
    saveMeta();
  }
}

class CloudError extends Error {
  constructor(message, code = 'cloud_error', status = 0, data = null) {
    super(message);
    this.name = 'CloudError';
    this.code = code;
    this.status = status;
    this.data = data;
  }
}

async function request(method, path, body, { auth = true, timeout = 12000 } = {}) {
  if (typeof fetch !== 'function') throw new CloudError('当前环境不能联网', 'no_fetch');
  const headers = { accept: 'application/json' };
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (auth && token) headers.authorization = `Bearer ${token}`;
  let res;
  try {
    const init = { method, headers };
    if (body !== undefined) init.body = JSON.stringify(body);
    if (typeof AbortSignal !== 'undefined' && AbortSignal.timeout) init.signal = AbortSignal.timeout(timeout);
    res = await fetch(path, init);
  } catch (e) {
    const aborted = e && (e.name === 'TimeoutError' || e.name === 'AbortError');
    throw new CloudError(aborted ? '请求超时了,请检查网络后再试' : '连不上云端服务,请稍后再试', 'network');
  }
  let data = null;
  const text = await res.text();
  try {
    data = text ? JSON.parse(text) : {};
  } catch (_) {
    if (res.ok) throw new CloudError('云端返回了无法识别的内容', 'bad_response', res.status);
    throw new CloudError('云端服务暂时不可用', 'bad_response', res.status);
  }
  if (!res.ok) {
    if (res.status === 401 && auth) {
      // 令牌失效:清掉本地登录态,让页面回到未登录
      setToken('');
    }
    throw new CloudError((data && data.message) || '请求没有成功', (data && data.error) || 'request_failed', res.status, data);
  }
  return data;
}

// 读取服务端配置。失败时保持 accounts=false(单机模式),不弹错误
export async function loadCloudConfig() {
  try {
    const out = await request('GET', '/api/config', undefined, { auth: false, timeout: 4000 });
    if (out && typeof out === 'object' && typeof out.accounts === 'boolean') {
      config = { accounts: !!out.accounts, ai: !!out.ai, aiDaily: Number(out.aiDaily) || 0, modelConfigs: !!out.modelConfigs, persistent: !!out.persistent, version: String(out.version || '') };
    } else {
      config = { accounts: false, ai: false, aiDaily: 0, modelConfigs: false, persistent: false, version: '' };
    }
  } catch (_) {
    config = { accounts: false, ai: false, aiDaily: 0, modelConfigs: false, persistent: false, version: '' };
  }
  configLoaded = true;
  if (token) refreshAccount().catch(() => {});
  return config;
}

export function cloudConfig() {
  return config;
}

export function isCloudConfigured() {
  return !!(config.accounts && token);
}

export function isLoggedIn() {
  return !!token && !!account;
}

// 自由提问是否可用:服务端有默认模型配置,或当前账号选中了自定义模型配置
export function aiAvailable() {
  return !!(config.ai || (account && account.activeModel));
}

export function cloudSnapshot() {
  return {
    config: { ...config },
    configLoaded,
    token: !!token,
    account: account ? { ...account } : null,
    meta: { ...meta },
    loggedIn: !!token && !!account,
  };
}

function setAccount(data) {
  const a = data && data.account ? data.account : data;
  if (!a || !a.username) return null;
  account = { ...a, rev: Number(a.rev) || 0 };
  account.activeModel = a.activeModel && a.activeModel.id ? { id: a.activeModel.id } : null;
  meta = { ...meta, username: a.username, rev: account.rev, remoteUpdatedAt: Number(a.saveUpdatedAt) || 0 };
  saveMeta();
  return account;
}

export async function refreshAccount() {
  if (!token) return null;
  const data = await request('GET', '/api/account');
  const acc = setAccount(data);
  try {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('ppup-cloud-ready'));
  } catch (_) {
    /* 非浏览器环境 */
  }
  return acc;
}

export async function register(username, password, consent) {
  const data = await request('POST', '/api/account/register', { username, password, consent: !!consent }, { auth: false });
  setToken(data.token);
  return setAccount(data);
}

export async function login(username, password) {
  const data = await request('POST', '/api/account/login', { username, password }, { auth: false });
  setToken(data.token);
  return setAccount(data);
}

export function logout() {
  setToken('');
}

export async function changePassword(oldPassword, newPassword) {
  const data = await request('POST', '/api/account/password', { old: oldPassword, password: newPassword });
  if (data.token) setToken(data.token);
  return true;
}

export async function deleteAccount(password) {
  await request('POST', '/api/account/delete', { password });
  setToken('');
  return true;
}

// 下载云端存档。返回 {save, rev, updatedAt};云端没有存档时 save 为 null
export async function pullSave() {
  const data = await request('GET', '/api/save');
  if (account) {
    account.rev = Number(data.rev) || 0;
    account.saveUpdatedAt = Number(data.updatedAt) || 0;
    account.hasSave = !!data.save;
  }
  meta = { ...meta, rev: Number(data.rev) || 0, remoteUpdatedAt: Number(data.updatedAt) || 0, lastPullAt: Date.now() };
  saveMeta();
  return { save: data.save || null, rev: Number(data.rev) || 0, updatedAt: Number(data.updatedAt) || 0 };
}

// 上传本机存档。baseRev 默认用账号当前记录的云端版本;遇到并发修改会抛 code=conflict
export async function pushSave(save, { baseRev, force = false } = {}) {
  const base = baseRev !== undefined ? baseRev : account ? account.rev : meta.rev || 0;
  const data = await request('PUT', '/api/save', { save, baseRev: Number(base) || 0, force: !!force });
  const rev = Number(data.rev) || 0;
  if (account) {
    account.rev = rev;
    account.saveUpdatedAt = Number(data.updatedAt) || 0;
    account.hasSave = true;
  }
  meta = { ...meta, rev, remoteUpdatedAt: Number(data.updatedAt) || 0, lastPushAt: Date.now() };
  saveMeta();
  return { rev, updatedAt: Number(data.updatedAt) || 0 };
}

// 墨老师自由提问 / 小星伙伴 AI 对话。返回 {answer, left} 或 {blocked, reason, flag, answer}
export async function askTutor({ question, grade, subject, nickname, role = 'tutor', favorite = '', history = [] }) {
  return request('POST', '/api/tutor/ask', { question, grade, subject, nickname, role, favorite, history });
}

// ---------- 自定义模型配置(仅家长账号可用,返回结构已脱敏,不含明文密钥) ----------
async function syncActiveModel(activeId) {
  if (!account) return;
  if (activeId) account.activeModel = { id: activeId };
  else account.activeModel = null;
}

// 列出全部已保存配置;返回 {configs, activeId}
export async function listModelConfigs() {
  const data = await request('GET', '/api/model-configs');
  await syncActiveModel(data.activeId || '');
  return { configs: Array.isArray(data.configs) ? data.configs : [], activeId: data.activeId || '' };
}

// 新建或保存编辑。editingId 为空表示新建;编辑时 apiKey 可留空沿用已保存的密钥
export async function saveModelConfig(editingId, config) {
  const payload = {
    name: config.name,
    protocol: config.protocol,
    model: config.model,
    baseUrl: config.baseUrl,
    apiKey: config.apiKey || '',
    connection: { timeoutMs: config.timeoutMs, retries: config.retries, headers: config.headers || {} },
    params: { temperature: config.temperature, maxTokens: config.maxTokens, topP: config.topP },
  };
  let data;
  if (editingId) data = await request('PUT', '/api/model-configs', { id: editingId, ...payload });
  else data = await request('POST', '/api/model-configs', payload);
  await syncActiveModel(data.activeId || '');
  return { config: data.config, configs: Array.isArray(data.configs) ? data.configs : [], activeId: data.activeId || '' };
}

export async function deleteModelConfig(id) {
  const data = await request('POST', '/api/model-configs/delete', { id });
  await syncActiveModel(data.activeId || '');
  return { configs: Array.isArray(data.configs) ? data.configs : [], activeId: data.activeId || '' };
}

// 选择要使用的配置;id 为空表示取消选择、恢复默认模型
export async function selectModelConfig(id) {
  const data = await request('POST', '/api/model-configs/select', { id: id || '' });
  await syncActiveModel(data.activeId || '');
  return { configs: Array.isArray(data.configs) ? data.configs : [], activeId: data.activeId || '' };
}

// 加载当前密钥权限内可用的模型列表。传已保存的 {id} 或未保存的 {config}
export async function fetchModelList(target) {
  const body = target && target.id ? { id: target.id } : { config: target && target.config };
  const data = await request('POST', '/api/model-configs/models', body, { timeout: 65000 });
  return { models: Array.isArray(data.models) ? data.models : [], modelListed: !!data.modelListed };
}

// 连接测试。失败时也会返回统一结构 {ok:false, latencyMs, error:{code,message}}
export async function testModelConnection(target, { persist = false } = {}) {
  const body = target && target.id ? { id: target.id, persist: !!persist } : { config: target && target.config, persist: false };
  return request('POST', '/api/model-configs/test', body, { timeout: 65000 });
}

// ---------- 多子女在线档案与家庭共学 ----------
export async function listCloudChildren() {
  const data = await request('GET', '/api/children');
  return {
    children: Array.isArray(data.children) ? data.children : [],
    maxChildren: Number(data.maxChildren) || 6,
    onlineCount: Number(data.onlineCount) || 0,
  };
}

export async function pullChildSave(childId) {
  const data = await request('POST', '/api/children/pull', { childId });
  meta.childRevs = meta.childRevs || {};
  meta.childRevs[childId] = Number(data.rev) || 0;
  meta.lastPullAt = Date.now();
  saveMeta();
  return data;
}

export async function pushChildSave(childId, save, { baseRev, force = false } = {}) {
  const knownRev = baseRev !== undefined ? baseRev : (meta.childRevs && meta.childRevs[childId]);
  const payload = { childId, save, force: !!force };
  if (knownRev !== undefined) payload.baseRev = knownRev;
  const data = await request('PUT', '/api/children/save', payload);
  meta.childRevs = meta.childRevs || {};
  meta.childRevs[childId] = Number(data.rev) || 0;
  meta.lastPushAt = Date.now();
  saveMeta();
  return data;
}

export async function deleteCloudChild(childId) {
  const data = await request('POST', '/api/children/delete', { childId });
  if (meta.childRevs) delete meta.childRevs[childId];
  saveMeta();
  return data;
}

export async function cheerCloudChild(childId, from) {
  return request('POST', '/api/children/cheer', { childId, from });
}

// ---------- 在线星光排行榜 & 多人实时 KO 擂台 ----------
export async function fetchLeaderboard(grade = 0) {
  const qs = grade ? `?grade=${encodeURIComponent(grade)}` : '';
  return request('GET', `/api/arena/leaderboard${qs}`, undefined, { auth: false });
}

export async function arenaMatch(payload) {
  return request('POST', '/api/arena/match', payload);
}

export async function arenaRoomState(roomId) {
  return request('POST', '/api/arena/room/state', { roomId });
}

export async function arenaStartBot(roomId) {
  return request('POST', '/api/arena/room/start-bot', { roomId });
}

export async function arenaSubmitAnswer(payload) {
  return request('POST', '/api/arena/room/answer', payload);
}

export async function arenaSendEmote(roomId, childId, text) {
  return request('POST', '/api/arena/room/emote', { roomId, childId, text });
}

export function cloudErrorText(e) {
  if (!e) return '出了点小问题,请稍后再试';
  const map = {
    bad_login: '账号或密码不对',
    exists: '这个账号已经注册过了,请直接登录',
    rate_limited: '操作太频繁了,请稍后再试',
    ai_off: '家长还没有在云端存档里打开自由提问',
    ai_quota: '今天的问题额度用完啦,明天再来问墨老师吧',
    ai_disabled: '云端暂时没有开通自由提问',
    ai_failed: '墨老师暂时没想好,过一会儿再问吧',
    network: '连不上云端服务,请检查网络后再试',
    conflict: '云端有更新的进度,需要先确认怎么处理',
  };
  return (e.code && map[e.code]) || e.message || '出了点小问题,请稍后再试';
}

export { CloudError };
