// 全 10 册(一至五年级上下学期)英语、古诗词深度扩容题库与知识点定义
// 为每册新增:
// - 2 个英语新知识点(eng.dialog 情景对话 + eng.read 趣味阅读)与 2 个新关卡 → 彩虹港扩至 5-6 关
// - 2 个古诗词新知识点(poem.apprec 意象赏析 + poem.famous 名句飞花令)与 2 个新关卡 → 诗仙阁扩至 5-6 关
// 每知识点 8 道原创分级题(覆盖 1-5 星难度),严格满足 validate.js 学科隔离与防泄题规范。
import { bankQ } from './tiny.js';

function buildEngDialog(key, items) {
  const kp = `${key}.eng.dialog`;
  const q = bankQ(`${key}edg`, kp, '读懂英文对话的场景与礼貌用语,结合上下文选出最自然的回答。');
  return items.map(([d, stem, ans, wrongs, why, speak]) => q(d, stem, ans, wrongs, why, { lang: 'en', speak: speak || ans }));
}

function buildEngRead(key, items) {
  const kp = `${key}.eng.read`;
  const q = bankQ(`${key}erd`, kp, '先通读英文小句子或短文,抓住关键信息再作答。');
  return items.map(([d, passage, stem, ans, wrongs, why]) => q(d, stem, ans, wrongs, why, { lang: 'en', passage }));
}

function buildPoemApprec(key, items) {
  const kp = `${key}.poem.apprec`;
  const q = bankQ(`${key}pap`, kp, '结合诗句描写的事物、季节与颜色,体会诗人表达的心情。');
  return items.map(([d, stem, ans, wrongs, why]) => q(d, stem, ans, wrongs, why));
}

function buildPoemFamous(key, items) {
  const kp = `${key}.poem.famous`;
  const q = bankQ(`${key}pfm`, kp, '熟读经典名句,注意上下句对仗、押韵以及作者与朝代。');
  return items.map(([d, stem, ans, wrongs, why]) => q(d, stem, ans, wrongs, why));
}

export const ENRICH_KPS_BY_COURSE = {};
export const ENRICH_QS_BY_COURSE = {};

function addCourse(key, { dialog, read, apprec, famous }) {
  ENRICH_KPS_BY_COURSE[key] = [
    { id: `${key}.eng.dialog`, subject: 'eng', name: '情景对话' },
    { id: `${key}.eng.read`, subject: 'eng', name: '趣味英语阅读' },
    { id: `${key}.poem.apprec`, subject: 'poem', name: '古诗意象赏析' },
    { id: `${key}.poem.famous`, subject: 'poem', name: '名句飞花令' },
  ];
  ENRICH_QS_BY_COURSE[key] = [
    ...buildEngDialog(key, dialog),
    ...buildEngRead(key, read),
    ...buildPoemApprec(key, apprec),
    ...buildPoemFamous(key, famous),
  ];
}

// ==================== 一年级上 (g1) ====================
addCourse('g1', {
  dialog: [
    [1, '早上见到老师,礼貌地说:___', 'Good morning!', ['Good night!', 'Goodbye!', 'Thank you!'], '早上问好说 Good morning!'],
    [1, '别人对你说 "Hello!",你可以回答:___', 'Hi!', ['Bye!', 'No!', 'Sorry!'], '打招呼互相说 Hello 或 Hi!'],
    [2, '放学和同学道别,应该说:___', 'Goodbye!', ['Good morning!', 'Hello!', 'Nice!'], '再见用 Goodbye!'],
    [2, '收到朋友送的贴纸,应该说:___', 'Thank you!', ['Good night!', 'Sorry!', 'Sit down!'], '表示感谢说 Thank you!'],
    [3, '晚上睡觉前对爸爸妈妈说:___', 'Good night!', ['Good morning!', 'Good afternoon!', 'Hello!'], '晚安说 Good night!'],
    [3, '对方问 "What is your name?",应回答:___', 'My name is Lily.', ['I am red.', 'Good morning.', 'It is a pen.'], '问名字用 My name is ... 回答。'],
    [4, '对方说 "How are you?",最恰当的回答是:___', 'Fine, thank you!', ['My name is Tom.', 'It is blue.', 'Good night!'], '问候近况常回答 Fine, thank you!'],
    [5, '不小心碰到同学,礼貌地道歉应说:___', 'I am sorry.', ['Thank you.', 'Hello!', 'See you!'], '表达歉意说 I am sorry.'],
  ],
  read: [
    [1, 'I have a red apple.', '短文中苹果是什么颜色的? (___)', 'red', ['blue', 'green', 'yellow'], '短文写着 a red apple,所以是 red。'],
    [1, 'Look! It is a big dog.', '短文里看到的动物是? (___)', 'dog', ['cat', 'bird', 'fish'], '短文写着 It is a big dog,所以是 dog。'],
    [2, 'This is my blue bag.', '短文中的书包是什么颜色? (___)', 'blue', ['red', 'black', 'white'], '短文写着 my blue bag,所以是 blue。'],
    [2, 'I see two yellow ducks.', '短文里有几只鸭子? (___)', 'two', ['one', 'three', 'four'], '短文写着 two yellow ducks,所以是 two。'],
    [3, 'Tom has a green pen and a book.', 'Tom 有一支什么颜色的钢笔? (___)', 'green', ['red', 'yellow', 'pink'], '短文写着 a green pen,所以是 green。'],
    [3, 'My cat is white. It is cute.', '短文里的小猫是什么颜色? (___)', 'white', ['black', 'brown', 'blue'], '短文写着 My cat is white,所以是 white。'],
    [4, 'Ann likes milk. She drinks it every morning.', 'Ann 喜欢喝什么? (___)', 'milk', ['water', 'juice', 'tea'], '短文写着 Ann likes milk,所以是 milk。'],
    [5, 'Ben has a yellow ball. He plays with his dog.', 'Ben 和谁一起玩球? (___)', 'his dog', ['his cat', 'his bird', 'his duck'], '短文写着 plays with his dog,所以是 his dog。'],
  ],
  apprec: [
    [1, '《咏鹅》中“白毛浮绿水”写出了鹅的羽毛是什么颜色?(  )', '白色', ['黑色', '红色', '黄色'], '“白毛”指白色的羽毛。'],
    [1, '《静夜思》中诗人抬头看到的是什么?(  )', '明月', ['太阳', '彩虹', '白雪'], '“举头望明月”写诗人抬头看明月。'],
    [2, '《江南》中“鱼戏莲叶间”表现了小鱼怎样的状态?(  )', '欢快自在', ['非常害怕', '正在睡觉', '找不到路'], '鱼儿在莲叶东西南北嬉戏,非常欢快自在。'],
    [2, '《画》中“远看山有色,近听水无声”其实描写的是什么?(  )', '一幅画', ['一条大河', '一座真山', '一片森林'], '画里的山有颜色、水没有声音,写的是一幅画。'],
    [3, '《静夜思》表达了诗人怎样的感情?(  )', '思念家乡', ['喜欢下雪', '害怕黑夜', '想去游泳'], '“低头思故乡”直接表达了对家乡的思念。'],
    [3, '《古朗月行》把月亮比作了什么?(  )', '白玉盘', ['大西瓜', '小木船', '红灯笼'], '“小时不识月,呼作白玉盘”把月亮比作白玉盘。'],
    [4, '《风》中“解落三秋叶”的“三秋”指的是哪个季节?(  )', '秋天', ['春天', '夏天', '冬天'], '“三秋”指深秋、秋天。'],
    [5, '《咏鹅》的作者骆宾王写这首诗时还是个几岁的孩子?(  )', '七岁', ['二十岁', '五十岁', '一岁'], '骆宾王七岁时作《咏鹅》,传为佳话。'],
  ],
  famous: [
    [1, '“曲项向天歌”的上一句是:(  )', '鹅,鹅,鹅', ['白毛浮绿水', '红掌拨清波', '春眠不觉晓'], '《咏鹅》开头是“鹅,鹅,鹅,曲项向天歌”。'],
    [1, '“举头望明月”的下一句是:(  )', '低头思故乡', ['疑是地上霜', '床前明月光', '处处闻啼鸟'], '《静夜思》名句:举头望明月,低头思故乡。'],
    [2, '“红掌拨清波”描写的是哪种动物?(  )', '大白鹅', ['小花猫', '小燕子', '大公鸡'], '《咏鹅》中“红掌拨清波”写鹅用红脚掌拨动清澈的水波。'],
    [2, '“春去花还在”的下一句是:(  )', '人来鸟不惊', ['远看山有色', '近听水无声', '花落知多少'], '《画》名句:春去花还在,人来鸟不惊。'],
    [3, '“解落三秋叶”的下一句是:(  )', '能开二月花', ['过江千尺浪', '入竹万竿斜', '夜来风雨声'], '《风》名句:解落三秋叶,能开二月花。'],
    [3, '《静夜思》的作者是唐代大诗人:(  )', '李白', ['杜甫', '白居易', '王维'], '《静夜思》是唐代诗仙李白的代表作。'],
    [4, '“入竹万竿斜”描写的是风吹过什么植物的情景?(  )', '竹子', ['柳树', '荷花', '松树'], '“入竹万竿斜”写风吹进竹林,千万根竹子都被吹斜了。'],
    [5, '下列哪句诗描写的是月亮?(  )', '小时不识月,呼作白玉盘', ['白毛浮绿水,红掌拨清波', '江南可采莲,莲叶何田田', '远看山有色,近听水无声'], '“小时不识月,呼作白玉盘”描写圆月。'],
  ],
});

// ==================== 一年级下 (g1b) ====================
addCourse('g1b', {
  dialog: [
    [1, '想知道有几只小猫,可以问:___', 'How many cats?', ['What color is it?', 'Who is she?', 'How old are you?'], '问数量用 How many ...?'],
    [1, '对方问 "How many birds?",你数了 5 只,应回答:___', 'Five.', ['Red.', 'Dog.', 'Hello.'], '5 用英文说 Five。'],
    [2, '指着一只小兔子介绍给朋友,可以说:___', 'Look! It is a rabbit.', ['Good night!', 'Thank you!', 'Open the door.'], '介绍某物用 It is a ...'],
    [2, '对方问 "Do you like pandas?",你很喜欢,应回答:___', 'Yes, I do.', ['Yes, I am.', 'No, it is.', 'Thank you.'], 'Do you ...? 的肯定回答是 Yes, I do.'],
    [3, '在动物园看到大象,惊叹它真大,可以说:___', 'It is so big!', ['It is so red!', 'Good morning!', 'My name is Big.'], '形容很大说 It is so big!'],
    [3, '想请小伙伴把尺子递给你,礼貌地说:___', 'Give me a ruler, please.', ['Goodbye, ruler.', 'I am a ruler.', 'How old are you?'], '礼貌请求加 please:Give me a ruler, please.'],
    [4, '对方说 "Here you are."(给你),你应回答:___', 'Thank you!', ['Sorry!', 'Goodbye!', 'Yes, I am.'], '接过东西说 Thank you!'],
    [5, '对方问 "How old are you?",7 岁的你应回答:___', 'I am seven.', ['I have seven cats.', 'It is seven.', 'Fine, thank you.'], '回答年龄说 I am seven.'],
  ],
  read: [
    [1, 'I see three pandas at the zoo.', '短文里看到了几只熊猫? (___)', 'three', ['two', 'four', 'five'], '短文写着 three pandas,所以是 three。'],
    [1, 'The monkey has a long tail.', '猴子的尾巴怎么样? (___)', 'long', ['short', 'blue', 'small'], '短文写着 a long tail,所以是 long。'],
    [2, 'Six little fish swim in the water.', '水里有几条小鱼? (___)', 'six', ['five', 'seven', 'eight'], '短文写着 Six little fish,所以是 six。'],
    [2, 'Look at the elephant. It has big ears.', '大象有什么特征? (___)', 'big ears', ['small ears', 'red eyes', 'green legs'], '短文写着 It has big ears,所以是 big ears。'],
    [3, 'I have four pens and two pencils.', '短文里一共有几支笔? (___)', 'six', ['four', 'two', 'five'], '4 支钢笔加 2 支铅笔一共 6 支(six)。'],
    [3, 'The bird can sing. It is in the tree.', '小鸟在哪里唱歌? (___)', 'in the tree', ['in the bag', 'in the water', 'on the bed'], '短文写着 in the tree,所以是 in the tree。'],
    [4, 'Lucy is eight. She has a cute white rabbit.', 'Lucy 今年几岁了? (___)', 'eight', ['seven', 'nine', 'six'], '短文写着 Lucy is eight,所以是 eight。'],
    [5, 'Ten frogs sit on green leaves. Two jump into the water.', '现在叶子上还剩几只青蛙? (___)', 'eight', ['ten', 'two', 'six'], '10 只跳走 2 只,还剩 8 只(eight)。'],
  ],
  apprec: [
    [1, '《春晓》描写的是哪个季节的早晨?(  )', '春天', ['夏天', '秋天', '冬天'], '“春眠不觉晓”写春天的早晨。'],
    [1, '《小池》中“早有蜻蜓立上头”停在什么上面?(  )', '尖尖的小荷叶', ['高高的大树', '红色的梅花', '白白的云朵'], '“小荷才露尖尖角,早有蜻蜓立上头”写蜻蜓停在刚露尖的小荷叶上。'],
    [2, '《赠汪伦》表达了李白和汪伦之间怎样的感情?(  )', '深厚的友情', ['思念母亲', '赞美秋天', '害怕离别'], '“桃花潭水深千尺,不及汪伦送我情”赞美深厚友情。'],
    [2, '《寻隐者不遇》中,诗人去山里找隐者,最后找到了吗?(  )', '没有找到', ['在松树下找到了', '在家里找到了', '在河边找到了'], '题为“不遇”,童子说师父采药去了,云深不知处,没找到。'],
    [3, '《池上》中“小娃撑小艇,偷采白莲回”的小孩显得怎样?(  )', '天真调皮', ['十分伤心', '非常凶猛', '胆小怕事'], '小孩偷采白莲却忘了隐藏船迹,天真调皮。'],
    [3, '《所见》中牧童为什么“忽然闭口立”?(  )', '想捉树上的蝉', ['看到老虎了', '困得睡着了', '听见下雨声'], '“意欲捕鸣蝉,忽然闭口立”写牧童想捉鸣叫的蝉。'],
    [4, '《春晓》中“处处闻啼鸟”的“闻”字是什么意思?(  )', '听见', ['用鼻子闻', '看见', '新闻'], '古诗里“闻”常指“听见”。'],
    [5, '《赠汪伦》中“桃花潭水深千尺”运用了哪种修辞手法?(  )', '夸张', ['排比', '反问', '设问'], '潭水未必真有千尺深,这是用夸张来衬托友情之深。'],
  ],
  famous: [
    [1, '“春眠不觉晓”的下一句是:(  )', '处处闻啼鸟', ['夜来风雨声', '花落知多少', '早有蜻蜓立上头'], '《春晓》名句:春眠不觉晓,处处闻啼鸟。'],
    [1, '“小荷才露尖尖角”的下一句是:(  )', '早有蜻蜓立上头', ['泉眼无声惜细流', '树阴照水爱晴柔', '浮萍一道开'], '《小池》名句:小荷才露尖尖角,早有蜻蜓立上头。'],
    [2, '“桃花潭水深千尺”的下一句是:(  )', '不及汪伦送我情', ['忽闻岸上踏歌声', '李白乘舟将欲行', '云深不知处'], '《赠汪伦》名句:桃花潭水深千尺,不及汪伦送我情。'],
    [2, '“松下问童子”的下一句是:(  )', '言师采药去', ['只在此山中', '云深不知处', '不解藏踪迹'], '《寻隐者不遇》:松下问童子,言师采药去。'],
    [3, '“夜来风雨声”的下一句是:(  )', '花落知多少', ['处处闻啼鸟', '春眠不觉晓', '浮萍一道开'], '《春晓》结尾:夜来风雨声,花落知多少。'],
    [3, '《小池》的作者是宋代诗人:(  )', '杨万里', ['孟浩然', '李白', '贾岛'], '《小池》是宋代诗人杨万里的名篇。'],
    [4, '“不解藏踪迹”的下一句是:(  )', '浮萍一道开', ['偷采白莲回', '小娃撑小艇', '忽然闭口立'], '《池上》名句:不解藏踪迹,浮萍一道开。'],
    [5, '下列哪句诗描写的是夏天的荷塘风光?(  )', '小荷才露尖尖角,早有蜻蜓立上头', ['春眠不觉晓,处处闻啼鸟', '床前明月光,疑是地上霜', '松下问童子,言师采药去'], '小荷与蜻蜓都是典型的初夏荷塘景色。'],
  ],
});

// ==================== 二年级上 (g2) ====================
addCourse('g2', {
  dialog: [
    [1, '问别人“这是什么?”,用英语怎么说? (___)', 'What is this?', ['Who is this?', 'Where is it?', 'How are you?'], '询问“这是什么”说 What is this?'],
    [1, '想夸赞朋友的新书包好看,可以说:___', 'Your bag is nice!', ['Your bag is sad.', 'Good night!', 'No, thank you.'], '夸赞好看常用 nice:Your bag is nice!'],
    [2, '对方问 "Can you swim?",你会游泳,应回答:___', 'Yes, I can.', ['Yes, I am.', 'No, I do.', 'Yes, it is.'], 'Can you ...? 的肯定回答是 Yes, I can.'],
    [2, '问朋友最喜欢什么颜色,应该说:___', 'What color do you like?', ['How many colors?', 'Where is red?', 'Are you red?'], '问喜欢什么颜色说 What color do you like?'],
    [3, '想邀请同学一起踢足球,可以说:___', "Let's play football!", ['I am football.', 'Goodbye football.', 'It is a book.'], '提议一起做某事用 Let\'s ...!'],
    [3, '别人说 "Thank you very much!",礼貌回应是:___', "You're welcome.", ['I am sorry.', 'Good morning.', 'Yes, please.'], '回应感谢说 You\'re welcome.(不客气)。'],
    [4, '问“我的铅笔在哪里?”,应该说:___', 'Where is my pencil?', ['What is my pencil?', 'Who is my pencil?', 'How is my pencil?'], '问地点用 Where:Where is my pencil?'],
    [5, '对方问 "Is this your ruler?",不是你的,应回答:___', "No, it isn't.", ['No, I am not.', 'Yes, it is.', "No, they aren't."], 'Is this ...? 的否定回答是 No, it isn\'t.'],
  ],
  read: [
    [1, 'Look at my desk. A red book is on the desk.', '红书在哪里? (___)', 'on the desk', ['under the chair', 'in the bag', 'on the bed'], '短文写着 on the desk(在书桌上)。'],
    [1, 'Sam can jump high. He can run fast, too.', 'Sam 很擅长做什么? (___)', 'jump and run', ['swim and sing', 'cook and read', 'draw and sleep'], '短文写着 can jump high 和 can run fast。'],
    [2, 'It is sunny today. We go to the park.', '今天天气怎么样? (___)', 'sunny', ['rainy', 'snowy', 'windy'], '短文写着 It is sunny today(晴朗)。'],
    [2, 'My sister has a toy bear. It is brown and soft.', '玩具熊是什么颜色? (___)', 'brown', ['white', 'black', 'pink'], '短文写着 It is brown and soft(棕色)。'],
    [3, 'The cat is under the chair. It wants to catch a mouse.', '小猫藏在哪里? (___)', 'under the chair', ['on the desk', 'in the box', 'behind the door'], '短文写着 under the chair(在椅子下面)。'],
    [3, 'Mike gets up at seven. He goes to school at eight.', 'Mike 几点去上学? (___)', 'at eight', ['at seven', 'at six', 'at nine'], '短文写着 goes to school at eight。'],
    [4, 'In spring, flowers bloom and birds sing in the park.', '短文描写的是哪个季节? (___)', 'spring', ['winter', 'autumn', 'summer'], '短文开头写 In spring(在春天)。'],
    [5, 'Lily likes drawing. Every Sunday she draws trees and birds in the park.', 'Lily 星期天常去公园做什么? (___)', 'draw pictures', ['play football', 'go swimming', 'watch TV'], '短文写着 she draws trees and birds(画画)。'],
  ],
  apprec: [
    [1, '《登鹳雀楼》中诗人为什么要“更上一层楼”?(  )', '想看得更远', ['想躲避风雨', '想数清台阶', '想找小伙伴'], '“欲穷千里目,更上一层楼”写站得越高看得越远。'],
    [1, '《望庐山瀑布》中“飞流直下三千尺”写出了瀑布怎样的气势?(  )', '高大壮观、奔腾直下', ['细小缓慢', '安静无声', '干涸断流'], '三千尺夸张地写出了瀑布高峻壮观、飞泻而下的气势。'],
    [2, '《梅花》中“凌寒独自开”赞美了梅花怎样的品格?(  )', '不怕严寒、坚强独立', ['只在夏天开花', '喜欢热闹', '怕冷凋谢'], '梅花在寒冬独自开放,象征不畏严寒的精神。'],
    [2, '《江雪》中“千山鸟飞绝,万径人踪灭”营造了怎样的画面?(  )', '大雪纷飞、万籁俱寂', ['春暖花开、游人如织', '烈日炎炎、蝉鸣阵阵', '秋风习习、硕果累累'], '漫天大雪里飞鸟绝迹、人踪全无,极为安静寒冷。'],
    [3, '《敕勒歌》中“风吹草低见牛羊”展现了哪里的壮美风光?(  )', '辽阔的大草原', ['热闹的城市', '寒冷的北极', '干燥的沙漠'], '阴山脚下天似穹庐,风吹草低露出牛羊,是草原风光。'],
    [3, '《夜宿山寺》中“恐惊天上人”为什么不敢大声说话?(  )', '形容山寺楼阁极高,好像直通天上', ['怕吵醒山下村民', '寺里规定不能说话', '诗人嗓子哑了'], '夸张表现楼高仿佛紧挨天宫,怕惊动天上仙人。'],
    [4, '《梅花》中“为有暗香来”的“暗香”指的是:(  )', '清幽淡雅的梅花香气', ['看不见的浓烟', '夜晚的微风', '雪水的味道'], '暗香指远处飘来、清淡幽雅的梅花香。'],
    [5, '《登鹳雀楼》中常被用来鼓励人们不断进步的名句是:(  )', '欲穷千里目,更上一层楼', ['白日依山尽,黄河入海流', '飞流直下三千尺', '独钓寒江雪'], '“欲穷千里目,更上一层楼”常用来激励人志存高远、不断进取。'],
  ],
  famous: [
    [1, '“白日依山尽”的下一句是:(  )', '黄河入海流', ['欲穷千里目', '更上一层楼', '疑是银河落九天'], '《登鹳雀楼》:白日依山尽,黄河入海流。'],
    [1, '“疑是银河落九天”描写的是哪里的景色?(  )', '庐山瀑布', ['西湖荷花', '黄河入海', '大草原'], '出自李白《望庐山瀑布》。'],
    [2, '“墙角数枝梅”的下一句是:(  )', '凌寒独自开', ['遥知不是雪', '为有暗香来', '独钓寒江雪'], '王安石《梅花》:墙角数枝梅,凌寒独自开。'],
    [2, '“孤舟蓑笠翁”的下一句是:(  )', '独钓寒江雪', ['千山鸟飞绝', '万径人踪灭', '风吹草低见牛羊'], '柳宗元《江雪》:孤舟蓑笠翁,独钓寒江雪。'],
    [3, '“天苍苍,野茫茫”的下一句是:(  )', '风吹草低见牛羊', ['天似穹庐', '笼盖四野', '手可摘星辰'], '《敕勒歌》名句:天苍苍,野茫茫,风吹草低见牛羊。'],
    [3, '“危楼高百尺”的下一句是:(  )', '手可摘星辰', ['不敢高声语', '恐惊天上人', '更上一层楼'], '李白《夜宿山寺》:危楼高百尺,手可摘星辰。'],
    [4, '《江雪》的作者是唐代文学家:(  )', '柳宗元', ['王安石', '王之涣', '白居易'], '《江雪》作者是唐代柳宗元。'],
    [5, '“遥知不是雪”的下一句是:(  )', '为有暗香来', ['凌寒独自开', '墙角数枝梅', '疑是地上霜'], '王安石《梅花》:遥知不是雪,为有暗香来。'],
  ],
});

// ==================== 二年级下 (g2b) ====================
addCourse('g2b', {
  dialog: [
    [1, '肚子饿了想吃面包,可以对妈妈说:___', 'I would like some bread, please.', ['I am bread.', 'Bread is blue.', 'Goodbye, bread.'], '礼貌点餐或表达想吃说 I would like some ...'],
    [1, '朋友问 "Would you like some juice?",你想喝,应说:___', 'Yes, please.', ['No, I am not.', 'Here you are.', 'Good night.'], '接受别人给的食物或饮料说 Yes, please.'],
    [2, '如果不想再喝牛奶了,礼貌拒绝应该说:___', 'No, thank you.', ['No, I do not.', 'Go away.', 'Yes, please.'], '礼貌拒绝说 No, thank you.'],
    [2, '问朋友“你喜欢吃苹果吗?”,应该说:___', 'Do you like apples?', ['Are you apples?', 'What is apple?', 'Can you apple?'], '询问喜好用 Do you like ...?'],
    [3, '尝了一口草莓蛋糕觉得很美味,可以赞叹:___', 'It is yummy!', ['It is angry!', 'It is tall!', 'It is windy!'], '形容食物美味常用 yummy 或 delicious。'],
    [3, '在餐厅想问“早餐吃什么?”,可以说:___', 'What is for breakfast?', ['Where is breakfast?', 'Who is breakfast?', 'How many breakfast?'], '问“某顿饭吃什么”说 What is for breakfast?'],
    [4, '想把香蕉分享给同桌,递过去时说:___', 'Have a banana, please.', ['I like bananas.', 'Where is banana?', 'Thank you.'], '请别人吃东西说 Have a ..., please.'],
    [5, '对方问 "What do you like to drink?",最恰当的回答是:___', 'I like orange juice.', ['I like noodles.', 'I like rice.', 'I like eggs.'], 'drink 指喝的饮品,orange juice(橙汁)符合题意。'],
  ],
  read: [
    [1, 'I have an egg and milk for breakfast.', '短文中早餐吃了什么? (___)', 'an egg and milk', ['fish and rice', 'noodles and tea', 'cake and cola'], '短文写着 an egg and milk for breakfast。'],
    [1, 'The watermelon is green outside and red inside.', '西瓜里面是什么颜色? (___)', 'red', ['green', 'yellow', 'blue'], '短文写着 red inside(里面是红色的)。'],
    [2, 'Amy likes noodles, but she does not like fish.', 'Amy 不喜欢吃什么? (___)', 'fish', ['noodles', 'rice', 'apples'], '短文写着 she does not like fish。'],
    [2, 'Dad makes fruit salad with apples, bananas and grapes.', '爸爸做的水果沙拉里没有哪样? (___)', 'oranges', ['apples', 'bananas', 'grapes'], '沙拉里有苹果、香蕉和葡萄,没有 oranges。'],
    [3, 'It is hot in summer. Jack likes ice cream very much.', 'Jack 为什么喜欢冰淇淋? (___)', 'Because it is hot.', ['Because it is snowy.', 'Because he is tall.', 'Because it is night.'], '短文说夏天很热(It is hot in summer)。'],
    [3, 'We eat dumplings at Spring Festival. They are delicious.', '春节大家吃什么? (___)', 'dumplings', ['moon cakes', 'hamburgers', 'salad'], '短文写着 eat dumplings(饺子)。'],
    [4, 'Drink more water and eat fresh vegetables every day.', '这句话建议我们每天多做什么? (___)', 'drink water and eat vegetables', ['eat candy', 'drink cola', 'sleep all day'], '建议多喝水、多吃新鲜蔬菜。'],
    [5, 'Tim has 3 apples. He gives 1 apple to his sister and eats 1.', 'Tim 现在还剩几个苹果? (___)', 'one', ['two', 'three', 'zero'], '3 个苹果送出 1 个、吃掉 1 个,还剩 1 个(one)。'],
  ],
  apprec: [
    [1, '《村居》中“忙趁东风放纸鸢”的“纸鸢”指的是什么?(  )', '风筝', ['小鸟', '纸飞机', '纸船'], '古人称风筝为“纸鸢”。'],
    [1, '《咏柳》把春风比作了什么?(  )', '一把剪刀', ['一支毛笔', '一面镜子', '一朵白云'], '“不知细叶谁裁出,二月春风似剪刀”把春风比作剪刀。'],
    [2, '《晓出净慈寺送林子方》描写的是西湖哪个季节的美景?(  )', '夏天六月', ['春天二月', '秋天九月', '冬天腊月'], '“毕竟西湖六月中”点明是六月盛夏。'],
    [2, '《绝句》“两个黄鹂鸣翠柳,一行白鹭上青天”一共写到了几种颜色?(  )', '四种', ['两种', '一种', '六种'], '黄(黄鹂)、翠(翠柳)、白(白鹭)、青(青天)共四种鲜明色彩。'],
    [3, '《悯农(其二)》告诫我们应该养成什么好习惯?(  )', '珍惜粮食、尊重劳动', ['早睡早起', '多读古诗', '热爱游泳'], '“粒粒皆辛苦”告诉我们粮食来之不易,要爱惜粮食。'],
    [3, '《小儿垂钓》中“怕得鱼惊不应人”写出了小孩怎样的神态?(  )', '专心致志钓鱼', ['不礼貌生气', '没听见别人说话', '害怕陌生人'], '小孩怕说话声吓跑鱼儿,只摆手不答话,非常专注。'],
    [4, '《咏柳》中“碧玉妆成一树高”赞美了柳树怎样的特点?(  )', '翠绿修长、生机勃勃', ['枯黄落叶', '矮小弯曲', '满树白雪'], '碧玉形容柳叶翠绿晶莹,一树高写柳树修长挺拔。'],
    [5, '《绝句》中“窗含西岭千秋雪”写出了诗人从哪里望见雪山?(  )', '从屋里的窗户望出去', ['爬到雪山顶上', '坐在小船里', '走在集市上'], '“窗含”写窗户像画框一样把远处终年积雪的西岭装进画面里。'],
  ],
  famous: [
    [1, '“草长莺飞二月天”的下一句是:(  )', '拂堤杨柳醉春烟', ['儿童散学归来早', '忙趁东风放纸鸢', '二月春风似剪刀'], '高鼎《村居》:草长莺飞二月天,拂堤杨柳醉春烟。'],
    [1, '“接天莲叶无穷碧”的下一句是:(  )', '映日荷花别样红', ['毕竟西湖六月中', '风光不与四时同', '早有蜻蜓立上头'], '杨万里名句:接天莲叶无穷碧,映日荷花别样红。'],
    [2, '“不知细叶谁裁出”的下一句是:(  )', '二月春风似剪刀', ['碧玉妆成一树高', '万条垂下绿丝绦', '一行白鹭上青天'], '贺知章《咏柳》:不知细叶谁裁出,二月春风似剪刀。'],
    [2, '“谁知盘中餐”的下一句是:(  )', '粒粒皆辛苦', ['锄禾日当午', '汗滴禾下土', '春种一粒粟'], '李绅《悯农》:谁知盘中餐,粒粒皆辛苦。'],
    [3, '“两个黄鹂鸣翠柳”的下一句是:(  )', '一行白鹭上青天', ['窗含西岭千秋雪', '门泊东吴万里船', '拂堤杨柳醉春烟'], '杜甫《绝句》:两个黄鹂鸣翠柳,一行白鹭上青天。'],
    [3, '“路人借问遥招手”的下一句是:(  )', '怕得鱼惊不应人', ['蓬头稚子学垂纶', '侧坐莓苔草映身', '忙趁东风放纸鸢'], '胡令能《小儿垂钓》:路人借问遥招手,怕得鱼惊不应人。'],
    [4, '“门泊东吴万里船”中的“泊”字意思是:(  )', '停靠', ['湖泊', '漂浮', '出发'], '泊指船只停靠在岸边。'],
    [5, '“万条垂下绿丝绦”把柳条比作了什么?(  )', '绿色的丝带', ['绿色的毛笔', '绿色的长剑', '绿色的草地'], '丝绦指丝织的带子,比喻柔软垂落的柳枝。'],
  ],
});

// ==================== 三年级上 (g3) ====================
addCourse('g3', {
  dialog: [
    [1, '向新同学介绍你的教室,可以说:___', 'This is our classroom.', ['This is my kitchen.', 'Good night!', 'I am a desk.'], '介绍教室说 This is our classroom.'],
    [1, '老师问 "Who is on duty today?",如果是你值日,应答:___', 'I am.', ['I have.', 'It is red.', 'Goodbye.'], '问“谁值日”,用 I am. 回答。'],
    [2, '想借同桌的橡皮,礼貌地说:___', 'May I borrow your eraser?', ['Give me eraser!', 'Where is school?', 'You are an eraser.'], '礼貌借东西用 May I borrow ...?'],
    [2, '对方问 "What does your father do?",爸爸是医生应答:___', 'He is a doctor.', ['He likes apples.', 'He is tall.', 'He is at home.'], '问职业用 He is a doctor. 回答。'],
    [3, '在图书馆看到同学大声喧哗,可以提醒:___', 'Please be quiet in the library.', ['Please run fast!', 'Let us sing!', 'Open the window!'], '图书馆要保持安静:Please be quiet in the library.'],
    [3, '对方问 "Where is the music room?",在二楼应答:___', 'It is on the second floor.', ['It is two clocks.', 'I like music.', 'Yes, it is.'], '在二楼说 on the second floor。'],
    [4, '问朋友“你每天怎么去上学?”,应该说:___', 'How do you go to school?', ['What do you go to school?', 'Who do you go to school?', 'When is your school?'], '问交通方式用 How:How do you go to school?'],
    [5, '回答 "Does your sister play the piano?",会弹应答:___', 'Yes, she does.', ['Yes, she is.', 'Yes, she do.', 'No, she can.'], 'Does 提问的第三人称肯定回答用 Yes, she does.'],
  ],
  read: [
    [1, 'Our school has a big library. We read storybooks there.', '同学们在图书馆做什么? (___)', 'read storybooks', ['play basketball', 'have lunch', 'watch cartoons'], '短文写着 We read storybooks there。'],
    [1, 'My mother is a teacher. She teaches Chinese.', '妈妈教什么学科? (___)', 'Chinese', ['English', 'Math', 'Music'], '短文写着 She teaches Chinese。'],
    [2, 'Peter walks to school every morning because his home is near.', 'Peter 每天怎么去上学? (___)', 'on foot', ['by bus', 'by car', 'by subway'], 'walks to school 即步行(on foot)。'],
    [2, 'We have four classes in the morning and two in the afternoon.', '一天一共有几节课? (___)', 'six', ['four', 'two', 'five'], '上午 4 节加下午 2 节共 6 节(six)。'],
    [3, 'Lisa loves art. She paints flowers and animals after class.', 'Lisa 课后喜欢做什么? (___)', 'paint pictures', ['play chess', 'sing songs', 'do math'], '短文写着 She paints flowers and animals。'],
    [3, 'On Friday afternoon, we clean our classroom together.', '大家什么时候一起打扫教室? (___)', 'Friday afternoon', ['Monday morning', 'Sunday evening', 'Tuesday noon'], '短文写着 On Friday afternoon。'],
    [4, 'My grandpa lives on a farm. He keeps ducks, cows and a friendly dog.', '爷爷住在哪里? (___)', 'on a farm', ['in a hospital', 'at a library', 'in a hotel'], '短文写着 lives on a farm(农场)。'],
    [5, 'Tom always finishes his homework before dinner, then he reads for twenty minutes.', 'Tom 晚饭前先做什么? (___)', 'finishes his homework', ['plays games', 'goes to bed', 'watches TV'], '短文写着 finishes his homework before dinner。'],
  ],
  apprec: [
    [1, '《望天门山》中“两岸青山相对出”写出了诗人乘船时怎样的感受?(  )', '青山仿佛迎面走来,充满动感', ['青山被大雾遮住了', '小船停着不动', '山上没有树'], '船行江中,两岸青山显得像迎面而来,写出动感。'],
    [1, '《饮湖上初晴后雨》赞美了哪里晴天和雨天都很美?(  )', '杭州西湖', ['洞庭湖', '黄河', '天门山'], '“欲把西湖比西子”点明赞美杭州西湖。'],
    [2, '《元日》描写的是中国哪个传统节日?(  )', '春节', ['中秋节', '端午节', '重阳节'], '爆竹、屠苏酒、新桃换旧符都是过春节(正月初一)的习俗。'],
    [2, '《望洞庭》中“白银盘里一青螺”把洞庭湖和君山分别比作什么?(  )', '白银盘和青螺', ['明镜和白鹭', '玉盘和荷花', '银河和青山'], '月光下的湖面像白银盘,湖中君山像一枚青螺。'],
    [3, '《早发白帝城》中“轻舟已过万重山”表达了李白当时怎样的心情?(  )', '无比轻快喜悦', ['十分沮丧', '迷路焦急', '思念冬天'], '遇赦归来,连小船都显得格外轻快,满怀喜悦。'],
    [3, '《夜书所见》中“知有儿童挑促织”的“促织”是指:(  )', '蟋蟀', ['蜻蜓', '蝴蝶', '蜜蜂'], '促织就是蟋蟀(蛐蛐)。'],
    [4, '《山行》中“霜叶红于二月花”赞美了什么景色?(  )', '经霜变红的枫叶比春花更艳丽', ['二月的桃花最好看', '冬天下的大雪', '夏天的荷花'], '霜打后的红枫比二月春花还要红艳。'],
    [5, '《采莲曲》中“乱入池中看不见”为什么看不见采莲姑娘?(  )', '绿裙与荷叶同色、脸庞与荷花相映', ['天黑了', '池塘起大雾了', '她们躲到桥下了'], '荷叶罗裙一色裁,芙蓉向脸两边开,人与荷塘融为一体。'],
  ],
  famous: [
    [1, '“水光潋滟晴方好”的下一句是:(  )', '山色空蒙雨亦奇', ['欲把西湖比西子', '淡妆浓抹总相宜', '碧水东流至此回'], '苏轼名句:水光潋滟晴方好,山色空蒙雨亦奇。'],
    [1, '“两岸猿声啼不住”的下一句是:(  )', '轻舟已过万重山', ['朝辞白帝彩云间', '千里江陵一日还', '孤帆一片日边来'], '李白《早发白帝城》:两岸猿声啼不住,轻舟已过万重山。'],
    [2, '“千门万户曈曈日”的下一句是:(  )', '总把新桃换旧符', ['爆竹声中一岁除', '春风送暖入屠苏', '霜叶红于二月花'], '王安石《元日》:千门万户曈曈日,总把新桃换旧符。'],
    [2, '“停车坐爱枫林晚”的下一句是:(  )', '霜叶红于二月花', ['远上寒山石径斜', '白云生处有人家', '淡妆浓抹总相宜'], '杜牧《山行》:停车坐爱枫林晚,霜叶红于二月花。'],
    [3, '“湖光秋月两相和”的下一句是:(  )', '潭面无风镜未磨', ['遥望洞庭山水翠', '白银盘里一青螺', '两岸青山相对出'], '刘禹锡《望洞庭》:湖光秋月两相和,潭面无风镜未磨。'],
    [3, '《饮湖上初晴后雨》的作者是宋代大文豪:(  )', '苏轼', ['李白', '杜牧', '王安石'], '该诗是宋代苏轼在杭州任官时所作。'],
    [4, '“停车坐爱枫林晚”中的“坐”字意思是:(  )', '因为', ['坐下', '乘车', '位置'], '古诗中“坐”常作“因为”讲。'],
    [5, '“萧萧梧叶送寒声”的下一句是:(  )', '江上秋风动客情', ['知有儿童挑促织', '夜深篱落一灯明', '孤帆一片日边来'], '叶绍翁《夜书所见》:萧萧梧叶送寒声,江上秋风动客情。'],
  ],
});

// ==================== 三年级下 (g3b) ====================
addCourse('g3b', {
  dialog: [
    [1, '在文具店想问笔记本多少钱,应该说:___', 'How much is this notebook?', ['How many is this notebook?', 'How old is this notebook?', 'What color is it?'], '问价格用 How much ...?'],
    [1, '店员问 "Can I help you?",想买一支铅笔应说:___', 'Yes, I want a pencil, please.', ['No, I am a student.', 'It is five yuan.', 'Good night.'], '购物表达需求说 Yes, I want ..., please.'],
    [2, '问朋友“你现在正在做什么?”,应该说:___', 'What are you doing?', ['What do you do?', 'Where are you going?', 'How are you?'], '现在进行时提问:What are you doing?'],
    [2, '对方问 "What are you doing?",正在看书应答:___', 'I am reading a book.', ['I read yesterday.', 'I like books.', 'It is a book.'], '现在进行时用 am/is/are + 动词-ing 回答。'],
    [3, '在水果摊买 2 千克苹果,问“多少钱?”,店员答 "Ten yuan." 你递钱说:___', 'Here is the money.', ['How old are you?', 'I am ten.', 'See you tomorrow.'], '付款递钱说 Here is the money.'],
    [3, '想问弟弟是不是正在画画,应该说:___', 'Is he drawing a picture?', ['Does he drawing?', 'Are he drawing?', 'He is draw?'], '第三人称单数现在进行时一般疑问句用 Is he + 动词-ing?'],
    [4, '在超市觉得帽子太贵了,可以说:___', 'It is too expensive.', ['It is too tall.', 'It is too sunny.', 'It is too hungry.'], 'expensive 表示“昂贵的”。'],
    [5, '回答 "Are they playing football?",他们正在踢球应答:___', 'Yes, they are.', ['Yes, they do.', 'Yes, it is.', 'No, he is not.'], 'Are they ...? 的肯定回答是 Yes, they are.'],
  ],
  read: [
    [1, 'Mom is cooking dinner in the kitchen right now.', '妈妈现在正在做什么? (___)', 'cooking dinner', ['reading a book', 'washing the car', 'watching TV'], '短文写着 Mom is cooking dinner。'],
    [1, 'A ruler is 3 yuan and a pen is 5 yuan.', '买一把尺子和一支钢笔一共多少钱? (___)', '8 yuan', ['5 yuan', '3 yuan', '10 yuan'], '3 + 5 = 8 yuan。'],
    [2, 'Look at the playground! Boys are running and girls are jumping rope.', '操场上女生们正在做什么? (___)', 'jumping rope', ['running', 'swimming', 'singing'], '短文写着 girls are jumping rope(跳绳)。'],
    [2, 'The toy shop has robots, dolls and kites. Ben buys a blue kite.', 'Ben 在玩具店买了什么? (___)', 'a blue kite', ['a robot', 'a doll', 'a red kite'], '短文写着 Ben buys a blue kite。'],
    [3, 'It is raining outside, so the children are playing chess indoors.', '孩子们为什么在室内下棋? (___)', 'Because it is raining.', ['Because it is snowing.', 'Because they are hungry.', 'Because it is night.'], '短文写着 It is raining outside(外面下雨)。'],
    [3, 'Sara has 20 yuan. She buys a storybook for 12 yuan.', 'Sara 买完故事书还剩多少钱? (___)', '8 yuan', ['12 yuan', '20 yuan', '10 yuan'], '20 - 12 = 8 yuan。'],
    [4, 'In the zoo, a monkey is eating a banana and two bears are sleeping.', '熊正在做什么? (___)', 'sleeping', ['eating bananas', 'climbing trees', 'swimming'], '短文写着 two bears are sleeping。'],
    [5, 'Today is Saturday. Dad is watering flowers while Amy is practicing the piano.', '星期六爸爸在做什么? (___)', 'watering flowers', ['practicing the piano', 'going to work', 'buying fruit'], '短文写着 Dad is watering flowers(浇花)。'],
  ],
  apprec: [
    [1, '《惠崇春江晚景》中“春江水暖鸭先知”说明了什么自然现象?(  )', '春天江水变暖,在水里游的鸭子最先感受到', ['鸭子喜欢冬天', '春天江水结冰了', '桃花开在水底'], '鸭子整天在江里游水,最先感知春水回暖。'],
    [1, '《九月九日忆山东兄弟》写的是中国哪个传统节日?(  )', '重阳节', ['春节', '清明节', '端午节'], '农历九月初九是重阳节,有登高、插茱萸的习俗。'],
    [2, '《清明》中“路上行人欲断魂”表现了行人怎样的心情?(  )', '悲伤思念、心绪低落', ['十分开心', '兴奋奔跑', '悠闲自得'], '清明细雨纷纷,扫墓思亲的行人满怀哀思。'],
    [2, '《大林寺桃花》中为什么“人间四月芳菲尽,山寺桃花始盛开”?(  )', '山上气温低,桃花开得比山下晚', ['山上的桃树不浇水', '山下没有桃树', '诗人记错月份了'], '海拔越高气温越低,所以四月山上桃花才刚盛开。'],
    [3, '《忆江南》中“日出江花红胜火”写出了江南春景怎样的特点?(  )', '色彩明艳绚丽', ['灰暗萧条', '冰天雪地', '荒凉寂寞'], '朝阳映红江花,江水碧绿如蓝,色彩极其艳丽。'],
    [3, '《三衢道中》中“绿阴不减来时路,添得黄鹂四五声”流露了诗人怎样的心情?(  )', '轻松愉悦、陶醉自然', ['疲惫后悔', '害怕迷路', '思念故乡'], '绿荫依旧又添黄鹂清脆鸣声,写出旅途的欣喜。'],
    [4, '《九月九日忆山东兄弟》中“遍插茱萸少一人”少的“一人”是谁?(  )', '漂泊在外的诗人自己', ['诗人的老师', '路过的行人', '山里的牧童'], '王维想象家乡兄弟登高插茱萸时,唯独少了远在他乡的自己。'],
    [5, '《惠崇春江晚景》其实是一首什么类型的诗?(  )', '题画诗', ['边塞诗', '送别诗', '咏史诗'], '苏轼为画家惠崇的《春江晚景》画作题写的诗,叫题画诗。'],
  ],
  famous: [
    [1, '“竹外桃花三两枝”的下一句是:(  )', '春江水暖鸭先知', ['蒌蒿满地芦芽短', '正是河豚欲上时', '日出江花红胜火'], '苏轼名句:竹外桃花三两枝,春江水暖鸭先知。'],
    [1, '“独在异乡为异客”的下一句是:(  )', '每逢佳节倍思亲', ['遥知兄弟登高处', '遍插茱萸少一人', '路上行人欲断魂'], '王维名句:独在异乡为异客,每逢佳节倍思亲。'],
    [2, '“清明时节雨纷纷”的下一句是:(  )', '路上行人欲断魂', ['借问酒家何处有', '牧童遥指杏花村', '春来江水绿如蓝'], '杜牧《清明》:清明时节雨纷纷,路上行人欲断魂。'],
    [2, '“日出江花红胜火”的下一句是:(  )', '春来江水绿如蓝', ['能不忆江南', '江南好,风景旧曾谙', '山寺桃花始盛开'], '白居易《忆江南》:日出江花红胜火,春来江水绿如蓝。'],
    [3, '“人间四月芳菲尽”的下一句是:(  )', '山寺桃花始盛开', ['长恨春归无觅处', '不知转入此中来', '添得黄鹂四五声'], '白居易《大林寺桃花》:人间四月芳菲尽,山寺桃花始盛开。'],
    [3, '“梅子黄时日日晴”的下一句是:(  )', '小溪泛尽却山行', ['绿阴不减来时路', '添得黄鹂四五声', '牧童遥指杏花村'], '曾几《三衢道中》:梅子黄时日日晴,小溪泛尽却山行。'],
    [4, '《忆江南》的体裁其实是:(  )', '词', ['五言绝句', '七言律诗', '散文'], '《忆江南》是唐代白居易写的词牌名作品。'],
    [5, '“借问酒家何处有”的下一句是:(  )', '牧童遥指杏花村', ['路上行人欲断魂', '清明时节雨纷纷', '每逢佳节倍思亲'], '杜牧《清明》:借问酒家何处有,牧童遥指杏花村。'],
  ],
});

// ==================== 四年级上 (g4) ====================
addCourse('g4', {
  dialog: [
    [1, '问朋友长大后想做什么职业,应该说:___', 'What do you want to be?', ['Where are you from?', 'How old are you?', 'What time is it?'], '问理想职业用 What do you want to be?'],
    [1, '想表达“我长大想当一名科学家”,应该说:___', 'I want to be a scientist.', ['I am a science.', 'I like desk.', 'He is a scientist.'], 'want to be a ... 表示“想成为一名……”。'],
    [2, '问消防员在哪里工作,应该说:___', 'Where does a firefighter work?', ['Where do a firefighter work?', 'What is a firefighter?', 'Who is working?'], '第三人称单数用 does 提问。'],
    [2, '想称赞警察叔叔非常勇敢,可以说:___', 'Police officers are very brave!', ['Police officers are yummy!', 'Police officers are blue!', 'Police officers are short!'], 'brave 表示“勇敢的”。'],
    [3, '对方问 "Whose storybook is this?",是你的应答:___', 'It is mine.', ['It is I.', 'It is my.', 'It is me.'], '名词性物主代词 mine 相当于 my storybook。'],
    [3, '想表达“图书馆里不能吃东西”,应该说:___', 'We must not eat in the library.', ['We must eat here.', 'We can shout here.', 'Let us eat!'], 'must not 表示“禁止、不可以”。'],
    [4, '比较两只小狗,想说“这只比那只大”,应说:___', 'This dog is bigger than that one.', ['This dog is big than that one.', 'This dog is biggest.', 'This dog is more big.'], 'big 的比较级双写 g 加 er:bigger than。'],
    [5, '对方问 "Which season do you like best?",最恰当的回答是:___', 'I like autumn best.', ['I like apples.', 'It is Monday.', 'I am ten.'], '询问最喜欢的季节,用 I like ... best. 回答。'],
  ],
  read: [
    [1, 'Uncle Wang is a pilot. He flies planes to many cities.', '王叔叔的职业是什么? (___)', 'pilot', ['cook', 'farmer', 'driver'], '短文写着 Uncle Wang is a pilot(飞行员)。'],
    [1, 'Nurses work in hospitals and help sick people get better.', '护士在哪里工作? (___)', 'in hospitals', ['in schools', 'on farms', 'in shops'], '短文写着 work in hospitals。'],
    [2, 'My brother is taller than me, but I run faster than him.', '谁跑得更快? (___)', 'I do', ['my brother', 'my dad', 'both are slow'], '短文写着 I run faster than him。'],
    [2, 'Firefighters wear special coats to keep safe when they put out fires.', '消防员穿特制服装是为了什么? (___)', 'to keep safe', ['to look funny', 'to swim faster', 'to sleep well'], '短文写着 to keep safe(保护安全)。'],
    [3, 'Emma wants to be an astronaut because she loves stars and space.', 'Emma 为什么想当宇航员? (___)', 'She loves stars and space.', ['She likes cooking.', 'She hates flying.', 'She likes swimming.'], '短文写着 because she loves stars and space。'],
    [3, 'A giraffe is much taller than a zebra, while a cheetah runs faster than both.', '三种动物中谁跑得最快? (___)', 'a cheetah', ['a giraffe', 'a zebra', 'a bear'], '短文写着 a cheetah runs faster than both。'],
    [4, 'Mr. Li is a bus driver. He wakes up at five every morning to drive workers safely.', '李先生每天几点起床? (___)', 'at five', ['at seven', 'at eight', 'at nine'], '短文写着 wakes up at five。'],
    [5, 'Engineers design bridges and rockets. They use math and science every day.', '工程师每天要用到哪两门知识? (___)', 'math and science', ['music and art', 'history and PE', 'dance and drama'], '短文写着 use math and science every day。'],
  ],
  apprec: [
    [1, '《题西林壁》告诉我们怎样才能看清事物的全貌?(  )', '跳出局部,从不同角度观察', ['只站在一个角落看', '闭着眼睛猜', '只在夜晚看'], '“不识庐山真面目,只缘身在此山中”启示我们要全面、客观地看问题。'],
    [1, '《暮江吟》中“露似真珠月似弓”写的是什么时间的景色?(  )', '农历九月初三的夜晚', ['正午烈日下', '十五满月夜', '大雪早晨'], '九月初三的弯月像一张弓,草上露珠晶莹像珍珠。'],
    [2, '《雪梅》中“梅须逊雪三分白,雪却输梅一段香”说明了什么道理?(  )', '万事万物各有长处和短处', ['雪比梅花好得多', '梅花没有优点', '冬天不该下雪'], '梅胜在香,雪胜在白,启示我们要看到各自的长处与不足。'],
    [2, '《出塞》中“但使龙城飞将在,不教胡马度阴山”表达了诗人怎样的愿望?(  )', '盼望良将守边、国家安宁', ['想去塞外旅游', '赞美骏马奔跑', '思念江南水乡'], '借赞美飞将军李广,表达保家卫国、期盼和平的愿望。'],
    [3, '《夏日绝句》中“生当作人杰,死亦为鬼雄”表现了李清照怎样的气节?(  )', '豪迈刚烈、精忠报国', ['贪图安逸', '伤春悲秋', '优柔寡断'], '字字铿锵,展现出巾帼不让须眉的英雄气概。'],
    [3, '《别董大》中“莫愁前路无知己,天下谁人不识君”体现了怎样的送别情感?(  )', '豪迈豁达、热情鼓励', ['悲痛欲绝', '埋怨朋友', '冷漠疏离'], '一反送别诗的悲伤,充满对挚友前程的信心与鼓励。'],
    [4, '《鹿柴》中“空山不见人,但闻人语响”采用了什么写法?(  )', '以动衬静', ['夸张讽刺', '排比说理', '借古讽今'], '用隐约的人语声反衬深山的幽静,是以动衬静的名句。'],
    [5, '《凉州词》中“醉卧沙场君莫笑,古来征战几人回”的“沙场”指的是:(  )', '战场', ['海边沙滩', '沙漠绿洲', '操场'], '古诗中“沙场”专指战场。'],
  ],
  famous: [
    [1, '“横看成岭侧成峰”的下一句是:(  )', '远近高低各不同', ['不识庐山真面目', '只缘身在此山中', '雪却输梅一段香'], '苏轼《题西林壁》:横看成岭侧成峰,远近高低各不同。'],
    [1, '“一道残阳铺水中”的下一句是:(  )', '半江瑟瑟半江红', ['可怜九月初三夜', '露似真珠月似弓', '不教胡马度阴山'], '白居易《暮江吟》:一道残阳铺水中,半江瑟瑟半江红。'],
    [2, '“莫愁前路无知己”的下一句是:(  )', '天下谁人不识君', ['千里黄云白日曛', '北风吹雁雪纷纷', '死亦为鬼雄'], '高适《别董大》:莫愁前路无知己,天下谁人不识君。'],
    [2, '“秦时明月汉时关”的下一句是:(  )', '万里长征人未还', ['但使龙城飞将在', '不教胡马度阴山', '古来征战几人回'], '王昌龄《出塞》:秦时明月汉时关,万里长征人未还。'],
    [3, '“葡萄美酒夜光杯”的下一句是:(  )', '欲饮琵琶马上催', ['醉卧沙场君莫笑', '古来征战几人回', '天下谁人不识君'], '王翰《凉州词》:葡萄美酒夜光杯,欲饮琵琶马上催。'],
    [3, '“生当作人杰”的下一句是:(  )', '死亦为鬼雄', ['至今思项羽', '不肯过江东', '只缘身在此山中'], '李清照《夏日绝句》:生当作人杰,死亦为鬼雄。'],
    [4, '“返景入深林”的下一句是:(  )', '复照青苔上', ['空山不见人', '但闻人语响', '半江瑟瑟半江红'], '王维《鹿柴》:返景入深林,复照青苔上。'],
    [5, '“可怜九月初三夜”中的“可怜”在古诗里的意思是:(  )', '可爱、令人喜爱', ['值得同情', '非常悲惨', '很少'], '古诗中“可怜”常指“可爱”。'],
  ],
});

// ==================== 四年级下 (g4b) ====================
addCourse('g4b', {
  dialog: [
    [1, '问朋友“你昨天去了哪里?”,应该说:___', 'Where did you go yesterday?', ['Where do you go yesterday?', 'Where are you yesterday?', 'Where will you go?'], '一般过去时用 did 提问:Where did you go yesterday?'],
    [1, '回答 "What did you do last Sunday?",参观了博物馆应说:___', 'I visited a museum.', ['I visit a museum.', 'I am visiting.', 'I will visit.'], '过去发生的事动词用过去式 visited。'],
    [2, '问“今天是几月几号?”,应该说:___', 'What is the date today?', ['What day is it today?', 'What time is it?', 'How old is today?'], '问日期用 What is the date today?'],
    [2, '想说“儿童节在六月一日”,应该说:___', "Children's Day is on June 1st.", ["Children's Day is in June 1st.", "Children's Day is at June 1st.", "Children's Day is June."], '具体某一天前用介词 on。'],
    [3, '对方问 "Did you have a good time?",玩得很开心应答:___', 'Yes, I did!', ['Yes, I was!', 'Yes, I do!', 'No, I did!'], 'Did you ...? 的肯定回答是 Yes, I did!'],
    [3, '问朋友的生日在几月,应该说:___', 'When is your birthday?', ['Where is your birthday?', 'Who is your birthday?', 'How many birthday?'], '问时间/日期用 When:When is your birthday?'],
    [4, '表达“昨晚我没看电视,我看了书”,应说:___', 'I did not watch TV. I read a book.', ['I do not watched TV.', 'I am not watch TV.', 'I did not watched TV.'], 'did not 后面跟动词原形 watch。'],
    [5, '对方问 "How was your weekend?",很棒应回答:___', 'It was great!', ['It is tomorrow!', 'I am fine.', 'Yes, it was.'], 'How was ...? 用 It was great! 回答。'],
  ],
  read: [
    [1, 'Yesterday was sunny. Leo went to the science museum with his dad.', 'Leo 昨天去了哪里? (___)', 'the science museum', ['the zoo', 'the beach', 'the library'], '短文写着 went to the science museum。'],
    [1, 'Teachers Day is on September 10th. We make cards for our teachers.', '教师节在几月? (___)', 'September', ['October', 'May', 'June'], '短文写着 September 10th(九月十日)。'],
    [2, 'Last Saturday, Mia helped her grandma clean the garden and planted roses.', '上周六 Mia 帮奶奶种了什么? (___)', 'roses', ['trees', 'apples', 'grass'], '短文写着 planted roses(玫瑰)。'],
    [2, 'We took many photos at the Great Wall during the holiday.', '假期他们在长城做了什么? (___)', 'took many photos', ['went fishing', 'played football', 'swam'], '短文写着 took many photos(拍了许多照片)。'],
    [3, 'It rained heavily last night, so we stayed at home and played board games.', '昨晚他们为什么待在家里? (___)', 'Because it rained heavily.', ['Because it was hot.', 'Because they were sick.', 'Because school closed.'], '短文写着 It rained heavily last night。'],
    [3, 'My birthday is in December. It is cold, and sometimes it snows.', '作者的生日在哪个季节? (___)', 'winter', ['summer', 'spring', 'autumn'], '十二月(December)且下雪,是冬天(winter)。'],
    [4, 'Yesterday Kevin lost his key, but a kind classmate found it on the stairs.', '谁帮 Kevin 找到了钥匙? (___)', 'a kind classmate', ['his teacher', 'his sister', 'a policeman'], '短文写着 a kind classmate found it。'],
    [5, 'In 1969, astronauts landed on the moon for the first time in human history.', 'In which year did astronauts land on the moon? (___)', '1969', ['1996', '1959', '1979'], '短文写着 In 1969。'],
  ],
  apprec: [
    [1, '《宿新市徐公店》中“儿童急走追黄蝶”的“走”在古诗里是什么意思?(  )', '奔跑', ['慢慢散步', '离开', '坐下'], '古汉语中“走”指奔跑,“急走”即飞快地跑。'],
    [1, '《墨梅》中“不要人夸好颜色,只留清气满乾坤”表达了诗人怎样的志向?(  )', '淡泊名利、保持高洁品格', ['喜欢画彩色梅花', '想得到别人夸奖', '想卖出高价'], '王冕借墨梅表达不求虚名、高洁自守的志向。'],
    [2, '《芙蓉楼送辛渐》中“一片冰心在玉壶”比喻诗人怎样的品格?(  )', '光明磊落、纯洁无瑕', ['内心冰冷无情', '非常怕冷', '喜欢喝冰茶'], '冰心玉壶比喻内心纯洁清白、光明磊落。'],
    [2, '《四时田园杂兴(其二十五)》写出了初夏江南农村怎样的景象?(  )', '麦黄梅肥、农忙宁静', ['冰天雪地、万物沉睡', '秋叶飘落、大雁南飞', '爆竹迎春、张灯结彩'], '梅子金黄杏子肥,麦花雪白菜花稀,一派初夏田园风光。'],
    [3, '《蜂》中“采得百花成蜜后,为谁辛苦为谁甜”赞美了谁的精神?(  )', '辛勤劳作、无私奉献的劳动者', ['贪吃蜂蜜的小熊', '只看风景的游人', '偷懒的虫子'], '罗隐借蜜蜂赞美辛勤劳动者并寄托深切同情。'],
    [3, '《独坐敬亭山》中“相看两不厌,只有敬亭山”运用了什么修辞?(  )', '拟人', ['夸张', '排比', '反问'], '把敬亭山当成知心朋友彼此对看,是拟人手法。'],
    [4, '《塞下曲》中“欲将轻骑逐,大雪满弓刀”刻画了边关将士怎样的形象?(  )', '不畏严寒、英勇无畏', ['害怕下雪不敢出战', '丢失了武器', '正在庆功宴饮'], '满天大雪落满弓刀仍准备追击敌军,凸显将士英勇。'],
    [5, '《清平乐·村居》中“最喜小儿亡赖”的“亡赖”是什么意思?(  )', '顽皮淘气(含喜爱之意)', ['非常凶恶', '没有力气', '十分懒惰'], '此处“亡赖”同“无赖”,是对小儿子顽皮可爱的爱称。'],
  ],
  famous: [
    [1, '“儿童急走追黄蝶”的下一句是:(  )', '飞入菜花无处寻', ['篱落疏疏一径深', '树头新绿未成阴', '只留清气满乾坤'], '杨万里《宿新市徐公店》:儿童急走追黄蝶,飞入菜花无处寻。'],
    [1, '“洛阳亲友如相问”的下一句是:(  )', '一片冰心在玉壶', ['寒雨连江夜入吴', '平明送客楚山孤', '只有敬亭山'], '王昌龄名句:洛阳亲友如相问,一片冰心在玉壶。'],
    [2, '“不要人夸好颜色”的下一句是:(  )', '只留清气满乾坤', ['我家洗砚池头树', '朵朵花开淡墨痕', '为谁辛苦为谁甜'], '王冕《墨梅》:不要人夸好颜色,只留清气满乾坤。'],
    [2, '“众鸟高飞尽”的下一句是:(  )', '孤云独去闲', ['相看两不厌', '只有敬亭山', '大雪满弓刀'], '李白《独坐敬亭山》:众鸟高飞尽,孤云独去闲。'],
    [3, '“梅子金黄杏子肥”的下一句是:(  )', '麦花雪白菜花稀', ['日长篱落无人过', '惟有蜻蜓蛱蝶飞', '飞入菜花无处寻'], '范成大名句:梅子金黄杏子肥,麦花雪白菜花稀。'],
    [3, '“采得百花成蜜后”的下一句是:(  )', '为谁辛苦为谁甜', ['不论平地与山尖', '无限风光尽被占', '大雪满弓刀'], '罗隐《蜂》:采得百花成蜜后,为谁辛苦为谁甜。'],
    [4, '“月黑雁飞高”的下一句是:(  )', '单于夜遁逃', ['欲将轻骑逐', '大雪满弓刀', '孤云独去闲'], '卢纶《塞下曲》:月黑雁飞高,单于夜遁逃。'],
    [5, '“大儿锄豆溪东,中儿正织鸡笼”出自辛弃疾的哪首词?(  )', '清平乐·村居', ['忆江南', '渔歌子', '水调歌头'], '出自南宋词人辛弃疾《清平乐·村居》。'],
  ],
});

// ==================== 五年级上 (g5) ====================
addCourse('g5', {
  dialog: [
    [1, '想询问对方多久锻炼一次,应该说:___', 'How often do you exercise?', ['How long do you exercise?', 'How much is exercise?', 'Where do you exercise?'], '问频率用 How often ...?'],
    [1, '在街头向路人礼貌问去地铁站的路,应该先说:___', 'Excuse me, how can I get to the subway station?', ['Hey, where is subway!', 'Sorry, I am subway.', 'Thank you, subway!'], '礼貌问路开头用 Excuse me, how can I get to ...?'],
    [2, '给别人指路说“直走然后在第一个路口左转”,应说:___', 'Go straight and turn left at the first crossing.', ['Go back and jump.', 'Turn red at the book.', 'Sit down and wait.'], '直走 go straight,左转 turn left。'],
    [2, '对方问 "What is your hobby?",喜欢集邮应答:___', 'My hobby is collecting stamps.', ['My hobby is Monday.', 'I am a stamp.', 'I went to a shop.'], '表达爱好用 My hobby is + 动词-ing。'],
    [3, '想建议同学少玩手机、多护眼,可以说:___', 'You should take a break and protect your eyes.', ['You must watch more TV.', 'You can never sleep.', 'You should lose your glasses.'], '提建议用 You should ...'],
    [3, '对方问 "Have you ever been to Beijing?",去过应答:___', 'Yes, I have.', ['Yes, I am.', 'Yes, I do.', 'No, I did.'], 'Have you ...? 的肯定回答是 Yes, I have.'],
    [4, '想礼貌地请教老师一道难题,可以说:___', 'Could you please explain this question to me?', ['Tell me the answer now!', 'Do you like books?', 'Where is the question?'], 'Could you please ...? 是最委婉礼貌的请求句式。'],
    [5, '想表达“虽然下雨了,但我们依然玩得很开心”,应说:___', 'Although it rained, we still had fun.', ['Because it rained, we slept.', 'If it rains, we cry.', 'Unless it rained, we ran.'], 'Although 引导让步状语从句,表示“虽然……但是……”。'],
  ],
  read: [
    [1, 'Shanghai is famous for the Bund and Yu Garden. Millions of visitors come every year.', '短文提到了上海哪两个著名景点? (___)', 'the Bund and Yu Garden', ['West Lake and Mount Tai', 'Big Ben and Tower Bridge', 'the Great Wall'], '短文写着 the Bund(外滩) and Yu Garden(豫园)。'],
    [1, 'Reading books for thirty minutes a day helps you learn new words and think clearly.', '每天阅读三十分钟有什么好处? (___)', 'learn new words and think clearly', ['run faster', 'cook dinner', 'play video games'], '短文写着 helps you learn new words and think clearly。'],
    [2, 'Solar energy comes from the sun. It is clean and never runs out.', '太阳能的特点是什么? (___)', 'clean and never runs out', ['dirty and heavy', 'noisy and cold', 'expensive and dark'], '短文写着 It is clean and never runs out(清洁且取之不尽)。'],
    [2, 'Dolphins are clever sea animals. They communicate with each other using clicks and whistles.', '海豚如何互相交流? (___)', 'using clicks and whistles', ['writing letters', 'flying in the sky', 'changing colors'], '短文写着 using clicks and whistles。'],
    [3, 'Paper was invented in ancient China. It made recording knowledge much easier.', '造纸术的发明带来了什么改变? (___)', 'made recording knowledge much easier', ['stopped people reading', 'made books heavier', 'built tall bridges'], '短文写着 made recording knowledge much easier。'],
    [3, 'When you meet a new word while reading, try to guess its meaning from the sentence first.', '阅读遇到生词时建议先怎么做? (___)', 'guess its meaning from the sentence', ['close the book', 'skip the whole chapter', 'memorize the dictionary'], '短文建议先结合语境猜测词义。'],
    [4, 'Trees absorb carbon dioxide and release oxygen. Planting trees protects our planet.', '树木会释放什么气体? (___)', 'oxygen', ['smoke', 'plastic', 'salt'], '短文写着 release oxygen(氧气)。'],
    [5, 'Marie Curie was a great scientist who won two Nobel Prizes in physics and chemistry.', '居里夫人获得了哪两个领域的诺贝尔奖? (___)', 'physics and chemistry', ['music and art', 'math and history', 'medicine and peace'], '短文写着 in physics and chemistry(物理和化学)。'],
  ],
  apprec: [
    [1, '《示儿》中陆游临终前最牵挂的事情是什么?(  )', '祖国早日统一', ['家里丰收', '自己成名', '去游山玩水'], '“但悲不见九州同”表达了陆游至死不忘祖国统一的赤子之心。'],
    [1, '《己亥杂诗》中“我劝天公重抖擞,不拘一格降人才”表达了诗人怎样的期盼?(  )', '期盼打破陈规、涌现大批人才报国', ['期盼天降大雨', '期盼四季如春', '期盼隐居深山'], '龚自珍呼唤社会变革,不拘一格选拔人才。'],
    [2, '《枫桥夜泊》中“月落乌啼霜满天”烘托了诗人当时怎样的心境?(  )', '孤寂愁闷', ['欢呼雀跃', '悠然得意', '豪情万丈'], '落月、乌啼、满天秋霜、江枫渔火共同烘托出羁旅孤愁。'],
    [2, '《山居秋暝》中“明月松间照,清泉石上流”展现了怎样的意境?(  )', '清幽宁静、诗中有画', ['喧闹拥挤', '荒凉破败', '酷热难耐'], '王维以明月松林、清泉流石绘出宁静清雅的秋山图。'],
    [3, '《题临安邸》中“暖风熏得游人醉,直把杭州作汴州”表达了诗人怎样的情绪?(  )', '对权贵沉迷享乐、忘却国耻的愤慨', ['赞美杭州天气暖和', '称赞酒味醇香', '思念童年趣事'], '林升讽刺南宋统治者偏安一隅、醉生梦死。'],
    [3, '《观书有感(其一)》中“问渠那得清如许?为有源头活水来”启示我们:(  )', '要不断学习新知识,思想才能永葆活力', ['池塘要经常换水', '看书要在池塘边', '天光云影很美'], '朱熹以方塘活水比喻不断读书汲取新知的重要性。'],
    [4, '《蝉》中“居高声自远,非是藉秋风”赞美了怎样的品格?(  )', '品格高洁者自然美名远扬,无需攀附权势', ['蝉的声音比风大', '秋天风很凉爽', '站得高就能飞得远'], '虞世南借蝉自喻,品行高洁自能声名远播。'],
    [5, '《长相思》中“风一更,雪一更,聒碎乡心梦不成”抒发了词人怎样的感情?(  )', '身处风雪军旅中深切的思乡之情', ['喜爱赏雪听风', '想念夏天的荷花', '庆祝凯旋归来'], '纳兰性德写塞外风雪交加、思乡难眠的深情。'],
  ],
  famous: [
    [1, '“王师北定中原日”的下一句是:(  )', '家祭无忘告乃翁', ['死去元知万事空', '但悲不见九州同', '九州生气恃风雷'], '陆游《示儿》:王师北定中原日,家祭无忘告乃翁。'],
    [1, '“明月松间照”的下一句是:(  )', '清泉石上流', ['空山新雨后', '天气晚来秋', '姑苏城外寒山寺'], '王维《山居秋暝》:明月松间照,清泉石上流。'],
    [2, '“姑苏城外寒山寺”的下一句是:(  )', '夜半钟声到客船', ['月落乌啼霜满天', '江枫渔火对愁眠', '直把杭州作汴州'], '张继《枫桥夜泊》:姑苏城外寒山寺,夜半钟声到客船。'],
    [2, '“问渠那得清如许”的下一句是:(  )', '为有源头活水来', ['半亩方塘一鉴开', '天光云影共徘徊', '不拘一格降人才'], '朱熹《观书有感》:问渠那得清如许,为有源头活水来。'],
    [3, '“山外青山楼外楼”的下一句是:(  )', '西湖歌舞几时休', ['暖风熏得游人醉', '直把杭州作汴州', '万马齐暗究可哀'], '林升《题临安邸》:山外青山楼外楼,西湖歌舞几时休。'],
    [3, '“我劝天公重抖擞”的下一句是:(  )', '不拘一格降人才', ['九州生气恃风雷', '万马齐喑究可哀', '非是藉秋风'], '龚自珍《己亥杂诗》:我劝天公重抖擞,不拘一格降人才。'],
    [4, '“居高声自远”的下一句是:(  )', '非是藉秋风', ['垂緌饮清露', '流响出疏桐', '清泉石上流'], '虞世南《蝉》:居高声自远,非是藉秋风。'],
    [5, '“竹喧归浣女”的下一句是:(  )', '莲动下渔舟', ['明月松间照', '清泉石上流', '夜半钟声到客船'], '王维《山居秋暝》:竹喧归浣女,莲动下渔舟。'],
  ],
});

// ==================== 五年级下 (g5b) ====================
addCourse('g5b', {
  dialog: [
    [1, '看医生时,医生问 "What is wrong with you?",发烧应答:___', 'I have a fever.', ['I have a kite.', 'I am happy.', 'It is sunny.'], '发烧说 I have a fever.'],
    [1, '安慰生病的同学多喝温水休息,可以说:___', 'Drink more warm water and have a good rest.', ['Run ten kilometers!', 'Eat more ice cream!', 'Stay up late!'], '关心病人常用 have a good rest(好好休息)。'],
    [2, '谈论暑假计划,问“你下周打算做什么?”,应说:___', 'What are you going to do next week?', ['What did you do next week?', 'What are you doing yesterday?', 'Where were you?'], '一般将来时用 be going to 提问。'],
    [2, '表达“明天将会是晴天”,应该说:___', 'It will be sunny tomorrow.', ['It was sunny tomorrow.', 'It is sunny yesterday.', 'It will sunny.'], 'will 后面接动词原形 be:It will be sunny tomorrow.'],
    [3, '想表达“如果你每天坚持阅读,英语就会越来越好”,应说:___', 'If you read every day, your English will get better.', ['If you read, you were sad.', 'Because you read, stop now.', 'Read every day yesterday.'], 'if 条件句遵循“主将从现”原则。'],
    [3, '对方问 "Shall we go to the planetarium this Sunday?",赞同应答:___', 'That sounds great!', ['No, I did not.', 'It was yesterday.', 'I am a planet.'], '赞同提议常说 That sounds great!(听起来太棒了!)'],
    [4, '想祝愿即将参加比赛的好友取得好成绩,可以说:___', 'Good luck! Believe in yourself!', ['Bad luck!', 'You are late!', 'Never mind!'], '祝好运说 Good luck!'],
    [5, '想问“我们怎么才能保护地球环境?”,应该说:___', 'How can we protect the Earth?', ['How many Earths?', 'When is the Earth?', 'Who is the Earth?'], 'protect 表示“保护”:How can we protect the Earth?'],
  ],
  read: [
    [1, 'Next month our class will visit the Shanghai Astronomy Museum to learn about galaxies.', '下个月班级打算去哪里参观? (___)', 'Shanghai Astronomy Museum', ['a swimming pool', 'a supermarket', 'a cinema'], '短文写着 Shanghai Astronomy Museum(上海天文馆)。'],
    [1, 'Getting nine hours of sleep every night helps primary students grow strong and focus in class.', '小学生每晚建议睡几个小时? (___)', 'nine hours', ['five hours', 'four hours', 'two hours'], '短文写着 nine hours of sleep。'],
    [2, 'Robots in the future will help doctors do careful operations and help families with housework.', '未来机器人能帮医生做什么? (___)', 'do careful operations', ['eat medicine', 'catch colds', 'sleep in beds'], '短文写着 help doctors do careful operations。'],
    [2, 'Recycling plastic bottles and paper saves energy and keeps oceans clean.', '回收塑料瓶和纸张有什么好处? (___)', 'saves energy and keeps oceans clean', ['makes more trash', 'wastes water', 'cuts down trees'], '短文写着 saves energy and keeps oceans clean。'],
    [3, 'If you have a toothache, you should brush teeth twice a day and see a dentist.', '牙痛时应该去看什么医生? (___)', 'a dentist', ['a pilot', 'a chef', 'a singer'], '牙医英文是 dentist。'],
    [3, 'During the summer camp, students will build small solar cars and test them on a track.', '夏令营里学生们将制作什么? (___)', 'small solar cars', ['paper planes', 'snowmen', 'ice sculptures'], '短文写着 build small solar cars(太阳能小车)。'],
    [4, 'Exercise makes your heart stronger and puts you in a better mood after studying.', '运动除了让心脏更强壮,还有什么好处? (___)', 'puts you in a better mood', ['makes you sleepy', 'causes fever', 'hurts your eyes'], '短文写着 puts you in a better mood(心情更好)。'],
    [5, 'Learning from mistakes is the secret of every great inventor. Never give up when a test feels hard.', '这段话最想传达的核心观点是? (___)', 'Learn from mistakes and never give up.', ['Give up when things are hard.', 'Never make any mistakes.', 'Stop taking tests.'], '核心观点是从错误中学习、永不放弃。'],
  ],
  apprec: [
    [1, '《游子吟》中“谁言寸草心,报得三春晖”歌颂的是什么情感?(  )', '伟大无私的母爱', ['边塞豪情', '田园乐趣', '朋友重逢'], '孟郊以春晖比喻母爱,以寸草比喻儿女之心,颂扬母爱。'],
    [1, '《稚子弄冰》中“敲成玉磬穿林响,忽作玻璃碎地声”表现了孩子怎样的情趣?(  )', '天真烂漫的冬日童趣', ['害怕寒冷哭泣', '打碎家里的碗', '认真读书写字'], '孩子把冰块当乐器敲打,冰碎声脆,充满童真乐趣。'],
    [2, '《从军行》中“黄沙百战穿金甲,不破楼兰终不还”展现了将士怎样的决心?(  )', '誓死保家卫国、不获全胜决不收兵', ['想早点回家休息', '嫌铠甲太重', '害怕沙漠风暴'], '身经百战铠甲磨穿,依然立誓击破敌寇才归来。'],
    [2, '《闻官军收河南河北》是杜甫平生第一首快诗,表达了他怎样的心情?(  )', '听闻收复失地后欣喜若狂', ['哀叹战乱不止', '送别好友伤感', '留恋异乡风光'], '“漫卷诗书喜欲狂”“青春作伴好还乡”写尽狂喜之情。'],
    [3, '《秋夜将晓出篱门迎凉有感》中“遗民泪尽胡尘里,南望王师又一年”表达了陆游:(  )', '对中原百姓的深切同情与收复失地的渴望', ['赞美秋天夜风凉爽', '欣赏黄河壮阔', '记录农田丰收'], '心系沦陷区百姓,满怀悲愤与爱国赤诚。'],
    [3, '《村晚》中“牧童归去横牛背,短笛无腔信口吹”刻画了牧童怎样的形象?(  )', '悠闲自在、无忧无虑', ['紧张焦急', '严守规矩', '孤独忧愁'], '横坐牛背、随口吹着无曲调的短笛,极其悠然自在。'],
    [4, '《四时田园杂兴(其三十一)》中“童孙未解供耕织,也傍桑阴学种瓜”写出了农村孩子:(  )', '热爱劳动、天真可爱', ['只顾玩耍不听话', '不喜欢种瓜', '害怕太阳晒'], '虽然还不会耕田织布,却在桑树荫下有模有样地学种瓜。'],
    [5, '《从军行》中“青海长云暗雪山,孤城遥望玉门关”描绘了怎样的边塞氛围?(  )', '辽阔苍凉、雄浑悲壮', ['温婉秀丽', '花团锦簇', '市井繁华'], '长云、雪山、孤城、玉门关构成雄浑苍凉的边塞画卷。'],
  ],
  famous: [
    [1, '“慈母手中线”的下一句是:(  )', '游子身上衣', ['临行密密缝', '意恐迟迟归', '报得三春晖'], '孟郊《游子吟》:慈母手中线,游子身上衣。'],
    [1, '“黄沙百战穿金甲”的下一句是:(  )', '不破楼兰终不还', ['青海长云暗雪山', '孤城遥望玉门关', '南望王师又一年'], '王昌龄《从军行》:黄沙百战穿金甲,不破楼兰终不还。'],
    [2, '“昼出耘田夜绩麻”的下一句是:(  )', '村庄儿女各当家', ['童孙未解供耕织', '也傍桑阴学种瓜', '短笛无腔信口吹'], '范成大名句:昼出耘田夜绩麻,村庄儿女各当家。'],
    [2, '“草满池塘水满陂”的下一句是:(  )', '山衔落日浸寒漪', ['牧童归去横牛背', '短笛无腔信口吹', '忽作玻璃碎地声'], '雷震《村晚》:草满池塘水满陂,山衔落日浸寒漪。'],
    [3, '“三万里河东入海”的下一句是:(  )', '五千仞岳上摩天', ['遗民泪尽胡尘里', '南望王师又一年', '不破楼兰终不还'], '陆游名句:三万里河东入海,五千仞岳上摩天。'],
    [3, '“白日放歌须纵酒”的下一句是:(  )', '青春作伴好还乡', ['即从巴峡穿巫峡', '便下襄阳向洛阳', '游子身上衣'], '杜甫《闻官军收河南河北》:白日放歌须纵酒,青春作伴好还乡。'],
    [4, '“稚子金盆脱晓冰”的下一句是:(  )', '彩丝穿取当银钲', ['敲成玉磬穿林响', '忽作玻璃碎地声', '也傍桑阴学种瓜'], '杨万里《稚子弄冰》:稚子金盆脱晓冰,彩丝穿取当银钲。'],
    [5, '“谁言寸草心”的下一句是:(  )', '报得三春晖', ['临行密密缝', '意恐迟迟归', '游子身上衣'], '孟郊《游子吟》:谁言寸草心,报得三春晖。'],
  ],
});
