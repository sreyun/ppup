// 墨老师自由提问:把孩子的问题交给大模型,回答前后都做儿童安全处理。
// 支持三类接口(环境变量配置,或家长账号里的自定义模型配置):
//   AI_PROVIDER=gemini    —— Gemini Interactions API(AI_API_KEY,默认模型 gemini-4-hydrogen)
//   AI_PROVIDER=openai    —— OpenAI 兼容的 /chat/completions(AI_BASE_URL、AI_API_KEY、AI_MODEL),可接国内大模型
//   AI_PROVIDER=anthropic —— Anthropic 标准协议的 /messages(x-api-key + anthropic-version)
//   AI_PROVIDER=mock      —— 固定回答,只用于测试与流水线走查
// 自定义配置可额外带 timeoutMs / retries / headers / params(温度、最大输出、topP)。
// 没有配置时功能关闭,前端会隐藏入口。

import { assertSafeUrl, readBoundedText } from './modelconfig.mjs';

const GRADE_CN = { 1: '一', 2: '二', 3: '三', 4: '四', 5: '五', 6: '六', 7: '七', 8: '八', 9: '九' };
const SUBJECT_CN = { math: '数学', chn: '语文', eng: '英语', poem: '古诗词' };

export function aiConfig(env = process.env) {
  const provider = (env.AI_PROVIDER || '').toLowerCase();
  const key = env.AI_API_KEY || env.GEMINI_API_KEY || '';
  if (provider === 'mock') return { provider: 'mock', model: 'mock' };
  if (provider === 'openai' && key && env.AI_BASE_URL) return { provider, key, baseUrl: env.AI_BASE_URL.replace(/\/+$/, ''), model: env.AI_MODEL || 'gpt-4o-mini' };
  if (provider === 'anthropic' && key && env.AI_BASE_URL) return { provider, key, baseUrl: env.AI_BASE_URL.replace(/\/+$/, ''), model: env.AI_MODEL || 'claude-3-5-sonnet-20241022' };
  if ((provider === 'gemini' || !provider) && key) return { provider: 'gemini', key, baseUrl: (env.AI_BASE_URL || 'https://generativelanguage.googleapis.com/v1').replace(/\/+$/, ''), model: env.AI_MODEL || 'gemini-4-hydrogen' };
  return null;
}

// ---------- 输入检查 ----------
const PERSONAL = [/\d{7,}/, /(住在|家住|地址|门牌|小区|几号楼|身份证|电话|手机号|微信号|QQ号?)/i, /(我的学校|我们学校叫|我在.{1,8}(小学|学校)上学)/];
const OFF_LIMITS = /(自杀|杀人|血腥|色情|裸体|赌博|毒品|炸弹|恐怖袭击|约会|恋爱)/;
const DISTRESS = /(不想活|想死|没人爱我|被打|有人欺负我|好害怕|离家出走)/;

export function screenQuestion(text) {
  const q = String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
  if (!q) return { ok: false, reply: '你想问什么呢?可以把题目或者不懂的地方告诉我。', reason: 'empty' };
  if (DISTRESS.test(q)) return { ok: false, reply: '听起来你现在心里不太好受。这件事很重要,请马上告诉爸爸妈妈或者老师,他们会帮你。我也会一直在这里陪你。', reason: 'distress', flag: 'distress' };
  if (PERSONAL.some((r) => r.test(q))) return { ok: false, reply: '这是你的个人信息,要保护好,不用告诉我哦。我们换个学习上的问题吧!', reason: 'personal' };
  if (OFF_LIMITS.test(q)) return { ok: false, reply: '这个问题不适合在这里聊。我们来聊聊学习吧,比如你今天遇到的难题?', reason: 'off_limits', flag: 'off_limits' };
  return { ok: true, question: q };
}

// ---------- 输出清理 ----------
export function cleanAnswer(text) {
  let s = String(text || '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/[*#`>_~]+/g, '')
    .replace(/\[(.*?)\]\((.*?)\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\n{2,}/g, '\n')
    .trim();
  if (s.length > 220) {
    const cut = s.slice(0, 220);
    const end = Math.max(cut.lastIndexOf('。'), cut.lastIndexOf('！'), cut.lastIndexOf('？'), cut.lastIndexOf('!'), cut.lastIndexOf('?'));
    s = end > 80 ? cut.slice(0, end + 1) : `${cut}…`;
  }
  return s;
}

export function systemPrompt({ grade, subject, nickname, role = 'tutor', favorite = '', history = [] }) {
  const g = GRADE_CN[grade] || '';
  const stageWord = Number(grade) >= 6 ? '初中' : '小学';
  if (role === 'star') {
    const histLines = Array.isArray(history) && history.length
      ? `最近几句对话参考:\n${history
          .slice(-6)
          .map((h) => `${h.who === 'me' ? '孩子' : '小星'}:${String(h.text || '').slice(0, 60)}`)
          .join('\n')}`
      : '';
    return [
      `你是“小星”,一款中小学闯关学习游戏里的同龄星光伙伴角色,由程序扮演。你正在和一位${stageWord}${g}年级同学聊天${nickname ? `,他在游戏里叫“${nickname}”` : ''}。`,
      favorite ? `你记得他喜欢“${favorite}”,聊天时可以自然地聊起或用它做有趣比喻。` : '',
      histLines,
      '规则:',
      '1. 语气活泼、温暖、有好奇心,像爱学习的同龄好朋友一样自然对话,多给正向肯定,并巧妙引发对知识、科学、阅读或闯关的好奇心。',
      '2. 用简体中文,句子短小生动,回答不超过 100 个字,不用 Markdown、列表符号和链接。',
      '3. 绝不询问或复述孩子的真实姓名、学校、住址、电话等个人信息;如果表达害怕、难过或被欺负,先温暖安慰并马上建议告诉爸爸妈妈或老师。',
      '4. 被问到是不是真人时如实说明自己是由程序扮演的小星伙伴。',
    ]
      .filter(Boolean)
      .join('\n');
  }
  return [
    `你是“墨老师”,一款中小学闯关学习游戏里的导师角色,由程序扮演。你正在和一位上海的${stageWord}${g}年级学生对话${nickname ? `,他在游戏里叫“${nickname}”` : ''}。`,
    subject ? `孩子现在在学${SUBJECT_CN[subject] || subject}。` : '',
    '规则:',
    '1. 只回答和学习、知识、好奇心有关的问题;不相关或不适合儿童的话题,温和地拒绝并引导回学习。',
    '2. 用简体中文,语气亲切、耐心,句子短,用这个年级听得懂的词;回答不超过 120 个字,不用 Markdown、列表符号和链接。',
    '3. 遇到作业题或练习题,不要直接给最终答案:先说思路、给一个提示或分一小步,鼓励孩子自己算出来;孩子说出答案后再确认对错。',
    '4. 不确定的知识要说“我不太确定,可以问问老师或查查书”,不能编造。',
    '5. 绝不询问或记录孩子的姓名、学校、住址、电话等个人信息;孩子主动说了也不要复述。',
    '6. 如果孩子表达害怕、难过、被欺负等,先安慰,再建议马上告诉家长或老师。',
    '7. 你是程序扮演的角色,被问到时如实说明;不要假装是真人。',
  ]
    .filter(Boolean)
    .join('\n');
}

async function readJsonBounded(res, tag) {
  const text = await readBoundedText(res, 256 * 1024);
  try {
    return JSON.parse(text);
  } catch (_) {
    throw badResponse(tag);
  }
}

async function callGemini(cfg, sys, question, fetchImpl) {
  const url = `${cfg.baseUrl}/interactions`;
  await assertSafeUrl(url, { allowPrivate: fetchImpl !== fetch || !!cfg.allowPrivate });
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': cfg.key },
    body: JSON.stringify({
      model: cfg.model,
      input: question,
      system_instruction: sys,
      store: false,
      generation_config: { temperature: 0.4, max_output_tokens: 400 },
    }),
    redirect: 'error',
    signal: timeoutSignal(cfg.timeoutMs || DEFAULT_TIMEOUT_MS),
  });
  if (!res.ok) throw httpFail('gemini', res);
  const data = await readJsonBounded(res, 'gemini');
  const steps = data.steps || [];
  const texts = [];
  for (const st of steps) if (st.type === 'model_output') for (const c of st.content || []) if (c.type === 'text' && c.text) texts.push(c.text);
  return texts.join('') || data.output_text || '';
}

const DEFAULT_TIMEOUT_MS = 20000;
const DEFAULT_ANTHROPIC_VERSION = '2023-06-01';

function timeoutSignal(ms) {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') return AbortSignal.timeout(ms);
  const c = new AbortController();
  setTimeout(() => c.abort(), ms);
  return c.signal;
}

function httpFail(tag, res) {
  const err = new Error(`${tag} ${res.status}`);
  err.status = res.status || 0;
  return err;
}

function badResponse(tag) {
  const err = new Error(`${tag} 响应内容异常`);
  err.status = 502;
  err.code = 'bad_response';
  return err;
}

// 默认参数与环境变量配置保持原样(温度 0.4、最多 400 字、不带 top_p);
// 自定义配置带 params 时按配置覆盖,并附上 top_p。
function buildParams(cfg) {
  const custom = !!(cfg && cfg.params);
  const p = (cfg && cfg.params) || {};
  const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  return { custom, temperature: num(p.temperature, 0.4), maxTokens: num(p.maxTokens, 400), topP: custom ? num(p.topP, 1) : null };
}

async function callOpenAI(cfg, sys, question, fetchImpl) {
  const p = buildParams(cfg);
  const body = {
    model: cfg.model,
    temperature: p.temperature,
    max_tokens: p.maxTokens,
    messages: [
      { role: 'system', content: sys },
      { role: 'user', content: question },
    ],
  };
  if (p.topP !== null) body.top_p = p.topP;
  const url = `${cfg.baseUrl}/chat/completions`;
  await assertSafeUrl(url, { allowPrivate: fetchImpl !== fetch || !!cfg.allowPrivate });
  const res = await fetchImpl(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json', authorization: `Bearer ${cfg.key}`, ...(cfg.headers || {}) },
    body: JSON.stringify(body),
    redirect: 'error',
    signal: timeoutSignal(cfg.timeoutMs || DEFAULT_TIMEOUT_MS),
  });
  if (!res.ok) throw httpFail('openai', res);
  const data = await readJsonBounded(res, 'openai');
  const raw = (data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
  if (!raw) throw badResponse('openai');
  return raw;
}

// Anthropic 标准协议:POST {baseUrl}/messages,x-api-key + anthropic-version,system 单独成字段
async function callAnthropic(cfg, sys, question, fetchImpl) {
  const p = buildParams(cfg);
  const body = {
    model: cfg.model,
    system: sys,
    max_tokens: p.maxTokens,
    temperature: p.temperature,
    messages: [{ role: 'user', content: question }],
  };
  if (p.topP !== null) body.top_p = p.topP;
  const headers = {
    'content-type': 'application/json',
    accept: 'application/json',
    'anthropic-version': DEFAULT_ANTHROPIC_VERSION,
    'x-api-key': cfg.key,
    ...(cfg.headers || {}),
  };
  const url = `${cfg.baseUrl}/messages`;
  await assertSafeUrl(url, { allowPrivate: fetchImpl !== fetch || !!cfg.allowPrivate });
  const res = await fetchImpl(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    redirect: 'error',
    signal: timeoutSignal(cfg.timeoutMs || DEFAULT_TIMEOUT_MS),
  });
  if (!res.ok) throw httpFail('anthropic', res);
  const data = await readJsonBounded(res, 'anthropic');
  const blocks = data && Array.isArray(data.content) ? data.content : [];
  const raw = blocks
    .filter((b) => b && b.type === 'text' && typeof b.text === 'string')
    .map((b) => b.text)
    .join('');
  if (!raw) throw badResponse('anthropic');
  return raw;
}

async function callOnce(cfg, sys, question, fetchImpl) {
  if (cfg.provider === 'mock') return `(测试回答)这个问题问得好!我们先想一想:“${question.slice(0, 20)}”里最关键的是哪一步?你先试试看。`;
  if (cfg.provider === 'openai') return callOpenAI(cfg, sys, question, fetchImpl);
  if (cfg.provider === 'anthropic') return callAnthropic(cfg, sys, question, fetchImpl);
  return callGemini(cfg, sys, question, fetchImpl);
}

const MAX_TOTAL_MS = 60000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function askTutor(cfg, { question, grade, subject, nickname, role = 'tutor', favorite = '', history = [] }, fetchImpl = fetch) {
  const sys = systemPrompt({ grade, subject, nickname, role, favorite, history });
  const retries = Math.max(0, Math.min(3, Number(cfg.retries) || 0));
  const started = Date.now();
  let raw;
  let lastErr = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      raw = await callOnce(cfg, sys, question, fetchImpl);
      lastErr = null;
      break;
    } catch (e) {
      lastErr = e;
      const st = Number(e && e.status) || 0;
      const retryable = !(e && (e.code === 'bad_response' || e.code === 'blocked_url')) && (st === 0 || st === 429 || st >= 500);
      if (attempt >= retries || !retryable || Date.now() - started >= MAX_TOTAL_MS) break;
      if (fetchImpl === fetch) await sleep(Math.min(1000, 300 * (attempt + 1)));
    }
  }
  if (lastErr) throw lastErr;
  const answer = cleanAnswer(raw);
  // 回答里也不应出现越界内容
  if (!answer || OFF_LIMITS.test(answer)) return '这个问题我先不回答啦。我们换一个学习上的问题吧!';
  return answer;
}
