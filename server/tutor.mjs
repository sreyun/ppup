// 墨老师自由提问:把孩子的问题交给大模型,回答前后都做儿童安全处理。
// 支持两类接口(环境变量配置):
//   AI_PROVIDER=gemini  —— Gemini Interactions API(AI_API_KEY,默认模型 gemini-4-hydrogen)
//   AI_PROVIDER=openai  —— OpenAI 兼容的 /chat/completions(AI_BASE_URL、AI_API_KEY、AI_MODEL),可接国内大模型
//   AI_PROVIDER=mock    —— 固定回答,只用于测试与流水线走查
// 没有配置时功能关闭,前端会隐藏入口。

const GRADE_CN = { 1: '一', 2: '二', 3: '三', 4: '四', 5: '五' };
const SUBJECT_CN = { math: '数学', chn: '语文', eng: '英语', poem: '古诗词' };

export function aiConfig(env = process.env) {
  const provider = (env.AI_PROVIDER || '').toLowerCase();
  const key = env.AI_API_KEY || env.GEMINI_API_KEY || '';
  if (provider === 'mock') return { provider: 'mock', model: 'mock' };
  if (provider === 'openai' && key && env.AI_BASE_URL) return { provider, key, baseUrl: env.AI_BASE_URL.replace(/\/+$/, ''), model: env.AI_MODEL || 'gpt-4o-mini' };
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
    const end = Math.max(cut.lastIndexOf('。'), cut.lastIndexOf('!'), cut.lastIndexOf('?'), cut.lastIndexOf('!'), cut.lastIndexOf('?'));
    s = end > 80 ? cut.slice(0, end + 1) : `${cut}…`;
  }
  return s;
}

export function systemPrompt({ grade, subject, nickname }) {
  const g = GRADE_CN[grade] || '';
  return [
    `你是“墨老师”,一款小学闯关学习游戏里的导师角色,由程序扮演。你正在和一位上海的小学${g}年级学生对话${nickname ? `,他在游戏里叫“${nickname}”` : ''}。`,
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

async function callGemini(cfg, sys, question, fetchImpl) {
  const res = await fetchImpl(`${cfg.baseUrl}/interactions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': cfg.key },
    body: JSON.stringify({
      model: cfg.model,
      input: question,
      system_instruction: sys,
      store: false,
      generation_config: { temperature: 0.4, max_output_tokens: 400 },
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`gemini ${res.status}`);
  const data = await res.json();
  const steps = data.steps || [];
  const texts = [];
  for (const st of steps) if (st.type === 'model_output') for (const c of st.content || []) if (c.type === 'text' && c.text) texts.push(c.text);
  return texts.join('') || data.output_text || '';
}

async function callOpenAI(cfg, sys, question, fetchImpl) {
  const res = await fetchImpl(`${cfg.baseUrl}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${cfg.key}` },
    body: JSON.stringify({
      model: cfg.model,
      temperature: 0.4,
      max_tokens: 400,
      messages: [
        { role: 'system', content: sys },
        { role: 'user', content: question },
      ],
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error(`openai ${res.status}`);
  const data = await res.json();
  return (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
}

export async function askTutor(cfg, { question, grade, subject, nickname }, fetchImpl = fetch) {
  const sys = systemPrompt({ grade, subject, nickname });
  let raw;
  if (cfg.provider === 'mock') raw = `(测试回答)这个问题问得好!我们先想一想:“${question.slice(0, 20)}”里最关键的是哪一步?你先试试看。`;
  else if (cfg.provider === 'openai') raw = await callOpenAI(cfg, sys, question, fetchImpl);
  else raw = await callGemini(cfg, sys, question, fetchImpl);
  const answer = cleanAnswer(raw);
  // 回答里也不应出现越界内容
  if (!answer || OFF_LIMITS.test(answer)) return '这个问题我先不回答啦。我们换一个学习上的问题吧!';
  return answer;
}
