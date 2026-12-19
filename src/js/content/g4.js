// 四年级(上)课程内容:三位数乘两位数、除数是两位数的除法、大数、运算定律、分数意义、线与角,以及多音字、成语、修辞、阅读和英文职业地点与一般过去时初步。
import { bankQ, poemSet } from './tiny.js';

export const KNOWLEDGE_POINTS = [
  { id: 'g4.math.mul2', subject: 'math', name: '三位数乘两位数' },
  { id: 'g4.math.div2', subject: 'math', name: '除数是两位数的除法' },
  { id: 'g4.math.bignum', subject: 'math', name: '大数的认识' },
  { id: 'g4.math.law', subject: 'math', name: '运算定律与简便计算' },
  { id: 'g4.math.frac', subject: 'math', name: '分数的意义与同分母加减' },
  { id: 'g4.math.geo', subject: 'math', name: '线与角' },
  { id: 'g4.chn.poly', subject: 'chn', name: '多音字与字音' },
  { id: 'g4.chn.idiom', subject: 'chn', name: '成语积累与运用' },
  { id: 'g4.chn.rhetoric', subject: 'chn', name: '修辞与句式' },
  { id: 'g4.chn.reading', subject: 'chn', name: '阅读理解' },
  { id: 'g4.eng.jobs', subject: 'eng', name: '职业与地点' },
  { id: 'g4.eng.grammar', subject: 'eng', name: '一般现在时与一般过去时' },
  { id: 'g4.poem.classic', subject: 'poem', name: '课内古诗' },
  { id: 'g4.poem.ext', subject: 'poem', name: '古诗拓展' },
];

const mathBig = 'g4.math.bignum';
const mathLaw = 'g4.math.law';
const mathFrac = 'g4.math.frac';
const mathGeo = 'g4.math.geo';
const poly = 'g4.chn.poly';
const idiom = 'g4.chn.idiom';
const rhet = 'g4.chn.rhetoric';
const rd = 'g4.chn.reading';
const enJob = 'g4.eng.jobs';
const enGra = 'g4.eng.grammar';
const po = 'g4.poem.classic';
const px = 'g4.poem.ext';

const qBig = bankQ('g4m3', mathBig, '从右往左四位一级:个级、万级、亿级;读数写数都从高位起,每级末尾的 0 不读,中间连续几个 0 只读一个。');
const qLaw = bankQ('g4m4', mathLaw, '先观察算式的特点,再用乘法交换律、结合律或分配律凑整,使计算简便。');
const qFrac = bankQ('g4m5', mathFrac, '把单位“1”平均分成若干份,表示这样一份或几份的数叫分数;分数单位是 1/分母。');
const qGeo = bankQ('g4m6', mathGeo, '线段有两个端点、可以量长度;射线有一个端点;直线没有端点。直角 90°,平角 180°,周角 360°。');
const qPoly = bankQ('g4c1', poly, '多音字在具体词语里只有一个正确读音,可以回想带这个字的常用词来帮助判断。');
const qIdiom = bankQ('g4c2', idiom, '成语要结合字面意思和故事来理解,用时还要看对象和语境。');
const qRhet = bankQ('g4c3', rhet, '先看句子用了什么修辞,再体会它在句子里起到的表达效果。');
const qRd = bankQ('g4c4', rd, '写景的文章常按时间或观察顺序写,阅读时圈出表示时间、位置变化的词语。');
const qJob = bankQ('g4e1', enJob, '职业单词和地点单词要成对记忆:医生在医院,老师在学校的教室里。');
const qGra = bankQ('g4e2', enGra, 'every day/often 用一般现在时,注意第三人称单数;yesterday/last night 用一般过去时,动词要用过去式。');

const STORY = '清晨,我们来到钱塘江边看潮。江面很平静,越往东越宽。午后一点左右,从远处传来隆隆的响声,好像闷雷滚动。过了一会儿,响声越来越大,只见东边水天相接的地方出现了一条白线,人群又沸腾起来。那条白线很快地向我们移来,逐渐拉长、变粗,横贯江面。';

export const QUESTIONS = [
  qBig(1, '10 个一百万是多少?', '一千万', ['一百万', '一亿', '十万'], '10 个一百万就是一千个万,即一千万。'),
  qBig(1, '一亿里面有多少个千万?', '10 个', ['100 个', '1000 个', '1 个'], '一亿 = 10 个千万。'),
  qBig(2, '3050000 读作什么?', '三百零五万', ['三百五十万', '三千零五万', '三百零五'], '3050000 分成万级 305 和个级 0000,读作三百零五万。'),
  qBig(2, '“四千零八十万”写作哪个数?', '40800000', ['40080000', '4080000', '48000000'], '万级是 4080,个级是 0000,写作 40800000。'),
  qBig(3, '把 560000 改写成用“万”作单位的数是多少?', '56 万', ['560 万', '5.6 万', '56 亿'], '去掉万位后面的 4 个 0,再添上“万”字,是 56 万。'),
  qBig(3, '省略万位后面的尾数,386500 的近似数约是多少万?', '39 万', ['38 万', '386 万', '40 万'], '看千位上的 6,比 5 大,向万位进 1,约是 39 万。'),

  qLaw(1, '25 × 4 = ?', '100', ['1000', '29', '200'], '25 × 4 = 100,这是常用的凑整好朋友。'),
  qLaw(1, '125 × 8 = ?', '1000', ['100', '800', '2000'], '125 × 8 = 1000。'),
  qLaw(2, '25 × 17 × 4 = ?', '1700', ['170', '680', '17000'], '先用乘法交换律算 25 × 4 = 100,再算 100 × 17 = 1700。'),
  qLaw(2, '(20 + 4) × 25 = ?', '600', ['500', '100', '650'], '用乘法分配律:20 × 25 + 4 × 25 = 500 + 100 = 600。'),
  qLaw(3, '125 × 8 × 7 = ?', '7000', ['700', '70000', '1000'], '先用乘法结合律算 125 × 8 = 1000,再乘 7 得 7000。'),
  qLaw(3, '45 × 99 + 45 = ?', '4500', ['4455', '450', '4950'], '把 45 看成 45 × 1,用乘法分配律:45 × (99 + 1) = 45 × 100 = 4500。'),

  qFrac(1, '3/4 的分数单位是多少?', '1/4', ['1/3', '3/4', '4/3'], '分母是 4,分数单位就是 1/4。'),
  qFrac(1, '5/8 里面有几个 1/8?', '5 个', ['8 个', '3 个', '1 个'], '分子是 5,就有 5 个 1/8。'),
  qFrac(2, '把 12 个苹果平均分成 3 份,每份是这些苹果的几分之几?', '1/3', ['3/12', '1/4', '12/3'], '平均分成 3 份,每份就是 1/3。'),
  qFrac(2, '2/9 + 4/9 = ?', '6/9', ['6/18', '2/9', '8/9'], '同分母分数相加,分母不变,分子相加:2 + 4 = 6,得 6/9。'),
  qFrac(3, '3/6 和 1/2 相比,哪个大?', '一样大', ['3/6 大', '1/2 大', '无法比较'], '3/6 的分子分母同时除以 3 得到 1/2,所以一样大。'),
  qFrac(3, '1 - 5/12 = ?', '7/12', ['5/12', '6/12', '12/7'], '把 1 看成 12/12,12/12 - 5/12 = 7/12。'),

  qGeo(1, '直线、射线和线段中,长度可以度量的是哪一个?', '线段', ['直线', '射线', '直线和射线'], '线段有两个端点,长度是有限的,可以量出来。'),
  qGeo(1, '射线有几个端点?', '1 个', ['0 个', '2 个', '无数个'], '射线只有一个端点,向一端无限延伸。'),
  qGeo(2, '直线有几个端点?', '0 个', ['1 个', '2 个', '3 个'], '直线没有端点,向两端无限延伸。'),
  qGeo(2, '直角是多少度?', '90°', ['45°', '180°', '360°'], '直角是 90°。'),
  qGeo(3, '平角是多少度?', '180°', ['90°', '360°', '100°'], '平角的两条边成一条直线,是 180°。'),
  qGeo(3, '在同一平面内,两条直线不相交,这两条直线互相怎样?', '平行', ['垂直', '相交', '重合'], '同一平面内不相交的两条直线互相平行。'),

  qPoly(1, '“屏幕”的“屏”读什么?', 'píng', ['bǐng', 'pín', 'bīng'], '“屏幕”读 píng mù。'),
  qPoly(1, '“闷雷”的“闷”读什么?', 'mèn', ['mēn', 'mén', 'mèng'], '“闷雷”指声音低沉的雷,读 mèn。'),
  qPoly(2, '“薄雾”的“薄”读什么?', 'bó', ['báo', 'bò', 'bō'], '“薄雾”是书面语,读 bó。'),
  qPoly(2, '“号叫”的“号”读什么?', 'háo', ['hào', 'hǎo', 'hāo'], '“号叫”表示大声叫,读 háo。'),
  qPoly(3, '“差别”的“差”读什么?', 'chā', ['chà', 'chāi', 'cī'], '“差别”表示不同,读 chā。'),
  qPoly(3, '“风号浪吼”的“号”读什么?', 'háo', ['hào', 'hǎo', 'hāo'], '“风号浪吼”形容风浪发出很大的声音,“号”读 háo。'),

  qIdiom(1, '“震耳欲聋”形容什么?', '声音非常大', ['非常安静', '速度很快', '颜色很亮'], '声音大得好像要把耳朵震聋了。'),
  qIdiom(1, '“鸦雀无声”形容什么?', '非常安静', ['非常吵闹', '非常热闹', '非常害怕'], '连乌鸦麻雀的声音都没有,形容非常安静。'),
  qIdiom(2, '“人山人海”形容什么?', '人非常多', ['山很高', '海很大', '人很少'], '人像山一样多、像海一样广,形容人非常多。'),
  qIdiom(2, '“精卫填海”比喻什么?', '意志坚决、不畏艰难', ['喜欢大海', '喜欢小鸟', '做事半途而废'], '精卫鸟天天衔石子填海,比喻意志坚决、不畏艰难。'),
  qIdiom(3, '“愚公移山”比喻什么?', '有毅力、不怕困难', ['搬家很麻烦', '山很高大', '做事不动脑筋'], '愚公带领子孙坚持挖山,比喻有毅力、不怕困难。'),
  qIdiom(3, '“画龙点睛”比喻什么?', '在关键处加上一笔使内容更生动', ['画画要画眼睛', '做事多此一举', '画画要画得很快'], '画好龙后再点上眼睛,龙就活了,比喻在关键处点明要旨。'),

  qRhet(1, '“两个黄鹂鸣翠柳,一行白鹭上青天。”这两句诗用了什么修辞?', '对偶', ['夸张', '拟人', '反问'], '上下两句字数相等、结构相同、词性相对,是对偶。'),
  qRhet(1, '“什么是幸福?幸福就是一家人在一起。”用了什么修辞?', '设问', ['反问', '比喻', '排比'], '先提出问题,再自己回答,是设问。'),
  qRhet(2, '“难道我们能被困难吓倒吗?”用了什么修辞?', '反问', ['设问', '比喻', '夸张'], '用问句表达“我们不能被困难吓倒”的肯定意思,是反问。'),
  qRhet(2, '“那声音如同山崩地裂。”用了什么修辞?', '比喻', ['拟人', '排比', '设问'], '把潮水的声音比作山崩地裂的声音,是比喻。'),
  qRhet(3, '“每个小水珠都像一个小生命。”用了什么修辞?', '比喻', ['夸张', '排比', '反问'], '把小水珠比作小生命,是比喻。'),
  qRhet(3, '“那声音好像把大地都震得颤动起来。”用了什么修辞?', '夸张', ['拟人', '对偶', '设问'], '声音震得大地颤动,故意把程度说得很突出,是夸张。'),

  qRd(1, '“我们”是什么时候来到钱塘江边看潮的?', '清晨', ['中午', '傍晚', '深夜'], '短文第一句写“清晨,我们来到钱塘江边看潮”。', { passage: STORY }),
  qRd(1, '潮水的声音是什么时候传来的?', '午后一点左右', ['清晨', '傍晚', '半夜'], '“午后一点左右,从远处传来隆隆的响声”。', { passage: STORY }),
  qRd(2, '潮水的声音好像什么?', '闷雷滚动', ['小鸟唱歌', '大风呼啸', '流水叮咚'], '“好像闷雷滚动”。', { passage: STORY }),
  qRd(2, '白线出现在什么地方?', '水天相接的地方', ['江的中间', '岸边', '我们脚下'], '“东边水天相接的地方出现了一条白线”。', { passage: STORY }),
  qRd(3, '看到白线出现,人群有什么反应?', '沸腾起来', ['安静下来', '纷纷离开', '睡着了'], '“人群又沸腾起来”。', { passage: STORY }),
  qRd(3, '短文是按照什么顺序写潮水来时的景象的?', '时间顺序和由远到近的顺序', ['由近到远的顺序', '从上到下的顺序', '从中间到两边的顺序'], '“午后一点左右”“过了一会儿”是时间顺序,从远处到移来是由远到近。', { passage: STORY }),

  qJob(1, '“医生”的英语是哪一个?', 'doctor', ['teacher', 'driver', 'cook'], 'doctor 是医生。', { lang: 'en', speak: 'doctor' }),
  qJob(1, '“警察”的英语是哪一个?', 'police officer', ['postman', 'farmer', 'nurse'], 'police officer 是警察。', { lang: 'en', speak: 'police officer' }),
  qJob(2, '“hospital”是什么地方?', '医院', ['学校', '图书馆', '邮局'], 'hospital 是医院。', { lang: 'en', speak: 'hospital' }),
  qJob(2, '“library”是什么地方?', '图书馆', ['医院', '商店', '电影院'], 'library 是图书馆。', { lang: 'en', speak: 'library' }),
  qJob(3, '“cook”是什么职业?', '厨师', ['司机', '医生', '作家'], 'cook 作名词时是厨师。', { lang: 'en', speak: 'cook' }),
  qJob(3, '“post office”是什么地方?', '邮局', ['书店', '超市', '公园'], 'post office 是邮局。', { lang: 'en', speak: 'post office' }),

  qGra(1, 'Tom ___ football every Sunday.', 'plays', ['play', 'played', 'playing'], 'every Sunday 表示经常做,用一般现在时;Tom 是第三人称单数,动词加 s。', { lang: 'en', speak: 'Tom plays football every Sunday.' }),
  qGra(1, 'My mother often ___ dinner at home.', 'cooks', ['cook', 'cooking', 'cooked'], 'often 表示经常,主语 My mother 是第三人称单数,动词加 s。', { lang: 'en', speak: 'My mother often cooks dinner at home.' }),
  qGra(2, 'I ___ to school by bus yesterday.', 'went', ['go', 'goes', 'going'], 'yesterday 表示过去,go 的过去式是 went。', { lang: 'en', speak: 'I went to school by bus yesterday.' }),
  qGra(2, 'She ___ her homework last night.', 'did', ['does', 'do', 'doing'], 'last night 表示过去,do 的过去式是 did。', { lang: 'en', speak: 'She did her homework last night.' }),
  qGra(3, 'They ___ happy at the party last Sunday.', 'were', ['are', 'is', 'was'], 'last Sunday 表示过去,主语 They 是复数,be 动词用 were。', { lang: 'en', speak: 'They were happy at the party last Sunday.' }),
  qGra(3, '___ you watch TV last night?', 'Did', ['Do', 'Does', 'Are'], 'last night 表示过去,一般疑问句用 Did 开头,后面动词用原形。', { lang: 'en', speak: 'Did you watch TV last night?' }),

  ...poemSet({
    prefix: 'g4p',
    kp: po,
    rule: '先读整首诗,想象画面和颜色,再顺着意思和押韵选出下一句。',
    diffs: [1, 2, 2, 3, 3, 4],
    poems: [
      { title: '暮江吟', author: '唐·白居易', lines: ['一道残阳铺水中', '半江瑟瑟半江红', '可怜九月初三夜', '露似真珠月似弓'], hint: '九月初三的夜晚很可爱,露珠像珍珠,月亮像弯弓。' },
      { title: '题西林壁', author: '宋·苏轼', lines: ['横看成岭侧成峰', '远近高低各不同', '不识庐山真面目', '只缘身在此山中'], hint: '为什么认不清庐山的真面目?因为自己就在这山里。' },
    ],
  }),
  ...poemSet({
    prefix: 'g4x',
    kp: px,
    rule: '先读懂诗句里的比喻和画面,再顺着意思和押韵选出下一句。',
    diffs: [1, 2, 2, 3, 3, 4],
    poems: [
      { title: '雪梅', author: '宋·卢钺', lines: ['梅雪争春未肯降', '骚人阁笔费评章', '梅须逊雪三分白', '雪却输梅一段香'], hint: '梅花比不上雪白,雪却比不上梅花香。' },
      { title: '嫦娥', author: '唐·李商隐', lines: ['云母屏风烛影深', '长河渐落晓星沉', '嫦娥应悔偷灵药', '碧海青天夜夜心'], hint: '嫦娥大概后悔偷吃了灵药,只能在碧海青天之间夜夜孤单。' },
    ],
  }),
];

export const REGIONS = [
  {
    id: 'math', name: '数塔城', subject: '数学', color: '#3b5bdb', chapter: '第一章 大数塔与巧算阁',
    stages: [
      { id: 'g4-math-1', name: '大数高塔', kps: ['g4.math.bignum'], monsters: ['数位错乱怪', '零的迷糊精', '数位错乱怪'] },
      { id: 'g4-math-2', name: '三位乘法厅', kps: ['g4.math.mul2'], monsters: ['进位妖', '漏零怪', '进位妖'] },
      { id: 'g4-math-3', name: '试商暗道', kps: ['g4.math.div2'], monsters: ['试商螃蟹', '余数虫', '试商螃蟹'] },
      { id: 'g4-math-4', name: '巧算平台', kps: ['g4.math.law'], monsters: ['顺序捣蛋鬼', '凑整小精灵', '顺序捣蛋鬼'] },
      { id: 'g4-math-5', name: '分数工坊', kps: ['g4.math.frac'], monsters: ['分母捣蛋鬼', '假分数精', '分母捣蛋鬼'] },
      { id: 'g4-math-6', name: '线与角回廊', kps: ['g4.math.geo'], monsters: ['乱角怪', '弯线小妖', '乱角怪'] },
      { id: 'g4-math-boss', name: 'Boss:大数塔守卫', kps: ['g4.math.mul2', 'g4.math.law', 'g4.math.frac', 'g4.math.geo'], boss: '大数塔守卫·乱数位' },
    ],
  },
  {
    id: 'chn', name: '墨香林', subject: '语文', color: '#2f9e6e', chapter: '第四章 大潮书声',
    stages: [
      { id: 'g4-chn-1', name: '字音竹林', kps: ['g4.chn.poly'], monsters: ['读音变色龙', '声调捣蛋鬼', '读音变色龙'] },
      { id: 'g4-chn-2', name: '成语石阶', kps: ['g4.chn.idiom'], monsters: ['成语错字精', '典故迷糊怪', '成语错字精'] },
      { id: 'g4-chn-3', name: '修辞画廊', kps: ['g4.chn.rhetoric'], monsters: ['比喻变形怪', '夸张吹泡精', '比喻变形怪'] },
      { id: 'g4-chn-4', name: '大潮观景台', kps: ['g4.chn.reading'], monsters: ['跳行书虫', '糊涂书虫', '跳行书虫'] },
      { id: 'g4-chn-boss', name: 'Boss:观潮书灵', kps: ['g4.chn.poly', 'g4.chn.idiom', 'g4.chn.rhetoric'], boss: '观潮书灵·乱读音' },
    ],
  },
  {
    id: 'eng', name: '彩虹港', subject: '英语', color: '#e8590c', chapter: '第四章 职业码头',
    stages: [
      { id: 'g4-eng-1', name: '职业集市', kps: ['g4.eng.jobs'], monsters: ['职业水母', '地点章鱼', '职业水母'] },
      { id: 'g4-eng-2', name: '时光灯塔', kps: ['g4.eng.grammar'], monsters: ['时态螃蟹', '过去式鹦鹉', '时态螃蟹'] },
      { id: 'g4-eng-boss', name: 'Boss:职业港船长', kps: ['g4.eng.jobs', 'g4.eng.grammar'], boss: '职业港船长·乱时态' },
    ],
  },
  {
    id: 'poem', name: '诗仙阁', subject: '古诗词', color: '#7048e8', chapter: '第四章 江月诗卷',
    stages: [
      { id: 'g4-poem-1', name: '暮江诗廊', kps: ['g4.poem.classic'], monsters: ['缺句卷轴', '墨点小妖', '缺句卷轴'] },
      { id: 'g4-poem-2', name: '雪梅诗台', kps: ['g4.poem.ext'], monsters: ['梅花书灵', '墨点小妖', '梅花书灵'] },
      { id: 'g4-poem-boss', name: 'Boss:江月诗灵', kps: ['g4.poem.classic', 'g4.poem.ext'], boss: '江月诗灵·忘忘' },
    ],
  },
];
