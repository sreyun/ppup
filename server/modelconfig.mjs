// 自定义模型配置:校验、脱敏、运行时转换,以及「加载可用模型 / 连接测试」的上游调用。
// 配置保存在家长账号的家庭记录里,API 密钥不会出现在任何返回给前端的结构里。
// 支持两种标准协议:
//   openai    —— POST {baseUrl}/chat/completions、GET {baseUrl}/models,Authorization: Bearer <key>
//   anthropic —— POST {baseUrl}/messages、GET {baseUrl}/models,x-api-key + anthropic-version。
// baseUrl 会自动规整:末尾多余斜杠去掉;anthropic 未带 /v1 时补上 /v1;openai 只有域名时补 /v1。
import { randomBytes } from 'node:crypto';
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

export const MAX_CONFIGS = 10;
export const NAME_MAX = 30;
export const TIMEOUT_MIN = 3000;
export const TIMEOUT_MAX = 60000;
export const TIMEOUT_DEFAULT = 20000;
export const RETRIES_MAX = 3;
export const RETRIES_DEFAULT = 0;
export const TEMP_MAX = 2;
export const MAX_TOKENS_MIN = 50;
export const MAX_TOKENS_MAX = 2000;
export const PROTOCOLS = ['openai', 'anthropic'];
export const DEFAULT_ANTHROPIC_VERSION = '2023-06-01';

const MODEL_RE = /^[A-Za-z0-9][A-Za-z0-9._:\/-]{0,99}$/;
const HEADER_NAME_RE = /^[A-Za-z][A-Za-z0-9-]{0,39}$/;
const FORBIDDEN_HEADERS = new Set(['host', 'content-length', 'content-type', 'connection', 'transfer-encoding', 'authorization', 'x-api-key', 'cookie']);
const KEY_RE = /^[\x21-\x7e]{1,300}$/;

// 带错误码的上游异常,index.mjs 会把它翻译成对应的 HTTP 状态与中文提示
export class ModelError extends Error {
  constructor(code, message, status = 0) {
    super(message);
    this.name = 'ModelError';
    this.code = code;
    this.status = status;
  }
}

const fail = (code, message) => ({ ok: false, error: { code, message } });

// 规整接口地址,返回 { ok, baseUrl } 或 { ok:false, error }
export function normalizeBaseUrl(protocol, raw) {
  const text = String(raw ?? '').trim();
  if (!text) return fail('bad_url', '请填写接口地址');
  if (text.length > 300) return fail('bad_url', '接口地址太长了(最多 300 个字符)');
  if (/\s/.test(text)) return fail('bad_url', '接口地址里不能有空格或换行');
  let u;
  try {
    u = new URL(text);
  } catch (_) {
    return fail('bad_url', '接口地址格式不对,应类似 https://api.openai.com/v1');
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return fail('bad_url', '接口地址只支持 http:// 或 https:// 开头');
  if (u.username || u.password) return fail('bad_url', '接口地址里不能包含账号密码,密钥请填在 API 密钥里');
  if (u.search || u.hash) return fail('bad_url', '接口地址不要带 ? 或 # 后面的内容');
  let path = u.pathname.replace(/\/+$/, '');
  // 标准协议版本路径:缺失时补 /v1,避免用户只填域名导致 404
  if (!/\/v1$/i.test(path)) {
    if (protocol === 'anthropic' || path === '') path = `${path}/v1`;
  }
  return { ok: true, baseUrl: `${u.origin}${path}` };
}

function normalizeHeaders(raw) {
  if (raw === undefined || raw === null || raw === '') return { ok: true, headers: {} };
  if (typeof raw !== 'object' || Array.isArray(raw)) return fail('bad_headers', '自定义请求头格式不对,应为键值对');
  const entries = Object.entries(raw);
  if (entries.length > 10) return fail('bad_headers', '自定义请求头最多 10 个');
  const out = {};
  const seen = new Set();
  for (const [k, v] of entries) {
    const name = String(k).trim();
    if (!name) return fail('bad_headers', '自定义请求头里有空的名称');
    if (!HEADER_NAME_RE.test(name)) return fail('bad_headers', `自定义请求头名称不合法:${name}`);
    const key = name.toLowerCase();
    if (FORBIDDEN_HEADERS.has(key)) return fail('bad_headers', `自定义请求头不能覆盖 ${name}(密钥和鉴权由配置统一处理)`);
    if (seen.has(key)) return fail('bad_headers', `自定义请求头重复:${name}`);
    seen.add(key);
    const val = String(v ?? '').trim();
    if (/[\r\n]/.test(val)) return fail('bad_headers', `自定义请求头的值不能换行:${name}`);
    if (val.length > 200) return fail('bad_headers', `自定义请求头的值太长了:${name}`);
    out[name] = val;
  }
  return { ok: true, headers: out };
}

// 校验并生成可保存的配置对象;existing 用于编辑时保留密钥与创建时间,existingList 用于查重
export function normalizeConfigInput(body, { existing = null, existingList = [] } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail('bad_config', '配置内容格式不对');

  const name = String(body.name ?? '').trim();
  if (!name) return fail('bad_name', '请填写显示名称');
  if (name.length > NAME_MAX) return fail('bad_name', `显示名称最多 ${NAME_MAX} 个字符`);
  if (/[\x00-\x1f\x7f]/.test(name)) return fail('bad_name', '显示名称里不能有控制字符');

  const protocol = String(body.protocol ?? '').trim().toLowerCase();
  if (!PROTOCOLS.includes(protocol)) return fail('bad_protocol', '协议只支持 openai 或 anthropic');

  const model = String(body.model ?? '').trim();
  if (!model) return fail('bad_model', '请填写模型标识');
  if (!MODEL_RE.test(model)) return fail('bad_model', '模型标识格式不对,只能包含字母、数字和 . _ : / -');

  const baseRes = normalizeBaseUrl(protocol, body.baseUrl);
  if (!baseRes.ok) return baseRes;
  const baseUrl = baseRes.baseUrl;

  // 密钥:编辑时留空表示继续用已保存的密钥
  const incomingKey = body.apiKey === undefined || body.apiKey === null ? '' : String(body.apiKey).trim();
  const apiKey = incomingKey || (existing && existing.apiKey ? existing.apiKey : '');
  if (!apiKey) return fail('bad_key', '请填写 API 密钥');
  if (!KEY_RE.test(apiKey)) return fail('bad_key', 'API 密钥格式不对,不能包含空格或换行,最多 300 个字符');

  const oldConn = (existing && existing.connection) || {};
  const connIn = body.connection && typeof body.connection === 'object' && !Array.isArray(body.connection) ? body.connection : {};
  const timeoutRaw = connIn.timeoutMs === undefined ? oldConn.timeoutMs ?? TIMEOUT_DEFAULT : connIn.timeoutMs;
  const timeoutMs = Number(timeoutRaw);
  if (!Number.isInteger(timeoutMs) || timeoutMs < TIMEOUT_MIN || timeoutMs > TIMEOUT_MAX) {
    return fail('bad_timeout', `超时时间应为 ${TIMEOUT_MIN}-${TIMEOUT_MAX} 毫秒之间的整数`);
  }
  const retriesRaw = connIn.retries === undefined ? oldConn.retries ?? RETRIES_DEFAULT : connIn.retries;
  const retries = Number(retriesRaw);
  if (!Number.isInteger(retries) || retries < 0 || retries > RETRIES_MAX) {
    return fail('bad_retries', `失败重试次数应为 0-${RETRIES_MAX} 之间的整数`);
  }
  const headersIn = connIn.headers === undefined ? oldConn.headers ?? {} : connIn.headers;
  const headRes = normalizeHeaders(headersIn);
  if (!headRes.ok) return headRes;

  const oldParams = (existing && existing.params) || {};
  const paramIn = body.params && typeof body.params === 'object' && !Array.isArray(body.params) ? body.params : {};
  const numParam = (key, dflt, min, max, label) => {
    const raw = paramIn[key] === undefined ? oldParams[key] ?? dflt : paramIn[key];
    const n = Number(raw);
    if (!Number.isFinite(n) || n < min || n > max) return { ok: false, error: `${label}应在 ${min}-${max} 之间` };
    return { ok: true, value: n };
  };
  const temp = numParam('temperature', 0.4, 0, TEMP_MAX, '温度');
  if (!temp.ok) return fail('bad_param', temp.error);
  const maxTokensRaw = paramIn.maxTokens === undefined ? oldParams.maxTokens ?? 400 : paramIn.maxTokens;
  const maxTokens = Number(maxTokensRaw);
  if (!Number.isInteger(maxTokens) || maxTokens < MAX_TOKENS_MIN || maxTokens > MAX_TOKENS_MAX) {
    return fail('bad_param', `最大输出长度应为 ${MAX_TOKENS_MIN}-${MAX_TOKENS_MAX} 之间的整数`);
  }
  const topP = numParam('topP', 1, 0, 1, '核采样 topP');
  if (!topP.ok) return fail('bad_param', topP.error);

  // 查重:显示名称与「协议 + 接口地址 + 模型标识」都要求唯一
  const lowerName = name.toLowerCase();
  const dupName = existingList.find((c) => c && c.id !== (existing && existing.id) && String(c.name || '').trim().toLowerCase() === lowerName);
  if (dupName) return fail('duplicate_name', `已经有叫“${dupName.name}”的配置了,请换一个显示名称`);
  const sig = (c) => `${String(c.protocol || '').toLowerCase()}|${String(c.baseUrl || '').toLowerCase()}|${String(c.model || '').toLowerCase()}`;
  const selfSig = sig({ protocol, baseUrl, model });
  const dupSig = existingList.find((c) => c && c.id !== (existing && existing.id) && sig(c) === selfSig);
  if (dupSig) return fail('duplicate_model', `已经有一份相同接口地址和模型标识的配置(“${dupSig.name}”),请直接编辑它`);

  return {
    ok: true,
    config: {
      id: (existing && existing.id) || `mc_${randomBytes(8).toString('hex')}`,
      name,
      protocol,
      model,
      baseUrl,
      apiKey,
      connection: { timeoutMs, retries, headers: headRes.headers },
      params: { temperature: temp.value, maxTokens, topP: topP.value },
      createdAt: (existing && existing.createdAt) || Date.now(),
      updatedAt: Date.now(),
      lastTest: (existing && existing.lastTest) || null,
    },
  };
}

// 给前端的脱敏视图:只留密钥尾号,绝不回传明文
export function publicConfig(cfg) {
  const key = String((cfg && cfg.apiKey) || '');
  return {
    id: cfg.id,
    name: cfg.name,
    protocol: cfg.protocol,
    model: cfg.model,
    baseUrl: cfg.baseUrl,
    hasKey: !!key,
    keyHint: key ? `••••${key.slice(-4)}` : '',
    connection: {
      timeoutMs: (cfg.connection && cfg.connection.timeoutMs) || TIMEOUT_DEFAULT,
      retries: (cfg.connection && cfg.connection.retries) || 0,
      headers: { ...((cfg.connection && cfg.connection.headers) || {}) },
    },
    params: {
      temperature: cfg.params && cfg.params.temperature !== undefined ? cfg.params.temperature : 0.4,
      maxTokens: (cfg.params && cfg.params.maxTokens) || 400,
      topP: cfg.params && cfg.params.topP !== undefined ? cfg.params.topP : 1,
    },
    createdAt: cfg.createdAt || 0,
    updatedAt: cfg.updatedAt || 0,
    lastTest: cfg.lastTest || null,
  };
}

// 运行时读取已保存配置时的兜底校验:数据被手工改坏、字段缺失都会判为不可用,
// 调用方据此退回默认配置行为,而不是拿半截配置去发请求。
export function runtimeConfig(cfg) {
  if (!cfg || typeof cfg !== 'object') return fail('invalid_config', '配置内容不完整');
  const res = normalizeConfigInput(cfg, { existing: cfg, existingList: [] });
  if (!res.ok) return res;
  const c = res.config;
  return {
    ok: true,
    cfg: {
      provider: c.protocol,
      key: c.apiKey,
      baseUrl: c.baseUrl,
      model: c.model,
      timeoutMs: c.connection.timeoutMs,
      retries: c.connection.retries,
      headers: c.connection.headers,
      params: c.params,
    },
  };
}

// 在家庭记录里找出当前选中的自定义配置;未选择或不可用时返回原因,由调用方回退默认配置
export function activeCustomConfig(fam) {
  const id = fam && fam.activeModelConfigId;
  if (!id) return { ok: false, code: 'none', message: '未选择自定义配置' };
  const list = Array.isArray(fam.modelConfigs) ? fam.modelConfigs : [];
  const found = list.find((c) => c && c.id === id);
  if (!found) return { ok: false, code: 'not_found', message: '所选自定义配置已不存在' };
  const res = runtimeConfig(found);
  if (!res.ok) return { ok: false, code: res.error.code, message: res.error.message };
  return { ok: true, id, cfg: res.cfg };
}

function cleanText(s, max = 160) {
  return String(s || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function httpError(res, text) {
  const status = res.status || 0;
  let detail = '';
  try {
    const data = JSON.parse(text);
    detail = cleanText((data && data.error && (data.error.message || data.error)) || (data && data.message) || '', 120);
  } catch (_) {
    detail = '';
  }
  const suffix = detail ? `:${detail}` : '';
  if (status === 401 || status === 403) return new ModelError('auth_failed', `鉴权失败(${status}),请检查 API 密钥是否正确或有没有权限${suffix}`, status);
  if (status === 404) return new ModelError('endpoint_not_found', `接口地址不对(404),请检查接口地址是否包含正确的版本路径(如 /v1)${suffix}`, status);
  if (status === 429) return new ModelError('rate_limited', `请求太频繁或额度不足(429)${suffix}`, status);
  if (status >= 500) return new ModelError('upstream_error', `模型服务返回错误(${status})${suffix}`, status);
  return new ModelError('upstream_error', `模型服务拒绝了请求(${status}),请检查模型标识或默认参数${suffix}`, status);
}

function classifyError(e, timeoutMs) {
  if (e instanceof ModelError) return e;
  const name = e && e.name;
  if (name === 'TimeoutError' || name === 'AbortError' || (e && e.code === 'ABORT_ERR')) {
    return new ModelError('timeout', `连接超时(超过 ${timeoutMs} 毫秒),请检查网络或适当加大超时时间`);
  }
  return new ModelError('network', '连不上接口地址,请检查网络或接口地址是否正确');
}

function timeoutSignal(ms) {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') return AbortSignal.timeout(ms);
  const c = new AbortController();
  setTimeout(() => c.abort(), ms);
  return c.signal;
}

function headersFor(cfg) {
  const base = { accept: 'application/json' };
  if (cfg.provider === 'anthropic') {
    base['x-api-key'] = cfg.key;
    base['anthropic-version'] = DEFAULT_ANTHROPIC_VERSION;
  } else {
    base.authorization = `Bearer ${cfg.key}`;
  }
  return { ...base, ...((cfg.connection && cfg.connection.headers) || (cfg.headers || {})) };
}

function extractModels(cfg, data) {
  let arr = null;
  if (Array.isArray(data)) arr = data;
  else if (data && Array.isArray(data.data)) arr = data.data;
  else if (data && Array.isArray(data.models)) arr = data.models;
  if (!arr) return null;
  const seen = new Set();
  const out = [];
  for (const item of arr) {
    const id = typeof item === 'string' ? item : item && (item.id || item.name || item.model);
    if (typeof id !== 'string' || !id.trim() || seen.has(id)) continue;
    seen.add(id);
    const label = item && typeof item === 'object' ? cleanText(item.display_name || item.displayName || '', 60) : '';
    out.push(label ? { id, name: label } : { id });
    if (out.length >= 200) break;
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

function isPrivateIPv4(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a === 169 && b === 254) return true; // link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a >= 224) return true; // multicast & reserved
  return false;
}

export function isPrivateIp(raw) {
  const ip = String(raw || '').trim().toLowerCase().replace(/^\[|\]$/g, '');
  const kind = isIP(ip);
  if (kind === 4) return isPrivateIPv4(ip);
  if (kind !== 6) return true;
  if (ip === '::' || ip === '::1') return true;
  if (ip.startsWith('::ffff:')) {
    const tail = ip.slice(7);
    if (isIP(tail) === 4) return isPrivateIPv4(tail);
    const hex = tail.split(':');
    if (hex.length === 2) {
      const hi = parseInt(hex[0], 16);
      const lo = parseInt(hex[1], 16);
      if (Number.isInteger(hi) && Number.isInteger(lo)) {
        return isPrivateIPv4(`${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`);
      }
    }
    return true;
  }
  const first = ip.split(':')[0] || '';
  if (/^(fc|fd)[0-9a-f]{2}$/.test(first)) return true; // ULA fc00::/7
  if (/^fe[89ab][0-9a-f]$/.test(first)) return true; // link-local fe80::/10
  if (/^ff[0-9a-f]{2}$/.test(first)) return true; // multicast ff00::/8
  return false;
}

// SSRF 防护:禁止自定义接口地址访问本机、内网或云元数据地址
export async function assertSafeUrl(urlStr, { allowPrivate = false } = {}) {
  if (allowPrivate) return;
  let u;
  try {
    u = new URL(urlStr);
  } catch (_) {
    throw new ModelError('bad_url', '接口地址格式不对');
  }
  const host = u.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new ModelError('blocked_url', '接口地址不能指向本机或内网');
  }
  if (isIP(host)) {
    if (isPrivateIp(host)) throw new ModelError('blocked_url', '接口地址不能指向本机或内网');
    return;
  }
  let addrs;
  try {
    addrs = await lookup(host, { all: true, verbatim: true });
  } catch (_) {
    throw new ModelError('network', '连不上接口地址,请检查网络或接口地址是否正确');
  }
  if (!addrs.length || addrs.some((a) => isPrivateIp(a.address))) {
    throw new ModelError('blocked_url', '接口地址解析到了内网或保留地址,已拦截');
  }
}

// 带字节上限读取上游响应体,防止恶意上游返回超大内容撑爆内存
export async function readBoundedText(res, maxBytes = 1024 * 1024) {
  if (res && res.body && typeof res.body.getReader === 'function') {
    const reader = res.body.getReader();
    const chunks = [];
    let total = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel().catch(() => {});
          throw new ModelError('bad_response', '模型服务返回内容过大');
        }
        chunks.push(Buffer.from(value));
      }
    } finally {
      reader.releaseLock();
    }
    return Buffer.concat(chunks).toString('utf8');
  }
  const text = typeof res.text === 'function' ? await res.text() : JSON.stringify(await res.json());
  if (Buffer.byteLength(text, 'utf8') > maxBytes) throw new ModelError('bad_response', '模型服务返回内容过大');
  return text;
}

// 加载当前 API 密钥权限内可用的模型列表
export async function listModels(runtime, fetchImpl = fetch) {
  const timeoutMs = runtime.timeoutMs || TIMEOUT_DEFAULT;
  const url = `${runtime.baseUrl}/models`;
  await assertSafeUrl(url, { allowPrivate: fetchImpl !== fetch || !!runtime.allowPrivate });
  let res;
  try {
    res = await fetchImpl(url, { method: 'GET', headers: headersFor(runtime), redirect: 'error', signal: timeoutSignal(timeoutMs) });
  } catch (e) {
    throw classifyError(e, timeoutMs);
  }
  let text = '';
  try {
    text = await readBoundedText(res, 1024 * 1024);
  } catch (e) {
    if (e instanceof ModelError) throw e;
    throw new ModelError('bad_response', '读取模型服务响应时出错了');
  }
  if (!res.ok) throw httpError(res, text);
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch (_) {
    throw new ModelError('bad_response', '接口返回了无法识别的内容(不是合法的 JSON)');
  }
  const models = extractModels(runtime, data);
  if (!models) throw new ModelError('bad_response', '接口返回的内容里找不到模型列表,请确认接口地址和协议是否匹配');
  return models;
}

// 连接测试:用模型列表接口验证「地址 + 密钥 + 协议」是否可用,并给出可读的失败原因
export async function testConnection(runtime, fetchImpl = fetch) {
  const started = Date.now();
  try {
    const models = await listModels(runtime, fetchImpl);
    return {
      ok: true,
      latencyMs: Date.now() - started,
      models,
      modelListed: models.length ? models.some((m) => m.id === runtime.model) : false,
    };
  } catch (e) {
    const err = classifyError(e, runtime.timeoutMs || TIMEOUT_DEFAULT);
    return { ok: false, latencyMs: Date.now() - started, error: { code: err.code, message: err.message, status: err.status || 0 } };
  }
}
