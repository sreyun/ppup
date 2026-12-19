// 数学出题器共用的小工具:人名、物品、乘法口诀文本、补零、按位数取小数。
// 各年级的出题器(mathgen.js、gen_*.js)都从这里取,避免互相导入。
import { randInt } from '../util.js';

export const NAMES = ['小星', '红缨', '石磊', '苏叶', '小宇', '阿白'];
export const THINGS = [
  ['颗星星', '颗'],
  ['张卡片', '张'],
  ['支彩笔', '支'],
  ['本故事书', '本'],
];

export const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

// 乘法口诀:koujue(3, 4) → “三四十二”,koujue(2, 5) → “二五一十”
export function koujue(a, b) {
  const [x, y] = a <= b ? [a, b] : [b, a];
  const p = x * y;
  const pText = p < 10 ? `得${CN[p]}` : p === 10 ? '一十' : `${p >= 20 ? CN[Math.floor(p / 10)] : ''}十${p % 10 ? CN[p % 10] : ''}`;
  return `${CN[x]}${CN[y]}${pText}`;
}

export const pad = (n) => String(n).padStart(2, '0');

// 在 [intMin, intMax] 之间取一个 places 位小数(先取整数再缩小,避免浮点误差)
export function dec(rng, intMin, intMax, places) {
  const p = 10 ** places;
  return randInt(rng, intMin * p, intMax * p) / p;
}
