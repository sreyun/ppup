// 五年级(下)课程内容:因数倍数、分数意义与加减、稍复杂方程、长方体正方体、可能性与观察物体,以及易错字词、名著常识、修辞表达、阅读和英文健康建议与将来时。
import { bankQ, poemSet } from './tiny.js';

export const KNOWLEDGE_POINTS = [
  { id: 'g5b.math.factor', subject: 'math', name: '因数、倍数、质数与合数' },
  { id: 'g5b.math.fraction', subject: 'math', name: '分数的意义与性质(约分通分)' },
  { id: 'g5b.math.fracop', subject: 'math', name: '分数的加减法' },
  { id: 'g5b.math.equation', subject: 'math', name: '稍复杂的方程' },
  { id: 'g5b.math.volume', subject: 'math', name: '长方体与正方体的表面积和体积' },
  { id: 'g5b.math.stats', subject: 'math', name: '可能性与观察物体' },
  { id: 'g5b.chn.words', subject: 'chn', name: '易错字与词语' },
  { id: 'g5b.chn.literature', subject: 'chn', name: '名著与文学常识' },
  { id: 'g5b.chn.rhetoric', subject: 'chn', name: '修辞与表达' },
  { id: 'g5b.chn.reading', subject: 'chn', name: '阅读理解' },
  { id: 'g5b.eng.health', subject: 'eng', name: '健康与建议' },
  { id: 'g5b.eng.future', subject: 'eng', name: '一般将来时与情态动词' },
  { id: 'g5b.poem.classic', subject: 'poem', name: '课内古诗' },
  { id: 'g5b.poem.ext', subject: 'poem', name: '古诗拓展' },
];

const mathFraction = 'g5b.math.fraction';
const mathVolume = 'g5b.math.volume';
const mathStats = 'g5b.math.stats';
const words = 'g5b.chn.words';
const lit = 'g5b.chn.literature';
const rhet = 'g5b.chn.rhetoric';
const rd = 'g5b.chn.reading';
const enHealth = 'g5b.eng.health';
const enFuture = 'g5b.eng.future';
const po = 'g5b.poem.classic';
const px = 'g5b.poem.ext';

const qFrac = bankQ('g5bm2', mathFraction, '分数的基本性质:分子和分母同时乘或除以相同的数(0 除外),分数的大小不变;约分要约成最简分数,通分要找最小公倍数作公分母。');
const qVol = bankQ('g5bm5', mathVolume, '长方体体积 = 长 × 宽 × 高 = 底面积 × 高,表面积 =(长×宽 + 长×高 + 宽×高)× 2;正方体体积 = 棱长³,表面积 = 棱长² × 6。');
const qStats = bankQ('g5bm6', mathStats, '可能性可以用分数表示:所求情况数 ÷ 所有可能情况数;观察物体从正面、上面、左面看到的图形可能不同。');
const qWords = bankQ('g5bc1', words, '易错字要结合字义记字形,如“迫不及待”的“及”是“来不及”的意思,“再接再厉”的“厉”同“砺”,是磨快的意思。');
const qLit = bankQ('g5bc2', lit, '把名著、作者、主要人物和经典情节连成一条线来记,不要张冠李戴。');
const qRhet = bankQ('g5bc3', rhet, '先判断句子用了哪种修辞(比喻、拟人、夸张、排比、反问、设问),再体会它的表达效果;改写反问句时去掉反问词,把否定变肯定。');
const qRd = bankQ('g5bc4', rd, '读写人叙事的文章,要抓住人物的动作、语言和神态,体会人物的性格和情感。');
const qHealth = bankQ('g5be1', enHealth, '身体不适的单词要会认:headache 头痛、toothache 牙痛、cold 感冒;提建议常用 should/shouldn’t。');
const qFuture = bankQ('g5be2', enFuture, '一般将来时表示将来要做的事:will + 动词原形,或 be going to + 动词原形;情态动词 should 表示“应该”。');

const STORY = '外婆的院子里有一棵桂花树。每年秋天,金黄的桂花挂满枝头,外婆就搬出小竹凳,铺开白布,轻轻地摇着树枝。桂花像小雨一样落下来,院子里全是香甜的味道。外婆把桂花晒干,做成香甜的桂花糕。我总爱蹲在旁边看,趁外婆不注意,偷偷捏一块放进嘴里。外婆看见了,只是笑眯眯地说:“小馋猫!”';

export const QUESTIONS = [
  qFrac(1, '把 12/18 约成最简分数是多少?', '2/3', ['3/4', '6/9', '4/6'], '12 和 18 的最大公因数是 6,分子分母同时除以 6,得 2/3。'),
  qFrac(1, '把 1/3 和 1/4 通分,公分母最小是多少?', '12', ['7', '24', '6'], '3 和 4 的最小公倍数是 12,所以最小公分母是 12。'),
  qFrac(2, '5/8 的分子和分母同时乘 2,得到几分之几?', '10/16', ['10/8', '5/16', '7/10'], '分子 5 × 2 = 10,分母 8 × 2 = 16,得 10/16。'),
  qFrac(2, '2/3 和 3/5 相比,哪个大?', '2/3', ['3/5', '一样大', '无法比较'], '通分:2/3 = 10/15,3/5 = 9/15,10/15 > 9/15,所以 2/3 大。'),
  qFrac(3, '分母是 8 的最大真分数是多少?', '7/8', ['8/8', '1/8', '9/8'], '真分数的分子小于分母,分母是 8 时分子最大是 7,得 7/8。'),
  qFrac(3, '把 0.75 化成分数是多少?', '3/4', ['7/5', '75/10', '1/4'], '0.75 = 75/100,分子分母同时除以 25,得 3/4。'),

  qVol(1, '长方体的长是 5 厘米,宽是 4 厘米,高是 3 厘米,体积是多少立方厘米?', '60 立方厘米', ['20 立方厘米', '94 立方厘米', '12 立方厘米'], '体积 = 长 × 宽 × 高 = 5 × 4 × 3 = 60(立方厘米)。'),
  qVol(1, '正方体的棱长是 4 分米,表面积是多少平方分米?', '96 平方分米', ['64 平方分米', '48 平方分米', '16 平方分米'], '表面积 = 棱长 × 棱长 × 6 = 4 × 4 × 6 = 96(平方分米)。'),
  qVol(2, '正方体的棱长是 3 厘米,体积是多少立方厘米?', '27 立方厘米', ['9 立方厘米', '54 立方厘米', '18 立方厘米'], '体积 = 棱长³ = 3 × 3 × 3 = 27(立方厘米)。'),
  qVol(2, '长方体的长是 6 米,宽是 5 米,高是 2 米,表面积是多少平方米?', '104 平方米', ['60 平方米', '74 平方米', '52 平方米'], '表面积 =(6×5 + 6×2 + 5×2)× 2 =(30 + 12 + 10)× 2 = 104(平方米)。'),
  qVol(3, '1 立方米等于多少立方分米?', '1000 立方分米', ['100 立方分米', '10 立方分米', '10000 立方分米'], '1 米 = 10 分米,1 立方米 = 10 × 10 × 10 = 1000(立方分米)。'),
  qVol(3, '一个长方体的体积是 72 立方厘米,底面积是 9 平方厘米,高是多少厘米?', '8 厘米', ['63 厘米', '6 厘米', '9 厘米'], '高 = 体积 ÷ 底面积 = 72 ÷ 9 = 8(厘米)。'),

  qStats(1, '抛一枚硬币,正面朝上的可能性是多少?', '1/2', ['1/4', '1', '0'], '硬币只有正反两面,正面朝上的可能性是 1/2。'),
  qStats(1, '袋子里有 3 个红球和 7 个白球,任意摸一个,摸到哪种球的可能性大?', '白球', ['红球', '一样大', '不可能摸到红球'], '白球数量多,摸到白球的可能性大。'),
  qStats(2, '下面哪个事件是确定事件?', '太阳从东方升起', ['明天会下雨', '抛硬币正面朝上', '抽签抽到第一号'], '太阳从东方升起一定会发生,是确定事件。'),
  qStats(2, '转盘平均分成 4 份,红色占 1 份,指针停在红色区域的可能性是多少?', '1/4', ['1/2', '3/4', '1'], '红色占 1 份,一共 4 份,可能性是 1/4。'),
  qStats(3, '从标有 1、2、3、4 的四张卡片中任抽一张,抽到偶数的可能性是多少?', '1/2', ['1/4', '3/4', '1/3'], '偶数有 2 和 4 两张,2 ÷ 4 = 1/2。'),
  qStats(3, '从正面观察一个立体图形,看到的图形通常叫做什么?', '正视图', ['俯视图', '左视图', '展开图'], '从正面看到的图形叫正视图,从上面看叫俯视图,从左面看叫左视图。'),

  qWords(1, '下面哪个成语没有错别字?', '一如既往', ['迫不急待', '再接再励', '变本加利'], '“迫不及待”的“及”不能写成“急”,“再接再厉”的“厉”不能写成“励”,“变本加厉”的“厉”也不能写成“利”。'),
  qWords(1, '“迫不急待”中的“急”应该改成哪个字?', '及', ['级', '极', '集'], '“迫不及待”意思是急迫得不能再等待,“及”是“来不及”的意思。'),
  qWords(2, '“再接再厉”中的“厉”能写成“励”吗?', '不能,“厉”原指磨快', ['能,两个字意思一样', '能,“励”表示鼓励', '不能,应该写成“利”'], '“再接再厉”原指公鸡相斗时磨快嘴再上,比喻继续努力,“厉”同“砺”。'),
  qWords(2, '“不耻下问”的意思是什么?', '向学问或地位不如自己的人请教也不感到羞耻', ['不好意思向别人提问', '不愿意问问题', '喜欢问别人隐私'], '“耻”是“以……为耻”,“下问”是向不如自己的人请教。'),
  qWords(3, '“川流不息”中的“川”指什么?', '河流', ['四川', '山川的小路', '船'], '“川”是河流,像河水一样连续不断。'),
  qWords(3, '“变本加厉”中的“厉”是什么意思?', '猛烈、厉害', ['鼓励', '磨刀', '利益'], '“变本加厉”指情况变得比原来更加严重,“厉”是猛烈、厉害。'),

  qLit(1, '《草船借箭》出自哪部名著?', '《三国演义》', ['《水浒传》', '《西游记》', '《红楼梦》'], '《草船借箭》是《三国演义》中的经典故事。'),
  qLit(1, '《景阳冈》中赤手空拳打虎的英雄是谁?', '武松', ['林冲', '宋江', '李逵'], '《水浒传》中武松在景阳冈打虎。'),
  qLit(2, '《猴王出世》出自哪部名著?', '《西游记》', ['《三国演义》', '《水浒传》', '《红楼梦》'], '《猴王出世》选自《西游记》第一回。'),
  qLit(2, '《红楼春趣》出自哪部名著?', '《红楼梦》', ['《西游记》', '《水浒传》', '《三国演义》'], '《红楼春趣》选自《红楼梦》。'),
  qLit(3, '《西游记》中,孙悟空的师父是谁?', '唐僧', ['猪八戒', '沙僧', '如来佛祖'], '孙悟空保护唐僧去西天取经,唐僧是他的师父。'),
  qLit(3, '“三顾茅庐”中,刘备三次去请的人是谁?', '诸葛亮', ['关羽', '张飞', '周瑜'], '刘备三次到隆中拜访,请诸葛亮出山辅佐自己。'),

  qRhet(1, '“难道梅花不是最美的吗?”用了什么修辞手法?', '反问', ['设问', '比喻', '排比'], '用问句表达“梅花是最美的”这个肯定意思,不需要回答,是反问。'),
  qRhet(1, '“小溪唱着歌儿流向远方。”用了什么修辞手法?', '拟人', ['比喻', '夸张', '对偶'], '“唱着歌儿”本来是人的动作,用来写小溪,是拟人。'),
  qRhet(2, '“黄河之水天上来,奔流到海不复回。”主要用了什么修辞手法?', '夸张', ['比喻', '拟人', '反问'], '黄河的水并不是从天上来的,故意写得极其壮观,是夸张。'),
  qRhet(2, '把“这比山还高比海还深的情谊,我们怎么能忘怀?”改成陈述句,哪一句正确?', '这比山还高比海还深的情谊,我们不能忘怀。', ['这比山还高比海还深的情谊,我们能忘怀。', '这比山还高比海还深的情谊,我们怎能忘怀?', '这比山还高比海还深的情谊,我们不会忘怀吗?'], '反问句改成陈述句,去掉“怎么能……呢/怎么能”,把“能”改成“不能”,句意不变。'),
  qRhet(3, '“太阳出来了,小草笑,花儿笑,连小鸟也在笑。”用了什么修辞手法?', '拟人', ['比喻', '夸张', '反问'], '“笑”本来是人的动作,这里写小草、花儿和小鸟,是拟人。'),
  qRhet(3, '“这本书像一位智慧的老师,像一把打开知识大门的钥匙,像一盏照亮前路的明灯。”用了哪些修辞?', '比喻和排比', ['拟人和夸张', '反问和设问', '对偶和夸张'], '三个“像……”是比喻,三个结构相似的句子连用是排比。'),

  qRd(1, '外婆的院子里有一棵什么树?', '桂花树', ['桃树', '梨树', '石榴树'], '短文第一句写“外婆的院子里有一棵桂花树”。', { passage: STORY }),
  qRd(1, '桂花是什么季节开放的?', '秋天', ['春天', '夏天', '冬天'], '“每年秋天,金黄的桂花挂满枝头”。', { passage: STORY }),
  qRd(2, '外婆是怎样收集桂花的?', '铺开白布,轻轻摇树枝', ['爬上树去摘', '用竹竿使劲打', '一朵一朵地捡'], '“铺开白布,轻轻地摇着树枝”,桂花像小雨一样落下来。', { passage: STORY }),
  qRd(2, '外婆把桂花晒干后做成了什么?', '桂花糕', ['桂花茶', '桂花糖', '桂花枕头'], '“外婆把桂花晒干,做成香甜的桂花糕”。', { passage: STORY }),
  qRd(3, '“我”趁外婆不注意做了什么?', '偷偷捏一块桂花糕吃', ['把桂花摇下来', '把白布收起来', '跑出去玩了'], '“趁外婆不注意,偷偷捏一块放进嘴里”。', { passage: STORY }),
  qRd(3, '外婆发现“我”偷吃桂花糕后是什么反应?', '笑眯眯地叫“小馋猫”', ['生气地批评我', '让我把桂花糕全部吃完', '假装没看见,不理我'], '“外婆看见了,只是笑眯眯地说:小馋猫!”', { passage: STORY }),

  qHealth(1, '“牙痛”的英语是哪一个?', 'toothache', ['headache', 'stomachache', 'cold'], 'tooth 牙齿,toothache 牙痛。', { lang: 'en', speak: 'toothache' }),
  qHealth(1, '“头痛”的英语是哪一个?', 'headache', ['toothache', 'fever', 'cough'], 'head 头,headache 头痛。', { lang: 'en', speak: 'headache' }),
  qHealth(2, '“You should see a doctor.”是什么意思?', '你应该去看医生。', ['你应该多喝水。', '你不能去看医生。', '你想当医生吗?'], 'should 表示“应该”,see a doctor 是看医生。', { lang: 'en', speak: 'You should see a doctor.' }),
  qHealth(2, '“吃药”的英语是哪一个?', 'take medicine', ['see a doctor', 'have a cold', 'go to bed'], 'take medicine 是吃药。', { lang: 'en', speak: 'take medicine' }),
  qHealth(3, '“我们应该多喝水。”用英语怎么说?', 'We should drink more water.', ['We should drink more milk.', 'We shouldn’t drink water.', 'We like eating water.'], 'should 后接动词原形,drink more water 多喝水。', { lang: 'en', speak: 'We should drink more water.' }),
  qHealth(3, '“感觉好多了”用英语怎么说?', 'feel better', ['feel bad', 'look better', 'feel tired'], 'feel 是感觉,better 是好多了。', { lang: 'en', speak: 'feel better' }),

  qFuture(1, 'I ___ visit my grandparents tomorrow.', 'will', ['am', 'was', 'did'], 'tomorrow 表示将来,用 will + 动词原形。', { lang: 'en', speak: 'I will visit my grandparents tomorrow.' }),
  qFuture(1, 'She is going to ___ a film tonight.', 'see', ['sees', 'seeing', 'saw'], 'be going to 后面接动词原形。', { lang: 'en', speak: 'She is going to see a film tonight.' }),
  qFuture(2, '___ you go to the park tomorrow?', 'Will', ['Do', 'Did', 'Are'], 'tomorrow 表示将来,一般疑问句用 Will 开头,后面动词用原形。', { lang: 'en', speak: 'Will you go to the park tomorrow?' }),
  qFuture(2, 'They ___ have a party next week.', 'are going to', ['is going to', 'will going', 'going to'], '主语 They 是复数,be 动词用 are,后接 going to + 动词原形。', { lang: 'en', speak: 'They are going to have a party next week.' }),
  qFuture(3, 'You look tired. You ___ have a rest.', 'should', ['shouldn’t', 'will not', 'are not'], 'should 表示建议“应该”,疲劳时应该休息。', { lang: 'en', speak: 'You look tired. You should have a rest.' }),
  qFuture(3, 'You ___ cross the road when the light is red.', 'mustn’t', ['must', 'should', 'can'], '红灯时禁止过马路,mustn’t 表示“禁止、不许”。', { lang: 'en', speak: 'You mustn’t cross the road when the light is red.' }),

  ...poemSet({
    prefix: 'g5bp',
    kp: po,
    rule: '先读整首诗,想象田园劳动和儿童玩耍的画面,再顺着意思和押韵选出下一句。',
    diffs: [1, 2, 2, 3, 3, 4],
    poems: [
      { title: '四时田园杂兴(其三十一)', author: '宋·范成大', lines: ['昼出耘田夜绩麻', '村庄儿女各当家', '童孙未解供耕织', '也傍桑阴学种瓜'], hint: '小孩子虽然不会耕田织布,也在桑树阴下学着种瓜。' },
      { title: '稚子弄冰', author: '宋·杨万里', lines: ['稚子金盆脱晓冰', '彩丝穿取当银钲', '敲成玉磬穿林响', '忽作玻璃碎地声'], hint: '小孩子把冰块当锣敲,忽然冰块掉在地上摔碎了。' },
    ],
  }),
  ...poemSet({
    prefix: 'g5bx',
    kp: px,
    rule: '先读懂诗句写的是边塞还是山河,再顺着意思和押韵选出下一句。',
    diffs: [1, 2, 2, 3, 3, 4],
    poems: [
      { title: '从军行', author: '唐·王昌龄', lines: ['青海长云暗雪山', '孤城遥望玉门关', '黄沙百战穿金甲', '不破楼兰终不还'], hint: '将士们在黄沙中身经百战,铠甲都磨破了,不打败敌人决不回还。' },
      { title: '秋夜将晓出篱门迎凉有感', author: '宋·陆游', lines: ['三万里河东入海', '五千仞岳上摩天', '遗民泪尽胡尘里', '南望王师又一年'], hint: '沦陷区的百姓眼泪都流干了,盼望朝廷的军队又过了一年。' },
    ],
  }),
];

export const REGIONS = [
  {
    id: 'math', name: '数塔城', subject: '数学', color: '#3b5bdb', chapter: '第三章 因数与立方之城',
    stages: [
      { id: 'g5b-math-1', name: '因数花园', kps: ['g5b.math.factor'], monsters: ['因数小妖', '质数精灵', '因数小妖'] },
      { id: 'g5b-math-2', name: '约分工坊', kps: ['g5b.math.fraction'], monsters: ['分母捣蛋鬼', '约分迷糊精', '分母捣蛋鬼'] },
      { id: 'g5b-math-3', name: '通分平台', kps: ['g5b.math.fracop'], monsters: ['公分母怪', '分子小妖', '公分母怪'] },
      { id: 'g5b-math-4', name: '方程天平', kps: ['g5b.math.equation'], monsters: ['未知数幽灵', '天平怪', '未知数幽灵'] },
      { id: 'g5b-math-5', name: '立方工坊', kps: ['g5b.math.volume'], monsters: ['少乘一条边', '体积吞噬者', '少乘一条边'] },
      { id: 'g5b-math-6', name: '可能瞭望台', kps: ['g5b.math.stats'], monsters: ['乱可能精', '视角迷糊怪', '乱可能精'] },
      { id: 'g5b-math-boss', name: 'Boss:立方城守卫', kps: ['g5b.math.factor', 'g5b.math.fraction', 'g5b.math.fracop', 'g5b.math.volume'], boss: '立方城守卫·乱约分' },
    ],
  },
  {
    id: 'chn', name: '墨香林', subject: '语文', color: '#2f9e6e', chapter: '第六章 名著与桂花香',
    stages: [
      { id: 'g5b-chn-1', name: '字词小径', kps: ['g5b.chn.words'], monsters: ['错字精', '别字小妖', '错字精'] },
      { id: 'g5b-chn-2', name: '名著书阁', kps: ['g5b.chn.literature'], monsters: ['张冠李戴怪', '书页精灵', '张冠李戴怪'] },
      { id: 'g5b-chn-3', name: '表达画廊', kps: ['g5b.chn.rhetoric'], monsters: ['修辞变形怪', '反问小妖', '修辞变形怪'] },
      { id: 'g5b-chn-4', name: '桂花小院', kps: ['g5b.chn.reading'], monsters: ['跳行书虫', '糊涂书虫', '跳行书虫'] },
      { id: 'g5b-chn-boss', name: 'Boss:名著书灵', kps: ['g5b.chn.words', 'g5b.chn.literature', 'g5b.chn.rhetoric'], boss: '名著书灵·乱作者' },
    ],
  },
  {
    id: 'eng', name: '彩虹港', subject: '英语', color: '#e8590c', chapter: '第六章 健康码头',
    stages: [
      { id: 'g5b-eng-1', name: '健康集市', kps: ['g5b.eng.health'], monsters: ['病痛水母', '建议鹦鹉', '病痛水母'] },
      { id: 'g5b-eng-2', name: '将来时灯塔', kps: ['g5b.eng.future'], monsters: ['时态章鱼', 'will海鸥', '时态章鱼'] },
      { id: 'g5b-eng-boss', name: 'Boss:健康港船长', kps: ['g5b.eng.health', 'g5b.eng.future'], boss: '健康港船长·乱时态' },
    ],
  },
  {
    id: 'poem', name: '诗仙阁', subject: '古诗词', color: '#7048e8', chapter: '第六章 田园边塞诗卷',
    stages: [
      { id: 'g5b-poem-1', name: '田园诗廊', kps: ['g5b.poem.classic'], monsters: ['缺句卷轴', '墨点小妖', '缺句卷轴'] },
      { id: 'g5b-poem-2', name: '边塞诗台', kps: ['g5b.poem.ext'], monsters: ['边塞书灵', '墨点小妖', '边塞书灵'] },
      { id: 'g5b-poem-boss', name: 'Boss:田园边塞诗灵', kps: ['g5b.poem.classic', 'g5b.poem.ext'], boss: '边塞诗灵·忘忘' },
    ],
  },
];
