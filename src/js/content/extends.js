// 二、五年级(上)的思维提升与综合探究题补充(d4-5):
// 在原有基础与巩固题之上,增加字谜、一词多义、句式转换、推理、寓意概括等拓展题,让高掌握度学生也能继续受挑战。
import { bankQ, poemSet } from './tiny.js';

const g2Py = bankQ('g2x1', 'g2.chn.pinyin', '先读准声母、韵母和声调,再结合词语的意思来判断。');
const g2Rad = bankQ('g2x2', 'g2.chn.radical', '偏旁常常提示字的意思;合体字的两个部分往往各有用处。');
const g2Words = bankQ('g2x3', 'g2.chn.words', '同一个词在不同的句子里可能有不同的意思,要联系整句话来体会。');
const g2Sent = bankQ('g2x4', 'g2.chn.sentence', '改写句子时不能改变原意;用关联词合并句子要先想清楚两句之间的关系。');
const g2Read = bankQ('g2x5', 'g2.chn.reading', '读完短文想一想作者想告诉我们什么,不能只看最后一句。');
const g2Pho = bankQ('g2x6', 'g2.eng.phonics', '注意元音字母在开音节和闭音节里的不同发音,以及字母组合 sh、ch、th 的发音。');
const g2EngW = bankQ('g2x7', 'g2.eng.words', '把英文单词和它表示的意思、类别对应起来,不要只看拼写。');
const g2EngS = bankQ('g2x8', 'g2.eng.sentence', '看清问句问的是什么:问颜色、问喜好还是发出指令,再选合适的答句。');

const STORY = '小水滴从云朵里落下来,和许多小伙伴一起汇成小溪。它流过田野,浇灌禾苗;流进果园,给果子解渴。最后,小水滴流进了大海。它想:虽然我变小了,但我帮助了别人,真快乐!';

export const G2_EXT = [
  g2Py(4, '“嫩绿”的“嫩”读什么?', 'nèn', ['nèng', 'lèn', 'nùn'], '“嫩”读 nèn,是前鼻音,不是后鼻音。'),
  g2Py(5, '“有水能养鱼,有土能种谷,有人不是你我,有马走遍天下。”这是哪个字?', '也', ['水', '土', '马'], '“也”加三点水是池,加土是地,加单人旁是他,加马是驰。'),
  g2Rad(4, '“蜻蜓、蝴蝶、蚂蚁”这些字都有什么偏旁?', '虫字旁', ['鱼字旁', '鸟字旁', '草字头'], '这些字都和小动物有关,偏旁都是虫字旁。'),
  g2Rad(5, '“休”字由“亻”和“木”组成,它表示什么意思?', '人靠着树休息', ['木头加工成人', '一个人去种树', '树上结了一个人'], '“亻”表示人,“木”表示树,人靠在树旁休息就是“休”。'),
  g2Words(4, '“一叶知秋”的意思是什么?', '看到一片落叶就知道秋天来了', ['秋天只有一片叶子', '用叶子做成书签', '树叶到了秋天都会变黄'], '从一片落叶这样细小的变化,就能推知秋天已经到来。'),
  g2Words(5, '“骄傲”在不同的句子里意思不同。下面哪一句表示“自豪”?', '我为祖国的进步感到骄傲。', ['他考了满分就骄傲起来,不肯帮助同学。', '骄傲使人落后。', '他骄傲地昂着头,谁也不理。'], '“为……感到骄傲”表示自豪;其他几句表示自以为了不起、看不起别人。'),
  g2Sent(4, '把“小明把作业写完了。”改成“被”字句,哪一句正确?', '作业被小明写完了。', ['小明被作业写完了。', '作业把小明写完了。', '小明被写完了作业。'], '“把”字句改“被”字句,要把“被”字前面的对象和“把”字后面的对象交换位置,原意不变。'),
  g2Sent(5, '把“小丽生病了”和“小丽没来上学”合成一句,哪一句最通顺?', '因为小丽生病了,所以没来上学。', ['小丽生病了,但是没来上学。', '只要小丽生病了,就没来上学。', '小丽生病了,所以小丽生病了。'], '生病是原因,没来上学是结果,用“因为……所以……”最合适。'),
  g2Read(4, '小水滴最后流进了哪里?', '大海', ['田野', '果园', '云朵'], '短文写“最后,小水滴流进了大海”。', { passage: STORY }),
  g2Read(5, '这篇短文告诉我们什么道理?', '帮助别人能带来快乐', ['小水滴会变魔术', '大海比小溪大', '果子口渴了要喝水'], '小水滴想“我帮助了别人,真快乐”,说明帮助别人会让自己快乐。', { passage: STORY }),
  g2Pho(4, 'Which word has the same vowel sound as “cake”?', 'name', ['cat', 'cup', 'bag'], 'cake 和 name 中的 a 都读字母音 /eɪ/;cat、bag 中读 /æ/,cup 中读 /ʌ/。', { lang: 'en', speak: 'cake, name' }),
  g2Pho(5, 'Which word starts with the same sound as “ship”?', 'sheep', ['sun', 'tiger', 'cat'], 'ship 和 sheep 都以 sh 开头,发 /ʃ/ 音。', { lang: 'en', speak: 'ship, sheep' }),
  g2EngW(4, 'Which word means “秋天”?', 'autumn', ['spring', 'summer', 'winter'], 'autumn 是秋天;spring 春天,summer 夏天,winter 冬天。', { lang: 'en', speak: 'autumn' }),
  g2EngW(5, '“I have a red apple.” 的意思是什么?', '我有一个红苹果。', ['我有一串红葡萄。', '我买了一些苹果。', '我喜欢吃苹果。'], 'I have 表示“我有”,a red apple 是一个红苹果。', { lang: 'en', speak: 'I have a red apple.' }),
  g2EngS(4, '别人问 “What’s your favourite colour?”,你可以回答什么?', 'I like blue.', ['Yes, I do.', 'It’s a cat.', 'I’m eight.'], 'favourite colour 问最喜欢的颜色,要回答颜色:I like blue.', { lang: 'en', speak: 'What’s your favourite colour? I like blue.' }),
  g2EngS(5, '“Open your book, please.” 的意思是什么?', '请打开你的书。', ['请合上你的书。', '请拿走你的书。', '这是你的书吗?'], 'Open 是打开,your book 是你的书,please 表示请。', { lang: 'en', speak: 'Open your book, please.' }),
  ...poemSet({
    prefix: 'g2xz1',
    kp: 'g2.poem',
    rule: '先读整首诗,想一想梅花是在什么季节、什么环境里开放的。',
    diffs: [4, 4, 5],
    poems: [{ title: '梅花', author: '宋·王安石', lines: ['墙角数枝梅', '凌寒独自开', '遥知不是雪', '为有暗香来'], hint: '远远就知道那不是雪,因为有淡淡的清香飘来。' }],
    pool: ['墙角数枝梅', '凌寒独自开', '遥知不是雪', '为有暗香来', '白日依山尽', '黄河入海流', '春眠不觉晓', '处处闻啼鸟'],
  }),
  ...poemSet({
    prefix: 'g2xz2',
    kp: 'g2.poem.ext',
    rule: '先想象夜晚河面上渔灯和波浪的画面,再顺着意思选出下一句。',
    diffs: [4, 4, 5],
    poems: [{ title: '舟夜书所见', author: '清·查慎行', lines: ['月黑见渔灯', '孤光一点萤', '微微风簇浪', '散作满河星'], hint: '微风吹起波浪,渔灯的倒影散开,像满河的星星。' }],
    pool: ['月黑见渔灯', '孤光一点萤', '微微风簇浪', '散作满河星', '野火烧不尽', '春风吹又生', '欲穷千里目', '更上一层楼'],
  }).map((q) => ({ ...q, ext: true })),
];

const g5Poly = bankQ('g5x1', 'g5.chn.poly', '多音字要结合词语的意思和词性判断读音,不能凭感觉读半边。');
const g5Idiom = bankQ('g5x2', 'g5.chn.idiom', '成语往往有出处和典故,理解本义后再体会它比喻什么。');
const g5Rhet = bankQ('g5x3', 'g5.chn.rhetoric', '先判断句子有没有把一种事物比作另一种事物、有没有把物当人写,再体会表达效果。');
const g5Conj = bankQ('g5x4', 'g5.chn.conj', '先判断前后分句是条件、假设、因果还是转折关系,再选择配套的关联词。');
const g5Lit = bankQ('g5x5', 'g5.chn.lit', '名著阅读要记住“书名—作者—主要人物—经典情节”的对应关系。');
const g5Read = bankQ('g5x6', 'g5.chn.reading', '借物喻人的文章,既要读出事物的特点,也要体会作者赞美的人的品格。');
const g5Voc = bankQ('g5x7', 'g5.eng.vocab', '先找出句子里的关键词,再把整句话连起来理解,不要只翻译一个词。');
const g5Gra = bankQ('g5x8', 'g5.eng.grammar', '检查句子时先看主语是第几人称、单数还是复数,再检查 be 动词和动词形式。');
const g5EngR = bankQ('g5x9', 'g5.eng.reading', '做阅读理解时先看问题,带着问题回短文定位关键词所在的那句话。');

const BAMBOO = '竹,挺拔修长,四季常青。它不像牡丹那样华贵,也不像桃花那样艳丽,却有着一股坚韧不拔的品格。暴风雨袭来时,许多花草低下了头,竹子却弯下腰,把根扎得更紧,风雨过后又挺直了身子。竹子的中间是空的,人们说它“虚心”;它一节一节的,人们说它“有节”。';
const TOM = "Tom gets up at six thirty every morning. He has breakfast at seven and goes to school at seven twenty. School starts at eight o'clock. He likes PE best because he can play football with his friends.";

export const G5_EXT = [
  g5Poly(4, '“载歌载舞”的“载”读什么?', 'zài', ['zǎi', 'zāi', 'zǎn'], '“载歌载舞”表示又唱歌又跳舞,“载”读第四声 zài;表示“年”或“记载”时读 zǎi。'),
  g5Poly(5, '“参差不齐”的“差”读什么?', 'cī', ['chā', 'chà', 'chāi'], '“参差”读 cēn cī,表示长短、高低不一样。'),
  g5Idiom(4, '“饮水思源”的意思是什么?', '喝水时想到水的源头,比喻不忘本', ['水喝多了会想家', '要找干净的水源', '喝水有利于健康'], '“饮水思源”由喝水和想源头,比喻不忘本、懂得感恩。'),
  g5Idiom(5, '“负荆请罪”中,背着荆条去认错的人是谁?', '廉颇', ['蔺相如', '赵括', '勾践'], '《将相和》中,廉颇不服蔺相如,后来认识到错误,背着荆条上门请罪。'),
  g5Rhet(4, '“他的心里像打翻了五味瓶。”用了什么修辞?', '比喻', ['拟人', '夸张', '排比'], '把心里复杂难受的滋味比作打翻五味瓶,是比喻。'),
  g5Rhet(5, '把“这橘子真甜。”改成夸张句,哪一句最合适?', '这橘子甜得能把人的牙都甜掉!', ['这橘子有一点甜。', '这橘子甜吗?', '这橘子像蜜一样甜。'], '夸张要故意把事物的特点说得特别突出;“像蜜一样甜”是比喻,夸张的程度不够。'),
  g5Conj(4, '“无论……都……”表示什么关系?', '条件', ['转折', '因果', '选择'], '“无论”表示在任何条件下结果都一样,是条件关系。'),
  g5Conj(5, '(  )你已经答应了,(  )应该说到做到。', '既然……就……', ['只要……就……', '虽然……但是……', '不但……而且……'], '“已经答应了”是已经成为事实的前提,用“既然……就……”最合适。'),
  g5Lit(4, '《将相和》中的“将”和“相”分别指谁?', '廉颇和蔺相如', ['关羽和张飞', '周瑜和诸葛亮', '林冲和宋江'], '“将”指大将廉颇,“相”指宰相蔺相如。'),
  g5Lit(5, '《水浒传》中,绰号“及时雨”的好汉是谁?', '宋江', ['林冲', '吴用', '李逵'], '宋江仗义疏财、扶危济困,人称“及时雨”;林冲是豹子头,吴用是智多星,李逵是黑旋风。'),
  g5Read(4, '暴风雨过后,竹子怎么样了?', '又挺直了身子', ['被吹断了', '低下了头', '落光了叶子'], '“竹子却弯下腰,把根扎得更紧,风雨过后又挺直了身子”。', { passage: BAMBOO }),
  g5Read(5, '人们说竹子“虚心”“有节”,实际是在赞美什么样的人?', '谦虚、有骨气的人', ['外表华丽的人', '力气很大的人', '跑得很快的人'], '“虚心”指竹子中间空,比喻人谦虚;“有节”指竹节,比喻人有气节、有骨气。', { passage: BAMBOO }),
  g5Voc(4, '“He is good at maths.” 的意思是什么?', '他擅长数学。', ['他喜欢数学老师。', '他在数学课上很调皮。', '他数学考砸了。'], 'be good at 表示“擅长……”。', { lang: 'en', speak: 'He is good at maths.' }),
  g5Voc(5, '“My favourite season is autumn.” 的意思是什么?', '我最喜欢的季节是秋天。', ['我最喜欢的季节是春天。', '秋天到了,天气变凉了。', '我喜欢在秋天去旅游。'], 'favourite 是“最喜欢的”,season 是“季节”,autumn 是“秋天”。', { lang: 'en', speak: 'My favourite season is autumn.' }),
  g5Gra(4, '下面哪一句是正确的?', 'She doesn’t like milk.', ['She don’t likes milk.', 'She doesn’t likes milk.', 'She not like milk.'], '第三人称单数否定句用 doesn’t,后面动词要用原形 like。', { lang: 'en', speak: 'She doesn’t like milk.' }),
  g5Gra(5, 'There ___ a lot of water in the bottle.', 'is', ['are', 'have', 'has'], 'water 是不可数名词,There be 句型用 is。', { lang: 'en', speak: 'There is a lot of water in the bottle.' }),
  g5EngR(4, 'What time does Tom get up?', 'At six thirty.', ['At seven.', 'At seven twenty.', 'At eight.'], '短文第一句写“Tom gets up at six thirty every morning”。', { lang: 'en', speak: TOM, passage: TOM }),
  g5EngR(5, 'Why does Tom like PE best?', 'Because he can play football with his friends.', ['Because he can read books.', 'Because he can have breakfast.', 'Because he can go to school early.'], '短文最后一句写“He likes PE best because he can play football with his friends”。', { lang: 'en', speak: TOM, passage: TOM }),
  ...poemSet({
    prefix: 'g5xz',
    kp: 'g5.poem',
    rule: '先读懂诗句说的是池塘的水为什么清澈,再体会“源头活水”的比喻。',
    diffs: [4, 4, 5],
    poems: [{ title: '观书有感(其一)', author: '宋·朱熹', lines: ['半亩方塘一鉴开', '天光云影共徘徊', '问渠那得清如许', '为有源头活水来'], hint: '池塘为什么能这样清澈?因为有源头的活水不断流来。' }],
    pool: ['半亩方塘一鉴开', '天光云影共徘徊', '问渠那得清如许', '为有源头活水来', '飞流直下三千尺', '疑是银河落九天', '不识庐山真面目', '只缘身在此山中'],
  }),
];
