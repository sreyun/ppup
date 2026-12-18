// 手写题目的构造函数:统一字段,自动补齐三级提示的套路部分。

// 通用选择题。hints 必须给满三级:方向提示、步骤拆解、示范讲解。
export function q(id, kp, d, stem, options, answer, hints, extra = {}) {
  return { id, kp, difficulty: d, type: 'choice', stem, options, answer, hints, mis: extra.mis || {}, ...extra };
}

// 古诗接下句。answerText 放在 options 第一个,出题时会打乱。
export function poemQ(id, kp, d, title, author, front, back, wrongs, dirHint) {
  return {
    id,
    kp,
    difficulty: d,
    type: 'choice',
    stem: `《${title}》(${author}):${front},(    )。`,
    options: [back, ...wrongs],
    answer: 0,
    shuffle: true,
    hints: [dirHint, `下一句的第一个字是“${back[0]}”。`, `《${title}》:“${front},${back}。”`],
    mis: {},
    poem: { title, author },
  };
}

// 多音字
export function polyQ(id, kp, d, ch, word, right, wrongs, why) {
  return {
    id,
    kp,
    difficulty: d,
    type: 'choice',
    stem: `“${ch}”在“${word}”里读什么?`,
    options: [right, ...wrongs],
    answer: 0,
    shuffle: true,
    hints: [`“${ch}”是多音字,读音要看它在词里是什么意思。`, why, `“${word}”的“${ch}”读 ${right}。`],
    mis: {},
  };
}

// 阅读理解:短文与题目一起显示、一起朗读
export function readQ(id, kp, d, passage, stem, options, answer, hints, extra = {}) {
  return { id, kp, difficulty: d, type: 'choice', passage, stem, options, answer, hints, mis: extra.mis || {}, read: `${passage} ${stem}`, ...extra };
}

// 英语题:speak 为需要用英语朗读的内容
export function enQ(id, kp, d, stem, options, answer, hints, speak) {
  return { id, kp, difficulty: d, type: 'choice', stem, options, answer, hints, mis: {}, lang: 'en', speak };
}
