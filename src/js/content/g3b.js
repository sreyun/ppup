// 三年级(下)课程内容:两位数乘两位数、一位小数加减、行程、年月日、统计、搭配,以及成语寓言、关联词、修改病句、阅读和英文购物与现在进行时。
import { bankQ, poemSet } from './tiny.js';

export const KNOWLEDGE_POINTS = [
  { id: 'g3b.math.mul2', subject: 'math', name: '两位数乘两位数' },
  { id: 'g3b.math.decadd', subject: 'math', name: '一位小数加减法' },
  { id: 'g3b.math.speed', subject: 'math', name: '速度、时间与路程' },
  { id: 'g3b.math.calendar', subject: 'math', name: '年、月、日与 24 时计时法' },
  { id: 'g3b.math.stats', subject: 'math', name: '条形统计图与平均数' },
  { id: 'g3b.math.match', subject: 'math', name: '搭配与可能性' },
  { id: 'g3b.chn.fable', subject: 'chn', name: '成语与寓言' },
  { id: 'g3b.chn.conj', subject: 'chn', name: '关联词' },
  { id: 'g3b.chn.sentence', subject: 'chn', name: '修改病句与标点' },
  { id: 'g3b.chn.reading', subject: 'chn', name: '阅读理解' },
  { id: 'g3b.eng.shopping', subject: 'eng', name: '食物与购物' },
  { id: 'g3b.eng.continuous', subject: 'eng', name: '现在进行时' },
  { id: 'g3b.poem.classic', subject: 'poem', name: '课内古诗' },
  { id: 'g3b.poem.ext', subject: 'poem', name: '古诗拓展' },
];

const mathSpeed = 'g3b.math.speed';
const mathCal = 'g3b.math.calendar';
const mathStats = 'g3b.math.stats';
const mathMatch = 'g3b.math.match';
const fable = 'g3b.chn.fable';
const conj = 'g3b.chn.conj';
const sent = 'g3b.chn.sentence';
const rd = 'g3b.chn.reading';
const enShop = 'g3b.eng.shopping';
const enCon = 'g3b.eng.continuous';
const po = 'g3b.poem.classic';
const px = 'g3b.poem.ext';

const qSpeed = bankQ('g3bm3', mathSpeed, '速度 × 时间 = 路程;路程 ÷ 时间 = 速度,路程 ÷ 速度 = 时间。');
const qCal = bankQ('g3bm4', mathCal, '一年 12 个月,大月 31 天,小月 30 天,平年二月 28 天、闰年二月 29 天;24 时计时法:下午时刻加 12。');
const qStats = bankQ('g3bm5', mathStats, '平均数 = 总数 ÷ 份数;条形统计图用直条的长短表示数量的多少。');
const qMatch = bankQ('g3bm6', mathMatch, '搭配要有序地数,做到不重复、不遗漏;可能性有大有小,数量多的可能性大。');
const qFable = bankQ('g3bc1', fable, '先读懂寓言故事里人物的做法和结果,再体会它想告诉我们的道理。');
const qConj = bankQ('g3bc2', conj, '填关联词前先看前后两个分句是什么关系:因果、转折、条件、递进还是并列。');
const qSent = bankQ('g3bc3', sent, '修改病句先读通句子,找一找成分是否齐全、前后是否矛盾、词语是否搭配;标点要符合语气。');
const qRd = bankQ('g3bc4', rd, '阅读时先找出短文写了小动物的什么特点,再从文中找依据,不要只凭自己的印象。');
const qShop = bankQ('g3be1', enShop, '购物用语要分清营业员和顾客说的话:Can I help you? 是“我能帮你吗”。');
const qConE = bankQ('g3be2', enCon, '现在进行时表示正在发生的事,结构是 be 动词 + 动词 ing:am/is/are + doing。');

const STORY = '小刺猬住在果园的角落里。它的背上有许多硬硬的小刺,遇到危险时,它会把身体缩成一个圆滚滚的小刺球。夜里,小刺猬出来找食物,它用尖尖的鼻子闻一闻,找到掉在地上的果子,就背着果子高高兴兴地回家了。';

export const QUESTIONS = [
  qSpeed(1, '一辆汽车每小时行 60 千米,3 小时行多少千米?', '180 千米', ['20 千米', '63 千米', '120 千米'], '路程 = 速度 × 时间 = 60 × 3 = 180(千米)。'),
  qSpeed(1, '速度 × 时间 = 什么?', '路程', ['速度', '时间', '平均数'], '速度 × 时间 = 路程。'),
  qSpeed(2, '小明每分钟走 70 米,走了 5 分钟,一共走了多少米?', '350 米', ['75 米', '14 米', '350 分钟'], '路程 = 速度 × 时间 = 70 × 5 = 350(米)。'),
  qSpeed(2, '甲地到乙地 240 千米,汽车每小时行 80 千米,几小时到达?', '3 小时', ['160 小时', '320 小时', '4 小时'], '时间 = 路程 ÷ 速度 = 240 ÷ 80 = 3(小时)。'),
  qSpeed(3, '声音每秒传播约 340 米,5 秒传播多少米?', '1700 米', ['68 米', '345 米', '170 米'], '340 × 5 = 1700(米)。'),
  qSpeed(3, '路程 ÷ 时间 = 什么?', '速度', ['时间', '路程', '总数'], '路程 ÷ 时间 = 速度。'),

  qCal(1, '一年有多少个月?', '12 个月', ['10 个月', '24 个月', '365 个月'], '一年有 12 个月。'),
  qCal(1, '平年的二月有多少天?', '28 天', ['29 天', '30 天', '31 天'], '平年二月 28 天,闰年二月 29 天。'),
  qCal(2, '闰年全年有多少天?', '366 天', ['365 天', '364 天', '360 天'], '闰年二月 29 天,全年 366 天。'),
  qCal(2, '下午 3 时用 24 时计时法表示是几时?', '15 时', ['13 时', '3 时', '18 时'], '下午时刻加 12:3 + 12 = 15(时)。'),
  qCal(3, '1 时 30 分等于多少分?', '90 分', ['130 分', '30 分', '60 分'], '1 时 = 60 分,60 + 30 = 90(分)。'),
  qCal(3, '2024 年是闰年,它的二月有多少天?', '29 天', ['28 天', '30 天', '31 天'], '闰年二月有 29 天。'),

  qStats(1, '一组数据 6、8、10,平均数是几?', '8', ['6', '9', '24'], '(6 + 8 + 10) ÷ 3 = 24 ÷ 3 = 8。'),
  qStats(1, '平均数 = 什么?', '总数 ÷ 份数', ['总数 × 份数', '总数 + 份数', '最大的数 ÷ 2'], '平均数 = 总数 ÷ 份数。'),
  qStats(2, '条形统计图中,直条越高表示数量越怎样?', '越多', ['越少', '不变', '越少或越多不一定'], '条形统计图用直条长短表示数量多少,越高数量越多。'),
  qStats(2, '某班男生 20 人,女生 18 人,全班平均分成 2 组,每组多少人?', '19 人', ['38 人', '20 人', '9 人'], '全班 20 + 18 = 38(人),38 ÷ 2 = 19(人)。'),
  qStats(3, '小明四次跳绳成绩是 120、130、140、150 下,平均每次跳多少下?', '135 下', ['130 下', '140 下', '540 下'], '(120 + 130 + 140 + 150) ÷ 4 = 540 ÷ 4 = 135(下)。'),
  qStats(3, '要清楚地表示各种图书的数量多少,用哪种统计图最合适?', '条形统计图', ['折线统计图', '扇形统计图', '统计表'], '条形统计图能直观看出各种数量的多少。'),

  qMatch(1, '3 件上衣和 2 条裤子,一共有多少种不同的搭配?', '6 种', ['5 种', '8 种', '9 种'], '每件上衣配 2 条裤子有 2 种,3 件上衣就是 3 × 2 = 6(种)。'),
  qMatch(1, '盒子里有 5 个红球和 1 个白球,任意摸一个,摸到哪种球的可能性大?', '红球', ['白球', '一样大', '不可能摸到白球'], '红球数量多,摸到红球的可能性大。'),
  qMatch(2, '用 1、2、3 三个数字组成没有重复数字的两位数,能组成几个?', '6 个', ['3 个', '9 个', '12 个'], '十位有 3 种选法,个位有 2 种选法:3 × 2 = 6(个)。'),
  qMatch(2, '抛一枚硬币,正面朝上和反面朝上的可能性怎样?', '相等', ['正面大', '反面大', '不可能'], '硬币只有正反两面,出现的机会相等。'),
  qMatch(3, '从 A、B、C 三个地点中选两个去游玩,有几种选法?', '3 种', ['6 种', '2 种', '9 种'], '分别是 AB、AC、BC,共 3 种,选两个地点不考虑顺序。'),
  qMatch(3, '4 个小朋友每两人握一次手,一共握几次?', '6 次', ['4 次', '8 次', '12 次'], '第一个人握 3 次,第二个人再握 2 次,第三个人再握 1 次:3 + 2 + 1 = 6(次)。'),

  qFable(1, '“守株待兔”告诉我们的道理是什么?', '不能心存侥幸、不劳而获', ['做事要有耐心', '要爱护小动物', '要多种庄稼'], '农夫不再种地,天天守着树桩等兔子,结果什么也得不到。'),
  qFable(1, '“拔苗助长”告诉我们什么?', '做事不能违反规律、急于求成', ['种田要多浇水', '做事要越快越好', '要多帮助别人'], '把禾苗拔高反而让它枯死了,说明急于求成会坏事。'),
  qFable(2, '“亡羊补牢”告诉我们什么?', '出了问题及时补救还不算晚', ['丢了东西就找不回来', '养羊要修好羊圈', '做事要提前准备'], '羊丢了以后修好羊圈,剩下的羊就不会再丢。'),
  qFable(2, '“刻舟求剑”讽刺的是什么样的人?', '不懂变通的人', ['做事细心的人', '喜欢宝剑的人', '会划船的人'], '船在走,剑却停在原来的地方,按记号找剑是找不到的。'),
  qFable(3, '“井底之蛙”比喻什么样的人?', '见识短浅的人', ['喜欢游泳的人', '见多识广的人', '住在井边的人'], '青蛙只能看到井口那么大的天,比喻眼界狭小。'),
  qFable(3, '“画蛇添足”告诉我们什么?', '不要做多余的事', ['画画要画完整', '蛇本来有脚', '做事要快'], '最先画完蛇的人又给它添上脚,结果反而输了。'),

  qConj(1, '(  )天气很冷,(  )他坚持晨跑。括号里填哪组关联词?', '虽然……但是……', ['因为……所以……', '只要……就……', '如果……就……'], '前后意思转折,用“虽然……但是……”。'),
  qConj(1, '(  )明天下雨,运动会(  )推迟。', '如果……就……', ['虽然……但是……', '不但……而且……', '一边……一边……'], '明天是否下雨还不确定,是假设关系,用“如果……就……”。'),
  qConj(2, '(  )你努力,(  )会进步。', '只要……就……', ['虽然……但是……', '因为……所以……', '不但……而且……'], '“努力”是条件,“进步”是结果,用“只要……就……”。'),
  qConj(2, '他(  )会画画,(  )会弹琴。', '不但……而且……', ['虽然……但是……', '因为……所以……', '如果……就……'], '会画画,还会弹琴,后面意思更进一层,用递进关系“不但……而且……”。'),
  qConj(3, '(  )他生病了,(  )没来上学。', '因为……所以……', ['虽然……但是……', '只要……就……', '不但……而且……'], '生病是原因,没来上学是结果,用“因为……所以……”。'),
  qConj(3, '这个书包(  )便宜,(  )耐用。', '既……又……', ['虽然……但是……', '因为……所以……', '如果……就……'], '“便宜”和“耐用”两个优点同时存在,是并列关系,用“既……又……”。'),

  qSent(1, '“我估计他今天一定会来。”这句话的毛病是什么?', '“估计”和“一定”前后矛盾', ['缺少主语', '用词重复', '标点错误'], '“估计”表示不确定,“一定”表示确定,前后矛盾,应删去其中一个。'),
  qSent(1, '“小鸟在枝头唱歌(  )”括号里填什么标点?', '。', ['?', '!', '、'], '这句话在陈述小鸟在做什么,语气平缓,用句号。'),
  qSent(2, '“这里的景色多美啊(  )”括号里填什么标点?', '!', ['?', '。', '，'], '“多美啊”表达强烈的赞叹,用感叹号。'),
  qSent(2, '“你吃饭了吗(  )”括号里填什么标点?', '?', ['!', '。', '，'], '这是在问别人问题,用问号。'),
  qSent(3, '“他穿着一件红上衣和一顶蓝帽子。”应该怎么修改?', '他穿着一件红上衣,戴着一顶蓝帽子。', ['他穿着一件红上衣和一顶蓝帽子,不用改。', '他穿着一件红上衣和蓝帽子。', '他戴着一件红上衣和一顶蓝帽子。'], '帽子和上衣的动词要分别搭配:穿衣服、戴帽子。'),
  qSent(3, '下面哪一句没有语病?', '我们要养成讲卫生的好习惯。', ['我估计他今天一定会来。', '他穿着一件红上衣和一顶蓝帽子。', '在操场上快乐地做游戏。'], '“我们要养成讲卫生的好习惯。”最通顺;另外三句分别有前后矛盾(“估计”与“一定”)、搭配不当(“穿帽子”)和缺少主语的毛病。'),

  qRd(1, '小刺猬住在哪里?', '果园的角落里', ['山洞里', '大树上', '小溪边'], '短文第一句写“小刺猬住在果园的角落里”。', { passage: STORY }),
  qRd(1, '小刺猬遇到危险时会怎么做?', '缩成小刺球', ['飞快地逃跑', '大声叫喊', '躲进水里'], '“它会把身体缩成一个圆滚滚的小刺球”。', { passage: STORY }),
  qRd(2, '小刺猬什么时候出来找食物?', '夜里', ['早上', '中午', '下午'], '“夜里,小刺猬出来找食物”。', { passage: STORY }),
  qRd(2, '小刺猬用什么闻气味?', '尖尖的鼻子', ['大大的眼睛', '长长的耳朵', '小小的嘴巴'], '“它用尖尖的鼻子闻一闻”。', { passage: STORY }),
  qRd(3, '小刺猬找到什么背回家?', '掉在地上的果子', ['田里的青菜', '树上的叶子', '河里的鱼'], '“找到掉在地上的果子,就背着果子高高兴兴地回家了”。', { passage: STORY }),
  qRd(3, '从短文看,小刺猬背上的硬刺有什么作用?', '保护自己', ['帮助跑步', '用来游泳', '用来唱歌'], '遇到危险时缩成小刺球,硬刺能保护自己。', { passage: STORY }),

  qShop(1, '“超市”的英语是哪一个?', 'supermarket', ['library', 'hospital', 'park'], 'supermarket 是超市。', { lang: 'en', speak: 'supermarket' }),
  qShop(1, '“果汁”的英语是哪一个?', 'juice', ['bread', 'egg', 'water'], 'juice 是果汁。', { lang: 'en', speak: 'juice' }),
  qShop(2, '“鸡蛋”的英语是哪一个?', 'egg', ['apple', 'bread', 'juice'], 'egg 是鸡蛋。', { lang: 'en', speak: 'egg' }),
  qShop(2, '“How much is it?”是在问什么?', '多少钱', ['几岁了', '什么颜色', '在哪里'], 'How much 问价钱,is it 指“它”。', { lang: 'en', speak: 'How much is it?' }),
  qShop(3, '“I’d like some apples.”是什么意思?', '我想要一些苹果。', ['我喜欢看苹果。', '我有一些苹果。', '这些苹果多少钱?'], 'I’d like… 是“我想要……”。', { lang: 'en', speak: 'I’d like some apples.' }),
  qShop(3, '在商店里,营业员想问“我能帮你吗?”用英语怎么说?', 'Can I help you?', ['How much is it?', 'What’s this?', 'Where are you?'], 'Can I help you? 是“我能帮你吗?”', { lang: 'en', speak: 'Can I help you?' }),

  qConE(1, 'Look! She ___ dancing.', 'is', ['am', 'are', 'be'], '主语 She 是第三人称单数,现在进行时用 is。', { lang: 'en', speak: 'Look! She is dancing.' }),
  qConE(1, 'They ___ playing basketball now.', 'are', ['am', 'is', 'be'], '主语 They 是复数,be 动词用 are。', { lang: 'en', speak: 'They are playing basketball now.' }),
  qConE(2, 'I ___ reading a book.', 'am', ['is', 'are', 'be'], '主语 I 用 am。', { lang: 'en', speak: 'I am reading a book.' }),
  qConE(2, '___ he running? Yes, he is.', 'Is', ['Am', 'Are', 'Do'], '主语 he 是第三人称单数,be 动词用 Is。', { lang: 'en', speak: 'Is he running? Yes, he is.' }),
  qConE(3, 'What ___ you doing? I’m drawing.', 'are', ['am', 'is', 'do'], '主语 you 用 are。', { lang: 'en', speak: 'What are you doing? I’m drawing.' }),
  qConE(3, 'We are ___ (swim) in the pool.', 'swimming', ['swiming', 'swims', 'swam'], 'swim 变 ing 形式要双写 m 再加 ing,即 swimming。', { lang: 'en', speak: 'We are swimming in the pool.' }),

  ...poemSet({
    prefix: 'g3bp',
    kp: po,
    rule: '先读整首诗,想象春天的颜色和画面,再根据上一句的意思和押韵选出下一句。',
    diffs: [1, 2, 2, 3, 3, 4],
    poems: [
      { title: '绝句', author: '唐·杜甫', lines: ['迟日江山丽', '春风花草香', '泥融飞燕子', '沙暖睡鸳鸯'], hint: '泥土湿软,燕子飞来飞去衔泥筑巢;沙滩温暖,鸳鸯在睡觉。' },
      { title: '惠崇春江晚景', author: '宋·苏轼', lines: ['竹外桃花三两枝', '春江水暖鸭先知', '蒌蒿满地芦芽短', '正是河豚欲上时'], hint: '江水变暖,谁最先知道?鸭子在水里游。' },
    ],
  }),
  ...poemSet({
    prefix: 'g3bx',
    kp: px,
    rule: '先读懂词句写的是什么季节、什么地方,再顺着画面和押韵选出下一句。',
    diffs: [1, 2, 2, 3, 3, 4],
    poems: [
      { title: '忆江南', author: '唐·白居易', lines: ['江南好', '风景旧曾谙', '日出江花红胜火', '春来江水绿如蓝', '能不忆江南'], hint: '太阳出来时江边的花比火还红,春天江水绿得像蓝草。' },
      { title: '大林寺桃花', author: '唐·白居易', lines: ['人间四月芳菲尽', '山寺桃花始盛开', '长恨春归无觅处', '不知转入此中来'], hint: '山下四月的花都谢了,山寺里的桃花却刚刚盛开。' },
    ],
  }),
];

export const REGIONS = [
  {
    id: 'math', name: '数塔城', subject: '数学', color: '#3b5bdb', chapter: '第二章 行程与年月之谜',
    stages: [
      { id: 'g3b-math-1', name: '乘法大厅', kps: ['g3b.math.mul2'], monsters: ['进位小妖', '乘号捣蛋鬼', '进位小妖'] },
      { id: 'g3b-math-2', name: '小数车站', kps: ['g3b.math.decadd'], monsters: ['小数点精', '错位鬼', '小数点精'] },
      { id: 'g3b-math-3', name: '行程大道', kps: ['g3b.math.speed'], monsters: ['慢吞吞怪', '追风小妖', '慢吞吞怪'] },
      { id: 'g3b-math-4', name: '日历钟楼', kps: ['g3b.math.calendar'], monsters: ['乱日历精', '少一天怪', '乱日历精'] },
      { id: 'g3b-math-5', name: '数据瞭望台', kps: ['g3b.math.stats'], monsters: ['平均数迷雾', '乱直条怪', '平均数迷雾'] },
      { id: 'g3b-math-6', name: '搭配魔方', kps: ['g3b.math.match'], monsters: ['漏配小妖', '重复小怪', '漏配小妖'] },
      { id: 'g3b-math-boss', name: 'Boss:行程数据守卫', kps: ['g3b.math.mul2', 'g3b.math.speed', 'g3b.math.calendar', 'g3b.math.stats'], boss: '行程数据守卫·乱时间' },
    ],
  },
  {
    id: 'chn', name: '墨香林', subject: '语文', color: '#2f9e6e', chapter: '第四章 寓言与刺猬',
    stages: [
      { id: 'g3b-chn-1', name: '寓言石阶', kps: ['g3b.chn.fable'], monsters: ['寓言迷糊怪', '道理捣蛋鬼', '寓言迷糊怪'] },
      { id: 'g3b-chn-2', name: '关联词桥', kps: ['g3b.chn.conj'], monsters: ['断桥怪', '接错线精', '断桥怪'] },
      { id: 'g3b-chn-3', name: '病句诊所', kps: ['g3b.chn.sentence'], monsters: ['病句藤', '标点精', '病句藤'] },
      { id: 'g3b-chn-4', name: '刺猬果园', kps: ['g3b.chn.reading'], monsters: ['跳行书虫', '糊涂书虫', '跳行书虫'] },
      { id: 'g3b-chn-boss', name: 'Boss:寓言书灵', kps: ['g3b.chn.fable', 'g3b.chn.conj', 'g3b.chn.sentence'], boss: '寓言书灵·乱道理' },
    ],
  },
  {
    id: 'eng', name: '彩虹港', subject: '英语', color: '#e8590c', chapter: '第三章 购物码头',
    stages: [
      { id: 'g3b-eng-1', name: '购物集市', kps: ['g3b.eng.shopping'], monsters: ['单词水母', '价钱鹦鹉', '单词水母'] },
      { id: 'g3b-eng-2', name: '进行时灯塔', kps: ['g3b.eng.continuous'], monsters: ['时态螃蟹', 'ing海鸥', '时态螃蟹'] },
      { id: 'g3b-eng-boss', name: 'Boss:购物港船长', kps: ['g3b.eng.shopping', 'g3b.eng.continuous'], boss: '购物港船长·乱时态' },
    ],
  },
  {
    id: 'poem', name: '诗仙阁', subject: '古诗词', color: '#7048e8', chapter: '第三章 春江诗卷',
    stages: [
      { id: 'g3b-poem-1', name: '春江诗廊', kps: ['g3b.poem.classic'], monsters: ['缺句卷轴', '墨点小妖', '缺句卷轴'] },
      { id: 'g3b-poem-2', name: '江南诗台', kps: ['g3b.poem.ext'], monsters: ['桃花书灵', '墨点小妖', '桃花书灵'] },
      { id: 'g3b-poem-boss', name: 'Boss:春江诗灵', kps: ['g3b.poem.classic', 'g3b.poem.ext'], boss: '春江诗灵·忘忘' },
    ],
  },
];
