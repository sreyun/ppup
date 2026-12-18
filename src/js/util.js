// 通用小工具:随机数、日期、数字格式。全部为纯函数,不依赖浏览器,可在 Node 中测试。

// 可复现的伪随机数(mulberry32)。同一个种子产生同一串数,用于按种子重现题目。
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

export function shuffle(rng, list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

export function newSeed() {
  return Math.floor(Math.random() * 2147483647);
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

// 本地日期键,如 2026-12-18。按本地时区,用于每日目标、每日上限。
export function dayKey(ts) {
  const d = new Date(ts);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export const HOUR = 3600 * 1000;
export const DAY = 24 * HOUR;

// 小数格式化:去掉多余的 0,避免 0.1+0.2 这类浮点误差显示出来。
export function fmtNum(v) {
  const r = Math.round(v * 10000) / 10000;
  return String(r);
}

// 把口语里的中文数字转成阿拉伯数字,供语音答题判定使用。支持到"九千九百九十九"和"点"。
const CN_DIGIT = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const CN_UNIT = { 十: 10, 百: 100, 千: 1000 };

function cnIntToNumber(s) {
  if (s === '') return null;
  let total = 0;
  let cur = 0;
  for (const ch of s) {
    if (ch in CN_DIGIT) {
      cur = CN_DIGIT[ch];
    } else if (ch in CN_UNIT) {
      total += (cur === 0 ? 1 : cur) * CN_UNIT[ch];
      cur = 0;
    } else {
      return null;
    }
  }
  return total + cur;
}

export function cnToNumberText(text) {
  return text.replace(/[零〇一二两三四五六七八九十百千]+(点[零〇一二三四五六七八九]+)?/g, (m) => {
    const [intPart, decPart] = m.split('点');
    const n = cnIntToNumber(intPart);
    if (n === null) return m;
    if (!decPart) return String(n);
    const dec = [...decPart].map((c) => CN_DIGIT[c]).join('');
    return `${n}.${dec}`;
  });
}

// 比较作答时去掉空白与标点、统一大小写
export function normalizeAnswer(s) {
  return cnToNumberText(String(s))
    .toLowerCase()
    .replace(/(?<!\d)\.|\.(?!\d)/g, '')
    .replace(/[\s,!?;:'"()\u3001\u3002\uff0c\uff01\uff1f\uff1b\uff1a\uff08\uff09\u201c\u201d\u2018\u2019]/g, '')
    .trim();
}
