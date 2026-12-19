// 语音:浏览器语音合成(朗读台词与题目)和语音识别(按住说话)。
// 让声音不机械的做法:
//   1. 优先选用系统里的自然人声(Edge 的“Natural/Online”神经网络音色、Chrome 的 Google 普通话),每个角色挑最贴合年龄的一个;
//   2. 找到自然人声时不再强行改音高(改音高会让神经网络音色发虚),只在退回普通音色时用音高模拟年龄;
//   3. 按句子拆开读,句间留 120-260 毫秒停顿,逗号处自然换气;
//   4. 按情绪微调语速和语调:开心、调皮稍快稍高,担心、认真稍慢稍低;
//   5. 把算式符号、括号空格读成口语(“乘”“除以”“括号里填什么”),不念出符号名。
// 正式版换成授权音色的云端合成服务,接口保持不变。

// 角色声线:candidates 按优先级匹配音色名称(不区分大小写)
const ROLE_VOICES = {
  tutor: { candidates: ['yunxi', 'yunyang', 'yunjian', 'yunze', 'kangkang', 'male'], pitch: 0.95, fallbackPitch: 0.85, rate: 0.96 },
  star_low: { candidates: ['xiaoyou', 'yunxia', 'xiaoyi', 'xiaoxiao', 'female'], pitch: 1.05, fallbackPitch: 1.45, rate: 0.96 },
  star_high: { candidates: ['xiaoyi', 'yunxia', 'xiaoyou', 'xiaoxiao', 'female'], pitch: 1.02, fallbackPitch: 1.3, rate: 1.04 },
  sword: { candidates: ['xiaoyi', 'xiaoxiao', 'female'], pitch: 1.03, fallbackPitch: 1.2, rate: 1.04 },
  shield: { candidates: ['yunxi', 'yunxia', 'male'], pitch: 1, fallbackPitch: 0.95, rate: 0.94 },
  medic: { candidates: ['xiaoxiao', 'xiaoyi', 'female'], pitch: 1, fallbackPitch: 1.15, rate: 0.94 },
  narrator: { candidates: ['xiaoxiao', 'xiaoyi', 'female'], pitch: 1, fallbackPitch: 1.05, rate: 0.96 },
};

const EN_CANDIDATES = ['ana', 'aria', 'jenny', 'emma', 'google us english', 'samantha', 'female'];

// 情绪对语速、语调的微调
const EMOTION = {
  happy: { rate: 1.04, pitch: 1.03 },
  playful: { rate: 1.07, pitch: 1.05 },
  proud: { rate: 1.02, pitch: 1.03 },
  surprise: { rate: 1.06, pitch: 1.06 },
  encourage: { rate: 0.97, pitch: 1.0 },
  think: { rate: 0.93, pitch: 0.99 },
  worry: { rate: 0.92, pitch: 0.97 },
  serious: { rate: 0.94, pitch: 0.97 },
};

let enabled = true;
let voices = [];

// 语音是否真的出声:有的环境(无音色、被系统静音、自动化测试)语音合成不会真正播报,
// 但 onend 也不触发,原来的做法只能干等「1500 + 字数 × 330」毫秒的兜底超时,流程被卡住好几秒。
// 做法:每句起播后短时间内没有 onstart,就认为没出声,立刻放行;连续失败几次后直接跳过朗读,
// 直到音色列表变化(家长换音色、浏览器加载完音色)再重新探测。
const START_TIMEOUT = 600;
const START_TIMEOUT_NO_VOICE = 350;
const MAX_SILENT_STRIKES = 2;
let silentStrikes = 0;
let speechAlive = true;

function markSilent() {
  silentStrikes += 1;
  if (silentStrikes >= MAX_SILENT_STRIKES) speechAlive = false;
}

function markHeard() {
  silentStrikes = 0;
  speechAlive = true;
}

// 家长端试听、切换音色后重新探测语音是否可用
export function resetSpeechProbe() {
  silentStrikes = 0;
  speechAlive = true;
}

export function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function recognitionSupported() {
  return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function setVoiceEnabled(v) {
  enabled = v;
  if (!v && speechSupported()) window.speechSynthesis.cancel();
  if (v) resetSpeechProbe();
}

function loadVoices() {
  if (!speechSupported()) return;
  voices = window.speechSynthesis.getVoices();
  if (voices.length) resetSpeechProbe();
}

if (speechSupported()) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

// 自然人声:名称里带 Natural / Online / Neural,或 Google 的在线音色
function isNatural(v) {
  return /natural|online|neural|google/i.test(v.name);
}

function langVoices(lang) {
  const two = lang.toLowerCase().slice(0, 2);
  return voices.filter((v) => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith(two));
}

// 供家长端“声音”设置列出可选音色
export function listVoices(lang = 'zh-CN') {
  return langVoices(lang)
    .map((v) => ({ uri: v.voiceURI, name: v.name, lang: v.lang, natural: isNatural(v) }))
    .sort((a, b) => Number(b.natural) - Number(a.natural) || a.name.localeCompare(b.name));
}

function pickVoice(lang, candidates, preferUri) {
  const list = langVoices(lang);
  if (!list.length) return null;
  if (preferUri) {
    const p = list.find((v) => v.voiceURI === preferUri);
    if (p) return p;
  }
  // 中文优先大陆普通话,避免粤语、台湾腔与角色设定不符
  const mainland = list.filter((v) => /zh-cn|cmn/i.test(v.lang) || !/hk|tw/i.test(v.lang));
  const pool = mainland.length ? mainland : list;
  const naturals = pool.filter(isNatural);
  for (const key of candidates) {
    const re = new RegExp(key, 'i');
    const hit = naturals.find((v) => re.test(v.name)) || (key === 'male' || key === 'female' ? null : pool.find((v) => re.test(v.name)));
    if (hit) return hit;
  }
  return naturals[0] || pool[0];
}

export function voiceFor(role, band, prefs = {}) {
  const key = role === 'star' ? `star_${band}` : role;
  const prof = ROLE_VOICES[key] || ROLE_VOICES.narrator;
  const prefer = prefs.voices && prefs.voices[role];
  const v = pickVoice('zh-CN', prof.candidates, prefer);
  return { voice: v, prof, natural: v ? isNatural(v) : false };
}

// 把书面符号读成口语
export function speakable(text) {
  return String(text)
    .replace(/\(\s*\)|\uff08\s*\uff09|_{2,}/g, '括号里填什么')
    .replace(/×/g, '乘')
    .replace(/÷/g, '除以')
    .replace(/=\s*\?/g, '等于多少')
    .replace(/=/g, '等于')
    .replace(/(\d)\s*-\s*(\d)/g, '$1减$2')
    .replace(/(\d)\s*\+\s*(\d)/g, '$1加$2')
    .replace(/\+/g, '加')
    .replace(/(\d)x\b/g, '$1 x')
    .replace(/[★☆]/g, '')
    .replace(/……|…/g, ',')
    .replace(/[“”"「」『』]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// 按句子拆分:句号、问号、叹号处断开,太长的句子在逗号处再断
export function splitSentences(text) {
  const parts = String(text)
    .split(/(?<=[。！？!?；;])/)
    .map((s) => s.trim())
    .filter(Boolean);
  const out = [];
  for (const p of parts) {
    if (p.length <= 40) out.push(p);
    else out.push(...p.split(/(?<=[，,])/).map((s) => s.trim()).filter(Boolean));
  }
  return out.length ? out : [String(text)];
}

let speakToken = 0;

// 朗读。role 决定声线,emotion 微调语气;lang 为 zh-CN 或 en-US。返回读完的 Promise。
export function speak(text, { role = 'narrator', band = 'low', lang = 'zh-CN', emotion = '', interrupt = true, prefs = {}, force = false } = {}) {
  if ((!enabled && !force) || !speechSupported() || !text) return Promise.resolve();
  if (interrupt) window.speechSynthesis.cancel();
  if (!speechAlive) return Promise.resolve();
  const token = ++speakToken;
  const isEn = lang.startsWith('en');
  const content = isEn ? String(text) : speakable(text);
  const sentences = isEn ? [content] : splitSentences(content);
  const { voice, prof, natural } = isEn ? { voice: pickVoice('en-US', EN_CANDIDATES), prof: ROLE_VOICES.narrator, natural: true } : voiceFor(role, band, prefs);
  const emo = EMOTION[emotion] || { rate: 1, pitch: 1 };
  const userRate = Number(prefs.voiceRate) || 1;
  const baseRate = prof.rate * (band === 'low' ? 0.94 : 1) * userRate;
  const basePitch = natural ? prof.pitch : prof.fallbackPitch;

  const one = (s, i) =>
    new Promise((resolve) => {
      if (token !== speakToken) return resolve();
      const u = new SpeechSynthesisUtterance(s);
      u.lang = isEn ? 'en-US' : 'zh-CN';
      if (voice) u.voice = voice;
      // 每句在情绪基础上有一点点起伏,听起来不像一个调子念到底
      const wobble = i % 2 === 0 ? 1 : 0.985;
      u.rate = Math.max(0.6, Math.min(1.5, baseRate * emo.rate * wobble));
      u.pitch = Math.max(0.5, Math.min(2, basePitch * emo.pitch));
      u.volume = 1;
      let done = false;
      let started = false;
      const finish = () => {
        if (!done) {
          done = true;
          clearTimeout(startTimer);
          clearTimeout(safetyTimer);
          resolve();
        }
      };
      // 起播看门狗:迟迟不出声就当作没有语音,马上放行,不让流程干等
      const startTimer = setTimeout(() => {
        if (!started && !done) {
          markSilent();
          try {
            window.speechSynthesis.cancel();
          } catch (_) {
            /* 忽略 */
          }
          finish();
        }
      }, voices.length ? START_TIMEOUT : START_TIMEOUT_NO_VOICE);
      // 兜底:极少数情况 onstart 触发了但 onend 丢失,按字数估一个上限
      const safetyTimer = setTimeout(finish, 2000 + s.length * 330);
      u.onstart = () => {
        started = true;
        markHeard();
      };
      u.onend = finish;
      u.onerror = finish;
      window.speechSynthesis.speak(u);
    });

  return sentences.reduce(
    (p, s, i) =>
      p.then(() => {
        if (token !== speakToken) return undefined;
        if (!speechAlive) return undefined;
        const pause = i === 0 ? 0 : /[？?]$/.test(sentences[i - 1]) ? 260 : 160;
        return new Promise((r) => setTimeout(r, pause)).then(() => one(s, i));
      }),
    Promise.resolve(),
  );
}

export function stopSpeaking() {
  speakToken += 1;
  if (speechSupported()) window.speechSynthesis.cancel();
}

// 按住说话:返回控制器,start() 开始收音,stop() 结束;识别结果通过 onResult 回调。
export function createListener({ lang = 'zh-CN', onResult, onError, onEnd }) {
  const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = lang;
  rec.interimResults = false;
  rec.maxAlternatives = 3;
  rec.continuous = false;
  rec.onresult = (e) => {
    const alts = [];
    for (let i = 0; i < e.results[0].length; i++) alts.push({ text: e.results[0][i].transcript, confidence: e.results[0][i].confidence });
    if (onResult) onResult(alts);
  };
  rec.onerror = (e) => onError && onError(e.error || 'error');
  rec.onend = () => onEnd && onEnd();
  return {
    start() {
      stopSpeaking();
      try {
        rec.start();
      } catch (_) {
        /* 已在收音中 */
      }
    },
    stop() {
      try {
        rec.stop();
      } catch (_) {
        /* 未在收音 */
      }
    },
  };
}
