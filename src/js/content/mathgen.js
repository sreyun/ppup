// 数学参数化出题:按知识点和难度(1-5 星)生成题目,同一个种子总是生成同一道题。
// 每道题带三级提示(方向、步骤、示范)和错误选项对应的错因,供导师有针对性地追问。
import { makeRng, randInt, pick, shuffle, fmtNum } from '../util.js';

const NAMES = ['小星', '红缨', '石磊', '苏叶', '小宇', '阿白'];
const THINGS = [
  ['颗星星', '颗'],
  ['张卡片', '张'],
  ['支彩笔', '支'],
  ['本故事书', '本'],
];

// ---------- 二年级:100 以内加减法 ----------
function g2AddSub(rng, d) {
  if (d <= 1) {
    const a = randInt(rng, 2, 6) * 10 + randInt(rng, 0, 4);
    const b = randInt(rng, 1, 3) * 10 + randInt(rng, 0, 9 - (a % 10));
    const ans = a + b;
    return {
      stem: `${a} + ${b} = ?`,
      answer: ans,
      distractors: [
        { value: ans + 10, mis: '十位多加了一个十' },
        { value: ans - 10, mis: '十位少加了一个十' },
        { value: ans + 1, mis: '个位算错了一点' },
      ],
      hints: [
        '先把个位和个位相加,再把十位和十位相加。',
        `个位:${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)};十位:${Math.floor(a / 10)} + ${Math.floor(b / 10)} = ${Math.floor(a / 10) + Math.floor(b / 10)}。`,
        `所以 ${a} + ${b} = ${ans}。`,
      ],
    };
  }
  if (d === 2) {
    const add = rng() < 0.5;
    if (add) {
      const a = randInt(rng, 1, 6) * 10 + randInt(rng, 3, 9);
      const b = randInt(rng, 1, 2) * 10 + randInt(rng, 10 - (a % 10), 9);
      const ans = a + b;
      return {
        stem: `${a} + ${b} = ?`,
        answer: ans,
        distractors: [
          { value: ans - 10, mis: '个位满十忘了向十位进 1' },
          { value: ans + 10, mis: '进位进了两次' },
          { value: ans - 1, mis: '个位相加算错了' },
        ],
        hints: [
          `个位 ${a % 10} + ${b % 10} 满十了,要向十位进 1,你记上了吗?`,
          `个位:${a % 10} + ${b % 10} = ${(a % 10) + (b % 10)},写 ${((a % 10) + (b % 10)) % 10} 进 1;十位:${Math.floor(a / 10)} + ${Math.floor(b / 10)} + 1。`,
          `${a} + ${b} = ${ans}。`,
        ],
      };
    }
    const a = randInt(rng, 4, 9) * 10 + randInt(rng, 0, 5);
    const b = randInt(rng, 1, 3) * 10 + randInt(rng, (a % 10) + 1, 9);
    const ans = a - b;
    return {
      stem: `${a} - ${b} = ?`,
      answer: ans,
      distractors: [
        { value: ans + 10, mis: '个位不够减,忘了从十位退 1' },
        { value: ans >= 10 ? ans - 10 : ans + 2, mis: '十位多退了一次' },
        { value: (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + ((b % 10) - (a % 10)), mis: '个位用大数减小数,倒过来减了' },
      ],
      hints: [
        `个位 ${a % 10} 减 ${b % 10} 不够减,要从十位借 1 当 10。`,
        `个位:${(a % 10) + 10} - ${b % 10} = ${(a % 10) + 10 - (b % 10)};十位:${Math.floor(a / 10)} - 1 - ${Math.floor(b / 10)}。`,
        `${a} - ${b} = ${ans}。`,
      ],
    };
  }
  if (d === 3) {
    const a = randInt(rng, 20, 50);
    const b = randInt(rng, 10, 30);
    const c = randInt(rng, 5, Math.min(40, a + b - 1));
    const ans = a + b - c;
    return {
      stem: `${a} + ${b} - ${c} = ?`,
      answer: ans,
      distractors: [
        { value: a + b + c, mis: '最后一步把减号看成了加号' },
        { value: a - b + c, mis: '运算顺序弄混了' },
        { value: ans + 10, mis: '退位时忘了从十位减 1' },
      ],
      hints: [
        '没有括号的加减法,从左往右一步一步算。',
        `先算 ${a} + ${b} = ${a + b},再算 ${a + b} - ${c}。`,
        `${a + b} - ${c} = ${ans}。`,
      ],
    };
  }
  if (d === 4) {
    const [thing, q] = pick(rng, THINGS);
    const who = pick(rng, NAMES);
    const a = randInt(rng, 30, 70);
    const b = randInt(rng, 12, Math.min(29, a - 1));
    const ans = a - b;
    return {
      stem: `${who}有 ${a} ${thing},送给同学 ${b} ${q},还剩多少${q}?`,
      answer: ans,
      distractors: [
        { value: a + b, mis: '“送给同学”是变少了,应该用减法' },
        { value: ans + 10, mis: '减法退位时忘了从十位减 1' },
        { value: ans - 1, mis: '个位算错了' },
      ],
      hints: [
        '送出去以后,东西是变多还是变少?该用加法还是减法?',
        `变少了,用减法:${a} - ${b}。`,
        `${a} - ${b} = ${ans},还剩 ${ans} ${q}。`,
      ],
    };
  }
  const b = randInt(rng, 13, 38);
  const c = randInt(rng, b + 12, 95);
  const ans = c - b;
  return {
    stem: `(  ) + ${b} = ${c},括号里填几?`,
    answer: ans,
    distractors: [
      { value: c + b, mis: '求加数要用和减去另一个加数,不是相加' },
      { value: ans + 10, mis: '减法退位时忘了从十位减 1' },
      { value: ans - 10, mis: '十位多减了一个十' },
    ],
    hints: [
      '一个加数 = 和 - 另一个加数。',
      `用 ${c} - ${b} 来求括号里的数。`,
      `${c} - ${b} = ${ans},验算:${ans} + ${b} = ${c}。`,
    ],
  };
}

// ---------- 二年级:表内乘法(2-6 的乘法口诀) ----------
const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
function koujue(a, b) {
  const [x, y] = a <= b ? [a, b] : [b, a];
  const p = x * y;
  const pText = p < 10 ? `得${CN[p]}` : p === 10 ? '一十' : `${p >= 20 ? CN[Math.floor(p / 10)] : ''}十${p % 10 ? CN[p % 10] : ''}`;
  return `${CN[x]}${CN[y]}${pText}`;
}

function g2Times(rng, d) {
  const a = randInt(rng, 2, 6);
  const b = randInt(rng, 2, d <= 1 ? 5 : 6);
  const ans = a * b;
  const kj = koujue(a, b);
  if (d <= 2) {
    return {
      stem: `${a} × ${b} = ?`,
      answer: ans,
      distractors: [
        { value: a + b, mis: '把乘法当成了加法' },
        { value: ans + a, mis: '多加了一个' + a },
        { value: ans - Math.min(a, b), mis: '少算了一份' },
      ],
      hints: [`想一想 ${Math.min(a, b)} 和 ${Math.max(a, b)} 的乘法口诀。`, `口诀是:${kj}。`, `${a} × ${b} = ${ans}。`],
    };
  }
  if (d === 3) {
    const [thing, q] = pick(rng, THINGS);
    return {
      stem: `每个小朋友有 ${a} ${thing},${b} 个小朋友一共有多少${q}?`,
      answer: ans,
      distractors: [
        { value: a + b, mis: `“${b} 个 ${a}”要用乘法,不是加法` },
        { value: ans + a, mis: '多算了一个小朋友' },
        { value: ans - a, mis: '少算了一个小朋友' },
      ],
      hints: [`求 ${b} 个 ${a} 是多少,用什么方法最快?`, `用乘法:${a} × ${b},口诀是 ${kj}。`, `${a} × ${b} = ${ans},一共 ${ans} ${q}。`],
    };
  }
  if (d === 4) {
    const c = randInt(rng, 2, 9);
    const total = ans + c;
    return {
      stem: `${a} × ${b} + ${c} = ?`,
      answer: total,
      distractors: [
        { value: a * (b + c), mis: '先算乘法,再算加法,不能先加' },
        { value: ans, mis: '最后忘了加上 ' + c },
        { value: total + 1, mis: '加法算错了' },
      ],
      hints: ['有乘法又有加法时,先算乘法。', `先算 ${a} × ${b} = ${ans}(${kj}),再加 ${c}。`, `${ans} + ${c} = ${total}。`],
    };
  }
  return {
    stem: `${a} × (  ) = ${ans},括号里填几?`,
    answer: b,
    distractors: [
      { value: ans - a, mis: '应该想乘法口诀,不是用减法' },
      { value: b + 1, mis: '口诀记错了一句' },
      { value: Math.max(1, b - 1), mis: '口诀记错了一句' },
    ],
    hints: [`想一想:${a} 乘几等于 ${ans}?`, `从“${CN[a]}一得${CN[a]}”往下背,背到积是 ${ans} 的那句。`, `口诀是 ${kj},所以填 ${b}。`],
  };
}

// ---------- 二年级:长度单位(厘米和米) ----------
const LENGTH_ITEMS = [
  ['一支铅笔', 18, '厘米'],
  ['一块橡皮', 4, '厘米'],
  ['教室的门', 2, '米'],
  ['一张课桌', 60, '厘米'],
  ['一棵大树', 8, '米'],
  ['数学课本', 26, '厘米'],
  ['操场跑道一圈', 200, '米'],
];
function g2Length(rng, d) {
  if (d <= 2) {
    const [item, n, unit] = pick(rng, LENGTH_ITEMS);
    const other = unit === '米' ? '厘米' : '米';
    return {
      choiceOnly: true,
      stem: `${item}大约长 ${n} (  ),填哪个单位?`,
      answer: unit,
      distractors: [
        { value: other, mis: `想一想 ${n}${other} 有多长,和${item}比一比` },
        { value: '千克', mis: '千克是称重量的,不是量长度的' },
        { value: '元', mis: '元是钱的单位' },
      ],
      hints: ['1 厘米大约是一个指甲盖那么宽,1 米大约是张开双臂那么长。', `${item}比张开的双臂长还是短?`, `${item}大约长 ${n} ${unit}。`],
    };
  }
  if (d <= 4) {
    const m = randInt(rng, 1, d === 3 ? 3 : 9);
    const ans = m * 100;
    return {
      stem: `${m} 米 = (  ) 厘米`,
      answer: ans,
      distractors: [
        { value: m * 10, mis: '1 米 = 100 厘米,不是 10 厘米' },
        { value: m, mis: '换单位时数要变' },
        { value: m * 1000, mis: '1 米 = 100 厘米,不是 1000 厘米' },
      ],
      hints: ['记住:1 米 = 100 厘米。', `${m} 米就是 ${m} 个 100 厘米。`, `${m} × 100 = ${ans},所以是 ${ans} 厘米。`],
    };
  }
  const a = randInt(rng, 1, 3);
  const b = randInt(rng, 10, 90);
  const ans = a * 100 + b;
  return {
    stem: `${a} 米 ${b} 厘米 = (  ) 厘米`,
    answer: ans,
    distractors: [
      { value: a * 10 + b, mis: '1 米是 100 厘米,不是 10 厘米' },
      { value: a + b, mis: '要先把米换成厘米再相加' },
      { value: a * 100, mis: `还要加上 ${b} 厘米` },
    ],
    hints: ['先把米换成厘米,再加上后面的厘米。', `${a} 米 = ${a * 100} 厘米,再加 ${b} 厘米。`, `${a * 100} + ${b} = ${ans}。`],
  };
}

// ---------- 五年级:小数乘法 ----------
// 用整数计算后再按小数位数还原,避免浮点误差。
function dec(rng, intMin, intMax, places) {
  const p = 10 ** places;
  return randInt(rng, intMin * p, intMax * p) / p;
}

function g5DecMul(rng, d) {
  if (d <= 1) {
    const a = dec(rng, 1, 9, 1);
    const b = randInt(rng, 2, 9);
    const ans = (Math.round(a * 10) * b) / 10;
    return {
      stem: `${fmtNum(a)} × ${b} = ?`,
      answer: ans,
      distractors: [
        { value: ans * 10, mis: '积的小数点没点上' },
        { value: ans / 10, mis: '小数点多移了一位' },
        { value: Math.round((a + b) * 10) / 10, mis: '把乘法当成了加法' },
      ],
      hints: ['先按整数乘法算,再看因数一共有几位小数。', `${Math.round(a * 10)} × ${b} = ${Math.round(a * 10) * b},因数有 1 位小数。`, `所以积要点 1 位小数:${fmtNum(ans)}。`],
    };
  }
  const a = dec(rng, 1, d >= 4 ? 30 : 9, 1);
  const b = dec(rng, 1, 9, d >= 3 ? 2 : 1);
  const placesB = d >= 3 ? 2 : 1;
  const ia = Math.round(a * 10);
  const ib = Math.round(b * 10 ** placesB);
  const places = 1 + placesB;
  const ans = (ia * ib) / 10 ** places;
  return {
    stem: `${fmtNum(a)} × ${fmtNum(b)} = ?`,
    answer: Number(fmtNum(ans)),
    distractors: [
      { value: Number(fmtNum(ans * 10)), mis: `两个因数一共有 ${places} 位小数,积也要有 ${places} 位` },
      { value: Number(fmtNum(ans / 10)), mis: '小数点多移了一位' },
      { value: Number(fmtNum(ans + 1)), mis: '整数部分算错了' },
    ],
    hints: [
      '小数乘法:先按整数乘,再数一数两个因数一共有几位小数。',
      `${ia} × ${ib} = ${ia * ib},两个因数一共有 ${places} 位小数。`,
      `从积的右边数出 ${places} 位点上小数点:${fmtNum(ans)}。`,
    ],
  };
}

// ---------- 五年级:小数除法 ----------
function g5DecDiv(rng, d) {
  if (d <= 2) {
    const b = randInt(rng, 2, 9);
    const q = dec(rng, 1, d <= 1 ? 9 : 30, 1);
    const a = (Math.round(q * 10) * b) / 10;
    return {
      stem: `${fmtNum(a)} ÷ ${b} = ?`,
      answer: q,
      distractors: [
        { value: Math.round(q * 100) / 10, mis: '商的小数点要和被除数的小数点对齐' },
        { value: Math.round(q * 10) / 100, mis: '商的小数点点错了位置' },
        { value: Math.round((q + 1) * 10) / 10, mis: '试商时多商了一' },
      ],
      hints: ['除数是整数时,按整数除法计算,商的小数点和被除数的小数点对齐。', `先算 ${Math.round(a * 10)} ÷ ${b} = ${Math.round(q * 10)}。`, `再点上小数点:${fmtNum(q)}。验算:${fmtNum(q)} × ${b} = ${fmtNum(a)}。`],
    };
  }
  const bInt = randInt(rng, 2, 9);
  const b = bInt / 10;
  const q = randInt(rng, 2, d >= 4 ? 60 : 20);
  const a = Math.round(q * bInt) / 10;
  return {
    stem: `${fmtNum(a)} ÷ ${fmtNum(b)} = ?`,
    answer: q,
    distractors: [
      { value: q / 10, mis: '除数是小数时,被除数和除数要同时扩大相同的倍数' },
      { value: q * 10, mis: '只扩大了被除数,除数也要一起扩大' },
      { value: q + 1, mis: '试商时多商了一' },
    ],
    hints: [
      '除数是小数,先把除数变成整数:被除数和除数同时乘 10。',
      `${fmtNum(a)} ÷ ${fmtNum(b)} 变成 ${fmtNum(a * 10)} ÷ ${bInt}。`,
      `${fmtNum(a * 10)} ÷ ${bInt} = ${q}。`,
    ],
  };
}

// ---------- 五年级:简易方程 ----------
function g5Equation(rng, d) {
  const x = randInt(rng, 2, d >= 4 ? 40 : 15);
  if (d <= 1) {
    const a = randInt(rng, 5, 50);
    return {
      stem: `解方程:x + ${a} = ${x + a},x = ?`,
      answer: x,
      distractors: [
        { value: x + 2 * a, mis: '方程两边要同时减去 ' + a + ',不是加上' },
        { value: x + 1, mis: '减法算错了' },
        { value: a, mis: '求的是 x,不是已知的数' },
      ],
      hints: [`想办法让 x 单独留在等号一边:两边同时减去 ${a}。`, `x = ${x + a} - ${a}。`, `x = ${x},验算:${x} + ${a} = ${x + a}。`],
    };
  }
  if (d <= 3) {
    const a = randInt(rng, 2, 9);
    return {
      stem: `解方程:${a}x = ${a * x},x = ?`,
      answer: x,
      distractors: [
        { value: a * x - a, mis: `${a}x 表示 ${a} 乘 x,要两边同时除以 ${a}` },
        { value: a * a * x, mis: '应该除以 ' + a + ',不是乘' },
        { value: x + 1, mis: '除法算错了' },
      ],
      hints: [`${a}x 是 ${a} × x,两边同时除以 ${a}。`, `x = ${a * x} ÷ ${a}。`, `x = ${x},验算:${a} × ${x} = ${a * x}。`],
    };
  }
  const a = randInt(rng, 2, 6);
  const b = randInt(rng, 3, 30);
  const c = a * x + b;
  return {
    stem: `解方程:${a}x + ${b} = ${c},x = ?`,
    answer: x,
    distractors: [
      { value: Number(fmtNum((c + b) / a)), mis: `第一步应该两边同时减去 ${b}` },
      { value: c - b, mis: `求出 ${a}x 以后,还要再除以 ${a}` },
      { value: x + 1, mis: '计算有一步算错了' },
    ],
    hints: [`先把 ${a}x 看成一个整体:两边同时减去 ${b}。`, `${a}x = ${c} - ${b} = ${c - b},再两边同时除以 ${a}。`, `x = ${c - b} ÷ ${a} = ${x}。`],
  };
}

// ---------- 二年级:认识时间(看钟面) ----------
const pad = (n) => String(n).padStart(2, '0');
function g2Time(rng, d) {
  const h = randInt(rng, 1, 12);
  const m = d <= 1 ? 0 : d === 2 ? pick(rng, [0, 30]) : d === 3 ? pick(rng, [15, 30, 45]) : randInt(rng, 1, 11) * 5;
  const right = `${h}:${pad(m)}`;
  const swapped = m === 0 ? `${h === 12 ? 1 : h + 1}:00` : `${Math.min(12, Math.max(1, Math.round(m / 5)))}:${pad(h * 5 === 60 ? 0 : h * 5)}`;
  const nextHour = `${h === 12 ? 1 : h + 1}:${pad(m)}`;
  const minOff = `${h}:${pad((m + 30) % 60)}`;
  const cands = [
    { value: swapped, mis: '时针短、分针长,别把两根针看反了' },
    { value: nextHour, mis: '时针刚过某个数,就是几时多,不能看成下一个数' },
    { value: minOff, mis: '分针指着几,要乘 5 才是几分' },
    { value: `${h}:${pad((m + 5) % 60)}`, mis: '数一数分针走过了几个大格' },
    { value: `${h === 1 ? 12 : h - 1}:${pad(m)}`, mis: '时针刚走过几,就是几时多' },
  ];
  return {
    choiceOnly: true,
    figure: { type: 'clock', h, m },
    stem: '钟面上是几时几分?',
    answer: right,
    distractors: cands,
    hints: [
      '先看短短的时针,它刚走过几?再看长长的分针。',
      `时针刚走过 ${h},分针指着 ${m === 0 ? 12 : m / 5},${m === 0 ? '是整时' : `就是 ${m} 分(一大格 5 分)`}。`,
      `所以是 ${h} 时${m === 0 ? '整' : ` ${m} 分`},写作 ${right}。`,
    ],
  };
}

// ---------- 二年级:找规律 ----------
function g2Pattern(rng, d) {
  const start = randInt(rng, 1, 20);
  const step = d <= 2 ? pick(rng, [2, 5, 10]) : d === 3 ? randInt(rng, 3, 9) : randInt(rng, 3, 12);
  const dec = d >= 4 && rng() < 0.5;
  const n = 5;
  const seq = Array.from({ length: n }, (_, i) => (dec ? start + step * (n + 1) - step * i : start + step * i));
  const hole = d >= 3 ? randInt(rng, 1, n - 1) : n - 1;
  const ans = seq[hole];
  const shown = seq.map((v, i) => (i === hole ? '(  )' : v)).join(',');
  return {
    stem: `找规律填数:${shown}`,
    answer: ans,
    distractors: [
      { value: ans + step, mis: `相邻两个数每次相差 ${step},再数一数` },
      { value: ans - 1 > 0 ? ans - 1 : ans + 2, mis: '先算出相邻两个数相差几' },
      { value: ans + 1, mis: '先算出相邻两个数相差几' },
    ],
    hints: [`看看相邻的两个数,后一个比前一个${dec ? '少' : '多'}几?`, `每次都${dec ? '减少' : '增加'} ${step}。`, `所以括号里填 ${ans}。`],
  };
}

// ---------- 五年级:多边形的面积 ----------
function g5Area(rng, d) {
  const kind = d <= 1 ? 'para' : d === 2 ? 'tri' : d === 3 ? pick(rng, ['para', 'tri']) : 'trap';
  if (kind === 'para') {
    const a = randInt(rng, 4, 18);
    const h = randInt(rng, 3, 12);
    const ans = a * h;
    return {
      figure: { type: 'shape', kind, a: `${a} 厘米`, b: `${h} 厘米` },
      stem: `平行四边形的底是 ${a} 厘米,高是 ${h} 厘米,面积是多少平方厘米?`,
      answer: ans,
      distractors: [
        { value: ans / 2, mis: '平行四边形面积是底乘高,不用除以 2(除以 2 是三角形)' },
        { value: (a + h) * 2, mis: '这是在算周长,面积要用底乘高' },
        { value: a + h, mis: '面积是底乘高,不是相加' },
      ],
      hints: ['平行四边形可以剪拼成长方形,面积 = 底 × 高。', `${a} × ${h}`, `${a} × ${h} = ${ans} 平方厘米。`],
    };
  }
  if (kind === 'tri') {
    const a = randInt(rng, 2, 12) * 2;
    const h = randInt(rng, 3, 12);
    const ans = (a * h) / 2;
    return {
      figure: { type: 'shape', kind, a: `${a} 米`, b: `${h} 米` },
      stem: `三角形的底是 ${a} 米,高是 ${h} 米,面积是多少平方米?`,
      answer: ans,
      distractors: [
        { value: a * h, mis: '三角形面积 = 底 × 高 ÷ 2,别忘了除以 2' },
        { value: a + h, mis: '面积是底乘高再除以 2,不是相加' },
        { value: ans + h, mis: '再检查一下乘法和除法' },
      ],
      hints: ['两个完全一样的三角形能拼成一个平行四边形。', `面积 = 底 × 高 ÷ 2 = ${a} × ${h} ÷ 2`, `${a} × ${h} ÷ 2 = ${ans} 平方米。`],
    };
  }
  const a = randInt(rng, 3, 10);
  const b = a + randInt(rng, 2, 10);
  const h = randInt(rng, 1, 6) * 2;
  const ans = ((a + b) * h) / 2;
  return {
    figure: { type: 'shape', kind: 'trap', a: `${a}`, b: `${b}`, c: `${h}` },
    stem: `梯形的上底是 ${a} 分米,下底是 ${b} 分米,高是 ${h} 分米,面积是多少平方分米?`,
    answer: ans,
    distractors: [
      { value: (a + b) * h, mis: '梯形面积 =(上底 + 下底)× 高 ÷ 2,别忘了除以 2' },
      { value: a * b, mis: '要先把上底和下底相加,再乘高、除以 2' },
      { value: a + b + h, mis: '面积要用乘法,不是把三个数相加' },
    ],
    hints: ['两个完全一样的梯形能拼成一个平行四边形。', `面积 =(上底 + 下底)× 高 ÷ 2 =(${a} + ${b})× ${h} ÷ 2`, `(${a} + ${b})× ${h} ÷ 2 = ${ans} 平方分米。`],
  };
}

// ---------- 五年级:平均数 ----------
function g5Average(rng, d) {
  const n = d <= 2 ? 3 : d <= 4 ? 4 : 5;
  const avg = randInt(rng, 60, d >= 5 ? 82 : 95);
  const spread = d >= 5 ? 4 : 8;
  const vals = Array.from({ length: n }, () => avg);
  for (let i = 0; i < n - 1; i++) {
    const k = randInt(rng, -spread, spread);
    vals[i] += k;
    vals[n - 1] -= k;
  }
  const sum = vals.reduce((a, b) => a + b, 0);
  const who = pick(rng, ['小星', '红缨', '石磊', '苏叶']);
  if (d >= 5) {
    const known = vals.slice(0, n - 1);
    return {
      stem: `${who}前 ${n - 1} 次测验的成绩是 ${known.join('、')} 分,要使 ${n} 次的平均分达到 ${avg} 分,第 ${n} 次要考多少分?`,
      answer: vals[n - 1],
      distractors: [
        { value: avg, mis: '要先算出 5 次一共需要多少分,再减去已经考的分数' },
        { value: Math.round(known.reduce((a, b) => a + b, 0) / (n - 1)), mis: '这是前几次的平均分,不是第 5 次要考的分数' },
        { value: vals[n - 1] + 1, mis: '再检查一下减法' },
      ],
      hints: [`平均分 × 次数 = 总分。${n} 次一共要考多少分?`, `${avg} × ${n} = ${avg * n},再减去前 ${n - 1} 次的总分。`, `${avg * n} - ${known.reduce((a, b) => a + b, 0)} = ${vals[n - 1]} 分。`],
    };
  }
  return {
    stem: `${who} ${n} 次跳绳的成绩是 ${vals.join('、')} 下,平均每次跳多少下?`,
    answer: avg,
    distractors: [
      { value: sum, mis: '这是总数,还要除以次数' },
      { value: Math.max(...vals), mis: '平均数不是最大的那个数' },
      { value: Math.round(sum / (n + 1)), mis: `一共有 ${n} 次,要除以 ${n}` },
    ],
    hints: ['平均数 = 总数 ÷ 份数。', `先求总数:${vals.join(' + ')} = ${sum},再除以 ${n}。`, `${sum} ÷ ${n} = ${avg} 下。`],
  };
}

// ---------- 五年级:小数四则混合运算与简便计算 ----------
function g5Mixed(rng, d) {
  if (d <= 2) {
    const a = randInt(rng, 2, 9) / 10 + randInt(rng, 1, 9);
    const b = randInt(rng, 2, 9);
    const c = randInt(rng, 1, 9) / 10;
    const ans = Math.round((a * b + c) * 100) / 100;
    return {
      stem: `${fmtNum(a)} × ${b} + ${fmtNum(c)} = ?`,
      answer: Number(fmtNum(ans)),
      distractors: [
        { value: Number(fmtNum(a * (b + c))), mis: '先算乘法,再算加法' },
        { value: Number(fmtNum(a * b)), mis: `最后还要加上 ${fmtNum(c)}` },
        { value: Number(fmtNum(ans + 1)), mis: '再检查一下乘法' },
      ],
      hints: ['有乘法又有加法时,先算乘法。', `${fmtNum(a)} × ${b} = ${fmtNum(a * b)}`, `${fmtNum(a * b)} + ${fmtNum(c)} = ${fmtNum(ans)}。`],
    };
  }
  if (d <= 4) {
    const a = randInt(rng, 11, 49) / 10;
    const k = pick(rng, [[0.25, 4], [1.25, 8], [0.5, 2]]);
    const ans = Math.round(a * k[0] * k[1] * 100) / 100;
    return {
      stem: `用简便方法计算:${fmtNum(k[0])} × ${fmtNum(a)} × ${k[1]} = ?`,
      answer: Number(fmtNum(ans)),
      distractors: [
        { value: Number(fmtNum(ans * 10)), mis: '小数点位置再看看' },
        { value: Number(fmtNum(a + k[0] * k[1])), mis: `${fmtNum(k[0])} × ${k[1]} 先凑成 1,再乘 ${fmtNum(a)}` },
        { value: Number(fmtNum(ans + 0.1)), mis: '再算一遍' },
      ],
      hints: ['乘法交换律:可以先把能凑成整数的两个数相乘。', `${fmtNum(k[0])} × ${k[1]} = ${fmtNum(k[0] * k[1])}`, `${fmtNum(k[0] * k[1])} × ${fmtNum(a)} = ${fmtNum(ans)}。`],
    };
  }
  const a = randInt(rng, 12, 39) / 10;
  const b = randInt(rng, 11, 99) / 10;
  const c = 10 - b;
  const ans = Math.round(a * 10 * 100) / 100;
  return {
    stem: `用简便方法计算:${fmtNum(a)} × ${fmtNum(b)} + ${fmtNum(a)} × ${fmtNum(c)} = ?`,
    answer: Number(fmtNum(ans)),
    distractors: [
      { value: Number(fmtNum(a * 2)), mis: `${fmtNum(b)} + ${fmtNum(c)} 是 10,不是 2` },
      { value: Number(fmtNum(ans / 10)), mis: '小数点位置再看看' },
      { value: Number(fmtNum(ans + a)), mis: '用乘法分配律,先把两个因数相加' },
    ],
    hints: ['两个乘法都有相同的因数,可以用乘法分配律。', `${fmtNum(a)} ×(${fmtNum(b)} + ${fmtNum(c)})= ${fmtNum(a)} × 10`, `= ${fmtNum(ans)}。`],
  };
}

export const GENERATORS = {
  'g2.math.time': g2Time,
  'g2.math.pattern': g2Pattern,
  'g5.math.area': g5Area,
  'g5.math.average': g5Average,
  'g5.math.mixed': g5Mixed,
  'g2.math.addsub': g2AddSub,
  'g2.math.times': g2Times,
  'g2.math.length': g2Length,
  'g5.math.decmul': g5DecMul,
  'g5.math.decdiv': g5DecDiv,
  'g5.math.equation': g5Equation,
};

// 把生成结果整理成统一的题目对象。
// 低年级一律选择题;五年级 2 星及以上的计算题用数字键盘填空。
export function generateQuestion(kp, difficulty, seed, grade) {
  const gen = GENERATORS[kp];
  if (!gen) throw new Error(`没有这个知识点的出题器:${kp}`);
  const rng = makeRng(seed);
  const raw = gen(rng, difficulty);
  const id = `gen:${kp}:${difficulty}:${seed}`;
  const base = { id, kp, difficulty, stem: raw.stem, hints: raw.hints, generated: true, seed };
  if (raw.figure) base.figure = raw.figure;
  const useInput = grade >= 3 && difficulty >= 2 && !raw.choiceOnly && typeof raw.answer === 'number';
  if (useInput) {
    const mis = {};
    for (const dd of raw.distractors) mis[fmtNum(dd.value)] = dd.mis;
    return { ...base, type: 'input', answer: fmtNum(raw.answer), misByValue: mis };
  }
  const answerText = typeof raw.answer === 'number' ? fmtNum(raw.answer) : raw.answer;
  const seen = new Set([answerText]);
  const wrong = [];
  for (const dd of raw.distractors) {
    const t = typeof dd.value === 'number' ? fmtNum(dd.value) : dd.value;
    if (!seen.has(t) && !(typeof dd.value === 'number' && dd.value < 0)) {
      seen.add(t);
      wrong.push({ text: t, mis: dd.mis });
    }
  }
  wrong.splice(3);
  // 干扰项不足 3 个时补齐
  let k = 2;
  while (wrong.length < 3 && typeof raw.answer === 'number') {
    const t = fmtNum(raw.answer + k);
    if (!seen.has(t)) {
      seen.add(t);
      wrong.push({ text: t, mis: '再仔细算一算' });
    }
    k += 1;
  }
  const opts = shuffle(rng, [{ text: answerText, correct: true }, ...wrong]);
  const mis = {};
  opts.forEach((o, i) => {
    if (o.mis) mis[i] = o.mis;
  });
  return {
    ...base,
    type: 'choice',
    options: opts.map((o) => o.text),
    answer: opts.findIndex((o) => o.correct),
    mis,
  };
}
