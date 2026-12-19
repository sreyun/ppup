// 全年级(g1-g5b)思维提升与高阶拓展题(d4-d5):
// 补齐各册语文、英语、古诗词的高难阶梯与 Boss 关题量,让所有 144 个知识点都有 d4-d5 挑战题,所有 Boss 关都能出满不重复的题。
import { bankQ } from './tiny.js';

// ================= 一年级上(g1) =================
const g1Py = bankQ('g1x1', 'g1.chn.pinyin', '区分平舌音(z、c、s)与翘舌音(zh、ch、sh),并记住整体认读音节。');
const g1Str = bankQ('g1x2', 'g1.chn.stroke', '写字要记住基本笔顺规则:先横后竖、先撇后捺、从上到下、先外后内再封口。');
const g1Rd = bankQ('g1x3', 'g1.chn.reading', '带着问题回到短文里找关键句子,再想一想短文想告诉我们什么。');
const g1Alp = bankQ('g1x4', 'g1.eng.alphabet', '按 26 个英文字母顺序想一想,并注意问候语的使用场景。');
const g1Col = bankQ('g1x5', 'g1.eng.colors', '联系生活中常见物体的颜色,记住颜色单词的英文说法。');

const G1_STORY = '秋天到了,银杏树叶变黄了,像一把把小扇子。风一吹,树叶慢慢飘下来,落在大地上,好像给大地铺了一层金色的地毯。小蚂蚁爬上落叶,开心地把它当成小船。';

const G1_EXT = [
  g1Py(4, '下面哪个字的声母是翘舌音(zh、ch、sh)?', '山(shān)', ['三(sān)', '草(cǎo)', '早(zǎo)'], '“山”的声母是 sh,是翘舌音;“三、草、早”的声母分别是 s、c、z,都是平舌音。'),
  g1Py(5, '“鱼(yú)”的音节去掉声母 y 后,原来的韵母是什么?', 'ü', ['u', 'i', 'o'], 'j、q、x、y 遇到 ü 要去掉两点写成 u,但原来的韵母仍然是 ü。'),
  g1Str(4, '写“回”字时,最后一步应该怎么写?', '最后封口写底横', ['先写底横再写里面', '先写里面的“口”再写外框', '从下往上写'], '全包围结构的字(如“回”“国”)遵循“先外后内再封口”的笔顺规则。'),
  g1Str(5, '“火”字一共有四画,它的第一笔是什么?', '点', ['撇', '竖撇', '捺'], '“火”的笔顺是:点、短撇、竖撇、捺,第一笔是左边的点。'),
  g1Rd(4, '短文里把银杏树叶比作什么?', '小扇子', ['小雨伞', '小羽毛', '小灯笼'], '短文第一句写“银杏树叶变黄了,像一把把小扇子”。', { passage: G1_STORY }),
  g1Rd(5, '小蚂蚁为什么开心地爬上银杏落叶?', '它把落叶当成小船', ['它想把落叶吃掉', '它在落叶下面躲雨', '它想数一数有几片叶子'], '短文最后一句写“小蚂蚁爬上落叶,开心地把它当成小船”。', { passage: G1_STORY }),
  g1Alp(4, 'Which letter comes right between “M” and “O”?', 'N', ['L', 'P', 'K'], '按字母表顺序是 L、M、N、O、P,排在 M 和 O 中间的是 N。', { lang: 'en', speak: 'Which letter comes between M and O? N.' }),
  g1Alp(5, 'When you meet your teacher at 8:00 a.m., what should you say?', 'Good morning!', ['Good night!', 'Goodbye!', 'Good evening!'], '早上八点见到老师应该问早安:Good morning!。', { lang: 'en', speak: 'Good morning!' }),
  g1Col(4, 'Mix blue and yellow together. What colour do you get?', 'green', ['purple', 'orange', 'pink'], '蓝色(blue)和黄色(yellow)调在一起会变成绿色(green)。', { lang: 'en', speak: 'Mix blue and yellow. You get green.' }),
  g1Col(5, 'Which word matches the colour of snow and clouds?', 'white', ['black', 'brown', 'grey'], '雪花和白云都是白色的,英文是 white。', { lang: 'en', speak: 'white' }),
];

// ================= 一年级下(g1b) =================
const g1bRad = bankQ('g1bx1', 'g1b.chn.radical', '形声字的偏旁常常提示字的意思,比如“扌”与手有关,“讠”与说话有关。');
const g1bMat = bankQ('g1bx2', 'g1b.chn.match', '词语搭配要合乎生活常理和习惯,可以轻声读出来听听顺不顺口。');
const g1bRd = bankQ('g1bx3', 'g1b.chn.reading', '先读懂故事里发生了什么,再想想小动物为什么这么做。');
const g1bNum = bankQ('g1bx4', 'g1b.eng.numbers', '把英文数字 1 到 10 记牢,再做简单的加减或排序。');
const g1bAni = bankQ('g1bx5', 'g1b.eng.animals', '结合动物的特征(叫声、外形、习性)来辨认英文动物单词。');
const g1bPc = bankQ('g1bx6', 'g1b.poem.classic', '先背熟全诗,再结合诗句描绘的画面和季节来判断。');
const g1bPe = bankQ('g1bx7', 'g1b.poem.ext', '体会古诗里的声音、动作和自然景物,把诗句和意思对应起来。');

const G1B_STORY = '小青蛙坐在荷叶上唱歌。天突然阴了下来,乌云越聚越厚。小燕子低低地飞过水面,对小青蛙说:“快要下雨啦,空气里水汽多,虫子飞不高,所以我飞得很低。”一会儿,果然下起了大雨。';

const G1B_EXT = [
  g1bRad(4, '“请、说、话、讲”都有“讠”(言字旁),它们大多和什么有关?', '说话与语言', ['水流与海洋', '树木与植物', '双手动作'], '言字旁“讠”的字大多与说话、语言有关。'),
  g1bRad(5, '“晴、清、请、情”都是“青”字家族的形声字,哪一个和心情有关?', '情', ['晴', '清', '请'], '“情”是竖心旁“忄”,竖心旁的字大多和心里想的、心情有关。'),
  g1bMat(4, '下面哪一组词语搭配最恰当?', '碧绿的荷叶', ['碧绿的雪花', '金黄的煤炭', '火红的冰块'], '荷叶是碧绿的;雪花是洁白的,煤炭是乌黑的,冰块是透明发白的。'),
  g1bMat(5, '“小鸟在树枝上(  )地唱歌”,括号里填哪个叠词最生动?', '快快乐乐', ['急急忙忙', '悄悄默默', '冷冷清清'], '描写小鸟唱歌欢快的样子,用“快快乐乐”最贴切。'),
  g1bRd(4, '下雨前,小燕子为什么飞得很低?', '空气里水汽多,虫子飞不高', ['小燕子飞累了', '小燕子想喝河水', '小青蛙请它下来听歌'], '短文里小燕子说“空气里水汽多,虫子飞不高,所以我飞得很低”。', { passage: G1B_STORY }),
  g1bRd(5, '读完短文,下面哪种现象可以预告快要下雨了?', '乌云变厚,燕子低飞', ['太阳高照,微风吹过', '青蛙在水底睡觉', '树叶变成金黄色'], '短文写了下雨前“乌云越聚越厚”和“小燕子低低地飞过水面”。', { passage: G1B_STORY }),
  g1bNum(4, 'Three plus four equals ___.', 'seven', ['six', 'eight', 'nine'], 'three(3) 加 four(4) 等于 7,英文是 seven。', { lang: 'en', speak: 'Three plus four equals seven.' }),
  g1bNum(5, 'Ten minus two equals ___.', 'eight', ['seven', 'nine', 'six'], 'ten(10) 减 two(2) 等于 8,英文是 eight。', { lang: 'en', speak: 'Ten minus two equals eight.' }),
  g1bAni(4, 'It has long ears and likes carrots. What animal is it?', 'rabbit', ['tiger', 'duck', 'fish'], '长耳朵、爱吃胡萝卜的小动物是兔子(rabbit)。', { lang: 'en', speak: 'It has long ears and likes carrots. It is a rabbit.' }),
  g1bAni(5, 'Which animal can swim in water and has no legs?', 'fish', ['frog', 'bird', 'cat'], '能在水里游而且没有腿的动物是鱼(fish)。', { lang: 'en', speak: 'fish' }),
  g1bPc(4, '《寻隐者不遇》(唐·贾岛)中,“松下问童子”的下一句是什么?', '言师采药去', ['只在此山中', '云深不知处', '粒粒皆辛苦'], '《寻隐者不遇》前两句是“松下问童子,言师采药去。”'),
  g1bPc(5, '《寻隐者不遇》中,“只在此山中”的下一句是什么?', '云深不知处', ['言师采药去', '松下问童子', '红掌拨清波'], '《寻隐者不遇》后两句是“只在此山中,云深不知处。”'),
  g1bPe(4, '《画鸡》(明·唐寅)中,“头上红冠不用裁”的下一句是什么?', '满身雪白走将来', ['平生不敢轻言语', '一叫千门万户开', '白毛浮绿水'], '《画鸡》前两句是“头上红冠不用裁,满身雪白走将来。”'),
  g1bPe(5, '《画鸡》中,“平生不敢轻言语”的下一句是什么?', '一叫千门万户开', ['满身雪白走将来', '头上红冠不用裁', '处处闻啼鸟'], '《画鸡》后两句是“平生不敢轻言语,一叫千门万户开。”'),
];

// ================= 二年级下(g2b) =================
const g2bSent = bankQ('g2bx1', 'g2b.chn.sentence', '先体会句子的语气和句式特点,改写时注意意思不能变。');
const g2bRd = bankQ('g2bx2', 'g2b.chn.reading', '联系上下文理解人物的想法,再总结故事告诉我们的道理。');
const g2bFood = bankQ('g2bx3', 'g2b.eng.food', '把食物、饮品和天气单词按场景记清楚。');
const g2bEngS = bankQ('g2bx4', 'g2b.eng.sentences', '先听懂问句在问什么(天气、喜好、请求),再选最自然对应的答句。');
const g2bPc = bankQ('g2bx5', 'g2b.poem.classic', '结合诗句里的景物、颜色和季节来回忆完整诗句。');
const g2bPe = bankQ('g2bx6', 'g2b.poem.ext', '读懂诗人的情感与画面,就能准确接出下一句或选出诗意。');

const G2B_STORY = '小松鼠在春天种下一颗松果,每天都去浇水。过了很久,土里还没发芽,它有点着急。妈妈笑着说:“种子在泥土里正悄悄扎根呢,多给它一点耐心。”又过了一周,一棵嫩绿的小芽终于钻出了地面。';

const G2B_EXT = [
  g2bSent(4, '把“难道春天不美吗?”改成陈述句,哪一句意思不变?', '春天很美。', ['春天不美。', '春天美吗?', '春天一点也不美。'], '反问句“难道……不……吗?”改成陈述句要去掉反问词和否定词,意思是肯定的“春天很美。”'),
  g2bSent(5, '“大象的耳朵像两把大扇子。”这句话把什么比作什么?', '把大象的耳朵比作两把大扇子', ['把扇子比作大象', '把大象比作微风', '把耳朵比作树枝'], '句中“大象的耳朵”是本体,“两把大扇子”是喻体,用“像”连起来。'),
  g2bRd(4, '松果很久没发芽时,妈妈告诉小松鼠种子正在泥土里做什么?', '悄悄扎根', ['睡大觉', '躲猫猫', '晒太阳'], '妈妈说“种子在泥土里正悄悄扎根呢”。', { passage: G2B_STORY }),
  g2bRd(5, '这个小故事告诉我们什么道理?', '做事要有耐心,不能急于求成', ['松果不需要浇水', '小芽一天就能长成大树', '春天不能种树'], '种子需要先扎根再发芽,故事告诉我们成长和做事都需要耐心。', { passage: G2B_STORY }),
  g2bFood(4, 'It is very hot outside. I want some cold ___.', 'ice cream', ['coat', 'scarf', 'gloves'], '天气很热时想吃凉凉的冰淇淋(ice cream);coat、scarf、gloves 都是保暖衣物。', { lang: 'en', speak: 'It is very hot. I want some cold ice cream.' }),
  g2bFood(5, 'It is raining heavily. Remember to take an ___.', 'umbrella', ['apple', 'eraser', 'orange'], '下雨天出门要带雨伞(umbrella)。', { lang: 'en', speak: 'It is raining. Take an umbrella.' }),
  g2bEngS(4, '— How is the weather today? — ___', 'It is sunny and warm.', ['I am nine years old.', 'I like apples.', 'It is a pencil.'], 'How is the weather 问今天的天气,应该用 It is sunny and warm. 回答。', { lang: 'en', speak: 'How is the weather today? It is sunny and warm.' }),
  g2bEngS(5, '— Would you like some milk? — ___', 'Yes, please.', ['Yes, I am.', 'No, I don’t like school.', 'It is blue.'], '对别人礼貌地提供食物或饮品 Would you like...?,接受时回答 Yes, please.。', { lang: 'en', speak: 'Would you like some milk? Yes, please.' }),
  g2bPc(4, '《咏柳》(唐·贺知章)中,“碧玉妆成一树高”的下一句是什么?', '万条垂下绿丝绦', ['不知细叶谁裁出', '二月春风似剪刀', '草长莺飞二月天'], '《咏柳》前两句是“碧玉妆成一树高,万条垂下绿丝绦。”'),
  g2bPc(5, '《绝句》(唐·杜甫)中,“两个黄鹂鸣翠柳”的下一句是什么?', '一行白鹭上青天', ['窗含西岭千秋雪', '门泊东吴万里船', '春风吹又生'], '《绝句》前两句是“两个黄鹂鸣翠柳,一行白鹭上青天。”'),
  g2bPe(4, '《小池》(宋·杨万里)中,“小荷才露尖尖角”的下一句是什么?', '早有蜻蜓立上头', ['泉眼无声惜细流', '树阴照水爱晴柔', '接天莲叶无穷碧'], '《小池》后两句是“小荷才露尖尖角,早有蜻蜓立上头。”'),
  g2bPe(5, '《悯农(其二)》(唐·李绅)中,“谁知盘中餐”的下一句是什么?', '粒粒皆辛苦', ['汗滴禾下土', '锄禾日当午', '低头思故乡'], '《悯农(其二)》后两句是“谁知盘中餐,粒粒皆辛苦。”'),
];

// ================= 三年级上(g3) =================
const g3W = bankQ('g3x1', 'g3.chn.words', '理解词语时可以拆字组词,也可以放进具体句子里体会感情色彩和近反义关系。');
const g3Rd = bankQ('g3x2', 'g3.chn.reading', '找准段落的中心句,就能快速理清整段话围绕什么来写。');
const g3Sch = bankQ('g3x3', 'g3.eng.school', '记住学校场所、学习用品和家庭成员词汇,并结合句意选择。');
const g3Gra = bankQ('g3x4', 'g3.eng.grammar', '主语决定 be 动词(am/is/are)和一般现在时的动词形式(三单加 s/es)。');
const g3Pc = bankQ('g3x5', 'g3.poem.classic', '先把握整首诗描绘的季节与山水画面,再记忆名句与作者。');
const g3Pe = bankQ('g3x6', 'g3.poem.ext', '品味古诗里的意象(红叶、霜林、江水、孤帆),把上下句连起来理解。');

const G3_STORY = '西沙群岛的海底真热闹。岩石上长着各种各样的珊瑚,有的像绽开的花朵,有的像分枝的鹿角。海参到处都是,在海底懒洋洋地蠕动。大龙虾全身披甲,划过来,划过去,样子挺威武。';

const G3_EXT = [
  g3W(4, '“一本正经”在“蒲公英合拢花瓣时显得一本正经”中是什么意思?', '形容很严肃、很认真的样子', ['只有一本书的意思', '形容非常慌张的样子', '形容非常贪玩的样子'], '“一本正经”形容态度庄重严肃、非常认真。'),
  g3W(5, '下面哪一组词语不是反义词?', '喜爱——喜欢', ['潮湿——干燥', '宽阔——狭窄', '勇敢——胆小'], '“喜爱”和“喜欢”意思相近,是近义词;其他三组都是反义词。'),
  g3Rd(4, '这一段话是围绕哪一句话来写的?', '西沙群岛的海底真热闹。', ['岩石上长着各种各样的珊瑚。', '海参在海底懒洋洋地蠕动。', '大龙虾全身披甲。'], '第一句“西沙群岛的海底真热闹”总起全段,后面的珊瑚、海参、大龙虾都在写“热闹”。', { passage: G3_STORY }),
  g3Rd(5, '作者把珊瑚比作“绽开的花朵”和“分枝的鹿角”,这样写的好处是什么?', '写出了珊瑚形状多样、美丽的特点', ['说明珊瑚和鹿角一样重', '说明海底长着很多真花', '说明珊瑚会自己跑步'], '用两个贴切的比喻,把珊瑚千姿百态、美丽多样的特点生动地展现出来。', { passage: G3_STORY }),
  g3Sch(4, 'We can borrow many storybooks from the school ___.', 'library', ['kitchen', 'playground', 'bathroom'], '学校里借阅故事书的地方是图书馆(library)。', { lang: 'en', speak: 'We can borrow storybooks from the school library.' }),
  g3Sch(4, 'My mother’s sister is my ___.', 'aunt', ['uncle', 'cousin', 'grandma'], '妈妈的姐妹是阿姨/姨妈,英文是 aunt。', { lang: 'en', speak: 'My mother’s sister is my aunt.' }),
  g3Sch(5, 'Look! Our teacher is writing on the ___ with chalk.', 'blackboard', ['window', 'schoolbag', 'chair'], '老师用粉笔(chalk)写字的地方是黑板(blackboard)。', { lang: 'en', speak: 'Our teacher is writing on the blackboard.' }),
  g3Sch(5, 'My father’s brother is my ___.', 'uncle', ['aunt', 'brother', 'grandpa'], '爸爸的兄弟是叔叔/伯伯,英文是 uncle。', { lang: 'en', speak: 'My father’s brother is my uncle.' }),
  g3Gra(4, 'My sister ___ to school at seven thirty every day.', 'walks', ['walk', 'walking', 'are walk'], 'My sister 是第三人称单数,一般现在时动词要加 s,选 walks。', { lang: 'en', speak: 'My sister walks to school every day.' }),
  g3Gra(4, '___ your parents at home on Sunday?', 'Are', ['Is', 'Am', 'Do'], 'your parents 是复数主语,be 动词疑问句用 Are。', { lang: 'en', speak: 'Are your parents at home on Sunday?' }),
  g3Gra(5, 'Does Ben ___ playing basketball after class?', 'like', ['likes', 'liking', 'liked'], '助动词 Does 已经体现第三人称单数,后面的实义动词要用原形 like。', { lang: 'en', speak: 'Does Ben like playing basketball?' }),
  g3Gra(5, 'Tom and I ___ in the same class.', 'are', ['is', 'am', 'be'], 'Tom and I 是两个人(复数),be 动词用 are。', { lang: 'en', speak: 'Tom and I are in the same class.' }),
  g3Pc(4, '《山行》(唐·杜牧)中,“停车坐爱枫林晚”的下一句是什么?', '霜叶红于二月花', ['远上寒山石径斜', '白云生处有人家', '孤帆一片日边来'], '《山行》后两句是“停车坐爱枫林晚,霜叶红于二月花。”'),
  g3Pc(4, '《山行》中“停车坐爱枫林晚”里的“坐”是什么意思?', '因为', ['坐下', '座位', '乘车'], '在古诗里,“坐”在这里表示“因为”,整句意思是“因为喜爱傍晚的枫林而停下车来”。'),
  g3Pc(5, '《望天门山》(唐·李白)中,“两岸青山相对出”的下一句是什么?', '孤帆一片日边来', ['天门中断楚江开', '碧水东流至此回', '轻舟已过万重山'], '《望天门山》后两句是“两岸青山相对出,孤帆一片日边来。”'),
  g3Pc(5, '《饮湖上初晴后雨》(宋·苏轼)中,“欲把西湖比西子”的下一句是什么?', '淡妆浓抹总相宜', ['水光潋滟晴方好', '山色空蒙雨亦奇', '霜叶红于二月花'], '《饮湖上初晴后雨》后两句是“欲把西湖比西子,淡妆浓抹总相宜。”'),
  g3Pe(4, '《望洞庭》(唐·刘禹锡)中,“遥望洞庭山水翠”的下一句是什么?', '白银盘里一青螺', ['湖光秋月两相和', '潭面无风镜未磨', '飞流直下三千尺'], '《望洞庭》后两句是“遥望洞庭山水翠,白银盘里一青螺。”'),
  g3Pe(4, '《早发白帝城》(唐·李白)中,“两岸猿声啼不住”的下一句是什么?', '轻舟已过万重山', ['朝辞白帝彩云间', '千里江陵一日还', '孤帆远影碧空尽'], '《早发白帝城》后两句是“两岸猿声啼不住,轻舟已过万重山。”'),
  g3Pe(5, '《赠刘景文》(宋·苏轼)中,“一年好景君须记”的下一句是什么?', '最是橙黄橘绿时', ['荷尽已无擎雨盖', '菊残犹有傲霜枝', '淡妆浓抹总相宜'], '《赠刘景文》后两句是“一年好景君须记,最是橙黄橘绿时。”'),
  g3Pe(5, '《夜书所见》(宋·叶绍翁)中,“知有儿童挑促织”的下一句是什么?', '夜深篱落一灯明', ['萧萧梧叶送寒声', '江上秋风动客情', '散作满河星'], '《夜书所见》后两句是“知有儿童挑促织,夜深篱落一灯明。”'),
];

// ================= 三年级下(g3b) =================
const g3bSent = bankQ('g3bx1', 'g3b.chn.sentence', '修改病句要“先找病因,再对症下药”,常见病因有成分残缺、搭配不当、前后矛盾和重复啰嗦。');
const g3bRd = bankQ('g3bx2', 'g3b.chn.reading', '一边读一边提取关键信息,注意作者用词为什么准确生动。');
const g3bShop = bankQ('g3bx3', 'g3b.eng.shopping', '购物场景里要分清问价钱(How much)、问数量(How many)以及单复数。');
const g3bCont = bankQ('g3bx4', 'g3b.eng.continuous', '现在进行时的结构是 be(am/is/are) + 动词-ing,注意重读闭音节双写和去 e 规则。');
const g3bPc = bankQ('g3bx5', 'g3b.poem.classic', '把古诗的传统节日、春天画面和诗句意境对应起来。');
const g3bPe = bankQ('g3bx6', 'g3b.poem.ext', '熟记名句的上下衔接,并体会诗人借景抒情的方法。');

const G3B_STORY = '赵州桥非常雄伟。桥长五十多米,有九米多宽。这么长的桥,全部用石头砌成,下面没有桥墩,只有一个拱形的大桥洞。大桥洞顶上的左右两边,还各有两个拱形的小桥洞。平时河水从大桥洞流过,发大水时,河水还可以从四个小桥洞流过。这种设计既减轻了流水对桥身的冲击力,又减轻了桥身的重量。';

const G3B_EXT = [
  g3bSent(4, '“我们班的同学都去春游了,只有小刚没有去。”这句话的毛病是什么?', '前后矛盾(“都”和“只有小刚没有去”矛盾)', ['缺少主语', '标点用错', '词序颠倒'], '“都去”表示全部去了,后面又说“只有小刚没有去”,前后矛盾,应把“都”改成“几乎都”或删去“都”。'),
  g3bSent(5, '“校园里开满了五颜六色的红花。”应该怎么修改最合适?', '删去“五颜六色的”或把“红花”改成“鲜花”', ['把“校园里”删掉', '把“开满了”改成“长满了”', '不用修改,句子很通顺'], '“五颜六色”表示颜色很多,与“红花”单一颜色矛盾,去掉“五颜六色的”或改“红花”为“鲜花”即可。'),
  g3bRd(4, '发大水时,赵州桥的四个小桥洞有什么作用?', '让河水流过,减轻流水对桥身的冲击力', ['用来给小船停靠', '方便行人从下面走过', '只为了看起来更漂亮'], '短文写“发大水时,河水还可以从四个小桥洞流过。这种设计既减轻了流水对桥身的冲击力,又减轻了桥身的重量”。', { passage: G3B_STORY }),
  g3bRd(5, '短文写赵州桥“长五十多米,有九米多宽”,用了什么表达方式让雄伟更具体?', '列举具体数字', ['讲了一个神话故事', '提出了很多疑问', '把桥比作一只小船'], '用“五十多米”“九米多宽”等具体数字,把赵州桥的雄伟写得清楚明白。', { passage: G3B_STORY }),
  g3bShop(4, '— ___ are these oranges? — They are ten yuan.', 'How much', ['How many', 'How old', 'What colour'], '回答是价钱(ten yuan),问价钱要用 How much。', { lang: 'en', speak: 'How much are these oranges? They are ten yuan.' }),
  g3bShop(4, '— ___ apples would you like? — Five, please.', 'How many', ['How much', 'What', 'Where'], 'apples 是可数名词复数,问数量“多少个”要用 How many。', { lang: 'en', speak: 'How many apples would you like? Five, please.' }),
  g3bShop(5, 'This pair of shoes ___ very nice. Can I try them on?', 'is', ['are', 'am', 'be'], '主语中心词是单数 This pair(这一双),所以 be 动词用 is。', { lang: 'en', speak: 'This pair of shoes is very nice.' }),
  g3bShop(5, 'In a shop, the clerk says “Can I help you?” You can say:', 'Yes, I’d like a notebook.', ['Yes, you can’t.', 'No, I am nine.', 'Good night!'], '店员问“有什么可以帮您?”,礼貌说出想买的东西:Yes, I’d like a notebook.。', { lang: 'en', speak: 'Can I help you? Yes, I would like a notebook.' }),
  g3bCont(4, 'Listen! The girls ___ an English song in the music room.', 'are singing', ['sing', 'sings', 'is singing'], 'Listen! 提示动作正在进行,主语 The girls 是复数,用 are singing。', { lang: 'en', speak: 'Listen! The girls are singing an English song.' }),
  g3bCont(4, 'Look at the boy! He is ___ fast on the playground.', 'running', ['runing', 'runs', 'run'], 'run 是重读闭音节结尾(辅+元+辅),变现在分词要双写 n 加 ing:running。', { lang: 'en', speak: 'He is running fast on the playground.' }),
  g3bCont(5, 'My father is ___ a letter to my uncle now.', 'writing', ['writeing', 'writes', 'wrote'], '以不发音 e 结尾的动词 write,变现在分词要去 e 加 ing:writing。', { lang: 'en', speak: 'My father is writing a letter now.' }),
  g3bCont(5, '— What are you doing now? — I ___ my homework.', 'am doing', ['do', 'does', 'is doing'], '问句是现在进行时,主语 I 搭配 am doing。', { lang: 'en', speak: 'What are you doing now? I am doing my homework.' }),
  g3bPc(4, '《元日》(宋·王安石)中,“千门万户曈曈日”的下一句是什么?', '总把新桃换旧符', ['爆竹声中一岁除', '春风送暖入屠苏', '清明时节雨纷纷'], '《元日》后两句是“千门万户曈曈日,总把新桃换旧符。”'),
  g3bPc(4, '《清明》(唐·杜牧)中,“借问酒家何处有”的下一句是什么?', '牧童遥指杏花村', ['清明时节雨纷纷', '路上行人欲断魂', '每逢佳节倍思亲'], '《清明》后两句是“借问酒家何处有?牧童遥指杏花村。”'),
  g3bPc(5, '《九月九日忆山东兄弟》(唐·王维)中,“独在异乡为异客”的下一句是什么?', '每逢佳节倍思亲', ['遥知兄弟登高处', '遍插茱萸少一人', '春风送暖入屠苏'], '《九月九日忆山东兄弟》前两句是“独在异乡为异客,每逢佳节倍思亲。”'),
  g3bPc(5, '《惠崇春江晚景》(宋·苏轼)中,“竹外桃花三两枝”的下一句是什么?', '春江水暖鸭先知', ['蒌蒿满地芦芽短', '正是河豚欲上时', '绿阴不减来时路'], '《惠崇春江晚景》前两句是“竹外桃花三两枝,春江水暖鸭先知。”'),
  g3bPe(4, '《三衢道中》(宋·曾几)中,“绿阴不减来时路”的下一句是什么?', '添得黄鹂四五声', ['梅子黄时日日晴', '小溪泛尽却山行', '春江水暖鸭先知'], '《三衢道中》后两句是“绿阴不减来时路,添得黄鹂四五声。”'),
  g3bPe(4, '《大林寺桃花》(唐·白居易)中,“人间四月芳菲尽”的下一句是什么?', '山寺桃花始盛开', ['长恨春归无觅处', '不知转入此中来', '迟日江山丽'], '《大林寺桃花》前两句是“人间四月芳菲尽,山寺桃花始盛开。”'),
  g3bPe(5, '《绝句》(唐·杜甫)中,“泥融飞燕子”的下一句是什么?', '沙暖睡鸳鸯', ['迟日江山丽', '春风花草香', '一行白鹭上青天'], '杜甫五言《绝句》后两句是“泥融飞燕子,沙暖睡鸳鸯。”'),
  g3bPe(5, '《忆江南》(唐·白居易)中,“日出江花红胜火”的下一句是什么?', '春来江水绿如蓝', ['江南好,风景旧曾谙', '能不忆江南', '正是河豚欲上时'], '《忆江南》名句:“日出江花红胜火,春来江水绿如蓝。”'),
];

// ================= 四年级上(g4) =================
const g4Rhet = bankQ('g4x1', 'g4.chn.rhetoric', '辨别修辞要看本质:比喻有喻体、拟人赋人情、排比有三组以上结构相似的短语、设问自问自答。');
const g4Rd = bankQ('g4x2', 'g4.chn.reading', '阅读写景或观察类短文,要抓住观察顺序和作者细致发现的变化。');
const g4Job = bankQ('g4x3', 'g4.eng.jobs', '把职业名称、工作地点和职责对应起来记忆。');
const g4Gra = bankQ('g4x4', 'g4.eng.grammar', '先找时间标志词(every day / yesterday / last week),再决定用一般现在时还是一般过去时。');
const g4Pc = bankQ('g4x5', 'g4.poem.classic', '四年级古诗常含哲理或边塞豪情,既要背熟诗句,也要懂诗意。');
const g4Pe = bankQ('g4x6', 'g4.poem.ext', '品味古诗中的比喻、送别与壮志,把上下句精准对应。');

const G4_STORY = '爬山虎的脚触着墙的时候,六七根细丝的头上就变成小圆片,巴住墙。细丝原先是直的,现在弯曲了,把爬山虎的嫩茎拉一把,使它紧贴在墙上。爬山虎就是这样一脚一脚地往上爬。';

const G4_EXT = [
  g4Rhet(4, '“是谁来呼风唤雨呢?当然是人类。”这句话用了什么修辞手法?', '设问', ['反问', '夸张', '排比'], '自己提出问题又自己给出答案,叫作设问,用来引起读者注意和思考。'),
  g4Rhet(5, '“那声音如同山崩地裂,好像大地都被震得颤动起来。”这句话同时用了比喻和什么修辞?', '夸张', ['设问', '拟人', '对偶'], '把潮水声音说成“山崩地裂”“大地都被震得颤动”,明显放大了声势,是夸张。'),
  g4Rd(4, '爬山虎的细丝触着墙后发生了什么变化?', '头上变成小圆片,细丝由直变弯', ['颜色立刻变黄', '马上掉到地上', '长出两片大叶子'], '短文写“六七根细丝的头上就变成小圆片,巴住墙。细丝原先是直的,现在弯曲了”。', { passage: G4_STORY }),
  g4Rd(5, '作者用“触、变、巴、弯、拉、贴”等一连串动词,体现了作者怎样的观察特点?', '连续、细致地观察事物的变化', ['只远远看了一眼', '完全靠自己想象', '只喜欢画画不观察'], '准确写出细丝从接触墙面到拉紧嫩茎的每一个细微动作,体现作者连续而细致的观察。', { passage: G4_STORY }),
  g4Job(4, 'A person who puts out fires and saves people is a ___.', 'firefighter', ['postman', 'cook', 'driver'], '灭火救人的职业是消防员(firefighter)。', { lang: 'en', speak: 'A firefighter puts out fires.' }),
  g4Job(4, 'A doctor and a nurse usually work in a ___.', 'hospital', ['museum', 'supermarket', 'cinema'], '医生和护士通常在医院(hospital)工作。', { lang: 'en', speak: 'A doctor works in a hospital.' }),
  g4Job(5, 'My uncle flies a plane in the sky. He is a ___.', 'pilot', ['farmer', 'baker', 'singer'], '驾驶飞机(flies a plane)的职业是飞行员(pilot)。', { lang: 'en', speak: 'He flies a plane. He is a pilot.' }),
  g4Job(5, 'You can see old paintings and dinosaur bones in a ___.', 'museum', ['post office', 'hospital', 'bakery'], '陈列古画和恐龙化石的地方是博物馆(museum)。', { lang: 'en', speak: 'museum' }),
  g4Gra(4, 'Yesterday we ___ the Science Museum and had a great time.', 'visited', ['visit', 'visits', 'visiting'], 'Yesterday 表示昨天,动词要用一般过去式 visited。', { lang: 'en', speak: 'Yesterday we visited the Science Museum.' }),
  g4Gra(4, 'Did Alice ___ her grandparents last weekend?', 'see', ['saw', 'sees', 'seeing'], '过去时一般疑问句用 Did 开头,后面的动词要恢复原形 see。', { lang: 'en', speak: 'Did Alice see her grandparents last weekend?' }),
  g4Gra(5, 'He usually ___ up at six, but yesterday he ___ up at seven.', 'gets / got', ['got / gets', 'get / got', 'gets / gets'], 'usually 表示习惯用一般现在时三单 gets;yesterday 表示昨天用过去式 got。', { lang: 'en', speak: 'He usually gets up at six, but yesterday he got up at seven.' }),
  g4Gra(5, 'She didn’t ___ TV last night because she read a book.', 'watch', ['watched', 'watches', 'watching'], '否定助动词 didn’t 后面动词必须用原形 watch。', { lang: 'en', speak: 'She did not watch TV last night.' }),
  g4Pc(4, '《题西林壁》(宋·苏轼)中,“不识庐山真面目”的下一句是什么?', '只缘身在此山中', ['横看成岭侧成峰', '远近高低各不同', '露似真珠月似弓'], '《题西林壁》后两句是“不识庐山真面目,只缘身在此山中。”'),
  g4Pc(4, '《暮江吟》(唐·白居易)中,“可怜九月初三夜”的下一句是什么?', '露似真珠月似弓', ['一道残阳铺水中', '半江瑟瑟半江红', '梅须逊雪三分白'], '《暮江吟》后两句是“可怜九月初三夜,露似真珠月似弓。”'),
  g4Pc(5, '《出塞》(唐·王昌龄)中,“但使龙城飞将在”的下一句是什么?', '不教胡马度阴山', ['秦时明月汉时关', '万里长征人未还', '古来征战几人回'], '《出塞》后两句是“但使龙城飞将在,不教胡马度阴山。”'),
  g4Pc(5, '《夏日绝句》(宋·李清照)中,“生当作人杰”的下一句是什么?', '死亦为鬼雄', ['至今思项羽', '不肯过江东', '天下谁人不识君'], '《夏日绝句》前两句是“生当作人杰,死亦为鬼雄。”'),
  g4Pe(4, '《雪梅》(宋·卢钺)中,“梅须逊雪三分白”的下一句是什么?', '雪却输梅一段香', ['梅雪争春未肯降', '骚人阁笔费评章', '只缘身在此山中'], '《雪梅》后两句揭示“各有长短”的道理:“梅须逊雪三分白,雪却输梅一段香。”'),
  g4Pe(4, '《别董大》(唐·高适)中,“莫愁前路无知己”的下一句是什么?', '天下谁人不识君', ['千里黄云白日曛', '北风吹雁雪纷纷', '不教胡马度阴山'], '《别董大》后两句是“莫愁前路无知己,天下谁人不识君?”'),
  g4Pe(5, '《凉州词》(唐·王翰)中,“醉卧沙场君莫笑”的下一句是什么?', '古来征战几人回', ['葡萄美酒夜光杯', '欲饮琵琶马上催', '万里长征人未还'], '《凉州词》后两句是“醉卧沙场君莫笑,古来征战几人回?”'),
  g4Pe(5, '《鹿柴》(唐·王维)中,“空山不见人”的下一句是什么?', '但闻人语响', ['返景入深林', '复照青苔上', '独坐幽篁里'], '《鹿柴》前两句是“空山不见人,但闻人语响。”'),
];

// ================= 四年级下(g4b) =================
const g4bCla = bankQ('g4bx1', 'g4b.chn.classic', '读文言文可以给单音节字组现代双音节词,并结合上下文故事推断句意。');
const g4bExp = bankQ('g4bx2', 'g4b.chn.explain', '常见说明方法有列数字、作比较、举例子、打比方,抓住句子里的标志词就能准确判断。');
const g4bDat = bankQ('g4bx3', 'g4b.eng.dates', '记清月份、序数词和四季特征,注意日期介词:月份/季节用 in,具体某一天用 on。');
const g4bPast = bankQ('g4bx4', 'g4b.eng.past', '牢记常见不规则动词的过去式(go-went, eat-ate, buy-bought, take-took 等)。');
const g4bPc = bankQ('g4bx5', 'g4b.poem.classic', '结合田园诗与咏物诗的意象(菜花、蜻蜓、墨梅、青松),理解诗人的志趣。');
const g4Pe2 = bankQ('g4bx6', 'g4b.poem.ext', '体会诗句里的动静结合与品格寄托,把诗句和含义准确对应。');

const G4B_EXT = [
  g4bCla(4, '《囊萤夜读》中“胤恭勤不倦,博学多通”里的“倦”是什么意思?', '疲倦、懈怠', ['卷起来', '书卷', '忘记'], '“恭勤不倦”意思是肃敬勤勉、不知疲倦,“倦”是疲倦。'),
  g4bCla(5, '《铁杵成针》中“世传李太白读书山中,未成,弃去”里的“弃”是什么意思?', '放弃', ['生病', '忘记', '出发'], '“未成,弃去”指学业还没有完成,就打算放弃离开。'),
  g4bExp(4, '“太阳离我们约有一亿五千万千米远,如果步行,日夜不停地走,差不多要走三千五百年。”这句话主要用了什么说明方法?', '列数字', ['打比方', '作比较', '下定义'], '句中用“一亿五千万千米”“三千五百年”等具体数据来说明距离之远,是列数字。'),
  g4bExp(5, '“纳米是非常非常小的长度单位,1 纳米等于十亿分之一米。如果把直径为 1 纳米的小球放到乒乓球上,相当于把乒乓球放在地球上。”后一句用了什么说明方法?', '作比较和打比方', ['只用了举例子', '只用了反问', '只用了排比'], '把“纳米小球与乒乓球”和“乒乓球与地球”作比较,又用小球打比方,让人直观感受到纳米之小。'),
  g4bDat(4, 'Children’s Day in China is ___ June 1st.', 'on', ['in', 'at', 'to'], '具体到某一天(June 1st)前面用介词 on;月份或季节前面才用 in。', { lang: 'en', speak: 'Children’s Day is on June first.' }),
  g4bDat(4, 'Which month comes right after August?', 'September', ['July', 'October', 'November'], '八月(August)之后是九月(September)。', { lang: 'en', speak: 'September comes after August.' }),
  g4bDat(5, 'Teachers’ Day in China is in ___.', 'September', ['March', 'May', 'December'], '中国教师节是 9 月 10 日,在九月(September)。', { lang: 'en', speak: 'Teachers’ Day is in September.' }),
  g4bDat(5, 'My birthday is on the ___ of October. (10 月 3 日)', 'third', ['three', 'thirteen', 'thirty'], '日期要用序数词,“第 3”是 third。', { lang: 'en', speak: 'My birthday is on the third of October.' }),
  g4bPast(4, 'Last Sunday, my family ___ to the Century Park and ___ many photos.', 'went / took', ['go / take', 'went / take', 'goed / took'], 'go 的过去式是 went,take 的过去式是 took。', { lang: 'en', speak: 'Last Sunday, we went to the park and took many photos.' }),
  g4bPast(4, 'Mom ___ a new storybook for me yesterday.', 'bought', ['buy', 'buyed', 'buys'], 'buy(买)是不规则动词,过去式是 bought。', { lang: 'en', speak: 'Mom bought a new storybook for me yesterday.' }),
  g4bPast(5, 'We ___ some delicious dumplings for dinner last night.', 'ate', ['eat', 'eated', 'eating'], 'eat(吃)的过去式是不规则变化 ate。', { lang: 'en', speak: 'We ate delicious dumplings last night.' }),
  g4bPast(5, '— Where ___ you yesterday afternoon? — I was in the library.', 'were', ['was', 'are', 'did'], '问地点且主语是 you,一般过去时 be 动词用 were。', { lang: 'en', speak: 'Where were you yesterday afternoon?' }),
  g4bPc(4, '《宿新市徐公店》(宋·杨万里)中,“儿童急走追黄蝶”的下一句是什么?', '飞入菜花无处寻', ['篱落疏疏一径深', '树头新绿未成阴', '麦花雪白菜花稀'], '《宿新市徐公店》后两句是“儿童急走追黄蝶,飞入菜花无处寻。”'),
  g4bPc(4, '《四时田园杂兴(其二十五)》(宋·范成大)中,“日长篱落无人过”的下一句是什么?', '惟有蜻蜓蛱蝶飞', ['梅子金黄杏子肥', '麦花雪白菜花稀', '飞入菜花无处寻'], '《四时田园杂兴(其二十五)》后两句是“日长篱落无人过,惟有蜻蜓蛱蝶飞。”'),
  g4bPc(5, '《墨梅》(元·王冕)中,“不要人夸好颜色”的下一句是什么?', '只留清气满乾坤', ['我家洗砚池头树', '朵朵花开淡墨痕', '一片冰心在玉壶'], '《墨梅》后两句是“不要人夸好颜色,只留清气满乾坤。”'),
  g4bPc(5, '《芙蓉楼送辛渐》(唐·王昌龄)中,“洛阳亲友如相问”的下一句是什么?', '一片冰心在玉壶', ['寒雨连江夜入吴', '平明送客楚山孤', '只留清气满乾坤'], '《芙蓉楼送辛渐》后两句是“洛阳亲友如相问,一片冰心在玉壶。”'),
  g4Pe2(4, '《塞下曲》(唐·卢纶)中,“欲将轻骑逐”的下一句是什么?', '大雪满弓刀', ['月黑雁飞高', '单于夜遁逃', '不教胡马度阴山'], '《塞下曲》后两句是“欲将轻骑逐,大雪满弓刀。”'),
  g4Pe2(4, '《蜂》(唐·罗隐)中,“采得百花成蜜后”的下一句是什么?', '为谁辛苦为谁甜', ['不论平地与山尖', '无限风光尽被占', '粒粒皆辛苦'], '《蜂》后两句是“采得百花成蜜后,为谁辛苦为谁甜?”'),
  g4Pe2(5, '《独坐敬亭山》(唐·李白)中,“相看两不厌”的下一句是什么?', '只有敬亭山', ['众鸟高飞尽', '孤云独去闲', '山寺桃花始盛开'], '《独坐敬亭山》后两句是“相看两不厌,只有敬亭山。”'),
  g4Pe2(5, '《清平乐·村居》(宋·辛弃疾)中,“最喜小儿亡赖”的下一句是什么?', '溪头卧剥莲蓬', ['大儿锄豆溪东', '中儿正织鸡笼', '醉里吴音相媚好'], '《清平乐·村居》结尾写小儿子天真可爱:“最喜小儿亡赖,溪头卧剥莲蓬。”'),
];

// ================= 五年级上(g5)补充 2 题古诗以满 20 题 =================
const g5Pm = bankQ('g5xp', 'g5.poem', '五年级古诗重在体会诗人的家国情怀与幽美意境,记住名句和出处。');

const G5_EXT_MORE = [
  g5Pm(4, '《示儿》(宋·陆游)中,“王师北定中原日”的下一句是什么?', '家祭无忘告乃翁', ['死去元知万事空', '但悲不见九州同', '直把杭州作汴州'], '陆游临终嘱托儿子:“王师北定中原日,家祭无忘告乃翁。”'),
  g5Pm(5, '《山居秋暝》(唐·王维)中,“明月松间照”的下一句是什么?', '清泉石上流', ['空山新雨后', '天气晚来秋', '竹喧归浣女'], '《山居秋暝》名句:“明月松间照,清泉石上流。”一静一动,画面清幽。'),
];

// ================= 五年级下(g5b) =================
const g5bW = bankQ('g5bx1', 'g5b.chn.words', '辨析易错字、形近字和成语感情色彩,要结合字义来记,不能只凭读音。');
const g5bRhet = bankQ('g5bx2', 'g5b.chn.rhetoric', '体会句式和修辞的表达效果:反问加强语气,排比增强气势,动静结合突出画面感。');
const g5bRd = bankQ('g5bx3', 'g5b.chn.reading', '读叙事或写景文章,要联系人物神态、动作和环境描写体会中心思想。');
const g5bHlth = bankQ('g5bx4', 'g5b.eng.health', '看病与健康话题要记清常见症状(toothache/fever/cough)和情态动词 should 的建议句型。');
const g5bFut = bankQ('g5bx5', 'g5b.eng.future', '一般将来时用 will + 动词原形 或 be going to + 动词原形;情态动词(can/must/should)后一律用动词原形。');
const g5bPc = bankQ('g5bx6', 'g5b.poem.classic', '五年级下册古诗涵盖童趣、爱国边塞与思乡,注意诗句的精准背诵与意境理解。');
const g5bPe = bankQ('g5bx7', 'g5b.poem.ext', '熟记宋唐名篇的上下句及作者,把握诗人寄托的情感。');

const G5B_STORY = '傍晚的威尼斯渐渐静了下来。古老的桥梁横跨在河面上,大大小小的船都停泊在码头上。静寂笼罩着这座水上城市,古老的威尼斯又沉沉地入睡了。';

const G5B_EXT = [
  g5bW(4, '下面哪一个词语中没有错别字?', '再接再厉', ['再接再励', '迫不急待', '按步就班'], '“再接再厉”的“厉”通“砺”(磨刀石);“迫不及待”不是“急”,“按部就班”不是“步”。'),
  g5bW(5, '“足智多谋”和“诡计多端”都表示点子多,它们的区别主要在哪里?', '前者是褒义词,后者是贬义词', ['前者形容老人,后者形容孩子', '前者是动词,后者是名词', '两者意思和感情色彩完全一样'], '“足智多谋”赞美聪明有谋略(褒义);“诡计多端”批评坏主意多(贬义)。'),
  g5bRhet(4, '“这里的桂花再香,也比不上家乡院子里的桂花。”这句话用了什么表达手法来突出思乡之情?', '对比', ['设问', '拟人', '排比'], '拿“这里的桂花”与“家乡院子里的桂花”作对比,突出母亲对故乡深深的眷恋。'),
  g5bRhet(5, '“威尼斯的小艇行动轻快灵活,仿佛田沟里的水蛇。”这样写有什么表达效果?', '用比喻生动写出小艇小巧、轻快灵活的特点', ['说明威尼斯的河里有很多水蛇', '用夸张写出小艇非常庞大', '用反问表达作者害怕小艇'], '把轻快灵活的小艇比作水蛇,形象地写出了小艇在水道中穿梭自如的样子。'),
  g5bRd(4, '短文最后一句“古老的威尼斯又沉沉地入睡了”运用了什么修辞手法?', '拟人', ['夸张', '设问', '排比'], '把夜晚安静下来的威尼斯当作人来写,“沉沉地入睡了”是拟人。', { passage: G5B_STORY }),
  g5bRd(5, '这段话描绘了威尼斯夜晚怎样的氛围?', '宁静、安详', ['喧闹、拥挤', '紧张、危险', '荒凉、破败'], '“渐渐静了下来”“船都停泊”“静寂笼罩”“沉沉地入睡”共同营造出宁静安详的氛围。', { passage: G5B_STORY }),
  g5bHlth(4, 'Tom eats too many sweets and never brushes his teeth at night. Now he has a ___.', 'toothache', ['headache', 'fever', 'cold'], '吃太多糖又不刷牙容易牙痛(toothache)。', { lang: 'en', speak: 'Tom has a toothache.' }),
  g5bHlth(4, 'You have a high fever. You ___ stay in bed and drink warm water.', 'should', ['shouldn’t', 'can’t', 'mustn’t'], '发高烧时应该(should)卧床休息、多喝温水。', { lang: 'en', speak: 'You should stay in bed and drink warm water.' }),
  g5bHlth(5, '— What’s wrong with Kitty? — ___', 'She has a bad cough.', ['She is going to the zoo.', 'She likes drawing.', 'She is eleven.'], 'What’s wrong with...? 用来询问身体哪里不舒服,回答 She has a bad cough.。', { lang: 'en', speak: 'What is wrong with Kitty? She has a bad cough.' }),
  g5bHlth(5, 'We ___ read in the dark. It is bad for our eyes.', 'shouldn’t', ['should', 'can', 'will'], '在暗处看书伤眼睛,不应该(shouldn’t)这样做。', { lang: 'en', speak: 'We should not read in the dark.' }),
  g5bFut(4, 'Our class ___ visit the Shanghai Natural History Museum next Friday.', 'will', ['did', 'was', 'is'], 'next Friday 表示下周五(将来),will + 动词原形 visit 构成一般将来时。', { lang: 'en', speak: 'Our class will visit the museum next Friday.' }),
  g5bFut(4, 'Look at the dark clouds! It ___ going to rain soon.', 'is', ['will', 'are', 'be'], 'be going to 表示即将发生,主语 It 搭配 is。', { lang: 'en', speak: 'It is going to rain soon.' }),
  g5bFut(5, 'You must ___ quiet when you are in the library.', 'keep', ['keeps', 'keeping', 'kept'], '情态动词 must 后面必须接动词原形 keep。', { lang: 'en', speak: 'You must keep quiet in the library.' }),
  g5bFut(5, '— Will it be sunny tomorrow? — ___', 'Yes, it will.', ['Yes, it is.', 'Yes, it does.', 'Yes, it did.'], '以 Will 开头的一般疑问句,肯定简略回答用 Yes, it will.。', { lang: 'en', speak: 'Will it be sunny tomorrow? Yes, it will.' }),
  g5bPc(4, '《四时田园杂兴(其三十一)》(宋·范成大)中,“童孙未解供耕织”的下一句是什么?', '也傍桑阴学种瓜', ['昼出耘田夜绩麻', '村庄儿女各当家', '稚子金盆脱晓冰'], '《四时田园杂兴(其三十一)》后两句是“童孙未解供耕织,也傍桑阴学种瓜。”'),
  g5bPc(4, '《从军行》(唐·王昌龄)中,“黄沙百战穿金甲”的下一句是什么?', '不破楼兰终不还', ['青海长云暗雪山', '孤城遥望玉门关', '春风不度玉门关'], '《从军行》后两句豪气干云:“黄沙百战穿金甲,不破楼兰终不还。”'),
  g5bPc(5, '《秋夜将晓出篱门迎凉有感》(宋·陆游)中,“遗民泪尽胡尘里”的下一句是什么?', '南望王师又一年', ['三万里河东入海', '五千仞岳上摩天', '青春作伴好还乡'], '《秋夜将晓出篱门迎凉有感》后两句是“遗民泪尽胡尘里,南望王师又一年。”'),
  g5bPc(5, '《闻官军收河南河北》(唐·杜甫)中,“白日放歌须纵酒”的下一句是什么?', '青春作伴好还乡', ['剑外忽传收蓟北', '初闻涕泪满衣裳', '即从巴峡穿巫峡'], '杜甫听闻收复失地喜极而泣:“白日放歌须纵酒,青春作伴好还乡。”'),
  g5bPe(4, '《稚子弄冰》(宋·杨万里)中,“敲成玉磬穿林响”的下一句是什么?', '忽作玻璃碎地声', ['稚子金盆脱晓冰', '彩丝穿取当银钲', '也傍桑阴学种瓜'], '《稚子弄冰》后两句是“敲成玉磬穿林响,忽作玻璃碎地声。”'),
  g5bPe(4, '《村晚》(宋·雷震)中,“牧童归去横牛背”的下一句是什么?', '短笛无腔信口吹', ['草满池塘水满陂', '山衔落日浸寒漪', '童孙未解供耕织'], '《村晚》后两句是“牧童归去横牛背,短笛无腔信口吹。”'),
  g5bPe(5, '《游子吟》(唐·孟郊)中,“谁言寸草心”的下一句是什么?', '报得三春晖', ['慈母手中线', '游子身上衣', '临行密密缝'], '《游子吟》结尾赞美母爱:“谁言寸草心,报得三春晖。”'),
  g5bPe(5, '《凉州词》(唐·王之涣)中,“羌笛何须怨杨柳”的下一句是什么?', '春风不度玉门关', ['黄河远上白云间', '一片孤城万仞山', '不破楼兰终不还'], '《凉州词》后两句是“羌笛何须怨杨柳,春风不度玉门关。”'),
];

export const EXT_ALL_BY_COURSE = {
  g1: G1_EXT,
  g1b: G1B_EXT,
  g2b: G2B_EXT,
  g3: G3_EXT,
  g3b: G3B_EXT,
  g4: G4_EXT,
  g4b: G4B_EXT,
  g5: G5_EXT_MORE,
  g5b: G5B_EXT,
};
