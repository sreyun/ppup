// 五年级(上)内容:知识点、手写题目、章节编排。数学题由 mathgen.js 按参数生成。
// 教材对齐以学校实际使用版本为准,本文件内容需教研逐题复核后再正式上线。
import { q, poemQ, polyQ, enQ } from './helpers.js';

export const KNOWLEDGE_POINTS = [
  { id: 'g5.math.decmul', subject: 'math', name: '小数乘法' },
  { id: 'g5.math.decdiv', subject: 'math', name: '小数除法' },
  { id: 'g5.math.equation', subject: 'math', name: '简易方程' },
  { id: 'g5.chn.poly', subject: 'chn', name: '多音字' },
  { id: 'g5.chn.idiom', subject: 'chn', name: '成语' },
  { id: 'g5.eng.vocab', subject: 'eng', name: '英语词汇' },
  { id: 'g5.eng.grammar', subject: 'eng', name: '英语语法' },
  { id: 'g5.poem', subject: 'poem', name: '古诗词' },
];

const PY = 'g5.chn.poly';
const ID = 'g5.chn.idiom';
const EV = 'g5.eng.vocab';
const EG = 'g5.eng.grammar';
const PO = 'g5.poem';

export const QUESTIONS = [
  // 多音字
  polyQ('g5y01', PY, 1, '长', '长大', 'zhǎng', ['cháng', 'zhāng', 'chàng'], '“长大”是生长、变大的意思,不是长短的“长”。'),
  polyQ('g5y02', PY, 2, '重', '重新', 'chóng', ['zhòng', 'zhǒng', 'chǒng'], '“重新”是再一次的意思,不是轻重的“重”。'),
  polyQ('g5y03', PY, 2, '好', '爱好', 'hào', ['hǎo', 'háo', 'hāo'], '“爱好”是喜欢的意思,和“好学”的“好”读音一样。'),
  polyQ('g5y04', PY, 2, '背', '背书包', 'bēi', ['bèi', 'běi', 'péi'], '把东西放在背上驮着,读第一声。'),
  polyQ('g5y05', PY, 3, '传', '传记', 'zhuàn', ['chuán', 'zhuǎn', 'chuǎn'], '“传记”是记录人物生平的文章,这时读 zhuàn。'),
  polyQ('g5y06', PY, 3, '处', '处理', 'chǔ', ['chù', 'cǔ', 'chū'], '表示办理、安排的意思时,读第三声。'),
  polyQ('g5y07', PY, 3, '血', '血液', 'xuè', ['xiě', 'xuě', 'xiè'], '“血液”是书面语,读 xuè;口语里的“流血了”常读 xiě。'),
  polyQ('g5y08', PY, 1, '教', '教书', 'jiāo', ['jiào', 'jiǎo', 'qiāo'], '“教书”是动作,读第一声;“教室”“教育”才读第四声。'),

  // 成语
  q('g5i01', ID, 1, '“守株待兔”比喻什么?', ['不主动努力,想靠运气得到好处', '做事很有耐心', '保护小动物', '等待朋友到来'], 0, ['想想故事:农夫捡到一只撞死在树桩上的兔子以后,做了什么?', '农夫天天守在树桩旁,不再种地。', '比喻不主动努力,心存侥幸,想不劳而获。']),
  q('g5i02', ID, 1, '“画蛇添足”告诉我们什么?', ['做多余的事,反而把事情弄糟', '画画要画得完整', '蛇本来就有脚', '做事要越快越好'], 0, ['蛇有没有脚?给蛇画上脚以后结果怎样?', '画脚的人本来最先画完,却因为画了脚输了。', '比喻做多余的事,反而不恰当。']),
  q('g5i03', ID, 2, '“亡羊补牢”的意思是?', ['出了问题及时补救,还不算晚', '羊丢了就找不回来了', '养羊要修好羊圈', '做事要提前准备'], 0, ['“亡”是丢失,“牢”是羊圈。', '羊丢了以后修好羊圈,剩下的羊就不会再丢。', '比喻出了问题以后想办法补救,还不算晚。'], { mis: { 3: '提前准备更接近“未雨绸缪”' } }),
  q('g5i04', ID, 2, '成语填空:一(  )不苟', ['丝', '心', '直', '点'], 0, ['这个成语形容做事认真,一点儿也不马虎。', '这个字表示极少、极细的东西,和“蚕”有关。', '一丝不苟。']),
  q('g5i05', ID, 2, '哪个成语形容心里非常着急?', ['心急如焚', '心平气和', '心花怒放', '心旷神怡'], 0, ['找一个表示“着急”的成语。', '“焚”是燃烧,心里急得像火烧。', '心急如焚。'], { mis: { 2: '“心花怒放”形容非常高兴', 3: '“心旷神怡”形容心情舒畅' } }),
  q('g5i06', ID, 3, '“刻舟求剑”讽刺的是什么样的人?', ['拘泥固执、不懂变通的人', '做事细心的人', '爱护宝剑的人', '会划船的人'], 0, ['船在走,剑掉进水里以后还在原来的地方吗?', '船已经走远了,按船上的记号去找,找不到剑。', '讽刺不懂得事物在变化、拘泥固执的人。']),
  q('g5i07', ID, 3, '下面哪个成语有错别字?', ['再接再励', '全神贯注', '迫不及待', '津津有味'], 0, ['一个一个字仔细看。', '“再接再厉”的“厉”原指磨快,不是鼓励的“励”。', '“再接再励”写错了,应为“再接再厉”。']),
  q('g5i08', ID, 3, '“破釜沉舟”出自哪位历史人物的故事?', ['项羽', '刘邦', '韩信', '曹操'], 0, ['这个故事发生在秦朝末年的巨鹿之战。', '这位将领是“西楚霸王”。', '项羽渡河后砸锅沉船,表示决一死战。']),

  // 英语词汇
  enQ('g5v01', EV, 1, 'My birthday is in ___.(十月)', ['October', 'August', 'December', 'September'], 0, ['十月是一年中的第十个月。', 'August 八月,September 九月,December 十二月。', '十月是 October。'], 'October'),
  enQ('g5v02', EV, 1, '“doctor”是什么职业?', ['医生', '厨师', '司机', '飞行员'], 0, ['这个人在医院工作。', 'cook 厨师,driver 司机,pilot 飞行员。', 'doctor 是医生。'], 'doctor'),
  enQ('g5v03', EV, 2, 'I want to be a ___. I want to help sick people.', ['doctor', 'cook', 'driver', 'pilot'], 0, ['sick people 是生病的人。', '谁的工作是帮助生病的人?', 'doctor,医生。'], 'I want to help sick people'),
  enQ('g5v04', EV, 2, '哪个单词和另外三个不是一类?', ['chair', 'apple', 'banana', 'pear'], 0, ['先说说每个单词的意思。', 'apple、banana、pear 都是水果。', 'chair 是椅子,不是水果。'], 'chair, apple, banana, pear'),
  enQ('g5v05', EV, 2, '“post office”是什么地方?', ['邮局', '医院', '图书馆', '超市'], 0, ['寄信、寄包裹要去这里。', 'post 有邮寄的意思。', 'post office 是邮局。'], 'post office'),
  enQ('g5v06', EV, 3, '“hobby”是什么意思?', ['爱好', '假期', '家庭作业', '生日'], 0, ['What is your hobby? My hobby is reading.', '回答里说的是喜欢做的事。', 'hobby 是爱好。'], 'hobby'),

  // 英语语法
  enQ('g5g01', EG, 1, 'Kitty ___ reading.', ['likes', 'like', 'liking', 'to like'], 0, ['Kitty 是一个人(第三人称单数)。', '一般现在时,第三人称单数的动词要加 s。', 'Kitty likes reading.'], 'Kitty likes reading'),
  enQ('g5g02', EG, 2, 'There ___ some milk in the glass.', ['is', 'are', 'am', 'be'], 0, ['milk 是可数的还是不可数的?', '不可数名词前面用 There is。', 'There is some milk in the glass.'], 'There is some milk in the glass'),
  enQ('g5g03', EG, 2, 'Yesterday I ___ to the park.', ['went', 'go', 'goes', 'going'], 0, ['Yesterday(昨天)说明是过去发生的事。', '过去的事用过去式,go 的过去式比较特殊。', 'go 的过去式是 went。'], 'Yesterday I went to the park'),
  enQ('g5g04', EG, 2, 'Ben is ___ than Tom.', ['taller', 'tall', 'tallest', 'more tall'], 0, ['句子里有 than,是在比较两个人。', '两者比较用比较级:tall 加 er。', 'Ben is taller than Tom.'], 'Ben is taller than Tom'),
  enQ('g5g05', EG, 3, 'What ___ you do yesterday?', ['did', 'do', 'does', 'are'], 0, ['yesterday 说明问的是过去的事。', '过去时的问句用 did 帮忙。', 'What did you do yesterday?'], 'What did you do yesterday'),
  enQ('g5g06', EG, 3, 'Ben is good at ___.', ['swimming', 'swim', 'swims', 'swam'], 0, ['be good at 后面要接名词或动词 ing 形式。', 'swim 变 ing 形式要双写 m。', 'Ben is good at swimming.'], 'Ben is good at swimming'),
  enQ('g5g07', EG, 3, '___ are you going? To the library.', ['Where', 'What', 'When', 'Who'], 0, ['回答是 To the library(去图书馆),说的是地点。', '问地点用哪个疑问词?', 'Where are you going?'], 'Where are you going'),

  // 古诗词
  poemQ('g5p01', PO, 1, '示儿', '宋·陆游', '死去元知万事空', '但悲不见九州同', ['家祭无忘告乃翁', '直把杭州作汴州', '万马齐喑究可哀'], '诗人临终时最遗憾的是什么?'),
  poemQ('g5p02', PO, 2, '示儿', '宋·陆游', '王师北定中原日', '家祭无忘告乃翁', ['但悲不见九州同', '西湖歌舞几时休', '不拘一格降人才'], '诗人嘱咐儿子:收复中原那天,祭祀时要告诉谁?'),
  poemQ('g5p03', PO, 2, '题临安邸', '宋·林升', '山外青山楼外楼', '西湖歌舞几时休', ['直把杭州作汴州', '夜半钟声到客船', '清泉石上流'], '诗人问:西湖边的什么时候才能停下来?'),
  poemQ('g5p04', PO, 3, '题临安邸', '宋·林升', '暖风熏得游人醉', '直把杭州作汴州', ['西湖歌舞几时休', '江枫渔火对愁眠', '家祭无忘告乃翁'], '游人醉了,竟把杭州当成了哪里?'),
  poemQ('g5p05', PO, 3, '己亥杂诗', '清·龚自珍', '九州生气恃风雷', '万马齐喑究可哀', ['不拘一格降人才', '但悲不见九州同', '清泉石上流'], '下一句写当时死气沉沉、没人敢说话的局面。'),
  poemQ('g5p06', PO, 2, '己亥杂诗', '清·龚自珍', '我劝天公重抖擞', '不拘一格降人才', ['万马齐喑究可哀', '更上一层楼', '夜半钟声到客船'], '诗人希望老天爷降下什么样的人?'),
  poemQ('g5p07', PO, 1, '枫桥夜泊', '唐·张继', '月落乌啼霜满天', '江枫渔火对愁眠', ['夜半钟声到客船', '清泉石上流', '西湖歌舞几时休'], '江边有枫树和渔船上的灯火。'),
  poemQ('g5p08', PO, 1, '枫桥夜泊', '唐·张继', '姑苏城外寒山寺', '夜半钟声到客船', ['江枫渔火对愁眠', '家祭无忘告乃翁', '直把杭州作汴州'], '半夜,寒山寺的什么声音传到了船上?'),
  poemQ('g5p09', PO, 2, '山居秋暝', '唐·王维', '明月松间照', '清泉石上流', ['夜半钟声到客船', '更上一层楼', '万马齐喑究可哀'], '上一句写月光,下一句写山间的泉水。'),
  q('g5p10', PO, 2, '《长相思》“山一程,水一程”的作者是?', ['纳兰性德', '陆游', '王维', '张继'], 0, ['这是一首词,作者是清代的词人。', '他的名字里有“性德”两个字。', '作者是清代词人纳兰性德。']),
];

export const REGIONS = [
  {
    id: 'math',
    name: '数塔城',
    subject: '数学',
    color: '#3f7dd8',
    chapter: '第一章 小数点迷宫',
    stages: [
      { id: 'g5-math-1', name: '乘法回廊', kps: ['g5.math.decmul'], monsters: ['小数点精', '错位鬼', '小数点精'] },
      { id: 'g5-math-2', name: '除法暗道', kps: ['g5.math.decdiv'], monsters: ['试商怪', '错位鬼', '余数虫'] },
      { id: 'g5-math-3', name: '方程天平', kps: ['g5.math.equation'], monsters: ['天平怪', '未知数幽灵', '天平怪'] },
      { id: 'g5-math-boss', name: 'Boss:迷宫之主', kps: ['g5.math.decmul', 'g5.math.decdiv', 'g5.math.equation'], boss: '迷宫之主·点不清' },
    ],
  },
  {
    id: 'chn',
    name: '墨香林',
    subject: '语文',
    color: '#2f9e6e',
    chapter: '第一章 成语迷雾',
    stages: [
      { id: 'g5-chn-1', name: '多音字竹林', kps: ['g5.chn.poly'], monsters: ['读音变色龙', '声调捣蛋鬼', '读音变色龙'] },
      { id: 'g5-chn-2', name: '成语石阶', kps: ['g5.chn.idiom'], monsters: ['成语错字精', '典故迷糊怪', '成语错字精'] },
      { id: 'g5-chn-3', name: '书香古道', kps: ['g5.chn.poly', 'g5.chn.idiom'], monsters: ['读音变色龙', '典故迷糊怪', '病句藤'] },
      { id: 'g5-chn-boss', name: 'Boss:迷雾书灵', kps: ['g5.chn.poly', 'g5.chn.idiom'], boss: '迷雾书灵·忘词词' },
    ],
  },
  {
    id: 'eng',
    name: '彩虹港',
    subject: '英语',
    color: '#d9822b',
    chapter: '第一章 语法暗礁',
    stages: [
      { id: 'g5-eng-1', name: '词汇集市', kps: ['g5.eng.vocab'], monsters: ['拼写海盗', '词义水母', '拼写海盗'] },
      { id: 'g5-eng-2', name: '语法暗礁', kps: ['g5.eng.grammar'], monsters: ['时态螃蟹', '单复数章鱼', '时态螃蟹'] },
      { id: 'g5-eng-3', name: '远洋航线', kps: ['g5.eng.vocab', 'g5.eng.grammar'], monsters: ['词义水母', '时态螃蟹', '拼写海盗'] },
      { id: 'g5-eng-boss', name: 'Boss:暗礁海妖', kps: ['g5.eng.vocab', 'g5.eng.grammar'], boss: '暗礁海妖·乱时态' },
    ],
  },
  {
    id: 'poem',
    name: '诗仙阁',
    subject: '古诗词',
    color: '#8a5cc7',
    chapter: '第一章 家国诗卷',
    stages: [
      { id: 'g5-poem-1', name: '示儿书房', kps: ['g5.poem'], monsters: ['缺句卷轴', '诗人残影', '缺句卷轴'] },
      { id: 'g5-poem-2', name: '枫桥夜泊', kps: ['g5.poem'], monsters: ['墨点小妖', '缺句卷轴', '诗人残影'] },
      { id: 'g5-poem-boss', name: 'Boss:无字诗卷', kps: ['g5.poem'], boss: '无字诗卷·空白白' },
    ],
  },
];
