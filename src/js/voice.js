// 语音:用浏览器自带的语音合成(朗读台词与题目)和语音识别(按住说话)。
// 一期 MVP 用浏览器能力验证体验;正式版换成授权音色的合成服务与针对儿童调优的识别服务。

// 每个角色的声线:用音高和语速贴近设定年龄。正式版每个角色一个授权音色。
const VOICE_PROFILES = {
  tutor: { pitch: 0.85, rate: 0.95, prefer: 'male' }, // 约 26 岁的青年男声
  star_low: { pitch: 1.6, rate: 0.9, prefer: 'female' }, // 7-8 岁童声
  star_high: { pitch: 1.35, rate: 1.05, prefer: 'female' }, // 10-11 岁童声
  sword: { pitch: 1.25, rate: 1.05, prefer: 'female' }, // 14 岁少女
  shield: { pitch: 0.95, rate: 0.9, prefer: 'male' }, // 15 岁少年
  medic: { pitch: 1.2, rate: 0.92, prefer: 'female' }, // 13 岁少女
  narrator: { pitch: 1.1, rate: 0.95, prefer: 'female' },
};

let enabled = true;
let voices = [];

export function speechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function recognitionSupported() {
  return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function setVoiceEnabled(v) {
  enabled = v;
  if (!v && speechSupported()) window.speechSynthesis.cancel();
}

function loadVoices() {
  if (!speechSupported()) return;
  voices = window.speechSynthesis.getVoices();
}

if (speechSupported()) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

function chooseVoice(lang, prefer) {
  const list = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith(lang.toLowerCase().slice(0, 2)));
  if (!list.length) return null;
  const exact = list.filter((v) => v.lang.toLowerCase() === lang.toLowerCase());
  const pool = exact.length ? exact : list;
  const hint = prefer === 'male' ? /(male|男|yunxi|yunyang|kangkang)/i : /(female|女|xiaoxiao|xiaoyi|huihui|yaoyao|tingting)/i;
  return pool.find((v) => hint.test(v.name)) || pool[0];
}

// 朗读。role 决定声线;lang 为 zh-CN 或 en-US。返回朗读结束的 Promise。
export function speak(text, { role = 'narrator', band = 'low', lang = 'zh-CN', interrupt = true } = {}) {
  return new Promise((resolve) => {
    if (!enabled || !speechSupported() || !text) return resolve();
    const key = role === 'star' ? `star_${band}` : role;
    const p = VOICE_PROFILES[key] || VOICE_PROFILES.narrator;
    if (interrupt) window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.pitch = p.pitch;
    u.rate = p.rate * (band === 'low' ? 0.9 : 1);
    const v = chooseVoice(lang, p.prefer);
    if (v) u.voice = v;
    // 有的浏览器没有中文音色或不触发 onend:按字数估一个最长等待时间,保证流程不会卡住
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        resolve();
      }
    };
    setTimeout(finish, 1500 + text.length * 320);
    u.onend = finish;
    u.onerror = finish;
    window.speechSynthesis.speak(u);
  });
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel();
}

// 按住说话:返回一个控制器,start() 开始收音,stop() 结束;识别结果通过 onResult 回调。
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
    onResult && onResult(alts);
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
    setLang(l) {
      rec.lang = l;
    },
  };
}
