// 概念类数学知识点的参数化出题器(四至五年级)。
// 与 mathgen_concept.js 同一套约定:{ stem, answer, distractors:[{value,mis}], hints:[方向,步骤,示范] }。
import { randInt, pick, shuffle } from '../util.js';
import { D4 } from './mathgen_concept.js';

const CN = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

const D = (values, mis = '再仔细想一想') => values.map((value) => ({ value, mis }));
const uniq = (a) => [...new Set(a)];
function wrong3(rng, pool, answer) {
  return shuffle(rng, uniq(pool).filter((x) => String(x) !== String(answer))).slice(0, 3);
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// ---------- 四年级上:大数的认识 ----------
function g4Bignum(rng, d) {
  const wan = randInt(rng, 2, 9);
  const qian = randInt(rng, 1, 9);
  const bai = randInt(rng, 0, 9);
  const n = wan * 10000 + qian * 1000 + bai * 100;
  if (d <= 1) return { stem: `${wan} 个万、${qian} 个千和 ${bai} 个百合起来是多少?`, answer: n, distractors: D([wan * 1000 + qian * 100 + bai * 10, n + 1000, n - 100], '万位、千位、百位要对号入座'), hints: ['万位上的数表示几个万,千位表示几个千。', `${wan} 个万是 ${wan * 10000},${qian} 个千是 ${qian * 1000}。`, `${wan * 10000} + ${qian * 1000} + ${bai * 100} = ${n}。`] };
  if (d === 2) {
    const ans = `${CN[wan]}万${CN[qian]}千${bai ? `${CN[bai]}百` : ''}`;
    return { stem: `${n} 读作什么?`, answer: ans, distractors: D4(rng, [`${wan}万${qian}百${bai}十`, `${wan}千${qian}百${bai}十`, `${wan}万${bai}百${qian}千`, `${CN[qian]}万${CN[wan]}千`, `${CN[wan]}万${CN[bai]}百${CN[qian]}千`], ans, '从高位读起,万级后面加“万”字'), hints: ['从高位读起,万级的数后面加“万”字。', `万级是 ${wan},读作 ${CN[wan]} 万;后面是 ${CN[qian]} 千${bai ? ` ${CN[bai]} 百` : ''}。`, `所以读作 ${ans}。`] };
  }
  if (d === 3) {
    const m = n + randInt(rng, 1, 9) * 1000;
    const big = Math.max(n, m);
    const small = Math.min(n, m);
    return { stem: `${n} 和 ${m} 哪个大?`, answer: big, distractors: D([small, '一样大', big + 10000], '先比位数,位数相同从最高位比起'), hints: ['位数相同,就从最高位开始比。', `先比万位:都是 ${wan};再比千位。`, `所以大的是 ${big}。`] };
  }
  if (d === 4) {
    const ans = `${n / 10000}万`;
    return { stem: `把 ${n} 改写成用“万”作单位的数?`, answer: ans, distractors: D4(rng, [`${wan}.${qian}${bai}万`, `${wan}万`, `${wan}.${qian}万`, `${n / 1000}万`, `${wan}.${qian}${bai}0万`], ans, '去掉末尾 4 个 0,点上小数点'), hints: ['把整万数改写成用“万”作单位,要除以 10000。', `${n} ÷ 10000 = ${n / 10000}。`, `所以是 ${ans}。`] };
  }
  const base = randInt(rng, 10, 99) * 10000;
  return { stem: `一个数省略万位后面的尾数约是 ${Math.round(base / 10000)} 万,这个数最大可能是多少?`, answer: base + 4999, distractors: D([base + 9999, base + 5000, base], '四舍五入到万位,看千位'), hints: ['省略万位后面的尾数,看千位上的数。', `要约成 ${Math.round(base / 10000)} 万,千位最大可以是 4。`, `所以最大是 ${base + 4999}。`] };
}

// ---------- 四年级上:运算定律与简便计算 ----------
function g4Law(rng, d) {
  const a = randInt(rng, 11, 49);
  const b = randInt(rng, 2, 9);
  if (d <= 1) return { stem: `${a} + ${b} + ${100 - b} = ?`, answer: a + 100, distractors: D([a + b + 100, a + 100 - b, a * 100], '先把能凑成整百的两个数加起来'), hints: ['加法交换律和结合律:先凑整。', `${b} + ${100 - b} = 100,再算 ${a} + 100。`, `${a} + 100 = ${a + 100}。`] };
  if (d === 2) {
    const c = randInt(rng, 2, 9);
    return { stem: `${a} × ${b} × ${c} 怎样算简便?结果是多少?`, answer: a * b * c, distractors: D([a * (b + c), a * b + c, a + b * c], '乘法结合律:先算容易乘的两个数'), hints: ['乘法结合律:可以先算任意两个数的积。', `${a} × ${b} × ${c} = ${a * b} × ${c}。`, `结果是 ${a * b * c}。`] };
  }
  if (d === 3) return { stem: `${a} × ${b} + ${a} × ${100 - b} = ?`, answer: a * 100, distractors: D([a * (b + 100 - b) + a, a * b + 100 - b, a * 200], '乘法分配律:把相同的因数提出来'), hints: ['乘法分配律:a × b + a × c = a × (b + c)。', `${a} × (${b} + ${100 - b}) = ${a} × 100。`, `所以是 ${a * 100}。`] };
  if (d === 4) return { stem: `${a} × 99 + ${a} = ?`, answer: a * 100, distractors: D([a * 99, a * 100 + a, a * 98], '把最后的 a 看成 a × 1'), hints: ['把单独的 a 看成 a × 1,再用乘法分配律。', `${a} × 99 + ${a} × 1 = ${a} × (99 + 1)。`, `所以是 ${a * 100}。`] };
  const e = randInt(rng, 12, 40);
  return { stem: `${e} × 25 × 4 = ?`, answer: e * 100, distractors: D([e * 25 + 4, e * 29, e * 100 + 4], '25 × 4 = 100,先算它们'), hints: ['乘法交换律和结合律:先算 25 × 4。', `25 × 4 = 100,再算 ${e} × 100。`, `所以是 ${e * 100}。`] };
}

// ---------- 四年级上:分数的意义与同分母加减 ----------
function g4Frac(rng, d) {
  const den = pick(rng, [7, 8, 9, 11, 12]);
  const a = randInt(rng, 2, den - 2);
  const b = randInt(rng, 1, den - a);
  if (d <= 1) {
    const ans = `${a}/${den}`;
    return { stem: `把单位“1”平均分成 ${den} 份,${a} 份是它的几分之几?`, answer: ans, distractors: D4(rng, [`${den}/${a}`, `1/${den}`, `${a}/${den + 1}`, `${a + 1}/${den}`, `${a}/${den - 1}`], ans, '分母是平均分的份数,分子是取的份数'), hints: ['分母是平均分的份数,分子是取的份数。', `平均分成 ${den} 份,取 ${a} 份。`, `所以是 ${ans}。`] };
  }
  if (d === 2) {
    const ans = `${a + b}/${den}`;
    return { stem: `${a}/${den} + ${b}/${den} = ?`, answer: ans, distractors: D4(rng, [`${a + b}/${den * 2}`, `${a}/${den}`, `${a * b}/${den}`, `${a + b + 1}/${den}`, `${a + b}/${den + 1}`], ans, '同分母相加,分母不变'), hints: ['同分母分数相加,分母不变,分子相加。', `${a} + ${b} = ${a + b}。`, `所以是 ${ans}。`] };
  }
  if (d === 3) {
    const ans = `${a}/${den}`;
    return { stem: `${a + b}/${den} - ${b}/${den} = ?`, answer: ans, distractors: D4(rng, [`${a}/${den * 2}`, `${a + b}/${den}`, `${b}/${den}`, `${a + 1}/${den}`, `${a}/${den + 1}`], ans, '同分母相减,分母不变'), hints: ['同分母分数相减,分母不变,分子相减。', `${a + b} - ${b} = ${a}。`, `所以是 ${ans}。`] };
  }
  if (d === 4) {
    const g = gcd(a, den);
    const simple = g > 1;
    const ans = simple ? `${a / g}/${den / g}` : `${a}/${den}(已是最简分数)`;
    return { stem: `${a}/${den} 约分后是多少?`, answer: ans, distractors: D4(rng, [`${a}/${den}`, `${den}/${a}`, `1/${den}`, `${a}/${den + 1}`, `${a + 1}/${den}`], ans, '分子分母同时除以它们的最大公因数'), hints: ['约分:分子分母同时除以最大公因数。', `${a} 和 ${den} 的最大公因数是 ${g}。`, `所以是 ${ans}。`] };
  }
  const total = den * randInt(rng, 2, 4);
  return { stem: `一堆沙共 ${total} 吨,第一天用去 ${a}/${den},用去多少吨?`, answer: (total / den) * a, distractors: D([total / den, total - a, (total / den) * (a + 1)], '先求 1 份是多少吨,再乘分子'), hints: [`先求 ${den} 份中的 1 份是多少吨。`, `${total} ÷ ${den} = ${total / den}(吨),再乘 ${a}。`, `${total / den} × ${a} = ${(total / den) * a}(吨)。`] };
}

// ---------- 四年级上:线与角 ----------
function g4Geo(rng, d) {
  const deg = pick(rng, [30, 45, 60, 90, 120, 135, 150]);
  const kind = deg < 90 ? '锐角' : deg > 90 ? '钝角' : '直角';
  if (d <= 1) return { stem: `${deg}° 的角是什么角?`, answer: kind, distractors: D4(rng, ['锐角', '直角', '钝角', '平角', '周角'], kind, '小于 90° 是锐角,大于 90° 是钝角'), hints: ['直角是 90°,比它小的是锐角,比它大的是钝角。', `${deg}° ${deg < 90 ? '小于' : deg > 90 ? '大于' : '等于'} 90°。`, `所以是${kind}。`] };
  if (d === 2) return { stem: `一个平角是多少度?它等于几个直角?`, answer: '180°,2 个直角', distractors: D(['90°,1 个直角', '360°,2 个直角', '180°,4 个直角'], '平角是两条边成一条直线'), hints: ['平角的两条边成一条直线。', '平角 = 180°,直角 = 90°。', '所以是 180°,2 个直角。'] };
  if (d === 3) {
    const a = randInt(rng, 20, 70);
    return { stem: `一个角的度数是 ${a}°,它的余角是多少度?`, answer: 90 - a, distractors: D([180 - a, 90 + a, a], '互余的两个角加起来是 90°'), hints: ['两个角互余,和是 90°。', `90 - ${a}。`, `所以余角是 ${90 - a}°。`] };
  }
  if (d === 4) {
    const a = randInt(rng, 30, 120);
    return { stem: `一个角的度数是 ${a}°,它的补角是多少度?`, answer: 180 - a, distractors: D([90 - a, 360 - a, a], '互补的两个角加起来是 180°'), hints: ['两个角互补,和是 180°。', `180 - ${a}。`, `所以补角是 ${180 - a}°。`] };
  }
  const h = randInt(rng, 1, 11);
  const m = randInt(rng, 1, 11) * 5;
  const angle = Math.round(Math.abs(h * 30 + m * 0.5 - m * 6));
  return { stem: `钟面上 ${h} 时 ${m} 分,时针和分针的夹角大约是多少度?`, answer: angle, distractors: D([Math.abs(angle - 30), angle + 30, 180 - angle], '时针每时走 30°,分针每分走 6°'), hints: ['分针每分走 6°,时针每时走 30°、每分走 0.5°。', `分针在 ${m * 6}°,时针在 ${h * 30 + m * 0.5}°。`, `夹角约 ${angle}°。`] };
}

// ---------- 四年级下:小数的意义与性质 ----------
function g4bDecMean(rng, d) {
  const int = randInt(rng, 1, 9);
  const frac = randInt(rng, 1, 99);
  const v = `${int}.${String(frac).padStart(2, '0')}`;
  if (d <= 1) return { stem: `小数 ${v} 的十分位上是几?`, answer: Math.floor(frac / 10), distractors: D([frac % 10, int, frac], '小数点后第一位是十分位'), hints: ['小数点右边第一位是十分位。', `${v} 的小数部分前两位是 ${String(frac).padStart(2, '0')}。`, `所以十分位上是 ${Math.floor(frac / 10)}。`] };
  if (d === 2) return { stem: `小数 ${v} 的计数单位是什么?`, answer: '0.01', distractors: D(['0.1', '1', '0.001'], '两位小数的计数单位是 0.01'), hints: ['两位小数的计数单位是 0.01。', `${v} 有两位小数。`, '所以计数单位是 0.01。'] };
  if (d === 3) return { stem: `把 ${v} 的小数点向右移动两位,得到什么数?`, answer: Number(v) * 100, distractors: D([Number(v) * 10, Number(v) / 100, Number(v) * 1000], '小数点右移两位,数扩大到原来的 100 倍'), hints: ['小数点向右移动两位,数就扩大到原来的 100 倍。', `${v} × 100。`, `${v} × 100 = ${Number(v) * 100}。`] };
  if (d === 4) {
    const whole = int * 100 + frac;
    const ans = Math.round((whole / 10) * 100) / 100;
    return { stem: `把 ${whole} 缩小到原来的十分之一是多少?`, answer: ans, distractors: D([whole * 10, whole / 100, whole], '缩小到十分之一就是除以 10'), hints: ['缩小到原来的十分之一,就是除以 10。', `${whole} ÷ 10。`, `${whole} ÷ 10 = ${ans}。`] };
  }
  const a = randInt(rng, 1, 9);
  const b = randInt(rng, 1, 9);
  return { stem: `比较大小:${a}.${b}0 和 ${a}.${b} 谁大?`, answer: '一样大', distractors: D([`${a}.${b}0 大`, `${a}.${b} 大`, '无法比较'], '小数末尾添 0,大小不变'), hints: ['小数的性质:末尾添上 0 或去掉 0,大小不变。', `${a}.${b}0 = ${a}.${b}。`, '所以一样大。'] };
}

// ---------- 四年级下:小数加减法 ----------
function g4bDecAdd(rng, d) {
  const a = randInt(rng, 10, 99) / 10;
  const b = randInt(rng, 10, 99) / 10;
  const r2 = (v) => Math.round(v * 100) / 100;
  if (d <= 1) return { stem: `${a} + ${b} = ?`, answer: r2(a + b), distractors: D([r2(a + b + 1), r2(a + b - 0.1), r2(a * b)], '小数点对齐再相加'), hints: ['小数点对齐,相同数位相加。', `${a} + ${b}。`, `${a} + ${b} = ${r2(a + b)}。`] };
  if (d === 2) {
    // 保证被减数大于减数,避免答案为负
    const safeA = Math.max(a + 0.05, b + 0.1);
    return { stem: `${r2(safeA)} - ${b} = ?`, answer: r2(safeA - b), distractors: D([r2(safeA + b), r2(safeA - b + 1), r2(a - b)], '小数点对齐再相减'), hints: ['小数点对齐,相同数位相减。', `${r2(safeA)} - ${b}。`, `${r2(safeA)} - ${b} = ${r2(safeA - b)}。`] };
  }
  if (d === 3) {
    const c = randInt(rng, 1, 9) / 10;
    return { stem: `${a} + ${c} + ${r2(1 - c)} = ?`, answer: r2(a + 1), distractors: D([r2(a + c + 1), r2(a + 1 + c), r2(a)], '先把能凑成 1 的两个小数相加'), hints: ['加法交换律:先把能凑整的两个数相加。', `${c} + ${r2(1 - c)} = 1。`, `${a} + 1 = ${r2(a + 1)}。`] };
  }
  if (d === 4) {
    const x = randInt(rng, 10, 60) / 10;
    return { stem: `一个数加 ${b} 得 ${r2(x + b)},这个数是多少?`, answer: x, distractors: D([r2(x + b), r2(x + 2 * b), r2(x - b)], '和减一个加数等于另一个加数'), hints: ['一个加数 = 和 − 另一个加数。', `${r2(x + b)} - ${b}。`, `${r2(x + b)} - ${b} = ${x}。`] };
  }
  const price = randInt(rng, 20, 90) / 10;
  const pay = Math.ceil(price);
  return { stem: `一支笔 ${price} 元,付 ${pay} 元,应找回多少元?`, answer: r2(pay - price), distractors: D([r2(pay + price), r2(pay - price + 1), price], '找回 = 付出的钱 − 价钱'), hints: ['找回的钱 = 付出的钱 − 商品价钱。', `${pay} - ${price}。`, `${pay} - ${price} = ${r2(pay - price)}(元)。`] };
}

// ---------- 四年级下:运算定律与简便计算 ----------
function g4bLaw(rng, d) {
  const a = randInt(rng, 12, 48);
  const b = randInt(rng, 2, 9);
  if (d <= 1) return { stem: `${a} × ${b} + ${a} × ${10 - b} = ?`, answer: a * 10, distractors: D([a * b + 10 - b, a * 20, a * (b + 10 - b) + a], '乘法分配律:提取相同的因数'), hints: ['a × b + a × c = a × (b + c)。', `${a} × (${b} + ${10 - b}) = ${a} × 10。`, `所以是 ${a * 10}。`] };
  if (d === 2) return { stem: `${a} × 101 = ?`, answer: a * 101, distractors: D([a * 100 + 1, a * 100, a * 99], '把 101 拆成 100 + 1'), hints: ['把 101 拆成 100 + 1,再用乘法分配律。', `${a} × 100 + ${a} × 1。`, `${a * 100} + ${a} = ${a * 101}。`] };
  if (d === 3) return { stem: `${a * 10} - ${a} × ${b} = ?`, answer: a * (10 - b), distractors: D([a * 10 - b, a * (10 + b), a * 10], '把 a × 10 看成 a × 10,再提取公因数'), hints: ['把 ${a * 10} 写成 ${a} × 10,再提取 ${a}。'.replace(/\$\{a \* 10\}/g, String(a * 10)).replace(/\$\{a\}/g, String(a)), `${a} × (10 - ${b}) = ${a} × ${10 - b}。`, `所以是 ${a * (10 - b)}。`] };
  if (d === 4) {
    const c = randInt(rng, 20, 60);
    return { stem: `${c} + ${a} + ${100 - a} = ?`, answer: c + 100, distractors: D([c + a + 100, c + 100 - a, c * 100], '先把凑成整百的两个数相加'), hints: ['加法交换律和结合律:先凑整。', `${a} + ${100 - a} = 100。`, `${c} + 100 = ${c + 100}。`] };
  }
  const e = randInt(rng, 2, 9);
  return { stem: `125 × ${e} × 8 = ?`, answer: 1000 * e, distractors: D([125 * e + 8, e * 133, 125 * e], '125 × 8 = 1000,先算它们'), hints: ['乘法交换律和结合律:先算 125 × 8。', `125 × 8 = 1000,再乘 ${e}。`, `所以是 ${1000 * e}。`] };
}

// ---------- 四年级下:三角形与垂直平行 ----------
function g4bTri(rng, d) {
  const a = randInt(rng, 30, 80);
  const b = randInt(rng, 30, 80);
  const c = 180 - a - b;
  if (d <= 1) return { stem: '三角形的内角和是多少度?', answer: 180, distractors: D([90, 360, 270], '三角形三个内角的和是 180°'), hints: ['把三角形的三个角拼在一起正好是一个平角。', '平角是 180°。', '所以内角和是 180°。'] };
  if (d === 2) {
    const use = [a, b, c].some((x) => x === 90) ? [90, a === 90 ? b : a, c] : [a, b, c];
    const base = use[0];
    const third = 180 - base - use[1];
    const kind = base === 90 || use[1] === 90 || third === 90 ? '直角三角形' : Math.max(base, use[1], third) > 90 ? '钝角三角形' : '锐角三角形';
    return { stem: `一个三角形的两个角分别是 ${base}° 和 ${use[1]}°,这是什么三角形?`, answer: kind, distractors: D4(rng, ['锐角三角形', '直角三角形', '钝角三角形', '无法判断'], kind, '先算出第三个角,再看最大角'), hints: ['先算出第三个角,再看最大的角。', `第三个角 = 180 - ${base} - ${use[1]} = ${third}°。`, `所以是${kind}。`] };
  }
  if (d === 3) return { stem: `一个三角形中,∠1 = ${a}°,∠2 = ${b}°,∠3 是多少度?`, answer: c, distractors: D([180 + a + b, 360 - a - b, a + b], '三个内角的和是 180°'), hints: ['三角形内角和是 180°。', `180 - ${a} - ${b}。`, `所以 ∠3 = ${c}°。`] };
  if (d === 4) {
    const side = randInt(rng, 3, 9);
    return { stem: `一个等边三角形的边长是 ${side} 厘米,它的周长是多少厘米?`, answer: side * 3, distractors: D([side * 2, side * 4, side], '等边三角形三条边一样长'), hints: ['等边三角形三条边都相等。', `${side} × 3。`, `所以周长是 ${side * 3} 厘米。`] };
  }
  const s1 = randInt(rng, 3, 6);
  const s2 = randInt(rng, 3, 6);
  const s3 = randInt(rng, s1 + s2 + 1, s1 + s2 + 4);
  return { stem: `下面三根小棒能围成三角形吗?${s1} 厘米、${s2} 厘米、${s3} 厘米`, answer: '不能', distractors: D(['能', '只能围成直角三角形', '无法判断'], '任意两边之和要大于第三边'), hints: ['三角形任意两边之和必须大于第三边。', `${s1} + ${s2} = ${s1 + s2} < ${s3}。`, '所以不能围成三角形。'] };
}

// ---------- 四年级下:相遇问题 ----------
function g4bMeet(rng, d) {
  const v1 = randInt(rng, 50, 80);
  const v2 = randInt(rng, 40, 70);
  const t = randInt(rng, 2, 5);
  if (d <= 1) return { stem: `甲、乙两地相距 ${(v1 + v2) * t} 千米,两车同时从两地相对开出,甲每小时 ${v1} 千米,乙每小时 ${v2} 千米,几小时相遇?`, answer: t, distractors: D([v1, v2, t + 1], '相遇时间 = 总路程 ÷ 速度和'), hints: ['相遇时间 = 总路程 ÷ 速度和。', `速度和 = ${v1} + ${v2} = ${v1 + v2},总路程 ${(v1 + v2) * t}。`, `${(v1 + v2) * t} ÷ ${v1 + v2} = ${t}(小时)。`] };
  if (d === 2) return { stem: `两车同时从两地相对开出,甲每小时 ${v1} 千米,乙每小时 ${v2} 千米,${t} 小时相遇,两地相距多少千米?`, answer: (v1 + v2) * t, distractors: D([v1 * t, (v1 - v2) * t, v1 + v2], '总路程 = 速度和 × 相遇时间'), hints: ['总路程 = 速度和 × 相遇时间。', `(${v1} + ${v2}) × ${t}。`, `所以相距 ${(v1 + v2) * t} 千米。`] };
  if (d === 3) return { stem: `甲、乙两人同时从同一地点反向而行,甲每分钟走 ${v1} 米,乙每分钟走 ${v2} 米,${t} 分钟后两人相距多少米?`, answer: (v1 + v2) * t, distractors: D([(v1 - v2) * t, v1 * t, v1 + v2], '反向而行,距离 = 速度和 × 时间'), hints: ['反向而行,两人每分钟共走开 (速度和) 米。', `(${v1} + ${v2}) × ${t}。`, `所以相距 ${(v1 + v2) * t} 米。`] };
  if (d === 4) return { stem: `两人同时从相距 ${(v1 + v2) * t} 米的两地相向而行,甲每分钟 ${v1} 米,乙每分钟 ${v2} 米,相遇时甲走了多少米?`, answer: v1 * t, distractors: D([v2 * t, (v1 + v2) * t, v1 + v2], '先求相遇时间,再算甲走的路程'), hints: ['先求相遇时间,再算甲走的路程。', `相遇时间 = ${(v1 + v2) * t} ÷ ${v1 + v2} = ${t} 分钟。`, `甲走了 ${v1} × ${t} = ${v1 * t} 米。`] };
  const back = randInt(rng, 2, 4);
  return { stem: `甲、乙两车从两地同时相向而行,相遇后又各自继续前行,甲车每小时 ${v1} 千米,乙车每小时 ${v2} 千米,相遇后 ${back} 小时两车相距多少千米?`, answer: (v1 + v2) * back, distractors: D([(v1 - v2) * back, v1 * back, v1 + v2], '相遇后继续前行,仍然按速度和计算'), hints: ['相遇后两车背向而行,距离每小时增加 (v1 + v2)。', `(${v1} + ${v2}) × ${back}。`, `所以相距 ${(v1 + v2) * back} 千米。`] };
}

// ---------- 四年级下:折线统计图 ----------
function g4bChart(rng, d) {
  const n = 5;
  const vals = Array.from({ length: n }, () => randInt(rng, 2, 20));
  const labels = ['周一', '周二', '周三', '周四', '周五'];
  const maxI = vals.indexOf(Math.max(...vals));
  const minI = vals.indexOf(Math.min(...vals));
  if (d <= 1) return { stem: `某小组周一到周五的阅读本数分别是 ${vals.map((v, i) => `${labels[i]} ${v}`).join('、')},哪天最多?`, answer: labels[maxI], distractors: wrong3(rng, labels.filter((x) => x !== labels[maxI]), labels[maxI]).map((v) => ({ value: v, mis: '看哪一天的数最大' })), hints: ['在数据里找最大的数。', `最大的是 ${Math.max(...vals)} 本,在${labels[maxI]}。`, `所以是${labels[maxI]}。`] };
  if (d === 2) return { stem: `某小组周一到周五的阅读本数分别是 ${vals.map((v, i) => `${labels[i]} ${v}`).join('、')},哪天最少?`, answer: labels[minI], distractors: wrong3(rng, labels.filter((x) => x !== labels[minI]), labels[minI]).map((v) => ({ value: v, mis: '看哪一天的数最小' })), hints: ['在数据里找最小的数。', `最小的是 ${Math.min(...vals)} 本,在${labels[minI]}。`, `所以是${labels[minI]}。`] };
  if (d === 3) {
    const i = randInt(rng, 0, n - 2);
    const diff = vals[i + 1] - vals[i];
    return { stem: `某小组周一到周五的阅读本数分别是 ${vals.map((v, k) => `${labels[k]} ${v}`).join('、')},${labels[i + 1]}比${labels[i]}多(少)几本?`, answer: Math.abs(diff), distractors: D([vals[i] + vals[i + 1], Math.abs(diff) + 1, vals[i]], '用后一天的数减前一天的数'), hints: ['比较相邻两天,用减法。', `${Math.max(vals[i], vals[i + 1])} - ${Math.min(vals[i], vals[i + 1])}。`, `所以相差 ${Math.abs(diff)} 本。`] };
  }
  if (d === 4) {
    const sum = vals.reduce((a, b) => a + b, 0);
    return { stem: `某小组周一到周五的阅读本数分别是 ${vals.map((v, i) => `${labels[i]} ${v}`).join('、')},五天一共读了多少本?`, answer: sum, distractors: D([sum - vals[0], sum + vals[0], Math.max(...vals) * n], '把五天的数加起来'), hints: ['把五天的本数相加。', `${vals.join(' + ')}。`, `所以一共 ${sum} 本。`] };
  }
  const sum = vals.reduce((a, b) => a + b, 0);
  const avg = Math.round((sum / n) * 100) / 100;
  return { stem: `某小组周一到周五的阅读本数分别是 ${vals.map((v, i) => `${labels[i]} ${v}`).join('、')},平均每天读多少本?`, answer: avg, distractors: D([sum, Math.round((sum / 2) * 100) / 100, Math.max(...vals)], '平均数 = 总数 ÷ 天数'), hints: ['平均数 = 总数 ÷ 天数。', `${sum} ÷ ${n}。`, `所以平均每天 ${avg} 本。`] };
}

// ---------- 五年级下:分数的意义与性质(约分通分) ----------
function g5bFraction(rng, d) {
  const den = pick(rng, [6, 8, 9, 10, 12, 15]);
  const num = randInt(rng, 2, den - 1);
  const g = gcd(num, den);
  if (d <= 1) {
    const ans = g > 1 ? `${num / g}/${den / g}` : `${num}/${den}(已是最简分数)`;
    return { stem: `${num}/${den} 约分成最简分数是多少?`, answer: ans, distractors: D4(rng, [`${num}/${den}`, `${den}/${num}`, `1/${den}`, `${num}/${den + 1}`, `${num + 1}/${den}`], ans, '分子分母同时除以最大公因数'), hints: ['约分:分子分母同时除以它们的最大公因数。', `${num} 和 ${den} 的最大公因数是 ${g}。`, `所以是 ${ans}。`] };
  }
  if (d === 2) {
    const d2 = pick(rng, [3, 4, 5, 6]);
    const l = (den * d2) / gcd(den, d2);
    return { stem: `把 ${num}/${den} 和 1/${d2} 通分,公分母是多少?`, answer: l, distractors: D([den + d2, den * d2, Math.min(den, d2)], '公分母是两个分母的最小公倍数'), hints: ['通分要取两个分母的最小公倍数。', `${den} 和 ${d2} 的最小公倍数是 ${l}。`, `所以公分母是 ${l}。`] };
  }
  if (d === 3) {
    const d2 = den + randInt(rng, 1, 3);
    const n2 = randInt(rng, 1, d2 - 1);
    const left = num / den;
    const right = n2 / d2;
    const ans = left > right ? `${num}/${den} 大` : left < right ? `${n2}/${d2} 大` : '一样大';
    return { stem: `比较大小:${num}/${den} 和 ${n2}/${d2}`, answer: ans, distractors: D4(rng, [`${num}/${den} 大`, `${n2}/${d2} 大`, '一样大', '无法比较'], ans, '先通分再比分子'), hints: ['先通分,化成同分母再比较。', `${num}/${den} ≈ ${Math.round(left * 100) / 100},${n2}/${d2} ≈ ${Math.round(right * 100) / 100}。`, `所以是 ${ans}。`] };
  }
  if (d === 4) {
    const k = randInt(rng, 2, 4);
    return { stem: `把 ${num}/${den} 的分子和分母同时乘 ${k},分数的大小变不变?`, answer: '不变', distractors: D(['变大', '变小', '无法判断'], '分数的基本性质'), hints: ['分数的基本性质:分子分母同时乘或除以相同的数(0 除外),分数大小不变。', `${num}/${den} = ${num * k}/${den * k}。`, '所以大小不变。'] };
  }
  const total = den * randInt(rng, 2, 5);
  return { stem: `一根绳子长 ${total} 米,先用去 ${num}/${den},再用去 ${Math.max(1, den - num)}/${den},一共用去多少米?`, answer: total, distractors: D([(total / den) * num, total / den, total - num], '先算一共用去几分之几'), hints: ['先算一共用去了几分之几。', `${num}/${den} + ${Math.max(1, den - num)}/${den} = ${num + Math.max(1, den - num)}/${den}。`, `所以一共用去 ${((total / den) * (num + Math.max(1, den - num)))} 米。`] };
}

// ---------- 五年级下:长方体与正方体的表面积和体积 ----------
function g5bVolume(rng, d) {
  const a = randInt(rng, 3, 10);
  const b = randInt(rng, 2, 8);
  const c = randInt(rng, 2, 6);
  if (d <= 1) return { stem: `长方体的长 ${a} 厘米、宽 ${b} 厘米、高 ${c} 厘米,体积是多少立方厘米?`, answer: a * b * c, distractors: D([(a + b + c) * 2, a * b, a + b + c], '体积 = 长 × 宽 × 高'), hints: ['长方体的体积 = 长 × 宽 × 高。', `${a} × ${b} × ${c}。`, `${a} × ${b} × ${c} = ${a * b * c}(立方厘米)。`] };
  if (d === 2) return { stem: `长方体的长 ${a} 厘米、宽 ${b} 厘米、高 ${c} 厘米,表面积是多少平方厘米?`, answer: 2 * (a * b + a * c + b * c), distractors: D([a * b * c, a * b + a * c + b * c, (a + b + c) * 2], '表面积 = 三个面的面积和 × 2'), hints: ['表面积 = (长×宽 + 长×高 + 宽×高) × 2。', `(${a * b} + ${a * c} + ${b * c}) × 2。`, `所以是 ${2 * (a * b + a * c + b * c)} 平方厘米。`] };
  if (d === 3) {
    const s = randInt(rng, 2, 8);
    return { stem: `正方体的棱长是 ${s} 厘米,体积是多少立方厘米?`, answer: s ** 3, distractors: D([s * s * 6, s * 12, s * s], '正方体体积 = 棱长³'), hints: ['正方体的体积 = 棱长 × 棱长 × 棱长。', `${s} × ${s} × ${s}。`, `所以是 ${s ** 3} 立方厘米。`] };
  }
  if (d === 4) {
    const s = randInt(rng, 2, 8);
    return { stem: `正方体的棱长是 ${s} 厘米,表面积是多少平方厘米?`, answer: s * s * 6, distractors: D([s ** 3, s * s, s * 12], '正方体有 6 个相等的正方形面'), hints: ['正方体有 6 个面,每个面是边长为棱长的正方形。', `${s} × ${s} × 6。`, `所以是 ${s * s * 6} 平方厘米。`] };
  }
  const v = a * b * c;
  return { stem: `一个长方体容器的长 ${a} 分米、宽 ${b} 分米、高 ${c} 分米,里面装满水是 ${v} 升;倒出 ${Math.round(v / 2)} 升后还剩多少升?`, answer: v - Math.round(v / 2), distractors: D([Math.round(v / 2), v, v - 1], '剩下的 = 原来的 - 倒出的'), hints: ['1 立方分米 = 1 升。', `${v} - ${Math.round(v / 2)}。`, `所以还剩 ${v - Math.round(v / 2)} 升。`] };
}

// ---------- 五年级下:可能性与观察物体 ----------
function g5bStats(rng, d) {
  const red = randInt(rng, 2, 6);
  const blue = randInt(rng, 1, 4);
  if (d <= 1) {
    const ans = red > blue ? '红球' : red < blue ? '蓝球' : '一样大';
    return { stem: `盒子里有 ${red} 个红球和 ${blue} 个蓝球,任意摸一个,摸到哪种球的可能性大?`, answer: ans, distractors: D4(rng, ['红球', '蓝球', '一样大', '无法确定'], ans, '数量多的摸到的可能性大'), hints: ['数量越多,摸到的可能性越大。', `红球 ${red} 个,蓝球 ${blue} 个。`, `所以摸到${ans}的可能性大。`] };
  }
  if (d === 2) {
    const ans = `${red}/${red + blue}`;
    return { stem: `盒子里有 ${red} 个红球和 ${blue} 个蓝球,任意摸一个,摸到红球的可能性是多少?`, answer: ans, distractors: D4(rng, [`${blue}/${red + blue}`, `1/${red}`, `${red}/${blue}`, `${red + 1}/${red + blue}`, `${red}/${red + blue + 1}`], ans, '可能性 = 该颜色个数 ÷ 总个数'), hints: ['可能性 = 这种球的个数 ÷ 球的总数。', `总数 ${red + blue} 个,红球 ${red} 个。`, `所以是 ${ans}。`] };
  }
  if (d === 3) return { stem: `掷一枚硬币,正面朝上的可能性是多少?`, answer: '1/2', distractors: D(['1/3', '1/4', '1'], '硬币只有正反两面,机会均等'), hints: ['硬币只有正面和反面两种结果,机会均等。', '两种结果各占一半。', '所以是 1/2。'] };
  if (d === 4) {
    const n = randInt(rng, 3, 6);
    return { stem: `从正面看一个由 ${n} 个同样的小正方体排成一排的立体图形,能看到几个正方形?`, answer: n, distractors: D([1, n * 2, n - 1], '从正面看,一排有几个小正方体就看到几个面'), hints: ['从正面看,每个小正方体露出一个正方形面。', `一排有 ${n} 个小正方体。`, `所以看到 ${n} 个正方形。`] };
  }
  const total = red + blue;
  return { stem: `盒子里有 ${red} 个红球和 ${blue} 个蓝球,至少摸出几个球,才能保证一定有 2 个颜色相同?`, answer: 3, distractors: D([total, 2, red], '最坏情况是前两个颜色不同'), hints: ['考虑最坏的情况:先摸到的球颜色都不一样。', '最多只有 2 种颜色,摸 3 个就一定有两个同色。', '所以至少摸 3 个。'] };
}

export const CONCEPT_GENERATORS_2 = {
  'g4.math.bignum': g4Bignum,
  'g4.math.law': g4Law,
  'g4.math.frac': g4Frac,
  'g4.math.geo': g4Geo,
  'g4b.math.decmean': g4bDecMean,
  'g4b.math.decadd': g4bDecAdd,
  'g4b.math.law': g4bLaw,
  'g4b.math.tri': g4bTri,
  'g4b.math.meet': g4bMeet,
  'g4b.math.chart': g4bChart,
  'g5b.math.fraction': g5bFraction,
  'g5b.math.volume': g5bVolume,
  'g5b.math.stats': g5bStats,
};
