// 其余年级的数学参数化出题器:一至五年级各学期核心计算与数量关系知识点。
// 每题带三级提示(方向、步骤、示范)和常见错因;与 mathgen.js 相同的输出约定。
import { randInt, pick, fmtNum } from '../util.js';

const pos = (...xs) => xs.filter((x) => (typeof x === 'number' ? x >= 0 : true));

function decStr(n, places = 10) {
  return fmtNum(Math.round(n * places) / places);
}

// ---------- 一年级上:10 以内加减法 ----------
function g1Add10(rng, d) {
  if (d <= 1) {
    const a = randInt(rng, 1, 5);
    const b = randInt(rng, 1, 10 - a);
    const ans = a + b;
    return { stem: `${a} + ${b} = ?`, answer: ans, distractors: [{ value: ans + 1, mis: '数多了一个' }, { value: ans - 1, mis: '数少了一个' }, { value: Math.abs(a - b), mis: '把加法当成减法了' }], hints: [`从 ${a} 开始,往后数 ${b} 个。`, `${a} 再添上 ${b},就是 ${ans}。`, `${a} + ${b} = ${ans}。`] };
  }
  if (d === 2) {
    const a = randInt(rng, 4, 10);
    const b = randInt(rng, 1, a - 1);
    const ans = a - b;
    return { stem: `${a} - ${b} = ?`, answer: ans, distractors: [{ value: a + b, mis: '把减法当成加法了' }, { value: Math.max(0, ans - 1), mis: '数少了一个' }, { value: ans + 1, mis: '数多了一个' }], hints: [`从 ${a} 开始,往前倒着数 ${b} 个。`, `从 ${a} 里拿走 ${b},还剩 ${ans}。`, `${a} - ${b} = ${ans}。`] };
  }
  if (d === 3) {
    const a = randInt(rng, 2, 8);
    const b = randInt(rng, 1, 10 - a);
    const c = a + b;
    return { stem: `(  ) + ${b} = ${c},括号里填几?`, answer: a, distractors: [{ value: c, mis: '把和当成括号里的数了' }, { value: c + b, mis: '用加法算了,应该用和减另一个加数' }, { value: Math.max(0, c - b - 1), mis: '差算错了一个' }], hints: ['想:几和几合起来是括号外的数?', `用和减去另一个加数:${c} - ${b}。`, `${c} - ${b} = ${a},所以括号里填 ${a}。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 2, 6);
    const b = randInt(rng, 1, 10 - a);
    return { stem: `树上有 ${a} 只小鸟,又飞来 ${b} 只,现在一共有几只?`, answer: a + b, distractors: [{ value: Math.abs(a - b), mis: '“又飞来”是变多了,要用加法' }, { value: a + b + 1, mis: '数多了一只' }, { value: Math.max(0, a + b - 1), mis: '数少了一只' }], hints: ['“又飞来”是变多还是变少?用什么方法?', `原来的 ${a} 只加上飞来的 ${b} 只。`, `${a} + ${b} = ${a + b}(只)。`] };
  }
  const a = randInt(rng, 2, 7);
  const b = randInt(rng, 1, 9 - a);
  const c = randInt(rng, 1, Math.min(9, a + b));
  const ans = a + b - c;
  return { stem: `${a} + ${b} - ${c} = ?`, answer: ans, distractors: [{ value: Math.abs(a - b - c), mis: '运算顺序错了,要从左往右算' }, { value: ans + 1, mis: '最后一步数错了' }, { value: Math.max(0, ans - 1), mis: '最后一步少算了 1' }], hints: ['没有括号,从左往右算。', `先算 ${a} + ${b} = ${a + b},再减 ${c}。`, `${a + b} - ${c} = ${ans}。`] };
}

// ---------- 一年级上:20 以内进位加法 ----------
function g1Add20(rng, d) {
  if (d <= 2) {
    const a = randInt(rng, 5, 9);
    const b = d <= 1 ? randInt(rng, 2, 9) : randInt(rng, 9, 9);
    const aa = d <= 1 ? a : randInt(rng, 2, 9);
    const bb = d <= 1 ? b : 9;
    const x = Math.max(aa, bb);
    const y = Math.min(aa, bb);
    if (x + y <= 10) return g1Add20(rng, 1);
    const need = 10 - x;
    const rest = y - need;
    const ans = x + y;
    return { stem: `${aa} + ${bb} = ?`, answer: ans, distractors: [{ value: ans + 10, mis: '凑十以后忘记加上剩下的数' }, { value: ans - 10 > 0 ? ans - 10 : ans + 1, mis: '只算了凑十的部分,丢掉了个位' }, { value: ans - 1, mis: '个位算错了一点' }], hints: ['凑十法:看大数,拆小数,凑成十。', `把 ${y} 分成 ${need} 和 ${rest}:${x} + ${need} = 10,再加 ${rest}。`, `${x} + ${y} = 10 + ${rest} = ${ans}。`] };
  }
  if (d === 3) {
    const a = randInt(rng, 3, 8);
    const b = randInt(rng, 2, 9);
    const c = randInt(rng, 1, Math.max(1, 19 - a - b));
    if (a + b <= 10) return g1Add20(rng, 1);
    return { stem: `${a} + ${b} + ${c} = ?`, answer: a + b + c, distractors: [{ value: a + b + c + 1, mis: '最后一步多加了一个' }, { value: Math.max(0, a + b - c), mis: '把加号看成减号了' }, { value: Math.abs(a + b - c + 2), mis: '运算顺序错了' }], hints: ['三个数相加,可以先把能凑十的两个数相加。', `先算 ${a} + ${b} = ${a + b},再加 ${c}。`, `${a + b} + ${c} = ${a + b + c}。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 6, 9);
    const b = randInt(rng, 10 - a + 1, 9);
    return { stem: `小星有 ${a} 张星星贴纸,妈妈又给他 ${b} 张,现在一共有多少张?`, answer: a + b, distractors: [{ value: b - a, mis: '“又给”是变多了,应该用加法' }, { value: a + b + 1, mis: '算多了一张' }, { value: a + b - 10, mis: '凑十后忘了加上剩下的数' }], hints: ['“又给他”是变多,用加法,满十要向十位进 1。', `把 ${b} 分成 ${10 - a} 和 ${b - (10 - a)},先凑成 10。`, `${a} + ${b} = ${a + b}(张)。`] };
  }
  const a = randInt(rng, 6, 9);
  const b = randInt(rng, 10 - a + 1, 9);
  const c = a + b;
  return { stem: `${a} + (  ) = ${c},括号里填几?`, answer: b, distractors: [{ value: c, mis: '把和当成括号里的数了' }, { value: Math.max(0, c - a - 1), mis: '想加算减时少算了 1' }, { value: c + a, mis: '用加法算了,应该用和减已知加数' }], hints: ['想:几加几等于和?用和减去已知的加数。', `用 ${c} - ${a},可以想 ${a} 凑十需要几。`, `${c} - ${a} = ${b},括号里填 ${b}。`] };
}

// ---------- 一年级下:20 以内退位减法 ----------
function g1bSub20(rng, d) {
  if (d <= 2) {
    const a = randInt(rng, 11, 18);
    const lo = (a % 10) + 1;
    const b = randInt(rng, Math.max(2, lo), 9);
    const ans = a - b;
    const ones = a % 10;
    return { stem: `${a} - ${b} = ?`, answer: ans, distractors: [{ value: a + b, mis: '把减法当成加法了' }, { value: ans + 10 > 20 ? ans - 1 : ans + 10, mis: '个位不够减,忘了从十位退 1' }, { value: ones + b, mis: '用个位上的数加除数了,应该用 10 去减' }], hints: ['个位不够减,用破十法:把十几分成 10 和几。', `${a} 分成 10 和 ${ones},先算 10 - ${b} = ${10 - b},再加 ${ones}。`, `${10 - b} + ${ones} = ${ans}。`] };
  }
  if (d === 3) {
    const a = randInt(rng, 12, 18);
    const b = randInt(rng, 2, Math.max(2, a % 10));
    const c = randInt(rng, 1, Math.max(1, a - b - 1));
    if (a % 10 >= b) return g1bSub20(rng, 1);
    return { stem: `${a} - ${b} - ${c} = ?`, answer: a - b - c, distractors: [{ value: Math.max(0, a - b + c), mis: '第二步把减号看成加号了' }, { value: a - b - c + 1, mis: '最后一步多算了 1' }, { value: Math.max(0, a - b - c - 1), mis: '最后一步少算了 1' }], hints: ['连减算式,从左往右一步一步算。', `先算 ${a} - ${b} = ${a - b},再减 ${c}。`, `${a - b} - ${c} = ${a - b - c}。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 12, 18);
    const b = randInt(rng, (a % 10) + 1, 9);
    return { stem: `盘子里有 ${a} 个草莓,小星吃了 ${b} 个,还剩多少个?`, answer: a - b, distractors: [{ value: a + b, mis: '“吃了”是变少了,要用减法' }, { value: a % 10 + b, mis: '个位不够减,应该用 10 去减' }, { value: a - b + 10, mis: '退位时多加了 10' }], hints: ['“吃了”是变少,用减法;个位不够减要向十位借 1。', `${a} 分成 10 和 ${a % 10},10 - ${b} = ${10 - b}。`, `${10 - b} + ${a % 10} = ${a - b}(个)。`] };
  }
  const a = randInt(rng, 13, 18);
  const b = randInt(rng, 3, Math.min(9, a - 2));
  return { stem: `${a} - (  ) = ${a - b},括号里填几?`, answer: b, distractors: [{ value: a - b, mis: '把差当成要减的数了' }, { value: a + b, mis: '求减数应该用被减数减差' }, { value: Math.max(0, a - b - 1), mis: '计算差时少算了 1' }], hints: ['减数 = 被减数 - 差。', `用 ${a} 减去差 ${a - b}。`, `${a} - ${a - b} = ${b},括号里填 ${b}。`] };
}

// ---------- 一年级下:100 以内加减法(整十与不进位不退位) ----------
function g1bAdd100(rng, d) {
  if (d === 1) {
    const a = randInt(rng, 1, 5);
    const b = randInt(rng, 1, 9 - a);
    return { stem: `${a * 10} + ${b * 10} = ?`, answer: (a + b) * 10, distractors: [{ value: a + b, mis: '整十数相加,十位相加后要记得补 0' }, { value: Math.abs(a - b) * 10, mis: '把加法当成减法了' }, { value: (a + b) * 10 + 10, mis: '十位多加了 1' }], hints: ['整十数相加,先算几个十加几个十。', `${a} 个十加 ${b} 个十是 ${a + b} 个十。`, `${a + b} 个十就是 ${(a + b) * 10}。`] };
  }
  if (d === 2) {
    const a = randInt(rng, 12, 48);
    const b = randInt(rng, 1, 5) * 10;
    if ((a % 10) + (b % 10) > 9) return g1bAdd100(rng, 2);
    return { stem: `${a} + ${b} = ?`, answer: a + b, distractors: [{ value: a + b + 10, mis: '十位多加了 1' }, { value: a + b - 10, mis: '十位少加了 1' }, { value: Math.abs(a - b), mis: '把加法当成减法了' }], hints: ['两位数加整十数,个位不变,只把十位相加。', `${a} 的个位是 ${a % 10},十位 ${Math.floor(a / 10)} 加 ${b / 10} 个十。`, `${a} + ${b} = ${a + b}。`] };
  }
  if (d === 3) {
    const a = randInt(rng, 45, 89);
    const b = randInt(rng, 2, 5) * 10;
    if (b > a || (a % 10) < 0) return g1bAdd100(rng, 3);
    return { stem: `${a} - ${b} = ?`, answer: a - b, distractors: [{ value: a - b + 10, mis: '十位多减了 1' }, { value: a - b - 10 > 0 ? a - b - 10 : a - b + 1, mis: '十位少减了 1' }, { value: a + b, mis: '把减法当成加法了' }], hints: ['两位数减整十数,个位不变,只把十位相减。', `${a} 的个位是 ${a % 10},十位 ${Math.floor(a / 10)} 减 ${b / 10} 个十。`, `${a} - ${b} = ${a - b}。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 20, 45);
    const b = randInt(rng, 11, 50 - a);
    return { stem: `图书角有 ${a} 本故事书,又买来 ${b} 本,现在一共有多少本?`, answer: a + b, distractors: [{ value: Math.abs(a - b), mis: '“又买来”是变多了,要用加法' }, { value: a + b + 10, mis: '十位多加了 1' }, { value: a + b - 10, mis: '十位少加了 1' }], hints: ['“又买来”是加法;相同数位要对齐。', `个位:${a % 10} + ${b % 10} = ${a % 10 + (b % 10)};十位:${Math.floor(a / 10)} + ${Math.floor(b / 10)}。`, `${a} + ${b} = ${a + b}(本)。`] };
  }
  const a = randInt(rng, 11, 44);
  const b = randInt(rng, 11, 44);
  if ((a % 10) + (b % 10) > 9 || a + b > 99) return g1bAdd100(rng, 4);
  return { stem: `${a} + ${b} = ?`, answer: a + b, distractors: [{ value: a + b + 10, mis: '十位多进/加了 1' }, { value: a + b - 10, mis: '十位少算了 1' }, { value: Math.abs(a - b), mis: '把加法当成减法了' }], hints: ['相同数位对齐,从个位加起,个位不满十不进位。', `个位:${a % 10} + ${b % 10} = ${a % 10 + (b % 10)};十位:${Math.floor(a / 10)} + ${Math.floor(b / 10)} = ${Math.floor(a / 10) + Math.floor(b / 10)}。`, `${a} + ${b} = ${a + b}。`] };
}

// ---------- 二年级下:有余数的除法 ----------
function g2bDivRem(rng, d) {
  const b = d <= 2 ? randInt(rng, 3, 6) : randInt(rng, 5, 9);
  const q = d <= 1 ? randInt(rng, 2, 5) : randInt(rng, 3, 8);
  const r = randInt(rng, 1, b - 1);
  const a = b * q + r;
  if (d === 1) {
    const hints = [`想:${b} 乘几最接近 ${a},而且不超过 ${a}。`, `${b} × ${q} = ${b * q},还多出 ${r},不够再分一份。`, `${a} ÷ ${b} = ${q}……${r}。`];
    return { stem: `${a} ÷ ${b} = (  )……${r}`, answer: q, distractors: [{ value: q + 1, mis: '商大了,商乘除数超过了被除数' }, { value: q - 1 > 0 ? q - 1 : q + 2, mis: '商小了,余数比除数还大' }, { value: r, mis: '把余数当成商了' }], hints };
  }
  if (d === 2) {
    const hints = ['先想乘法口诀,找到商;余数 = 被除数 - 商 × 除数。', `${b} × ${q} = ${b * q},${a} - ${b * q} = ${r}。`, `所以余数是 ${r},余数要比除数 ${b} 小。`];
    return { stem: `${a} ÷ ${b} = ${q}……(  )`, answer: r, distractors: [{ value: q, mis: '把商当成余数了' }, { value: r + 1, mis: '余数算多了一个' }, { value: b, mis: '余数必须比除数小,不能等于除数' }], hints };
  }
  if (d === 3) {
    return { stem: `${a} ÷ ${b} = (  )……${r}`, answer: q, distractors: [{ value: q + 1, mis: '商大了,余数会不够减' }, { value: r, mis: '把余数当成商了' }, { value: q - 1 > 0 ? q - 1 : q + 2, mis: '商小了,余数比除数大' }], hints: [`想:${b} 乘几最接近 ${a},并且不超过 ${a}。`, `${b} × ${q} = ${b * q},${a} - ${b * q} = ${r}。`, `商是 ${q},余数是 ${r}。`] };
  }
  if (d === 4) {
    return { stem: `有 ${a} 个桃子,每 ${b} 个装一盘,最多能装满几盘?还剩几个?`, answer: q, distractors: [{ value: q + 1, mis: '剩下的不够装一盘,不能再商 1' }, { value: r, mis: '题目问的是装满几盘,不是还剩几个' }, { value: a - b * q, mis: '把余数当成盘数了' }], hints: ['求“最多装满几盘”,就是求商,余下的不够一盘不算。', `${a} 里面最多有 ${q} 个 ${b}:${b} × ${q} = ${b * q}。`, `最多装满 ${q} 盘,还剩 ${r} 个。`] };
  }
  const divisor = randInt(rng, 4, 9);
  return { stem: `在 □ ÷ ${divisor} = ${randInt(rng, 2, 6)}……△ 中,余数 △ 最大是几?`, answer: divisor - 1, distractors: [{ value: divisor, mis: '余数一定要比除数小,不能等于除数' }, { value: divisor + 1, mis: '余数不能比除数大' }, { value: Math.max(0, divisor - 2), mis: '余数最大可以比除数小 1' }], hints: ['余数必须比除数小。', `除数是 ${divisor},余数最大只能是 ${divisor} - 1。`, `余数最大是 ${divisor - 1}。`] };
}

// ---------- 二年级下:三位数加减法 ----------
function g2bAddSub1000(rng, d) {
  if (d === 1) {
    const a = randInt(rng, 2, 6) * 100 + randInt(rng, 1, 4) * 10;
    const b = randInt(rng, 1, 3) * 100 + randInt(rng, 1, 5) * 10;
    return { stem: `${a} + ${b} = ?`, answer: a + b, distractors: [{ value: a + b + 100, mis: '百位多加了 1' }, { value: a + b - 100, mis: '百位少算了 1' }, { value: Math.abs(a - b), mis: '把加法当成减法了' }], hints: ['整百整十数相加,相同数位对齐。', `百位:${Math.floor(a / 100)} + ${Math.floor(b / 100)};十位:${(a / 10) % 10} + ${(b / 10) % 10};个位都是 0。`, `${a} + ${b} = ${a + b}。`] };
  }
  if (d === 2) {
    const a = randInt(rng, 120, 680);
    const b = randInt(rng, 110, 300);
    if (a + b >= 1000 || (a % 100) + (b % 100) >= 100) return g2bAddSub1000(rng, 2);
    return { stem: `${a} + ${b} = ?`, answer: a + b, distractors: [{ value: a + b + 10, mis: '十位多进了 1' }, { value: a + b - 100, mis: '百位少算了 1' }, { value: Math.abs(a - b), mis: '把加法当成减法了' }], hints: ['相同数位对齐,从个位加起,哪一位满十就向前一位进 1。', `个位:${a % 10} + ${b % 10};十位:${Math.floor(a / 10) % 10} + ${Math.floor(b / 10) % 10};百位:${Math.floor(a / 100)} + ${Math.floor(b / 100)}。`, `${a} + ${b} = ${a + b}。`] };
  }
  if (d === 3) {
    const a = randInt(rng, 420, 890);
    const b = randInt(rng, 130, 380);
    if (a - b < 50) return g2bAddSub1000(rng, 3);
    return { stem: `${a} - ${b} = ?`, answer: a - b, distractors: [{ value: a - b + 100, mis: '退位后十位/百位多加了 1' }, { value: a - b - 100 > 0 ? a - b - 100 : a - b + 10, mis: '百位少算了 1' }, { value: a + b, mis: '把减法当成加法了' }], hints: ['相同数位对齐,从个位减起,哪一位不够减就从前一位退 1 当 10。', `个位:${a % 10} 减 ${b % 10};十位:${Math.floor(a / 10) % 10} 减 ${Math.floor(b / 10) % 10};百位:${Math.floor(a / 100)} 减 ${Math.floor(b / 100)}。`, `${a} - ${b} = ${a - b}。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 320, 780);
    const b = randInt(rng, 120, 180);
    return { stem: `图书馆上午借出 ${b} 本书,下午借出 ${a - b} 本,一共借出多少本?`, answer: a, distractors: [{ value: Math.abs(a - 2 * b), mis: '求一共借出多少,应该用加法' }, { value: a + 100, mis: '百位多加了 1' }, { value: a - 100, mis: '百位少算了 1' }], hints: ['“一共借出”求的是两部分的和,用加法。', `${b} + ${a - b},个位、十位分别相加。`, `${b} + ${a - b} = ${a}(本)。`] };
  }
  const b = randInt(rng, 130, 490);
  const c = b + randInt(rng, 120, 480);
  if (c >= 1000) return g2bAddSub1000(rng, 5);
  return { stem: `(  ) + ${b} = ${c},括号里填几?`, answer: c - b, distractors: [{ value: c + b, mis: '求加数要用和减去另一个加数' }, { value: c - b + 100, mis: '退位时多加了 100' }, { value: c - b - 10, mis: '十位算错了' }], hints: ['一个加数 = 和 - 另一个加数。', `用 ${c} 减去 ${b}。`, `${c} - ${b} = ${c - b}。`] };
}

// ---------- 三年级上:两、三位数乘一位数 ----------
function g3Mul1(rng, d) {
  if (d === 1) {
    const a = randInt(rng, 2, 8) * (d === 1 && rng() < 0.5 ? 10 : 100);
    const b = randInt(rng, 2, 6);
    return { stem: `${a} × ${b} = ?`, answer: a * b, distractors: [{ value: a * b + 10, mis: '末尾的 0 少了一个或多加了一个' }, { value: a + b, mis: '把乘法当成了加法' }, { value: a * b + a, mis: '多乘了一份' }], hints: ['整十、整百数乘一位数,先算前面的数相乘,再在末尾添 0。', `${a} 末尾有 ${String(a).length - 1} 个 0,先算 ${a / 10 ** (String(a).length - 1)} × ${b}。`, `${a} × ${b} = ${a * b}。`] };
  }
  const a = d <= 2 ? randInt(rng, 11, 34) : d === 3 ? randInt(rng, 21, 49) : randInt(rng, 112, 389);
  const b = randInt(rng, 2, d >= 4 ? 7 : 5);
  const t = Math.floor(a / 10) * 10;
  const o = a % 10;
  const ans = a * b;
  return { stem: d === 5 ? `每箱有 ${a} 瓶牛奶,${b} 箱一共有多少瓶?` : `${a} × ${b} = ?`, answer: ans, distractors: [{ value: t * b + o, mis: '个位乘完忘了加进位,或漏乘了个位' }, { value: ans + 10, mis: '十位/百位算错了' }, { value: ans - b, mis: '少算了一份' }], hints: ['把多位数拆成整十(整百)数和个位数,分别乘一位数,再把积相加。', `${a} = ${t} + ${o};${t} × ${b} = ${t * b},${o} × ${b} = ${o * b}。`, `${t * b} + ${o * b} = ${ans}${d === 5 ? '(瓶)' : ''}。`] };
}

// ---------- 三年级上:两、三位数除以一位数 ----------
function g3Div1(rng, d) {
  if (d === 1) {
    const q = randInt(rng, 2, 9) * (rng() < 0.5 ? 10 : 100);
    const b = randInt(rng, 2, 4);
    const a = q * b;
    return { stem: `${a} ÷ ${b} = ?`, answer: q, distractors: [{ value: q / 10, mis: '末尾的 0 少了一个' }, { value: q * 10, mis: '末尾多添了一个 0' }, { value: q + b, mis: '除法算错了' }], hints: ['整十、整百数除以一位数,先算前面的数相除,再在末尾添 0。', `${a} 末尾有 ${String(q).length - 1} 个 0,先算 ${a / 10 ** (String(q).length - 1)} ÷ ${b}。`, `${a} ÷ ${b} = ${q}。`] };
  }
  if (d <= 3) {
    const b = randInt(rng, 2, 6);
    const q = randInt(rng, 11, d === 2 ? 22 : 49);
    const rem = d === 3 ? randInt(rng, 1, b - 1) : 0;
    const a = b * q + rem;
    return { stem: rem ? `${a} ÷ ${b} = (  )……${rem}` : `${a} ÷ ${b} = ?`, answer: q, distractors: [{ value: q + 1, mis: '商大了,商乘除数超过了被除数' }, { value: q - 1 > 0 ? q - 1 : q + 2, mis: '商小了,余数比除数大' }, { value: b * q, mis: '把被除数当成商了' }], hints: ['从被除数的高位除起,除到哪一位,商就写在那一位上面;余数要比除数小。', `先看前一位或前两位,想 ${b} 乘几最接近被除数。`, `${a} ÷ ${b} = ${q}${rem ? `……${rem}` : ''}。`] };
  }
  const b = randInt(rng, 2, 6);
  const q = randInt(rng, 112, d === 4 ? 189 : 248);
  const a = q * b;
  return { stem: d === 5 ? `学校把 ${a} 本练习本平均分给 ${b} 个班,每个班分到多少本?` : `${a} ÷ ${b} = ?`, answer: q, distractors: [{ value: q + 10, mis: '商的十位多商了 1' }, { value: q - 10, mis: '商的十位少商了 1' }, { value: q + 1, mis: '个位多商了 1' }], hints: ['三位数除以一位数,从百位除起,每一步余下的数都要和下一位合起来继续除。', `百位 ${Math.floor(a / 100)} 除以 ${b} 余 ${Math.floor(a / 100) % b},再除十位、个位。`, `${a} ÷ ${b} = ${q}${d === 5 ? '(本)' : ''}。`] };
}

// ---------- 三年级下:两位数乘两位数 ----------
function g3bMul2(rng, d) {
  if (d === 1) {
    const a = randInt(rng, 2, 6) * 10;
    const b = randInt(rng, 2, 4) * 10;
    return { stem: `${a} × ${b} = ?`, answer: a * b, distractors: [{ value: a * b + 100, mis: '末尾 0 的个数不对' }, { value: a * b / 10, mis: '少添了一个 0' }, { value: a + b, mis: '把乘法当成加法了' }], hints: ['整十数乘整十数,先算前面的数相乘,再在末尾添两个 0。', `${a / 10} × ${b / 10} = ${(a / 10) * (b / 10)}。`, `再添两个 0,得 ${a * b}。`] };
  }
  const a = randInt(rng, 12, d === 2 ? 24 : 68);
  const b = randInt(rng, d === 2 ? 11 : 23, d === 2 ? 19 : 59);
  if (d === 2 && (a > 19 || (b % 10) > 3)) return g3bMul2(rng, d);
  const ans = a * b;
  const tens = (b - (b % 10)) * a;
  const ones = (b % 10) * a;
  return { stem: d === 5 ? `学校礼堂每排有 ${a} 个座位,一共有 ${b} 排,能坐多少人?` : `${a} × ${b} = ?`, answer: ans, distractors: [{ value: a * (b % 10) + a * Math.floor(b / 10), mis: '第二部分积的末尾 0 忘记添了' }, { value: ans + 10, mis: '两次乘积相加时进位错了' }, { value: ans - a, mis: '少算了一排' }], hints: ['把第二个因数拆成整十数和个位数,分别与第一个因数相乘,再把积相加。', `${a} × ${b - (b % 10)} = ${tens},${a} × ${b % 10} = ${ones}。`, `${tens} + ${ones} = ${ans}${d === 5 ? '(人)' : ''}。`] };
}

// ---------- 三年级下:一位小数加减法 ----------
function g3bDecAdd(rng, d) {
  const ia = randInt(rng, 12, 89);
  const ib = randInt(rng, 11, 69);
  if (d === 1 || d === 2) {
    const a = ia / 10;
    const b = ib / 10;
    if (d === 1) {
      if (ia + ib > 99) return g3bDecAdd(rng, 1);
      return { stem: `${fmtNum(a)} + ${fmtNum(b)} = ?`, answer: (ia + ib) / 10, distractors: [{ value: (ia + ib + 10) / 10, mis: '小数点对齐时十位多加了 1' }, { value: Math.round((a + b) * 10) / 100, mis: '小数点位置点错了' }, { value: Math.round(Math.abs(ia - ib)) / 10, mis: '把加法当成减法了' }], hints: ['小数加法,先把小数点对齐(相同数位对齐),再按整数加法算。', `${fmtNum(a)} 是 ${ia} 个 0.1,${fmtNum(b)} 是 ${ib} 个 0.1,合起来 ${ia + ib} 个 0.1。`, `${fmtNum(a)} + ${fmtNum(b)} = ${fmtNum((ia + ib) / 10)}。`] };
    }
    if (ia <= ib) return g3bDecAdd(rng, 2);
    return { stem: `${fmtNum(ia / 10)} - ${fmtNum(ib / 10)} = ?`, answer: (ia - ib) / 10, distractors: [{ value: (ia - ib + 10) / 10, mis: '退位时多加了 1' }, { value: Math.round((ia / 10 + ib / 10) * 10) / 10, mis: '把减法当成加法了' }, { value: Math.round((ia - ib) / 100 * 10) / 10, mis: '小数点位置点错了' }], hints: ['小数减法,先把小数点对齐,再按整数减法算。', `${ia} 个 0.1 减去 ${ib} 个 0.1,剩 ${ia - ib} 个 0.1。`, `${fmtNum(ia / 10)} - ${fmtNum(ib / 10)} = ${fmtNum((ia - ib) / 10)}。`] };
  }
  if (d === 3) {
    const a = ia / 10;
    const diff = ib / 10;
    return { stem: `${fmtNum(a)} - (  ) = ${fmtNum((ia - ib) / 10)}`, answer: diff, distractors: [{ value: fmtNum(a + diff), mis: '求减数应该用被减数减差' }, { value: fmtNum((ia - ib) / 10 + 1), mis: '差值算错了' }, { value: fmtNum((ia + ib) / 10), mis: '把减法和加法混在一起了' }], hints: ['减数 = 被减数 - 差。', `用 ${fmtNum(a)} 减去差 ${fmtNum((ia - ib) / 10)}。`, `${fmtNum(ia / 10)} - ${fmtNum((ia - ib) / 10)} = ${fmtNum(diff)}。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 25, 89) / 10;
    const b = randInt(rng, 15, 60) / 10;
    return { stem: `一支钢笔 ${fmtNum(a)} 元,一本笔记本 ${fmtNum(b)} 元,买一支钢笔和一本笔记本一共多少元?`, answer: (Math.round(a * 10) + Math.round(b * 10)) / 10, distractors: [{ value: Math.round(Math.abs(a - b) * 10) / 10, mis: '“一共”要用加法' }, { value: fmtNum((Math.round(a * 10) + Math.round(b * 10)) / 100), mis: '小数点位置点错了' }, { value: fmtNum((Math.round(a * 10) + Math.round(b * 10)) / 10 + 0.1), mis: '十分位多加了 1' }], hints: ['求一共多少元,用加法;先把小数点对齐。', `${fmtNum(a)} 元是 ${Math.round(a * 10)} 角,${fmtNum(b)} 元是 ${Math.round(b * 10)} 角。`, `合起来 ${Math.round((a + b) * 10)} 角,就是 ${fmtNum((Math.round(a * 10) + Math.round(b * 10)) / 10)} 元。`] };
  }
  const a = randInt(rng, 32, 85);
  const b = randInt(rng, 12, 40);
  const c = randInt(rng, 8, 25);
  return { stem: `${fmtNum(a / 10)} + ${fmtNum(b / 10)} - ${fmtNum(c / 10)} = ?`, answer: (a + b - c) / 10, distractors: [{ value: (a + b - c + 10) / 10, mis: '最后一步退位错了' }, { value: (a + b + c) / 10, mis: '把减号看成加号了' }, { value: (a - b + c) / 10 > 0 ? (a - b + c) / 10 : (a + b - c + 5) / 10, mis: '运算顺序弄错了' }], hints: ['没有括号的小数加减,从左往右算,小数点对齐。', `先算 ${fmtNum(a / 10)} + ${fmtNum(b / 10)} = ${fmtNum((a + b) / 10)}。`, `${fmtNum((a + b) / 10)} - ${fmtNum(c / 10)} = ${fmtNum((a + b - c) / 10)}。`] };
}

// ---------- 四年级上:三位数乘两位数 ----------
function g4Mul2(rng, d) {
  if (d === 1) {
    const a = randInt(rng, 2, 6) * 100;
    const b = randInt(rng, 2, 4) * 10;
    return { stem: `${a} × ${b} = ?`, answer: a * b, distractors: [{ value: a * (b / 10), mis: '末尾的 0 少添了一个' }, { value: a * b + 100, mis: '末尾 0 的个数不对' }, { value: a + b, mis: '把乘法当成加法了' }], hints: ['整百数乘整十数,先算前面的数相乘,再在末尾添 0。', `${a / 100} × ${b / 10} = ${(a / 100) * (b / 10)},两个因数末尾一共有 ${String(a).length + String(b).length - 2} 个 0。`, `${a} × ${b} = ${a * b}。`] };
  }
  const a = randInt(rng, 102, d === 2 ? 389 : 689);
  const b = d === 2 ? randInt(rng, 2, 6) * 10 : randInt(rng, 12, 49);
  const ans = a * b;
  if (d === 2) {
    const ansTen = a * (b / 10);
    return { stem: `${a} × ${b} = ?`, answer: ans, distractors: [{ value: ansTen, mis: '三位数乘整十数,末尾要添 1 个 0' }, { value: ans + 100, mis: '百位多算了 1' }, { value: ans - 100, mis: '百位少算了 1' }], hints: ['先按三位数乘一位数算,再在积的末尾添 1 个 0。', `${a} × ${b / 10} = ${ansTen}。`, `添上 0,得 ${ans}。`] };
  }
  const bt = b - (b % 10);
  const bo = b % 10;
  return { stem: d === 5 ? `一台电视机 ${a} 元,学校买了 ${b} 台,一共要花多少元?` : `${a} × ${b} = ?`, answer: ans, distractors: [{ value: a * bt + a * bo, mis: '第二部分积的末尾 0 忘记添了' }, { value: ans + 100, mis: '两次乘积相加时百位进错了' }, { value: ans - a, mis: '少算了一份' }], hints: ['把两位数拆成整十数和个位数,分别乘三位数,再相加。', `${a} × ${bt} = ${a * bt},${a} × ${bo} = ${a * bo}。`, `${a * bt} + ${a * bo} = ${ans}${d === 5 ? '(元)' : ''}。`] };
}

// ---------- 四年级上:除数是两位数的除法 ----------
function g4Div2(rng, d) {
  if (d === 1) {
    const q = randInt(rng, 2, 9) * 10;
    const b = randInt(rng, 2, 5) * 10;
    return { stem: `${q * b} ÷ ${b} = ?`, answer: q, distractors: [{ value: q / 10 > 0 ? q / 10 : q + 10, mis: '末尾的 0 少了一个' }, { value: q * 10, mis: '末尾多添了一个 0' }, { value: q + b, mis: '除法算错了' }], hints: ['被除数和除数末尾都有 0,可以先同时去掉一个 0 再除。', `${q * b} ÷ ${b} 可以看成 ${(q * b) / 10} ÷ ${b / 10}。`, `${(q * b) / 10} ÷ ${b / 10} = ${q}。`] };
  }
  const b = randInt(rng, d <= 2 ? 12 : 23, d <= 2 ? 24 : 48);
  const q = d === 2 ? randInt(rng, 3, 8) : d === 3 ? randInt(rng, 4, 9) : randInt(rng, 12, 39);
  const rem = d === 3 ? randInt(rng, 1, b - 1) : 0;
  const a = b * q + rem;
  return { stem: rem ? `${a} ÷ ${b} = (  )……${rem}` : d === 5 ? `图书馆有 ${a} 本书,每层书架放 ${b} 本,可以放满多少层?` : `${a} ÷ ${b} = ?`, answer: q, distractors: [{ value: q + 1, mis: '试商大了,商乘除数超过了被除数' }, { value: q - 1 > 0 ? q - 1 : q + 2, mis: '试商小了,余数比除数大' }, { value: b * q, mis: '把被除数当成商了' }], hints: ['把除数看作与它接近的整十数来试商,商乘除数的积不能超过被除数。', `${b} 接近 ${Math.round(b / 10) * 10},先试商 ${q};${b} × ${q} = ${b * q},余 ${a - b * q}。`, `${a} ÷ ${b} = ${q}${rem ? `……${rem}` : ''}${d === 5 ? '(层)' : ''}。`] };
}

// ---------- 五年级下:因数与倍数、质数与合数 ----------
function g5bFactor(rng, d) {
  if (d === 1) {
    const n = pick(rng, [8, 9, 10, 12, 15, 16, 18]);
    const count = Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0).length;
    return { stem: `${n} 的因数一共有几个?`, answer: count, distractors: [{ value: count + 1, mis: '1 和它本身都是它的因数,别漏了' }, { value: count - 1 > 0 ? count - 1 : 2, mis: '成对的因数少找了一个' }, { value: Math.floor(n / 2), mis: '因数不是一半的数' }], hints: ['一对一对地找:1 和它本身,再依次试 2、3、4……', `${n} 的因数有:${Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0).join('、')}。`, `一共 ${count} 个。`] };
  }
  if (d === 2) {
    const primes = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43];
    const comps = [12, 15, 18, 21, 25, 27, 33, 35, 39, 49, 51, 57];
    const ans = String(pick(rng, primes));
    const wrongs = [];
    while (wrongs.length < 3) {
      const c = String(pick(rng, comps));
      if (c !== ans && !wrongs.includes(c)) wrongs.push(c);
    }
    return { stem: '下面哪个数是质数?', answer: ans, choiceOnly: true, distractors: wrongs.map((v) => ({ value: v, mis: `${v} 除了 1 和它本身还有别的因数,是合数` })), hints: ['质数只有 1 和它本身两个因数;先看它是不是 2、3、5 的倍数。', `${wrongs.join('、')} 都是合数,${ans} 只有 1 和 ${ans} 两个因数。`, `所以 ${ans} 是质数。`] };
  }
  if (d === 3) {
    const pairs = [[12, 18, 6], [16, 24, 8], [15, 25, 5], [18, 27, 9], [20, 30, 10], [14, 21, 7]];
    const [a, b, g] = pick(rng, pairs);
    return { stem: `${a} 和 ${b} 的最大公因数是几?`, answer: g, distractors: [{ value: a * b, mis: '这是公倍数,不是公因数' }, { value: g * 2 > Math.min(a, b) ? g - 1 : g * 2, mis: '再检查一下是不是两个数共同的因数' }, { value: Math.max(a, b), mis: '最大公因数不能比两个数都大' }], hints: ['先分别列出两个数的因数,再找公因数中最大的一个。', `${a} 的因数有:${Array.from({ length: a }, (_, i) => i + 1).filter((x) => a % x === 0).join('、')};${b} 的因数有:${Array.from({ length: b }, (_, i) => i + 1).filter((x) => b % x === 0).join('、')}。`, `最大的公因数是 ${g}。`] };
  }
  if (d === 4) {
    const pairs = [[6, 8, 24], [4, 9, 36], [6, 10, 30], [8, 12, 24], [9, 12, 36], [10, 15, 30]];
    const [a, b, l] = pick(rng, pairs);
    return { stem: `${a} 和 ${b} 的最小公倍数是几?`, answer: l, distractors: [{ value: Math.min(a, b), mis: '公倍数要同时是兩個数的倍数' }, { value: l * 2, mis: '要找出最小的那一个公倍数' }, { value: a * b + l, mis: '公倍数不是两个数相加' }], hints: ['先找较大数的倍数,再看哪个也是较小数的倍数。', `${a} 的倍数:${a}, ${a * 2}, ${a * 3}, ${a * 4}……其中 ${l} 也是 ${b} 的倍数。`, `最小公倍数是 ${l}。`] };
  }
  const pair = pick(rng, [[18, 2], [18, 3], [24, 3], [24, 4], [30, 5], [36, 4], [36, 6], [42, 6]]);
  const [n, k] = pair;
  return { stem: `一个数既是 ${n} 的因数,又是 ${k} 的倍数,这个数最大是多少?`, answer: n, distractors: [{ value: n / 2, mis: '题目问最大是多少,不要选较小的因数' }, { value: n * k, mis: `它必须是 ${n} 的因数,不能比 ${n} 还大` }, { value: k * 2 <= n ? k * 2 : k, mis: '还要满足是它的因数,不只是倍数' }], hints: [[`这个数不能超过 ${n};先找 ${n} 的因数里哪些是 ${k} 的倍数。`, `${n} 的因数中,${k} 的倍数有 ${Array.from({ length: n }, (_, i) => i + 1).filter((x) => n % x === 0 && x % k === 0).join('、')}。`, `其中最大的是 ${n}。`]][0] };
}

// ---------- 五年级下:分数加减法 ----------
function gcdNum(a, b) {
  while (b) [a, b] = [b, a % b];
  return a;
}
// 分数结果统一化成最简分数;能整除时直接写整数
function fracText(n, d) {
  const g = gcdNum(n, d);
  const nn = n / g;
  const dd = d / g;
  return dd === 1 ? String(nn) : `${nn}/${dd}`;
}

function g5bFracOp(rng, d) {
  if (d <= 2) {
    const den = randInt(rng, 5, 12);
    const a = randInt(rng, 1, den - 2);
    const b = randInt(rng, 1, den - 1 - a);
    if (a + b >= den) return g5bFracOp(rng, d);
    const sum = a + b;
    const ans = fracText(sum, den);
    const reduced = ans !== `${sum}/${den}`;
    return { stem: `${a}/${den} + ${b}/${den} = ?`, answer: ans, choiceOnly: true, distractors: [{ value: `${sum}/${den * 2}`, mis: '同分母分数相加,分母不变,只把分子相加' }, { value: `${sum + 1}/${den}`, mis: '分子加错了一个' }, { value: `${sum + 2}/${den}`, mis: '分子多加了一个' }, { value: `${sum}/${den + 1}`, mis: '分母不能相加,要保持不变' }], hints: ['同分母分数相加:分母不变,分子相加。', `${a}/${den} + ${b}/${den} = ${sum}/${den}${reduced ? `,约分后是 ${ans}` : ''}。`, `结果是 ${ans}。`] };
  }
  if (d === 3) {
    const den = randInt(rng, 5, 10);
    const a = randInt(rng, 2, den - 1);
    const b = randInt(rng, 1, a - 1);
    const diff = a - b;
    const ans = fracText(diff, den);
    const reduced = ans !== `${diff}/${den}`;
    return { stem: `${a}/${den} - ${b}/${den} = ?`, answer: ans, choiceOnly: true, distractors: [{ value: `${a + b}/${den}`, mis: '同分母分数相减,分母不变,分子相减' }, { value: `${diff}/${den * 2}`, mis: '分母不变,不能把分母也相加' }, { value: `${diff - 1 > 0 ? diff - 1 : diff + 1}/${den}`, mis: '分子算错了' }], hints: ['同分母分数相减:分母不变,分子相减。', `${a}/${den} - ${b}/${den} = ${diff}/${den}${reduced ? `,约分后是 ${ans}` : ''}。`, `结果是 ${ans}。`] };
  }
  if (d === 4) {
    const den = pick(rng, [3, 4, 5, 6, 8]);
    const num = randInt(rng, 1, den - 1);
    const total = den * randInt(rng, 4, 9);
    const ans = (total / den) * num;
    return { stem: `${total} 的 ${num}/${den} 是多少?`, answer: ans, distractors: [{ value: total - ans, mis: '这是剩下的部分,不是求这个分数的多少' }, { value: Math.round(total / (den * num)), mis: '应该先除以分母,再乘分子' }, { value: Math.round((total / num) * den), mis: '乘除顺序弄反了' }], hints: ['求一个数的几分之几是多少,用这个数除以分母求一份,再乘分子。', `${total} ÷ ${den} = ${total / den},${total / den} × ${num} = ${ans}。`, `${total} 的 ${num}/${den} 是 ${ans}。`] };
  }
  const den = randInt(rng, 2, 5);
  const a = randInt(rng, 1, den - 1);
  const b = randInt(rng, 1, den - 1);
  const total = den * randInt(rng, 3, 8);
  const ans = (total / den) * (a + b);
  return { stem: `${total} 的 ${a}/${den} 加上它的 ${b}/${den},一共是多少?`, answer: ans, distractors: [{ value: (total / den) * a, mis: '只算了第一部分,还要加上第二部分' }, { value: (total / den) * b, mis: '只算了第二部分' }, { value: total - ans > 0 ? total - ans : ans + total / den, mis: '这是剩下的部分,不是两部分的合计' }], hints: [`先算 ${a}/${den} + ${b}/${den} = ${a + b}/${den}。`, `再求 ${total} 的 ${a + b}/${den} 是多少。`, `${total} ÷ ${den} × ${a + b} = ${ans}。`] };
}

// ---------- 五年级下:稍复杂的方程 ----------
function g5bEquation(rng, d) {
  if (d === 1) {
    const a = randInt(rng, 2, 6);
    const x = randInt(rng, 2, 12);
    const b = randInt(rng, 1, 20);
    return { stem: `解方程:${a}x + ${b} = ${a * x + b},x = ?`, answer: x, distractors: [{ value: x + b, mis: '第一步先两边同时减去常数,不要直接减错' }, { value: (a * x + b) / a, mis: '求出 ax 后还要再除以 a' }, { value: x + 1, mis: '计算时多算了 1' }], hints: [`先把 ${a}x 看成一个整体,两边同时减 ${b}。`, `${a}x = ${a * x},两边同时除以 ${a}。`, `x = ${x}。`] };
  }
  if (d === 2) {
    const k = randInt(rng, 2, 5);
    const x = randInt(rng, 2, 9);
    const b = randInt(rng, 1, 8);
    return { stem: `解方程:${k}(x + ${b}) = ${k * (x + b)},x = ?`, answer: x, distractors: [{ value: x + b, mis: '先把括号里的式子看成一个整体,求出 x + b 后再减 b' }, { value: k * (x + b) - b, mis: '不能直接减去 b,要先除以括号外的数' }, { value: x + 1, mis: '最后一步算错了' }], hints: [`把括号里的 x + ${b} 看成一个整体,两边同时除以 ${k}。`, `x + ${b} = ${x + b},两边再同时减 ${b}。`, `x = ${x}。`] };
  }
  if (d === 3) {
    const a = randInt(rng, 3, 8);
    const x = randInt(rng, 4, 15);
    const b = randInt(rng, 2, 15);
    return { stem: `解方程:${a}x - ${b} = ${a * x - b},x = ?`, answer: x, distractors: [{ value: a * x - b, mis: '求出 ax 的值后忘了除以 a' }, { value: x + a, mis: '除以 a 时算错了' }, { value: x - 1, mis: '加法/除法计算错了' }], hints: [`两边先同时加上 ${b}。`, `${a}x = ${a * x},两边同时除以 ${a}。`, `x = ${x}。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 2, 5);
    const b = randInt(rng, 1, 4);
    if (a === b) return g5bEquation(rng, 4);
    const x = randInt(rng, 3, 12);
    return { stem: `解方程:${a}x + ${b}x = ${(a + b) * x},x = ?`, answer: x, distractors: [{ value: x * (a + b), mis: '合并同类项时系数相加,不是相乘' }, { value: x + a + b, mis: '先合并 x 的系数,再除以系数' }, { value: x - 1, mis: '计算时少算了 1' }], hints: ['先利用乘法分配律把含 x 的项合并:ax + bx = (a + b)x。', `${a + b}x = ${(a + b) * x}。`, `x = ${(a + b) * x} ÷ ${a + b} = ${x}。`] };
  }
  const w = randInt(rng, 2, 9);
  const x = w + randInt(rng, 2, 10);
  return { stem: `一个长方形的周长是 ${2 * (x + w)} 厘米,长是 ${x} 厘米,宽是多少厘米?设宽为 x 厘米,列方程求 x。`, answer: w, distractors: [{ value: 2 * (x + w) - x, mis: '周长 = 2 × (长 + 宽),不能只减一个长' }, { value: x + 2, mis: '先除以 2 求出长与宽的和,再减去长' }, { value: w + 1, mis: '最后一步减法算错了' }], hints: ['长方形周长 = (长 + 宽) × 2,设宽为 x 厘米。', `2(${x} + x) = ${2 * (x + w)},两边先除以 2,得 ${x} + x = ${x + w}。`, `x = ${x + w} - ${x} = ${w}(厘米)。`] };
}

// ---------- 一年级上:认识钟表(整时与半时) ----------
function g1Time(rng, d) {
  const h = randInt(rng, 1, 12);
  const nextH = h === 12 ? 1 : h + 1;
  const prevH = h === 1 ? 12 : h - 1;
  const wrongTimes = (right) => [`${h}:00`, `${h}:30`, `${nextH}:00`, `${nextH}:30`, `${prevH}:00`, `${prevH}:30`].filter((x, i, a) => x !== right && a.indexOf(x) === i).slice(0, 3);
  const mk = (m, stem, right) => ({ stem, figure: { type: 'clock', h, m }, answer: right, choiceOnly: true, distractors: wrongTimes(right).map((v) => ({ value: v, mis: v.endsWith(':00') && m === 30 ? '分针指着 6 是 30 分,不是整时' : '看清时针走过几,分针指着几' })), hints: [m === 0 ? '分针指着 12 是整时;时针指着几就是几时。' : '分针指着 6,走了半圈,是 30 分;再看时针过了几。', m === 0 ? `分针指着 12,时针指着 ${h}。` : `分针指着 6 是 30 分,时针在 ${h} 和 ${nextH} 中间,刚走过 ${h}。`, `所以写作 ${right}。`] });
  if (d <= 2) return mk(d <= 1 ? 0 : 30, d <= 1 ? '钟面上是几时?' : '钟面上是几时几分?', `${h}:${d <= 1 ? '00' : '30'}`);
  if (d === 4) return mk(30, '钟面上是几时几分?', `${h}:30`);
  if (d === 3) {
    const plus = 1 + (rng() < 0.4 ? 1 : 0);
    const hh = ((h - 1 + plus) % 12) + 1;
    const right = `${hh}:00`;
    const wrongs = [`${h}:00`, `${((h - 1 + plus + 1) % 12) + 1}:00`, `${h}:30`].filter((x, i, a) => x !== right && a.indexOf(x) === i).slice(0, 3);
    return { stem: `现在是 ${h} 时整,再过 ${plus} 小时是几时?`, answer: right, choiceOnly: true, distractors: wrongs.map((v) => ({ value: v, mis: '“再过”要往后数,不是停在原来,也不是半时' })), hints: ['从现在的时刻往后数几小时。', `${h} 时往后数 ${plus} 小时,时针走到 ${hh}。`, `所以是 ${hh} 时。`] };
  }
  const right = `${nextH}:00`;
  const wrongs = [`${h}:30`, `${h}:00`, `${((nextH - 1 + 1) % 12) + 1}:00`].filter((x, i, a) => x !== right && a.indexOf(x) === i).slice(0, 3);
  return { stem: '钟面上是几时半?再过半小时是几时?', figure: { type: 'clock', h, m: 30 }, answer: right, choiceOnly: true, distractors: wrongs.map((v) => ({ value: v, mis: '半小时是 30 分,分针从 6 走到 12,时针要走到下一格' })), hints: ['先读钟面:几时半就是几时 30 分;再过半小时,分针走半圈到 12。', `${h} 时 30 分再过 30 分,正好是 ${nextH} 时整。`, `所以是 ${nextH}:00。`] };
}

export const MORE_GENERATORS = {
  'g1.math.add10': g1Add10,
  'g1.math.add20': g1Add20,
  'g1.math.time': g1Time,
  'g1b.math.sub20': g1bSub20,
  'g1b.math.add100': g1bAdd100,
  'g2b.math.divrem': g2bDivRem,
  'g2b.math.addsub1000': g2bAddSub1000,
  'g3.math.mul1': g3Mul1,
  'g3.math.div1': g3Div1,
  'g3b.math.mul2': g3bMul2,
  'g3b.math.decadd': g3bDecAdd,
  'g4.math.mul2': g4Mul2,
  'g4.math.div2': g4Div2,
  'g5b.math.factor': g5bFactor,
  'g5b.math.fracop': g5bFracOp,
  'g5b.math.equation': g5bEquation,
};
export { decStr, pos };
