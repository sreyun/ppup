// 综合探究·多选题题库(每册 2 题,难度 4-5)
// 多选题要求孩子把“所有正确选项”都找齐,少选、多选、错选都算错,用来承载跨知识点比较与综合判断。
// 数据格式:type: 'multi',options 为选项文本,answers 为正确选项下标(至少 2 个且不是全选)。
function multiQ(id, kp, difficulty, stem, options, answers, hints, extra = {}) {
  const ans = [...answers].sort((a, b) => a - b);
  return { id, kp, difficulty, type: 'multi', stem, options, answers: ans, hints, mis: {}, ext: true, ...extra };
}

const M1 = [
  multiQ('g1mx01', 'g1.chn.words', 4, '下面哪些词语搭配是正确的?选出所有正确的。', ['一只小鸟', '一头大象', '一朵白云', '一匹小猫'], [0, 1, 2], [
    '读一读每组量词和名词,想想生活中我们是不是这样说的。',
    '我们说“一只小鸟”“一头大象”“一朵白云”;小猫要说“一只小猫”,“匹”一般用来搭配马。',
    '所以选“一只小鸟”“一头大象”“一朵白云”。',
  ]),
  multiQ('g1mx02', 'g1.poem.classic', 4, '下面哪些诗句出自李白的《静夜思》?选出所有正确的。', ['床前明月光', '疑是地上霜', '举头望明月', '春眠不觉晓'], [0, 1, 2], [
    '先在心里轻轻背一遍《静夜思》的四句诗。',
    '《静夜思》是“床前明月光,疑是地上霜。举头望明月,低头思故乡。”;“春眠不觉晓”出自《春晓》。',
    '所以选“床前明月光”“疑是地上霜”“举头望明月”。',
  ]),
  multiQ('g1mx03', 'g1.eng.colors', 4, 'Pick all the colour words below. Choose all the correct answers.', ['yellow', 'purple', 'pencil', 'orange'], [0, 1, 3], [
    '回想每个英文单词表示的意思,挑出表示颜色的词。',
    'yellow 是黄色,purple 是紫色,orange 是橙色;pencil 是铅笔,不是颜色。',
    '所以选 yellow、purple、orange。',
  ], { lang: 'en', speak: 'Which words are colours? yellow, purple, orange.' }),
  multiQ('g1mx04', 'g1.chn.stroke', 5, '下面哪些汉字是按照“先外后内再封口”的笔顺写的?选出所有正确的。', ['回', '国', '园', '小'], [0, 1, 2], [
    '全包围结构的字(大口框“囗”把里面包起来)要遵循“先外后内再封口”。',
    '“回”“国”“园”都是全包围结构,最后写底横封口;“小”是先中间后两边。',
    '所以选“回”“国”“园”。',
  ]),
];

const M1B = [
  multiQ('g1bmx01', 'g1b.chn.radical', 4, '下面哪些字带有“氵”(三点水),大多和水有关?选出所有正确的。', ['江', '河', '湖', '山'], [0, 1, 2], [
    '仔细看每个字的左边偏旁,三点水“氵”常常和水有关。',
    '“江”“河”“湖”左边都有三点水;“山”是独体字,没有三点水。',
    '所以选“江”“河”“湖”。',
  ]),
  multiQ('g1bmx02', 'g1b.chn.words', 4, '下面哪些是一组反义词?选出所有正确的。', ['大——小', '上——下', '早——晚', '花——草'], [0, 1, 2], [
    '反义词是意思相反的两个词,先一组一组读一读。',
    '“大”和“小”相反,“上”和“下”相反,“早”和“晚”相反;“花”和“草”都是植物,不是反义词。',
    '所以选“大——小”“上——下”“早——晚”。',
  ]),
  multiQ('g1bmx03', 'g1b.eng.animals', 4, 'Which words are animals? Choose all the correct answers.', ['duck', 'frog', 'desk', 'tiger'], [0, 1, 3], [
    '读出每个单词,想一想哪些是动物。',
    'duck(鸭子)、frog(青蛙)、tiger(老虎)都是动物;desk 是书桌。',
    '所以选 duck、frog、tiger。',
  ], { lang: 'en', speak: 'Which words are animals? duck, frog, tiger.' }),
  multiQ('g1bmx04', 'g1b.poem.classic', 5, '下面哪些古诗描写了夏天的荷花或池塘?选出所有正确的。', ['《池上》', '《小池》', '《江雪》', '《江南》'], [0, 1, 3], [
    '回想每首诗里的景物:有没有莲叶、白莲、小荷或池塘。',
    '《池上》写“偷采白莲回”,《小池》写“小荷才露尖尖角”,《江南》写“江南可采莲”;《江雪》写的是冬天下雪。',
    '所以选《池上》《小池》《江南》。',
  ]),
];

const M2 = [
  multiQ('g2mx01', 'g2.chn.pinyin', 4, '下面哪些字是整体认读音节?选出所有正确的。', ['知(zhī)', '雨(yǔ)', '云(yún)', '花(huā)'], [0, 1, 2], [
    '回想 16 个整体认读音节:zhi、chi、shi、ri、zi、ci、si、yi、wu、yu、ye、yue、yuan、yin、yun、ying。',
    'zhī、yǔ、yún 都是整体认读音节;huā 是三拼音节(h-u-ā),不是整体认读音节。',
    '所以选“知(zhī)”“雨(yǔ)”“云(yún)”。',
  ]),
  multiQ('g2mx02', 'g2.eng.words', 4, 'Which words are colours? Choose all the correct answers.', ['red', 'blue', 'book', 'green'], [0, 1, 3], [
    '先回想每个单词的意思,再挑出表示颜色的词。',
    'red 是红色,blue 是蓝色,green 是绿色;book 是“书”,不是颜色。',
    '所以选 red、blue、green。',
  ], { lang: 'en', speak: 'Which words are colours? red, blue, green.' }),
  multiQ('g2mx03', 'g2.chn.words', 4, '下面哪些词语是 AABB 式叠词?选出所有正确的。', ['高高兴兴', '开开心心', '红彤彤', '明明白白'], [0, 1, 3], [
    'AABB 式叠词前两个字相同、后两个字也相同。',
    '“高高兴兴”“开开心心”“明明白白”都是 AABB 式;“红彤彤”是 ABB 式。',
    '所以选“高高兴兴”“开开心心”“明明白白”。',
  ]),
  multiQ('g2mx04', 'g2.poem', 5, '下面哪些诗句出自唐代诗人李白的作品?选出所有正确的。', ['床前明月光', '飞流直下三千尺', '桃花潭水深千尺', '墙角数枝梅'], [0, 1, 2], [
    '回想每句诗的题目和作者是谁。',
    '前三句分别出自李白的《静夜思》《望庐山瀑布》《赠汪伦》;“墙角数枝梅”出自宋代王安石的《梅花》。',
    '所以选“床前明月光”“飞流直下三千尺”“桃花潭水深千尺”。',
  ]),
];

const M2B = [
  multiQ('g2bmx01', 'g2b.chn.poly', 4, '下面哪些词语里“行”读 xíng?选出所有正确的。', ['行走', '人行道', '银行', '旅行'], [0, 1, 3], [
    '“行”表示“走、走路、做”时读 xíng;表示“行列、机构”时读 háng。',
    '“行走”“人行道”“旅行”都和走路有关,读 xíng;“银行”里的“行”读 háng。',
    '所以选“行走”“人行道”“旅行”。',
  ]),
  multiQ('g2bmx02', 'g2b.chn.words', 4, '下面哪些词语是描写春天的?选出所有正确的。', ['春暖花开', '鸟语花香', '冰天雪地', '柳绿花红'], [0, 1, 3], [
    '先读一读每个四字词语,想象它描绘的是哪个季节的画面。',
    '“春暖花开”“鸟语花香”“柳绿花红”都写春天的美景;“冰天雪地”写的是冬天。',
    '所以选“春暖花开”“鸟语花香”“柳绿花红”。',
  ]),
  multiQ('g2bmx03', 'g2b.eng.food', 4, 'Which words describe the weather? Choose all the correct answers.', ['sunny', 'rainy', 'windy', 'noodles'], [0, 1, 2], [
    '想一想哪些英文词是用来形容天气的。',
    'sunny(晴朗的)、rainy(下雨的)、windy(有风的)都形容天气;noodles 是面条。',
    '所以选 sunny、rainy、windy。',
  ], { lang: 'en', speak: 'Which words describe the weather? sunny, rainy, windy.' }),
  multiQ('g2bmx04', 'g2b.poem.classic', 5, '下面哪些诗句描写了春天的柳树或春风?选出所有正确的。', ['碧玉妆成一树高', '拂堤杨柳醉春烟', '两个黄鹂鸣翠柳', '孤舟蓑笠翁'], [0, 1, 2], [
    '找一找诗句里提到的柳树、春烟或翠柳。',
    '《咏柳》《村居》《绝句》都写到了春天的柳树;“孤舟蓑笠翁”出自《江雪》,写冬天。',
    '所以选“碧玉妆成一树高”“拂堤杨柳醉春烟”“两个黄鹂鸣翠柳”。',
  ]),
];

const M3 = [
  multiQ('g3mx01', 'g3.chn.poly', 4, '下面哪些词语里“假”读 jià?选出所有正确的。', ['放假', '假期', '假日', '真假'], [0, 1, 2], [
    '“假”表示“休息的日子”时读 jià;表示“不真”时读 jiǎ。',
    '“放假”“假期”“假日”都和休息的日子有关,读 jià;“真假”表示不真,读 jiǎ。',
    '所以选“放假”“假期”“假日”。',
  ]),
  multiQ('g3mx02', 'g3.chn.rhetoric', 4, '下面哪些句子用了比喻的修辞手法?选出所有正确的。', ['月亮像一条弯弯的小船。', '弯弯的月亮挂在夜空中。', '秋风吹过,落叶像一只只蝴蝶飞舞。', '这片草地像一块绿色的地毯。'], [0, 2, 3], [
    '比喻句里通常能找到“像、好像、仿佛”等词,而且是把一种事物比作另一种事物。',
    '把月亮比作小船、落叶比作蝴蝶、草地比作地毯都是比喻;“弯弯的月亮挂在夜空中”只是写实描写,没有打比方。',
    '所以选“月亮像一条弯弯的小船。”“秋风吹过,落叶像一只只蝴蝶飞舞。”“这片草地像一块绿色的地毯。”。',
  ]),
  multiQ('g3mx03', 'g3.eng.school', 4, 'Which places can you find in a school? Choose all the correct answers.', ['classroom', 'library', 'playground', 'airport'], [0, 1, 2], [
    '想一想校园里有哪些常见场所。',
    'classroom(教室)、library(图书馆)、playground(操场)都在学校里;airport 是飞机场。',
    '所以选 classroom、library、playground。',
  ], { lang: 'en', speak: 'classroom, library, playground.' }),
  multiQ('g3mx04', 'g3.poem.classic', 5, '下面哪些古诗描写了秋天的景色?选出所有正确的。', ['《山行》', '《赠刘景文》', '《夜书所见》', '《咏柳》'], [0, 1, 2], [
    '回想每首诗里的季节景物:枫叶、橙黄橘绿、秋风落叶还是二月春风?',
    '《山行》《赠刘景文》《夜书所见》都是秋天名诗;《咏柳》写的是春天。',
    '所以选《山行》《赠刘景文》《夜书所见》。',
  ]),
];

const M3B = [
  multiQ('g3bmx01', 'g3b.chn.fable', 4, '下面哪些成语出自中国古代寓言故事?选出所有正确的。', ['守株待兔', '掩耳盗铃', '刻舟求剑', '一帆风顺'], [0, 1, 2], [
    '想一想每个成语背后有没有一则讲道理的小故事。',
    '“守株待兔”“掩耳盗铃”“刻舟求剑”都是经典寓言故事;“一帆风顺”是祝福顺顺利利的成语,不是寓言故事。',
    '所以选“守株待兔”“掩耳盗铃”“刻舟求剑”。',
  ]),
  multiQ('g3bmx02', 'g3b.chn.conj', 4, '下面哪些关联词用来表示转折关系?选出所有正确的。', ['虽然……但是……', '尽管……还是……', '因为……所以……', '……可是……'], [0, 1, 3], [
    '转折关系表示前后两句话的意思发生了反转,后半句常有“但是、可是、还是”。',
    '“虽然……但是……”“尽管……还是……”“……可是……”都表示转折;“因为……所以……”表示因果关系。',
    '所以选“虽然……但是……”“尽管……还是……”“……可是……”。',
  ]),
  multiQ('g3bmx03', 'g3b.eng.continuous', 4, 'Which sentences are in the present continuous tense (现在进行时)? Choose all the correct answers.', ['She is reading a book.', 'They are playing football.', 'He goes to school by bus.', 'I am drawing a picture.'], [0, 1, 3], [
    '现在进行时的结构是 be(am/is/are) + 动词-ing。',
    'is reading、are playing、am drawing 都是现在进行时;He goes... 是一般现在时。',
    '所以选“She is reading a book.”“They are playing football.”“I am drawing a picture.”。',
  ], { lang: 'en', speak: 'She is reading a book. They are playing football. I am drawing a picture.' }),
  multiQ('g3bmx04', 'g3b.poem.classic', 5, '下面哪些古诗与中国传统节日有关?选出所有正确的。', ['《元日》', '《清明》', '《九月九日忆山东兄弟》', '《绝句》'], [0, 1, 2], [
    '想一想每首诗分别对应春节、清明节、重阳节还是普通写景。',
    '《元日》写春节,《清明》写清明节,《九月九日忆山东兄弟》写重阳节;《绝句》写春日风光。',
    '所以选《元日》《清明》《九月九日忆山东兄弟》。',
  ]),
];

const M4 = [
  multiQ('g4mx01', 'g4.chn.poly', 4, '下面哪些词语里“降”读 jiàng?选出所有正确的。', ['降落', '降温', '投降', '下降'], [0, 1, 3], [
    '“降”表示“落下、变低”时读 jiàng;表示“屈服、驯服”时读 xiáng。',
    '“降落”“降温”“下降”都表示往下落或变低,读 jiàng;“投降”读 xiáng。',
    '所以选“降落”“降温”“下降”。',
  ]),
  multiQ('g4mx02', 'g4.chn.idiom', 4, '下面哪些成语和“专心致志”意思相近?选出所有正确的。', ['全神贯注', '聚精会神', '三心二意', '一心一意'], [0, 1, 3], [
    '先理解“专心致志”的意思:把心思全部集中在一件事上。',
    '“全神贯注”“聚精会神”“一心一意”都表示注意力集中;“三心二意”表示心思不专一,是反义词。',
    '所以选“全神贯注”“聚精会神”“一心一意”。',
  ]),
  multiQ('g4mx03', 'g4.eng.jobs', 4, 'Which words are jobs (职业)? Choose all the correct answers.', ['pilot', 'firefighter', 'hospital', 'postman'], [0, 1, 3], [
    '分清表示“职业的人”和表示“工作地点”的英文单词。',
    'pilot(飞行员)、firefighter(消防员)、postman(邮递员)都是职业;hospital 是医院(地点)。',
    '所以选 pilot、firefighter、postman。',
  ], { lang: 'en', speak: 'pilot, firefighter, postman.' }),
  multiQ('g4mx04', 'g4.poem.classic', 5, '下面哪些诗句蕴含着深刻的人生哲理?选出所有正确的。', ['不识庐山真面目,只缘身在此山中', '梅须逊雪三分白,雪却输梅一段香', '欲穷千里目,更上一层楼', '鹅,鹅,鹅,曲项向天歌'], [0, 1, 2], [
    '体会诗句除了写景之外,有没有讲出一个耐人寻味的道理。',
    '前三句分别讲全面看问题、各有所长、不断进取的哲理;“鹅,鹅,鹅”主要是生动摹写白鹅情态。',
    '所以选“不识庐山真面目,只缘身在此山中”“梅须逊雪三分白,雪却输梅一段香”“欲穷千里目,更上一层楼”。',
  ]),
];

const M4B = [
  multiQ('g4bmx01', 'g4b.chn.reading', 4, '读说明文或记叙文时,下面哪些阅读方法有助于抓准文章主要内容?选出所有正确的。', ['找每段的中心句或关键句', '把起因、经过、结果连起来概括', '只看题目不看正文就下结论', '圈画反复出现的关键词'], [0, 1, 3], [
    '回忆语文课上老师教过的概括主要内容的方法。',
    '找中心句、串起起因经过结果、圈画关键词都能帮我们把握重点;只看题目不看正文容易理解偏差。',
    '所以选“找每段的中心句或关键句”“把起因、经过、结果连起来概括”“圈画反复出现的关键词”。',
  ]),
  multiQ('g4bmx02', 'g4b.chn.words', 4, '下面哪些词语可以用来形容人物的好品质?选出所有正确的。', ['拾金不昧', '乐于助人', '自私自利', '坚持不懈'], [0, 1, 3], [
    '先体会每个成语的感情色彩:是夸奖还是批评。',
    '“拾金不昧”“乐于助人”“坚持不懈”都是赞美好品质的褒义词;“自私自利”是贬义词。',
    '所以选“拾金不昧”“乐于助人”“坚持不懈”。',
  ]),
  multiQ('g4bmx03', 'g4b.eng.past', 4, 'Which verb pairs (原形 → 过去式) are correct? Choose all the correct answers.', ['go → went', 'buy → bought', 'eat → eated', 'take → took'], [0, 1, 3], [
    '回忆不规则动词的过去式变化,不要误加 -ed。',
    'go-went、buy-bought、take-took 都是正确的;eat 的过去式是 ate,不是 eated。',
    '所以选 go → went、buy → bought、take → took。',
  ], { lang: 'en', speak: 'go went, buy bought, take took.' }),
  multiQ('g4bmx04', 'g4b.poem.classic', 5, '下面哪些古诗描写了乡村田园风光?选出所有正确的。', ['《宿新市徐公店》', '《四时田园杂兴(其二十五)》', '《清平乐·村居》', '《塞下曲》'], [0, 1, 2], [
    '回想每首诗词描写的是乡村农家还是边塞军旅。',
    '前三首都是经典田园诗词;《塞下曲》写的是边塞风雪出征。',
    '所以选《宿新市徐公店》《四时田园杂兴(其二十五)》《清平乐·村居》。',
  ]),
];

const M5 = [
  multiQ('g5mx01', 'g5.eng.grammar', 4, 'Which sentences are correct? Choose all the correct answers.', ['She goes to school by bus.', 'He go to school by bus.', 'They go to school by bus.', 'Tom goes to school by bus.'], [0, 2, 3], [
    '先看主语是第三人称单数还是复数,再检查一般现在时里的动词形式。',
    'She、Tom 是第三人称单数,动词要用 goes;He 后面也应该用 goes,不能用 go;They 是复数,用 go。',
    '所以正确的是“She goes to school by bus.”“They go to school by bus.”“Tom goes to school by bus.”。',
  ], { lang: 'en', speak: 'Which sentences are correct? She goes to school by bus. They go to school by bus. Tom goes to school by bus.' }),
  multiQ('g5mx02', 'g5.chn.rhetoric', 4, '下面哪些句子把事物当作人来写?选出所有正确的。', ['小草从泥土里探出头来。', '春风轻轻地抚摸着大地。', '太阳像一个大火球。', '鸟儿在枝头唱着欢快的歌。'], [0, 1, 3], [
    '把事物当作人来写,就是让它做出人的动作或带有人的心情,这样的句子叫拟人句。',
    '“探出头来”“抚摸”“唱着欢快的歌”都是人的动作;“太阳像一个大火球。”是比喻,不是拟人。',
    '所以选“小草从泥土里探出头来。”“春风轻轻地抚摸着大地。”“鸟儿在枝头唱着欢快的歌。”。',
  ]),
  multiQ('g5mx03', 'g5.chn.lit', 4, '下面哪些人物出自《水浒传》?选出所有正确的。', ['宋江', '林冲', '诸葛亮', '武松'], [0, 1, 3], [
    '回想四大名著各自的核心人物。',
    '宋江、林冲、武松都是梁山好汉,出自《水浒传》;诸葛亮出自《三国演义》。',
    '所以选宋江、林冲、武松。',
  ]),
  multiQ('g5mx04', 'g5.poem', 5, '下面哪些诗句抒发了深沉的爱国情怀?选出所有正确的。', ['王师北定中原日,家祭无忘告乃翁', '我劝天公重抖擞,不拘一格降人材', '暖风熏得游人醉,直把杭州作汴州', '明月松间照,清泉石上流'], [0, 1, 2], [
    '体会每句诗是忧国忧民的爱国诗,还是清幽宁静的山水田园诗。',
    '陆游《示儿》、龚自珍《己亥杂诗》、林升《题临安邸》都饱含爱国忧思;王维《山居秋暝》写山水清幽。',
    '所以选“王师北定中原日,家祭无忘告乃翁”“我劝天公重抖擞,不拘一格降人材”“暖风熏得游人醉,直把杭州作汴州”。',
  ]),
];

const M5B = [
  multiQ('g5bmx01', 'g5b.eng.health', 4, 'Which habits are good for our health? Choose all the correct answers.', ['Drink enough water every day.', 'Stay up late every night.', 'Do exercise every day.', 'Eat too much junk food.'], [0, 2], [
    '先读懂每个句子说的习惯,再判断它对健康有好处还是坏处。',
    '每天喝足够的水、每天做运动对身体有好处;每天熬夜、吃太多垃圾食品对健康不好。',
    '所以选“Drink enough water every day.”和“Do exercise every day.”。',
  ], { lang: 'en', speak: 'Which habits are good for our health? Drink enough water every day. Do exercise every day.' }),
  multiQ('g5bmx02', 'g5b.chn.literature', 4, '下面哪些故事出自《西游记》?选出所有正确的。', ['三打白骨精', '大闹天宫', '武松打虎', '三借芭蕉扇'], [0, 1, 3], [
    '先想一想每个故事里的主要人物是谁,再判断它出自哪部名著。',
    '“三打白骨精”“大闹天宫”“三借芭蕉扇”的主角都是孙悟空,出自《西游记》;“武松打虎”的主角是武松,出自《水浒传》。',
    '所以选“三打白骨精”“大闹天宫”“三借芭蕉扇”。',
  ]),
  multiQ('g5bmx03', 'g5b.eng.future', 4, 'Which sentences talk about the future (将来)? Choose all the correct answers.', ['We will visit the museum tomorrow.', 'She is going to learn swimming next week.', 'He watched a movie yesterday.', 'It will be sunny this Sunday.'], [0, 1, 3], [
    '看句中的 will / be going to 以及将来时间状语(tomorrow / next week / this Sunday)。',
    '带 will 和 is going to 的三句都在说将来;He watched... yesterday 是一般过去时。',
    '所以选“We will visit the museum tomorrow.”“She is going to learn swimming next week.”“It will be sunny this Sunday.”。',
  ], { lang: 'en', speak: 'We will visit the museum tomorrow. She is going to learn swimming next week.' }),
  multiQ('g5bmx04', 'g5b.poem.classic', 5, '下面哪些诗句描绘了古代儿童天真可爱的形象?选出所有正确的。', ['童孙未解供耕织,也傍桑阴学种瓜', '稚子金盆脱晓冰,彩丝穿取当银钲', '牧童归去横牛背,短笛无腔信口吹', '黄沙百战穿金甲,不破楼兰终不还'], [0, 1, 2], [
    '找一找诗句里有没有出现童孙、稚子、牧童。',
    '前三句分别写学种瓜、敲冰钲、吹短笛的孩童;“黄沙百战穿金甲”写的是边塞将士。',
    '所以选“童孙未解供耕织,也傍桑阴学种瓜”“稚子金盆脱晓冰,彩丝穿取当银钲”“牧童归去横牛背,短笛无腔信口吹”。',
  ]),
];

export const MULTI_BY_COURSE = {
  g1: M1,
  g1b: M1B,
  g2: M2,
  g2b: M2B,
  g3: M3,
  g3b: M3B,
  g4: M4,
  g4b: M4B,
  g5: M5,
  g5b: M5B,
};
