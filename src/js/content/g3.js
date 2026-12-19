// 三年级(上)课程内容:多位数乘除一位数、千米与米、分数初步、面积与周长、混合运算,以及多音字、词语、修辞、阅读和英文学校家庭词汇与一般现在时。
import { bankQ, poemSet } from './tiny.js';

export const KNOWLEDGE_POINTS = [
  { id: 'g3.math.mul1', subject: 'math', name: '两、三位数乘一位数' },
  { id: 'g3.math.div1', subject: 'math', name: '两、三位数除以一位数' },
  { id: 'g3.math.km', subject: 'math', name: '千米与米' },
  { id: 'g3.math.frac', subject: 'math', name: '分数的初步认识' },
  { id: 'g3.math.area', subject: 'math', name: '长方形与正方形的面积' },
  { id: 'g3.math.mixed', subject: 'math', name: '两步混合运算' },
  { id: 'g3.chn.poly', subject: 'chn', name: '多音字' },
  { id: 'g3.chn.words', subject: 'chn', name: '词语理解与近反义词' },
  { id: 'g3.chn.rhetoric', subject: 'chn', name: '修辞手法' },
  { id: 'g3.chn.reading', subject: 'chn', name: '阅读理解' },
  { id: 'g3.eng.school', subject: 'eng', name: '学校与家庭词汇' },
  { id: 'g3.eng.grammar', subject: 'eng', name: 'be 动词与一般现在时' },
  { id: 'g3.poem.classic', subject: 'poem', name: '课内古诗' },
  { id: 'g3.poem.ext', subject: 'poem', name: '古诗拓展' },
];

const mathKm = 'g3.math.km';
const mathFrac = 'g3.math.frac';
const mathArea = 'g3.math.area';
const mathMix = 'g3.math.mixed';
const poly = 'g3.chn.poly';
const words = 'g3.chn.words';
const rhet = 'g3.chn.rhetoric';
const rd = 'g3.chn.reading';
const enSch = 'g3.eng.school';
const enGra = 'g3.eng.grammar';
const po = 'g3.poem.classic';
const px = 'g3.poem.ext';

const qKm = bankQ('g3m3', mathKm, '长度单位从大到小:千米、米、分米、厘米、毫米;1 千米 = 1000 米,相邻常用单位间的进率要记清。');
const qFrac = bankQ('g3m4', mathFrac, '把一个整体平均分成若干份,表示其中一份或几份的数叫分数;平均分成几份,分母就是几。');
const qArea = bankQ('g3m5', mathArea, '长方形面积 = 长 × 宽,正方形面积 = 边长 × 边长;周长用长度单位,面积用平方单位。');
const qMix = bankQ('g3m6', mathMix, '两步混合运算:先算乘除,后算加减;有小括号要先算小括号里面的。');
const qPoly = bankQ('g3c1', poly, '多音字要根据词语的意思判断读音,把词语放进句子里读一读。');
const qWords = bankQ('g3c2', words, '理解词语可以联系上下文,也可以找近义词、反义词来帮助体会。');
const qRhet = bankQ('g3c3', rhet, '比喻是打比方,拟人是把物当人写,夸张是故意说得特别大或特别小,排比是三个以上结构相似的句子。');
const qRd = bankQ('g3c4', rd, '阅读时先圈出题目中的关键词,再回到短文里找相关的句子,最后用自己的话概括。');
const qSch = bankQ('g3e1', enSch, '把地点、家人单词和生活中的场景联系起来记。');
const qGra = bankQ('g3e2', enGra, 'be 动词要和主语搭配:I 用 am,you/we/they 用 are,he/she/it 用 is;一般现在时第三人称单数动词加 s 或 es。');

const STORY = '外婆家屋后有一片小竹林。春天,笋芽儿钻出泥土,笋尖上还挂着亮晶晶的露珠。夏天,竹叶长得又密又绿,风一吹,竹叶沙沙地响,像在说悄悄话。爷爷常用竹条编篮子,编得又结实又好看。我最喜欢在竹林里听风声,闻竹叶的清香。';

export const QUESTIONS = [
  qKm(1, '1 千米等于多少米?', '1000 米', ['100 米', '10 米', '10000 米'], '1 千米 = 1000 米。'),
  qKm(1, '5 千米等于多少米?', '5000 米', ['500 米', '50 米', '50000 米'], '1 千米 = 1000 米,5 千米就是 5 个 1000 米,即 5000 米。'),
  qKm(2, '3000 米等于多少千米?', '3 千米', ['30 千米', '300 千米', '3000 千米'], '1000 米 = 1 千米,3000 米里有 3 个 1000 米,是 3 千米。'),
  qKm(2, '小明家到学校大约 2(  ),括号里填什么单位最合适?', '千米', ['厘米', '毫米', '分米'], '家到学校的距离比较远,用千米作单位。'),
  qKm(3, '一枚 1 元硬币的厚度大约是 2(  ),括号里填什么单位?', '毫米', ['米', '分米', '千米'], '硬币很薄,厚度用毫米作单位。'),
  qKm(3, '教室的宽大约是 6(  ),括号里填什么单位?', '米', ['千米', '毫米', '厘米'], '教室宽约 6 米,用米作单位。'),

  qFrac(1, '把一个西瓜平均分成 4 份,每份是这个西瓜的几分之几?', '1/4', ['1/2', '4/1', '1/8'], '平均分成 4 份,每份就是四分之一,写作 1/4。'),
  qFrac(1, '3/5 表示把一个整体平均分成 5 份,取其中的几份?', '3 份', ['5 份', '2 份', '1 份'], '分母 5 表示平均分成 5 份,分子 3 表示取 3 份。'),
  qFrac(2, '1/2 和 1/3 哪个大?', '1/2', ['1/3', '一样大', '无法比较'], '同样大的整体,平均分的份数越少,每份越大,所以 1/2 > 1/3。'),
  qFrac(2, '2/7 + 3/7 等于多少?', '5/7', ['5/14', '6/7', '1/7'], '同分母分数相加,分母不变,分子相加:2 + 3 = 5,得 5/7。'),
  qFrac(3, '1 - 3/8 等于多少?', '5/8', ['3/8', '2/8', '8/5'], '把 1 看成 8/8,8/8 - 3/8 = 5/8。'),
  qFrac(3, '把一个蛋糕平均分成 6 份,吃了 2 份,吃了这个蛋糕的几分之几?', '2/6', ['6/2', '2/4', '4/6'], '平均分成 6 份,吃了 2 份,就是 2/6。'),

  qArea(1, '长方形的长是 8 厘米,宽是 5 厘米,面积是多少平方厘米?', '40 平方厘米', ['26 平方厘米', '13 平方厘米', '40 厘米'], '长方形面积 = 长 × 宽 = 8 × 5 = 40(平方厘米)。'),
  qArea(1, '正方形的边长是 6 分米,面积是多少平方分米?', '36 平方分米', ['24 平方分米', '12 平方分米', '36 分米'], '正方形面积 = 边长 × 边长 = 6 × 6 = 36(平方分米)。'),
  qArea(2, '长方形的面积是 24 平方米,长是 6 米,宽是多少米?', '4 米', ['18 米', '6 米', '8 米'], '宽 = 面积 ÷ 长 = 24 ÷ 6 = 4(米)。'),
  qArea(2, '一个正方形的周长是 20 厘米,它的边长是多少厘米?', '5 厘米', ['4 厘米', '10 厘米', '80 厘米'], '正方形周长 = 边长 × 4,边长 = 20 ÷ 4 = 5(厘米)。'),
  qArea(3, '边长 4 厘米的正方形,周长和面积分别是多少?', '16 厘米、16 平方厘米', ['16 厘米、16 厘米', '16 平方厘米、16 平方厘米', '8 厘米、16 平方厘米'], '周长 = 4 × 4 = 16(厘米),面积 = 4 × 4 = 16(平方厘米),数值相同但单位不同。'),
  qArea(3, '1 平方米等于多少平方分米?', '100 平方分米', ['10 平方分米', '1000 平方分米', '1 平方分米'], '1 米 = 10 分米,1 平方米 = 10 × 10 = 100(平方分米)。'),

  qMix(1, '24 + 6 × 5 = ?', '54', ['150', '35', '50'], '先算乘法 6 × 5 = 30,再算 24 + 30 = 54。'),
  qMix(1, '72 ÷ 8 + 15 = ?', '24', ['9', '23', '30'], '先算除法 72 ÷ 8 = 9,再算 9 + 15 = 24。'),
  qMix(2, '(24 + 6) × 5 = ?', '150', ['54', '40', '120'], '有小括号先算括号里:24 + 6 = 30,再算 30 × 5 = 150。'),
  qMix(2, '60 - 36 ÷ 4 = ?', '51', ['6', '54', '56'], '先算除法 36 ÷ 4 = 9,再算 60 - 9 = 51。'),
  qMix(3, '学校买来 3 盒彩笔,每盒 12 支,用去 20 支,还剩多少支?', '16 支', ['36 支', '16 盒', '56 支'], '先算一共有 12 × 3 = 36(支),再减去用去的 20 支:36 - 20 = 16(支)。'),
  qMix(3, '商店有 45 个苹果,卖出 5 盒,每盒 6 个,还剩多少个?', '15 个', ['20 个', '39 个', '15 盒'], '先算卖出 5 × 6 = 30(个),再算 45 - 30 = 15(个)。'),

  qPoly(1, '“放假”的“假”读什么?', 'jià', ['jiǎ', 'xiá', 'jiā'], '“放假”表示休息的日子,读 jià。'),
  qPoly(1, '“好客”的“好”读什么?', 'hào', ['hǎo', 'hāo', 'háo'], '“好客”表示喜欢招待客人,读第四声 hào。'),
  qPoly(2, '“首都”的“都”读什么?', 'dū', ['dōu', 'dūo', 'dǒu'], '“首都”是一个国家的首都城市,读 dū。'),
  qPoly(2, '“弹琴”的“弹”读什么?', 'tán', ['dàn', 'tǎn', 'dān'], '“弹琴”是动作,读 tán;“子弹”的“弹”才读 dàn。'),
  qPoly(3, '“子弹”的“弹”读什么?', 'dàn', ['tán', 'dǎn', 'tān'], '“子弹”是名词,读 dàn。'),
  qPoly(3, '“背包”的“背”读什么?', 'bēi', ['bèi', 'bèn', 'pēi'], '“背包”表示用背驮着东西,读第一声 bēi。'),

  qWords(1, '“丰收”的意思是什么?', '收成好、产量高', ['收成不好', '天气很冷', '东西很少'], '“丰”表示多、丰富,“收”是收成,丰收就是收成好。'),
  qWords(1, '“兴高采烈”形容什么?', '非常高兴', ['非常生气', '非常难过', '非常害怕'], '“兴”是兴致,“采烈”是精神旺盛,形容非常高兴。'),
  qWords(2, '“安静”的反义词是哪一个?', '热闹', ['平静', '宁静', '安全'], '安静和热闹意思相反。'),
  qWords(2, '“谦虚”的反义词是哪一个?', '骄傲', ['虚心', '诚实', '认真'], '谦虚和骄傲意思相反。'),
  qWords(3, '“果然”的意思是什么?', '结果和预料的一样', ['结果和预料的不一样', '表示不确定', '表示反对'], '“果”有结果的意思,“果然”表示事实与所说或所料相符。'),
  qWords(3, '“陆续”的意思是什么?', '先先后后,时断时续', ['一起同时', '一直不停', '完全停止'], '“陆续”表示有先有后,不是一起。'),

  qRhet(1, '“弯弯的月儿像小船。”用了什么修辞手法?', '比喻', ['拟人', '夸张', '排比'], '把月儿比作小船,两者形状相似,是比喻。'),
  qRhet(1, '“小草从地下探出头来。”用了什么修辞手法?', '拟人', ['比喻', '夸张', '反问'], '“探出头来”是把小草当成人来写,是拟人。'),
  qRhet(2, '“飞流直下三千尺”用了什么修辞手法?', '夸张', ['比喻', '拟人', '排比'], '瀑布并没有三千尺,故意把高度说得很大,是夸张。'),
  qRhet(2, '“教室里静得连一根针掉在地上都能听见。”用了什么修辞手法?', '夸张', ['比喻', '拟人', '设问'], '故意把“静”的程度说得特别突出,是夸张。'),
  qRhet(3, '“我们爱祖国,爱人民,爱家乡。”用了什么修辞手法?', '排比', ['比喻', '拟人', '夸张'], '三个结构相似的句子连在一起,增强语气,是排比。'),
  qRhet(3, '“难道我们不应该珍惜时间吗?”用了什么修辞手法?', '反问', ['设问', '比喻', '拟人'], '用问句的形式表达肯定的意思,不需要回答,是反问。'),

  qRd(1, '外婆家屋后有一片什么?', '小竹林', ['小果园', '小菜园', '小花园'], '短文第一句写“外婆家屋后有一片小竹林”。', { passage: STORY }),
  qRd(1, '笋芽儿是什么季节钻出泥土的?', '春天', ['夏天', '秋天', '冬天'], '“春天,笋芽儿钻出泥土”。', { passage: STORY }),
  qRd(2, '竹叶沙沙地响,像在做什么?', '说悄悄话', ['唱歌', '哭泣', '吵架'], '“竹叶沙沙地响,像在说悄悄话”。', { passage: STORY }),
  qRd(2, '爷爷用竹条做什么?', '编篮子', ['扎风筝', '做竹笛', '搭小桥'], '“爷爷常用竹条编篮子”。', { passage: STORY }),
  qRd(3, '爷爷编的篮子是什么样的?', '又结实又好看', ['又大又重', '又小又轻', '又旧又破'], '“编得又结实又好看”。', { passage: STORY }),
  qRd(3, '“我”最喜欢在竹林里做什么?', '听风声、闻竹叶的清香', ['捉迷藏', '挖竹笋', '编篮子'], '最后一句写“我最喜欢在竹林里听风声,闻竹叶的清香”。', { passage: STORY }),

  qSch(1, '“教室”的英语是哪一个?', 'classroom', ['library', 'hospital', 'kitchen'], 'classroom 是教室。', { lang: 'en', speak: 'classroom' }),
  qSch(1, '“图书馆”的英语是哪一个?', 'library', ['classroom', 'hospital', 'kitchen'], 'library 是图书馆。', { lang: 'en', speak: 'library' }),
  qSch(2, '“老师”的英语是哪一个?', 'teacher', ['doctor', 'driver', 'farmer'], 'teacher 是老师。', { lang: 'en', speak: 'teacher' }),
  qSch(2, '“医院”的英语是哪一个?', 'hospital', ['library', 'school', 'kitchen'], 'hospital 是医院。', { lang: 'en', speak: 'hospital' }),
  qSch(3, '“grandfather”指的是谁?', '爷爷或外公', ['爸爸', '哥哥', '叔叔'], 'grandfather 是祖父或外祖父。', { lang: 'en', speak: 'grandfather' }),
  qSch(3, '“厨房”的英语是哪一个?', 'kitchen', ['bedroom', 'classroom', 'library'], 'kitchen 是厨房。', { lang: 'en', speak: 'kitchen' }),

  qGra(1, 'She ___ my sister.', 'is', ['am', 'are', 'be'], '主语 She 是第三人称单数,be 动词用 is。', { lang: 'en', speak: 'She is my sister.' }),
  qGra(1, 'I ___ a student.', 'am', ['is', 'are', 'be'], '主语 I 后面用 am。', { lang: 'en', speak: 'I am a student.' }),
  qGra(2, 'They ___ playing football.', 'are', ['am', 'is', 'be'], '主语 They 是复数,be 动词用 are。', { lang: 'en', speak: 'They are playing football.' }),
  qGra(2, 'Tom ___ to school every day.', 'goes', ['go', 'going', 'went'], 'every day 表示经常发生,主语 Tom 是第三人称单数,动词加 es。', { lang: 'en', speak: 'Tom goes to school every day.' }),
  qGra(3, 'Do you like English? Yes, I ___.', 'do', ['am', 'is', 'does'], '用 Do 提问,就用 do 回答。', { lang: 'en', speak: 'Do you like English? Yes, I do.' }),
  qGra(3, "He doesn't ___ TV in the morning.", 'watch', ['watches', 'watching', 'watched'], "doesn't 后面用动词原形。", { lang: 'en', speak: "He doesn't watch TV in the morning." }),

  ...poemSet({
    prefix: 'g3p',
    kp: po,
    rule: '先读整首诗,想象诗人看到的壮阔画面,再顺着意思和押韵选出下一句。',
    diffs: [1, 2, 2, 3, 3, 4],
    poems: [
      { title: '望天门山', author: '唐·李白', lines: ['天门中断楚江开', '碧水东流至此回', '两岸青山相对出', '孤帆一片日边来'], hint: '两岸的青山好像迎面走来,一片孤帆从太阳那边驶来。' },
      { title: '饮湖上初晴后雨', author: '宋·苏轼', lines: ['水光潋滟晴方好', '山色空蒙雨亦奇', '欲把西湖比西子', '淡妆浓抹总相宜'], hint: '诗人把西湖比作美女西施,不管淡妆还是浓妆都很美。' },
    ],
  }),
  ...poemSet({
    prefix: 'g3x',
    kp: px,
    rule: '先读懂诗句写的是什么季节、什么场景,再顺着画面和押韵选出下一句。',
    diffs: [1, 2, 2, 3, 3, 4],
    poems: [
      { title: '采莲曲', author: '唐·王昌龄', lines: ['荷叶罗裙一色裁', '芙蓉向脸两边开', '乱入池中看不见', '闻歌始觉有人来'], hint: '采莲姑娘的绿裙和荷叶一个颜色,混在荷塘里看不见,听到歌声才知道有人来了。' },
      { title: '元日', author: '宋·王安石', lines: ['爆竹声中一岁除', '春风送暖入屠苏', '千门万户曈曈日', '总把新桃换旧符'], hint: '过年的时候,家家户户把旧的桃符换成新的。' },
    ],
  }),
];

export const REGIONS = [
  {
    id: 'math', name: '数塔城', subject: '数学', color: '#3b5bdb', chapter: '第一章 千尺塔的机关',
    stages: [
      { id: 'g3-math-1', name: '乘法回廊', kps: ['g3.math.mul1'], monsters: ['进位小妖', '乘法迷糊精', '进位小妖'] },
      { id: 'g3-math-2', name: '除法暗道', kps: ['g3.math.div1'], monsters: ['试商怪', '余数小虫', '试商怪'] },
      { id: 'g3-math-3', name: '千米长堤', kps: ['g3.math.km'], monsters: ['单位迷糊怪', '少零怪', '单位迷糊怪'] },
      { id: 'g3-math-4', name: '分数果园', kps: ['g3.math.frac'], monsters: ['分母捣蛋鬼', '分子小妖', '分母捣蛋鬼'] },
      { id: 'g3-math-5', name: '面积工坊', kps: ['g3.math.area'], monsters: ['周长面积混淆怪', '少乘一条边', '混淆怪'] },
      { id: 'g3-math-6', name: '运算高台', kps: ['g3.math.mixed'], monsters: ['顺序捣蛋鬼', '括号迷糊精', '顺序捣蛋鬼'] },
      { id: 'g3-math-boss', name: 'Boss:千尺塔守卫', kps: ['g3.math.mul1', 'g3.math.div1', 'g3.math.frac', 'g3.math.area'], boss: '千尺塔守卫·乱进位' },
    ],
  },
  {
    id: 'chn', name: '墨香林', subject: '语文', color: '#2f9e6e', chapter: '第三章 竹林书声',
    stages: [
      { id: 'g3-chn-1', name: '多音竹径', kps: ['g3.chn.poly'], monsters: ['读音变色龙', '声调捣蛋鬼', '读音变色龙'] },
      { id: 'g3-chn-2', name: '词义花厅', kps: ['g3.chn.words'], monsters: ['词义迷糊蝶', '反义词藤', '词义迷糊蝶'] },
      { id: 'g3-chn-3', name: '修辞画廊', kps: ['g3.chn.rhetoric'], monsters: ['比喻变形怪', '夸张吹泡精', '比喻变形怪'] },
      { id: 'g3-chn-4', name: '竹林故事屋', kps: ['g3.chn.reading'], monsters: ['跳行书虫', '糊涂书虫', '跳行书虫'] },
      { id: 'g3-chn-boss', name: 'Boss:竹林书灵', kps: ['g3.chn.poly', 'g3.chn.words', 'g3.chn.rhetoric'], boss: '竹林书灵·乱读音' },
    ],
  },
  {
    id: 'eng', name: '彩虹港', subject: '英语', color: '#e8590c', chapter: '第三章 校园码头',
    stages: [
      { id: 'g3-eng-1', name: '校园集市', kps: ['g3.eng.school'], monsters: ['单词水母', '拼写海盗', '单词水母'] },
      { id: 'g3-eng-2', name: '语法灯塔', kps: ['g3.eng.grammar'], monsters: ['时态螃蟹', '三单章鱼', '时态螃蟹'] },
      { id: 'g3-eng-boss', name: 'Boss:校园港船长', kps: ['g3.eng.school', 'g3.eng.grammar'], boss: '校园港船长·乱时态' },
    ],
  },
  {
    id: 'poem', name: '诗仙阁', subject: '古诗词', color: '#7048e8', chapter: '第三章 山河诗卷',
    stages: [
      { id: 'g3-poem-1', name: '天门诗台', kps: ['g3.poem.classic'], monsters: ['缺句卷轴', '墨点小妖', '缺句卷轴'] },
      { id: 'g3-poem-2', name: '西湖诗廊', kps: ['g3.poem.ext'], monsters: ['荷香书灵', '墨点小妖', '荷香书灵'] },
      { id: 'g3-poem-boss', name: 'Boss:山河诗灵', kps: ['g3.poem.classic', 'g3.poem.ext'], boss: '山河诗灵·忘忘' },
    ],
  },
];
