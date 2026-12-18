// 拟人化导师(墨老师)与伙伴(小星):台词库、按情境选句、7 天不重复、玩家记忆、语音闲聊。
// 一期只用台词库和规则;大模型自由提问在二期接入,接入后仍先查台词与预写答案。
import { dayKey, DAY, pick } from './util.js';
import { kpName } from './content/index.js';
import { weakestKps, dueWrongs } from './engine.js';

export const CHARACTERS = {
  tutor: { id: 'tutor', name: '墨老师', role: '导师', age: '约 26 岁' },
  star: { id: 'star', name: '小星', role: '伙伴', age: '与你同龄' },
  sword: { id: 'sword', name: '红缨', role: '星剑士', age: '14 岁' },
  shield: { id: 'shield', name: '石磊', role: '盾卫骑士', age: '15 岁' },
  medic: { id: 'medic', name: '苏叶', role: '灵药师', age: '13 岁' },
};

// 台词库:每条 [文本, 表情]。low/high 为小星在低年级、中高年级的两种说法。
// 占位:{name} 昵称,{kp} 知识点,{fav} 喜欢的东西,{n} 数字,{fact} 记住的事
const LINES = {
  tutor: {
    greet_first: [
      ['你好呀,{name}。我是墨老师,星光大陆里的一个角色,由程序来扮演。以后我陪你一起闯关,有不懂的随时问我。', 'happy'],
    ],
    greet_memory: [
      ['{name},又见面啦。上次你练了“{kp}”,今天要不要把它练得更熟一点?', 'happy'],
      ['欢迎回来,{name}。我还记得你喜欢{fav}呢,说不定今天的怪物里也藏着{fav}哦。', 'playful'],
      ['{name},上次你赶走了好几只怪,真不错。今天我们接着来,好不好?', 'proud'],
      ['你来啦,{name}。名册里还有 {n} 只逃跑的怪在等你,我们找机会收拾它们。', 'encourage'],
    ],
    greet_plain: [
      ['{name},你好呀。今天想从哪里开始?', 'happy'],
      ['欢迎来到星光大陆,{name}。先看看今天的三个小目标吧。', 'encourage'],
      ['嗨,{name}。今天的星光大陆天气晴朗,很适合闯关哦。', 'playful'],
    ],
    wrong_first: [
      ['嗯,我们再看看。', 'think'],
      ['别着急,这里藏着一个小陷阱哦。', 'think'],
      ['来,先停一停想一想。', 'encourage'],
      ['差一点点啦。', 'encourage'],
      ['这一步有点绕,我们慢慢来。', 'encourage'],
    ],
    wrong_second: [
      ['没关系,我们一起一步一步看。', 'encourage'],
      ['这只怪确实有点狡猾,我来示范一遍,你看好哦。', 'serious'],
      ['来,看看我是怎么想的。', 'think'],
      ['不要紧,弄明白比答对更重要。', 'encourage'],
    ],
    ask_why: [
      ['答对啦。{name},你是怎么想到的呀?', 'think'],
      ['很好。说说看,你用了什么方法?', 'think'],
      ['漂亮。我有点好奇,你是怎么做出来的?', 'playful'],
    ],
    praise_process: [
      ['你刚才把题读完了才动手,这个习惯真好。', 'proud'],
      ['你没有着急,一步一步算出来了,我很喜欢。', 'proud'],
      ['会用学过的方法,这就是真正学会啦。', 'happy'],
    ],
    boss_intro: [
      ['前面就是本章的 Boss 啦。它最怕你把“{kp}”练熟,打中它的弱点伤害翻倍哦。', 'serious'],
      ['Boss 要来了。别紧张,我们之前练过的方法都用得上。', 'encourage'],
    ],
    review_intro: [
      ['这只怪上次从你手里溜走了。这回它换了个样子,看看你还认不认得它。', 'playful'],
      ['老对手回来啦。还记得上次是在哪里卡住的吗?', 'think'],
    ],
    frustrated: [
      ['这几只怪确实难缠。我们换一种讲法,也把难度调低一点。', 'encourage'],
      ['卡住是很正常的事,连大科学家也会卡住。我们先慢下来。', 'encourage'],
    ],
    closing: [
      ['今天你练了 {n} 个知识点,很棒哦。让眼睛休息一下,明天见。', 'happy'],
      ['今天就到这里吧。把今天学的讲给家里人听听,看看能不能考倒他们。明天见。', 'playful'],
      ['学得很认真呢。去活动活动身体吧,明天我们再去见下一个对手。', 'happy'],
    ],
    time_up: [['{name},今天的学习时间到啦。我们先休息,明天接着来。', 'serious']],
    out_of_window: [['现在是休息时间哦,星光大陆的大门 {n} 点再打开。好好休息。', 'serious']],
  },
  star: {
    battle_start: {
      low: [['冲呀!题目我来帮你读哦。', 'happy'], ['怪物来啦,我们一起打败它!', 'playful'], ['我准备好啦,你呢?', 'happy'], ['嘿嘿,这一关我有好预感!', 'playful']],
      high: [['走,开干。题我先帮你念一遍。', 'playful'], ['这一关我有预感,你能拿三星。', 'happy'], ['来吧,让它见识一下我们的厉害。', 'playful'], ['深呼吸,稳稳地打。', 'encourage']],
    },
    correct: {
      low: [['对啦!', 'happy'], ['哇,好厉害!', 'surprise'], ['打中啦!', 'happy'], ['哇哦,你算得好快呀。', 'surprise'], ['耶,就是这个!', 'happy'], ['嘿嘿,怪物吓了一跳!', 'playful']],
      high: [['漂亮!', 'happy'], ['稳。', 'proud'], ['这招帅。', 'playful'], ['正中要害。', 'happy'], ['我就知道你行。', 'proud'], ['干净利落!', 'happy']],
    },
    combo: {
      low: [['连对 {n} 题啦!你停不下来了!', 'surprise'], ['{n} 连击!怪物都吓呆啦。', 'playful']],
      high: [['{n} 连击,手感来了。', 'proud'], ['{n} 题连对,要不要挑战难一点的?', 'playful']],
    },
    wrong_first: {
      low: [['哎呀,再想想!', 'worry'], ['没事没事,还有一次机会哦。', 'encourage'], ['嗯……好像哪里不对。', 'think']],
      high: [['不急,再看一眼。', 'encourage'], ['差一点,墨老师有话说。', 'think'], ['嗯?再琢磨琢磨。', 'think']],
    },
    flee: {
      low: [['它跑掉啦!别担心,我记住它的样子了,下次抓住它。', 'worry'], ['让它先跑,过几天我们再找它算账!', 'playful']],
      high: [['溜了。没事,我把它记进名册了。', 'serious'], ['让它跑。过几天它还会回来,到时候我们准备好了。', 'playful']],
    },
    stage_clear: {
      low: [['我们赢啦!', 'happy'], ['太棒啦,这一关我们打通了!', 'proud'], ['耶!给你一个大大的击掌!', 'playful']],
      high: [['通关!这一关你打得很干净。', 'proud'], ['搞定,下一关。', 'happy'], ['赢了。说实话,刚才那几题真不简单。', 'proud']],
    },
    stage_retreat: {
      low: [['我们先回营地休息一下,一会儿再来,怪物跑不掉的。', 'encourage']],
      high: [['先撤回营地整顿一下,刚才错的题我们看一遍再来。', 'encourage']],
    },
    idle: { low: [['要不要我把题再读一遍呀?', 'think']], high: [['需要我再念一遍题吗?', 'think']] },
    rapid: { low: [['等等等等,我还没看清题呢!', 'surprise']], high: [['慢点慢点,题还没看完呢。', 'surprise']] },
    frustrated: {
      low: [['这几只怪真难缠,我刚才也想错了。我们一起慢慢来,好吗?', 'worry']],
      high: [['这几只怪确实难缠。我第一次碰到也被打懵了。', 'worry']],
    },
    guess: {
      low: [['我觉得是“{opt}”……对吗?你帮我看看呀。', 'think']],
      high: [['我猜是“{opt}”,不太确定,你来判断。', 'think']],
    },
    guess_right: { low: [['原来是我错了!谢谢你教我。', 'happy']], high: [['我被你教会了,这个我记住了。', 'happy']] },
    guess_wrong_agree: {
      low: [['哎呀,我们俩都想错了。听听墨老师怎么说吧。', 'worry']],
      high: [['看来我把你带偏了,抱歉。听墨老师讲讲。', 'worry']],
    },
    eye_break: {
      low: [['休息一下下!看看窗外最远的地方,我们一起数到 20。', 'happy']],
      high: [['眼睛休息时间。看看窗外远处,20 秒就好。', 'happy']],
    },
    free_time: {
      low: [['还有一点时间,你想去商城看看,还是再打一关?你来定哦。', 'happy']],
      high: [['还剩点时间。去商城逛逛,还是再挑战一关?听你的。', 'playful']],
    },
    level_up: { low: [['你升到 {n} 级啦!', 'surprise']], high: [['升级了,{n} 级。', 'proud']] },
    defeated: { low: [['这只怪被你永远赶走啦!', 'proud']], high: [['这只怪彻底解决了。', 'proud']] },
  },
};

// 7 天内说过的话不重复;都用过了就选最久没说的那句
const NO_REPEAT = 7 * DAY;

function linesFor(role, scene, band) {
  const set = LINES[role] && LINES[role][scene];
  if (!set) return [];
  return Array.isArray(set) ? set : set[band] || set.low;
}

function fill(text, vars) {
  return text.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined && vars[k] !== '' ? String(vars[k]) : '…'));
}

export function say(save, role, scene, vars, now) {
  const band = save.profile.grade <= 2 ? 'low' : 'high';
  const list = linesFor(role, scene, band);
  if (!list.length) return null;
  const used = save.companion.usedLines;
  const scored = list.map((l, i) => ({ l, id: `${role}.${scene}.${band}.${i}`, t: used[`${role}.${scene}.${band}.${i}`] || 0 }));
  const fresh = scored.filter((s) => !s.t || now - s.t > NO_REPEAT);
  const chosen = fresh.length ? fresh[Math.floor(Math.random() * fresh.length)] : scored.sort((a, b) => a.t - b.t)[0];
  used[chosen.id] = now;
  const text = fill(chosen.l[0], { name: save.profile.nickname, ...vars });
  logDialogue(save, role, text, 'script', now);
  return { role, text, emotion: chosen.l[1] };
}

export function logDialogue(save, role, text, source, now) {
  save.dialogueLog.push({ t: now, role, text, source });
  if (save.dialogueLog.length > 400) save.dialogueLog.splice(0, save.dialogueLog.length - 400);
}

// 开场:必须引用一条记忆(上次学的、喜欢的东西、名册里的怪),没有记忆时用普通问候
export function openingLine(save, now) {
  const firstTime = !save.companion.memory.lastSummary && !Object.keys(save.mastery).length;
  if (firstTime) return say(save, 'tutor', 'greet_first', {}, now);
  const mem = save.companion.memory;
  const options = [];
  const weak = weakestKps(save, 1)[0];
  if (weak) options.push({ kp: weak.name });
  if (mem.favorite) options.push({ fav: mem.favorite });
  const due = dueWrongs(save, now, save.profile.grade).length;
  if (due) options.push({ n: due });
  if (!options.length) return say(save, 'tutor', 'greet_plain', {}, now);
  const v = pick(Math.random, options);
  // 只用能填满占位的那几句
  const band = 'low';
  const all = linesFor('tutor', 'greet_memory', band);
  const fit = all.findIndex((l) => (v.kp && l[0].includes('{kp}')) || (v.fav && l[0].includes('{fav}')) || (v.n && l[0].includes('{n}')));
  if (fit >= 0) {
    const id = `tutor.greet_memory.${band}.${fit}`;
    save.companion.usedLines[id] = now;
    const text = fill(all[fit][0], { name: save.profile.nickname, ...v });
    logDialogue(save, 'tutor', text, 'script', now);
    return { role: 'tutor', text, emotion: all[fit][1] };
  }
  return say(save, 'tutor', 'greet_plain', {}, now);
}

// 一节结束时记下摘要,下次开场时引用
export function rememberSession(save, now, learnedKps) {
  save.companion.memory.lastSummary = { day: dayKey(now), kps: learnedKps };
}

// ---------------- 语音闲聊与记忆 ----------------
// 不写入记忆的敏感内容:住址、电话、学校全名、健康状况等
const SENSITIVE = /(住在|地址|电话|手机号|号码|密码|小区|门牌|医院|生病|吃药|身份证)/;
const DISTRESS = /(被欺负|欺负我|打我|好害怕|不想活|很难过|伤心|没人喜欢我|讨厌自己)/;
const SELF_DOWN = /(我好笨|我很笨|我太笨|我不想学|学不会|我是笨蛋)/;
const ASK_REAL = /(你是真人|你是人吗|你是机器人|你是不是人|你是真的吗)/;

export function chatReply(save, rawText, now, round) {
  const text = rawText.trim();
  const name = save.profile.nickname;
  const reply = (t, emotion = 'happy', extra = {}) => {
    logDialogue(save, 'star', t, 'script', now);
    return { role: 'star', text: t, emotion, ...extra };
  };
  logDialogue(save, 'child', text, 'voice', now);

  if (DISTRESS.test(text)) {
    return reply('这件事很重要。请你马上告诉爸爸妈妈或者老师,他们会帮你的。我也会一直在这里陪你学习。', 'worry', { flag: 'distress' });
  }
  if (SELF_DOWN.test(text)) {
    return reply(`你一点也不笨,${name}。你今天已经赶走了好几只怪,这就是进步。要不要先休息一下?`, 'encourage', { flag: 'self_down' });
  }
  if (ASK_REAL.test(text)) {
    return reply('我是星光大陆里的角色,是由程序扮演的,不是真人。不过你说的话我都会认真听。', 'serious');
  }
  if (SENSITIVE.test(text)) {
    return reply('这个是你的私人信息,不用告诉我哦。我们聊点别的吧!', 'serious');
  }
  const like = text.match(/我(?:最)?(?:喜欢|爱)(.{1,12})/);
  if (like) {
    const thing = like[1].replace(/[。!!,,?? ]+$/, '');
    rememberFact(save, `喜欢${thing}`, now);
    if (!save.companion.memory.favorite) save.companion.memory.favorite = thing;
    return reply(`原来你喜欢${thing}!我记住啦,下次见面我还会问你。`, 'happy');
  }
  const today = text.match(/今天(.{2,20})/);
  if (today) {
    rememberFact(save, `今天${today[1]}`, now);
    return reply(`今天${today[1]}?听起来好有意思,下次再讲给我听更多吧。`, 'surprise');
  }
  if (/(你好|嗨|哈喽|hello)/i.test(text)) return reply(`你好呀,${name}!今天想先打哪只怪?`, 'happy');
  if (/(为什么|怎么|是什么)/.test(text)) {
    return reply('这个问题问得好!答题的时候点“为什么”,墨老师会仔细讲。自由提问要等下一个版本才开放。', 'think');
  }
  if (round >= 3) return reply('我们聊了好一会儿啦,去闯一关吧,回来再接着聊!', 'playful', { end: true });
  return reply(pick(Math.random, ['嗯嗯,我在听。', `真的吗?${name},再多说一点。`, '哈哈,你说得真有意思。']), 'playful');
}

export function rememberFact(save, fact, now) {
  if (SENSITIVE.test(fact)) return false;
  const facts = save.companion.memory.facts;
  facts.push({ t: now, text: fact });
  if (facts.length > 30) facts.splice(0, facts.length - 30);
  return true;
}

// 根据答题行为判断情绪(只看行为,不用摄像头或麦克风检测情绪)
export function detectMood(run) {
  if (run.streakWrong >= 3) return 'frustrated';
  if (run.fastStreak >= 3) return 'rapid';
  if (run.streakRight >= 5 && run.streakRight % 5 === 0) return 'flow';
  return null;
}

export function kpLabel(save, kp) {
  return kpName(save.profile.grade, kp);
}
