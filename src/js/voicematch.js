// 把语音识别结果对应到作答或口令。判定从宽:拿不准就返回 null,请孩子再说一次,绝不据此判错。
import { normalizeAnswer, cnToNumberText } from './util.js';

const COMMANDS = [
  { cmd: 'read', re: /(读题|再读|读一遍|念一遍)/ },
  { cmd: 'explain', re: /(再讲|讲一遍|为什么|没听懂)/ },
  { cmd: 'help', re: /(提示|请教|帮帮我|帮我)/ },
];

const LETTERS = ['a', 'b', 'c', 'd'];
const ORDINALS = ['一', '二', '三', '四'];

export function matchCommand(text) {
  for (const c of COMMANDS) if (c.re.test(text)) return c.cmd;
  return null;
}

// alts:识别出的候选 [{text, confidence}]。返回 { kind: 'answer', value } | { kind: 'command', cmd } | null
export function matchVoice(q, alts) {
  for (const alt of alts) {
    const raw = alt.text || '';
    const cmd = matchCommand(raw);
    if (cmd) return { kind: 'command', cmd };
    if (q.type === 'multi') return null;
    const r = q.type === 'choice' ? matchChoice(q, raw) : matchNumber(raw);
    if (r !== null) return { kind: 'answer', value: r };
  }
  return null;
}

export function matchChoice(q, raw) {
  const said = normalizeAnswer(raw);
  if (!said) return null;
  // “选 A”“第二个”
  const letter = said.match(/^(?:选|答案是|我选)?([abcd])$/);
  if (letter) return LETTERS.indexOf(letter[1]);
  const ord = raw.match(/第([一二三四1-4])个/);
  if (ord) {
    const k = ORDINALS.indexOf(ord[1]);
    return k >= 0 ? k : Number(ord[1]) - 1;
  }
  const opts = q.options.map((o) => normalizeAnswer(o));
  const exact = opts.findIndex((o) => o === said);
  if (exact >= 0) return exact;
  // 说的话里包含某个选项(只认唯一匹配,且选项不能太短以免误判)
  const hits = opts.map((o, i) => ({ o, i })).filter(({ o }) => o.length >= 2 && said.includes(o));
  if (hits.length === 1) return hits[0].i;
  if (hits.length > 1) {
    const longest = hits.sort((a, b) => b.o.length - a.o.length);
    if (longest[0].o.length > longest[1].o.length) return longest[0].i;
  }
  return null;
}

export function matchNumber(raw) {
  const t = cnToNumberText(raw).replace(/\s/g, '');
  const m = t.match(/-?\d+(?:\.\d+)?/g);
  if (!m || m.length !== 1) return null;
  return m[0];
}
