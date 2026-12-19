// 概念类数学知识点的参数化出题器(一至三年级)。
// 这些知识点原来只有 6-12 道手写题,题量少、难度也集中在 1-3 星,关卡变长以后会出现重复题,
// 难度阶梯也升不上去。这里给它们补上出题器:同一知识点能出无限多题,难度 1-5 星都有。
// 输出约定与 mathgen.js 相同:{ stem, answer, distractors:[{value,mis}], hints:[方向,步骤,示范] }。
import { randInt, pick, shuffle } from '../util.js';
import { NAMES, THINGS } from './mathkit.js';

const D = (values, mis = '再仔细想一想') => values.map((value) => ({ value, mis }));
const uniq = (a) => [...new Set(a)];
// 从候选里挑 3 个不等于答案的干扰项
function wrong3(rng, pool, answer) {
  return shuffle(rng, uniq(pool).filter((x) => String(x) !== String(answer))).slice(0, 3);
}
// 从候选池里取 3 个不等于答案、互不相同的干扰项(候选池至少要有 4 个不重复的值)
export function D4(rng, pool, answer, mis = '再仔细想一想') {
  return wrong3(rng, pool, answer).map((value) => ({ value, mis }));
}
const who = (rng) => pick(rng, NAMES);
const thing = (rng) => pick(rng, THINGS);

// ---------- 一年级上:10 以内数的认识 ----------
function g1Count(rng, d) {
  const n = randInt(rng, 2, 9);
  if (d <= 1) return { stem: `按顺序数:${n - 1}、${n}、(  )、${n + 2}?`, answer: n + 1, distractors: D([n - 1, n + 2, n + 3], '没按顺序往后数'), hints: ['按顺序一个一个往后数。', `${n} 后面是 ${n + 1},再后面才是 ${n + 2}。`, `所以括号里填 ${n + 1}。`] };
  if (d === 2) return { stem: `比 ${n} 大 1、比 ${n + 2} 小 1 的数是几?`, answer: n + 1, distractors: D([n, n + 2, n - 1], '看错了“比谁大、比谁小”'), hints: ['比一个数大 1 就是往后数一个。', `${n} 往后数一个是 ${n + 1},${n + 2} 往前数一个也是 ${n + 1}。`, `所以这个数是 ${n + 1}。`] };
  if (d === 3) {
    const k = randInt(rng, 2, Math.min(9, n + 1));
    return { stem: `从 1 数到 ${Math.max(n, k)},第 ${k} 个数是几?`, answer: k, distractors: D([k - 1, k + 1, Math.max(n, k)], '第几个就是几,不要多数或少数'), hints: ['从 1 开始数,第几个数就是几。', `第 1 个是 1,第 2 个是 2……第 ${k} 个就是 ${k}。`, `所以第 ${k} 个数是 ${k}。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 3, 7);
    const b = randInt(rng, 1, a - 1);
    return { stem: `${who(rng)}有 ${a} 颗糖,${who(rng)}比${who(rng)}少 ${b} 颗,${who(rng)}有几颗?`, answer: a - b, distractors: D([a + b, a - b - 1, a], '“比……少”要用减法'), hints: ['“比……少”说明变少了,用减法。', `${a} 颗减去少的 ${b} 颗。`, `${a} - ${b} = ${a - b}(颗)。`] };
  }
  const a = randInt(rng, 4, 9);
  const b = randInt(rng, 1, 9 - a + 1);
  return { stem: `把 ${a} 和 ${b} 合起来再减掉 1,得几?`, answer: a + b - 1, distractors: D([a + b, a + b + 1, Math.abs(a - b)], '先合起来再减,顺序别错'), hints: ['先算“合起来”,再减 1。', `${a} + ${b} = ${a + b},再减 1。`, `${a + b} - 1 = ${a + b - 1}。`] };
}

// ---------- 一年级上:认识立体图形 ----------
function g1Shape(rng, d) {
  const SHAPES = ['长方体', '正方体', '圆柱', '球'];
  const FACTS = {
    正方体: '六个面都是一样大的正方形',
    长方体: '长长的,六个面都是平平的面,相对的面一样大',
    圆柱: '上下两个面是一样大的圆,放倒能滚,立着不能滚',
    球: '圆圆的没有平的面,往哪个方向都能滚',
  };
  const OBJ = { 正方体: ['魔方', '骰子'], 长方体: ['文具盒', '鞋盒', '牙膏盒'], 圆柱: ['易拉罐', '水杯', '茶叶罐'], 球: ['皮球', '乒乓球', '弹珠'] };
  const s = pick(rng, SHAPES);
  if (d <= 2) {
    const obj = pick(rng, OBJ[s]);
    return { stem: `${obj}是什么形状?`, answer: s, distractors: wrong3(rng, SHAPES, s).map((v) => ({ value: v, mis: `想一想${v}的特点:${FACTS[v]}` })), hints: ['先想它的面是什么样子。', `${obj}${FACTS[s]}。`, `所以${obj}是${s}。`] };
  }
  if (d === 3) {
    return { stem: `哪种立体图形${FACTS[s]}?`, answer: s, distractors: wrong3(rng, SHAPES, s).map((v) => ({ value: v, mis: `${v}的特点是:${FACTS[v]}` })), hints: ['把每个图形的特点过一遍。', `${s}${FACTS[s]}。`, `所以答案是${s}。`] };
  }
  if (d === 4) {
    const n = randInt(rng, 2, 5);
    return { stem: `${n} 个${s}拼在一起,一共有几个面是平的?(${s}每个面都算)`, answer: s === '球' ? 0 : n * (s === '圆柱' ? 2 : 6), distractors: D([n * 6, n * 2, n * 4], '先想一个这样的图形有几个平的面'), hints: ['先想一个这种图形有几个平平的面。', s === '球' ? '球没有平的面,所以不管几个都是 0。' : `一个${s}有 ${s === '圆柱' ? 2 : 6} 个平的面,${n} 个就是 ${n} × ${s === '圆柱' ? 2 : 6}。`, s === '球' ? '所以是 0 个。' : `所以是 ${n * (s === '圆柱' ? 2 : 6)} 个。`] };
  }
  const a = pick(rng, ['正方体', '长方体']);
  const b = pick(rng, ['圆柱', '球']);
  const roll = b === '球' ? '球' : '圆柱';
  return { stem: `用${a}和${b}各一个搭积木,能向各个方向滚动的是哪一个?`, answer: roll, distractors: D4(rng, SHAPES, roll, '看哪个没有平平的面挡着'), hints: ['能滚动说明它没有平平的面挡着。', b === '球' ? '球没有平的面,往哪个方向都能滚。' : '圆柱放倒以后曲面着地,能顺着一个方向滚。', `所以能滚的是${roll}。`] };
}

// ---------- 一年级上:比较长短、高矮与轻重 ----------
function g1Compare(rng, d) {
  const A = who(rng);
  let B = who(rng);
  while (B === A) B = who(rng);
  let C = who(rng);
  while (C === A || C === B) C = who(rng);
  const [t, u] = thing(rng);
  const dims = [
    ['高', '矮'],
    ['长', '短'],
    ['重', '轻'],
    ['远', '近'],
  ];
  const [big, small] = pick(rng, dims);
  if (d <= 2) {
    return { stem: `${A}比${B}${big},${B}比${C}${big},谁最${small}?`, answer: C, distractors: D([A, B, '一样'], `按“谁比谁${big}”排一排顺序`), hints: [`把三个人按“${big}”排一排。`, `${A}最${big},${B}在中间,${C}最${small}。`, `所以最${small}的是${C}。`] };
  }
  if (d === 3) {
    return { stem: `${A}比${B}${small},${C}比${B}${big},谁最${big}?`, answer: C, distractors: D([A, B, '一样'], '注意谁比谁大、谁比谁小'), hints: ['画一条线,把三个人从大到小排好。', `${C}比${B}${big},而${B}又比${A}${big}。`, `所以最${big}的是${C}。`] };
  }
  if (d === 4) {
    const n1 = randInt(rng, 2, 4);
    const n2 = randInt(rng, 5, 7);
    const ans = `${B}多 ${n2 - n1} ${u}`;
    return { stem: `${A}有 ${n1} ${u}${t},${B}有 ${n2} ${u}同样的${t},谁的多?多几${u}?`, answer: ans, distractors: D4(rng, [`${A}多 ${n2 - n1} ${u}`, `${B}多 ${n1} ${u}`, `${B}多 ${n2 - n1 + 1} ${u}`, `${A}多 ${n1} ${u}`, '一样多', `${B}多 ${n2} ${u}`], ans, '先比多少,再算多几个'), hints: ['先比谁多,再用减法算多几个。', `${n2} > ${n1},${B}多,${n2} - ${n1} = ${n2 - n1}。`, `所以${ans}。`] };
  }
  return { stem: `${A}、${B}、${C}三人比身高:${A}比${B}矮,${C}比${A}矮,谁最高?`, answer: B, distractors: D([A, C, '一样高'], '从最矮的人往上排'), hints: ['先找出最矮的,再往上排。', `${C}最矮,${A}比${C}高,${B}又比${A}高。`, `所以最高的是${B}。`] };
}

// ---------- 一年级下:100 以内数的认识 ----------
function g1bHundred(rng, d) {
  const tens = randInt(rng, 2, 9);
  const ones = randInt(rng, 1, 9);
  const n = tens * 10 + ones;
  if (d <= 1) return { stem: `${tens} 个十和 ${ones} 个一合起来是多少?`, answer: n, distractors: D([tens + ones, n + 10, n - 1], '十位和个位要放在对应的位置上'), hints: ['十位上的数表示几个十,个位上的数表示几个一。', `${tens} 个十是 ${tens * 10},再加 ${ones} 个一。`, `${tens * 10} + ${ones} = ${n}。`] };
  if (d === 2) {
    const ans = `${tens} 个十和 ${ones} 个一`;
    return { stem: `${n} 里面有几个十和几个一?`, answer: ans, distractors: D4(rng, [`${ones} 个十和 ${tens} 个一`, `${tens} 个十`, `${ones} 个一`, `${tens} 个十和 ${ones + 1} 个一`, `${tens + 1} 个十和 ${ones} 个一`, `${n} 个一`], ans, '看十位和个位分别是几'), hints: ['十位是几就有几个十,个位是几就有几个一。', `${n} 的十位是 ${tens},个位是 ${ones}。`, `所以是 ${ans}。`] };
  }
  if (d === 3) {
    const m = randInt(rng, 1, 9) * 10 + randInt(rng, 0, 9);
    const bigger = n > m ? n : m;
    const smaller = n > m ? m : n;
    return { stem: `${n} 和 ${m} 哪个大?`, answer: bigger, distractors: D([smaller, '一样大', bigger + 10], '先比十位,十位大的数就大'), hints: ['先比十位上的数。', `${n} 的十位是 ${Math.floor(n / 10)},${m} 的十位是 ${Math.floor(m / 10)}。`, `所以大的数是 ${bigger}。`] };
  }
  if (d === 4) return { stem: `比 ${n} 大 10 的数是多少?`, answer: n + 10, distractors: D([n + 1, n - 10, n + 100], '大 10 是在十位上加 1'), hints: ['大 10 就是多一个十。', `${n} 的十位是 ${tens},加一个十变成 ${tens + 1} 个十。`, `所以是 ${n + 10}。`] };
  return { stem: `用数字卡片 ${tens}、${ones}、${randInt(rng, 1, 9)} 能摆出的最大两位数是多少?`, answer: Math.max(tens, ones) * 10 + Math.min(tens, ones), distractors: D([Math.min(tens, ones) * 10 + Math.max(tens, ones), n, n + 9], '最大的两位数要把大数放在十位'), hints: ['两位数里,十位上的数越大,这个数就越大。', `把最大的数字 ${Math.max(tens, ones)} 放在十位,较小的 ${Math.min(tens, ones)} 放在个位。`, `所以最大是 ${Math.max(tens, ones) * 10 + Math.min(tens, ones)}。`] };
}

// ---------- 一年级下:认识人民币 ----------
function g1bMoney(rng, d) {
  if (d <= 1) {
    const yuan = randInt(rng, 1, 9);
    return { stem: `${yuan} 元等于多少角?`, answer: yuan * 10, distractors: D([yuan, yuan * 100, yuan * 10 + 1], '1 元 = 10 角'), hints: ['记住:1 元 = 10 角。', `${yuan} 元就是 ${yuan} 个 10 角。`, `${yuan} × 10 = ${yuan * 10}(角)。`] };
  }
  if (d === 2) {
    const jiao = randInt(rng, 11, 29);
    const ans = `${Math.floor(jiao / 10)} 元 ${jiao % 10} 角`;
    return { stem: `${jiao} 角等于几元几角?`, answer: ans, distractors: D4(rng, [`${jiao % 10} 元 ${Math.floor(jiao / 10)} 角`, `${jiao} 元`, `${Math.floor(jiao / 10)} 元`, `${Math.floor(jiao / 10) + 1} 元 ${jiao % 10} 角`, `${Math.floor(jiao / 10)} 元 ${(jiao % 10) + 1} 角`], ans, '满 10 角换成 1 元'), hints: ['满 10 角就换成 1 元。', `${jiao} 角里有 ${Math.floor(jiao / 10)} 个 10 角,还剩 ${jiao % 10} 角。`, `所以是 ${ans}。`] };
  }
  if (d === 3) {
    const price = randInt(rng, 3, 18);
    const pay = price < 10 ? 20 : 50;
    return { stem: `一盒彩笔 ${price} 元,付 ${pay} 元,应找回多少元?`, answer: pay - price, distractors: D([pay + price, pay - price - 1, price], '找回的钱 = 付出的钱 - 商品价钱'), hints: ['找回的钱 = 付出的钱 − 商品的价钱。', `${pay} - ${price}。`, `${pay} - ${price} = ${pay - price}(元)。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 2, 6);
    const b = randInt(rng, 3, 7);
    return { stem: `买一本 ${a} 元的本子和一支 ${b} 元的铅笔,一共要多少元?`, answer: a + b, distractors: D([Math.abs(a - b), a + b + 1, a * b], '一共要用加法'), hints: ['“一共”要把两样的价钱加起来。', `${a} + ${b}。`, `${a} + ${b} = ${a + b}(元)。`] };
  }
  const a = randInt(rng, 5, 9);
  const b = randInt(rng, 2, 4);
  return { stem: `小明有 ${a} 元,买了 ${b} 本每本 1 元的本子,还剩多少元?`, answer: a - b, distractors: D([a + b, a - b - 1, b], '剩下的 = 原来的 - 花掉的'), hints: ['花掉的钱要从原来的钱里减掉。', `${a} - ${b} × 1。`, `${a} - ${b} = ${a - b}(元)。`] };
}

// ---------- 一年级下:长度单位(厘米与米) ----------
function g1bLength(rng, d) {
  if (d <= 1) {
    const m = randInt(rng, 1, 8);
    return { stem: `${m} 米等于多少厘米?`, answer: m * 100, distractors: D([m * 10, m, m * 100 + 10], '1 米 = 100 厘米'), hints: ['记住:1 米 = 100 厘米。', `${m} 米就是 ${m} 个 100 厘米。`, `${m} × 100 = ${m * 100}(厘米)。`] };
  }
  if (d === 2) {
    const cm = randInt(rng, 2, 9) * 100 + randInt(rng, 1, 9) * 10;
    return { stem: `${cm} 厘米等于几米几厘米?`, answer: `${Math.floor(cm / 100)} 米 ${cm % 100} 厘米`, distractors: D([`${cm % 100} 米 ${Math.floor(cm / 100)} 厘米`, `${cm} 米`, `${Math.floor(cm / 100)} 米`], '满 100 厘米换成 1 米'), hints: ['满 100 厘米就是 1 米。', `${cm} 厘米里有 ${Math.floor(cm / 100)} 个 100 厘米,还剩 ${cm % 100} 厘米。`, `所以是 ${Math.floor(cm / 100)} 米 ${cm % 100} 厘米。`] };
  }
  if (d === 3) {
    const items = [
      ['铅笔的长度', '18 厘米', ['18 米', '18 毫米', '1 米']],
      ['教室的门高', '2 米', ['2 厘米', '20 厘米', '200 米']],
      ['一张课桌的高', '70 厘米', ['70 米', '7 厘米', '7 米']],
      ['一根跳绳长', '2 米', ['2 厘米', '20 厘米', '200 米']],
    ];
    const [name, ans, wrongs] = pick(rng, items);
    return { stem: `${name}大约是多少?`, answer: ans, distractors: D(wrongs, '想一想生活中这个物体有多长'), hints: ['联系生活,想一想它大概有多长。', `${name}大约是 ${ans}。`, `所以选 ${ans}。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 12, 40);
    const b = randInt(rng, 5, a - 2);
    return { stem: `一根绳子长 ${a} 厘米,剪去 ${b} 厘米,还剩多少厘米?`, answer: a - b, distractors: D([a + b, a - b - 1, a], '剪去要用减法'), hints: ['剪去就是变短,用减法。', `${a} - ${b}。`, `${a} - ${b} = ${a - b}(厘米)。`] };
  }
  const m = randInt(rng, 2, 6);
  const cm = randInt(rng, 10, 90);
  return { stem: `${m} 米 ${cm} 厘米合起来是多少厘米?`, answer: m * 100 + cm, distractors: D([m + cm, m * 10 + cm, m * 100], '先把米换成厘米再相加'), hints: ['先把米换成厘米,再和厘米相加。', `${m} 米 = ${m * 100} 厘米,再加 ${cm} 厘米。`, `${m * 100} + ${cm} = ${m * 100 + cm}(厘米)。`] };
}

// ---------- 一年级下:找规律 ----------
function g1bPattern(rng, d) {
  if (d <= 2) {
    const step = randInt(rng, 2, 5);
    const start = randInt(rng, 1, 9);
    const seq = [0, 1, 2, 3, 4].map((i) => start + i * step);
    return { stem: `找规律填数:${seq.slice(0, 4).join('、')}、(  )`, answer: seq[4], distractors: D([seq[4] + 1, seq[4] - step, seq[3] + 1], '先看相邻两个数差多少'), hints: ['先看每次多了几。', `每次多 ${step},${seq[3]} + ${step} = ${seq[4]}。`, `所以填 ${seq[4]}。`] };
  }
  if (d === 3) {
    const step = randInt(rng, 2, 4);
    const start = randInt(rng, 30, 60);
    const seq = [0, 1, 2, 3, 4].map((i) => start - i * step);
    return { stem: `找规律填数:${seq.slice(0, 4).join('、')}、(  )`, answer: seq[4], distractors: D([seq[4] + step, seq[4] - 1, seq[3]], '这是越来越小的规律'), hints: ['数字越来越小,看每次少几。', `每次少 ${step},${seq[3]} - ${step} = ${seq[4]}。`, `所以填 ${seq[4]}。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 1, 3);
    const b = randInt(rng, 4, 6);
    return { stem: `找规律填数:${a}、${b}、${a}、${b}、${a}、(  )`, answer: b, distractors: D([a, a + b, b + 1], '两个数交替出现'), hints: ['看看是不是两个数轮流出现。', `规律是 ${a}、${b} 交替,第 6 个应该轮到 ${b}。`, `所以填 ${b}。`] };
  }
  const step = randInt(rng, 2, 3);
  const start = randInt(rng, 1, 5);
  const seq = [0, 1, 2, 3, 4, 5].map((i) => start + i * step);
  const gap = randInt(rng, 1, 4);
  return { stem: `找规律填数:${seq[0]}、${seq[1]}、${seq[2]}、(  )、${seq[4]}、${seq[5]}`, answer: seq[3], distractors: D([seq[3] + gap, seq[3] - step, seq[2] + 1], '前后两段都要符合同一个规律'), hints: ['先看前三个数,再验证后面的数。', `每次多 ${step},${seq[2]} + ${step} = ${seq[3]},而且 ${seq[3]} + ${step} 正好是 ${seq[4]}。`, `所以填 ${seq[3]}。`] };
}

// ---------- 二年级上:角的初步认识 ----------
function g2Angle(rng, d) {
  const kinds = [
    [30, '锐角'],
    [60, '锐角'],
    [90, '直角'],
    [120, '钝角'],
    [150, '钝角'],
  ];
  const [deg, name] = pick(rng, kinds);
  if (d <= 2) {
    return { stem: `一个角的两条边张开得${deg < 90 ? '比直角小' : deg > 90 ? '比直角大' : '和三角尺的直角一样'},这是什么角?`, answer: name, distractors: D4(rng, ['直角', '锐角', '钝角', '平角', '无法判断'], name, '和直角比一比'), hints: ['拿三角尺上的直角比一比。', deg < 90 ? '比直角小的是锐角。' : deg > 90 ? '比直角大的是钝角。' : '和直角一样大的是直角。', `所以是${name}。`] };
  }
  if (d === 3) {
    return { stem: '一个长方形一共有几个角?其中直角有几个?', answer: '4 个角,4 个都是直角', distractors: D(['4 个角,2 个是直角', '3 个角,3 个都是直角', '4 个角,没有直角'], '长方形的四个角都是直角'), hints: ['长方形有 4 条边、4 个角。', '长方形的 4 个角都是直角。', '所以是 4 个角,4 个都是直角。'] };
  }
  if (d === 4) {
    const a = randInt(rng, 20, 70);
    return { stem: `把一个直角分成两个角,其中一个是 ${a} 度,另一个是多少度?`, answer: 90 - a, distractors: D([90 + a, 180 - a, a], '直角是 90 度,两个角合起来还是 90 度'), hints: ['直角是 90 度,两个角合起来正好是直角。', `90 - ${a}。`, `90 - ${a} = ${90 - a}(度)。`] };
  }
  const n = randInt(rng, 3, 5);
  return { stem: `一个 ${n} 边形(没有凹进去的角)一共有几个角?`, answer: n, distractors: D([n - 1, n + 1, n * 2], '有几条边就有几个角'), hints: ['多边形有几条边,就有几个角。', `${n} 边形有 ${n} 条边。`, `所以有 ${n} 个角。`] };
}

// ---------- 二年级下:千以内数的认识 ----------
function g2bThousand(rng, d) {
  const h = randInt(rng, 1, 9);
  const t = randInt(rng, 0, 9);
  const o = randInt(rng, 0, 9);
  const n = h * 100 + t * 10 + o;
  if (d <= 1) return { stem: `${h} 个百、${t} 个十和 ${o} 个一合起来是多少?`, answer: n, distractors: D([h * 100 + t + o, n + 10, n - 1], '百位、十位、个位要对号入座'), hints: ['百位放几个百,十位放几个十,个位放几个一。', `${h} 个百是 ${h * 100},${t} 个十是 ${t * 10},再加 ${o}。`, `${h * 100} + ${t * 10} + ${o} = ${n}。`] };
  if (d === 2) {
    const ans = `${h},表示 ${h} 个百`;
    return { stem: `${n} 的百位上是几?表示什么?`, answer: ans, distractors: D4(rng, [`${t},表示 ${t} 个十`, `${o},表示 ${o} 个一`, `${h},表示 ${h} 个十`, `${h},表示 ${h} 个千`, `${t},表示 ${t} 个百`], ans, '从右边数,第三位是百位'), hints: ['从右边起,第一位个位,第二位十位,第三位百位。', `${n} 的百位是 ${h}。`, `所以百位上是 ${h},表示 ${h} 个百。`] };
  }
  if (d === 3) {
    const m = randInt(rng, 1, 9) * 100 + randInt(rng, 0, 99);
    const big = Math.max(n, m);
    const small = Math.min(n, m);
    return { stem: `${n} 和 ${m} 相差多少?`, answer: big - small, distractors: D([big + small, big - small + 10, Math.abs(big - small - 1)], '相差多少用大数减小数'), hints: ['相差多少 = 大数 − 小数。', `${big} - ${small}。`, `${big} - ${small} = ${big - small}。`] };
  }
  if (d === 4) return { stem: `比 ${n} 大 100 的数是多少?`, answer: n + 100, distractors: D([n + 10, n + 1, n - 100], '大 100 是在百位上加 1'), hints: ['大 100 就是多一个百。', `${n} 的百位是 ${h},加一个百。`, `所以是 ${n + 100}。`] };
  return { stem: `用 0、${h}、${t} 三个数字能摆出的最大三位数是多少?`, answer: Math.max(h, t) * 100 + Math.min(h, t) * 10, distractors: D([Math.min(h, t) * 100 + Math.max(h, t) * 10, h * 100 + t * 10, t * 100 + h * 10], '最大的数要把最大的数字放在百位,0 不能放在最高位'), hints: ['三位数最高位不能是 0,最大的数字要放百位。', `最大的数字是 ${Math.max(h, t)},放百位;另一个放十位,0 放个位。`, `所以是 ${Math.max(h, t) * 100 + Math.min(h, t) * 10}。`] };
}

// ---------- 二年级下:克与千克 ----------
function g2bMass(rng, d) {
  if (d <= 1) {
    const kg = randInt(rng, 1, 9);
    return { stem: `${kg} 千克等于多少克?`, answer: kg * 1000, distractors: D([kg * 100, kg * 10, kg], '1 千克 = 1000 克'), hints: ['记住:1 千克 = 1000 克。', `${kg} 千克就是 ${kg} 个 1000 克。`, `${kg} × 1000 = ${kg * 1000}(克)。`] };
  }
  if (d === 2) {
    const g = randInt(rng, 2, 9) * 1000 + randInt(rng, 1, 9) * 100;
    return { stem: `${g} 克等于几千克几百克?`, answer: `${Math.floor(g / 1000)} 千克 ${g % 1000} 克`, distractors: D([`${g % 1000} 克`, `${Math.floor(g / 1000)} 千克`, `${g} 千克`], '满 1000 克换成 1 千克'), hints: ['满 1000 克就是 1 千克。', `${g} 克里有 ${Math.floor(g / 1000)} 个 1000 克,还剩 ${g % 1000} 克。`, `所以是 ${Math.floor(g / 1000)} 千克 ${g % 1000} 克。`] };
  }
  if (d === 3) {
    const items = [
      ['一个鸡蛋的质量', '50 克', ['50 千克', '5 千克', '500 千克']],
      ['一袋大米的质量', '10 千克', ['10 克', '100 克', '1000 千克']],
      ['一个苹果的质量', '200 克', ['200 千克', '2 千克', '20 千克']],
      ['小明的体重', '30 千克', ['30 克', '300 克', '3000 千克']],
    ];
    const [name, ans, wrongs] = pick(rng, items);
    return { stem: `${name}大约是多少?`, answer: ans, distractors: D(wrongs, '想一想生活中它有多重'), hints: ['联系生活想一想。', `${name}大约是 ${ans}。`, `所以选 ${ans}。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 2, 8);
    const b = randInt(rng, 1, a - 1);
    return { stem: `一袋糖重 ${a} 千克,吃掉 ${b} 千克,还剩多少千克?`, answer: a - b, distractors: D([a + b, a - b - 1, a], '吃掉用减法'), hints: ['吃掉一部分,用减法。', `${a} - ${b}。`, `${a} - ${b} = ${a - b}(千克)。`] };
  }
  const a = randInt(rng, 1, 4);
  const b = randInt(rng, 2, 6);
  return { stem: `${a} 千克 ${b * 100} 克合起来是多少克?`, answer: a * 1000 + b * 100, distractors: D([a * 100 + b * 100, a + b * 100, a * 1000], '先把千克换成克再相加'), hints: ['先把千克换成克。', `${a} 千克 = ${a * 1000} 克,再加 ${b * 100} 克。`, `${a * 1000} + ${b * 100} = ${a * 1000 + b * 100}(克)。`] };
}

// ---------- 二年级下:方向与位置 ----------
function g2bGeo(rng, d) {
  const DIRS = ['东', '南', '西', '北'];
  const OPP = { 东: '西', 西: '东', 南: '北', 北: '南' };
  const LEFT = { 东: '北', 北: '西', 西: '南', 南: '东' };
  const RIGHT = { 东: '南', 南: '西', 西: '北', 北: '东' };
  const face = pick(rng, DIRS);
  if (d <= 1) return { stem: `早晨太阳从哪边升起?`, answer: '东', distractors: D(['西', '南', '北'], '太阳东升西落'), hints: ['记住:太阳东升西落。', '早晨太阳从东边升起。', '所以是东。'] };
  if (d === 2) return { stem: `面向${face}站立,你的背后是什么方向?`, answer: OPP[face], distractors: D(DIRS.filter((x) => x !== OPP[face]), '背后是和前面相反的方向'), hints: ['前和后是相反的方向。', `面向${face},背后就是${OPP[face]}。`, `所以是${OPP[face]}。`] };
  if (d === 3) return { stem: `面向${face}站立,你的左手边是什么方向?`, answer: LEFT[face], distractors: D([RIGHT[face], OPP[face], face], '按“上北下南左西右东”画个十字'), hints: ['先画出东、南、西、北四个方向。', `面向${face}时,左手边是${LEFT[face]}。`, `所以是${LEFT[face]}。`] };
  if (d === 4) return { stem: `面向${face}站立,你的右手边是什么方向?`, answer: RIGHT[face], distractors: D([LEFT[face], OPP[face], face], '按“上北下南左西右东”画个十字'), hints: ['先画出东、南、西、北四个方向。', `面向${face}时,右手边是${RIGHT[face]}。`, `所以是${RIGHT[face]}。`] };
  const a = pick(rng, DIRS);
  return { stem: `书店在学校的${a}面,那么学校在书店的哪一面?`, answer: OPP[a], distractors: D(DIRS.filter((x) => x !== OPP[a]), '两个地点互相看,方向正好相反'), hints: ['两地互相看,方向相反。', `书店在学校的${a}面,反过来学校就在书店的${OPP[a]}面。`, `所以是${OPP[a]}面。`] };
}

// ---------- 二年级下:时、分、秒 ----------
function g2bTime2(rng, d) {
  const h = randInt(rng, 1, 11);
  const m = pick(rng, [0, 15, 30, 45]);
  if (d <= 1) {
    const min = randInt(rng, 1, 5);
    return { stem: `${min} 分等于多少秒?`, answer: min * 60, distractors: D([min * 100, min * 10, min], '1 分 = 60 秒'), hints: ['记住:1 分 = 60 秒。', `${min} 分就是 ${min} 个 60 秒。`, `${min} × 60 = ${min * 60}(秒)。`] };
  }
  if (d === 2) {
    const sec = randInt(rng, 2, 5) * 60 + randInt(rng, 1, 30);
    const ans = `${Math.floor(sec / 60)} 分 ${sec % 60} 秒`;
    return { stem: `${sec} 秒等于几分几秒?`, answer: ans, distractors: D4(rng, [`${sec % 60} 分 ${Math.floor(sec / 60)} 秒`, `${Math.floor(sec / 60)} 分`, `${sec} 分`, `${Math.floor(sec / 60) + 1} 分 ${sec % 60} 秒`, `${Math.floor(sec / 60)} 分 ${(sec % 60) + 1} 秒`], ans, '满 60 秒换成 1 分'), hints: ['满 60 秒就是 1 分。', `${sec} 秒里有 ${Math.floor(sec / 60)} 个 60 秒,还剩 ${sec % 60} 秒。`, `所以是 ${ans}。`] };
  }
  if (d === 3) {
    const start = h * 60 + m;
    const dur = randInt(rng, 10, 40);
    const end = start + dur;
    const fmt = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
    return { stem: `${fmt(start)} 开始做作业,做了 ${dur} 分钟,几时几分结束?`, answer: fmt(end), distractors: D([fmt(start - dur), fmt(end + 10), fmt(start)], '结束时刻 = 开始时刻 + 经过时间'), hints: ['结束时刻 = 开始时刻 + 经过的时间。', `${fmt(start)} 过 ${dur} 分钟是 ${fmt(end)}。`, `所以是 ${fmt(end)}。`] };
  }
  if (d === 4) {
    const dur = randInt(rng, 2, 5);
    return { stem: `一场电影从 14:00 开始,播放 ${dur} 小时,几时结束?`, answer: `${14 + dur}:00`, distractors: D([`${14 - dur}:00`, `${14 + dur}:30`, `${dur}:00`], '经过几小时就往后数几小时'), hints: [`从 14 时往后数 ${dur} 小时。`, `14 + ${dur} = ${14 + dur}。`, `所以是 ${14 + dur}:00。`] };
  }
  return { stem: '秒针走一圈是多少秒?', answer: 60, distractors: D([12, 100, 24], '秒针走一圈是 1 分钟,1 分钟 = 60 秒'), hints: ['秒针走一圈是 1 分钟。', '1 分钟 = 60 秒。', '所以是 60 秒。'] };
}

// ---------- 三年级上:千米与米 ----------
function g3Km(rng, d) {
  if (d <= 1) {
    const km = randInt(rng, 1, 8);
    return { stem: `${km} 千米等于多少米?`, answer: km * 1000, distractors: D([km * 100, km * 10, km], '1 千米 = 1000 米'), hints: ['记住:1 千米 = 1000 米。', `${km} 千米就是 ${km} 个 1000 米。`, `${km} × 1000 = ${km * 1000}(米)。`] };
  }
  if (d === 2) {
    const m = randInt(rng, 2, 9) * 1000 + randInt(rng, 1, 9) * 100;
    return { stem: `${m} 米等于几千米几百米?`, answer: `${Math.floor(m / 1000)} 千米 ${m % 1000} 米`, distractors: D([`${m % 1000} 米`, `${Math.floor(m / 1000)} 千米`, `${m} 千米`], '满 1000 米换成 1 千米'), hints: ['满 1000 米就是 1 千米。', `${m} 米里有 ${Math.floor(m / 1000)} 个 1000 米,还剩 ${m % 1000} 米。`, `所以是 ${Math.floor(m / 1000)} 千米 ${m % 1000} 米。`] };
  }
  if (d === 3) {
    const a = randInt(rng, 2, 9);
    const b = randInt(rng, 1, a - 1);
    return { stem: `一条路长 ${a} 千米,已经走了 ${b} 千米,还剩多少千米?`, answer: a - b, distractors: D([a + b, a - b - 1, a * 1000 - b], '剩下的 = 全长 - 已走'), hints: ['剩下的 = 全长 − 已经走的。', `${a} - ${b}。`, `${a} - ${b} = ${a - b}(千米)。`] };
  }
  if (d === 4) {
    const speed = randInt(rng, 4, 8);
    const t = randInt(rng, 2, 4);
    return { stem: `汽车每小时行 ${speed} 千米,${t} 小时行多少千米?`, answer: speed * t, distractors: D([speed + t, speed * t + 10, speed], '路程 = 速度 × 时间'), hints: ['每小时行的路程 × 小时数。', `${speed} × ${t}。`, `${speed} × ${t} = ${speed * t}(千米)。`] };
  }
  const km = randInt(rng, 1, 3);
  const m = randInt(rng, 1, 9) * 100;
  return { stem: `${km} 千米 ${m} 米合起来是多少米?`, answer: km * 1000 + m, distractors: D([km * 100 + m, km + m, km * 1000], '先把千米换成米再相加'), hints: ['先把千米换成米。', `${km} 千米 = ${km * 1000} 米,再加 ${m} 米。`, `${km * 1000} + ${m} = ${km * 1000 + m}(米)。`] };
}

// ---------- 三年级上:分数的初步认识 ----------
function g3Frac(rng, d) {
  const den = pick(rng, [4, 5, 6, 8, 9]);
  const num = randInt(rng, 1, den - 1);
  if (d <= 1) {
    const ans = `1/${den}`;
    return { stem: `把一个饼平均分成 ${den} 份,其中的 1 份是这个饼的几分之几?`, answer: ans, distractors: D4(rng, [`${den}/1`, `1/${den + 1}`, `2/${den}`, `1/${den - 1}`, `${den}/${den}`], ans, '平均分成几份,分母就是几'), hints: ['平均分成几份,分母就写几;取几份,分子就写几。', `平均分成 ${den} 份,取 1 份。`, `所以是 ${ans}。`] };
  }
  if (d === 2) {
    const ans = `${num}/${den}`;
    return { stem: `把一条绳子平均分成 ${den} 段,取了其中的 ${num} 段,占全长的几分之几?`, answer: ans, distractors: D4(rng, [`${den}/${num}`, `${num}/${den + 1}`, `1/${den}`, `${num + 1}/${den}`, `${num}/${den - 1}`], ans, '分母是平均分的份数,分子是取的份数'), hints: ['分母是平均分的份数,分子是取的份数。', `平均分成 ${den} 段,取了 ${num} 段。`, `所以是 ${ans}。`] };
  }
  if (d === 3) {
    const a = randInt(rng, 1, den - 2);
    const b = randInt(rng, 1, den - a - 1);
    const ans = `${a + b}/${den}`;
    return { stem: `同分母分数加法:${a}/${den} + ${b}/${den} = ?`, answer: ans, distractors: D4(rng, [`${a + b}/${den * 2}`, `${a}/${den}`, `${a * b}/${den}`, `${a + b + 1}/${den}`, `${a + b}/${den + 1}`], ans, '同分母相加,分母不变,分子相加'), hints: ['同分母分数相加,分母不变,只把分子相加。', `${a} + ${b} = ${a + b},分母还是 ${den}。`, `所以是 ${ans}。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 2, den - 1);
    const b = randInt(rng, 1, a - 1);
    const ans = `${a - b}/${den}`;
    return { stem: `同分母分数减法:${a}/${den} - ${b}/${den} = ?`, answer: ans, distractors: D4(rng, [`${a - b}/${den * 2}`, `${a + b}/${den}`, `${b}/${den}`, `${a - b + 1}/${den}`, `${a}/${den}`], ans, '同分母相减,分母不变,分子相减'), hints: ['同分母分数相减,分母不变,只把分子相减。', `${a} - ${b} = ${a - b},分母还是 ${den}。`, `所以是 ${ans}。`] };
  }
  const total = den * randInt(rng, 1, 3);
  return { stem: `有 ${total} 个苹果,吃了其中的 ${num}/${den},吃了几个?`, answer: (total / den) * num, distractors: D([total / den, total - num, (total / den) * (num + 1)], '先算一份是多少,再算几份'), hints: [`先把 ${total} 个平均分成 ${den} 份,看 1 份是几个。`, `${total} ÷ ${den} = ${total / den}(个),再乘 ${num}。`, `${total / den} × ${num} = ${(total / den) * num}(个)。`] };
}

// ---------- 三年级上:长方形与正方形的面积 ----------
function g3Area(rng, d) {
  const a = randInt(rng, 3, 12);
  const b = randInt(rng, 2, a - 1);
  if (d <= 1) return { stem: `长方形的长是 ${a} 厘米,宽是 ${b} 厘米,面积是多少平方厘米?`, answer: a * b, distractors: D([a + b, (a + b) * 2, a * b + 2], '面积 = 长 × 宽'), hints: ['长方形的面积 = 长 × 宽。', `${a} × ${b}。`, `${a} × ${b} = ${a * b}(平方厘米)。`] };
  if (d === 2) {
    const s = randInt(rng, 3, 10);
    return { stem: `正方形的边长是 ${s} 厘米,面积是多少平方厘米?`, answer: s * s, distractors: D([s * 4, s + s, s * s + 4], '正方形面积 = 边长 × 边长'), hints: ['正方形的面积 = 边长 × 边长。', `${s} × ${s}。`, `${s} × ${s} = ${s * s}(平方厘米)。`] };
  }
  if (d === 3) return { stem: `长方形的长是 ${a} 厘米,宽是 ${b} 厘米,周长是多少厘米?`, answer: (a + b) * 2, distractors: D([a * b, a + b, a * 2 + b], '周长 = (长 + 宽) × 2'), hints: ['长方形的周长 = (长 + 宽) × 2。', `(${a} + ${b}) × 2。`, `(${a} + ${b}) × 2 = ${(a + b) * 2}(厘米)。`] };
  if (d === 4) {
    const s = randInt(rng, 4, 10);
    return { stem: `用边长 ${s} 厘米的正方形地砖铺一块边长 ${s * 2} 厘米的正方形地面,需要几块?`, answer: 4, distractors: D([2, s * 2, 8], '先看边长是几倍,面积就是几平方倍'), hints: ['边长是 2 倍,面积就是 2 × 2 = 4 倍。', `地面边长 ${s * 2} 厘米是地砖边长的 2 倍。`, '所以需要 2 × 2 = 4 块。'] };
  }
  const s = randInt(rng, 5, 12);
  return { stem: `一个正方形的面积是 ${s * s} 平方厘米,它的边长是多少厘米?`, answer: s, distractors: D([s * 4, s + 1, s * s], '想:几乘几等于这个面积'), hints: ['正方形面积 = 边长 × 边长。', `想:${s} × ${s} = ${s * s}。`, `所以边长是 ${s} 厘米。`] };
}

// ---------- 三年级上:两步混合运算 ----------
function g3Mixed(rng, d) {
  const a = randInt(rng, 20, 60);
  const b = randInt(rng, 2, 9);
  const c = randInt(rng, 2, 9);
  if (d <= 1) return { stem: `${a} + ${b} × ${c} = ?`, answer: a + b * c, distractors: D([(a + b) * c, a + b + c, a * b + c], '有乘除先算乘除'), hints: ['没有括号时,先算乘除,后算加减。', `先算 ${b} × ${c} = ${b * c},再算 ${a} + ${b * c}。`, `${a} + ${b * c} = ${a + b * c}。`] };
  if (d === 2) return { stem: `(${a} + ${b}) × ${c} = ?`, answer: (a + b) * c, distractors: D([a + b * c, a * c + b, a + b + c], '有括号先算括号里的'), hints: ['有括号要先算括号里面的。', `先算 ${a} + ${b} = ${a + b},再乘 ${c}。`, `${a + b} × ${c} = ${(a + b) * c}。`] };
  if (d === 3) {
    // 保证 a > b*c,避免答案为负
    const bc = b * c;
    const safeA = Math.max(a, bc + 1);
    return { stem: `${safeA} - ${b} × ${c} = ?`, answer: safeA - bc, distractors: D([(safeA - b) * c, safeA - b - c, safeA - b + c], '先乘除后加减'), hints: ['先算乘法,再做减法。', `${b} × ${c} = ${bc},再算 ${safeA} - ${bc}。`, `${safeA} - ${bc} = ${safeA - bc}。`] };
  }
  if (d === 4) {
    // 保证 a > b,且 (a-b) 能被 c 整除
    const diff = c * randInt(rng, 2, 8);
    const safeA = b + diff;
    return { stem: `(${safeA} - ${b}) ÷ ${c} 的商是多少?`, answer: diff / c, distractors: D([safeA - b / c, (safeA - b) * c, safeA - b - c], '先算括号,再算除法'), hints: ['先算括号里的减法,再除。', `${safeA} - ${b} = ${diff},再除以 ${c}。`, `${diff} ÷ ${c} = ${diff / c}。`] };
  }
  // d===5:保证 a 能被 b 整除
  const safeA = b * randInt(rng, 2, 9);
  return { stem: `${safeA} ÷ ${b} + ${c} × ${b} = ?`, answer: safeA / b + c * b, distractors: D([safeA / b + c, safeA + c * b, Math.floor((safeA + c) / b) * b], '除法和乘法先算,再算加法'), hints: ['先算除法和乘法,最后算加法。', `${safeA} ÷ ${b} = ${safeA / b},${c} × ${b} = ${c * b}。`, `${safeA / b} + ${c * b} = ${safeA / b + c * b}。`] };
}

// ---------- 三年级下:速度、时间与路程 ----------
function g3bSpeed(rng, d) {
  const v = randInt(rng, 40, 90);
  const t = randInt(rng, 2, 6);
  if (d <= 1) return { stem: `汽车每小时行 ${v} 千米,${t} 小时行多少千米?`, answer: v * t, distractors: D([v + t, v * t + v, v], '路程 = 速度 × 时间'), hints: ['路程 = 速度 × 时间。', `${v} × ${t}。`, `${v} × ${t} = ${v * t}(千米)。`] };
  if (d === 2) return { stem: `一辆车 ${t} 小时行了 ${v * t} 千米,平均每小时行多少千米?`, answer: v, distractors: D([v * t, v + t, v - t], '速度 = 路程 ÷ 时间'), hints: ['速度 = 路程 ÷ 时间。', `${v * t} ÷ ${t}。`, `${v * t} ÷ ${t} = ${v}(千米/时)。`] };
  if (d === 3) return { stem: `一辆车每小时行 ${v} 千米,行 ${v * t} 千米要几小时?`, answer: t, distractors: D([v, v * t, t + 1], '时间 = 路程 ÷ 速度'), hints: ['时间 = 路程 ÷ 速度。', `${v * t} ÷ ${v}。`, `${v * t} ÷ ${v} = ${t}(小时)。`] };
  if (d === 4) {
    const s = randInt(rng, 3, 6);
    return { stem: `小华每分钟走 ${s * 10} 米,走 ${s * 10 * 8} 米要几分钟?`, answer: 8, distractors: D([s * 10, 8 + s, 80], '时间 = 路程 ÷ 速度'), hints: ['时间 = 路程 ÷ 每分钟走的米数。', `${s * 10 * 8} ÷ ${s * 10}。`, `${s * 10 * 8} ÷ ${s * 10} = 8(分钟)。`] };
  }
  const v2 = randInt(rng, 30, 60);
  return { stem: `两车同时从两地相对开出,甲每小时 ${v} 千米,乙每小时 ${v2} 千米,${t} 小时后相遇,两地相距多少千米?`, answer: (v + v2) * t, distractors: D([v * t, (v - v2) * t, v + v2], '相遇路程 = 速度和 × 时间'), hints: ['两地距离 = 速度和 × 相遇时间。', `(${v} + ${v2}) × ${t}。`, `${v + v2} × ${t} = ${(v + v2) * t}(千米)。`] };
}

// ---------- 三年级下:年、月、日与 24 时计时法 ----------
function g3bCalendar(rng, d) {
  const months = [1, 3, 5, 7, 8, 10, 12];
  const small = [4, 6, 9, 11];
  if (d <= 1) {
    const m = pick(rng, months);
    return { stem: `${m} 月有多少天?`, answer: 31, distractors: D([30, 28, 29], '大月 31 天,小月 30 天'), hints: ['1、3、5、7、8、10、12 月是大月。', `${m} 月是大月。`, '大月有 31 天。'] };
  }
  if (d === 2) {
    const m = pick(rng, small);
    return { stem: `${m} 月有多少天?`, answer: 30, distractors: D([31, 28, 29], '4、6、9、11 月是小月'), hints: ['4、6、9、11 月是小月。', `${m} 月是小月。`, '小月有 30 天。'] };
  }
  if (d === 3) {
    const h = randInt(rng, 13, 22);
    return { stem: `下午 ${h - 12} 时用 24 时计时法怎么表示?`, answer: `${h}:00`, distractors: D([`${h - 12}:00`, `${h + 12}:00`, `${h}:30`], '下午的时间要加 12'), hints: ['下午的时间用 24 时计时法要加 12。', `${h - 12} + 12 = ${h}。`, `所以是 ${h}:00。`] };
  }
  if (d === 4) {
    const year = pick(rng, [2020, 2024, 2021, 2022, 2023]);
    const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    return { stem: `${year} 年是平年还是闰年?2 月有多少天?`, answer: leap ? '闰年,29 天' : '平年,28 天', distractors: D([leap ? '平年,28 天' : '闰年,29 天', '平年,29 天', '闰年,28 天'], '年份能被 4 整除(整百年被 400 整除)才是闰年'), hints: ['判断闰年:年份能被 4 整除,整百年要能被 400 整除。', `${year} ${leap ? '能被 4 整除,是闰年' : '不能被 4 整除,是平年'}。`, `所以是${leap ? '闰年,29 天' : '平年,28 天'}。`] };
  }
  const start = randInt(rng, 8, 10);
  const dur = randInt(rng, 2, 3);
  return { stem: `一场活动从 ${start}:00 开始,到 ${start + dur}:30 结束,一共进行了多长时间?`, answer: `${dur} 小时 30 分`, distractors: D([`${dur} 小时`, `${dur + 1} 小时 30 分`, `${dur} 小时 30 秒`], '先算整小时,再算多出来的分钟'), hints: ['结束时刻 − 开始时刻。', `${start + dur}:30 - ${start}:00 = ${dur} 小时 30 分。`, `所以是 ${dur} 小时 30 分。`] };
}

// ---------- 三年级下:条形统计图与平均数 ----------
function g3bStats(rng, d) {
  const n = 4;
  const vals = Array.from({ length: n }, () => randInt(rng, 2, 12));
  const labels = ['甲', '乙', '丙', '丁'];
  const sum = vals.reduce((a, b) => a + b, 0);
  if (d <= 1) {
    const i = randInt(rng, 0, n - 1);
    return { stem: `看统计表:甲 ${vals[0]} 人、乙 ${vals[1]} 人、丙 ${vals[2]} 人、丁 ${vals[3]} 人,${labels[i]}组有多少人?`, answer: vals[i], distractors: D([sum, vals[(i + 1) % n], vals[i] + 1], '找到对应的那一行'), hints: ['在表里找到对应的组。', `${labels[i]} 组是 ${vals[i]} 人。`, `所以是 ${vals[i]} 人。`] };
  }
  if (d === 2) {
    const i = randInt(rng, 0, n - 1);
    const j = (i + 1) % n;
    return { stem: `甲 ${vals[0]} 人、乙 ${vals[1]} 人、丙 ${vals[2]} 人、丁 ${vals[3]} 人,${labels[i]}组比${labels[j]}组多几人?`, answer: Math.abs(vals[i] - vals[j]), distractors: D([vals[i] + vals[j], Math.abs(vals[i] - vals[j]) + 1, vals[i]], '多的用大数减小数'), hints: ['求多几人,用大数减小数。', `${Math.max(vals[i], vals[j])} - ${Math.min(vals[i], vals[j])}。`, `所以多 ${Math.abs(vals[i] - vals[j])} 人。`] };
  }
  if (d === 3) {
    const avg = sum / n;
    return { stem: `甲 ${vals[0]} 人、乙 ${vals[1]} 人、丙 ${vals[2]} 人、丁 ${vals[3]} 人,平均每组多少人?`, answer: Number.isInteger(avg) ? avg : Math.round(avg * 100) / 100, distractors: D([sum, sum / 2, Math.max(...vals)], '平均数 = 总数 ÷ 份数'), hints: ['平均数 = 总数 ÷ 份数。', `总数 ${sum} 人,平均分成 ${n} 组。`, `${sum} ÷ ${n} = ${Number.isInteger(avg) ? avg : Math.round(avg * 100) / 100}(人)。`] };
  }
  if (d === 4) {
    const base = randInt(rng, 3, 9) * 4;
    const one = base / 4;
    return { stem: `四个数的平均数是 ${base / 4},其中三个数都是 ${one},第四个数是多少?`, answer: base - one * 3, distractors: D([one, base - one, one * 4], '总数 = 平均数 × 4,再减去已知的三个数'), hints: ['先求四个数的总数,再减去已知的三个。', `总数 ${base / 4} × 4 = ${base},再减 ${one} × 3 = ${one * 3}。`, `${base} - ${one * 3} = ${base - one * 3}。`] };
  }
  const a = randInt(rng, 6, 10);
  const b = randInt(rng, 6, 10);
  const c = randInt(rng, 6, 10);
  const target = Math.round(((a + b + c) / 3 + randInt(rng, 1, 3)) * 10) / 10;
  return { stem: `小明前三次跳绳分别是 ${a}、${b}、${c} 个,第四次要跳多少个,四次平均才达到 ${target} 个?`, answer: Math.round((target * 4 - a - b - c) * 100) / 100, distractors: D([target, Math.round((target * 3 - a - b - c) * 100) / 100, a], '四次总数 − 前三次总数'), hints: ['先算四次的总数,再减去前三次。', `${target} × 4 = ${Math.round(target * 4 * 100) / 100},减去 ${a} + ${b} + ${c} = ${a + b + c}。`, `所以要跳 ${Math.round((target * 4 - a - b - c) * 100) / 100} 个。`] };
}

// ---------- 三年级下:搭配与可能性 ----------
function g3bMatch(rng, d) {
  const tops = randInt(rng, 2, 4);
  const bottoms = randInt(rng, 2, 4);
  if (d <= 1) return { stem: `有 ${tops} 件上衣和 ${bottoms} 条裤子,各选一件搭配,一共有几种穿法?`, answer: tops * bottoms, distractors: D([tops + bottoms, tops, bottoms], '每件上衣都能和每条裤子配'), hints: ['每件上衣都能和每条裤子搭配一次。', `${tops} × ${bottoms}。`, `${tops} × ${bottoms} = ${tops * bottoms}(种)。`] };
  if (d === 2) {
    const dishes = randInt(rng, 2, 4);
    const soups = randInt(rng, 2, 3);
    return { stem: `菜单上有 ${dishes} 种菜和 ${soups} 种汤,各点一种,一共有几种点法?`, answer: dishes * soups, distractors: D([dishes + soups, dishes * soups + 1, dishes], '用乘法原理'), hints: ['先选菜,再选汤,分两步完成。', `${dishes} × ${soups}。`, `${dishes} × ${soups} = ${dishes * soups}(种)。`] };
  }
  if (d === 3) {
    const n = randInt(rng, 3, 5);
    return { stem: `袋子里有 ${n} 个红球和 1 个白球,任意摸一个,摸到什么球的可能性大?`, answer: '红球', distractors: D(['白球', '一样大', '无法确定'], '数量多的摸到的可能性大'), hints: ['数量越多,摸到的可能性越大。', `红球有 ${n} 个,白球只有 1 个。`, '所以摸到红球的可能性大。'] };
  }
  if (d === 4) {
    const n = randInt(rng, 2, 4);
    return { stem: `用数字 1、2、3 组成没有重复数字的两位数,一共能组成几个?`, answer: 6, distractors: D([9, 3, 4], '十位有 3 种选法,个位还剩 2 种'), hints: ['十位选一个数字后,个位只能从剩下的两个里选。', '3 × 2 = 6。', '所以能组成 6 个。'] };
  }
  const m = randInt(rng, 2, 3);
  return { stem: `${m} 个小朋友每两人握一次手,一共要握几次?`, answer: (m * (m - 1)) / 2, distractors: D([m * (m - 1), m, m + 1], '每两人握一次,甲乙和乙甲是同一次'), hints: ['每个人都要和其余的人各握一次,但甲乙和乙甲算同一次。', `${m} × ${m - 1} ÷ 2。`, `所以是 ${(m * (m - 1)) / 2} 次。`] };
}

export const CONCEPT_GENERATORS = {
  'g1.math.count': g1Count,
  'g1.math.shape': g1Shape,
  'g1.math.compare': g1Compare,
  'g1b.math.hundred': g1bHundred,
  'g1b.math.money': g1bMoney,
  'g1b.math.length': g1bLength,
  'g1b.math.pattern': g1bPattern,
  'g2.math.angle': g2Angle,
  'g2b.math.thousand': g2bThousand,
  'g2b.math.mass': g2bMass,
  'g2b.math.geo': g2bGeo,
  'g2b.math.time2': g2bTime2,
  'g3.math.km': g3Km,
  'g3.math.frac': g3Frac,
  'g3.math.area': g3Area,
  'g3.math.mixed': g3Mixed,
  'g3b.math.speed': g3bSpeed,
  'g3b.math.calendar': g3bCalendar,
  'g3b.math.stats': g3bStats,
  'g3b.math.match': g3bMatch,
};
