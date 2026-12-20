// 五年级下学期专属「未来先修 · 六年级/小升初跨级探索」原创题库(数学/语文/英语/古诗词各 8 题)
// 激发高年级学有余力孩子的求知欲,提前接触比例、圆周率、文言名篇、从句阅读与唐宋豪放诗词。
import { bankQ } from './tiny.js';

const qM = bankQ('g5bfm', 'g5b.math.advance', '六年级先修数学:结合分数、百分数、比例与圆的周长面积公式仔细推理。');
const qC = bankQ('g5bfc', 'g5b.chn.advance', '六年级先修语文:抓住文言实词、说明方法与修辞表达效果来判断。');
const qE = bankQ('g5bfe', 'g5b.eng.advance', '六年级先修英语:注意时态呼应、比较级/最高级及从句逻辑关系。');
const qP = bankQ('g5bfp', 'g5b.poem.advance', '六年级先修古诗词:体会唐宋名家借景抒情与托物言志的深远意境。');

export const FUTURE_G6_QUESTIONS = [
  // 数学先修(比例、百分数、圆、负数、方程思想)
  qM(4, '[六年级先修] 把 3/4 化成百分数是:(  )', '75%', ['34%', '43%', '7.5%'], '3 ÷ 4 = 0.75 = 75%。', { ext: true }),
  qM(4, '[六年级先修] 一个圆的半径是 2 厘米,它的周长约是(π 取 3.14):(  )', '12.56 厘米', ['6.28 厘米', '3.14 厘米', '25.12 厘米'], '圆周长 C = 2πr = 2 × 3.14 × 2 = 12.56 厘米。', { ext: true }),
  qM(4, '[六年级先修] 化简比 12 : 18 的最简整数比是:(  )', '2 : 3', ['3 : 2', '4 : 6', '1 : 2'], '前后项同时除以最大公因数 6,得 2 : 3。', { ext: true }),
  qM(4, '[六年级先修] 零下 5 摄氏度记作 -5℃,比它高 8℃ 的温度是:(  )', '3℃', ['-13℃', '-3℃', '13℃'], '-5 + 8 = 3,所以是 3℃。', { ext: true }),
  qM(5, '[六年级先修] 一个圆的半径是 3 厘米,它的面积约是(π 取 3.14):(  )', '28.26 平方厘米', ['18.84 平方厘米', '9.42 平方厘米', '56.52 平方厘米'], '圆面积 S = πr² = 3.14 × 3 × 3 = 28.26 平方厘米。', { ext: true }),
  qM(5, '[六年级先修] 某图书原价 80 元,打八折出售,现价是多少元?(  )', '64 元', ['16 元', '72 元', '60 元'], '打八折即按原价的 80% 计算:80 × 0.8 = 64 元。', { ext: true }),
  qM(5, '[六年级先修] 如果 3 : x = 6 : 10,那么 x 等于:(  )', '5', ['6', '4', '15'], '根据比例基本性质:6x = 3 × 10 = 30,解得 x = 5。', { ext: true }),
  qM(5, '[六年级先修] 甲数是乙数的 1/4,乙数比甲数多百分之几?(  )', '300%', ['25%', '75%', '400%'], '设甲为 1,乙为 4,(4 - 1) ÷ 1 = 3 = 300%。', { ext: true }),

  // 语文先修(文言文、鲁迅/名著、修辞与说明方法)
  qC(4, '[六年级先修] 文言文《伯牙鼓琴》中“巍巍乎若太山”形容琴声:(  )', '高大雄伟如泰山', ['细小轻柔如微风', '急促慌乱', '低沉悲伤'], '“巍巍”形容高大雄伟的样子。', { ext: true }),
  qC(4, '[六年级先修] “其实地上本没有路,走的人多了,也便成了路”出自哪位作家?(  )', '鲁迅', ['老舍', '巴金', '冰心'], '出自鲁迅名篇《故乡》。', { ext: true }),
  qC(4, '[六年级先修] 《两小儿辩日》中“孰为汝多知乎”的“知”通假于哪个字?(  )', '智(智慧)', ['只(只有)', '之(的)', '至(到达)'], '此处“知”同“智”,意为智慧、聪明。', { ext: true }),
  qC(4, '[六年级先修] 下列词语中,与“高山流水”意思最接近、形容知音难觅的是:(  )', '伯牙绝弦', ['画蛇添足', '掩耳盗铃', '守株待兔'], '伯牙绝弦讲的正是俞伯牙与锺子期的高山流水之交。', { ext: true }),
  qC(5, '[六年级先修] “地球,这位人类的母亲,这个生命的摇篮”运用了什么修辞?(  )', '比喻', ['反问', '夸张', '设问'], '把地球比作“人类的母亲”和“生命的摇篮”。', { ext: true }),
  qC(5, '[六年级先修] 《学弈》中两个人同拜弈秋为师却结果不同,说明学习关键在于:(  )', '专心致志', ['天赋高低', '老师偏心', '棋盘好坏'], '一人专心致志,一人一心以为有鸿鹄将至,强调专注的重要性。', { ext: true }),
  qC(5, '[六年级先修] “穷则变,变则通,通则久”出自哪部经典著作?(  )', '周易', ['论语', '诗经', '史记'], '出自《周易》,意为遇到困境要懂得变通革新。', { ext: true }),
  qC(5, '[六年级先修] 下列句子中,没有语病的一句是:(  )', '通过这次研学,我们开阔了眼界。', ['通过这次研学,使我们开阔了眼界。', '他忍不住不禁笑出了声。', '桌子上放着许多五颜六色的红花。'], '“通过……使……”缺主语,“忍不住不禁”重复,“五颜六色的红花”矛盾。', { ext: true }),

  // 英语先修(初中衔接语法、被动语态初识、科普阅读)
  qE(4, '[Grade 6 Preview] Which sentence uses the present perfect tense correctly? (___)', 'She has already finished her project.', ['She have finished yesterday.', 'She is finish her project.', 'She has finish now.'], '第三人称单数现在完成时用 has + 过去分词 finished。', { lang: 'en', speak: 'She has already finished her project.', ext: true }),
  qE(4, '[Grade 6 Preview] The light bulb ___ invented by Thomas Edison.', 'was', ['is', 'are', 'were'], '过去发生的事情且主语为单数,被动语态用 was invented。', { lang: 'en', speak: 'The light bulb was invented by Thomas Edison.', ext: true }),
  qE(4, '[Grade 6 Preview] Mount Qomolangma is the ___ mountain in the world.', 'highest', ['high', 'higher', 'most high'], '三者及以上范围(in the world)用最高级 the highest。', { lang: 'en', speak: 'Mount Qomolangma is the highest mountain in the world.', ext: true }),
  qE(4, '[Grade 6 Preview] Not only Tom ___ his sister loves astronomy.', 'but also', ['and also', 'or else', 'so that'], '固定搭配 not only ... but also ...(不仅……而且……)。', { lang: 'en', speak: 'Not only Tom but also his sister loves astronomy.', ext: true }),
  qE(5, '[Grade 6 Preview] I wonder ___ it will snow tomorrow.', 'whether', ['that', 'what', 'which'], '表示“是否”引导宾语从句用 whether 或 if。', { lang: 'en', speak: 'I wonder whether it will snow tomorrow.', ext: true }),
  qE(5, '[Grade 6 Preview] The book ___ I borrowed from the library is amazing.', 'which', ['who', 'where', 'when'], '先行词是物(The book),定语从句关系代词用 which 或 that。', { lang: 'en', speak: 'The book which I borrowed from the library is amazing.', ext: true }),
  qE(5, '[Grade 6 Preview] It takes about twenty minutes ___ to the museum by subway.', 'to get', ['getting', 'got', 'gets'], '固定句型 It takes + 时间 + to do sth.。', { lang: 'en', speak: 'It takes about twenty minutes to get to the museum by subway.', ext: true }),
  qE(5, '[Grade 6 Preview] By practicing a little every day, you will make great ___.', 'progress', ['mistake', 'problem', 'trouble'], '固定短语 make great progress 表示“取得很大进步”。', { lang: 'en', speak: 'By practicing a little every day, you will make great progress.', ext: true }),

  // 古诗词先修(六年级/初中必背名篇)
  qP(4, '[六年级先修] “千磨万击还坚劲,任尔东西南北风”赞美的是哪种植物?(  )', '竹石(岩竹)', ['桃花', '垂柳', '荷花'], '出自郑燮《竹石》,赞美竹子坚定顽强的品格。', { ext: true }),
  qP(4, '[六年级先修] “粉骨碎身浑不怕,要留清白在人间”的作者是明代名臣:(  )', '于谦', ['岳飞', '文天祥', '辛弃疾'], '出自于谦《石灰吟》,托物言志表达清白气节。', { ext: true }),
  qP(4, '[六年级先修] “黑云翻墨未遮山”的下一句是:(  )', '白雨跳珠乱入船', ['卷地风来忽吹散', '望湖楼下水如天', '水村山郭酒旗风'], '苏轼《六月二十七日望湖楼醉书》:黑云翻墨未遮山,白雨跳珠乱入船。', { ext: true }),
  qP(4, '[六年级先修] “千里莺啼绿映红”的下一句是:(  )', '水村山郭酒旗风', ['南朝四百八十寺', '多少楼台烟雨中', '两山排闼送青来'], '杜牧《江南春》:千里莺啼绿映红,水村山郭酒旗风。', { ext: true }),
  qP(5, '[六年级先修] “九曲黄河万里沙”的下一句是:(  )', '浪淘风簸自天涯', ['如今直上银河去', '同到牵牛织女家', '白雨跳珠乱入船'], '刘禹锡《浪淘沙》:九曲黄河万里沙,浪淘风簸自天涯。', { ext: true }),
  qP(5, '[六年级先修] “稻花香里说丰年”的下一句是:(  )', '听取蛙声一片', ['明月别枝惊鹊', '清风半夜鸣蝉', '旧时茅店社林边'], '辛弃疾《西江月·夜行黄沙道中》:稻花香里说丰年,听取蛙声一片。', { ext: true }),
  qP(5, '[六年级先修] “春风又绿江南岸”的下一句是:(  )', '明月何时照我还', ['京口瓜洲一水间', '钟山只隔数重山', '任尔东西南北风'], '王安石《泊船瓜洲》:春风又绿江南岸,明月何时照我还。', { ext: true }),
  qP(5, '[六年级先修] “一水护田将绿绕”的下一句是:(  )', '两山排闼送青来', ['茅檐长扫净无苔', '花木成畦手自栽', '要留清白在人间'], '王安石《书湖阴先生壁》:一水护田将绿绕,两山排闼送青来。', { ext: true }),
];
