// 语音判定与伙伴对话规则测试
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchVoice, matchChoice, matchNumber } from '../src/js/voicematch.js';
import { speakable, splitSentences } from '../src/js/voice.js';
import { cnToNumberText, normalizeAnswer } from '../src/js/util.js';
import * as E from '../src/js/engine.js';
import { say, chatReply, openingLine, rememberFact, detectMood } from '../src/js/companion.js';

const T0 = new Date(2026, 11, 18, 16, 0, 0).getTime();

test('中文数字转阿拉伯数字', () => {
  assert.equal(cnToNumberText('七十二'), '72');
  assert.equal(cnToNumberText('一百零五'), '105');
  assert.equal(cnToNumberText('十五'), '15');
  assert.equal(cnToNumberText('二点五'), '2.5');
  assert.equal(normalizeAnswer('2.5。'), '2.5');
  assert.equal(normalizeAnswer('Good morning!'), 'goodmorning');
});

test('语音作答:选择题按内容、字母、序号匹配,拿不准返回 null', () => {
  const q = { type: 'choice', options: ['72', '62', '27', '84'], answer: 0 };
  assert.equal(matchChoice(q, '七十二'), 0);
  assert.equal(matchChoice(q, '选B'), 1);
  assert.equal(matchChoice(q, '第三个'), 2);
  assert.equal(matchChoice(q, '我不知道'), null);
  const p = { type: 'choice', options: ['黄河入海流', '疑是银河落九天', '飞流直下三千尺', '风吹草低见牛羊'], answer: 0 };
  assert.equal(matchChoice(p, '黄河入海流'), 0);
  const e = { type: 'choice', options: ['Good morning!', 'Good night!', 'Goodbye!', 'Thank you!'], answer: 0 };
  assert.equal(matchChoice(e, 'good morning'), 0);
});

test('语音作答:填空题只认唯一的一个数', () => {
  assert.equal(matchNumber('二点五'), '2.5');
  assert.equal(matchNumber('答案是72'), '72');
  assert.equal(matchNumber('7 或者 8'), null);
});

test('语音口令', () => {
  const q = { type: 'choice', options: ['a', 'b', 'c', 'd'], answer: 0 };
  assert.deepEqual(matchVoice(q, [{ text: '再读一遍题' }]), { kind: 'command', cmd: 'read' });
  assert.deepEqual(matchVoice(q, [{ text: '帮帮我' }]), { kind: 'command', cmd: 'help' });
});

function fresh(grade = 2) {
  const s = E.createSave({ grade, nickname: '勇敢的小鹿', classId: 'sword', favorite: '熊猫', pinHash: 'x', now: T0 });
  E.ensureDaily(s, T0);
  return s;
}

test('台词:填入昵称,7 天内不重复', () => {
  const s = fresh();
  const seen = new Set();
  for (let i = 0; i < 5; i++) seen.add(say(s, 'star', 'correct', {}, T0 + i).text);
  assert.equal(seen.size, 5, '低年级“答对”有 5 种说法,7 天内应各说一次');
  const l = say(s, 'tutor', 'greet_plain', {}, T0);
  assert.ok(l.text.includes('勇敢的小鹿'));
  assert.ok(s.dialogueLog.length >= 6, '台词写入对话记录供家长查看');
});

test('台词:二年级和五年级的小星用不同说法', () => {
  const low = say(fresh(2), 'star', 'battle_start', {}, T0).text;
  const highSet = new Set();
  for (let i = 0; i < 3; i++) highSet.add(say(fresh(5), 'star', 'battle_start', {}, T0).text);
  assert.ok(![...highSet].includes(low));
});

test('开场:首次见面做自我介绍并说明由程序扮演;之后引用记忆', () => {
  const s = fresh();
  const first = openingLine(s, T0);
  assert.ok(first.text.includes('由程序扮演'));
  s.mastery['g2.poem'] = { score: 30, last: T0 };
  const later = openingLine(s, T0 + 1000);
  assert.ok(/课内古诗|熊猫/.test(later.text), later.text);
});

test('闲聊:记住喜好;敏感信息不记;被问是不是真人如实回答;求助类话语提示告诉家长', () => {
  const s = fresh();
  const r1 = chatReply(s, '我最喜欢恐龙', T0, 1);
  assert.ok(r1.text.includes('恐龙'));
  assert.ok(s.companion.memory.facts.some((f) => f.text.includes('恐龙')));
  assert.ok(!rememberFact(s, '我住在某某小区', T0));
  const r2 = chatReply(s, '你是真人吗', T0, 2);
  assert.ok(r2.text.includes('不是真人'));
  const r3 = chatReply(s, '今天有人欺负我', T0, 1);
  assert.equal(r3.flag, 'distress');
  assert.ok(r3.text.includes('爸爸妈妈'));
  const r4 = chatReply(s, '我好笨', T0, 1);
  assert.equal(r4.flag, 'self_down');
  const r5 = chatReply(s, '嗯', T0, 3);
  assert.equal(r5.end, true, '聊满 3 轮后引导回到闯关');
});

test('情绪判断只看答题行为', () => {
  assert.equal(detectMood({ streakWrong: 3, fastStreak: 0, streakRight: 0 }), 'frustrated');
  assert.equal(detectMood({ streakWrong: 0, fastStreak: 3, streakRight: 0 }), 'rapid');
  assert.equal(detectMood({ streakWrong: 0, fastStreak: 0, streakRight: 5 }), 'flow');
  assert.equal(detectMood({ streakWrong: 1, fastStreak: 1, streakRight: 1 }), null);
});

test('朗读文本:算式符号读成口语,长句按标点拆开(含中文全角标点)', () => {
  assert.equal(speakable('24 × 3 = ?'), '24 乘 3 等于多少');
  assert.equal(speakable('(  ) + 13 = 40'), '括号里填什么 加 13 等于 40');
  assert.equal(speakable('7.2 ÷ 0.8'), '7.2 除以 0.8');
  const parts = splitSentences('答对啦。你是怎么想到的？我们继续！真棒；加油。');
  assert.deepEqual(parts, ['答对啦。', '你是怎么想到的？', '我们继续！', '真棒；', '加油。']);
  const longSentence = '今天天气非常晴朗，微风轻轻吹过校园的操场和操场边的大树，大家都在开心地做游戏准备迎接新挑战。';
  assert.ok(splitSentences(longSentence).length >= 2, '超过 40 字的长句应按中文全角逗号拆分');
});

test('语音作答:多选题不误判为数字提交,闲聊记住喜好时去掉中文全角标点', () => {
  const multiQ = { type: 'multi', options: ['甲', '乙', '丙', '丁'], answers: [0, 1] };
  assert.equal(matchVoice(multiQ, [{ text: '1', confidence: 0.9 }]), null);
  const s = fresh();
  s.companion.memory.favorite = '';
  chatReply(s, '我最喜欢画画！', T0, 1);
  assert.equal(s.companion.memory.favorite, '画画');
});