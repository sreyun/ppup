// 一年级(下)课程内容:100 以内数的认识、20 以内退位减法、人民币、长度单位、简单规律,以及识字、偏旁、词语搭配与英文数字动物。
import { bankQ, poemSet } from './tiny.js';

export const KNOWLEDGE_POINTS = [
  { id: 'g1b.math.hundred', subject: 'math', name: '100 以内数的认识' },
  { id: 'g1b.math.sub20', subject: 'math', name: '20 以内退位减法' },
  { id: 'g1b.math.add100', subject: 'math', name: '100 以内加减法' },
  { id: 'g1b.math.money', subject: 'math', name: '认识人民币' },
  { id: 'g1b.math.length', subject: 'math', name: '长度单位(厘米与米)' },
  { id: 'g1b.math.pattern', subject: 'math', name: '找规律' },
  { id: 'g1b.chn.words', subject: 'chn', name: '识字与合字' },
  { id: 'g1b.chn.radical', subject: 'chn', name: '偏旁部首' },
  { id: 'g1b.chn.match', subject: 'chn', name: '词语搭配' },
  { id: 'g1b.chn.reading', subject: 'chn', name: '短文阅读' },
  { id: 'g1b.eng.numbers', subject: 'eng', name: '数字 1-10' },
  { id: 'g1b.eng.animals', subject: 'eng', name: '动物单词' },
  { id: 'g1b.poem.classic', subject: 'poem', name: '课内古诗' },
  { id: 'g1b.poem.ext', subject: 'poem', name: '古诗拓展' },
];

const K = (id) => id.split('.').slice(1).join('.');
const mathHundred = 'g1b.math.hundred';
const mathMoney = 'g1b.math.money';
const mathLen = 'g1b.math.length';
const mathPat = 'g1b.math.pattern';
const words = 'g1b.chn.words';
const rad = 'g1b.chn.radical';
const match = 'g1b.chn.match';
const rd = 'g1b.chn.reading';
const enN = 'g1b.eng.numbers';
const enA = 'g1b.eng.animals';
const po = 'g1b.poem.classic';
const px = 'g1b.poem.ext';

const qHundred = bankQ('g1bm1', mathHundred, '看一个两位数,十位上的数表示几个十,个位上的数表示几个一。');
const qMoney = bankQ('g1bm4', mathMoney, '人民币的单位有元、角、分:1 元 = 10 角,1 角 = 10 分;计算时相同单位相加减。');
const qLen = bankQ('g1bm5', mathLen, '较短的物体用厘米作单位,较长的物体用米作单位;1 米 = 100 厘米。');
const qPat = bankQ('g1bm6', mathPat, '找规律先看相邻两项是怎样变化的:每次加几、减几,或者图形怎样重复出现。');
const qWords = bankQ('g1bc1', words, '很多汉字由两个简单的字合起来,合起来后的意思常和两部分有关。');
const qRad = bankQ('g1bc2', rad, '偏旁往往提示字的意思:三点水和水有关,言字旁和说话有关,木字旁和树木有关。');
const qMatch = bankQ('g1bc3', match, '词语搭配要读起来顺口、意思合适:量词和名词搭配,形容词和名词也要搭配。');
const qRd = bankQ('g1bc4', rd, '读短文时,先读题目,再到文中找“谁、在哪里、做什么、结果怎样”。');
const qNum = bankQ('g1be1', enN, '把英文数字和数量对应起来:one 1、two 2、three 3……ten 10。');
const qAni = bankQ('g1be2', enA, '把动物单词和它的样子、叫声联系起来记。');

const STORY = '下雨了,小蚂蚁急急忙忙往家跑。一片大树叶落下来,挡住了雨点。小蚂蚁高兴地说:“这把伞真大呀!”它躲在大树叶下,一点儿也没淋湿。';

export const QUESTIONS = [
  qHundred(1, '一个两位数,十位上是 4,个位上是 7,这个数是多少?', '47', ['74', '407', '44'], '十位是 4 表示 4 个十,个位是 7 表示 7 个一,合起来是 47。'),
  qHundred(1, '一个数由 8 个十和 5 个一组成,这个数是多少?', '85', ['58', '80', '13'], '8 个十是 80,5 个一是 5,合起来是 85。'),
  qHundred(2, '56 里面有几个十和几个一?', '5 个十和 6 个一', ['6 个十和 5 个一', '5 个一和 6 个十', '50 个十和 6 个一'], '56 的十位是 5,个位是 6,所以是 5 个十和 6 个一。'),
  qHundred(2, '和 69 相邻的两个数是 68 和几?', '70', ['67', '71', '60'], '69 后面相邻的数是 70。'),
  qHundred(3, '最大的两位数是多少?', '99', ['100', '90', '89'], '两位数最高位是十位,十位和个位都最大是 9,所以是 99。'),
  qHundred(3, '比 78 大 1 的数是多少?', '79', ['77', '80', '88'], '78 再添 1 是 79。'),

  qMoney(1, '1 元等于多少角?', '10 角', ['5 角', '100 角', '1 角'], '1 元 = 10 角。'),
  qMoney(1, '1 角等于多少分?', '10 分', ['5 分', '100 分', '1 分'], '1 角 = 10 分。'),
  qMoney(2, '3 元 5 角等于多少角?', '35 角', ['8 角', '30 角', '53 角'], '3 元 = 30 角,再加 5 角是 35 角。'),
  qMoney(2, '一张 10 元可以换几张 5 元?', '2 张', ['1 张', '5 张', '10 张'], '5 元 + 5 元 = 10 元,所以能换 2 张。'),
  qMoney(3, '买一支铅笔 2 元,付了 5 元,应找回多少元?', '3 元', ['2 元', '7 元', '4 元'], '5 - 2 = 3(元)。'),
  qMoney(3, '一瓶牛奶 4 元 5 角,一块面包 2 元,一共多少元?', '6 元 5 角', ['6 元', '7 元 5 角', '2 元 5 角'], '4 元 + 2 元 = 6 元,再加 5 角是 6 元 5 角。'),

  qLen(1, '测量一支铅笔的长度,用哪个单位比较合适?', '厘米', ['米', '千米', '分'], '铅笔比较短,用厘米作单位。'),
  qLen(1, '测量教室的长度,用哪个单位比较合适?', '米', ['厘米', '毫米', '分'], '教室比较长,用米作单位。'),
  qLen(2, '1 米等于多少厘米?', '100 厘米', ['10 厘米', '1000 厘米', '1 厘米'], '1 米 = 100 厘米。'),
  qLen(2, '一棵大树高约 8(  ),括号里填什么单位?', '米', ['厘米', '元', '角'], '大树很高,用米作单位,8 米比较合理。'),
  qLen(3, '数学书的长大约是 26(  ),括号里填什么单位?', '厘米', ['米', '千米', '元'], '数学书长约 26 厘米。'),
  qLen(3, '小明身高 1 米 25 厘米,小红身高 1 米 18 厘米,谁更高?', '小明', ['小红', '一样高', '无法比较'], '都是 1 米多,25 厘米 > 18 厘米,所以小明更高。'),

  qPat(1, '找规律填数:2、4、6、8、(  )', '10', ['9', '12', '7'], '每次增加 2,8 + 2 = 10。'),
  qPat(1, '找规律填数:1、3、5、7、(  )', '9', ['8', '10', '11'], '每次增加 2,7 + 2 = 9。'),
  qPat(2, '找规律填数:20、18、16、14、(  )', '12', ['13', '10', '15'], '每次减少 2,14 - 2 = 12。'),
  qPat(2, '按规律接着画:○ △ ○ △ ○ (  )', '△', ['○', '□', '☆'], '图形按“○、△”一组一组重复,○ 后面应该是 △。'),
  qPat(3, '找规律填数:10、20、30、40、(  )', '50', ['45', '60', '41'], '每次增加 10,40 + 10 = 50。'),
  qPat(3, '找规律填数:1、4、7、10、(  )', '13', ['11', '12', '14'], '每次增加 3,10 + 3 = 13。'),

  qWords(1, '“日”和“月”合起来是哪个字?', '明', ['朋', '阳', '时'], '太阳和月亮在一起,很明亮,合起来是“明”。'),
  qWords(1, '“女”和“子”合起来是哪个字?', '好', ['妈', '姐', '安'], '“女”加“子”是“好”。'),
  qWords(2, '“木”和“木”合起来是哪个字?', '林', ['森', '树', '本'], '两个“木”合起来是“林”,表示树多。'),
  qWords(2, '“田”和“力”合起来是哪个字?', '男', ['里', '界', '劳'], '“田”加“力”是“男”。'),
  qWords(3, '“日”加一笔可以变成哪个字?', '目', ['月', '木', '口'], '“日”里面再加一横,变成“目”。'),
  qWords(3, '“门”字里面加个“口”变成哪个字?', '问', ['间', '闪', '们'], '“门”里有“口”,就是“问”。'),

  qRad(1, '“江、河、海”都有什么偏旁?', '三点水', ['言字旁', '木字旁', '单人旁'], '江、河、海都和水有关,左边都是三点水。'),
  qRad(1, '“说、话、语”都有什么偏旁?', '言字旁', ['三点水', '女字旁', '口字旁'], '这些字和说话有关,偏旁是言字旁“讠”。'),
  qRad(2, '“树、林、枝”都有什么偏旁?', '木字旁', ['火字旁', '提手旁', '草字头'], '这些字和树木有关,偏旁是木字旁。'),
  qRad(2, '“妈、姐、妹”都有什么偏旁?', '女字旁', ['单人旁', '三点水', '言字旁'], '这些字表示女性家人,偏旁是女字旁。'),
  qRad(3, '带“火”字旁的字,大多和什么有关?', '火', ['水', '手', '说话'], '火字旁的字大多和火有关,比如灯、烧、炒。'),
  qRad(3, '带“扌”(提手旁)的字,大多和什么有关?', '手的动作', ['脚的动作', '水的流动', '天气变化'], '提手旁表示用手做的动作,比如打、拍、提。'),

  qMatch(1, '一(  )小河,括号里填什么量词?', '条', ['朵', '棵', '只'], '小河长长的,用“条”:一条小河。'),
  qMatch(1, '一(  )白云,括号里填什么量词?', '朵', ['条', '棵', '本'], '白云像花朵一样,用“朵”:一朵白云。'),
  qMatch(2, '一(  )大树,括号里填什么量词?', '棵', ['朵', '条', '头'], '树用“棵”:一棵大树。'),
  qMatch(2, '弯弯的(  ),括号里填哪个词最合适?', '月亮', ['太阳', '马路', '教室'], '月亮弯弯的,像小船。'),
  qMatch(3, '雪白的(  ),括号里填哪个词最合适?', '棉花', ['天空', '树叶', '泥土'], '棉花是雪白的。'),
  qMatch(3, '金黄的(  ),括号里填哪个词最合适?', '稻子', ['天空', '河水', '云朵'], '成熟的稻子是金黄的。'),

  qRd(1, '短文写的是谁往家跑?', '小蚂蚁', ['小蜜蜂', '小蝴蝶', '小鸟'], '短文第一句写“小蚂蚁急急忙忙往家跑”。', { passage: STORY }),
  qRd(1, '什么挡住了雨点?', '大树叶', ['大石头', '小蘑菇', '花手帕'], '“一片大树叶落下来,挡住了雨点”。', { passage: STORY }),
  qRd(2, '小蚂蚁把大树叶当成了什么?', '雨伞', ['小船', '被子', '帽子'], '小蚂蚁说“这把伞真大呀”,它把大树叶当成了伞。', { passage: STORY }),
  qRd(2, '小蚂蚁最后淋湿了吗?', '没有淋湿', ['淋湿了', '淋湿了一半', '短文没有说'], '“它躲在大树叶下,一点儿也没淋湿”。', { passage: STORY }),
  qRd(3, '小蚂蚁的心情是怎样的?', '高兴', ['难过', '生气', '害怕'], '小蚂蚁高兴地说:“这把伞真大呀!”', { passage: STORY }),
  qRd(3, '短文写的是什么天气?', '下雨', ['晴天', '下雪', '刮大风'], '短文开头写“下雨了”。', { passage: STORY }),

  qNum(1, '“三”的英语是哪一个?', 'three', ['two', 'four', 'five'], 'one 一、two 二、three 三。', { lang: 'en', speak: 'three' }),
  qNum(1, '“seven”表示数字几?', '7', ['6', '8', '9'], 'seven 是 7。', { lang: 'en', speak: 'seven' }),
  qNum(2, 'Five plus two is ___. 选出正确的英文数字。', 'seven', ['six', 'eight', 'nine'], 'five 是 5,two 是 2,5 + 2 = 7,7 的英语是 seven。', { lang: 'en', speak: 'Five plus two is seven' }),
  qNum(2, '“九”的英语是哪一个?', 'nine', ['eight', 'ten', 'six'], 'nine 是九。', { lang: 'en', speak: 'nine' }),
  qNum(3, 'Ten minus four is ___. 选出正确的英文数字。', 'six', ['five', 'seven', 'four'], 'ten 是 10,four 是 4,10 - 4 = 6,6 的英语是 six。', { lang: 'en', speak: 'Ten minus four is six' }),
  qNum(3, '“one”表示数字几?', '1', ['2', '3', '10'], 'one 是 1。', { lang: 'en', speak: 'one' }),

  qAni(1, '“狗”的英语是哪一个?', 'dog', ['cat', 'pig', 'bird'], 'dog 是狗。', { lang: 'en', speak: 'dog' }),
  qAni(1, '“cat”是什么动物?', '猫', ['狗', '猪', '鸟'], 'cat 是猫。', { lang: 'en', speak: 'cat' }),
  qAni(2, '“小鸟”的英语是哪一个?', 'bird', ['duck', 'dog', 'cat'], 'bird 是小鸟。', { lang: 'en', speak: 'bird' }),
  qAni(2, '“panda”是什么动物?', '熊猫', ['老虎', '猴子', '大象'], 'panda 是熊猫。', { lang: 'en', speak: 'panda' }),
  qAni(3, '“猪”的英语是哪一个?', 'pig', ['dog', 'duck', 'bird'], 'pig 是猪。', { lang: 'en', speak: 'pig' }),
  qAni(3, '“duck”是什么动物?', '鸭子', ['小鸡', '小鸟', '小猫'], 'duck 是鸭子。', { lang: 'en', speak: 'duck' }),

  ...poemSet({
    prefix: 'g1bp',
    kp: po,
    rule: '先读整首诗,想象画面,再根据上一句的意思和押韵选择下一句。',
    diffs: [1, 2, 2, 3, 3, 4],
    poems: [
      { title: '小池', author: '宋·杨万里', lines: ['泉眼无声惜细流', '树阴照水爱晴柔', '小荷才露尖尖角', '早有蜻蜓立上头'], hint: '小荷叶刚刚露出尖尖的角,什么小动物已经停在上头了?' },
      { title: '赠汪伦', author: '唐·李白', lines: ['李白乘舟将欲行', '忽闻岸上踏歌声', '桃花潭水深千尺', '不及汪伦送我情'], hint: '诗人和朋友的情谊,比桃花潭水还要深。' },
    ],
  }),
  ...poemSet({
    prefix: 'g1bx',
    kp: px,
    rule: '先想象诗中的画面:牧童、小娃在做什么,再顺着意思选出下一句。',
    diffs: [1, 2, 2, 3, 3, 4],
    poems: [
      { title: '所见', author: '清·袁枚', lines: ['牧童骑黄牛', '歌声振林樾', '意欲捕鸣蝉', '忽然闭口立'], hint: '牧童想捉树上的蝉,所以突然怎么样了呢?' },
      { title: '池上', author: '唐·白居易', lines: ['小娃撑小艇', '偷采白莲回', '不解藏踪迹', '浮萍一道开'], hint: '小娃不知道藏起自己的踪迹,水面上的浮萍被小船分开了。' },
    ],
  }),
].map((q) => ({ ...q, kp: q.kp }));

export const REGIONS = [
  {
    id: 'math', name: '数塔城', subject: '数学', color: '#3b5bdb', chapter: '第二章 百数大街的冒险',
    stages: [
      { id: 'g1b-math-1', name: '百数大街', kps: ['g1b.math.hundred'], monsters: ['数位小怪', '十位迷糊精', '数位小怪'] },
      { id: 'g1b-math-2', name: '破十小桥', kps: ['g1b.math.sub20'], monsters: ['退位小妖', '破十精灵', '退位小妖'] },
      { id: 'g1b-math-3', name: '进位集市', kps: ['g1b.math.add100'], monsters: ['进位捣蛋鬼', '整十精灵', '进位捣蛋鬼'] },
      { id: 'g1b-math-4', name: '小小银行', kps: ['g1b.math.money'], monsters: ['金币迷糊怪', '零钱小妖', '金币迷糊怪'] },
      { id: 'g1b-math-5', name: '量尺花园', kps: ['g1b.math.length'], monsters: ['长短小怪', '单位迷糊虫', '长短小怪'] },
      { id: 'g1b-math-6', name: '规律回廊', kps: ['g1b.math.pattern'], monsters: ['乱序小精灵', '跳格小妖', '乱序小精灵'] },
      { id: 'g1b-math-boss', name: 'Boss:百数大街守卫', kps: ['g1b.math.hundred', 'g1b.math.sub20', 'g1b.math.add100', 'g1b.math.money'], boss: '百数守卫·乱进位' },
    ],
  },
  {
    id: 'chn', name: '墨香林', subject: '语文', color: '#2f9e6e', chapter: '第二章 合字花园',
    stages: [
      { id: 'g1b-chn-1', name: '合字草地', kps: ['g1b.chn.words'], monsters: ['合字小精灵', '拆字迷糊怪', '合字小精灵'] },
      { id: 'g1b-chn-2', name: '偏旁小溪', kps: ['g1b.chn.radical'], monsters: ['偏旁走失怪', '部首小迷糊', '偏旁走失怪'] },
      { id: 'g1b-chn-3', name: '搭配花圃', kps: ['g1b.chn.match'], monsters: ['量词虫', '搭配蝴蝶', '量词虫'] },
      { id: 'g1b-chn-4', name: '雨中小屋', kps: ['g1b.chn.reading'], monsters: ['跳行书虫', '糊涂书虫', '跳行书虫'] },
      { id: 'g1b-chn-boss', name: 'Boss:合字树妖', kps: ['g1b.chn.words', 'g1b.chn.radical', 'g1b.chn.match'], boss: '合字树妖·乱拆拆' },
    ],
  },
  {
    id: 'eng', name: '彩虹港', subject: '英语', color: '#e8590c', chapter: '第二章 数字码头',
    stages: [
      { id: 'g1b-eng-1', name: '数字码头', kps: ['g1b.eng.numbers'], monsters: ['数字海盗', '数数鹦鹉', '数字海盗'] },
      { id: 'g1b-eng-2', name: '动物小岛', kps: ['g1b.eng.animals'], monsters: ['动物水母', '学舌鹦鹉', '动物水母'] },
      { id: 'g1b-eng-boss', name: 'Boss:数字小船长', kps: ['g1b.eng.numbers', 'g1b.eng.animals'], boss: '数字小船长·乱数数' },
    ],
  },
  {
    id: 'poem', name: '诗仙阁', subject: '古诗词', color: '#7048e8', chapter: '第二章 荷塘诗会',
    stages: [
      { id: 'g1b-poem-1', name: '小池诗廊', kps: ['g1b.poem.classic'], monsters: ['缺句小卷轴', '墨点小妖', '缺句小卷轴'] },
      { id: 'g1b-poem-2', name: '池上诗台', kps: ['g1b.poem.ext'], monsters: ['小娃书灵', '墨点小妖', '小娃书灵'] },
      { id: 'g1b-poem-boss', name: 'Boss:荷塘小诗灵', kps: ['g1b.poem.classic', 'g1b.poem.ext'], boss: '荷塘小诗灵·忘忘' },
    ],
  },
];
