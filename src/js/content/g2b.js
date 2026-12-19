// 二年级(下)课程内容:有余数除法、三位数加减、千以内数、克与千克、方向位置、时分秒,以及多音字、近反义词、句子、阅读和英文食物天气。
import { bankQ, poemSet } from './tiny.js';

export const KNOWLEDGE_POINTS = [
  { id: 'g2b.math.thousand', subject: 'math', name: '千以内数的认识' },
  { id: 'g2b.math.divrem', subject: 'math', name: '有余数的除法' },
  { id: 'g2b.math.addsub1000', subject: 'math', name: '三位数加减法' },
  { id: 'g2b.math.mass', subject: 'math', name: '克与千克' },
  { id: 'g2b.math.geo', subject: 'math', name: '方向与位置' },
  { id: 'g2b.math.time2', subject: 'math', name: '时、分、秒' },
  { id: 'g2b.chn.poly', subject: 'chn', name: '多音字' },
  { id: 'g2b.chn.words', subject: 'chn', name: '近反义词与量词' },
  { id: 'g2b.chn.sentence', subject: 'chn', name: '句子与标点' },
  { id: 'g2b.chn.reading', subject: 'chn', name: '短文阅读' },
  { id: 'g2b.eng.food', subject: 'eng', name: '食物与天气' },
  { id: 'g2b.eng.sentences', subject: 'eng', name: '日常句型' },
  { id: 'g2b.poem.classic', subject: 'poem', name: '课内古诗' },
  { id: 'g2b.poem.ext', subject: 'poem', name: '古诗拓展' },
];

const mathThousand = 'g2b.math.thousand';
const mathMass = 'g2b.math.mass';
const mathGeo = 'g2b.math.geo';
const mathTime = 'g2b.math.time2';
const poly = 'g2b.chn.poly';
const words = 'g2b.chn.words';
const sent = 'g2b.chn.sentence';
const rd = 'g2b.chn.reading';
const enF = 'g2b.eng.food';
const enS = 'g2b.eng.sentences';
const po = 'g2b.poem.classic';
const px = 'g2b.poem.ext';

const qThousand = bankQ('g2bm1', mathThousand, '从右往左依次是个位、十位、百位:几个百、几个十、几个一合起来就是几百几十几。');
const qMass = bankQ('g2bm4', mathMass, '称较轻的物品用克作单位,称较重的物品用千克作单位;1 千克 = 1000 克。');
const qGeo = bankQ('g2bm5', mathGeo, '方向有东、南、西、北:东与西相对,南与北相对;面向东时,左边是北,右边是南。');
const qTime = bankQ('g2bm6', mathTime, '1 时 = 60 分,1 分 = 60 秒;计算经过时间可以用结束时刻减开始时刻。');
const qPoly = bankQ('g2bc1', poly, '多音字要根据它在词语里的意思来确定读音,不能只看字形。');
const qWords = bankQ('g2bc2', words, '近义词意思相近,反义词意思相反;量词要和名词正确搭配。');
const qSent = bankQ('g2bc3', sent, '完整的句子要说清楚“谁做什么”或“什么怎么样”;标点要根据句子的语气来选。');
const qRd = bankQ('g2bc4', rd, '读短文时先找每一段写的是谁、在做什么,再回到问题附近找答案。');
const qFood = bankQ('g2be1', enF, '把食物、天气单词和图片或生活场景对应起来记忆。');
const qSentE = bankQ('g2be2', enS, '日常对话要分清问句和答句:问名字用 What’s your name,问年龄用 How old are you。');

const STORY = '春天来了,柳树吐出嫩绿的新芽。小燕子从南方飞回来,在屋檐下忙着筑巢。它一口一口地衔来泥巴和草茎,过了几天,一个结实的鸟窝就建好了。小燕子站在窝边,快活地唱起歌来。';

export const QUESTIONS = [
  qThousand(1, '356 里面有 3 个百、几个十和 6 个一?', '5 个十', ['6 个十', '3 个十', '50 个十'], '356 的十位是 5,表示 5 个十。'),
  qThousand(1, '由 7 个百和 4 个一组成的数是多少?', '704', ['740', '74', '407'], '百位是 7,十位没有用 0 占位,个位是 4,写作 704。'),
  qThousand(2, '八百零五写作哪个数?', '805', ['850', '8005', '85'], '百位 8,十位 0,个位 5,写作 805。'),
  qThousand(2, '最大的三位数是多少?', '999', ['1000', '998', '900'], '三位数的每一位最大都是 9,所以是 999。'),
  qThousand(3, '比 499 多 1 的数是多少?', '500', ['498', '501', '490'], '499 再添 1,个位满十向十位进 1,十位满十向百位进 1,得 500。'),
  qThousand(3, '在 608、680、806 中,最大的数是多少?', '806', ['608', '680', '一样大'], '先比百位,8 最大,所以 806 最大。'),

  qMass(1, '1 千克等于多少克?', '1000 克', ['100 克', '10 克', '10 千克'], '1 千克 = 1000 克。'),
  qMass(1, '一枚 1 元硬币大约重 6(  ),括号里填什么单位?', '克', ['千克', '米', '厘米'], '硬币很轻,用克作单位。'),
  qMass(2, '一袋大米重 25(  ),括号里填什么单位?', '千克', ['克', '米', '元'], '一袋大米比较重,用千克作单位。'),
  qMass(2, '2 千克等于多少克?', '2000 克', ['200 克', '20 克', '20000 克'], '1 千克 = 1000 克,2 千克 = 2000 克。'),
  qMass(3, '500 克 + 500 克等于多少千克?', '1 千克', ['10 千克', '100 克', '2 千克'], '500 克 + 500 克 = 1000 克,1000 克 = 1 千克。'),
  qMass(3, '1 千克铁块和 1000 克棉花相比,哪个重?', '一样重', ['铁块重', '棉花重', '无法比较'], '1000 克 = 1 千克,它们的质量都是 1 千克,所以一样重。'),

  qGeo(1, '早晨面向太阳,前面是东,后面是哪个方向?', '西', ['南', '北', '东'], '东和西相对,面向东时后面是西。'),
  qGeo(1, '面向东时,左边是哪个方向?', '北', ['南', '西', '东'], '面向东时,左边是北,右边是南。'),
  qGeo(2, '地图上通常是“上北下南、左西右东”,右边是哪个方向?', '东', ['西', '南', '北'], '地图上右边表示东。'),
  qGeo(2, '面向南时,后面是哪个方向?', '北', ['南', '东', '西'], '南和北相对,面向南时后面是北。'),
  qGeo(3, '书店在学校的东面,学校在书店的哪个方向?', '西面', ['东面', '南面', '北面'], '东和西相对,书店在学校的东面,学校就在书店的西面。'),
  qGeo(3, '小华家在公园的北面,公园在小华家的哪个方向?', '南面', ['北面', '东面', '西面'], '北和南相对,小华家在公园北面,公园就在小华家南面。'),

  qTime(1, '1 分等于多少秒?', '60 秒', ['30 秒', '100 秒', '10 秒'], '1 分 = 60 秒。'),
  qTime(1, '1 时等于多少分?', '60 分', ['30 分', '100 分', '24 分'], '1 时 = 60 分。'),
  qTime(2, '分针从 12 走到 6,经过多少分钟?', '30 分钟', ['6 分钟', '60 分钟', '15 分钟'], '分针走 1 大格是 5 分钟,从 12 到 6 走了 6 大格,5 × 6 = 30 分钟。'),
  qTime(2, '钟面上时针走 1 大格,经过多长时间?', '1 小时', ['5 分钟', '1 分钟', '30 分钟'], '时针走 1 大格是 1 小时。'),
  qTime(3, '小明 8:00 到校,8:15 开始上课,中间经过了多长时间?', '15 分钟', ['8 分钟', '30 分钟', '5 分钟'], '8 时 15 分 - 8 时 = 15 分钟。'),
  qTime(3, '跑 100 米大约用 20(  ),括号里填什么单位?', '秒', ['分', '时', '千克'], '跑 100 米时间很短,大约 20 秒。'),

  qPoly(1, '“长”在“长大”中读什么?', 'zhǎng', ['cháng', 'zhāng', 'chàng'], '“长大”是生长、变大的意思,读 zhǎng。'),
  qPoly(1, '“音乐”的“乐”读什么?', 'yuè', ['lè', 'yào', 'luè'], '“音乐”和声音有关,读 yuè。'),
  qPoly(2, '“快乐”的“乐”读什么?', 'lè', ['yuè', 'yào', 'luò'], '“快乐”表示高兴,读 lè。'),
  qPoly(2, '“银行”的“行”读什么?', 'háng', ['xíng', 'hàng', 'xìng'], '“银行”是办理存钱取钱的地方,读 háng。'),
  qPoly(3, '“行走”的“行”读什么?', 'xíng', ['háng', 'hàng', 'xìng'], '“行走”表示走路,读 xíng。'),
  qPoly(3, '“种树”的“种”读什么?', 'zhòng', ['zhǒng', 'zhōng', 'chóng'], '“种树”是动作,表示栽种,读 zhòng。'),

  qWords(1, '“高兴”的近义词是哪一个?', '快乐', ['难过', '生气', '伤心'], '高兴和快乐意思相近。'),
  qWords(1, '“寒冷”的反义词是哪一个?', '炎热', ['凉爽', '冰冷', '温暖'], '寒冷和炎热意思相反,一个很冷一个很热。'),
  qWords(2, '“复杂”的反义词是哪一个?', '简单', ['容易', '方便', '普通'], '复杂和简单意思相反。'),
  qWords(2, '一(  )鲜花,括号里填什么量词?', '束', ['匹', '条', '张'], '成把的鲜花用“束”:一束鲜花。'),
  qWords(3, '一(  )骏马,括号里填什么量词?', '匹', ['束', '幅', '朵'], '马用“匹”:一匹骏马。'),
  qWords(3, '一(  )图画,括号里填什么量词?', '幅', ['匹', '束', '条'], '图画用“幅”:一幅图画。'),

  qSent(1, '“你今天怎么没来上学(  )”括号里填什么标点?', '?', ['。', '!', '、'], '这句话是在问别人问题,用问号。'),
  qSent(1, '“这里的风景真美啊(  )”括号里填什么标点?', '!', ['?', '。', ','], '这句话表达很强烈的赞叹,用感叹号。'),
  qSent(2, '把词语排成一句通顺的话:星期天 / 我们 / 去 / 公园', '星期天我们去公园', ['我们去星期天公园', '公园去我们星期天', '星期天公园去我们'], '先说时间“星期天”,再说“谁”我们去“哪里”公园。'),
  qSent(2, '“弯弯的月亮像(  )。”括号里填哪个词最合适?', '小船', ['太阳', '石头', '房子'], '弯弯的月亮和小船的形状很像。'),
  qSent(3, '下面哪一句用了比喻?', '天上的云朵像棉花糖。', ['白云在天上飘。', '我吃了一个棉花糖。', '今天天气真好。'], '比喻句要把一种事物比作另一种相似的事物,句中有“像”。'),
  qSent(3, '“我每天早上七点起床(  )”括号里填什么标点?', '。', ['?', '!', '、'], '这句话只是平静地陈述一件事,用句号。'),

  qRd(1, '春天来了,柳树吐出了什么?', '嫩绿的新芽', ['红红的花朵', '金黄的叶子', '甜甜的果子'], '“柳树吐出嫩绿的新芽”。', { passage: STORY }),
  qRd(1, '小燕子从哪里飞回来?', '南方', ['北方', '东方', '西方'], '“小燕子从南方飞回来”。', { passage: STORY }),
  qRd(2, '小燕子忙着做什么?', '筑巢', ['找食物', '唱歌', '捉虫子'], '“在屋檐下忙着筑巢”。', { passage: STORY }),
  qRd(2, '小燕子用什么建鸟窝?', '泥巴和草茎', ['树枝和石头', '羽毛和棉花', '树叶和花瓣'], '“衔来泥巴和草茎”。', { passage: STORY }),
  qRd(3, '过了几天,鸟窝怎么样了?', '建好了', ['倒了', '被风吹走了', '还没有开始建'], '“过了几天,一个结实的鸟窝就建好了”。', { passage: STORY }),
  qRd(3, '小燕子最后的心情是怎样的?', '快活', ['难过', '着急', '害怕'], '“小燕子站在窝边,快活地唱起歌来”。', { passage: STORY }),

  qFood(1, '“苹果”的英语是哪一个?', 'apple', ['bread', 'milk', 'cake'], 'apple 是苹果。', { lang: 'en', speak: 'apple' }),
  qFood(1, '“牛奶”的英语是哪一个?', 'milk', ['juice', 'water', 'apple'], 'milk 是牛奶。', { lang: 'en', speak: 'milk' }),
  qFood(2, '“下雨的”用英语怎么说?', 'rainy', ['sunny', 'windy', 'cloudy'], 'rain 是雨,rainy 是下雨的。', { lang: 'en', speak: 'rainy' }),
  qFood(2, '“晴天”的英语是哪一个?', 'sunny', ['rainy', 'snowy', 'windy'], 'sun 是太阳,sunny 是晴天。', { lang: 'en', speak: 'sunny' }),
  qFood(3, '“面包”的英语是哪一个?', 'bread', ['milk', 'egg', 'rice'], 'bread 是面包。', { lang: 'en', speak: 'bread' }),
  qFood(3, '“刮风的”用英语怎么说?', 'windy', ['rainy', 'sunny', 'cloudy'], 'wind 是风,windy 是刮风的。', { lang: 'en', speak: 'windy' }),

  qSentE(1, '别人问 “What’s your name?”,你应该回答什么?', 'My name is Tom.', ['I’m eight.', 'I’m fine.', 'Yes, I do.'], '问名字用 What’s your name,回答 My name is…/I’m…', { lang: 'en', speak: 'What’s your name? My name is Tom.' }),
  qSentE(1, '别人问 “How old are you?”,你应该回答什么?', 'I’m eight.', ['My name is Tom.', 'I’m fine.', 'It’s blue.'], '问年龄用 How old are you,回答 I’m + 年龄。', { lang: 'en', speak: 'How old are you? I’m eight.' }),
  qSentE(2, '“你喜欢苹果吗?”用英语怎么问?', 'Do you like apples?', ['What’s this?', 'How are you?', 'Is it an apple?'], '一般疑问句用 Do you like…?', { lang: 'en', speak: 'Do you like apples?' }),
  qSentE(2, '别人对你说 “Thank you.”,你可以回答什么?', 'You’re welcome.', ['Good morning.', 'Goodbye.', 'Nice to meet you.'], '别人道谢,回答“不客气”用 You’re welcome.', { lang: 'en', speak: 'Thank you. You’re welcome.' }),
  qSentE(3, '“早上好”用英语怎么说?', 'Good morning!', ['Good night!', 'Good afternoon!', 'Goodbye!'], '早上好是 Good morning!', { lang: 'en', speak: 'Good morning' }),
  qSentE(3, '“这是什么?”用英语怎么问?', 'What’s this?', ['What’s your name?', 'How old are you?', 'Where is it?'], '问“这是什么”用 What’s this?', { lang: 'en', speak: 'What’s this?' }),

  ...poemSet({
    prefix: 'g2bp',
    kp: po,
    rule: '先读整首诗,想象春天的画面,再根据上一句的意思和押韵选出下一句。',
    diffs: [1, 2, 2, 3, 3, 4],
    poems: [
      { title: '村居', author: '清·高鼎', lines: ['草长莺飞二月天', '拂堤杨柳醉春烟', '儿童散学归来早', '忙趁东风放纸鸢'], hint: '孩子们放学回来得早,趁着东风去做什么?纸鸢就是风筝。' },
      { title: '咏柳', author: '唐·贺知章', lines: ['碧玉妆成一树高', '万条垂下绿丝绦', '不知细叶谁裁出', '二月春风似剪刀'], hint: '细细的柳叶是谁裁出来的呢?诗人说是二月春风。' },
    ],
  }),
  ...poemSet({
    prefix: 'g2bx',
    kp: px,
    rule: '先读诗句想一想画面和颜色,再顺着意思和押韵选出下一句。',
    diffs: [1, 2, 2, 3, 3, 4],
    poems: [
      { title: '晓出净慈寺送林子方', author: '宋·杨万里', lines: ['毕竟西湖六月中', '风光不与四时同', '接天莲叶无穷碧', '映日荷花别样红'], hint: '满池的荷叶碧绿无边,在阳光映照下荷花格外红。' },
      { title: '绝句', author: '唐·杜甫', lines: ['两个黄鹂鸣翠柳', '一行白鹭上青天', '窗含西岭千秋雪', '门泊东吴万里船'], hint: '窗户里含着西岭终年不化的雪,门外停着来自东吴的船。' },
    ],
  }),
];

export const REGIONS = [
  {
    id: 'math', name: '数塔城', subject: '数学', color: '#3b5bdb', chapter: '第三章 千数钟楼的秘密',
    stages: [
      { id: 'g2b-math-1', name: '千数钟楼', kps: ['g2b.math.thousand'], monsters: ['数位迷糊怪', '百位捣蛋鬼', '数位迷糊怪'] },
      { id: 'g2b-math-2', name: '余数小径', kps: ['g2b.math.divrem'], monsters: ['余数小虫', '试商精灵', '余数小虫'] },
      { id: 'g2b-math-3', name: '三百阶梯', kps: ['g2b.math.addsub1000'], monsters: ['进位妖', '退位怪', '进位妖'] },
      { id: 'g2b-math-4', name: '称重集市', kps: ['g2b.math.mass'], monsters: ['重量迷糊虫', '少两怪', '重量迷糊虫'] },
      { id: 'g2b-math-5', name: '方向广场', kps: ['g2b.math.geo'], monsters: ['转向小怪', '迷路精灵', '转向小怪'] },
      { id: 'g2b-math-6', name: '分秒钟亭', kps: ['g2b.math.time2'], monsters: ['慢半拍', '快一秒', '慢半拍'] },
      { id: 'g2b-math-boss', name: 'Boss:千数钟楼守卫', kps: ['g2b.math.thousand', 'g2b.math.divrem', 'g2b.math.addsub1000', 'g2b.math.mass'], boss: '钟楼守卫·乱试商' },
    ],
  },
  {
    id: 'chn', name: '墨香林', subject: '语文', color: '#2f9e6e', chapter: '第二章 燕语书林',
    stages: [
      { id: 'g2b-chn-1', name: '多音竹林', kps: ['g2b.chn.poly'], monsters: ['读音变色龙', '声调捣蛋鬼', '读音变色龙'] },
      { id: 'g2b-chn-2', name: '词义花圃', kps: ['g2b.chn.words'], monsters: ['反义词藤', '近义词蝶', '反义词藤'] },
      { id: 'g2b-chn-3', name: '句子小桥', kps: ['g2b.chn.sentence'], monsters: ['病句藤', '标点精', '病句藤'] },
      { id: 'g2b-chn-4', name: '燕语树屋', kps: ['g2b.chn.reading'], monsters: ['跳行书虫', '糊涂书虫', '跳行书虫'] },
      { id: 'g2b-chn-boss', name: 'Boss:书林变色龙', kps: ['g2b.chn.poly', 'g2b.chn.words', 'g2b.chn.sentence'], boss: '书林变色龙·乱读音' },
    ],
  },
  {
    id: 'eng', name: '彩虹港', subject: '英语', color: '#e8590c', chapter: '第二章 天气集市',
    stages: [
      { id: 'g2b-eng-1', name: '食物集市', kps: ['g2b.eng.food'], monsters: ['单词水母', '拼写小蟹', '单词水母'] },
      { id: 'g2b-eng-2', name: '句型码头', kps: ['g2b.eng.sentences'], monsters: ['问答鹦鹉', '语法章鱼', '问答鹦鹉'] },
      { id: 'g2b-eng-boss', name: 'Boss:天气小船长', kps: ['g2b.eng.food', 'g2b.eng.sentences'], boss: '天气小船长·乱问答' },
    ],
  },
  {
    id: 'poem', name: '诗仙阁', subject: '古诗词', color: '#7048e8', chapter: '第二章 春日诗会',
    stages: [
      { id: 'g2b-poem-1', name: '村居诗廊', kps: ['g2b.poem.classic'], monsters: ['缺句卷轴', '纸鸢小妖', '缺句卷轴'] },
      { id: 'g2b-poem-2', name: '西湖诗台', kps: ['g2b.poem.ext'], monsters: ['墨点小妖', '荷花书灵', '墨点小妖'] },
      { id: 'g2b-poem-boss', name: 'Boss:春日诗灵', kps: ['g2b.poem.classic', 'g2b.poem.ext'], boss: '春日诗灵·忘忘' },
    ],
  },
];
